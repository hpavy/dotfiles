import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

// Herdr turns "done" into "idle" as soon as the pane is looked at. Hugo's sidebar mods
// (my-agents, my-tabs, my-spaces) keep it "done" until the turn is marked read here:
// /r stamps the terminal's current core turn into the my.read label.
export default function (pi: ExtensionAPI) {
  const id = process.env.HC_TERMINAL_ID;
  if (!id) return;
  pi.registerCommand("r", {
    description: "Mark this session read in herdr (done -> idle)",
    handler: async (_args, ctx) => {
      const got = await pi.exec("hc", ["get", id]);
      if (got.code !== 0) return ctx.ui.notify(`hc get failed: ${got.stderr.trim()}`, "error");
      const turn = JSON.parse(got.stdout).turn ?? 0;
      const set = await pi.exec("hc", ["label", id, `my.read=${turn}`]);
      if (set.code !== 0) return ctx.ui.notify(`hc label failed: ${set.stderr.trim()}`, "error");
      ctx.ui.notify("Marked read", "info");
    },
  });
}
