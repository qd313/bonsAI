/* ============================================================
   Tab 4: one control for answers. Store id b22-t4. Picked on board 14 (questions 1 to 3, all A). New here: the grey words per choice,
   the mark when the Developer tab overrules the control, Caveman as a character, and the first time after the update.
   ============================================================ */
const O_ALL = [["Auto", "bonsAI picks what fits your question."], ["Quick", "Two or three sentences."], ["Deep", "Thinks first and says more. Slower."]];
const O_HINT = { Auto: "Ask anything.", Quick: "Ask, and get a short answer.", Deep: "Ask something big. It thinks first." };
const O_ANS = {
  Auto: () => [vA(C_TEXT[0]), vSteps("Beat Soul Master", V_STEPS)],
  Quick: () => [vA("Hit him from below while he makes orbs. Stand right beside him when he throws one.")],
  Deep: () => [h("div", { class: "v-det" }, "Show reasoning · 31 s"), vA("<b>The short version:</b> hit him from below while he makes orbs.", "<b>His attacks.</b> He teleports between every one: a dash, one orb that follows you, a ring of four orbs, and a slam with waves both ways.", "<b>Round two.</b> He plays dead once, then comes back through the roof. He is faster.")],
};
function oMenu(put) {
  let mode = "Auto", open = true;
  const draw = () => {
    const dock = vDock({ mode, hint: O_HINT[mode], onMode: () => { open = !open; draw(); } });
    if (open) dock.append(h("div", { class: "v-menu" }, ...O_ALL.map(([name, says]) => h("button", { type: "button", class: name === mode ? "on" : "", onclick: () => { mode = name; open = false; draw(); } }, name, h("small", {}, says)))));
    put(vPanel({ high: 330 }, vChat(vQ(V_BOSS), ...O_ANS[mode]()), dock), h("p", { class: "t22-says" }, open ? "Pick one and watch the answer change." : "Tap the word beside the microphone to open the menu."));
  };
  draw();
}
function oToday(put) {
  put(vPanel({ high: 214 }, vChat(vQ(V_BOSS), vA("Hit him from below while he makes orbs.")), (() => { const d = vDock({ mode: "Speed", hint: "Ask a quick question about your game." }); d.append(h("div", { class: "v-menu small" }, ...["Auto", "Speed", "Strategy", "Expert"].map((m) => h("button", { type: "button", class: m === "Speed" ? "on" : "" }, m)))); return d; })()),
    t22Cap("And in the Ollama tab"),
    vPanel({}, h("div", { class: "v-pane cut" }, vSection({ t: "Reply style", open: true, sum: "Reply style: Balanced", rows: [{ c: "Reply style", o: ["Terse", "Caveman", "Balanced", "Detailed"], v: 2 }, { c: "Thinking", o: ["Off", "Brief", "Balanced", "Deep"], v: 0 }] }))));
}
const oFit = (label, fn) => { const b = vBtn(label, fn, true); b.classList.add("fit"); return b; };
function oSteps(put) {
  const q = "Soul Master tips", short = "Hit him from below while he makes orbs. Stand right beside him when he throws one.";
  put(vPanel({ high: 330 }, vChat(vQ(q), vA(short), h("div", { style: "margin:0 5px;display:flex" }, oFit("Give me steps", () => {
    put(vPanel({ high: 330 }, vChat(vQ(q), vWait("Writing the steps…")), vDock({ hint: O_HINT.Auto })));
    setTimeout(() => put(vPanel({ high: 330 }, vChat(vQ(q), vA(short), vSteps("Beat Soul Master", V_STEPS)), vDock({ hint: O_HINT.Auto })), t22Go("Start again", () => oSteps(put))), 1200);
  })), vRate()), vDock({ hint: O_HINT.Auto })), h("p", { class: "t22-says" }, "It shows only when you asked about a boss or a place and got no steps."));
}
function oDev(put) {
  const rows = [{ c: "Answer style", o: ["Auto", "Speed", "Strategy", "Expert"], v: 0 }, { c: "Length", o: ["Auto", "Terse", "Balanced", "Detailed"], v: 0 }, { c: "Thinking", o: ["Auto", "Off", "Brief", "Balanced", "Deep"], v: 0 }];
  const under = h("div", { class: "t22-stage" }), says = h("p", { class: "t22-says" });
  const draw = () => { const set = rows.some((r) => r.v); under.replaceChildren(vPanel({}, vDock({ dot: set, hint: O_HINT.Auto }))); says.innerHTML = set ? "The <b>dot</b> says: something on the Developer tab overrules this." : "All on Auto, so the control in the question box decides. Change one."; };
  rows.forEach((r) => { r.then = draw; });
  draw();
  put(vPanel({}, h("div", { class: "v-pane cut" }, vSection({ t: "Answer tuning", open: true, rows, sum: (r) => (r.some((x) => x.v) ? "changed" : "Auto") }))), under, says);
}
const oDisc = (color, what) => h("i", { style: "background:" + color }, what);
const oCave = () => [vPanel({}, h("div", { class: "v-pane cut" }, h("p", { class: "v-title", style: "padding-top:8px" }, "Other"), h("div", { class: "v-chars" }, h("div", {}, oDisc("#f1c40f", "A"), "Ali G"), h("div", {}, oDisc("#e58ba6", "F"), "Fuu"),
  h("div", { class: "new" }, h("i", { style: "background:#c9a27a", html: '<svg viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M5 21l6-9C9 8 12 3 16 3c3 0 5 2 5 5 0 4-4 6-8 5l-6 9z" fill="#3b2614"/></svg>' }), "Caveman", h("small", {}, "new"))))),
  vPanel({}, h("div", { style: "padding:8px 0" }, vA("Hit from below while he make orbs. Orb come? Stand beside him. Round two same moves, only faster."))), h("p", { class: "t22-says" }, "Names, numbers and warnings stay exact.")];
