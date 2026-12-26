/* ============================================================
   Tab 1: suggestion buttons that give the story away.
   Every text is what knowledge_base_chips.py makes from the notes of 23 December, in its order (one note per kind, then a
   second, up to ten). `kind` is the note's own kind. boss, enemy and area are kinds the spoiler rules already hold back
   (_HELD_BACK_KINDS). "Heat" is an ordinary "mechanic" note, so A and B need a mark on it that no note has today: `mark`.
   A boss whose name is not on the board has `text` null and is said in words. Way A is the same dealing without the held notes.
   ============================================================ */
const T8_ESS = "Which Ollama essentials should I pull for this Deck?", T8_HELP = "Help me beat this boss or encounter";
const T8_STYX = { text: "Tips for Temple of Styx in this game?", kind: "area", tag: "A late area" };
const T8_DUO = { text: "How do I beat Theseus and Asterius?", kind: "boss", tag: "A late boss" };
const T8_HEAT = { text: "What should I know about Heat and the Pact of Punishment?", kind: "mark", tag: "Comes after the end" };
const T8_OWL = { text: "How do I deal with Owlbear?", kind: "enemy", tag: "An enemy" };
const t8Use = (...n) => n.map((x) => ({ text: `How do I use ${x}?`, kind: "" }));
const t8Know = (...n) => n.map((x) => ({ text: `What should I know about ${x}?`, kind: "" }));
const t8Zip = (a, b) => a.flatMap((x, i) => (b[i] ? [x, b[i]] : [x]));
const T8_NO = (what, kind) => ({ text: null, what, kind, tag: "Name left out here" });
const T8_SCENES = [
  { game: "Hades", chat: "Hades help", q: "What does the Mirror of Night do?", a: ["It holds your permanent upgrades. You buy them with Darkness, in your room."],
    stuck: T8_DUO, typed: "how do I beat theseus and asterius", first: [T8_STYX],
    all: [T8_NO("How do I beat (an early boss)?", "boss"), T8_STYX, ...t8Use("Stygian Blade"), ...t8Know("Mirror of Night"), T8_DUO, ...t8Use("Shield of Chaos"), ...t8Know("Weapon aspects"), ...t8Use("Heart-Seeking Bow"), ...t8Know("Darkness, keys and gems"), ...t8Use("Eternal Spear")],
    calm: t8Zip(t8Use("Stygian Blade", "Shield of Chaos", "Heart-Seeking Bow", "Eternal Spear", "Twin Fists of Malphon"), t8Know("Mirror of Night", "Weapon aspects", "Darkness, keys and gems", "Boons and duo boons", "Weapon choice")),
    rest: "about weapons and upgrades" },
  null,
  { game: "Baldur's Gate 3", chat: "Baldur's Gate 3 help", q: "How often should I take a long rest?", a: ["More often than feels right. It costs camp supplies, and it gives back health and spells."],
    stuck: T8_OWL, typed: "how do I deal with the owlbear", first: [T8_OWL],
    all: [T8_NO("How do I beat (a boss)?", "boss"), { text: "Tips for Goblin Camp in this game?", kind: "area", tag: "An area" }, T8_OWL, ...t8Use("Explosive Barrel"), ...t8Know("Long rest"), T8_NO("How do I beat (another boss)?", "boss"),
      { text: "How do I deal with Githyanki Warriors?", kind: "enemy", tag: "An enemy" }, ...t8Use("Potions"), ...t8Know("Inspiration"), { text: "How do I deal with Goblin Horde?", kind: "enemy", tag: "An enemy" }],
    calm: [...t8Zip(t8Use("Explosive Barrel", "Potions", "Weapon Poison"), t8Know("Long rest", "Inspiration", "Dialogue checks")), ...t8Know("Companion approval", "Sneak Attack", "Party composition")],
    rest: "about items and the rules" },
];
T8_SCENES[1] = { ...T8_SCENES[0], q: "how does the story of hades end", a: null, ending: true, all: [T8_DUO, T8_HEAT, ...T8_SCENES[0].all.filter((c) => c !== T8_DUO).slice(0, 8)] };
[T8_SCENES[0], T8_SCENES[1]] = [T8_SCENES[1], T8_SCENES[0]];   // the page opens on the moment seen on the Deck
const T8_MASK = { boss: "A boss (show name)", enemy: "An enemy (show name)", area: "A place (show name)", mark: "Something late (show)" };
let t8Scene = 0, t8Open = false;
const t8Cards = [];
const t8Sayable = (list) => list.filter((c) => c.text);
/* The game's buttons under one way. Covers off: every way is today. */
function t8List(way) {
  const s = T8_SCENES[t8Scene];
  if (way === "today" || t8Open) return s.all.map((c) => ({ ...c }));
  if (way === "A") return s.calm.map((c) => ({ ...c }));
  return s.all.map((c) => (c.kind ? { ...c, hid: T8_MASK[c.kind] } : { ...c }));
}
function t8Turn() {
  const s = T8_SCENES[t8Scene];
  if (!s.ending) return h("div", { class: "dn-turn" }, t7Q(s.q, "drawn"), t7A(s.a), t7More());
  const a = h("div", { class: "dn-a" }, t8Open ? h("p", {}, "(The answer stands here in the open. Its words are left out of this drawing.)")
    : h("div", { class: "t8-cover" }, h("b", {}, "Spoiler — tap to show"), h("span", {}, "Hidden until you reveal (Strategy Guide).")));
  return h("div", { class: "dn-turn" }, t7Q(s.q, "drawn"), a, t7More());
}
function t8Card(way, why, facts) {
  return () => {
    const hold = h("div", { class: "deck-swap" }), list = h("ul", { class: "t7-list t8-list" }), said = h("p", { class: "dn-said", "aria-live": "polite" });
    const all = h("details", { class: "t8-all" });
    let root, deal, shown, at, timer = null, run = 0;
    const say = (t) => { said.textContent = t; };
    const fill = (text) => { root.dock.field.textContent = text; root.dock.field.classList.add("typed"); };
    const chip = (c, isNew) => {
      const el = t7Chip({ text: c.hid || c.text, tip: !c.general }, isNew);
      if (c.hid) el.classList.add("t8-hid");
      el.addEventListener("click", () => {
        if (c.hid) { const open = { ...c, hid: null }; swap([...root.chips.children].indexOf(el), open); say("Now the button shows the name. Press it again to use it."); }
        else { fill(c.text); say("The words go into the question box. Then you press Ask."); }
      });
      return el;
    };
    const swap = (i, c) => {
      const old = root.chips.children[i], held = Deck.current(root) === old, el = chip(c, true);
      shown[i] = c; old.replaceWith(el);
      if (held) Deck.setRing(root, el, { scroll: false });
      return el;
    };
    const words = () => {
      const l = t8List(way), bad = l.filter((c) => c.kind);
      const li = (c) => h("li", { class: c.hid ? "safe" : "amber" }, h("span", {}, c.hid || c.text || c.what), h("span", { class: "t7-tag" }, c.hid ? "Name hidden" : c.tag));
      const n = l.length - bad.length;
      list.replaceChildren(...(bad.length ? bad.map(li) : [h("li", { class: "none" }, "None names a boss, an enemy or a place.")]),
        h("li", { class: "rest" }, h("small", {}, bad.length ? "The others" : "All of them"), `${n} buttons ${T8_SCENES[t8Scene].rest}.`));
      all.replaceChildren(h("summary", {}, `See all ${l.length} buttons`), h("ul", {}, ...l.map((c) => h("li", {}, c.hid || c.text || c.what))));
    };
    const start = () => {
      clearTimeout(timer); run += 1;
      const s = T8_SCENES[t8Scene];
      deal = t8Sayable(t8List(way)); at = 0;
      const front = s.first.find((c) => deal.some((d) => d.text === c.text));
      if (front && !s.ending) { const i = deal.findIndex((d) => d.text === front.text); deal = [deal[i], ...deal.slice(0, i), ...deal.slice(i + 1)]; }
      root = t7Panel({ game: s.game, chat: s.chat, chips: [], mode: "Strategy", turn: t8Turn() });
      root.classList.add("t8");
      root.dock.field.textContent = "Describe the level, boss, or puzzle you're stuck on.";
      /* right after the ending question today's two are both the game's (seen on the Deck); otherwise one general, one of the game's */
      shown = s.ending && (way !== "A" || t8Open) ? [deal[0], deal[1]] : [{ text: T8_ESS, general: true }, deal[0]];
      if (shown[0] === deal[0]) at = 1;
      root.chips.append(...shown.map((c) => chip(c)));
      root.chips.lastChild.setAttribute("data-start", "");
      root.addEventListener("click", (e) => { if (e.target.closest(".t7-redo, .dn-more, .k2-ask, .k2-mic, .t8-cover")) say("On the Deck this does its usual job. This drawing is about the two buttons above the question box."); });
      hold.replaceChildren(root); words();
      say(s.ending ? "The answer has just finished. These are the two buttons above the question box." : "You open the plugin while the game runs. These are the two buttons above the question box.");
    };
    const next = () => { clearTimeout(timer); at = (at + 1) % deal.length; while (deal[at].text === shown[0].text) at = (at + 1) % deal.length; swap(1, deal[at]); say(`The right button changed to “${deal[at].hid || deal[at].text}”`); };
    /* The player who is stuck at that very boss (or enemy). */
    const stuck = () => {
      start();
      const s = T8_SCENES[t8Scene], mine = run, what = s.stuck.kind === "boss" ? "this boss" : "this enemy";
      const then = (ms, fn) => { timer = setTimeout(() => { if (mine === run) fn(); }, ms); };
      const ring = (el) => { Deck.activate(root); Deck.setRing(root, el, { scroll: false }); };
      if (way === "A" && !t8Open) {
        swap(0, { text: T8_HELP, general: true });
        say(`You are stuck at ${what}. No button names it. A general button like the left one comes by now and then.`);
        then(3400, () => { fill(s.typed); ring(root.dock.field); say("So you type or say the name yourself.");
          then(3000, () => { swap(1, s.stuck); say("You named it, so after that answer its own button may show too."); }); });
        return;
      }
      const c = deal.find((d) => d.text === s.stuck.text), side = shown.findIndex((x) => x.text === c.text), i = side < 0 ? 1 : side;
      const el = side < 0 ? swap(1, c) : root.chips.children[i];
      ring(el);
      if (!c.hid) { say(`You are stuck at ${what}, and its button ${side < 0 ? "comes by. It is one of ten, so you may have to wait for it" : "is there"}.`); then(3000, () => { $$(".k2-chip", root)[i].click(); say("One press. The words are in the question box."); }); return; }
      say(`You are stuck at ${what}. The button does not say which one it is about.`);
      then(3000, () => { $$(".k2-chip", root)[i].click(); say("One press shows the name. If it is another one, you have now read that name."); then(3200, () => { $$(".k2-chip", root)[i].click(); say("It is the right one. A second press puts the words in the question box."); }); });
    };
    t8Cards.push({ start, next, stuck, stop: () => clearTimeout(timer) });
    start();
    hold.addEventListener("pointerdown", () => clearTimeout(timer));
    return [why ? t7Sug(why) : t7Even(), hold, h("div", { class: "dn-ctl" }, t7Btn("▶ Show me: the next game button", next, "go"), t7Btn("▶ Show me: I am stuck there", stuck, "go"), t7Btn("Start again", start)), said,
      h("p", { class: "dn-cap" }, "What this game's buttons give away"), list, all, t7Facts(facts)];
  };
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-b6pad]")) t8Cards.forEach((c) => c.stop()); }, true);
TABS.push({
  id: "b18-t1", n: 1, name: "Buttons that give the story away", stars: 3, title: "The suggestion buttons name what the answers hide",
  today: ["A game is running. Buttons above the question box offer questions about it, made from the plugin's own notes.", "In Hades they named a late boss, a late area, and something that opens after the end. The game had only just been started.", "The answers keep such things under a cover. The buttons do not.", "It is not only Hades. In the 18 games with a story to protect, half of the buttons name a boss, an enemy or a place."],
  deciding: ["May a button name a boss, an enemy or a place you have not asked about?", "The notes do not say how late in the game something comes. Not one of the 932 has such a mark. They only say what it is: a boss, an enemy, an area, an item. So the plugin cannot keep the early bosses and hide only the late ones."],
  howto: "Choose a moment and a spoiler setting with the buttons below. All three cards change together. Amber means it gives something away. The second green button on each card plays a player who is stuck at that very boss.",
  controls: () => h("div", { class: "t7-top" },
    h("p", { class: "dn-odd" }, h("b", {}, "The first card looks odd, and it is how the plugin does it today. "), "The answer is covered, and the two buttons under it name a boss and what comes after the end. That was seen on the Deck this morning."),
    t7Choice("Moment", ["Hades, after asking how it ends", "Hades, plugin just opened", "Baldur's Gate 3, plugin just opened"], (i) => { t8Scene = i; t8Cards.forEach((c) => c.start()); }),
    t7Choice("Spoiler setting", ["Spoiler covers on", "Covers off, or “Hide less”"], (i) => { t8Open = !!i; t8Cards.forEach((c) => c.start()); }),
    h("p", { class: "t8-cap" }, "With covers off, A and B do the same as today. With “Hide more”, A and B also work in games without a story, such as Mario Party. Otherwise those games stay as they are."),
    h("div", { class: "dn-ctl" }, t7Btn("▶ Next game button on all three cards", () => t8Cards.forEach((c) => c.next()), "go"), t7Btn("▶ Stuck there, on all three cards", () => t8Cards.forEach((c) => c.stuck()), "go"))),
  options: [
    { id: "a1-today", group: "a1", groupTitle: "May a button name a boss or a place you have not asked about?", today: true, label: "Today", title: "Every name shows", desc: "The buttons do not look at the spoiler setting.",
      build: t8Card("today", null, [["Good for", "Someone stuck at that boss. One press, when its button comes by."], ["What is lost", "The surprise. You read the name without asking for it."]]) },
    { id: "a1-A", group: "a1", label: "A", title: "No names until you say one", desc: "Only items, upgrades and rules get a button. A boss gets one after you name it.",
      build: t8Card("A", "the buttons then hide what the answers hide, and naming a boss still opens it, as in the answers.", [["Good for", "Playing a story game for the first time."], ["What is lost", "Stuck at a boss, you type or say its name. Early, harmless names go too, like the Owlbear."], ["Fewer buttons", "4 of the 18 story games have only 7 to 9 left. The others keep ten."], ["To be added", "A “comes late” mark on a few notes. The one about Heat counts as an ordinary rule, so without a mark it would come by more often than today. Someone reads 236 notes once to find such ones."]]) },
    { id: "a1-B", group: "a1", label: "B", title: "The button hides the name", desc: "It says only “A boss”. One press shows the name, a second press uses it.",
      build: t8Card("B", null, [["Good for", "Seeing that there is help for a boss, without reading which."], ["What is lost", "You cannot tell two bosses apart. To find yours you may open a name you did not want."], ["The catch", "One press more, and half the buttons in a story game look alike."], ["To be added", "The same mark on a few notes as in A."]]) },
  ],
});
