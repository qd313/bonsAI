/* ============================================================
   Tab 6: long answers fold into headings. Store id b22-t6. Liked on board 12.
   The count (24 December, read-only): 3,948 long answers of the PC test runs. Two or more titles in 0 of 403 long Speed and 0 of 1,438 long Strategy
   answers of the Deck's model, in 19% of 631 long Expert ones. Middle length of a long answer 824 characters. One screen holds 600 to 800.
   The answer here is an example, written from the plugin's own note.
   ============================================================ */
const H_TOP = "Hit Soul Master <b>from below while he makes orbs</b>. That is his open moment.";
const H_PARTS = [
  ["His attacks", "He teleports between every attack, so watch where he appears. A dash goes straight across the room. One single orb follows you, and it misses if you stand right beside him. A ring of four orbs turns around him while he glides. The slam sends waves along the floor, both ways."],
  ["When to hit him", "From below, while he makes orbs. After the slam you have a short moment as well. When he gasps, he is dazed. That is a good time to heal."],
  ["The second round", "He looks dead once. Do not relax. He comes back through the roof and drops down again and again. The moves are the same, only faster, and there is less time to heal."],
  ["If you keep dying", "Use the first round to learn the moves, not to win. Heal only when he is dazed. Come back with one more nail upgrade if every fight is long."],
];
const hPage = (ans) => { const chat = h("div", { class: "v-chat roll" }, vQ(V_BOSS), ans, vRate(), vDet()); /* the answer has 295 points of room on the Deck's own screen, the rows under it 101 */
  return [vPanel({ high: 398 }, chat, vDock({ mode: "Deep", hint: "Ask something big. It thinks first." })), chat]; };
/* How many screens it is, measured on the drawing, and a button that turns one screen. */
function hTurn(page, chat) {
  const says = h("p", { class: "t22-says" }), go = t22Go("Next screen", () => { const at = chat.scrollTop + chat.clientHeight * 0.85; chat.scrollTop = chat.scrollTop + chat.clientHeight >= chat.scrollHeight - 4 ? 0 : at; tell(); });
  const tell = () => { if (!chat.clientHeight) return; const a = $(".v-a", chat), n = (a.offsetTop + a.offsetHeight) / chat.clientHeight; go.hidden = n < 1.05; says.innerHTML = n < 1.05 ? "It <b>fits on one screen</b>." : `The answer is <b>${n.toFixed(1)} screens</b> long.`; };
  new ResizeObserver(tell).observe(chat);
  chat.addEventListener("click", () => setTimeout(tell, 0));
  return [says, page, go];
}
const hToday = () => hTurn(...hPage(vA(H_TOP, ...H_PARTS.flatMap(([t, b]) => [h("h6", {}, t), b]))));
function hFold() {
  return hTurn(...hPage(vA(H_TOP, ...H_PARTS.flatMap(([t, b]) => { const p = h("p", { hidden: true }, b), m = h("i", {}, "▸"); return [h("button", { type: "button", class: "v-head", onclick: () => { p.hidden = !p.hidden; m.textContent = p.hidden ? "▸" : "▾"; } }, t, m), p]; }))));
}
function hList() {
  const heads = H_PARTS.map(([t]) => h("h6", {}, t)); let chat;
  const list = h("div", { class: "v-toc" }, ...H_PARTS.map(([t], i) => h("button", { type: "button", onclick: () => { chat.scrollTop = heads[i].offsetTop - 10; } }, t)));
  const [page, c] = hPage(vA(H_TOP, list, ...H_PARTS.flatMap(([, b], i) => [heads[i], b]))); chat = c;
  return hTurn(page, chat);
}
const H_PLAIN = [H_TOP, H_PARTS[0][1], H_PARTS[1][1], "He looks dead once, then comes back through the roof. He is faster then. Learn his moves in the first round, where you have time to heal."];
const hWhole = () => hTurn(...hPage(vA(...H_PLAIN)));
function hRest() {
  const rest = h("div", { hidden: true }, ...H_PLAIN.slice(1).map((t) => h("p", { style: "margin-top:6px" }, t)));
  const more = h("button", { type: "button", class: "v-more", onclick: () => { rest.hidden = !rest.hidden; more.textContent = rest.hidden ? "Show the rest ▸" : "Show less ▾"; } }, "Show the rest ▸");
  return hTurn(...hPage(vA(H_PLAIN[0], rest, more)));
}
TABS.push({
  id: "b22-t6", n: 6, name: "Headings", stars: 3, title: "Long answers fold into headings", today: [], deciding: [], howto: "",
  controls: () => t22Lead("You see the short answer and a list of headings, and open the ones you want.", { soft: "<b>Worth knowing:</b> I counted almost 4,000 long test answers. The AI on your Deck almost never writes headings by itself. Only about one in five of the long Expert ones has them. So I would ask it to write them, and you would see this mostly with Deep." }),
  settled: ["While an answer is being written you see all of it. It folds when it is done, but not while the highlight is in it.", "Only answers longer than one screen fold.", "A heading that gives the story away is covered, like any spoiler.", "Copy and Save take the whole answer.",
    "First comes a test: does the Deck’s AI write headings when it is asked to? If not, I tell you before I build more."],
  options: [
    { id: "a6-today", group: "a6", groupTitle: "When an answer has headings", today: true, label: "Today", title: "One long text", desc: "", build: () => [t22Line("You scroll to find the part you need."), ...hToday()] },
    { id: "a6-A", group: "a6", label: "A", sug: true, title: "Folded headings", desc: "", build: () => [t22Line("The whole answer at a glance. Tap a heading to open it.", true), ...hFold()] },
    { id: "a6-B", group: "a6", label: "B", title: "A list on top, all of it open", desc: "", build: () => [t22Line("Nothing is hidden. Tap a line to jump there."), ...hList()] },
    { id: "b6-A", group: "b6", groupTitle: "When it has none, like most answers", label: "A", sug: true, title: "It stays as it is", desc: "", build: () => [t22Line("Most of them are only a little longer than one screen.", true), ...hWhole()] },
    { id: "b6-B", group: "b6", label: "B", title: "“Show the rest”", desc: "", build: () => [t22Line("Every long answer gets short. One more press to read on."), ...hRest()] },
  ],
});
