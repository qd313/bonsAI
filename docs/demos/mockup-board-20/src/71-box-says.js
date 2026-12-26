/* ============================================================
   Tab 1: what the AI models box says when the Deck's AI is off. Store id b20-t1. Board 19's tab 1, drawn again and plain.
   What the code does today is in board 19's README. The box's colours and words are its own (PullModelsCountLine.tsx,
   PullModelsStarterSetChip.tsx, useTryOrderPlaces.ts). Only its top is drawn, with one column of the list.
   New words: "no answer", "Try again", "did not answer. It may be off." and "last time".
   ============================================================ */
/* Names, sizes and marks as on the two photos (24 December). [name, size with no answer, size from the AI, installed] */
const T10_MODS = [["gemma4:e2b-it-qat", "4.3 GB", "4.0 GB", true], ["qwen3.5:4b", "3.4 GB", "3.1 GB", false]], T10_TWO = "(2) · 4.3 GB";
const t10Line = (text, sug) => h("p", { class: "t10-line" + (sug ? " t10-sug" : "") }, sug ? h("span", {}, "suggested") : null, text);

function t10Top({ label, number, amber, mark, btns, say }) {
  return [h("h5", {}, "AI models"), h("p", { class: "t10-count" }, label + " ", h("b", { class: amber ? "amber" : null }, number)),
    h("div", { class: "t10-say" }, btns ? h("div", { class: "t10-btns" }, ...btns) : null, h("p", {}, say)),
    h("ul", { class: "t10-mods" }, ...T10_MODS.map(([name, off, live, there]) => { const m = mark === "★" && !there ? "" : mark;
      return h("li", {}, h("i", { class: m === "★" ? "star" : m ? "q" : null }, m), name, h("small", {}, mark === "★" ? live : off)); }))];
}
/* first: what the box shows at first. "Try again" is a real button: it asks, then the AI answers, then it starts over. */
function t10Card(line, sug, first) {
  return () => {
    const box = h("div", { class: "t10-box" });
    let t = null;
    const show = (o) => box.replaceChildren(...t10Top(o));
    const start = () => { clearTimeout(t); show({ ...first, btns: [first.again ? h("button", { type: "button", onclick: again }, "Try again") : h("span", {}, "Install the starter set")] }); };
    function again() {
      show({ label: "Installed:", number: "checking…", amber: true, mark: first.mark, say: "Checking which models can answer…" });
      t = setTimeout(() => {
        show({ label: "Installed", number: T10_TWO, mark: "★", btns: [h("span", { class: "on" }, "Text"), h("span", {}, "Pictures")], say: "A place change is saved at once. Cancel does not undo it." });
        t = setTimeout(start, 6000);
      }, 2200);
    }
    start();
    return [t10Line(line, sug), box];
  };
}
/* A photo: only the count line on a phone, where it can be read, and the top of the box on a wide page. */
const t10Photo = (name, says, alt) => h("figure", {}, h("figcaption", {}, ...says),
  h("picture", {}, h("source", { media: "(min-width: 701px)", srcset: T10_PHOTOS[name + "-top"] }), h("img", { src: T10_PHOTOS[name + "-line"], alt })));
TABS.push({
  id: "b20-t1", n: 1, name: "The AI is off", stars: 1, title: "Your models look gone", today: [], deciding: [], howto: "",
  controls: () => h("div", { class: "t10-photos" },
    t10Photo("normal", [h("b", {}, "The AI runs.")], "Photo from the Deck. The AI models box says Installed 2."),
    t10Photo("deck", [h("b", {}, "The AI does not answer.")], "Photo from the Deck. The AI models box says Installed 0 and offers to install the starter set."),
    h("p", { class: "t10-lead" }, "Your own Deck, the same 2 models both times.")),
  options: [
    { id: "a1-today", group: "a1", groupTitle: "What should the box say?", today: true, label: "Today", title: "“You have 0”", desc: "",
      build: t10Card("It also offers a 5 GB download.", false, { label: "Installed", number: "(0) · < 0.1 GB", mark: "", say: "No AI model is installed yet. This downloads one that can chat, read screenshots and plan." }) },
    { id: "a1-A", group: "a1", label: "A", title: "“No answer”", desc: "",
      build: t10Card("It is true, and “Try again” starts the AI.", true, { again: true, label: "Installed:", number: "no answer", amber: true, mark: "?", say: "The AI on this Deck did not answer. It may be off." }) },
    { id: "a1-B", group: "a1", label: "B", title: "“You had 2 last time”", desc: "",
      build: t10Card("The list can be out of date.", false, { again: true, label: "Installed, last time", number: T10_TWO, mark: "★", say: "The AI on this Deck did not answer. This is the list from last time." }) },
  ],
});
