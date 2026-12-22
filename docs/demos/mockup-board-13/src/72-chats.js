/* ============================================================
   Board 13, tab 2: "Save to Desktop note" is cut at Text size Large. Store id b13-t2.
   Words and order from chatsMenuModel.ts; the chats are the ones in plan112-B0-LARGE-chats-menu.png.
   ============================================================ */
const M2_CHATS = [["In Portal 2 what does the excursion funnel do", "7 min"], ["What does the Driller do best in Deep Rock Galactic", "Dec 10"], ["Deep Rock Galactic: Survivor", "Dec 10"], ["Deep Rock Galactic: Survivor", "Dec 10"], ["Say hello in one short sentence for plan", "Dec 2"],
  ["Hollow Knight: which areas should I go to", "Nov 19"], ["In Hollow Knight, how do I beat the Soul Master", "Nov 2"], ["Deep Rock Galactic: Survivor", "Oct 26"], ["What is the best first weapon in Deep Rock", "Oct 23"]];
const M2_SIZES = [["Large", 1.15], ["Normal", 1], ["Small", 0.9], ["Tiny", 0.8]];
const M2_WORDS = "Save to Desktop note", M2_SHORT = "Save to Desktop";
const m2Act = (icon, words, row, cls = "") => h("button", { type: "button", class: "m2-act " + cls, "data-stop": "", "data-row": row }, h("i", { html: ICONS2[icon] }), h("span", {}, words));
const m2Save = (k, row) => m2Act("save", k === "C" ? M2_SHORT : M2_WORDS, row, "save" + (k === "A" ? " wrap" : k === "B" ? " full" : ""));
function m2Panel(k, tall) {
  const top = [m2Act("plus", "New chat", "m2a"), m2Act("pencil", "Rename chat", "m2a"), m2Act("sum", "Sum up this chat", "m2b", "off")], del = m2Act("trash", "Delete chat", "m2d", "del");
  const acts = h("div", { class: "m2-acts" }, ...top, m2Save(k, k === "B" ? "m2c" : "m2b"), del);
  const menu = h("div", { class: "m2-menu scroll" }, h("div", { class: "m2-head" }, "Your chats"),
    ...M2_CHATS.map(([t, w], i) => h("button", { type: "button", class: "m2-chat" + (i ? "" : " cur"), "data-stop": "" }, h("span", {}, t), h("i", {}, w))), acts, h("p", { class: "m2-hint" }, "B, or the same button again, goes back to the chat."));
  const root = deckFrame({ header: false, height: tall ? 766 : 454, body: h("div", { style: "display:contents" }, b11Bar(1), nameRow2(M2_CHATS[0][0], 1, 9, { stop: false }), h("div", { class: "k2-gap" }), menu,
    dock2({ chips: ["Where do your game tips come from?", "Recommended TDP for this game?"], placeholder: "Ask a quick question about your game.", mode: "Speed" })) });
  root.classList.add("m2");
  for (const b of $$(".k2-dock [data-stop]", root)) b.removeAttribute("data-stop");
  root.menu = menu;
  return root;
}
/* is the text whole inside its button? */
function m2Fits(b) {
  const r = document.createRange(); r.selectNodeContents($("span", b));
  const q = r.getBoundingClientRect(), o = b.getBoundingClientRect();
  return q.right <= o.right - 1 && q.bottom <= o.bottom + 1.5;
}
function m2Card(k, why, cost) {
  return () => {
    const [said, say] = pgSaid(), slot = h("div", { class: "deck-swap" }), big = h("p", { class: "bp-big" }, "…");
    let root, tall = 1, s = 1.15, t = null;
    const save = () => $(".save", root);
    const start = () => { Deck.setRing(root, $(".m2-chat", root), { scroll: false }); root.menu.scrollTop = 0; say("The menu has just opened. The ring is on the open chat."); };
    function draw() {
      root = m2Panel(k, tall); root.style.setProperty("--s", s); slot.replaceChildren(root);
      root.addEventListener("ringmove", (e) => say("The ring is on " + e.detail.el.querySelector("span").textContent + "."));
      for (const b of $$("[data-stop]", root)) b.addEventListener("click", () => say("On the Deck this does its usual job. In this drawing it does nothing."));
      start();
    }
    function count() {
      const res = M2_SIZES.map(([n, v]) => { root.style.setProperty("--s", v); return [n, m2Fits(save()), Math.round($(".m2-acts", root).getBoundingClientRect().height / (slot.getBoundingClientRect().width / 300 || 1) * 1)]; });
      root.style.setProperty("--s", s);
      const bad = res.filter((r) => !r[1]).map((r) => r[0]);
      big.replaceChildren(...(bad.length ? [h("b", {}, "Cut"), ` at ${bad.join(" and ")}.`] : [h("b", {}, "Whole"), " at Tiny, Small, Normal and Large."]), ` At Large the five buttons take ${res[0][2]} points.`);
      root.m2 = res;
    }
    const play = () => {
      clearTimeout(t); Deck.activate(root); start();
      let n = 0; const go = () => { if (n++ < 14 && Deck.current(root) !== save()) { const at = Deck.current(root); Deck.press(root, k !== "B" && at.textContent.includes("Sum up") ? "Right" : "Down"); t = setTimeout(go, 420); } else say("The ring is on the save button: “" + save().textContent + "”. " + (m2Fits(save()) ? "You can read all of it." : "Its end is cut off.")); };
      t = setTimeout(go, 700);
    };
    draw(); bpShown(slot, count);
    const again = () => { clearTimeout(t); draw(); count(); };
    return [why ? bpSug(why) : null, slot, big, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: walk to the save button", play, "go"), bpBtn("Start again", again)), said,
      pgChoice("Text:", M2_SIZES.map((x) => x[0]), (i) => { s = M2_SIZES[i][1]; again(); }), pgChoice("Screen:", ["Monitor", "The Deck's own"], (i) => { tall = i ? 0 : 1; again(); }), bpCost(cost), k === "today" ? m2Closer() : null];
  };
}
function m2Closer() {
  const bit = (k) => { const el = h("div", { class: "m2" }, h("div", { class: "m2-one" + (k === "B" ? " w" : "") }, h("div", { class: "m2-acts", style: "grid-template-columns:1fr;margin:0" }, m2Save(k, "x")))); el.style.setProperty("--s", 1.15); for (const b of $$("button", el)) { b.tabIndex = -1; b.removeAttribute("data-stop"); } return el; };
  return bpAbove(h("section", { class: "bp-zoom" }, h("p", {}, h("b", {}, "Look closer. "), "The save button at Large text, made bigger."),
    h("div", { class: "bp-pair" }, ...[["today", "Today: the end is cut"], ["A", "A: two lines"], ["B", "B: a row of its own"], ["C", "C: shorter words"]].map(([k, c]) => bpFig(c, bit(k), k === "B" ? 1.1 : 1.7)))));
}
TABS.push({
  id: "b13-t2", n: 2, name: "“Save to Desktop no”", stars: 1,
  title: "At Large text the chats menu cuts off “Save to Desktop note”",
  today: ["With Text size on Large, the button in the chats menu reads “Save to Desktop no”. At the other sizes it is whole."],
  deciding: ["How the button fits at Large."],
  howto: "The panels open at Large. The buttons under each one switch the text size and the screen. The line under the panel says at which sizes the words are whole, measured in the drawing itself.",
  options: [
    { id: "b1-today", group: "b1", today: true, label: "Today", title: "The end is cut off", desc: "There are no dots to show that something is missing.", build: m2Card("today", null, "it reads like a warning: “Save to Desktop no”.") },
    { id: "b1-A", group: "b1", label: "A", title: "The words go onto a second line", desc: "Only at Large. The button beside it grows with it.", build: m2Card("A", null, "one more line of height at Large, and one uneven row.") },
    { id: "b1-B", group: "b1", label: "B", title: "The save button gets a row of its own", desc: "It is as wide as the menu, at every size.", build: m2Card("B", null, "one more row at every size, and an empty spot beside Sum up this chat. One more press to reach Delete chat.") },
    { id: "b1-C", group: "b1", label: "C", title: "Shorter words: “Save to Desktop”", desc: "The button still saves the same note file on the Desktop.", build: m2Card("C", "it is whole at every size and nothing else moves.", "the button no longer says that it saves a note.") },
  ],
});
