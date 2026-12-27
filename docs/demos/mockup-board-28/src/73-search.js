/* ============================================================
   Tab 3: the word search did not work. Store id b28-t3.
   Today: searchApi.ts (a failed call reads as an empty list), useSearchIndex.ts, SearchResults.tsx and matchCountLine ("Nothing has “…”"), SearchNotesList.tsx
   ("You have not kept any notes yet."). A call is given up after 15 seconds (deckyCall.ts), and that is the error it ends with. The small error is RealError (failureWords.tsx).
   Sizes and colours: searchTabStyles.ts. The look and the matches for "mantis": Deck pictures workshop:test-evidence/plan117-B4-NAMES-SEARCH.png,
   plan114-B1-P113-SEARCH-TYPED.png and plan92-P90-SEARCH-WORDS-mantis-results.png. The five settings for "screenshot" are what the plugin's own list finds.
   The pop-up: plan87-P87-VOICE-DOWNLOAD-REFUSED-toast.png. New words: "The search did not work.", "Searching…", "Your chats and notes did not load.", "Your chats and notes were not searched.", "Try again".
   ============================================================ */
const X28_ERROR = "RPC timeout after 15000ms: list_chat_slot_questions";
const x28Lit = (text, word) => text.replace(new RegExp(`(${word})`, "gi"), "<mark>$1</mark>");
const x28Hit = (word) => ([title, sub]) => h("div", { class: "x28-hit" }, h("span", { html: x28Lit(title, word) }), sub ? h("small", {}, sub) : null);
const x28Group = (icon, name, n, word, rows) => [h("p", { class: "x28-group" }, vIcon(ICONS2[icon]), name, h("small", {}, n)), ...rows.map(x28Hit(word))];
const X28_CHATS = [["Hollow Knight: how should I handle the three Mantis Lords at once", "Hollow Knight: which areas should I · Mon 9 Nov"], ["In Hollow Knight which charms help most when fighting the Mantis Lords", "Hollow Knight: which areas should I · Sun 15 Nov"],
  ["Any tips for dodging the Mantis Lords fight in Hollow Knight, and what charms help?", "Hollow Knight: which areas should I · Mon 16 Nov"]];
const X28_NOTES = [["Mantis Lords", "The three sisters on the thrones in the Mantis Village do not attack until you challenge them, and then a cage closes with spike pits either…"], ["An item note · Hollow Knight"], ["An item note · Hollow Knight"]];
const X28_SETTINGS = [...x28Group("cog", "bonsAI settings", 3, "screenshot", [["Picture quality", "bonsAI Settings > Screenshots"], ["Offer to ask about new screenshots", "bonsAI Settings > Screenshots"], ["Screenshots and game logs", "bonsAI Settings > Permissions"]]),
  ...x28Group("cog", "Settings", 2, "screenshot", [["Screenshot Management", "Settings > Cloud"], ["Include Steam UI elements in screenshots", "Settings > In Game"]])];

/* The tab. word: what is typed. loaded: the chats arrived, so the games and the word buttons are there. */
function x28Page({ word = "", loaded, body, pop }) {
  const games = loaded ? ["Hollow Knight", "Deep Rock Galactic: S…", "God of War"] : [];
  const keys = [["deep", 34], ["galactic", 34], ["rock", 34], ["survivor", 34], ["hollow", 26], ["knight", 26], ["block", 12], ["plan", 12]];
  const page = vPanel({ high: 454 }, vTabs(0, V_FOUR), h("div", { class: "x28-search" }, h("p", { class: "x28-title" }, "Search"),
    h("div", { class: "v-games x28-games" }, h("span", { class: "on" }, "All"), ...games.map((g) => h("span", {}, g))),
    h("div", { class: "x28-find" + (word ? " typed" : "") }, vIcon(ICONS2.search), word || "Chats, settings, notes…"),
    loaded ? h("div", { class: "v-words x28-words" }, ...keys.map(([w, n]) => h("span", {}, w, h("small", {}, n)))) : null, ...body), pop ? h("div", { class: "x28-pop" }, h("b", {}, "The search did not work"), h("span", {}, X28_ERROR)) : null);
  page.firstChild.classList.add("x28-page");
  return page;
}
const x28Count = (text, bad) => h("div", { class: "x28-line" + (bad ? " bad" : "") }, h("span", {}, text), h("i", {}, "Clear"));
const x28Failed = (go, ring = true) => [h("p", { class: "x28-error" }, X28_ERROR), h("button", { type: "button", class: "x28-again" + (ring ? " v-ring" : ""), onclick: () => go("again", [1500, "works"]) }, "Try again")];
const X28_HINT = () => h("p", { class: "x28-hint" }, "One box for your chats, the settings bonsAI can open, your own notes and the knowledge base. Pick a word, or a game first.");
const x28OwnNotes = (on, ...rows) => [h("p", { class: "x28-group" }, vIcon(ICONS2.note), "Your notes", h("small", {}, `${on} on`)), ...rows, h("p", { class: "x28-hint" }, "Ask reads the ones that are on. New notes come from what you say in a chat.")];

