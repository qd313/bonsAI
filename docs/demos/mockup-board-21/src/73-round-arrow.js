/* ============================================================
   Tab 3: the round arrow and pictures. Store id b21-t3.
   Today (useBonsaiAskOrchestration.ts): the arrow sends whatever picture is attached now, then takes it out of the question box.
   A saved question remembers its own picture (attachment_refs in chat_slot_service.py). Picture 1 and 2 are stand-ins.
   ============================================================ */
const T21_WAYS = {
  today: { got: ["p2", "2"], text: "The new picture", bad: "That is the wrong one.", stays: false },
  A: { got: ["p1", "1"], text: "The picture you asked about", good: "Right.", stays: true },
  B: { got: ["none", "none"], text: "Only your words", bad: "It cannot see the screen.", stays: true },
};
const t21Pic = ([cls, t]) => h("span", { class: "t21-pic " + cls }, t);
function t21Arrow(way, line, sug) {
  return () => {
    const w = T21_WAYS[way], field = h("div", { class: "t21-field" }), got = h("div", { class: "t21-got" });
    const go = h("button", { type: "button", class: "t21-go" }, "Press the round arrow");
    let done = false;
    const start = () => { done = false; go.textContent = "Press the round arrow"; go.classList.remove("again"); field.replaceChildren(t21Pic(["p2", "2"]), "New picture, waiting"); got.replaceChildren("Nothing yet."); };
    go.addEventListener("click", () => {
      if (done) { start(); return; }
      done = true; go.textContent = "Start again"; go.classList.add("again");
      got.replaceChildren(t21Pic(w.got), h("span", {}, w.text + ". ", h("em", { class: w.good ? "good" : null }, w.good || w.bad)));
      if (!w.stays) field.replaceChildren("Empty. The new picture is gone.");
    });
    start();
    return [t21Line(line, sug), h("div", { class: "t21-cut t21-ask" },
      h("div", {}, h("small", {}, "Your old question, with picture 1"), h("div", { class: "t21-q" }, t21Pic(["p1", "1"]), h("span", {}, "What is on this screen?"), h("span", { class: "t21-arrow", html: ICONS.retry }))),
      h("div", {}, h("small", {}, "Your question box"), field),
      h("div", {}, h("small", {}, "What the AI gets"), got)), go];
  };
}
TABS.push({
  id: "b21-t3", n: 3, name: "Pictures", stars: 1, title: "The round arrow takes the wrong picture", today: [], deciding: [], howto: "",
  controls: () => t21Lead("The round arrow asks an old question again. Say it was about picture 1, and picture 2 now waits in your question box."),
  options: [
    { id: "a3-today", group: "a3", groupTitle: "Which picture goes along?", today: true, label: "Today", title: "The new one", desc: "", build: t21Arrow("today", "And it is taken out of your question box.") },
    { id: "a3-A", group: "a3", label: "A", title: "The one you asked about", desc: "", build: t21Arrow("A", "The new one stays in your box.", true) },
    { id: "a3-B", group: "a3", label: "B", title: "None", desc: "", build: t21Arrow("B", "The new one stays in your box.") },
  ],
});
