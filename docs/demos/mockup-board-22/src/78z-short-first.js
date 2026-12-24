/* ============================================================
   Tab 9: Auto answers short, Deep writes the long part. Store id b22-t9. The maintainer's own idea, left as a comment on tab 6, way B
   ("Will Auto mode generate this short response with Quick, then have Deep for the longer? That would be ideal", 24 December 2026).
   The charm facts are the plugin's own notes (data/kb/notes/hollow-knight.json, data/kb/strategy_seed.json). "About 40 s" is an example:
   how long Deep takes on the Deck is not measured yet.
   ============================================================ */
const S_Q = "Best charms early on?";
const S_SHORT = "Take <b>Wayward Compass</b> first. It shows where you are on the map. Iselda in Dirtmouth sells it for 220 Geo.";
const S_LONG = [
  ["For exploring", "The compass also marks you in areas whose map you have not bought yet. Iselda sells it once you have met Cornifer."],
  ["For a boss", "Swap the compass for a charm that helps in a fight. With Quick Focus you heal about a third faster. Salubra in the Forgotten Crossroads sells it for 800 Geo."],
  ["Room for more", "You start with three notches. Buy Salubra’s first extra notch once you hold five charms. You can only swap charms while you sit on a bench."],
];
const S_TIME = 40;
/* The long part as folded headings, as picked on tab 6. */
const sLong = () => h("div", {}, ...S_LONG.flatMap(([t, b]) => { const p = h("p", { hidden: true }, b), m = h("i", {}, "▸"); return [h("button", { type: "button", class: "v-head", onclick: () => { p.hidden = !p.hidden; m.textContent = p.hidden ? "▸" : "▾"; } }, t, m), p]; }));
/* A wait inside the answer, one line, as picked on tab 2. */
const sWait = (what, left) => { const w = vWait(`<b>${what}</b> · about ${left} s left`); w.style.margin = "9px 0 0"; return w; };
const sScreen = (...under) => { const chat = vChat(vQ(S_Q), vA(S_SHORT, ...under), vRate(), vDet()); chat.classList.add("roll"); return vPanel({ high: 330 }, chat, vDock({ hint: O_HINT.Auto })); };
/* Counts down five times as fast as the Deck would. */
function sCount(show, done) {
  let left = S_TIME; show(left);
  const id = setInterval(() => { left -= 2; if (left <= 0) { clearInterval(id); done(); } else show(left); }, 180);
}
function sPress(put) {
  const first = () => put(sScreen(h("button", { type: "button", class: "v-more", onclick: go }, `Tell me more · about ${S_TIME} s`)), h("p", { class: "t22-says" }, "Tap “Tell me more”."));
  const go = () => sCount((left) => put(sScreen(sWait("Thinking it over", left)), h("p", { class: "t22-says" }, "You can read the short answer, or go on playing.")),
    () => put(sScreen(sLong()), h("p", { class: "t22-says" }, "One answer, with the long part under the short one. Tap a heading."), t22Go("Start again", first)));
  first();
}
function sAlone(put) {
  const rest = () => put(sScreen(sLong()), h("p", { class: "t22-says" }, "It opens at once."), t22Go("Start again", first));
  const ready = () => put(sScreen(h("button", { type: "button", class: "v-more", onclick: rest }, "Show the rest ▸")), h("p", { class: "t22-says" }, "Now the long part is ready. Tap “Show the rest”."));
  const first = () => put(sScreen(sWait("Writing the rest", S_TIME)), h("p", { class: "t22-says" }, "The short answer is done, and the AI goes on by itself."),
    t22Go("Play the wait", () => sCount((left) => put(sScreen(sWait("Writing the rest", left)), h("p", { class: "t22-says" }, "The AI is still busy, beside your game.")), ready)));
  first();
}
const sBoss = (...k) => { const chat = vChat(vQ(V_BOSS), ...k); chat.classList.add("roll"); return vPanel({ high: 330 }, chat, vDock({ hint: O_HINT.Auto })); };
const S_BOSS = "Hit him from below while he makes orbs. Stand right beside him when he throws one.";
function sBossShort(put) {
  const steps = () => put(sBoss(vA(S_BOSS), vSteps("Beat Soul Master", V_STEPS), vRate()), h("p", { class: "t22-says" }, "The steps are here after a second wait."), t22Go("Start again", first));
  const first = () => put(sBoss(vA(S_BOSS), h("div", { style: "margin:9px 5px 0;display:flex" }, oFit(`Give me steps · about ${S_TIME} s`, () => sCount((left) => put(sBoss(vA(S_BOSS), vWait(`<b>Writing the steps</b> · about ${left} s left`))), steps))), vRate()),
    h("p", { class: "t22-says" }, "Tap “Give me steps”."));
  first();
}
TABS.push({
  id: "b22-t9", n: 9, name: "Auto", stars: 3, title: "Auto answers short, Deep writes the rest", today: [], deciding: [], howto: "",
  controls: () => t22Lead("This is your idea from tab 6. In Auto, Quick writes the short answer. The long part comes from Deep. Two small things are left to decide."),
  settled: ["The short answer stays on top. The long part goes on from there and does not say it again. Copy and Save take both.",
    "“Show the rest” is for text that is already written, so it opens at once. “Tell me more” means the AI still has to write it, so it says how long that takes.",
    "Quick stays short. Deep writes the long answer right away.", "Ask something else while it writes, and it stops.",
    "The 40 seconds are an example. The test on your Deck gives the real number. If thinking is not worth the wait, the long part comes without it."],
  options: [
    { id: "a9-A", group: "a9", groupTitle: "When is the long part written?", label: "A", sug: true, title: "When you press", desc: "",
      build: () => [t22Line("The AI works only as long as you need it. The button says how long you will wait.", true), t22Live(sPress)] },
    { id: "a9-B", group: "a9", label: "B", title: "By itself, right after", desc: "",
      build: () => [t22Line("It is ready sooner. But every question keeps the AI busy much longer, also when you never read the rest. That costs battery, and a game can stutter."), t22Live(sAlone)] },
    { id: "b9-A", group: "b9", groupTitle: "And when you ask about a boss?", label: "A", sug: true, title: "The steps come at once", desc: "",
      build: () => [t22Line("As you picked on tab 4. You need the steps in the fight, and “Did it work?” uses them later.", true), sBoss(vA(C_TEXT[0]), vSteps("Beat Soul Master", V_STEPS), vRate())] },
    { id: "b9-B", group: "b9", label: "B", title: "Short here too", desc: "", build: () => [t22Line("Every answer in Auto looks the same. The steps are one press and a second wait away."), t22Live(sBossShort)] },
  ],
});
