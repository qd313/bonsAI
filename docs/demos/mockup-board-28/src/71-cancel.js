/* ============================================================
   Tab 1: what does Cancel do in the box about the starter models? Store id b28-t1.
   Today's words are the plugin's own: localOllamaStarterSet.tsx, downloadSites.ts, downloadSizes.ts, deckAiState.ts, ollamaSetupJob.ts, ollamaTabFolds.ts.
   What Cancel does: useLocalOllamaSetupFlow.tsx, runLocalSetupInPlace. Seen on the Deck on 16 December (workshop:test-evidence/plan111-P111-W23-STARTER-BOX-ON.json):
   the box 660 points wide, 244 high inside, the highlight on Cancel, and after Cancel "Downloading Ollama: 177 MB of 1681 MB".
   Three buttons in a row and the rows to tick are those of the first-time box (FirstRunWhereAiRunsModal.tsx, firstRunChecklist.tsx;
   workshop:test-evidence/plan110-P110E-BG2-TOAST-01-b11-a-after.png). New words: "Install both", "Only the AI program", "the AI program (Ollama)", everything on C's rows.
   ============================================================ */
const X28_SITES = (program) => [["ollama.com, github.com, githubusercontent.com", program, "about 1.5 GB"], ["registry.ollama.ai, cloudflarestorage.com", "the models", "about 4.6 GB"], ["huggingface.co", "speech models", "about 230 MB"],
  ["ghcr.io, archive.ubuntu.com, security.ubuntu.com and sites they hand off to", "voice engine and compilers", "about 500 MB"]].map((l) => l.join(" · "));
