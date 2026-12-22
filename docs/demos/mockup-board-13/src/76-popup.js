/* ============================================================
   Board 13, tab 6: the pop-up when an answer breaks off while the panel is closed. Store id b13-t6.
   bonsaiReplyReadyToast.ts: title "Ask failed", words = the back end's own sentence, cut by Steam to one line. The sentences
   are the real ones (ollama_chat_stream.py, ollama_stream_failures.py). "Some arrived" is a long answer whose later part
   failed (rest_missing). When the first part fails nothing is kept. "Lost track" is line 92: the plugin could not ask how the
   answer is getting on, so the answer may still come. New words: M6.
   ============================================================ */
const M6_WHY = [["The connection dropped", "The connection was lost.", "Ollama stream ended before completion for model 'gemma4:e2b-it-qat'. Partial output was not used as the final answer.", "Ollama returned an incomplete stream for model 'gemma4:e2b-it-qat' (no completion marker and no assistant text)."],
  ["It took too long", "The AI took too long.", "Ollama did not finish within 120 seconds for model 'gemma4:e2b-it-qat'. On Steam Deck this usually means inference is on CPU", null],
  ["The AI had an error", "The AI had an error.", "Ollama streamed an error for model 'gemma4:e2b-it-qat'. llama runner process no longer running", null]];
function m6Words(k, got, w) {
  if (got === 2) return k === "today" ? ["Ask failed", "RPC timeout after 15000ms: get_background_game_ai_status"] : ["bonsAI lost track of your answer", "It may still arrive. Open bonsAI to look."];
  if (k === "today") return ["Ask failed", (got === 1 && M6_WHY[w][3]) || M6_WHY[w][2]];
  if (got === 0) return ["The answer stopped early", k === "A" ? "The part that arrived is kept in the chat." : M6_WHY[w][1] + " The first part is kept."];
  return ["The answer did not come through", k === "A" ? "Open bonsAI to ask again." : M6_WHY[w][1] + " You can ask again."];
}
function m6Card(k, why, cost) {
  return () => {
    const [said, say] = pgSaid(), scr = h("div", { class: "m6-scr" });
    let got = 0, w = 0, t = null;
    const cut = () => { const s = $(".pop span", scr); return s && s.scrollWidth > s.clientWidth + 1; };
    const draw = (go) => {
      const [a, b] = m6Words(k, got, w), p = popUp(a, b); if (go) p.classList.add("go");
      scr.replaceChildren(h("span", { class: "m6-game" }, "Your game is on screen. bonsAI is closed."), p);
      const what = ["Half of the answer had arrived. It is waiting in the chat.", "Nothing was kept. The question is still in the chat.", "bonsAI could not check on the answer. It may still be on its way."][got];
      say(what + (cut() ? " The pop-up's words run out before they say so." : ""));
    };
    draw(); bpShown(scr, () => draw());
    const whyRow = pgChoice("What went wrong:", M6_WHY.map((x) => x[0]), (i) => { clearTimeout(t); w = i; draw(true); });
    const caseRow = pgChoice("What arrived:", ["Some of it", "Nothing", "Not known"], (i) => { clearTimeout(t); got = i; whyRow.hidden = i === 2; whyRow.style.display = i === 2 ? "none" : ""; draw(true); }), bs = $$("button", caseRow);
    return [why ? bpSug(why) : null, h("div", { class: "deck-wrap" }, scr), said, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: some, then nothing", () => { bs[0].click(); t = setTimeout(() => bs[1].click(), 3500); }, "go")), caseRow, whyRow, bpCost(cost)];
  };
}
TABS.push({
  id: "b13-t6", n: 6, name: "“Ask failed”", stars: 1,
  title: "An answer breaks off while bonsAI is closed: what the pop-up says",
  today: ["You ask, close the panel and go back to your game. The answer breaks off. A pop-up says “Ask failed” and starts a technical sentence that Steam cuts after one line.", "When half of a long answer arrived, that half is waiting in the chat. The pop-up does not say so."],
  deciding: ["The words in the pop-up. Steam gives it one line for the title and one for the rest."],
  howto: "Only the lower right corner of the screen is drawn. The buttons switch between some text, no text and not known, and between the three things that can go wrong. This has not been filmed on the Deck. The pop-up's size is from another bonsAI pop-up.",
  options: [
    { id: "f1-today", group: "f1", today: true, label: "Today", title: "“Ask failed” and a technical sentence", desc: "The end of the sentence is never seen.", build: m6Card("today", null, "you may think everything is lost and ask again.") },
    { id: "f1-A", group: "f1", label: "A", title: "What happened to your answer", desc: "It says that the answer stopped early and whether a part is kept.", build: m6Card("A", null, "it does not say what went wrong. When a part is kept, the line under the answer in the chat does.") },
    { id: "f1-B", group: "f1", label: "B", title: "The same, with the reason", desc: "The reason comes first, in a few plain words.", build: m6Card("B", "one glance tells you what is kept and whether to look at your connection.", "it is a little fuller. When nothing arrived, the plugin first has to pass the reason along.") },
  ],
});
