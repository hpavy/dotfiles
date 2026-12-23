// Runs inside the built-in Markdown preview webview.
// j/k h/l scroll, d/u ^d/^u half page, ^f/^b page, ^e/^y line, gg/G top/bottom,
// f link hints (type the letters, Esc cancels).
(() => {
  if (window.__mdPreviewVim) return;
  window.__mdPreviewVim = true;

  const STEP = 60;
  const HINT_CHARS = "asdfghjklqwertyuiopzxcvbnm";
  const el = () => document.scrollingElement || document.documentElement;
  const half = () => Math.floor(window.innerHeight / 2);
  const page = () => window.innerHeight - 40;
  const scroll = (y, x = 0) => window.scrollBy({ top: y, left: x, behavior: "instant" });

  let pending = ""; // "g" for gg, "ctrlw" to ignore the key after a ctrl+w chord
  let hints = null; // { items: [{label, link, node}], typed }

  const isTyping = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

  function labels(n) {
    const c = HINT_CHARS;
    if (n <= c.length) return [...c].slice(0, n);
    const out = [];
    for (const a of c) for (const b of c) if (out.length < n) out.push(a + b);
    return out;
  }

  function showHints() {
    const vh = window.innerHeight, vw = window.innerWidth;
    const links = [...document.querySelectorAll("a[href], a[data-href]")].filter((a) => {
      const r = a.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
    });
    if (!links.length) return;
    const names = labels(links.length);
    const items = links.map((link, i) => {
      const r = link.getBoundingClientRect();
      const node = document.createElement("span");
      node.className = "mdpv-hint";
      node.textContent = names[i];
      node.style.top = `${r.top + window.scrollY}px`;
      node.style.left = `${r.left + window.scrollX}px`;
      document.body.appendChild(node);
      return { label: names[i], link, node };
    });
    hints = { items, typed: "" };
  }

  function clearHints() {
    hints?.items.forEach((h) => h.node.remove());
    hints = null;
  }

  function hintKey(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape") return clearHints();
    if (e.key === "Backspace") hints.typed = hints.typed.slice(0, -1);
    else if (e.key.length === 1) hints.typed += e.key.toLowerCase();
    else return;
    const matches = hints.items.filter((h) => h.label.startsWith(hints.typed));
    hints.items.forEach((h) => (h.node.style.display = h.label.startsWith(hints.typed) ? "" : "none"));
    if (matches.length === 0) return clearHints();
    if (matches.length === 1 && matches[0].label === hints.typed) {
      const link = matches[0].link;
      clearHints();
      link.click(); // the preview's own click handler opens files / anchors / URLs
    }
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (hints) return hintKey(e);
      if (isTyping(e.target) || e.altKey) return;
      if (e.metaKey && e.shiftKey && !e.ctrlKey && e.code === "KeyV") {
        const settings = document.getElementById("vscode-markdown-preview-data")?.dataset.settings;
        if (!settings || !JSON.parse(settings).doubleClickToSwitchToEditor) return;
        e.preventDefault();
        e.stopPropagation();
        // Let Markdown map the viewport midpoint to a source line, even inside code blocks.
        document.body.dispatchEvent(new MouseEvent("dblclick", {
          bubbles: true, view: window, clientY: half(),
        }));
        return;
      }
      if (e.metaKey) return;

      if (e.ctrlKey) {
        const k = e.key.toLowerCase();
        const acts = { d: () => scroll(half()), u: () => scroll(-half()), f: () => scroll(page()), b: () => scroll(-page()), e: () => scroll(STEP), y: () => scroll(-STEP) };
        if (k === "w") pending = "ctrlw"; // let VS Code handle ctrl+w h/l chords
        if (acts[k]) {
          e.preventDefault();
          acts[k]();
        }
        return;
      }
      if (pending === "ctrlw") {
        pending = "";
        return;
      }

      const prev = pending;
      pending = "";
      const acts = {
        j: () => scroll(STEP),
        k: () => scroll(-STEP),
        h: () => scroll(0, -STEP),
        l: () => scroll(0, STEP),
        d: () => scroll(half()),
        u: () => scroll(-half()),
        G: () => window.scrollTo({ top: el().scrollHeight, behavior: "instant" }),
        g: () => (prev === "g" ? window.scrollTo({ top: 0, behavior: "instant" }) : (pending = "g")),
        f: showHints,
      };
      if (acts[e.key]) {
        e.preventDefault();
        e.stopPropagation();
        acts[e.key]();
      }
    },
    true,
  );

  window.addEventListener("blur", clearHints);
})();
