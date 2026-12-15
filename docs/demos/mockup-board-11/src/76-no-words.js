/* ============================================================
   Board 11, tab 6: "No response text." when the AI did write something. Store id b11-t6. Two calls.
     f1  the AI wrote only a set of choices, and bonsAI could not read it (strategy/unread_menu_block.py takes the block
         out; nothing is left, so ollama_service.py puts in the placeholder).
     f2  the AI wrote only a checklist, with no sentences: the checklist is read and drawn (StrategyChecklistPanel.tsx)
         under an answer that says "No response text.".
   Neither was seen on the Deck in eight tries (plan111-P111-M7-NO-RESPONSE-TEXT.json); both come from reading the code.
   A set of choices that CAN be read already gets a sentence of its own, "Choose where you are stuck below." (the
   same Deck run, try 1). The round arrow on the newest question is the plugin's own "Retry same prompt" button
   (buildTurnHeaderElement.tsx); Left from the question reaches it.
   Question, steps and chat are examples. New words: NW_SAY.
   ============================================================ */
const NW_NONE = "No response text.";
const NW_SAY = { choices: "The AI wrote only a list of choices, and bonsAI could not read it. Press the round arrow on your question to ask again.", steps: "Here are the steps. Tick each one as you go." };
const NW_Q = { f1: "how do I get past the Mantis Lords", f2: "give me the steps to reach the City of Tears" };
const NW_STEPS = ["Take the lift down from the Forgotten Crossroads", "Cross the Fungal Wastes to its east side", "Go through the big door at the far end"];
function nwSteps(st, redraw) {
  const el = h("div", { class: "nw-list" }, h("div", { class: "nw-t" }, "Reach the City of Tears"),
    h("div", { class: "nw-n" }, "Your ticks are saved until you ask a new Strategy question, leave Strategy mode, or use Clear cache or Clear all data in Settings."));
  NW_STEPS.forEach((t, i) => {
    const covered = i > st.shown, next = i === st.shown + 1, on = st.ticked.has(i), goal = i === NW_STEPS.length - 1 && !covered;
    const b = h("button", { type: "button", class: "nw-step" + (covered ? " cov" : "") + (on ? " on" : "") + (goal ? " goal" : ""), "data-stop": "" }, h("i", {}, on ? "✔" : ""), h("span", {}, h("b", {}, covered ? `Step ${i + 1}` : t), covered ? h("small", {}, next ? "A shows this step" : "Covered") : ""));
    b.addEventListener("click", () => { if (covered) { if (next) st.shown = i; } else if (on) st.ticked.delete(i); else { st.ticked.add(i); st.shown = Math.max(st.shown, Math.min(i + 1, NW_STEPS.length - 1)); } redraw(i); });
    el.append(b);
  });
  return el;
}
function nwPanel(call, k, say) {
  const st = { shown: 0, ticked: new Set(), again: false };
  const turn = h("div", { class: "k2-turn" });
  const root = b11Main({ turn, chat: "Hollow Knight help", game: "Hollow Knight" });
  root.classList.add("nw");
  function draw(i) {
    const q = qBubble2(NW_Q[call]), redo = $(".k2-redo", q);
    q.setAttribute("data-row", "q"); q.removeAttribute("data-stop");
    const qt = $(".k2-qt", q); qt.setAttribute("data-stop", ""); qt.setAttribute("data-row", "q");
    redo.setAttribute("data-stop", ""); redo.setAttribute("data-row", "q"); redo.setAttribute("aria-label", "the round arrow");
    redo.addEventListener("click", () => say("On the Deck this asks the same question again."));
    const words = call === "f1" ? (k === "today" ? NW_NONE : NW_SAY.choices) : k === "today" ? NW_NONE : k === "A" ? NW_SAY.steps : null;
    const ans = words ? aBubble2([words]) : null;
    turn.replaceChildren(...[q, ans, call === "f2" ? nwSteps(st, (n) => draw(n)) : null, ...rateRow()].filter(Boolean));
    const at = i == null ? $(".k2-answer p", root) || $(".nw-step", root) : $$(".nw-step", root)[i];
    Deck.setRing(root, at, { scroll: i != null });
  }
  root.addEventListener("ringmove", (e) => { const el = e.detail.el; say("The ring is on " + (el.getAttribute("aria-label") || el.textContent).trim().slice(0, 60) + "."); });
  root.reset = () => { st.shown = 0; st.ticked.clear(); root.sc.scrollTop = 0; draw(); };
  root.reset();
  return root;
}
function nwCard(call, k, why) {
  return () => {
    const said = h("p", { class: "bp-said", "aria-live": "polite" }), say = (t) => { said.textContent = t; };
    const panel = nwPanel(call, k, say), P = bpPlayer(panel, say);
    const steps = call === "f1" ? [["Up", "Up: your question."], ["Left", "Left: the round arrow. Press A there to ask again."]]
      : k === "B" ? [["A", "A ticks the first step, and the second one opens."], ["Down", "Down: the second step."]] : [["Down", "Down: the first step."], ["A", "A ticks it, and the second one opens."], ["Down", "Down: the second step."]];
    say("The answer has just arrived.");
    return [why ? bpSug(why) : null, panel, h("div", { class: "bp-ctl" }, bpBtn(call === "f1" ? "▶ Show me: ask again" : "▶ Show me: the steps", () => P.play(panel.reset, steps), "go"), bpBtn("Start again", () => { P.stop(); panel.reset(); say("The answer has just arrived."); })), said];
  };
}
TABS.push({
  id: "b11-t6", n: 6, name: "“No response text.”", stars: 1,
  title: "The AI wrote something, but the answer says “No response text.”",
  today: ["Two rare cases are left. In one, the AI wrote only a set of choices (“where are you stuck?”) and bonsAI could not read them. In the other, it wrote only a checklist, and the checklist shows fine.", "In both, the answer itself says “No response text.”, as if the AI had said nothing."],
  deciding: ["What the answer should say in each case. They are two separate questions, so pick one card in each."],
  howto: "Tap a panel, then use the pad at the bottom of the page. On the checklist, A ticks a step and opens the next one. Both cases come from reading the code; eight tries on the Deck did not bring one up.",
  options: [
    { id: "f1-today", group: "f1", groupTitle: "1. Only a set of choices, and it could not be read", today: true, label: "Today", title: "“No response text.”", desc: "Nothing says what went wrong or what to do.", build: nwCard("f1", "today") },
    { id: "f1-A", group: "f1", label: "A", title: "One sentence: what happened, and what to do", desc: "It points at the round arrow on your question, the plugin's own “ask again” button.", build: nwCard("f1", "A", "you know it was not your fault, and which button helps.") },
    { id: "f2-today", group: "f2", groupTitle: "2. Only a checklist, with no sentences", today: true, label: "Today", title: "“No response text.” above a good checklist", desc: "This one looks broken, and the drawing is right: the words deny the checklist under them.", build: nwCard("f2", "today") },
    { id: "f2-A", group: "f2", label: "A", title: "One sentence that leads into the steps", desc: "The checklist under it is the same.", build: nwCard("f2", "A", "a set of choices on its own already gets such a sentence (“Choose where you are stuck below.”), so the two match.") },
    { id: "f2-B", group: "f2", label: "B", title: "The checklist alone", desc: "No answer bubble at all. “Copy” sits in that bubble, so this answer would have no “Copy”.", build: nwCard("f2", "B") },
  ],
});
