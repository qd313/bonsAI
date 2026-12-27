/* ============================================================
   Tab 2: what stands under your question while the AI thinks? Store id b28-t2.
   Today: MainTabChatTranscript.tsx (showLiveReasoningBlock, "reasoning-live", "thinking"), AnswerWaitLine.tsx, waitWords.ts, reasoningDisplay.ts (headings only).
   The empty chat: workshop:test-evidence/plan118-T3-THINK.png (27 December, the Deck's own screen; a made-up AI thought for 22 seconds without a heading).
   The question, its 22 seconds, the thinking and the answer are real: the Deck's own AI, 24 December, one word not changed. It wrote its thinking under headings.
   The small drawing at the top shows them. On the cards the same lines stand without them, as another AI would write them. Lines about its instructions are
   left out by the plugin's own clean-up (tidyReasoningText, dropRuleChecklist), so what C shows is what would get through. The wait before the first thought is an example.
   New word: "Thinking".
   ============================================================ */
const X28_Q = "What should I spend my geo on in Hollow Knight?";
/* [second of the thinking, the line] */
const X28_LINES = [[0.2, "The user is asking for advice on how to spend Geo in Hollow Knight (\"What should I spend my geo on in Hollow Knight?\")."], [5.3, "Dying/Shade: Geo stays in a Shade where you died. You can go back to it to retrieve it."],
  [6.2, "Charms/Notches: Charms are the build system. You spend Geo to get notches (3 starting, 8 more). You can swap charms on benches."], [7.5, "[hidden] They are near the Stag Station and False Knight's arena."],
  [8.2, "Early Geo Sources (Item/Shop): Sly sells Vessel Fragments (550 Geo and 900 Geo). Requires finding Sly first and the Shopkeeper's Key."], [9.6, "Early Geo Sources (Fountains): Ancient Basin fountain gives one when you drop 3000 Geo."],
  [10.5, "Early Geo Sources (Other): Vessel Fragments can be found in various locations (Greenpath, Forgotten Crossroads, etc.)."], [11.8, "The request asks \"What should I spend my geo on,\" implying a strategic answer. I need to cover the main ways Geo is used (Charms) and the primary ways to acquire it early on."],
  [14, "Status Line."], [14.2, "Headline (short, actionable advice)."], [14.7, "Body:"], [14.9, "Explain the primary use of Geo (Charms/Notches)."], [15.4, "[hidden]"], [15.5, "Mention strategic spending (early keepers like Soul Catcher/Quick Focus)."], [16.3, "[hidden] Keep the tone dry."]];
const X28_HEADS = ["Analyze the Request ✓", "Consult Knowledge Base ✓", "Determine Expert Depth…"]; // at 12 seconds
const X28_WAIT = 4, X28_THINK = 22; // seconds
const X28_ANSWER = ["Focus on accumulating Geo to acquire Charms, as these are the foundation of your build system.",
  "Geo is primarily used to purchase Charms, which are the build system for your character. Each Charm requires a set number of notches, and you start with three. You can only swap Charms while sitting on a bench. Spending Geo allows you to gain more notches, which unlocks more powerful charms. Early strategic spending should focus on charms that improve your core mechanics, such as Soul Catcher for increased healing fuel per hit or Quick Focus to speed up healing."];

