/* ============================================================
   Tab 8: four tabs and plain names. Store id b22-t8. Picked on board 14 (questions 6 and 7, both A). New here: Permissions and About opened inside
   Settings, at Normal and at Large text. The rows of today were read from the code on 24 December (settingsTabFolds.ts, ollamaTabFolds.ts,
   PermissionsTab.tsx, AboutTab.tsx). The suggestion row is tab 1's way A.
   ============================================================ */
const fSw = (s, on, help) => ({ s, on, help });
const F_OLD = () => ["Screenshot quality|Save memory", "Text size|Normal", "Remember what I typed|off", "Story spoilers (Strategy mode)|", "Suggestion chips|Show one chip instead of two off", "Voice input|STT model: base.en", "AI voice & personality|off", "Data|Show Developer tab off"]
  .map((x) => { const [t, sum] = x.split("|"); return { t, sum, rows: [{ p: "As it is today." }] }; });
const fPerm = (open) => ({ t: "Permissions", open, show: open, sum: (r) => `${r.filter((x) => x.s && x.on).length} of 4 on`, rows: [{ p: "Everything here starts off until you turn it on." },
  { ...fSw("Screenshots and game logs", true, "Lets bonsAI attach them to your questions for the AI."), lit: open }, fSw("Save files to Desktop", false, "Saves notes and logs in the folder bonsAI_logs."), fSw("Microphone", false, "You speak your question. The sound stays on this Deck and is never saved."),
  fSw("Internet downloads", true, "Lets bonsAI download the AI, its models and the game notes. Off: nothing downloads.")] });
const fAbout = (open) => ({ t: "About", open, show: open, sum: "Version 0.7.0", rows: [{ p: "An AI helper inside the Quick Access Menu. Ask about your game, your Deck and its settings." }, { p: "bonsAI is in beta. Check what the AI tells you before you rely on it.", beta: true },
  h("div", {}, h("p", { class: "v-lab" }, "Answer language"), h("div", { class: "v-drop" }, "Same as Steam", h("span", {}, "▾"))),
  h("div", { class: "v-links" }, h("div", {}, h("span", {}, "GitHub"), h("span", {}, "Built on Ollama!"), h("span", {}, "Bugs and requests")), h("div", { class: "v-qr" }, h("i"), "Support my Steam Sale habit"))] });
const fNew = (which) => [
  { t: "Chat", sum: (r) => r[0].o[r[0].v] + " text", rows: [{ c: "Text size", o: ["Tiny", "Small", "Normal", "Large"], v: which === "large" ? 3 : 2 }, { c: "Suggestion chips", o: ["Two", "One", "Off"], v: 0 }, fSw("Remember what I typed", false, "Puts back what you typed when you open bonsAI again.")] },
  { t: "Spoilers", sum: (r) => (r[0].on ? "hidden until you tap" : "shown"), rows: [fSw("Hide spoilers until I tap", true, "Answers cover the story until you open it."), { c: "How much to hide", o: ["Hide more", "Default", "Hide less"], v: 1 }] },
  { t: "Characters", sum: (r) => (r[0].on ? "on" : "off"), rows: [fSw("Answer as a character", false, "Answers sound like a game character you pick. Caveman lives here now."), { b: ["Pick a character"] }] },
  { t: "Screenshots", sum: (r) => r[0].o[r[0].v].toLowerCase(), rows: [{ c: "Picture quality", o: ["Save memory", "Balanced", "Best detail"], v: 0 }, fSw("Offer to ask about new screenshots", false, "A notice after each Steam screenshot.")] },
  { t: "Voice input", sum: (r) => r[0].o[r[0].v].toLowerCase(), rows: [{ c: "Speech model", o: ["Faster", "More accurate"], v: 1 }, { b: ["Reinstall voice input"] }] },
  fPerm(which === "perm" || which === "large"),
  { t: "Reset and developer", sum: "", rows: [fSw("Show Developer tab", false, "Logs, exports and the old answer controls."), { b: ["Clear cache...", "Clear all data..."] }] },
  fAbout(which === "about"),
];
const fAi = () => [
  { t: "AI and models", sum: (r) => (r[0].on ? "on this Deck" : "on a PC"), rows: [fSw("Run the AI on this Deck", true, "Off: use a PC on your home network."), fSw("Start the AI with the Deck", true, "Answers come a little sooner after the Deck starts."), { b: ["AI models", "Update the AI"] }] },
  { t: "Game notes", sum: (r) => (r[0].on ? "on" : "off"), rows: [fSw("Use the game notes", true, "Answers lean on notes saved on this Deck. No internet needed."), { b: ["Update", "Remove"] }] },
  { t: "Waiting and memory", sum: (r) => "ready " + r[1].o[r[1].v], rows: [fSw("Set my own wait limits", false, "When to warn you about a slow answer, and when to give up."), { c: "Keep the AI ready", o: ["1 min", "5 min", "15 min", "30 min"], v: 1 }] },
];
const F_NAMES = [["Ollama (the tab)", "AI"], ["Knowledge base (offline)", "Game notes"], ["Use local knowledge base", "Use the game notes"], ["Connection tuning", "Waiting and memory"], ["Custom timeouts", "Set my own wait limits"], ["Keep models loaded", "Keep the AI ready"],
  ["Story spoilers (Strategy mode)", "Spoilers"], ["STT model", "Speech model"], ["AI voice & personality", "Characters"], ["Read game & screenshot context", "Screenshots and game logs"], ["Data", "Reset and developer"], ["Reply language", "Answer language"]];
const fTable = () => [h("table", { class: "t22-names" }, h("tr", {}, h("th", {}, "Today"), h("th", {}, "New")), ...F_NAMES.map(([a, b]) => h("tr", {}, h("td", {}, a), h("td", {}, b)))), h("p", { class: "t22-says" }, "One name wrong? Write it in a note, and press Build this for the rest.")];
TABS.push({
  id: "b22-t8", n: 8, name: "Four tabs", stars: 4, title: "Fewer tabs, plainer names", today: [], deciding: [], howto: "",
  controls: () => t22Lead("You picked this on 22 December: Search, bonsAI, AI and Settings. New is how Permissions and About look, opened inside Settings."),
  settled: ["Search still finds the old names. “Ollama” and “knowledge base” take you to the right row.", "A link to a permission opens the right line, with the highlight on its switch. B goes back.", "If bonsAI was last on Permissions or About before the update, it opens on Settings.",
    "The guide and the README get the new names. New pictures wait for your yes."],
  options: [
    { id: "a8-today", group: "a8", groupTitle: "Shall I build it like this?", today: true, label: "Today", title: "Six tabs", desc: "", build: () => [t22Line("Settings are spread over four of them."), vTabPage({ tabs: V_SIX, cur: 3, secs: F_OLD() })] },
    { id: "a8-A", group: "a8", label: "A", sug: true, title: "Four tabs, plain names", desc: "",
      build: () => [t22Line("Every setting is still there. Tap a line to open it.", true), ...t22Views([["Settings", () => vTabPage({ tabs: V_FOUR, cur: 3, secs: fNew() })], ["Permissions", () => vTabPage({ tabs: V_FOUR, cur: 3, secs: fNew("perm") })], ["About", () => vTabPage({ tabs: V_FOUR, cur: 3, secs: fNew("about") })],
        ["AI", () => vTabPage({ tabs: V_FOUR, cur: 2, secs: fAi() })], ["Large text", () => vTabPage({ tabs: V_FOUR, cur: 3, secs: fNew("large"), large: true })], ["All names", fTable]])] },
  ],
});
