/* ============================================================
   Tab 2: when the AI is silent. Store id b25-t2.
   Today's words are the plugin's own: OllamaLocalSetupBlock.tsx, ollamaTabFolds.ts, OllamaConnectionLine.tsx, OllamaSetupStatusLine.tsx, OllamaModelsButton.tsx,
   localOllamaStarterSet.tsx, downloadSites.ts, ollamaSetupJob.ts, py_modules/backend/ollama/ollama_connection_test.py, py_modules/backend/ask/ollama_stream_failures.py,
   src/shared/deckyCall.ts. Amber "Starting the AI" is board 21's pick (tab 4). The AI tab's look: workshop:test-evidence/plan117-C4-NAMES-LOOK.png.
   "Ask again" has the look of "Ask anyway" (plan117-C6-ASK-ANYWAY.png).
   What the press really does (read in useLocalOllamaSetupFlow.tsx and local_ollama_setup_service.py): it downloads the program again, starts the AI when nothing
   answers, then looks for newer versions of the models. It deletes no model. With a silent AI it first opens the box about starter models, and it can stop an AI that
   hangs only when that one runs as a start-up service.
   ============================================================ */
const S2_KIND = {
  today: { name: "Install Ollama", help: "First-time Install Ollama can take up to 5 minutes (download and setup). Use stable Wi‑Fi and AC power where possible.", job: "Installing Ollama",
    line: "Could not start or reach Ollama on this device. Try Starter setup in Connection, or run ollama serve from Desktop Konsole.",
    box: ["Also install the starter models?", ["About 6.9 GB in all:", "…", "Keep the Deck awake and online. It takes a while. Cancel or B installs Ollama only."], ["Install Ollama and the starter models", "Cancel"]] },
  A: { name: "Repair the AI", help: "Downloads the AI program again, about 1.5 GB, and starts it. Your models stay.", job: "Repairing the AI", line: "It does not answer. Repair it above.",
    box: ["Repair the AI?", ["Downloads the AI program again, about 1.5 GB, and starts it. Your models stay."], ["Repair", "Cancel"]] },
  B: { name: "Update the AI", job: "Updating the AI", line: "It does not answer. Update it above.",
    box: ["Update Ollama?", ["Downloads about 1.5 GB for Ollama, then updates the models you have installed."], ["Update", "Cancel"]] },
};
const S2_LIGHT = { bad: "#f87171", busy: "#fbbf24", ok: "#4ade80" };
/* kind: today, A or B. first: which one has the highlight, "btn" or "line". Both can be pressed. */
function s2Tab(kind, first) {
  const K = S2_KIND[kind], hold = h("div", { class: "t22-stage" });
  let step = "idle", lit = first, ids = [];
  const later = (fn, ms) => ids.push(setTimeout(() => { fn(); draw(); }, ms));
  const again = h("button", { type: "button", class: "t22-go again", onclick: () => { ids.forEach(clearTimeout); ids = []; step = "idle"; lit = first; draw(); } }, "Start again");
  const run = () => { step = "load"; draw(); later(() => { step = kind === "today" ? "ok" : "start"; }, 1900); if (kind !== "today") later(() => { step = "ok"; }, 4300); };
  function draw() {
    const line = { idle: ["bad", "Not reachable: Test again", K.line], check: ["busy", "Checking the connection", "127.0.0.1:11434"], load: ["bad", "Not reachable: Test again", K.line], start: ["busy", "Starting the AI", "This takes a few seconds."],
      ok: ["ok", "Connected to this Deck's AI", "Ollama v0.40.22 · 2 models · 127.0.0.1:11434"] }[step === "box" ? "idle" : step];
    const name = step === "ok" ? "Update the AI" : K.name, on = (what) => (lit === what && step !== "box" ? " v-ring" : "");
    const top = step === "load"
      ? h("div", { class: "s2-job" }, h("div", {}, h("b", {}, K.job), h("span", {}, "Cancel")), h("i", {}, h("u")), h("p", {}, "Installing the newest Ollama"), h("p", { class: "far" }, "Downloading Ollama: 312 MB of 1442 MB"))
      : h("button", { type: "button", class: "s2-teal" + on("btn"), onclick: () => { lit = "btn"; if (step === "idle") step = "box"; draw(); } }, name);
    const body = h("div", { class: "s2-body" }, h("p", { class: "s2-lab" }, h("b", {}, "Local Ollama setup"), step === "ok" ? "Installed: 2" : null), top,
      h("div", { class: "s2-models" }, h("span", {}, "AI models"), h("em", {}, "Open source only (recommended)"), h("i", {}, "›")),
      kind === "A" || step === "ok" ? null : h("p", { class: "s2-idle" }, "Install the official daemon, restart the service if needed, then pull models. Prefer stable Wi‑Fi."),
      h("button", { type: "button", class: "s2-line" + on("line"), onclick: () => { lit = "line"; if (step === "idle") { step = "check"; later(() => { step = "idle"; }, 1300); } draw(); } },
        h("i", { style: `background:${S2_LIGHT[line[0]]}` }), h("span", {}, h("b", {}, line[1]), h("small", {}, line[2])), vIcon(ICONS2.redo)));
    const strip = h("div", { class: "v-strip2" }, h("b", {}, lit === "btn" ? name : line[1]), lit === "btn" ? K.help : line[2]);
    const says = step !== "load" && step !== "start" && (lit === "line" || (K.help && step !== "ok"));
    const page = vPanel({ high: 420 }, vTabs(2, V_FOUR), h("div", { class: "v-pane s2-pane" }, vSection({ t: "AI and models", open: true, sum: "on this Deck",
      rows: [{ s: "Run the AI on this Deck", on: true }, { s: "Start the AI with the Deck", on: false }, body] })), says ? strip : null,
    step === "box" ? h("div", { class: "s2-over" }, h("div", { class: "s2-box" }, h("h5", {}, K.box[0]), ...K.box[1].map((t) => h("p", {}, t)), vBtns(vBtn(K.box[2][0], run), vBtn(K.box[2][1], kind === "today" ? run : () => { step = "idle"; draw(); }, true)))) : null);
    page.firstChild.classList.add("s2");
    again.style.visibility = step === "ok" ? "" : "hidden";
    hold.replaceChildren(page, again);
  }
  draw();
  return hold;
}
const s2Both = (kind) => t22Views([["The button", () => s2Tab(kind, "btn")], ["The red line", () => s2Tab(kind, "line")]]);

