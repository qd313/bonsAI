/* ============================================================
   Tab 4: your question had a screenshot. Store id b25-t4.
   The bubble: questionBubble.ts and buildTurnHeaderElement.tsx (the newest is open, up to five lines; an older one is closed, one line, with a small tag). The older
   list's look: workshop:test-evidence/plan105-P105-EARLIER-BY-GAME-01-try2-day-open.png. "1 screenshot" and "2 screenshots" are the words "Show details" uses
   (chip_short_labels.py). The pictures' names are kept with a saved question (chatSlotTurns.ts), a small copy of the picture is not. The questions and answers are examples.
   ============================================================ */
const S4_SIGN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M4 17.5l5-4.5 3.5 3 3.5-3.5 4.5 4.5"/></svg>';
const S4_ONE = "Where do I go from here?";
const S4_THREE = "I fell down this hole and I do not know the way back up. Is there a bench close by?";
const S4_SAYS = "Your picture shows a tall shaft with ledges on both sides. Try the ledges on the left first.";
const s4Sign = (n) => h("span", { class: "s4-sign", role: "img", "aria-label": n === 1 ? "1 screenshot" : `${n} screenshots` }, h("i", { html: S4_SIGN }), n > 1 ? h("u", {}, String(n)) : null);
const s4Words = (n) => h("small", { class: "s4-words" }, n === 1 ? "1 screenshot" : `${n} screenshots`);
const s4Text = (way, text, n) => h("span", {}, way === "A" && n ? s4Sign(n) : null, text, way === "B" && n ? s4Words(n) : null);
const s4New = (way, text, n, answer) => vPanel({}, vChat(h("div", { class: "v-q" }, vIcon(ICONS2.redo), s4Text(way, text, n)), vA(answer || S4_SAYS)));
const s4Old = (way, text, tag, n) => h("div", { class: "s4-old" }, h("div", {}, h("span", { class: "s4-line" }, way === "A" && n ? s4Sign(n) : null, text), h("em", {}, tag)), way === "B" && n ? s4Words(n) : null);
const s4List = (way) => vPanel({}, vChat(h("div", { class: "s4-day" }, h("span", {}, "Today · 4")), h("div", { class: "s4-olds" }, s4Old(way, "Which charm should I buy first?", "Hollow Knight", 0), s4Old(way, "What does this sign on the wall mean?", "Hollow Knight", 1),
  s4Old(way, "How do I make money fast?", "Stardew Valley", 0), s4Old(way, "Is this a good place for a barn?", "Stardew Valley", 2))));
const s4Views = (way) => t22Views([["Newest", () => [s4New(way, S4_ONE, 1), s4New(way, S4_THREE, 1)]], ["Older", () => [t22Cap("Two of these four had a screenshot."), s4List(way)]],
  ["Two pictures", () => [s4New(way, "Which of these two ways is safer?", 2, "The first picture shows spikes on the floor. The second one has none that I can see."), s4New(way, S4_THREE, 2)]]]);
/* Round two, after the note "We should put the screenshot logo elsewhere in the prompt block": the same sign at three places. An older question has no
   round arrow, there the sign of way A stands beside the small tag. */
const s4At = (place, text, n, answer) => {
  const words = h("span", {}, text, place === "end" ? s4Sign(n) : null), arrow = vIcon(ICONS2.redo);
  const left = place === "arrow" ? h("span", { class: "s4-left" + (text.length > 40 ? " tall" : "") }, s4Sign(n), arrow) : arrow;
  return vPanel({}, vChat(h("div", { class: "v-q s4-at " + place }, left, words, place === "corner" ? h("span", { class: "s4-badge" }, s4Sign(n)) : null), vA(answer || S4_SAYS)));
};
const s4OldAt = (place, text, tag, n) => h("div", { class: "s4-old s4-at " + place }, h("div", {}, h("span", { class: "s4-line" }, text), n && place !== "corner" ? s4Sign(n) : null, h("em", {}, tag)), n && place === "corner" ? h("span", { class: "s4-badge" }, s4Sign(n)) : null);
const s4ListAt = (place) => vPanel({}, vChat(h("div", { class: "s4-day" }, h("span", {}, "Today · 4")), h("div", { class: "s4-olds" }, s4OldAt(place, "Which charm should I buy first?", "Hollow Knight", 0), s4OldAt(place, "What does this sign on the wall mean?", "Hollow Knight", 1),
  s4OldAt(place, "How do I make money fast?", "Stardew Valley", 0), s4OldAt(place, "Is this a good place for a barn?", "Stardew Valley", 2))));
const s4PlaceViews = (place) => t22Views([["Newest", () => [s4At(place, S4_ONE, 1), s4At(place, S4_THREE, 1)]], ["Older", () => [t22Cap("Two of these four had a screenshot."), s4ListAt(place)]],
  ["Two pictures", () => [s4At(place, "Which of these two ways is safer?", 2, "The first picture shows spikes on the floor. The second one has none that I can see."), s4At(place, S4_THREE, 2)]]]);
TABS.push({
  id: "b25-t4", n: 4, name: "Picture", stars: 1, title: "Your question had a screenshot", today: [], deciding: [], howto: "",
  controls: () => t22Lead("You send a screenshot with a question. Later you cannot see that there was one."),
  settled: ["It never shows the picture itself. bonsAI keeps no small copy of your screenshots.", "Questions you asked before get it too.", "The name of the chat stays as it is.", "“Show details” keeps its own “1 screenshot”."],
  options: [
    { id: "a4-today", group: "a4", groupTitle: "How do you see that a question had a picture?", today: true, label: "Today", title: "You do not", desc: "", build: () => [t22Line("Nothing tells you which questions had a screenshot."), ...s4Views("today")] },
    { id: "a4-A", group: "a4", label: "A", sug: true, title: "A small picture sign", desc: "", build: () => [t22Line("It stands before your words and takes no extra line.", true), ...s4Views("A")] },
    { id: "a4-B", group: "a4", label: "B", title: "“1 screenshot” in gray", desc: "", build: () => [t22Line("Clearer in words, but each of these questions gets a line taller."), ...s4Views("B")] },
    { id: "b4-A", group: "b4", groupTitle: "New: where should the sign stand?", label: "A", sug: true, title: "Beside the round arrow", desc: "", build: () => [t22Line("Both small signs stand in one corner, and your words stay together.", true), ...s4PlaceViews("arrow")] },
    { id: "b4-B", group: "b4", label: "B", title: "On the corner", desc: "", build: () => [t22Line("It sits on the edge, outside your words. Easy to see when you look down a list."), ...s4PlaceViews("corner")] },
    { id: "b4-C", group: "b4", label: "C", title: "After your words", desc: "", build: () => [t22Line("It stands at the end of the last line, so its place changes with every question."), ...s4PlaceViews("end")] },
  ],
});
