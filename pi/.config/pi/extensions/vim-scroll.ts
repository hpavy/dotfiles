import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { compositeTuiLine, decodeKittyPrintable, getOsc8LinkAtColumn, isKeyRelease, matchesKey, truncateToWidth, visibleWidth, type OverlayHandle, type TUI } from "@earendil-works/pi-tui";

const alphabet = "asdfghjklqwertyuiopzxcvbnm";

function linkHints(lines: string[]) {
  const links = new Map<string, { row: number; col: number; url: string }>();
  lines.forEach((line, row) => {
    for (const match of line.matchAll(/\x1b\]8;[^;\x07\x1b]*;(https?:\/\/[^\x07\x1b]+)(?:\x07|\x1b\\)/gi)) {
      const url = match[1];
      if (links.has(url)) continue; // Wrapped links repeat their OSC 8 opener on each row.
      const col = visibleWidth(line.slice(0, match.index));
      if (getOsc8LinkAtColumn(line, col) === url) links.set(url, { row, col, url });
    }
  });
  let size = 1;
  while (alphabet.length ** size < links.size) size++;
  return Array.from(links.values(), (link, index) => {
    let label = "";
    for (let i = 0; i < size; i++) {
      label = alphabet[index % alphabet.length] + label;
      index = Math.floor(index / alphabet.length);
    }
    return { ...link, label };
  });
}

