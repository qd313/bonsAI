/* ============================================================
   Board 24, tab 1: what the library is called. Store id b24-t1. The words around the name are the plugin's own
   (KnowledgeBaseSection.tsx, ollamaTabFolds.ts, waitWords.ts, presets.ts, SearchTab.tsx), read on 25 December 2026.
   ============================================================ */
const wTag = (isNew, text) => h("p", { class: "t24-tag" + (isNew ? " new" : "") }, text || (isNew ? "New" : "Today"));
const wGray = "Notes on 38 games, and tips for Steam, Linux and Proton.";
function wLibrary(name, use, gray = wGray) {
  const rows = [{ s: use, on: true },
    h("p", { class: "w-status" }, h("b", {}, "Installed"), " — version 2026.11.10" + (gray ? "" : ", 38 games"), gray ? h("span", {}, gray) : null, h("span", {}, "/home/deck/.bonsai/rag")),
    h("div", { class: "w-row" }, h("span", { class: "w-glass up" }, vIcon(ICONS2.redo), "Update"), h("span", { class: "w-glass rm" }, vIcon(ICONS2.trash), "Remove")),
    h("p", { class: "w-from" }, "From huggingface.co or github.com")];
  const pane = h("div", { class: "v-pane cut" }, vSection({ t: name, sum: (r) => (r[0].on ? "on" : "off"), open: true, rows }));
  return vPanel({ high: gray ? 234 : 218 }, pane);
}
const wWaiting = (words) => vPanel({ high: 92 }, vChat(vQ(V_BOSS), vWait(`<b>${words}</b> · about 16 s left`)));
const wSuggest = (words) => vPanel({ high: 112 }, h("div", { class: "v-chat" }), vDock({ row: vChips(words), hint: "Ask anything." }));
const wThree = (name, use, waiting, chip, gray) => [t22Cap("On the AI tab"), wLibrary(name, use, gray), t22Cap("While you wait for an answer"), wWaiting(waiting), t22Cap("As a suggestion, when the switch is off"), wSuggest(chip)];
const wSearch = () => vPanel({ high: 150 }, h("div", { class: "v-pane cut" }, h("div", { class: "w-res" },
  h("h6", {}, "Your notes"), h("div", {}, "I play with a controller", h("small", {}, "Your note · every game")),
  h("h6", {}, "Game and help notes"), h("div", {}, "Soul Master", h("small", {}, "Hollow Knight")))));
TABS.push({
  id: "b24-t1", n: 1, name: "The name", stars: 1, title: "What should it be called?", today: [], deciding: [], howto: "",
  controls: () => h("div", {}, t22Lead("You are right. About one in six entries is not about a game. “Game notes” came with the plain names you picked on board 14, and it left those tips out.",
    { soft: "Inside are 932 notes about 38 games and 185 tips. 180 of the tips belong to no game. They are about Proton, controllers, display, sound, Linux and more." })),
  settled: ["<b>The new gray line</b> is in all three ways. The number of games moves into it from the line above, so it is not there twice.",
    "<b>The path</b> under “Installed” stays as it is.",
    "<b>Search keeps its two headings:</b> “Your notes” for what you keep yourself, and “Game and help notes” for what comes with bonsAI. The end of card A shows both.",
    "<b>Search finds all the old names.</b> Type “knowledge base” or “game notes” and it still brings you here."],
  options: [
    { id: "a1-A", group: "a1", groupTitle: "Pick one name", label: "A", sug: true, title: "Notes library", desc: "",
      build: () => [t22Line("Says what it is, and leaves room for Steam and Linux.", true), ...wThree("Notes library", "Use the notes library", "Looking in the notes library", "Turn on the notes library for better tips"),
        t22Line("Mix-up? A little. Your own notes are called “Your notes”. The word “library” keeps the two apart."), t22Cap("The two kinds of notes in Search"), wSearch()] },
    { id: "a1-B", group: "a1", label: "B", title: "Knowledge base", desc: "",
      build: () => [t22Line("The old name comes back. It covers everything, but it sounds more technical."), ...wThree("Knowledge base", "Use the knowledge base", "Looking in the knowledge base", "Turn on the knowledge base for better tips"),
        t22Line("Mix-up? No. Nothing else in bonsAI has a name like it.")] },
    { id: "a1-C", group: "a1", label: "C", title: "Game notes stays", desc: "",
      build: () => [t22Line("Only the gray line is new. The name still leaves out the Steam and Linux tips."), ...wThree("Game notes", "Use the game notes", "Looking in your game notes", "Turn on the game notes for better game tips"),
        t22Line("Mix-up? The most of the three. “Your game notes” can sound like notes you wrote yourself.")] },
  ],
});
