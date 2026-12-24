/* ============================================================
   Tab 2: an answer that could not be written into the chat. Store id b21-t2.
   Today the back end only writes it in its log (background_ask_rpc.py, "could not be saved"). New words: the amber line and the pop-up.
   Copy is the small button that every answer has already.
   ============================================================ */
function t21NotSaved(way, line, sug) {
  return () => {
    const ans = h("div", { class: "t21-ans" }, h("p", {}, "Then stand on the button and wait for the bridge. That is the last step."),
      h("div", { class: "t21-rate" }, h("span", {}, "Helpful"), h("span", {}, "Not really")));
    const cut = h("div", { class: "t21-cut" }, ans), out = [t21Line(line, sug), cut];
    if (way === "A") ans.insertBefore(h("p", { class: "warn" }, h("span", {}, "⚠"), h("span", {}, "Not saved in this chat. Copy it if you want to keep it.")), ans.lastChild);
    if (way === "B") {
      const pop = h("div", { class: "t21-pop off" }, h("i", {}, "b"), h("span", {}, h("b", {}, "Answer not saved"), "It is gone when you leave this chat."));
      let t = null;
      const show = () => { clearTimeout(t); pop.classList.remove("off"); t = setTimeout(() => pop.classList.add("off"), 5000); };
      cut.append(pop);
      out.push(h("button", { type: "button", class: "t21-go", onclick: show }, "Show the pop-up"));
    }
    return out;
  };
}
TABS.push({
  id: "b21-t2", n: 2, name: "Not saved", stars: 1, title: "An answer that is not saved", today: [], deciding: [], howto: "",
  controls: () => t21Lead("Now and then the Deck cannot save an answer, for example when its disk is full.", "You see the answer now. When you come back to the chat, it is gone."),
  options: [
    { id: "a2-today", group: "a2", groupTitle: "How should you find out?", today: true, label: "Today", title: "Nothing tells you", desc: "", build: t21NotSaved("today", "It looks like any other answer.") },
    { id: "a2-A", group: "a2", label: "A", title: "A line under the answer", desc: "", build: t21NotSaved("A", "It stays there as long as the answer does.", true) },
    { id: "a2-B", group: "a2", label: "B", title: "A pop-up", desc: "", build: t21NotSaved("B", "It is gone after five seconds. You can miss it.") },
  ],
});
