/* Board 12, tab 2: easier to read and ask. Store id b12-t2. */
const R_PARTS = [
  ["His attacks", "He teleports between every one: a dash across the room, a homing orb, a ring of four orbs, and a slam that sends shockwaves both ways."],
  ["When to hit him", "From below, while he is conjuring orbs. When he gasps he is staggered, and you get a free moment."],
  ["The second round", "He plays dead once, then comes back through the roof. He is faster and leaves less time to heal."],
  ["If you keep dying", "Use round one to learn the dodges. Round two uses the same moves, only faster."],
];
function rFold() {
  const r = bdDeck();
  const ab = h("div", { class: "k2-answer" }, h("p", { "data-stop": "", html: BD_SM[0] }));
  R_PARTS.forEach(([t, body], i) => {
    const p = h("p", { hidden: true }, body), s = h("span", {}, "▸");
    const b = h("button", { class: "n-fold", "data-stop": "", "data-start": i === 0 ? "" : null, onclick: () => { p.hidden = !p.hidden; s.textContent = p.hidden ? "▸" : "▾"; } }, t, s);
    ab.append(b, p);
  });
  return r.put(bdTurn(qBubble2(S_Q), ab, ...rateRow()));
}
const rFoldToday = () => bdDeck().put(bdTurn(qBubble2(S_Q), aBubble2([BD_SM[0], ...R_PARTS.map(([t, b]) => `<b>${t}</b><br>${b}`)]), ...rateRow()));
function rPress() {
  const r = bdDeck();
  const turn = bdTurn(qBubble2(S_Q));
  const ab = h("div", { class: "k2-answer" });
  const hint = h("p", { class: "n-xhint" }, h("b", {}, "X"), "More about this part");
  const texts = [BD_SM[0], BD_SM[1], BD_SM[2]];
  const short = ["Hit him from below while he makes orbs.", "One orb coming? Stand right beside him.", "Slam: jump the waves. The first may be fake."];
  const more = ["While the orbs form he hovers in one place. Get under him and swing up.", "The orb curves toward where you are. Right beside him it cannot turn sharply enough, so it goes past.", "He drops, then vanishes just before he lands, and drops again above your new spot. Wait for the second one."];
  const menuFor = (p, i) => {
    const close = () => { m.remove(); Deck.setRing(r, p, { scroll: false }); };
    const m = h("div", { class: "n-xmenu" },
      bdBtn("Explain", () => { close(); const e = h("div", { class: "n-quote", style: "background:#0e141b;color:#e3eaf1" }, more[i]); if (p.nextSibling && p.nextSibling.className === "n-quote") p.nextSibling.remove(); p.after(e); }, { row: "x" }),
      bdBtn("Shorter", () => { close(); p.textContent = short[i]; }, { row: "x" }),
      bdBtn("Ask about this", () => { close(); r.dock.field.textContent = "About “" + short[i].replace(/[.]$/, "") + "”: "; r.dock.field.classList.add("typed"); Deck.setRing(r, r.dock.field, { scroll: false }); }, { row: "x" }));
    return m;
  };
  const ps = texts.map((t) => h("p", { "data-stop": "", html: t }));
  ab.append(...ps);
  const open = (i) => { const old = $(".n-xmenu", ab); if (old) old.remove(); const m = menuFor(ps[i], i); ps[i].after(m); return m; };
  ps.forEach((p, i) => p.addEventListener("click", () => { Deck.setRing(r, $("[data-stop]", open(i)), { scroll: false }); }));
  r.addEventListener("deckkey", (e) => {
    const { key, stop: cur } = e.detail, m = $(".n-xmenu", ab);
    if (key === "X" && ps.includes(cur)) { e.preventDefault(); Deck.setRing(r, $("[data-stop]", open(ps.indexOf(cur)))); }
    else if ((key === "B" || key === "X") && m && m.contains(cur)) { e.preventDefault(); const p = m.previousElementSibling; m.remove(); Deck.setRing(r, p); }
  });
  turn.append(ab, hint, ...rateRow());
  r.put(turn);
  Deck.setRing(r, $("[data-stop]", open(1)), { scroll: false });
  return r;
}
function rSteps(say) {
  const r = bdDeck();
  const draw = (t) => {
    const row = (state, text, right = "") => h("div", { class: state }, h("span", {}, state === "done" ? "✓" : state === "now" ? "●" : "○"), h("span", {}, text), h("span", {}, right));
    const load = Math.min(1, Math.max(0, (t - 1) / 15));
    return bdTurn(qBubble2(S_Q), h("div", { class: "n-steps", "data-stop": "", "data-start": "" },
      row(t >= 1 ? "done" : "now", t >= 1 ? "Found 3 game notes" : "Looking in your game notes"),
      row(t >= 16 ? "done" : t >= 1 ? "now" : "", "Waking the AI", t >= 1 && t < 16 ? `about ${Math.ceil(16 - t)} s` : ""),
      t >= 1 && t < 16 ? h("span", { class: "bar" }, h("i", { style: `width:${load * 100}%` })) : null,
      row(t >= 16 ? "now" : "", "Reading the notes, then writing", t >= 16 && t < 24.5 ? `about ${Math.ceil(24.5 - t)} s` : "")),
      h("p", { class: "n-xhint" }, "It is slower while a game runs."));
  };
  r.put(draw(7));
  r.play = () => bdPlay(say, 24.5, [...Array.from({ length: 48 }, (_, i) => [i / 2, () => r.put(draw(i / 2))]), [24.4, () => r.put(bdTurn(qBubble2(S_Q), aBubble2(BD_SM), ...rateRow()))]]);
  return r;
}
const rStepsToday = (say) => sFirstToday(say);
function rPins() {
  const r = bdDeck({ chips: ["Where do I go next?", "Best settings here?", "Best charms early on", "How do I save?"] });
  const chips = $$(".k2-chip", r);
  const row = $(".k2-chips", r);
  const pin = (c, on) => c.classList.toggle("pinned", on);
  pin(chips[0], true); pin(chips[1], true);
  r.put(bdTurn(qBubble2(S_Q), aBubble2(BD_SM), h("p", { class: "n-xhint" }, h("b", {}, "X"), "on a chip: pin it, or let it go")));
  chips.forEach((c) => c.addEventListener("click", () => { r.dock.field.textContent = c.textContent; r.dock.field.classList.add("typed"); }));
  r.addEventListener("ringmove", (e) => { if (chips.includes(e.detail.el)) row.scrollLeft = Math.max(0, e.detail.el.offsetLeft - row.offsetLeft - 60); });
  r.addEventListener("deckkey", (e) => { const c = e.detail.stop; if (e.detail.key === "X" && chips.includes(c)) { e.preventDefault(); pin(c, !c.classList.contains("pinned")); } });
  Deck.setRing(r, chips[0], { scroll: false });
  return r;
}
TABS.push({
  id: "b12-t2", n: 2, name: "Easier to read and ask", stars: 2, title: "Less scrolling, less typing",
  today: ["A long answer is one block that you walk through part by part.", "Asking about one line means typing it out again on the on-screen keyboard.", "While you wait, the plugin says little about what it is doing or how long it will take."],
  deciding: ["Let you jump to the part you need, and ask about it without typing."],
  howto: "Tap the headings, the small buttons and the chips. Cards 2 and 4 use the X button, which you will find on the pad at the bottom of the page.",
  options: [
    { id: "headings", group: "n", label: "1", title: "Long answers fold into headings", desc: "The short answer stays open. The rest is a list of headings you open one at a time. ChatGPT added a contents list for the same reason.",
      build: bdIdea({ states: [["The idea", rFold], ["Today", rFoldToday]],
        facts: S_FACT("Medium", "The whole answer fits on one screen.", "Small AIs do not always write headings. Short answers would stay as they are. It should be planned together with the reading view you already have on hold.") }) },
    { id: "press-x", group: "n", label: "2", title: "Press X on any part of an answer", desc: "Three small choices: explain it, make it shorter, or ask about it. Tap a paragraph to move the menu.",
      build: bdIdea({ states: [["The idea", rPress]],
        facts: S_FACT("Medium", "Follow-ups in two presses, with no keyboard.", "bonsAI does not use X yet. A Deck check must show that Steam lets a plugin have it here.") }) },
    { id: "wait-steps", group: "n", label: "3", title: "Say what the wait is for", desc: "Three steps, with the time left. The times come from your own last few waits.",
      build: bdIdea({ states: [["The idea", rSteps], ["Today", rStepsToday]],
        facts: S_FACT("Small", "You know if it is worth waiting or going back to the game.", "A time that turns out wrong feels worse than no time. It should say “about”. The times drawn here are examples.") }) },
    { id: "pins", group: "n", label: "4", title: "Pin the questions you always ask", desc: "A yellow dot marks a pinned chip. Pinned ones stay first in every game. Gemini added saved instructions of this kind in September.",
      build: bdIdea({ states: [["The idea", rPins]],
        facts: S_FACT("Small", "Your usual question is always one press away.", "Pinned chips take room from the ones bonsAI suggests.") }) },
  ],
});