// Vim-style transcript scrolling for fullscreen mode.
// Esc in the prompt -> NORMAL: j/k, ^d/^u, ^f/^b, gg/G, [ / ] scroll the transcript.
// i / a -> back to INSERT (jumps to the bottom). Esc in NORMAL = regular Esc (abort agent).
// Implemented as a raw input listener, not a custom editor, because pi-powerline-footer
// replaces the editor component and would discard ours.
// scrollBy/scrollToPrompt/getPrimaryScrollView live on TuiAltScreen; some are TS-private, hence `any`.
export default function (pi: ExtensionAPI) {
  let hints: OverlayHandle | undefined;
  const hideHints = () => {
    hints?.hide();
    hints = undefined;
  };
  pi.on("session_shutdown", hideHints);
  pi.on("session_start", (_event, ctx) => {
    if (!ctx.hasUI) return;
    let tui: any;
    let target: unknown; // editor that was focused when NORMAL was entered
    let pendingG = false;
    // Space is a leader: Space e = herdr cmd-shift-e (my-tabs.focus-spaces, which shows a hidden sidebar first); a lone Space pages down after a short wait.
    let spaceTimer: ReturnType<typeof setTimeout> | undefined;
    const normal = () => target !== undefined;

    const setNormal = (editor: unknown) => {
      target = editor;
      pendingG = false;
      tui?.requestRender();
    };

    const showHints = (height: number) => {
      // Freeze the transcript while choosing so streaming cannot move a badge to another link.
      const lines: string[] = tui.getScreenLines().slice(0, height);
      const links = linkHints(lines);
      if (!links.length) return ctx.ui.notify("No visible web links", "info");
      let typed = "";
      hints = tui.showOverlay({
        invalidate: () => {},
        render(width: number) {
          const frame = lines.map(line => truncateToWidth(line, width, ""));
          for (const { row, col, label } of links) {
            if (!label.startsWith(typed) || col + label.length > width) continue;
            const badge = `\x1b[1;30;103m${label.toUpperCase()}\x1b[0m`;
            frame[row] = compositeTuiLine(frame[row], badge, col, label.length, width);
          }
          return frame;
        },
        handleInput(data: string) {
          if (isKeyRelease(data)) return;
          const ch = decodeKittyPrintable(data) ?? data;
          if (matchesKey(data, "backspace")) typed = typed.slice(0, -1);
          else if (/^[a-z]$/i.test(ch)) typed += ch.toLowerCase();
          else if (matchesKey(data, "escape") || matchesKey(data, "ctrl+c")) return hideHints();
          else return;
          const match = links.find(link => link.label.startsWith(typed));
          if (match && match.label !== typed) return tui.requestRender();
          hideHints();
          if (match) tui.openUrl(match.url);
        },
      }, { anchor: "top-left", width: "100%" });
    };

    ctx.ui.setWidget(
      "vim-scroll",
      (t: TUI, theme) => {
        tui = t;
        return {
          render: () =>
            normal() ? [theme.fg("accent", " -- NORMAL --  j/k  ^d/^u  ^f/^b  gg/G  f: links  [/] prompts  ␣e spaces  i: insert")] : [],
          invalidate: () => {},
        };
      },
      { placement: "belowEditor" },
    );

    const isMainEditor = (c: any) =>
      c && typeof c.getText === "function" && typeof c.isShowingAutocomplete === "function" && !tui.overlayStack?.length;

    ctx.ui.onTerminalInput((data) => {
      if (!tui?.scrollBy) return undefined; // not in fullscreen mode
      const focused = tui.getFocusedComponent?.();

      if (!normal()) {
        if (!isKeyRelease(data) && matchesKey(data, "escape") && isMainEditor(focused) && !focused.isShowingAutocomplete()) {
          setNormal(focused);
          return { consume: true };
        }
        return undefined;
      }

      if (hints?.isFocused()) return undefined;
      if (hints) hideHints();
      // Focus moved (selector, dialog, overlay): drop NORMAL and let the key through.
      if (focused !== target || tui.overlayStack?.length) {
        setNormal(undefined);
        return undefined;
      }
      if (isKeyRelease(data)) return { consume: true };
      if (matchesKey(data, "escape")) {
        setNormal(undefined);
        return undefined; // regular Esc: abort agent etc.
      }

      const ch = decodeKittyPrintable(data) ?? data;
      const vh = tui.getPrimaryScrollView?.().viewportHeight ?? process.stdout.rows ?? 30;
      const g = pendingG;
      pendingG = false;
      const leader = spaceTimer !== undefined;
      if (leader) {
        clearTimeout(spaceTimer);
        spaceTimer = undefined;
        if (ch === "e") {
          pi.exec("herdr-app", ["do", "my-tabs.focus-spaces"]);
          return { consume: true };
        }
        tui.scrollBy(Math.max(1, vh - 2));
      }

      if (ch === "i" || ch === "a") {
        tui.scrollToBottom();
        setNormal(undefined);
      } else if (ch === "f") showHints(vh);
      else if (ch === "j" || matchesKey(data, "down")) tui.scrollBy(1);
      else if (ch === "k" || matchesKey(data, "up")) tui.scrollBy(-1);
      else if (matchesKey(data, "ctrl+d")) tui.scrollBy(Math.floor(vh / 2));
      else if (matchesKey(data, "ctrl+u")) tui.scrollBy(-Math.floor(vh / 2));
      else if (matchesKey(data, "ctrl+f")) tui.scrollBy(Math.max(1, vh - 2));
      else if (ch === " ") {
        spaceTimer = setTimeout(() => {
          spaceTimer = undefined;
          tui.scrollBy(Math.max(1, vh - 2));
        }, 300);
      }
      else if (matchesKey(data, "ctrl+b")) tui.scrollBy(-Math.max(1, vh - 2));
      else if (ch === "G") tui.scrollToBottom();
      else if (ch === "g") {
        if (g) tui.scrollToTop();
        else pendingG = true;
      } else if (ch === "[" || ch === "{") tui.scrollToPrompt?.(-1);
      else if (ch === "]" || ch === "}") tui.scrollToPrompt?.(1);
      else if (matchesKey(data, "enter")) {
        setNormal(undefined);
        return undefined;
      } else if (ch.length === 1 && ch >= " ") {
        // swallow other printable keys
      } else return undefined; // ctrl+c, mouse, etc. keep working
      return { consume: true };
    });
  });
}