const x28Tick = (on, locked) => h("i", { class: "x28-tick" + (locked ? " locked" : on ? " on" : ""), html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/>' + (on ? '<path d="M7.5 12.5l3.2 3.2 6-7"/>' : "") + "</svg>" });

/* The box itself. way: A, B or C. t: { on } the tick on C. act(what): what a button does. */
function x28BoxIn(way, t, act) {
  const btn = (label, what, safe) => h("button", { type: "button", class: safe ? "safe" : "", onclick: () => act(what) }, label);
  const line = (text, cls = "") => h("p", { class: cls }, text);
  const tail = [line("The voice engine downloads even with microphone permission off.", "hi gap"), line("Keep the Deck awake and online. It takes a while." + (way === "A" ? " Cancel or B installs Ollama only." : ""), "gap")];
  if (way !== "C") {
    return h("div", { class: "x28-box" }, h("h5", {}, "Also install the starter models?"), line("About 6.9 GB in all:"), ...X28_SITES(way === "A" ? "Ollama" : "the AI program (Ollama)").map((s) => line(s, "site")), ...tail,
      h("div", { class: "row" }, ...(way === "A" ? [btn("Install Ollama and the starter models", "both"), btn("Cancel", "cancel", true)] : [btn("Install both", "both"), btn("Only the AI program", "one"), btn("Cancel", "cancel", true)])));
  }
  const [program, ...models] = X28_SITES("x");
  return h("div", { class: "x28-box" }, h("h5", {}, "Install the AI on this Deck?"),
    h("div", { class: "x28-head" }, h("span", {}, "What Install downloads"), h("b", {}, t.on ? "about 6.9 GB in all" : "about 1.5 GB in all")),
    h("div", { class: "x28-row" }, x28Tick(true, true), h("div", {}, "AI program (Ollama)", h("small", {}, "about 1.5 GB · needed")), h("em", {}, program.split(" · ")[0])),
    h("button", { type: "button", class: "x28-row" + (t.on ? "" : " off"), "aria-pressed": String(t.on), onclick: () => act("tick") }, x28Tick(t.on), h("div", {}, "Starter models", h("small", {}, "about 5.3 GB · for answers, notes and voice input"), ...models.map((m) => h("small", {}, m)))),
    ...(t.on ? tail : tail.slice(1)),
    h("div", { class: "row" }, btn("Install", t.on ? "both" : "one"), btn("Cancel", "cancel", true)));
}
/* The box twice: folded to the width of a phone, so that it can be read and pressed, and its true shape, smaller. */
function x28Box(way, go) {
  const hold = h("div", { class: "t22-stage" }), t = { on: true };
  const act = (what) => { if (what === "tick") { t.on = !t.on; draw(); } else go(what); };
  const draw = () => {
    const true_ = h("div", { class: "x28-true", inert: true, "aria-hidden": "true" }, h("div", {}, x28BoxIn(way, t, () => {})));
    x28Wide.observe(true_);
    hold.replaceChildren(vPanel({}, x28BoxIn(way, t, act)), t22Cap("On the Deck the box is wider. This is its true shape, smaller:"), true_);
  };
  draw();
  return hold;
}
const x28Wide = new ResizeObserver((list) => { for (const e of list) if (e.contentRect.width) e.target.style.setProperty("--wz", (e.contentRect.width / 692).toFixed(4)); });

/* The AI tab. card: null, "one" (Installing Ollama) or "both" (Setting up the AI). stopped: the card was stopped. */
function x28AiTab({ press, card, stop, stopped }) {
  const body = h("div", { class: "s2-body" }, h("p", { class: "s2-lab" }, h("b", {}, "Local Ollama setup")),
    card ? h("div", { class: "x28-job" }, h("div", {}, h("b", {}, card === "both" ? "Setting up the AI" : "Installing Ollama"), h("button", { type: "button", class: "v-ring", onclick: stop }, "Cancel")), h("u", {}), h("p", {}, "Installing the newest Ollama"), h("p", { class: "far" }, "Downloading Ollama: 177 MB of 1681 MB"), h("p", { class: "from" }, `From ollama.com, github.com and ${card === "both" ? 6 : 3} more`))
      : h("button", { type: "button", class: "s2-teal v-ring", onclick: press }, "Install Ollama"),
    h("div", { class: "s2-models x28-models" }, h("span", {}, "AI models"), h("em", {}, "Open source only"), h("i", {}, "›")),
    card ? null : h("p", { class: "s2-idle" + (stopped ? " x28-quiet" : "") }, stopped ? "Cancelled." : "Install the official daemon, restart the service if needed, then pull models. Prefer stable Wi‑Fi."));
  const strip = h("div", { class: "v-strip2" }, h("b", {}, card ? (card === "both" ? "Setting up the AI" : "Installing Ollama") : "Install Ollama"),
    card ? "Install in progress — first-time setup can take up to 5 minutes. Keep Wi‑Fi on and avoid sleep or reboot until it finishes." : "First-time Install Ollama can take up to 5 minutes (download and setup). Use stable Wi‑Fi and AC power where possible.");
  const page = vPanel({ high: 392 }, vTabs(2, V_FOUR), h("div", { class: "v-pane s2-pane" }, vSection({ t: "AI and models", open: true, sum: "on this Deck", rows: [{ s: "Run the AI on this Deck", on: true }, { s: "Start the AI with the Deck", on: false }, body] })), strip);
  page.firstChild.classList.add("s2");
  return page;
}

function x28Cancel(way) {
  const tab = (o) => (go) => x28AiTab({ press: () => go("box"), stop: () => go("stop"), ...o });
  const start = [["button", "The button", "A Deck without an AI. You press “Install Ollama”.", tab({})],
    ["box", "The box", way === "C" ? "Tick what you want. The highlight starts on Cancel." : "The highlight starts on Cancel. The B button does the same as Cancel.", (go) => x28Box(way, go)]];
  const both = ["both", way === "A" ? "Install" : way === "B" ? "Install both" : "Both ticked", "Everything downloads, one after the other.", tab({ card: "both" })];
  const stop = ["stop", "Cancel again", "Only this second Cancel stops it.", tab({ stopped: true })];
  if (way === "A") return x28Flow("box", [...start, ["cancel", "Press Cancel", "You pressed Cancel. <b>The AI program downloads all the same.</b>", tab({ card: "one" })], stop, both]);
  return x28Flow("box", [...start, ["cancel", "Press Cancel", "<b>Nothing was downloaded.</b> You are back where you were.", tab({})],
    ["one", way === "B" ? "Only the program" : "One ticked", "Only the AI program downloads, 1.5 GB.", tab({ card: "one" })], both, ["stop", "Stop it later", "Cancel on the running download stops it, as today.", tab({ stopped: true })]]);
}

/* How often you press, from the moment the box opens with the highlight on Cancel */
function x28Presses() {
  const row = (what, ...n) => h("tr", {}, h("td", {}, what), ...n.map((x) => h("td", { html: x })));
  return h("div", { class: "x28-top" }, t22Lead("You press “Install Ollama” on a Deck without an AI. This box opens. <b>Its Cancel still downloads the AI program, 1.5 GB.</b> Only the small print says so.",
    "Your rule since 19 November: Cancel stops everything."),
  h("div", {}, h("table", { class: "x28-count" }, h("thead", {}, h("tr", {}, h("th", {}, "Presses in the box to get"), h("th", {}, "A"), h("th", {}, "B"), h("th", {}, "C"))),
    h("tbody", {}, row("the program and the models", "2", "3", "2"), row("only the program", "1", "2", "4"), row("nothing", "<b>cannot be done</b>", "1", "1")))));
}

TABS.push({
  id: "b28-t1", n: 1, name: "Cancel", stars: 0, title: "A Cancel that still installs", today: [], deciding: [], howto: "",
  controls: x28Presses,
  settled: ["The same box opens from “Update the AI” while no AI model is there. It gets the same buttons.",
    "The highlight starts on Cancel, and Cancel stands on the right, as in every box that asks before a download.",
    "Three buttons in one row are not new. The box “Where should the AI run?” of the first setup has them too. The rows to tick on C are also from there.",
    "With B or C the box says “the AI program (Ollama)”, so that you know what the button means.",
    "While internet downloads are off, the box asks about that first, with two buttons. It stays as it is. Its Cancel already installs nothing.",
    "What you left out at the first setup stays out here too, and the box says so, as today."],
  options: [
    { id: "a1-A", group: "a1", groupTitle: "What should Cancel do here?", label: "A", title: "As today", desc: "",
      build: () => [t22Line("Cancel and the B button download the AI program. Nothing in the box lets you out."), x28Cancel("A")] },
    { id: "a1-B", group: "a1", label: "B", sug: true, title: "A third button", desc: "",
      build: () => [t22Line("Every button does what it says, and Cancel stops everything here too.", true), x28Cancel("B")] },
    { id: "a1-C", group: "a1", label: "C", title: "Two rows to tick", desc: "",
      build: () => [t22Line("Cancel stops everything too. You see what each part costs. But to get only the program, you press two times more than on B."), x28Cancel("C")] },
  ],
});
