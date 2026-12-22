/* Board 14, tab 3: fewer tabs and plainer names. Store id b14-t3. The new layouts use the new names from question 7. */
const N = sfNew;
const tNow = (cur, o) => () => sfPage({ tabs: BD_TABS, cur, ...o() });
const tFourSet = () => sfPage({ tabs: SF_FOUR, cur: 3, secs: [N.chat(), N.spoil(), N.chars(), N.shots(), N.voice(), N.perms(), N.reset(), N.about()] });
const tFourPerm = () => { const p = N.perms(true); p.start = true; return sfPage({ tabs: SF_FOUR, cur: 3, secs: [N.chat(), N.spoil(), N.chars(), N.shots(), N.voice(), p, N.reset(), N.about()] }); };
const tFourAi = () => sfPage({ tabs: SF_FOUR, cur: 2, secs: [N.ai(), N.notes(), N.wait()] });
const tThree = () => sfPage({ tabs: BD_FEW, cur: 2, secs: [{ h: "The AI" }, N.ai(), N.notes(), N.wait(), { h: "Chatting" }, N.chat(), N.spoil(), N.chars(), { h: "Your Deck" }, N.shots(), N.voice(), N.perms(), { h: "bonsAI" }, N.reset(), N.about()] });
const tShort = () => sfPage({ tabs: BD_FEW, cur: 2, secs: [N.ai(), N.chat(), N.spoil(), N.chars(), N.perms()], more: [N.notes(), N.wait(), N.shots(), N.voice(), N.reset(), N.about()] });
const T_NAMES = [["Ollama (the tab)", "AI"], ["Knowledge base (offline)", "Game notes"], ["Use local knowledge base", "Use the game notes"], ["Connection tuning", "Waiting and memory"], ["Custom timeouts", "Set my own wait limits"], ["Keep models loaded", "Keep the AI ready"], ["Story spoilers (Strategy mode)", "Spoilers"], ["STT model", "Speech model"], ["AI voice & personality", "Characters"], ["Read game & screenshot context", "Screenshots and game logs"], ["Data", "Reset and developer"]];
const tNames = () => h("table", { class: "bd-names" }, h("tr", {}, h("th", {}, "Today"), h("th", {}, "New")), ...T_NAMES.map(([a, b]) => h("tr", {}, h("td", {}, a), h("td", {}, b))));
const tNamesPanel = () => sfPage({ tabs: BD_TABS.map((t) => (t[0] === "Ollama" ? ["AI", "llama"] : t)), cur: 2, secs: [N.ai(), N.notes(), { ...sfNow.ollama()[2] }, N.wait()] });
TABS.push({
  id: "b14-t3", n: 3, name: "Fewer tabs, plainer names", stars: 4, title: "The middle ground you asked for",
  today: ["Six tabs. Settings live in four of them: Ollama, Settings, Permissions and About.", "Several names only make sense if you know how AI works, such as “STT model”."],
  deciding: ["Three layouts between today and the single list of the ideas board. Every setting is still there in all of them."],
  howto: "Tap a line to open it, and tap again to close it. Use the buttons above a panel to see its other tabs.",
  options: [
    { id: "c1-today", group: "c1", groupTitle: "6. How many tabs?", today: true, label: "Today", title: "Six tabs", desc: "Search, Main, Ollama, Settings, Permissions, About.",
      build: bdIdea({ states: [["Settings", tNow(3, () => ({ secs: sfNow.settings() }))], ["Ollama", tNow(2, () => ({ secs: sfNow.ollama() }))], ["Permissions", tNow(4, () => ({ plain: sfNow.perms() }))], ["About", tNow(5, () => ({ plain: sfNow.about() }))]], facts: [["Lines to look through", "12 folded lines, a page of switches and an About page"]] }) },
    { id: "c1-A", group: "c1", label: "A", title: "Four tabs: Search, bonsAI, AI, Settings", desc: "Permissions and About become lines in Settings. Three lines about the chat become one, and no line is cut short any more.",
      build: bdIdea({ sug: "it is the true middle. The AI keeps its own place, and Settings still fits on one screen.", states: [["Settings", tFourSet], ["Permissions open", tFourPerm], ["The AI tab", tFourAi]], facts: [["Lines to look through", "8 in Settings, 3 in AI"], ["The catch", "Permissions are one step deeper. Question 4 makes that matter less."]] }) },
    { id: "c1-B", group: "c1", label: "B", title: "Three tabs, one list with headings", desc: "Everything is in Settings, sorted under four headings.",
      build: bdIdea({ states: [["", tThree]], facts: [["Lines to look through", "11, under 4 headings"], ["The catch", "It does not fit on one screen, so you scroll."]] }) },
    { id: "c1-C", group: "c1", label: "C", title: "Three tabs, a short list first", desc: "Five lines most people change. The other six wait behind More settings.",
      build: bdIdea({ states: [["", tShort]], facts: [["Lines to look through", "5, then 6 more"], ["The catch", "Which five is a guess. bonsAI does not track what people change."]] }) },

    { id: "c2-today", group: "c2", groupTitle: "7. The names", today: true, label: "Today", title: "The names as they are", desc: "The Ollama tab, with its lines folded.", build: bdIdea({ states: [["", tNow(2, () => ({ secs: sfNow.ollama() }))]], facts: [["Stays the same", "Help pages and pictures"]] }) },
    { id: "c2-A", group: "c2", label: "A", title: "Plain names everywhere", desc: "This works with any number of tabs. If one name is wrong, say so in a comment and Like the rest.",
      build: () => [...bdIdea({ sug: "you should not need to know what Ollama is to change a setting.", states: [["", tNamesPanel]], facts: [["The catch", "The guide and its pictures must change too. About still says “Built on Ollama!”, and Search should still find the old names."]] })(), tNames()] },
  ],
});
