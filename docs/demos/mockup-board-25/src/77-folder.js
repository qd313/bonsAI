/* ============================================================
   Tab 7: the exact Proton folder. Store id b25-t7. Today's line is word for word from py_modules/backend/answer/proton_data_advice.py in this copy. The lines
   with a folder, and with none found, are word for word from the same file on the branch p117-dl-exact. The four steps are the ones the AI is told to give there.
   Steam's own page: workshop:test-evidence/plan117-C5-DL-LINE-2.png. The two Steam numbers are the games' real ones (data/kb/strategy_seed.json and
   tests/fixtures/screenshot_eval_v1.json). Where Steam lies on a disk differs, so the path is an example of the usual place.
   ============================================================ */
const S7_CHECK = "<b>bonsAI safety check:</b> ";
const S7_TODAY = `${S7_CHECK}Each game has its own folder in steamapps/compatdata, named with the game's Steam number. The number is in the game's Properties, under Updates. For a game you added yourself, do not guess. Never delete all of compatdata. Saves can be inside the folder, so copy it somewhere else first.`;
const s7Found = (name, id) => `${S7_CHECK}The Proton data for ${name} is in <code>~/.local/share/Steam/steamapps/<wbr>compatdata/<b>${id}</b></code>. If you delete it, delete only that folder, never all of compatdata. Saves can be inside it, so copy it somewhere else first.`;
const s7None = (name) => `${S7_CHECK}I found no Proton folder for ${name} on this Deck. Do not delete another game's folder in its place, and never all of compatdata. Copy your saves somewhere else before you delete anything.`;
const S7_STEPS = ["In Steam, open the game's Properties, Installed Files, and verify the game files.", "Under Properties, Compatibility, try another Proton version.", "Back up: copy that game's Proton folder somewhere else.", "Only if it still fails, delete that one folder and nothing else."];
function s7Panel(q, line, after, title = "Reset the Proton pre…") {
  const chat = vChat(vQ(q), vA(h("ol", { class: "s7-steps" }, ...S7_STEPS.map((s) => h("li", {}, s))), h("p", { class: "s7-line", html: `— ${line}` })), after);
  chat.classList.add("roll");
  setTimeout(() => { chat.scrollTop = chat.scrollHeight; }, 60);
  const panel = vPanel({ high: 392 }, vTabs(1, V_FOUR), nameRow2(title, 1, 9, { stop: false }), chat, vDock({ hint: "Ask anything." }));
  /* a tab that was hidden has no height yet: go to the end when it is first seen */
  new IntersectionObserver((seen, me) => { if (seen.some((s) => s.isIntersecting)) { chat.scrollTop = chat.scrollHeight; me.disconnect(); } }).observe(panel);
  return panel;
}
const S7_Q = "How do I reset the Proton prefix for this game?";
const s7Says = (text) => h("p", { class: "t22-says" }, text);
const s7Ask = ({ q = S7_Q, name = "Hollow Knight", title, line, start }) => t22Live((put) => {
  const show = (says, words, after, ...rest) => put(s7Says(says), s7Panel(q, words, after, title), ...rest);
  const again = () => t22Go("Start again", first);
  const card = (yes, no) => h("div", { class: "v-card s7-card" }, h("p", {}, "Look up the folder of"), h("h5", {}, `${name}?`), h("p", {}, "bonsAI reads Steam’s list of games. Nothing is deleted."), vBtns(vBtn("Look it up", yes), vBtn("Another game", no, true)));
  function first() {
    show(start, S7_TODAY, card(() => { show("bonsAI looks.", S7_TODAY, vWait("Looking in Steam’s list…")); setTimeout(() => show("The exact line took the place of the general one.", line, null, again()), 1100); },
      () => show("Nothing was looked up. The general line stays.", S7_TODAY, null, again())));
  }
  first();
});
/* Steam's page and the files, for the way without bonsAI */
const s7Steam = () => vPanel({}, h("div", { class: "s7-steam" }, h("ul", {}, h("li", { class: "game" }, "Hollow Knight"), ...["General", "Compatibility", "Updates", "Installed Files"].map((x) => h("li", { class: x === "Updates" ? "on" : "" }, x))),
  h("div", {}, h("b", {}, "Updates"), h("i"), h("i"), h("span", {}, "App ID: ", h("mark", {}, "367520")))));
const s7Files = () => vPanel({}, h("div", { class: "s7-files" }, h("p", {}, "steamapps › compatdata"), h("div", {}, ...["1593500", "1942280", "367520", "620"].map((n) => h("span", { class: n === "367520" ? "on" : "" }, h("i"), n)))));
TABS.push({
  id: "b25-t7", n: 7, name: "Folder", stars: 2, title: "Which folder is it, exactly?", today: [], deciding: [], howto: "",
  controls: () => t22Lead("A game that will not start is sometimes fixed by deleting its Proton folder. Every game has its own, and your saves can be inside. The wrong folder would be another game’s."),
  settled: ["bonsAI never deletes anything itself.", "The warning to copy it first stands there from the start, whatever you press.", "The highlight starts on “Another game”, so a press by habit looks nothing up.",
    "A game you added to Steam yourself never gets a folder named.", "The card comes only when you ask about that folder, or when the answer tells you to delete it."],
  options: [
    { id: "a7-today", group: "a7", groupTitle: "You ask how to reset a game’s Proton data", today: true, label: "Today", title: "A line says how to find the folder", desc: "",
      build: () => [t22Line("It names no folder. You look up a number and find the folder yourself."), s7Panel(S7_Q, S7_TODAY), t22Cap("Slide the answer up and down to read all of it.")] },
    { id: "a7-A", group: "a7", label: "A", sug: true, title: "It asks first, then names the exact folder", desc: "",
      build: () => [t22Line("The game’s name stands large on the card, so you see which one is meant.", true), ...t22Views([
        ["This game", () => s7Ask({ line: s7Found("Hollow Knight", "367520"), start: "Press “Look it up”, or “Another game”." })],
        ["You name another", () => s7Ask({ q: "How do I delete the compatdata folder of God of War?", name: "God of War", title: "How do I delete the c…", line: s7Found("God of War", "1593500"), start: "Hollow Knight is running, but you asked about God of War." })],
        ["No folder", () => s7Ask({ line: s7None("Hollow Knight"), start: "Press “Look it up”. This time there is no such folder." })]])] },
    { id: "a7-B", group: "a7", label: "B", title: "Leave it as it is", desc: "",
      build: () => [t22Line("bonsAI can never name the wrong folder. But this part stays your work."), t22Cap("1. In Steam, the game’s Properties, Updates"), s7Steam(), t22Cap("2. In Desktop Mode, the folder with that number"), s7Files()] },
  ],
});