/* way: A, B or C */
function x28Think(way) {
  const chat = vChat(), says = x28Says(), hold = h("div", { class: "x28-hold" });
  const dock = (busy) => vDock({ hint: "Ask anything.", game: "No game", dot: true, ring: true, busy });
  const words = h("span"), wait = h("p", { class: "v-wait" }, h("i", { class: "v-turning" }), words);
  const newest = h("span"), dim = h("p", { class: "x28-newest" }, h("i", { class: "v-turning" }), newest);
  const busyDock = dock(true), freeDock = dock(false);
  const fit = vPanel({ high: 454 }, vTabs(1, V_FOUR), nameRow2(X28_Q, 1, 9, { stop: false }), chat, busyDock), panel = fit.firstChild;
  const q = vQ(X28_Q), done = [h("div", { class: "v-det x28-show" }, `Show reasoning · ${X28_THINK} s`), vA(...X28_ANSWER)];
  hold.append(fit);
  let shown = null, timer = null;
  const put = (key, nodes, d) => { if (shown === key) return; shown = key; chat.replaceChildren(q, ...nodes); if (panel.lastChild !== d) panel.replaceChild(d, panel.lastChild); };
  /* t: seconds since "Ask" */
  function at(t) {
    const s = t - X28_WAIT;
    if (t < 1) { put("none", [], busyDock); return "You pressed “Ask”."; }
    if (s < 0) { put("wait", [wait], busyDock); words.innerHTML = `<b>Reading your question</b> · about ${Math.max(1, Math.round(-s))} s left`; return "First the line you know."; }
    if (s >= X28_THINK) { put("done", done, freeDock); return way === "B" ? "The answer is there. The line becomes “Show reasoning”, and its seconds stay." : "The answer is there, and “Show reasoning” over it."; }
    const n = Math.floor(s), clock = `It thinks, ${Math.max(1, n)} s so far. `;
    if (way === "A") { put("think", [], busyDock); return clock + "<b>Nothing stands here.</b>"; }
    if (way === "B") { put("think", [wait], busyDock); words.innerHTML = `<b>Thinking</b> · ${Math.max(1, n)} s`; return clock + "The seconds count up."; }
    put("think", [dim], busyDock);
    const line = X28_LINES.filter((l) => l[0] <= Math.max(s, 0.2)).pop()[1];
    if (newest.textContent !== line) newest.textContent = line;
    return clock + "The line changes as it writes.";
  }
  const STEPS = [["You ask", 2], ["8 s", X28_WAIT + 8], ["16 s", X28_WAIT + 16.4], ["The answer", 99]];
  const btns = STEPS.map(([label, t], i) => h("button", { type: "button", onclick: () => stand(i) }, label));
  const play = t22Go("▶ Play it, 3 times as fast", () => (timer ? stand(1) : run()));
  const stop = () => { clearInterval(timer); timer = null; play.textContent = "▶ Play it, 3 times as fast"; };
  const mark = (i) => btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
  function stand(i) { stop(); mark(i); says.innerHTML = at(STEPS[i][1]); }
  function run() {
    const from = Date.now(), end = X28_WAIT + X28_THINK;
    play.textContent = "Stop";
    timer = setInterval(() => {
      const t = ((Date.now() - from) / 1000) * 3, text = at(t);
      if (says.innerHTML !== text) says.innerHTML = text;
      mark(t < X28_WAIT ? 0 : t >= end ? 3 : t < X28_WAIT + 12 ? 1 : 2);
      if (t >= end) stop();
    }, 100);
  }
  stand(1);
  return h("div", { class: "t22-stage x28" }, x28Seg(...btns), says, hold, play);
}

TABS.push({
  id: "b28-t2", n: 2, name: "Thinking", stars: 0, title: "Nothing to see while it thinks", today: [], deciding: [], howto: "",
  controls: () => h("div", { class: "x28-top" }, t22Lead("Some AIs think before they answer. Then the waiting line goes away. If the AI writes headings into its thinking, you see those. <b>If it writes none, nothing at all stands under your question.</b> In a test on the Deck, with a made-up AI, that was 22 seconds.",
    { soft: "It is rare today. You must first switch Thinking on, on the Developer tab. And the Deck’s own AI wrote headings in all 19 of its thinking texts that I found. So this is for other AIs." }),
    h("div", { class: "t22-stage" }, t22Cap("With headings you see this. It stays like this whatever you pick."), vPanel({ high: 104 }, vChat(vQ(X28_Q), h("div", { class: "x28-heads" }, ...X28_HEADS.map((t, i) => h("div", { class: i < 2 ? "past" : "" }, t))))))),
  settled: ["With B or C the line goes as soon as the AI writes a heading. Then you see the headings, as today.",
    "The seconds count up. Nobody knows how long an AI will think, so the line does not say how much is left.",
    "The first seconds stay as they are, with “Reading your question” and the time left.",
    "The line is only words. The highlight never stops on it.",
    "The three steps that you picked for Deep stay as you picked them. This is for the Thinking switch only."],
  options: [
    { id: "a2-A", group: "a2", groupTitle: "What stands under your question while the AI thinks?", label: "A", title: "As today: nothing", desc: "",
      build: () => [t22Line("It looks as if bonsAI hangs. Only the small stop sign in the question box tells you that it works."), x28Think("A")] },
    { id: "a2-B", group: "a2", label: "B", sug: true, title: "“Thinking” and the seconds", desc: "",
      build: () => [t22Line("You see that it works and for how long, and nothing of the thinking can give a secret away.", true), x28Think("B")] },
    { id: "a2-C", group: "a2", label: "C", title: "The newest line of the thinking", desc: "",
      build: () => [t22Line("More to look at. Secrets read [hidden]. But it also shows how bonsAI instructs the AI, like “Keep the tone dry”. You took such lines out on 27 September, because a note stood there word for word."), x28Think("C")] },
  ],
});
