// Vim-style agent switcher, grouped by status (needs you, done, working, idle).
// j/k (or ↓/↑) to move, Enter/l/o to go, g/G first/last, Esc/q to leave.
// Opened by cmd-e (keys.json: "mod.open:agent-nav").

import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { agents, run, theme, props, closeOverlay } from "herdr";

const GROUPS = [["blocked", "Needs you"], ["done", "Done"], ["working", "Working"], ["idle", "Idle"]];
// The theme's idle is the same grey as labels; green reads as "ready for you".
const color = (t, st) => (st === "idle" ? t.ansi2 : t[st] ?? t.dim);

export default class AgentNav extends View {
  init(_props, cx) {
    this.at = null;
    this.handle = cx.focus_handle();
    this.handle.focus();
    cx.timer.after(50, () => this.handle.focus());
  }

  close() {
    closeOverlay(props().overlay);
  }

  go(a) {
    this.close();
    if (a) run("agent.focus", { terminal: a.address });
  }

  render() {
    const t = theme();
    const all = agents();
    const groups = GROUPS.map(([st, label]) => ({ st, label, list: all.filter((a) => a.status === st) })).filter((g) => g.list.length);
    const list = groups.flatMap((g) => g.list);
    if (this.at === null) this.at = Math.max(0, list.findIndex((a) => a.focused));
    this.at = Math.max(0, Math.min(this.at, list.length - 1));
    const sel = list[this.at];
    return v_flex()
      .id("agent-nav")
      .track_focus(this.handle)
      .w_full()
      .p(12)
      .gap(2)
      .bg(t.popover)
      .text_size(13)
      .on_key_down((e, cx) => {
        const k = e.key;
        const n = list.length;
        if (k === "escape" || k === "q") return this.close();
        if (k === "enter" || k === "l" || k === "o") return this.go(sel);
        if (!n) return;
        if (k === "j" || k === "down") this.at = (this.at + 1) % n;
        else if (k === "k" || k === "up") this.at = (this.at + n - 1) % n;
        else if (k === "g" && !e.modifiers.shift) this.at = 0;
        else if (k === "g" || k === "G") this.at = n - 1;
        else return;
        cx.stop_propagation();
        cx.notify();
      })
      .children(groups.flatMap((g, gi) => [
        h_flex().px(8).pt(gi ? 8 : 0).pb(2).gap(6).items_center().text_size(11).child(div().size(6).rounded_full().bg(color(t, g.st))).child(div().font_semibold().text_color(color(t, g.st)).child(g.label)).child(div().text_color(t.dim).child(String(g.list.length))),
        ...g.list.map((a) =>
          h_flex()
            .id(`an-${a.address}`)
            .px(8)
            .py(4)
            .gap(8)
            .items_center()
            .rounded(6)
            .cursor_pointer()
            .when(a === sel, (el) => el.bg(t.selected ?? t.hover))
            .hover((st) => st.bg(t.hover))
            .on_click(() => this.go(a))
            .child(v_flex().flex_1().min_w(0)
              .child(div().truncate().text_size(11).text_color(t.dim).child([a.program?.name ?? "agent", a.title].filter(Boolean).join("  ·  ")))
              .child(div().truncate().text_color(t.foreground).when(a.focused, (d) => d.font_semibold()).child(a.pane_name ?? a.space_name))),
        ),
      ]));
  }
}
