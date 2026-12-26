/* ============================================================
   Board 11, tab 5: the words while one model you picked yourself downloads. Store id b11-t5.
   Words today: src/features/ai-connection/ollamaSetupJob.ts (TITLES.update, resultOf, pullLines), the back end's end
   sentences (ollama_server_restart.py update_result_line; ollama_pull_failure_text.py; "Cancelled."), and the Ollama
   tab's line under the buttons (OllamaSetupStatusLine.tsx). Seen on the Deck: "Updating AI & models / Downloading
   model 1 of 1 · qwen3:0.6b" (plan107-P107-X2-CANCEL-ROUTES-01-about-bar.png) and "Update finished / Ollama 0.40.22 is
   ready. Downloaded 1 model.".
   On the Ollama tab the card stands in place of "Update AI & models" while it runs, so there is no bar there.
   Look: downloads/jobLook.ts, by way of board 10 tab 3 (copied, own prefix dw). The download numbers are examples.
   New words: everything on A.
   ============================================================ */
const DW_TAG = "qwen3:1.7b", DW_SITES = "From ollama.com, github.com and 3 more";
const DW_FAR = "620 MB of 1.4 GB · 25 MB/s · about 31s left";
const DW_FAIL = "ollama pull qwen3:1.7b failed with exit code 1. Last output: Error: max retries exceeded: no route to host";
const DW = {
  today: {
    run: { title: "Updating AI & models", line1: "Downloading model 1 of 1 · " + DW_TAG, line2: DW_FAR, bar: "Downloading model 1 of 1 · " + DW_TAG },
    ok: ["Update finished", "Ollama 0.40.22 is ready. Downloaded 1 model."],
    quiet: ["Update cancelled", "Cancelled."],
    bad: ["Update failed", DW_FAIL],
  },
  A: {
    run: { title: "Downloading " + DW_TAG, line1: DW_FAR, line2: "", bar: DW_FAR },
    ok: [DW_TAG + " is ready", "You can use it now."],
    quiet: ["Download cancelled", DW_TAG + " was not kept."],
    bad: ["Could not download " + DW_TAG, "No connection to the download site. Try again."],
  },
};
const DW_STATES = [["run", "Running"], ["ok", "Finished"], ["quiet", "Cancelled"], ["bad", "Failed"]];
function dwBar(k, st) {
  const W = DW[k];
  if (st === "run") return h("div", { class: "dw-bar", "data-tone": "run" },
    h("div", { class: "dw-row" }, h("span", { class: "dw-spin" }), h("span", { class: "dw-title" }, W.run.title), h("button", { type: "button", class: "dw-cancel", "data-stop": "" }, "Cancel")),
    h("div", { class: "dw-line" }, W.run.bar), h("div", { class: "dw-prog" }, h("span", { style: "width:43%" })));
  return h("div", { class: "dw-bar", "data-tone": st }, h("div", { class: "dw-row" }, h("span", { class: "dw-mark" }, st === "ok" ? "✓" : "✕"), h("span", { class: "dw-title" }, W[st][0])), h("div", { class: "dw-line" }, W[st][1]));
}
/* The Ollama tab's "Local Ollama setup" block: the card while it runs, else the button and the result under it */
function dwOllama(k, st) {
  const W = DW[k], run = st === "run";
  const btn = (t) => h("button", { type: "button", class: "dw-btn", "data-stop": "" }, t);
  const card = h("div", { class: "dw-card" }, h("div", { class: "dw-chead" }, h("b", {}, W.run.title), h("button", { type: "button", class: "dw-cancel", "data-stop": "" }, "Cancel")), h("div", { class: "dw-cprog" }, h("span", { style: "width:43%" })),
    h("div", { class: "dw-z1" }, W.run.line1), h("div", { class: "dw-z2" }, W.run.line2 || DW_SITES), W.run.line2 ? h("div", { class: "dw-z3" }, DW_SITES) : h("div", { class: "dw-z3" }, ""));
  /* the tab's own line shows the sentence alone today; on A it needs the name with it */
  const line = run ? "" : k === "today" ? W[st][1] : st === "quiet" ? `${W[st][0]}. ${W[st][1]}` : `${W[st][0]}. ${W[st][1]}`;
  const result = run ? "" : h("div", { class: "dw-res", "data-tone": st }, (st === "ok" ? "✓ " : st === "bad" && k === "today" ? "Failed: " : "") + line);
  return h("div", { class: "scroll", style: "padding:0 0 8px" }, h("div", { class: "k-sec first" }, "AI & models"),
    h("button", { type: "button", class: "k-row", "data-stop": "" }, h("span", { class: "k-l" }, "Run AI on this Deck"), h("span", { class: "k-sw on" })),
    h("button", { type: "button", class: "k-row", "data-stop": "" }, h("span", { class: "k-l" }, "Start the AI with the Deck"), h("span", { class: "k-sw on" })),
    h("div", { class: "dw-lbl" }, h("b", {}, "Local Ollama setup"), " Installed: " + (st === "ok" ? 3 : 2)), run ? card : btn("Update AI & models"), btn("AI models"), result, run ? "" : h("div", { class: "dw-sites" }, "From ollama.com, github.com, githubusercontent.com, registry.ollama.ai and cloudflarestorage.com"));
}
function dwPanel(k, say) {
  const holder = h("div", { style: "display:contents" });
  const root = deckFrame({ header: false, body: holder });
  root.classList.add("dw");
  root.show = (where, st) => {
    if (where === "main") {
      const sc = h("div", { class: "scroll k2-scroll" }, h("div", { class: "k2-turn" }, qBubble2(SAMPLE.q, { stop: false }), aBubble2(SAMPLE.a.slice(0, 2), { stopEach: false })));
      holder.replaceChildren(b11Bar(1), nameRow2("Hollow Knight help", 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dock2(), dwBar(k, st));
    } else holder.replaceChildren(b11Bar(2), h("div", { class: "k2-gap" }), dwOllama(k, st));
    const c = $(".dw-cancel", root) || $(where === "main" ? ".k2-field" : ".dw-btn", root);
    Deck.setRing(root, c, { scroll: false });
  };
  return root;
}
function dwCard(k, why) {
  return () => {
    const panel = dwPanel(k), s = { where: "main", st: "run" };
    const a = DW_STATES.map(([id, t]) => bpBtn(t, () => { P.stop(); s.st = id; draw(); })), b = [["main", "On the Main tab"], ["ollama", "On the Ollama tab"]].map(([id, t]) => bpBtn(t, () => { P.stop(); s.where = id; draw(); }));
    const draw = () => { panel.show(s.where, s.st); a.forEach((x, i) => x.setAttribute("aria-pressed", String(DW_STATES[i][0] === s.st))); b.forEach((x, i) => x.setAttribute("aria-pressed", String((i ? "ollama" : "main") === s.where))); };
    const P = bpPlayer(panel, () => {});
    panel.addEventListener("click", (e) => { if (e.target.closest(".dw-cancel")) { P.stop(); s.st = "quiet"; draw(); } });
    draw();
    const go = (st) => [() => { s.st = st; draw(); }, ""];
    return [why ? bpSug(why) : null, h("div", { class: "bp-ctl" }, ...b), h("div", { class: "bp-ctl" }, ...a), panel,
      h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: start to finish", () => P.play(() => { s.st = "run"; draw(); }, [go("run"), go("ok")]), "go")),
      k === "A" ? bpP("With two or more ticked: ", h("b", {}, "“Downloading 2 models”"), " and ", h("b", {}, "“2 models are ready”"), ". A very long name is cut at the end with “…”.") : bpP("The word “Update” comes from the “Update AI & models” button, which downloads every installed model again. A model you pick yourself borrows its words.")];
  };
}
const dwStrip = () => bpAbove(h("section", { class: "bp-zoom" }, h("p", {}, h("b", {}, "Side by side. "), "The bar at the bottom of the panel, at its real size, in all four cases."),
  h("div", { class: "bp-pair dw dw-strip" }, ...["today", "A"].map((k) => h("div", {}, h("b", {}, k === "A" ? "A" : "Today"), ...DW_STATES.map(([st, t]) => h("div", {}, h("span", {}, t), dwBar(k, st))))))));
TABS.push({
  id: "b11-t5", n: 5, name: "Download words", stars: 1,
  title: "You pick one model to download: what should the bar call it?",
  today: ["You tick one model and press Pull. The bar says “Updating AI & models”, and at the end “Update finished”, though you updated nothing. The model's name is only in the small line, and not at all at the end."],
  deciding: ["Whether the bar names the model you picked. The button “Update AI & models” keeps its own words, and so do the first-time setup and “Installing Ollama”."],
  howto: "Read the four pairs first. Then tap the buttons above a panel to see each case on the Main tab and on the Ollama tab.",
  options: [
    { id: "e1-today", group: "e1", today: true, label: "Today", title: "“Updating AI & models”, then “Update finished”", desc: "The same words as a real update.", build: () => [...dwCard("today")(), dwStrip()] },
    { id: "e1-A", group: "e1", label: "A", title: "“Downloading qwen3:1.7b”, then “qwen3:1.7b is ready”", desc: "The name you picked is in the title from start to finish, and a failure says in plain words what to do.",
      build: dwCard("A", "the words say what you did, and you can tell a download from an update.") },
  ],
});
