/* ============================================================
   Board 11, tab 7: the plugin's own notes line when a cover opens by itself. Store id b11-t7.
   It can happen (checked by running the plugin's own rules on 2026-12-15): "Is there a secret ending?" is an ending
   question, so the back end covers the whole answer whatever the game (spoilers/ending_question_cover.py) and puts the
   line above the cover (put_notes_line_above_cover, board 10 tab 5, A); the screen then opens every cover on the five
   no-story games (spoilers/unwrapAskedEntitySpoilerFences.ts, spoilerTitleProfiles.ts), and nothing of the cover is
   drawn. With "Hide more" picked in Settings the cover stays shut and the line stays above it, on both cards.
   A: the line at the foot after a dash, as the plugin writes it under every answer with no cover
   (the Deck's picture plan111-P111-M7-NO-RESPONSE-TEXT-last-answer-try8.png shows that look).
   The question, the game and the answer's words are examples.
   ============================================================ */
const NL_LINE = "No close match in my notes, this answer leans on the model's own knowledge.";
const NL_ANS = ["No, Deep Rock Galactic: Survivor has no secret ending. You finish a run by beating the last boss and getting back to the drop pod.", "After that, what is left to do is the harder hazard levels and the other classes."];
function nlCard(k, why) {
  return () => {
    const said = h("p", { class: "bp-said", "aria-live": "polite" }), say = (t) => { said.textContent = t; };
    const line = (foot) => h("p", { class: foot ? "nl-foot" : "" }, foot ? "— " : null, h("i", {}, NL_LINE));
    const ans = aBubble2(k === "A" ? [...NL_ANS, line(true)] : [line(false), ...NL_ANS]);
    const panel = b11Main({ turn: h("div", { class: "k2-turn" }, qBubble2("Is there a secret ending?"), ans, ...rateRow()), chat: "Secret ending", game: "Deep Rock Galactic: Survivor" });
    panel.classList.add("nl");
    const first = $("p", ans), start = () => { panel.sc.scrollTop = 0; Deck.setRing(panel, first, { scroll: false }); };
    panel.addEventListener("ringmove", (e) => { const t = e.detail.el.textContent.trim(); say(e.detail.el.closest(".k2-answer") ? "You read: “" + t.slice(0, 70) + (t.length > 70 ? "…" : "") + "”" : "The ring is on " + t.slice(0, 40) + "."); });
    start();
    const P = bpPlayer(panel, say);
    return [why ? bpSug(why) : null, panel, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: read it", () => P.play(start, [["Down", ""], ["Down", ""]]), "go"), bpBtn("Start again", () => { P.stop(); start(); })), said];
  };
}
TABS.push({
  id: "b11-t7", n: 7, name: "The notes line, no cover", stars: 1,
  title: "When nothing is covered, where does the “No close match” line go?",
  today: ["On board 10 you picked this line above a closed cover, so you read it before you open the cover.", "Five games with no story to spoil, such as Deep Rock Galactic: Survivor, open covers by themselves. Ask one of them about its ending and no cover shows, but the line still stands first, above plain text."],
  deciding: ["Whether the line goes back under the answer when there is no closed cover. With a closed cover it stays above it, as you picked."],
  howto: "Read the top of each answer. Tap a panel and press Down to walk it. Other answers with no cover already have this line at the bottom.",
  options: [
    { id: "g1-today", group: "g1", today: true, label: "Today", title: "The line comes first, above plain text", desc: "You read about the notes before you read the answer.", build: nlCard("today") },
    { id: "g1-A", group: "g1", label: "A", title: "The line goes under the answer", desc: "The same words, after a dash, where they were before.", build: nlCard("A", "the answer comes first, as in every other answer with no cover.") },
  ],
});