/* ---------- nothing of an answer arrived ---------- */
const S2_SAYS = {
  today: { deck: "Ollama request failed for model 'gemma4:e2b-it-qat'. Check the Deck plugin log.", pc: "Could not reach Ollama at the configured host for model 'qwen3.6:27b'. Verify PC IP, firewall, and that Ollama is listening.", raw: "Error: RPC timeout after 15000ms: start_background_game_ai" },
  A: { deck: "No answer arrived. The connection to the AI was lost.", pc: "No answer arrived. bonsAI could not reach your PC." },
  B: { deck: "No answer arrived. The connection to the AI was lost. Press the round arrow on your question to ask again.", pc: "No answer arrived. bonsAI could not reach your PC. Press the round arrow on your question to ask again." },
};
function s2Chat(kind, where) {
  const hold = h("div", { class: "t22-stage" }), again = h("button", { type: "button", class: "t22-go again", onclick: () => draw("lost") }, "Start again");
  const ask = () => { draw("wait"); setTimeout(() => { if (hold.dataset.at === "wait") draw("done"); }, 1700); };
  function draw(at) {
    hold.dataset.at = at;
    const q = h("div", { class: "v-q" }, h("button", { type: "button", class: "s2-arrow" + (kind === "B" && at === "lost" ? " hot" : ""), "aria-label": "Ask the same question again", onclick: ask, html: ICONS2.redo }), h("span", {}, V_BOSS));
    const under = at === "wait" ? [vWait("<b>Waking the AI</b> · about 20 s left")] : at === "done" ? [vA("Hit him <b>from below while he makes orbs</b>. That is his open moment."), vRate()]
      : [vA(S2_SAYS[kind][where], kind === "A" ? h("button", { type: "button", class: "s2-ask v-ring", onclick: ask }, "Ask again") : null), vDet()];
    hold.replaceChildren(vPanel({ high: 286 }, vChat(q, ...under), vDock({ hint: "Ask anything." })), again);
    again.style.visibility = at === "lost" ? "hidden" : "";
  }
  draw("lost");
  return hold;
}
const s2Lost = (kind) => t22Views([["AI on the Deck", () => s2Chat(kind, "deck")], ["AI on a PC", () => s2Chat(kind, "pc")], ...(kind === "today" ? [["Raw words", () => s2Chat(kind, "raw")]] : [])]);

/* ---------- round two, after "When it fails, give the error message. Sugar coating it can be annoying for advanced users. We will cater to both": plain words and the
   real error together. Today the real one is only in the log (ollama_stream_failures.py, request_failed_reply and http_error_reply). The errors here are the ones Linux and Ollama
   write in such a case; the address is an example. first: "plain" or "error", which of the two stands on top. ---------- */
