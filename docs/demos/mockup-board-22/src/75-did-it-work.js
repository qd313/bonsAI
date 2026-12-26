/* ============================================================
   Tab 5: "Did it work?". Store id b22-t5. Liked on board 12. Way B uses the two suggestion buttons' place, as "Attach the screenshot you just
   took" does today. After "Still stuck" the choices are the steps of the saved checklist, so no AI has to think them up.
   ============================================================ */
const D_NEW = ["He glides across with the four orbs, and they come back after he vanishes. So wait for the second ring, then jump.", "If you run out of health: Quick Focus makes healing a third faster. Salubra sells it."];
const dOld = (cls) => { const a = vA("Learn his moves first. Hit him from below while he makes orbs."); if (cls) { a.classList.add("won"); a.append(h("span", { class: "v-won" }, "✓ Worked for you")); } return a; };
/* bonsAI opens at the end of the chat, so what does not fit is cut off at the top */
const dScreen = (kids, dock) => { const chat = vChat(...kids); chat.classList.add("end"); return vPanel({ high: 336 }, chat, dock || vDock({})); };
function dFlow(way) {
  return (put) => {
    const again = () => t22Go("Start again", first);
    const won = () => put(dScreen([vQ(V_BOSS), dOld(true), vHint("Well done. The checklist is closed.")], vDock({ row: vChips("What comes after Soul Master?", "Best charms early on") })), again());
    const stuck = () => put(dScreen([h("div", { class: "v-card" }, h("h5", {}, "Which step goes wrong?"), h("div", { class: "v-btns col" }, ...V_STEPS.map((s) => vBtn(s, () => next(s))), vBtn("Something else", () => next("Something else"))))], vDock({})), h("p", { class: "t22-says" }, "These are the steps you got. No wait."));
    const next = (s) => put(dScreen([vQ("Still stuck on Soul Master. " + s.split(/[.?]/)[0] + "."), vA(...D_NEW), vHint("Left out what you already tried.")]), again());
    const first = () => put(way === "A"
      ? dScreen([vQ(V_BOSS), dOld(), vSteps("Beat Soul Master", V_STEPS, 1), vCard("Soul Master. Did it work?", null, vBtns(vBtn("Beat him", won, true), vBtn("Still stuck", stuck), vBtn("Skip", () => put(dScreen([vQ(V_BOSS), dOld(), vSteps("Beat Soul Master", V_STEPS, 1)]), again()))))])
      : dScreen([vQ(V_BOSS), dOld(), vSteps("Beat Soul Master", V_STEPS, 1)], vDock({ row: vChips(h("button", { type: "button", class: "v-chip hot", onclick: won }, "I beat Soul Master"), h("button", { type: "button", class: "v-chip hot", onclick: stuck }, "Still stuck on him")), ring: true })));
    first();
  };
}
TABS.push({
  id: "b22-t5", n: 5, name: "Did it work?", stars: 3, title: "“Did it work?”", today: [], deciding: [], howto: "",
  controls: () => t22Lead("You ask how to beat a boss, close bonsAI and fight. When you open it again, it asks once how it went."),
  settled: ["Only after advice about a boss, only in that chat, once per boss, and never in the first five minutes.", "“I beat Soul Master” closes the checklist, puts a green tick on the answer and counts as Helpful. You are not asked twice.",
    "“Still stuck” sends along what you tried, so the next answer is a different one.", "Ask something else, and the question goes away by itself."],
  options: [
    { id: "a5-A", group: "a5", groupTitle: "Where does it ask?", label: "A", title: "A small card in the chat", desc: "", build: () => [t22Line("You cannot miss it. It takes about five lines of room and wants an answer."), t22Live(dFlow("A"))] },
    { id: "a5-B", group: "a5", label: "B", sug: true, title: "In place of the two suggestions", desc: "", build: () => [t22Line("No extra room, nothing to close, and no harm if it comes at a bad moment. One press Up from the question box.", true), t22Live(dFlow("B"))] },
  ],
});
