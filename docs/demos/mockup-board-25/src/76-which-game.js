/* ============================================================
   Tab 6: where an answer comes from. Store id b25-t6. Facts: .scratch/p118/facts/ai-words.md, "Find 14", "Find 12" and the achievement block.
   Words from the code: the three lines under an answer (py_modules/backend/knowledge/kb_not_in_notes_notice.py), "Knowledge base", "Use the knowledge base" (the name picked on board 24, 25 December) and its help
   (src/features/ai-connection/ollamaTabFolds.ts, KnowledgeBaseSection.tsx). Words from the Deck: the troll answer (workshop:test-evidence/
   plan117-N-COVER-ASKED.png), the achievement answer (plan117-B4-ACH-ASK-3.png). What stands under the cover here is the plugin's own note on the False Knight.
   ============================================================ */
const s6Line = (text) => `<i>— ${text}</i>`;
function s6Panel(name, q, high, ...parts) {
  const extra = parts.filter((p) => p instanceof Node && p.classList.contains("s6-where")), said = parts.filter((p) => !extra.includes(p));
  return vPanel({ high }, vTabs(1, V_FOUR), nameRow2(name, 1, 9, { stop: false }), vChat(vQ(q), vA(...said), ...extra), vDock({ hint: "Ask anything." }));
}
function s6Cover(text) {
  const box = h("div", { class: "s6-cover" });
  const draw = (open) => box.replaceChildren(open
    ? h("div", { class: "s6-open" }, h("button", { type: "button", onclick: () => draw(false) }, "Spoiler — tap to hide"), h("p", {}, text))
    : h("button", { type: "button", class: "s6-shut", onclick: () => draw(true) }, h("b", {}, "Spoiler — tap to show"), h("small", {}, "Hidden until you reveal.")));
  draw(false);
  return box;
}
const S6_TROLL = "How do I beat the first troll in God of War?";
const s6Troll = () => s6Panel("How do I beat the fi…", S6_TROLL, 440, "The key to dealing with the first major enemy is managing the shockwave attack. You need to jump the wave instead of just backing away.",
  s6Cover("The False Knight leaps, charges and slams his mace. When he topples, hit the maggot’s head."), h("div", { class: "s6-where" }, h("h5", {}, "Where are you at in Hollow Knight?"), h("span", {}, "A. The Forgotten Crossroads")));
const s6Other = () => s6Panel("How do I beat the fi…", S6_TROLL, 372, "This is about God of War, not Hollow Knight.", "I have no notes on that fight. Keep your distance first and watch how the troll swings. Hit back right after he misses.",
  s6Line("No notes for this game — this answer is from the model's own knowledge."));

const S6_OFF = "The knowledge base is off — this answer is from the model's own knowledge.";
const s6Charm = (line) => s6Panel("What does Wayward C…", "What does Wayward Compass do?", 306, "It is a charm. It shows where you are on the map.", line ? s6Line(S6_OFF) : null);
const s6Battery = () => s6Panel("How do I save batte…", "How do I save battery?", 306, "Turn the screen’s brightness down first. Then set a lower frame limit in Quick Access.");
const s6Tab = () => vPanel({ high: 250 }, vTabs(2, V_FOUR), h("div", { class: "v-pane cut" }, vSection({ t: "AI and models", sum: "on this Deck", rows: [{ p: "Closed in this drawing." }] }),
  vSection({ t: "Knowledge base", open: true, sum: (rows) => (rows[0].on ? "on" : "off"), rows: [{ s: "Use the knowledge base", on: false }] }), vSection({ t: "Waiting and memory", sum: "ready 5 min", rows: [{ p: "Closed in this drawing." }] })),
  h("div", { class: "v-strip2" }, h("b", {}, "Use the knowledge base"), "Answers lean on notes saved on this Deck. No internet needed."));

const s6Ach = (line) => s6Panel("How do I get “Obses…", "How do I get “Obsession”?", 392, "To get the Obsession achievement, you need to defeat the Collector. I do not have specific notes on the exact steps for this achievement. Generally, this implies you need to find and defeat the Collector within the game world.", s6Line(line));
/* ---------- round three, 26 December: "Show details" still says Speed, Strategy or Expert, though the menu only knows Auto and Quick (seen on the Deck under 5 of 5 answers,
   workshop:test-evidence/plan117-H12-ANSWER-AUTO.json, the look from plan117-H12-LOGS-ASKED-2.png). The reasons are Auto's own (auto_mode_rules.py, AUTO_REASONS). ---------- */
