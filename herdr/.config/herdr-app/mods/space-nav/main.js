// Vim-style space switcher, spaces in repo folders (shared with the sidebar).
// j/k (or ↓/↑) move, g/G first/last, Esc/q leave.
// On a space: Enter/l/o go, h closes its folder. On a folder: Enter/o toggle, l open, h close.
// Opened by cmd-shift-e (keys.json: "mod.open:space-nav").
// Folders, names and branches come from my-spaces (shared "space.repos"), so this runs no git.

import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { spaces, run, theme, props, closeOverlay, shared, setShared } from "herdr";

const closedSet = () => new Set(shared("space.folders.closed") ?? []);
function setClosed(repo, closed) {
  const c = closedSet();
  closed ? c.add(repo) : c.delete(repo);
  setShared("space.folders.closed", [...c]);
}

export default class SpaceNav extends View {
  init(_props, cx) {
    this.cursor = null; // "f:<repo>" or "s:<space id>"
    this.handle = cx.focus_handle();
    this.handle.focus();
    cx.timer.after(50, () => this.handle.focus());
  }

  close() {
    closeOverlay(props().overlay);
  }

  // Visible rows: a folder per repo (spaces come sorted by repo), its spaces unless closed.
  rows() {
    const repos = shared("space.repos") ?? {};
    const closed = closedSet();
    const out = [];
    let cur = null;
    spaces().forEach((s, i) => {
      const r = repos[s.id];
      const k = r?.repo ?? null;
      if (k && k !== cur) {
        const mine = spaces().filter((x) => repos[x.id]?.repo === k);
        out.push({ kind: "folder", key: `f:${k}`, repo: k, name: r.name, n: mine.length, closed: closed.has(k), active: mine.some((x) => x.active) });
      }
      cur = k;
      if (k && closed.has(k)) return;
      out.push({ kind: "space", key: `s:${s.id}`, s, i, repo: k, name: r?.label ?? s.name, branch: r?.branch ?? null });
    });
    return out;
  }

  render() {
    const t = theme();
    const rows = this.rows();
    let at = rows.findIndex((r) => r.key === this.cursor);
    if (at < 0) at = Math.max(0, rows.findIndex((r) => r.active || r.s?.active));
    this.cursor = rows[at]?.key ?? null;
    const sel = rows[at];
    const move = (i) => { this.cursor = rows[(i + rows.length) % rows.length]?.key ?? null; };
    return v_flex()
      .id("space-nav")
      .track_focus(this.handle)
      .w_full()
      .p(12)
      .gap(2)
      .bg(t.popover)
      .text_size(13)
      .on_key_down((e, cx) => {
        const k = e.key;
        if (k === "escape" || k === "q") return this.close();
        if (!sel) return;
        if (sel.kind === "space" && (k === "enter" || k === "l" || k === "o")) {
          this.close();
          return run("space.select", { id: sel.s.id });
        }
        if (sel.kind === "folder" && (k === "enter" || k === "o")) setClosed(sel.repo, !sel.closed);
        else if (sel.kind === "folder" && k === "l") setClosed(sel.repo, false);
        else if (k === "h" && sel.repo) {
          setClosed(sel.repo, true);
          this.cursor = `f:${sel.repo}`;
        } else if (k === "j" || k === "down") move(at + 1);
        else if (k === "k" || k === "up") move(at - 1);
        else if (k === "g" && !e.modifiers.shift) move(0);
        else if (k === "g" || k === "G") move(rows.length - 1);
        else return;
        cx.stop_propagation();
        cx.notify();
      })
      .children(rows.map((r) =>
        r.kind === "folder"
          ? h_flex()
            .id(`sn-${r.key}`)
            .px(8)
            .h(28)
            .gap(7)
            .items_center()
            .rounded(6)
            .cursor_pointer()
            .text_color(t.muted)
            .font_medium()
            .when(r === sel, (el) => el.bg(t.selected ?? t.hover).text_color(t.foreground))
            .hover((st) => st.bg(t.hover))
            .on_click((_e, cx) => { this.cursor = r.key; setClosed(r.repo, !r.closed); cx.notify(); })
            .child(svg(`mods/workspace-chrome/chevron-${r.closed ? "right" : "down"}.svg`).size(11).flex_none().text_color(t.dim))
            .child(svg("mods/workspace-chrome/folder.svg").size(13).flex_none())
            .child(div().flex_1().truncate().when(r.closed && r.active, (d) => d.font_semibold()).child(r.name))
            .child(div().text_size(11).text_color(t.dim).child(String(r.n)))
          : h_flex()
            .id(`sn-${r.key}`)
            .px(8)
            .when(Boolean(r.repo), (el) => el.pl(26))
            .py(4)
            .gap(8)
            .items_center()
            .rounded(6)
            .cursor_pointer()
            .when(r === sel, (el) => el.bg(t.selected ?? t.hover))
            .hover((st) => st.bg(t.hover))
            .on_click(() => { this.close(); run("space.select", { id: r.s.id }); })
            .child(div().w(18).text_color(t.dim).child(String(r.i + 1)))
            .child(v_flex().flex_1().min_w(0)
              .when(Boolean(r.branch) && r.branch !== r.name, (el) => el.child(div().truncate().text_size(11).text_color(t.dim).child(r.branch)))
              .child(div().truncate().text_color(t.foreground).when(r.s.active, (d) => d.font_semibold()).child(r.name)))
            .when(!!r.s.status, (el) => el.child(div().text_size(11).text_color(t[r.s.status] ?? t.dim).child(r.s.status))),
      ));
  }
}