/* kind: "word" (mantis), "open" (no word yet) or "part" (settings are found) */
function x28Search(way, kind) {
  const word = { word: "mantis", open: "", part: "screenshot" }[kind];
  const show = (o) => x28Page({ word, ...o });
  /* what the tab says today when the lists are empty, whatever the reason */
  const wrong = () => (kind === "open" ? [X28_HINT(), ...x28OwnNotes(0, h("p", { class: "x28-hint" }, "You have not kept any notes yet."))] : kind === "word" ? [x28Count("Nothing has “mantis”")] : [x28Count("5 matches for “screenshot”"), ...X28_SETTINGS.map((n) => n.cloneNode(true))]);
  const works = () => show({ loaded: true, body: kind === "open" ? [X28_HINT(), ...x28OwnNotes(1, h("div", { class: "x28-hit" }, h("span", {}, "I play with a controller."), h("small", {}, "Every game")))]
    : kind === "word" ? [x28Count("6 matches for “mantis”"), ...x28Group("chat", "Your chats", 3, word, X28_CHATS), ...x28Group("book", "Game and help notes", 3, word, X28_NOTES)]
      : [x28Count("6 matches for “screenshot”"), ...x28Group("chat", "Your chats", 1, word, [["What do I see in this screenshot", "Hollow Knight help · Today"]]), ...X28_SETTINGS.map((n) => n.cloneNode(true))] });
  const once = { word: "You type “mantis”.", open: "You open the Search tab.", part: "You type “screenshot”. Settings are always found." }[kind];
  if (way !== "B") {
    const late = { word: "The search gave up. But “mantis” is in 3 of your chats.", open: "Your notes are there. They only did not load.", part: "Nobody says that your chats were not searched." }[kind];
    const steps = [["once", "At once", once, () => show({ body: wrong() })],
      ["late", "After 15 s", way === "A" ? late : "The pop-up comes.", () => show({ body: wrong(), pop: way === "C" })]];
    if (way === "C") steps.push(["gone", "5 s later", "It is gone. " + (kind === "part" ? "Nothing tells you now that your chats were not searched." : "What stands there now is not true."), () => show({ body: wrong() })]);
    return x28Flow("late", steps);
  }
  const busy = () => (kind === "open" ? [X28_HINT(), h("p", { class: "x28-hint" }, "Loading your chats and notes…")] : kind === "word" ? [x28Count("Searching…")] : [x28Count("5 matches so far. Searching…"), ...X28_SETTINGS.map((n) => n.cloneNode(true))]);
  return x28Flow("late", [["once", "At once", once + " It says that it is still searching.", () => show({ body: busy() })],
    ["late", "After 15 s", "Plain words, the real error, and a button. You went down to it. Press it.", (go) => show({ body: kind === "open" ? [X28_HINT(), h("p", { class: "x28-bad" }, "Your chats and notes did not load."), ...x28Failed(go)]
      : kind === "word" ? [x28Count("The search did not work.", true), ...x28Failed(go)]
        : [x28Count("Your chats and notes were not searched.", true), ...x28Failed(go), ...X28_SETTINGS.map((n) => n.cloneNode(true))] })],
    ["again", "Try again", "It tries once more. Your word stays in the box.", () => show({ body: busy() })],
    ["works", "It works", "Now everything is there, also the word buttons.", works]]);
}
const x28Three = (way) => t22Views([["A word", () => x28Search(way, "word")], ["No word yet", () => x28Search(way, "open")], ["Settings", () => x28Search(way, "part")]]);

TABS.push({
  id: "b28-t3", n: 3, name: "Search", stars: 0, title: "The search did not work", today: [], deciding: [], howto: "",
  controls: () => t22Lead("Sometimes the Search tab cannot read your chats, your notes or the knowledge base. Nobody tells you. <b>It even says things that are not true:</b> “Nothing has mantis”, or “You have not kept any notes yet”.",
    { soft: "Everywhere else bonsAI now says it in plain words, with the real error small below." }),
  settled: ["While it is still searching, the tab says “Searching…” and no longer “Nothing has …”.",
    "bonsAI gives up after 15 seconds, as today.",
    "The error is the real one. It takes four lines at most, and the whole text is in the log.",
    "Settings are always found, because their names are a part of bonsAI. Then the line names what was not searched: your chats, your notes or the knowledge base.",
    "The highlight stays where it is when the line comes. “Try again” is one step below “Clear”. When it works, the highlight goes to the first result.",
    "bonsAI also has a list of other words for settings, like “mic” for the voice settings. If only that list does not load, the tab stays quiet and the error goes to the log."],
  options: [
    { id: "a3-A", group: "a3", groupTitle: "The search did not work. What do you see?", label: "A", title: "As today", desc: "",
      build: () => [t22Line("You believe that there is nothing, and you stop looking."), ...x28Three("A")] },
    { id: "a3-B", group: "a3", label: "B", sug: true, title: "A line in the place of the results", desc: "",
      build: () => [t22Line("It stands where you are looking, it stays, and one press tries again.", true), ...x28Three("B")] },
    { id: "a3-C", group: "a3", label: "C", title: "A pop-up", desc: "",
      build: () => [t22Line("You see that something failed. But it is gone after 5 seconds, and the page under it is still wrong."), ...x28Three("C")] },
  ],
});
