/* ============================================================
   Tab 2: say what the wait is for. Store id b22-t2.
   Today's lines are the plugin's own (bonsai_stream_tags.py, ollama_ask_service.py). 24.5 seconds is a measured wait beside a game
   (workshop:test-evidence/plan98-P98-GAME-ANSWER-TIME.json). How it splits into steps is an example: nothing measures that yet.
   ============================================================ */
const W_END = 24.5, W_AWAKE = 16;
const W_TODAY = [[0, "Thinking…"], [0.6, "On it — “How do I beat Soul Master?” in Hollow Knight…"], [1.4, "Searching knowledge base for “How do I beat Soul Master?”"], [3, "Waking the model up for “How do I beat Soul Master?”"], [13, "Loading the AI. The first time takes a minute or two."]];
const wLeft = (t) => `about ${Math.max(1, Math.round(W_END - t))} s left`;
function wThree(t, how) {
  const at = t < 1 ? 0 : t < W_AWAKE ? 1 : 2;
  const time = how === "first" ? "" : how === "late" ? "longer than usual" : wLeft(t);
  const row = (i, now, done) => h("div", { class: i < at ? "done" : i === at ? "now" : "" }, h("span", {}, i < at ? "✓" : i === at ? "●" : "○"), h("span", {}, i < at ? done : now), h("span", {}, i === at ? time : ""));
  return h("div", { class: "v-three" }, row(0, "Looking in your game notes", "Found 3 game notes"), row(1, "Waking the AI", "The AI is awake"), row(2, "Reading the notes, then writing", ""),
    how ? null : h("u", {}, h("i", { style: `width:${Math.min(100, (t / W_END) * 100)}%` })));
}
const wOne = (t) => vWait(`<b>${t < 1 ? "Looking in your game notes" : t < W_AWAKE ? "Waking the AI" : "Reading the notes"}</b> · ${wLeft(t)}`);
const wNow = (t) => vWait([...W_TODAY].reverse().find(([s]) => s <= t)[1]);
const wScreen = (...what) => vPanel({ high: 232 }, vChat(vQ(V_BOSS), ...what), vDock({ busy: !what[0].classList.contains("v-a") }));
/* Rests at seven seconds, so that the difference can be seen without a press. */
function wPlay(draw) {
  const hold = h("div", { class: "t22-stage" }), says = h("p", { class: "t22-says" });
  let id = null;
  const put = (t) => { hold.replaceChildren(t >= W_END ? wScreen(vA(C_TEXT[0], C_TEXT[1])) : wScreen(draw(t))); says.innerHTML = t >= W_END ? "<b>25 seconds:</b> the answer starts." : `<b>${Math.floor(t)} seconds</b> after you pressed Ask`; };
  const go = t22Go("Play the whole wait", () => {
    clearInterval(id); let t = 0; put(0);
    go.textContent = "Again";
    id = setInterval(() => { t += 0.5; put(t); if (t >= W_END) clearInterval(id); }, 170);
  });
  put(7);
  return [hold, says, go];
}
TABS.push({
  id: "b22-t2", n: 2, name: "The wait", stars: 2, title: "Say what the wait is for", today: [], deciding: [], howto: "",
  controls: () => t22Lead("Beside a game, the first word can take 25 seconds. Today you cannot tell what is going on, or how long it will be."),
  settled: ["The times come from this Deck’s own last waits, beside a game and without one kept apart. They always say “about”.", "The first time there is nothing to go by, so it shows the steps and no time.",
    "When it runs over, it says “longer than usual”.", "An AI that is still awake answers in about a second. Then none of this shows.", "The chatty lines of today go, the ones in a character’s voice too."],
  options: [
    { id: "a2-today", group: "a2", groupTitle: "What do you see while you wait?", today: true, label: "Today", title: "A line of chat", desc: "", build: () => [t22Line("No steps, and no time."), ...wPlay(wNow)] },
    { id: "a2-A", group: "a2", label: "A", sug: true, title: "Three steps, and the time left", desc: "",
      build: () => [t22Line("You see at a glance if you should wait or go back to the game.", true), ...t22Views([["A normal wait", () => wPlay((t) => wThree(t))], ["The first time", () => wScreen(wThree(7, "first"), vHint("The first time takes a minute or two."))], ["It runs over", () => wScreen(wThree(7, "late"))]])] },
    { id: "a2-B", group: "a2", label: "B", title: "One line, and the time left", desc: "", build: () => [t22Line("Two lines less room. You do not see what comes next."), ...wPlay(wOne)] },
  ],
});