const S6_KIND = {
  crash: { mode: "Expert", short: "crash or log", why: "This reads like a crash or log question.", rest: ["Proton log", "KB search", "gemma4:e2b", "Session · 1"] },
  boss: { mode: "Strategy", short: "boss", why: "This reads like a boss question.", rest: ["KB search", "Gruz Mother", "gemma4:e2b", "Session · 2"] },
  plain: { mode: "Speed", short: "quick question", why: "This reads like a quick question.", rest: ["KB search", "gemma4:e2b", "Session · 3"] },
};
const s6Row = (labels, on) => h("div", { class: "s6-chips" }, ...labels.map((l, i) => h("span", { class: i === on ? "on" : "" }, l)));
const s6Box = (title, ...bullets) => h("div", { class: "s6-box" }, h("b", {}, title), h("ul", {}, ...bullets.map((b) => h("li", {}, b))));
function s6Auto(way, kind) {
  const K = S6_KIND[kind], chip = way === "today" ? `Auto · ${K.mode}` : way === "A" ? `Auto · ${K.short}` : "Auto";
  const box = way === "today" ? s6Box(`Auto picked ${K.mode}`, K.why) : way === "A" ? s6Box(`Auto · ${K.short}`, K.why, `Mode: ${K.mode}`) : s6Box("Auto", K.why);
  return vPanel({}, vChat(vRate(), h("div", { class: "v-det" }, "Hide details ↑"), s6Row([chip, ...K.rest], 0), box));
}
const s6Log = (way) => vPanel({}, vChat(vRate(), h("div", { class: "v-det" }, "Hide details ↑"), s6Row([way === "today" ? "Auto · Expert" : way === "A" ? "Auto · crash or log" : "Auto", ...S6_KIND.crash.rest], 1),
  s6Box("Proton / Steam logs", way === "today" ? "Excerpt attached to system prompt" : "The last lines of this log went to the AI with your question.")));
const s6AutoViews = (way) => t22Views([["A crash", () => s6Auto(way, "crash")], ["A boss", () => s6Auto(way, "boss")], ["A plain question", () => s6Auto(way, "plain")], ["The log", () => s6Log(way)]]);

TABS.push({
  id: "b25-t6", n: 6, name: "Game", stars: 2, title: "Which game, and where the answer comes from", today: [], deciding: [], howto: "",
  controls: () => t22Lead("Three times an answer does not say where it comes from."),
  settled: ["Your question must say “in” and the game’s name, as in “in God of War”. A word that only sounds like a game changes nothing.", "bonsAI keeps a list of well-known games for this. A game that is not on the list is still missed.", "The next question without a game’s name is about the running game again.",
    "The new lines look like the ones bonsAI already puts under answers.", "The line about switched-off notes stays away from questions about the Deck itself."],
  options: [
    { id: "a6-today", group: "a6", groupTitle: "Hollow Knight is running, and you ask about God of War", today: true, label: "Today", title: "You get Hollow Knight’s first boss", desc: "",
      build: () => [t22Line("The answer does not tell you. Only the box under it gives it away. Tap the cover."), s6Troll(), t22Cap("The open words are from your Deck, 25 December, made shorter.")] },
    { id: "a6-A", group: "a6", label: "A", sug: true, title: "You get God of War, and a line says so", desc: "",
      build: () => [t22Line("This is an exception to your rule that the running game picks the notes.", true), s6Other(), t22Cap("The last line is one bonsAI already has. What the AI says about the other game can still be wrong.")] },
    { id: "b6-today", group: "b6", groupTitle: "You switched the knowledge base off", today: true, label: "Today", title: "Nothing says so", desc: "",
      build: () => [t22Line("The answer comes from the AI’s memory. You cannot see that."), s6Charm(false)] },
    { id: "b6-A", group: "b6", label: "A", sug: true, title: "One line under the answer", desc: "",
      build: () => [t22Line("It stands only under questions about a game.", true), ...t22Views([["About a game", () => s6Charm(true)], ["About the Deck", s6Battery]])] },
    { id: "b6-B", group: "b6", label: "B", title: "Leave it as it is", desc: "", build: () => [t22Line("You switched it off yourself. The AI tab is the place that says so."), s6Tab()] },
    { id: "c6-today", group: "c6", groupTitle: "You ask how to get an achievement", today: true, label: "Today", title: "The line says it is all the AI’s own", desc: "",
      build: () => [t22Line("But “defeat the Collector” came from Steam."), s6Ach("Not in my notes — this answer is from the model's own knowledge."), t22Cap("Word for word from your Deck, 25 December.")] },
    { id: "c6-A", group: "c6", label: "A", sug: true, title: "The line says which half is which", desc: "",
      build: () => [t22Line("You know what is certain and what is a guess.", true), s6Ach("Not in my notes. What it asks for comes from Steam. How to get it is from the model's own knowledge.")] },
    { id: "d6-today", group: "d6", groupTitle: "New: “Show details” under an Auto answer", today: true, label: "Today", title: "It names modes that are gone", desc: "", build: () => [t22Line("Expert, Strategy and Speed. The menu knows only Auto and Quick now."), ...s6AutoViews("today")] },
    { id: "d6-A", group: "d6", label: "A", sug: true, title: "How it read your question", desc: "", build: () => [t22Line("Plain words first. The old name stays in the box, for people who want it.", true), ...s6AutoViews("A")] },
    { id: "d6-B", group: "d6", label: "B", title: "Only “Auto”", desc: "", build: () => [t22Line("Shorter. The box still says why. The old name is only on the Developer tab."), ...s6AutoViews("B")] },
  ],
});
