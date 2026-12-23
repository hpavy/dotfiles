const vscode = require("vscode");

// The preview webview gets focus before its content frame exists, so keys go nowhere.
// Re-focusing the active group once the preview has loaded fixes it (same thing cmd+j twice does).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let refocusToken = 0;
let lastActiveTab = null;

function isMarkdownPreview(tab) {
  if (!tab?.input) return false;
  if (tab.input instanceof vscode.TabInputCustom) {
    return tab.input.viewType === "vscode.markdown.preview.editor";
  }
  if (tab.input instanceof vscode.TabInputWebview) {
    return tab.input.viewType.includes("markdown.preview");
  }
  return false;
}

async function refocus() {
  const token = ++refocusToken;
  for (const ms of [150, 300, 600]) {
    await sleep(ms);
    if (token !== refocusToken) return;
    if (!isMarkdownPreview(vscode.window.tabGroups.activeTabGroup.activeTab)) return;
    await vscode.commands.executeCommand("workbench.action.focusActiveEditorGroup");
  }
}

function maybeRefocusActiveTab() {
  const active = vscode.window.tabGroups.activeTabGroup.activeTab;
  if (active === lastActiveTab) return;
  lastActiveTab = active;
  if (isMarkdownPreview(active)) {
    refocus();
  }
}

async function openSource() {
  const tab = vscode.window.tabGroups.activeTabGroup.activeTab;
  if (!isMarkdownPreview(tab)) return;
  const source = tab.input instanceof vscode.TabInputCustom ? tab.input.uri.toString() : undefined;
  await vscode.commands.executeCommand(source ? "markdown.togglePreview" : "markdown.showSource");
  // Let Markdown restore the viewport before checking whether the cursor is visible.
  await sleep(180);
  const editor = vscode.window.activeTextEditor;
  if (editor?.document.languageId !== "markdown" || !editor.selection.isEmpty) return;
  if (source && editor.document.uri.toString() !== source) return;
  const ranges = editor.visibleRanges;
  if (ranges.length && !ranges.some((range) => range.contains(editor.selection.active))) {
    await vscode.commands.executeCommand("cursorMove", { to: "viewPortCenter" });
  }
}

function activate(context) {
  context.subscriptions.push(
    vscode.window.tabGroups.onDidChangeTabs(maybeRefocusActiveTab),
    vscode.window.tabGroups.onDidChangeTabGroups(maybeRefocusActiveTab),
    vscode.commands.registerCommand("mdPreviewVim.openSource", openSource),
    vscode.commands.registerCommand("mdPreviewVim.openPreview", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      // Markdown opens at the first visible source line, not the selection.
      const cursor = editor.selection.active;
      editor.revealRange(new vscode.Range(cursor, cursor), vscode.TextEditorRevealType.AtTop);
      await sleep(150);
      if (editor !== vscode.window.activeTextEditor) return;
      await vscode.commands.executeCommand("markdown.showPreview");
      await refocus();
    }),
    vscode.commands.registerCommand("mdPreviewVim.openPreviewToSide", async () => {
      await vscode.commands.executeCommand("markdown.showPreviewToSide");
      await vscode.commands.executeCommand("workbench.action.focusRightGroup");
      await refocus();
    }),
  );
}

module.exports = { activate };
