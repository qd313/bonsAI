/* ============================================================
   Tab 2: a question stopped before any words came (MainTabChatTranscript.tsx).
   Today the saved answer is the back end's own "Request cancelled.", drawn as an answer with no Copy, and Retry is held back
   for it. A stop with some words draws "Stopped — partial answer kept." above the answer, with Retry. "Stopped." is the live
   turn's own line for a stop with no words. After a stop with no words the question goes back into the box; with some words
   it does not. The arrow is reached with Left from the question only.
   ============================================================ */
const T7S_Q = "Best charms for Soul Master?";
const T7S_CHIPS = ["Help me beat this boss or encounter", "Where do your game tips come from?"].map((text) => ({ text }));
const t7sCards = [];
let t7sState = 0;   // 0 right after Stop, 1 opened again later, 2 stopped after some words
function t7sPanel(way) {
  const some = t7sState === 2, arrow = some || way !== "today" ? "stop" : null;
  const under = some ? [h("p", { class: "t7-stopped" }, "Stopped — partial answer kept."), t7A(["Take <b>Shaman Stone</b> if you use spells. It makes them hit much harder.", "Soul Catcher helps you"]), t7More()]
    : way === "today" ? [t7A(["Request cancelled."], false)] : way === "A" ? [h("p", { class: "t7-stopped" }, "Stopped.")] : [];
  const root = t7Panel({ game: "Hollow Knight", chat: "Hollow Knight help", chips: T7S_CHIPS, typed: t7sState === 0 ? T7S_Q : "", turn: h("div", { class: "dn-turn" }, t7Q(T7S_Q, arrow), ...under) });
  const q = $("[data-is=q]", root), redo = $("[data-is=redo]", root);
  q.setAttribute("data-start", "");
  root.addEventListener("deckkey", (e) => {
    const { key, stop: cur } = e.detail;
    if (!cur) return;
    const onQ = cur === q || cur === redo;
    if (key === "A" && cur !== redo) { e.preventDefault(); root.say("On the Deck, A does its usual job here."); }
    else if (key === "Left" && cur === q) { e.preventDefault(); if (redo) { Deck.setRing(root, redo); root.say("Left: the round arrow. A asks the same question again."); } else root.say("Left: nothing there. This question has no round arrow."); }
    else if (key === "Right" && onQ) { e.preventDefault(); Deck.setRing(root, q); }
    else if (key === "Up" && onQ) { e.preventDefault(); root.say("On the Deck, Up goes on to the chat's name. The drawing ends here."); }
    else if (key === "Up" || key === "Down") {
      e.preventDefault();
      const list = [q, ...$$("[data-is=ans], .dn-more", root), root.chips.firstChild, root.dock.field];
      const at = cur.dataset.is === "chip" ? list.length - 2 : Math.max(0, list.indexOf(cur)), to = at + (key === "Down" ? 1 : -1);
      if (to >= list.length) root.say("On the Deck, Down goes on to the buttons under the question box. The drawing ends here."); else Deck.setRing(root, list[to]);
    }
  });
  root.addEventListener("click", (e) => {
    if (e.target.closest(".t7-redo")) { e.stopPropagation(); root.say("The same question is asked again, and the answer comes here."); }
    else if (e.target.closest("[data-stop], .k2-ask, .k2-mic")) root.say("On the Deck this does its usual job. This drawing is about the stopped question.");
  });
  return root;
}
function t7sCard(way, why, facts) {
  return () => {
    const hold = h("div", { class: "deck-swap" }), said = h("p", { class: "dn-said", "aria-live": "polite" });
    let root, t = null;
    const say = (x) => { said.textContent = x; };
    const start = () => {
      clearTimeout(t); root = t7sPanel(way); root.say = say;
      root.addEventListener("ringmove", (e) => { const is = e.detail.el.dataset.is; say("The highlight is on " + ({ q: "the question", redo: "the round arrow", ans: t7sState === 2 ? "the answer" : "“Request cancelled.”", more: "Show details", chip: "a suggestion button", box: "the question box" }[is]) + "."); });
      hold.replaceChildren(root); Deck.setRing(root, $("[data-is=q]", root), { scroll: false });
      say(["You pressed Stop before the answer began. Your words are back in the question box.", "You open this chat again later. The question box is empty.", "You pressed Stop after some words had come. This looks the same on all three cards, and it is not changing."][t7sState]);
    };
    const play = () => {
      start(); Deck.activate(root);
      const mine = root, can = !!$("[data-is=redo]", root);
      t = setTimeout(() => { Deck.press(mine, "Left"); t = setTimeout(() => { if (can) Deck.press(mine, "A"); else say(t7sState === 0 ? "To ask again you go down to the question box and press Ask." : "To ask again you type the whole question again."); }, 2200); }, 1300);
    };
    t7sCards.push({ start, play, stop: () => clearTimeout(t) });
    start();
    hold.addEventListener("pointerdown", () => clearTimeout(t));
    return [why ? t7Sug(why) : t7Even(), hold, h("div", { class: "dn-ctl" }, t7Btn("▶ Show me: ask it again", play, "go"), t7Btn("Start again", start)), said, t7Facts(facts)];
  };
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-b6pad]")) t7sCards.forEach((c) => c.stop()); }, true);
TABS.push({
  id: "b17-t2", n: 2, name: "A question you stopped", stars: 1, title: "You stopped a question before any words came",
  today: ["You ask, and press Stop before the answer begins.", "“Request cancelled.” then stands in an answer bubble, as if the AI had said it.", "The question has no round arrow. When you come back later, you must type it again."],
  deciding: ["What stands under the question, and does the round arrow come back?", "An answer stopped halfway already has a quiet line and the arrow. The third button below shows it."],
  howto: "Choose a moment with the first three buttons. All three cards change together. Then press “Show me”, or tap a panel and press Left on the pad to go to the round arrow.",
  controls: () => h("div", { class: "t7-top" },
    h("p", { class: "dn-odd" }, h("b", {}, "The first card may look odd, and it is how the plugin draws it today. "), "Those words are the plugin's own. They only look like an answer."),
    t7Choice("When you look at the chat", ["Right after Stop", "Opened again later", "Stopped after some words"], (i) => { t7sState = i; t7sCards.forEach((c) => c.start()); }),
    h("div", { class: "dn-ctl" }, t7Btn("▶ Ask it again on all three cards", () => t7sCards.forEach((c) => c.play()), "go"))),
  options: [
    { id: "b1-today", group: "b1", groupTitle: "How should the stopped question look?", today: true, label: "Today", title: "“Request cancelled.” as an answer", desc: "No round arrow on the question.",
      build: t7sCard("today", null, [["Good for", "You can see that it was stopped."], ["The catch", "It reads like the AI's words, and you cannot ask again with one press."]]) },
    { id: "b1-A", group: "b1", label: "A", title: "A quiet line, and the arrow", desc: "“Stopped.” stands under the question. The round arrow is back.",
      build: t7sCard("A", "it says what happened, and it matches an answer stopped halfway.", [["Good for", "Asking again with Left and A, also days later."], ["The words", "The plugin already has the word “Stopped.” for this moment."], ["The catch", "One short line of room."]]) },
    { id: "b1-B", group: "b1", label: "B", title: "Only the arrow", desc: "Nothing stands under the question.",
      build: t7sCard("B", null, [["Good for", "The least on screen."], ["The catch", "Later you cannot tell why there is no answer. Did you stop it, or did it fail? An older stopped question would show nothing at all, because only the newest has the arrow."]]) },
  ],
});