const oFirst = (tell) => () => t22Live((put) => {
  const end = (card) => vPanel({ high: 318 }, vChat(vQ("Best charms early on?"), vA("Take Wayward Compass first, so the map shows where you are."), card), vDock({ mode: "Deep", hint: O_HINT.Deep }));
  const done = () => put(end(null), t22Go("Start again", first));
  const first = () => put(end(tell ? vCard("New: one control for answers", "You had Expert, so yours is on Deep. You change it beside the microphone.", vBtns(oFit("OK", done))) : null));
  first();
});
TABS.push({
  id: "b22-t4", n: 4, name: "One control", stars: 3, title: "Auto, Quick or Deep", today: [], deciding: [], howto: "",
  controls: () => t22Lead("You picked this on 22 December. One control takes the place of Mode, Reply style and Thinking. New installs start on Auto."),
  settled: ["Nobody loses a choice. Speed, Strategy and Auto become <b>Auto</b>. Expert, Detailed and Thinking become <b>Deep</b>. Terse becomes <b>Quick</b>.", "The old controls stay, on the hidden Developer tab.",
    "First comes a test on your Deck: is Deep really better, and worth its wait? If not, I ask you again before I build it."],
  options: [
    { id: "a4-today", group: "a4", groupTitle: "Shall I build it like this?", today: true, label: "Today", title: "Three controls in two places", desc: "", build: () => [t22Line("64 ways to set up one answer."), t22Live(oToday)] },
    { id: "a4-A", group: "a4", label: "A", sug: true, title: "One control, three choices", desc: "",
      build: () => [t22Line("Each choice says what you get.", true), ...t22Views([["The menu", () => t22Live(oMenu)], ["Give me steps", () => t22Live(oSteps)], ["Developer tab", () => t22Live(oDev)], ["Caveman", oCave]])] },
    { id: "b4-A", group: "b4", groupTitle: "The first time after the update", label: "A", sug: true, title: "It tells you once", desc: "", build: () => [t22Line("You see what became of your old choice.", true), oFirst(true)()] },
    { id: "b4-B", group: "b4", label: "B", title: "It says nothing", desc: "", build: () => [t22Line("The button just reads “Deep” now."), oFirst(false)()] },
  ],
});