const S2_FAIL = {
  deck: ["No answer arrived. The connection to the AI was lost.", "ConnectionResetError: [Errno 104] Connection reset by peer · gemma4:e2b-it-qat"],
  pc: ["No answer arrived. bonsAI could not reach your PC.", "URLError: [Errno 113] No route to host · 192.168.1.20:11434 · qwen3.6:27b"],
  own: ["No answer arrived. The AI stopped with an error.", "HTTP 500: model runner has unexpectedly stopped, this may be due to resource limitations or an internal error · gemma4:e2b-it-qat"],
};
function s2Fail(first, which) {
  const hold = h("div", { class: "t22-stage" }), again = h("button", { type: "button", class: "t22-go again", onclick: () => draw("lost") }, "Start again");
  const ask = () => { draw("wait"); setTimeout(() => { if (hold.dataset.at === "wait") draw("done"); }, 1700); };
  function draw(at) {
    hold.dataset.at = at;
    const [plain, error] = S2_FAIL[which], P = h("p", {}, plain), E = h("p", { class: "s2-err" + (first === "error" ? " top" : "") }, error);
    const btn = h("button", { type: "button", class: "s2-ask v-ring", onclick: ask }, "Ask again");
    const under = at === "wait" ? [vWait("<b>Waking the AI</b> · about 20 s left")] : at === "done" ? [vA("Hit him <b>from below while he makes orbs</b>. That is his open moment."), vRate()] : [vA(...(first === "error" ? [E, P] : [P, E]), btn), vDet()];
    hold.replaceChildren(vPanel({ high: 330 }, vChat(vQ(V_BOSS), ...under), vDock({ hint: "Ask anything." })), again);
    again.style.visibility = at === "lost" ? "hidden" : "";
  }
  draw("lost");
  return hold;
}
/* The same pair in the AI models box, where today only the raw one stands (useTryOrderPlaces.ts). */
const s2ListFail = (first) => {
  const plain = h("p", {}, "Could not list models. The PC did not answer."), error = h("p", { class: "s2-err" + (first === "error" ? " top" : "") }, "RPC timeout after 13000ms: test_ollama_connection");
  return vPanel({}, h("div", { class: "s2-list" }, h("h5", {}, "AI models"), h("div", { class: "s2-row" }, h("span", { class: "v-btn fit" }, "Try again"), h("div", {}, ...(first === "error" ? [error, plain] : [plain, error])))));
};
const s2FailViews = (first) => t22Views([["AI on the Deck", () => s2Fail(first, "deck")], ["AI on a PC", () => s2Fail(first, "pc")], ["The AI’s own error", () => s2Fail(first, "own")], ["AI models box", () => s2ListFail(first)]]);

TABS.push({
  id: "b25-t2", n: 2, name: "Silent", stars: 2, title: "When the AI is silent", today: [], deciding: [], howto: "",
  controls: () => t22Lead("Sometimes the AI is installed, but it does not answer. bonsAI then says the wrong things."),
  settled: ["“Install Ollama” stays for a Deck that has no AI yet.", "The red line no longer sends you to “Starter setup”. That place is gone.", "Wherever something fails, you get both: plain words, and the real error with them. On the AI tab the error stands in the help line while the highlight is on the red line.", "The error takes four lines at most. The whole text is in the log.", "“Copy” takes the error along, so that you can search for it or send it to somebody.",
    "The gray lines about installing are gone while the button says “Repair the AI”.", "An AI that answers with an error is called broken, not silent.", "While bonsAI restarts the AI, the light is amber. You picked that on board 21.", "When a part of the answer did arrive, it stays, with the line it has today."],
  options: [
    { id: "a2-today", group: "a2", groupTitle: "The AI on your Deck does not answer. What does the button say?", today: true, label: "Today", title: "“Install Ollama”", desc: "",
      build: () => [t22Line("But it is installed. And the red line names a “Starter setup” that is gone."), ...s2Both("today")] },
    { id: "a2-A", group: "a2", label: "A", sug: true, title: "“Repair the AI”", desc: "",
      build: () => [t22Line("The help line says what the press does, and that your models stay. Press it.", true), ...s2Both("A"), t22Cap("To be built first: today the press starts with a question about starter models, and it cannot stop every AI that hangs.")] },
    { id: "a2-B", group: "a2", label: "B", title: "“Update the AI”", desc: "", build: () => [t22Line("The name it has when all is well. It does not tell you that this press can help."), ...s2Both("B")] },
    { id: "b2-today", group: "b2", groupTitle: "Nothing of an answer arrived. What does the chat say?", today: true, label: "Today", title: "Words for a programmer", desc: "", build: () => [t22Line("Hard to read, and nothing to press."), ...s2Lost("today")] },
    { id: "b2-A", group: "b2", label: "A", sug: true, title: "Plain words and “Ask again”", desc: "", build: () => [t22Line("One press asks the same question again.", true), ...s2Lost("A")] },
    { id: "b2-B", group: "b2", label: "B", title: "Plain words, no button", desc: "", build: () => [t22Line("You go up to your question and press the round arrow. Tap it here."), ...s2Lost("B")] },
    { id: "c2-A", group: "c2", groupTitle: "New: plain words and the real error. Which one stands on top?", label: "A", sug: true, title: "Plain words on top", desc: "", build: () => [t22Line("New people read the first line. The real error is right below, always there.", true), ...s2FailViews("plain")] },
    { id: "c2-B", group: "c2", label: "B", title: "The error on top", desc: "", build: () => [t22Line("You see the cause at once. The plain words explain it."), ...s2FailViews("error")] },
  ],
});
