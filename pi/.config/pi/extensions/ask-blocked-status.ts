import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

// ask_user_question draws with ctx.ui.custom(), which pi doesn't report as blocked (only select/input/editor
// dialogs are), so herdr kept showing "working" while a question waited. The tool emits rpiv:ask-user:blocked;
// turn it into an OSC 7501 report. On release we must re-send working ourselves: pi dedups its own reports and
// still thinks "working" is what the terminal shows.
const osc = (pairs: string[]) => `\x1b]7501;${pairs.join(":")}\x1b\\`;
const b64 = (s: string) => Buffer.from(s.replace(/[\u0000-\u001f\u007f-\u009f]+/g, " ").trim(), "utf8").toString("base64");

export default function (pi: ExtensionAPI) {
  if (!process.env.HC_TERMINAL_ID && process.env.PI_PROGRAM_STATUS !== "1") return;
  pi.events.on("rpiv:ask-user:blocked", (data) => {
    const active = (data as { active?: boolean })?.active;
    const name = pi.getSessionName();
    if (active) process.stdout.write(osc(["state=blocked", "app=pi", "kind=question", `msg=${b64("Question for you")}`]));
    else process.stdout.write(osc(["state=working", "app=pi", ...(name ? [`msg=${b64(name)}`] : [])]));
  });
}
