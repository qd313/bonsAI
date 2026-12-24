/* ============================================================
   Tab 1: switch the suggestion buttons off. Store id b22-t1.
   Today: one switch in Settings ("Show one chip instead of two", settingsTabFolds.ts). The spot above the question box also holds the
   first-time help button, the offer of a new screenshot, and a copy of "Show details" while the real line is out of sight (MainTabPresetRow.tsx, DetailsSlot.tsx).
   The row is 28 points high (26 and its shadow), a line of the answer is 15.
   ============================================================ */
const C_ONE = "Show one chip instead of two";
const cRow = (n) => (n === 0 ? null : n === 1 ? vChips("Where do I go next after Greenpath?") : vChips(...V_TWO));
/* kind: today, A or B. The chips under it follow the setting at once. */
function cSwitch(kind) {
  let one = false, show = true;
  const chat = h("div", { class: "t22-stage" }), set = h("div", { class: "t22-stage" });
  const draw = () => chat.replaceChildren(vPanel({}, vDock({ row: cRow(!show ? 0 : one ? 1 : 2) })));
  const box = (rows, sum) => vPanel({}, h("div", { class: "v-pane cut" }, vSection({ t: "Suggestion chips", open: true, rows, sum })));
  const single = () => ({ s: C_ONE, on: one, grey: !show, then: (on) => { one = on; draw(); } });
  const drawSet = () => set.replaceChildren(
    kind === "today" ? box([single()], (r) => `${C_ONE} ${r[0].on ? "on" : "off"}`)
      : kind === "A" ? box([{ o: ["Two", "One", "Off"], v: 0, then: (i) => { show = i < 2; one = i === 1; draw(); } }], (r) => r[0].o[r[0].v])
        : box([{ s: "Show suggestion chips", on: show, then: (on) => { show = on; draw(); setTimeout(drawSet, 0); } }, single()], (r) => (r[0].on ? "on" : "off")));
  drawSet(); draw();
  return [t22Cap("In Settings. Tap it."), set, t22Cap("Above the question box"), chat];
}
const C_TEXT = ["Hit him <b>from below while he makes orbs</b>. That is his open moment.", "He teleports between every attack. When he throws one orb, stand right beside him and it will miss you.",
  "When he slams the floor, waves run both ways. The first slam is sometimes fake, so do not jump at once.", "Later he glides across with four orbs around him. After he vanishes they come back, so do not relax once they pass.", "He looks dead once. Then he comes back through the roof, faster than before."];
/* who: "answer" or "details". The same place in the same answer, with and without the row. */
function cRoom(who, shot) {
  const row = shot ? vChips(h("span", { class: "v-chip pic hot" }, h("i"), "Attach the screenshot you just took")) : who === "details" ? h("div", { class: "v-slot" }, vDet()) : null;
  const chat = vChat(vQ(V_BOSS), vA(...C_TEXT));
  if (who === "answer" && !shot) chat.append(h("div", { class: "v-band", style: "height:30px" }, h("span", {}, "2 more lines")));
  return vPanel({ high: 296 }, chat, vDock({ row }));
}
TABS.push({
  id: "b22-t1", n: 1, name: "Chips off", stars: 2, title: "Switch the suggestions off", today: [], deciding: [], howto: "",
  controls: () => t22Lead("Above the question box sit two suggestion buttons. Today you can go down to one, but not to none."),
  settled: ["The first-time help button and “Attach the screenshot you just took” still show. They are not suggestions.", "An extra suggestion that the AI adds by itself goes too.", "If you have one chip now, you keep one."],
  options: [
    { id: "a1-today", group: "a1", groupTitle: "How do you switch them off?", today: true, label: "Today", title: "Two or one", desc: "", build: () => [t22Line("There is no “off”."), ...cSwitch("today")] },
    { id: "a1-A", group: "a1", label: "A", sug: true, title: "Two, One or Off", desc: "", build: () => [t22Line("One row in the same place. The folded line now says it in one word.", true), ...cSwitch("A")] },
    { id: "a1-B", group: "a1", label: "B", title: "A second switch", desc: "", build: () => [t22Line("Two switches for one thing."), ...cSwitch("B")] },
    { id: "b1-A", group: "b1", groupTitle: "With them off, who gets the room?", label: "A", sug: true, title: "The answer", desc: "",
      build: () => [t22Line("You read two more lines. “Show details” stays at the end of every answer.", true), ...t22Views([["While you read", () => cRoom("answer")], ["After a screenshot", () => cRoom("answer", true)]])] },
    { id: "b1-B", group: "b1", label: "B", title: "“Show details”", desc: "", build: () => [t22Line("It sits there while you read, as it does today. The answer gets no extra room."), cRoom("details")] },
  ],
});
