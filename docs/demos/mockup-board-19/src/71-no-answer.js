/* ============================================================
   Tab 1: the AI models box when the AI does not answer. Store id b19-t1.
   PullModelsCountLine.tsx, usePullModelCatalogRefresh.ts, useTryOrderPlaces.ts, PullModelsTryOrder.tsx. The Deck's list
   starts empty and stays empty when the Deck's own AI does not answer, so the box counts 0. With the AI on this Deck an empty
   list also counts as "no model installed", so the starter set's button takes the row. The box's one pop-up comes only when
   the call itself fails, not when the AI is said to be out of reach. The PC's half is null until it answers (left out).
   The question also starts the Deck's AI when it is off (ollama_connection_test.py), so asking again can help.
   The box is board 11's. New words: everything in t9Words for A, B and C. Numbers and models are board 11's examples.
   ============================================================ */
const T9_ASKING = "Checking which models can answer…", T9_ZERO = "(0) · < 0.1 GB", T9_DECK = "(2) · 4.3 GB", T9_PCN = "(34) · 155 GB";
const T9_PLACES = "A place change is saved at once. Cancel does not undo it.", T9_FORPC = "Places are for the PC. Pull and Remove act on this Deck. ";
const T9_STARTER = "No AI model is installed yet. This downloads one that can chat, read screenshots and plan.";
const T9_PCOFF = "Could not list models. Could not reach Ollama. Check PC IP, firewall, and that Ollama is running on the host.";
const T9_AGAIN = "Try again";
/* who: "deck" (the AI runs on the Deck and it does not answer), "pcDeck" (AI on a PC, the Deck's own does not), "pcPc" (AI on a PC, the PC does not).
   phase: "no" no answer, "ask" still asking, "ok" it answered. Gives: the count line [label, number, amber], the row's note, its extra button, and what is known. */
function t9Words(way, who, phase) {
  const pc = who !== "deck", here = pc ? "Installed on this Deck" : "Installed", ok = phase === "ok", ask = phase === "ask";
  const deckOk = ok || who === "pcPc", pcOk = pc && (ok || who === "pcDeck");
  const w = { pc, deckOk, pcOk, count: [], btn: null, note: "", showDeck: deckOk || way === "C", showPc: pcOk || (pc && way === "C") };
  const half = (label, known, num, zero) => {
    if (known) w.count.push([label, num]);
    else if (way === "today" && zero) w.count.push([label, zero]);
    else if (way === "B") w.count.push([label + ":", ask ? "checking…" : "no answer", "amber"]);
    else if (way === "C") w.count.push([label + ", last time", num]);
  };
  half(here, deckOk, T9_DECK, T9_ZERO);
  if (pc) half("On the PC", pcOk, T9_PCN, null);
  if (ok) w.note = (pc ? T9_FORPC : "") + T9_PLACES;
  else if (way === "today") {
    if (ask && who !== "pcDeck") w.note = T9_ASKING;
    else if (who === "deck") { w.note = T9_STARTER; w.btn = "Install the starter set"; }
    else w.note = who === "pcPc" ? T9_PCOFF : T9_FORPC + T9_PLACES;
  } else if (ask) w.note = way === "C" ? T9_ASKING + " This is the list from last time." : T9_ASKING;
  else {
    const what = who === "pcPc" ? "The PC did not answer. It may be off." : "The AI on this Deck did not answer.";
    if (way === "A") w.note = who === "pcPc" ? T9_PCOFF : what + " Close this box and open it again to ask once more.";
    else { w.btn = T9_AGAIN; w.note = what + (way === "C" ? " This is the list from last time." : who === "deck" ? " That does not mean your models are gone." : who === "pcDeck" ? " Places are for the PC." : ""); }
  }
  return w;
}
function t9Box(way, who, phase, say, again) {
  const w = t9Words(way, who, phase), alone = w.btn && who === "deck" && way !== "C";   // the button has the row to itself
  const root = bxBox({ where: w.pc ? "pc" : w.showDeck ? "deck" : "fresh", starter: alone ? "row" : null, note: w.note, say });
  const B = root.bx, list = B.list, drop = (from, until) => { let e = from; while (e && !until(e)) { const n = e.nextElementSibling; e.remove(); e = n; } };
  const isEnd = (e) => e.classList.contains("bx-end") || e.classList.contains("bx-group");
  const groups = $$(".bx-group", list);
  if (w.pc && !w.showPc) { const end = $(".bx-end", list); drop(groups[1], isEnd); drop(groups[1], (e) => e !== groups[1] && isEnd(e)); groups[1].remove(); $$(".bx-row.data", list); drop($$(".bx-row.data", list).find((r) => r.last2), (e) => e.classList.contains("bx-end")); end.remove(); }
  if (w.pc && !w.showDeck) {
    const r = B.rows[0]; r.classList.remove("inst"); r.first.className = "bx-slot"; r.first.textContent = ""; $(".bx-c.d", r).replaceChildren();
    groups[0].nextElementSibling.remove(); groups[0].remove();
  }
  for (let i = B.rows.length - 1; i >= 0; i--) if (!B.rows[i].isConnected && !list.contains(B.rows[i])) B.rows.splice(i, 1);
  if (way === "B" && !w.showDeck) for (const r of B.rows) if (!r.last2) { r.first.className = "bx-slot t9-q"; r.first.textContent = "?"; }
  if (way === "C" && phase !== "ok") root.classList.add("t9-old");
  $$(".bx-end", list).filter((e) => e.textContent.includes(";")).forEach((e) => { e.textContent = "3 models in the order are hidden by the filters. They keep their place. The numbers skip them."; });
  $(".bx-count2 div", root).replaceChildren(...w.count.map(([a, b, c]) => h("span", {}, a + " ", h("b", { class: c ? "t9-amber" : null }, b))));
  if (!w.count.length) $(".bx-count2 div", root).remove();
  $(".bx-n", root).textContent = (30 + (w.showDeck ? 1 : 0) + (w.showPc ? 20 : 0)) + " models";
  const row = $(".bx-try", root);
  let btn = alone ? $(".bx-chip", row) : null;
  if (w.btn && !alone) { btn = h("button", { type: "button", class: "bx-chip", "data-stop": "", "data-row": $(".bx-chip", row).dataset.row }, w.btn); B.note.before(btn); }
  if (alone) btn.textContent = w.btn;
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b === btn && w.btn === T9_AGAIN) { e.stopImmediatePropagation(); again(); }
    else if (b.classList.contains("t9-q")) { e.stopImmediatePropagation(); say("Nothing is ticked. A download needs the AI too, so it could not start now."); }
  }, true);
  root.t9 = { w, btn };
  return root;
}
/* The part that differs, larger, readable on a phone. */
function t9Cut(way, w) {
  const known = [["★", "gemma4:e2b-it-qat", "installed", "star"], ["–", "nomic-embed-text:latest", "installed", "dash"]];
  const lost = way === "B" ? [["?", known[0][1], "not known yet", "q"], ["?", "qwen3.5:4b", "not known yet", "q"]] : [["", known[0][1], "looks not installed", ""], ["", "qwen3.5:4b", "not installed", ""]];
  return h("div", { class: "t9-cut" },
    h("div", { class: "t9-count" }, ...w.count.map(([a, b, c]) => h("span", {}, a + " ", h("b", { class: c ? "t9-amber" : null }, b)))),
    h("div", { class: "t9-line" }, w.btn ? h("i", {}, w.btn) : null, h("span", {}, w.note)),
    h("ul", { class: "t9-mods" }, ...(w.showDeck ? known : lost).map(([m, t, s, c]) => h("li", {}, h("u", { class: c }, m), t, h("small", {}, s)))));
}
const T9_SCENES = [["deck", "no"], ["deck", "ask"], ["pcDeck", "no"], ["pcPc", "no"]];
const T9_SAID = ["The AI runs on this Deck. It did not answer.", "The AI runs on this Deck. The box has just opened and is still asking it.", "The AI runs on a PC, and the PC answered. The Deck's own AI did not.", "The AI runs on a PC, and the PC did not answer. The Deck's own AI did."];
let t9Scene = 0;
const t9Cards = [];
function t9Card(way, why, facts) {
  return () => {
    const [said, say] = pgSaid(), slot = h("div", { class: "deck-swap" }), glass = h("div", { class: "t9-glass" });
    let root, t = null;
    const draw = (who, phase, words) => {
      root = t9Box(way, who, phase, say, again); slot.replaceChildren(root); glass.replaceChildren(t9Cut(way, root.t9.w));
      root.bx.start(root.t9.btn || root.bx.adv); say(words);
    };
    function again() {
      clearTimeout(t);
      const who = T9_SCENES[t9Scene][0];
      draw(who, "ask", "You pressed Try again. The box asks once more, and starts the Deck's own AI if it is off.");
      if (who === "pcPc") say("You pressed Try again. The box asks the PC once more.");
      t = setTimeout(() => draw(who, "ok", "It answered. The number, the stars and the places are back."), 2600);
    }
    const start = () => { clearTimeout(t); draw(...T9_SCENES[t9Scene], T9_SAID[t9Scene] + (t9Scene === 3 && (way === "today" || way === "A") ? " The PC's number is left out." : "")); };
    const play = () => { start(); Deck.activate(root); if (root.t9.w.btn === T9_AGAIN) { t = setTimeout(again, 1500); return; }
      if (T9_SCENES[t9Scene][1] === "ask") { t = setTimeout(() => draw(T9_SCENES[t9Scene][0], "ok", "It answered. The number and the stars appear."), 2600); return; }
      t = setTimeout(() => { root.bx.done.click(); t = setTimeout(() => draw(T9_SCENES[t9Scene][0], "ok", "You closed the box and opened it again. This time the AI answered."), 2400); }, 1800); };
    t9Cards.push(start);
    bpShown(slot, start); draw(...T9_SCENES[t9Scene], T9_SAID[t9Scene]);
    return [why ? bpSug(why) : null, h("figure", { class: "t9-big" }, h("figcaption", {}, "The part that differs, larger"), glass), slot,
      h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: how it comes back", play, "go"), bpBtn("Start again", start), bpFit(slot)), said, t7Facts(facts)];
  };
}
TABS.push({
  id: "b19-t1", n: 1, name: "“Installed (0)”", stars: 2, wide: true, title: "The AI did not answer, and the box says you have no models",
  today: ["You open AI models while the Deck's own AI is slow or not running. The box says “Installed (0)”. Every model in the list looks as if it is not there.", "With the AI on this Deck it goes further. It says “No AI model is installed yet” and offers to download the starter set. That is about 5 GB you may already have.", "With the AI on a PC that does not answer, the PC's number is left out. That part is honest."],
  deciding: ["What the box says when it does not know what is installed.", "If the AI program is truly not on the Deck, “Installed (0)” is right. That stays, whatever you pick."],
  howto: "Choose a case with the buttons below. All four cards change together. The larger picture on each card shows the part that differs. The small one under it is the whole box. Worked out from the code. This case has not been filmed on the Deck.",
  controls: () => h("div", { class: "t7-top" }, t7Choice("Which case", ["AI on this Deck: no answer", "AI on this Deck: still asking", "AI on a PC: the Deck's own gives no answer", "AI on a PC: the PC gives no answer"], (i) => { t9Scene = i; t9Cards.forEach((f) => f()); })),
  options: [
    { id: "a1-today", group: "a1", groupTitle: "What does the box say when the AI does not answer?", today: true, label: "Today", title: "“Installed (0)”", desc: "It counts none, and offers the starter set as if the Deck were empty.",
      build: t9Card("today", null, [["While it asks", "The same 0 shows. If the AI has to be started first, that can take most of a minute."], ["The catch", "You may think your models are gone, or download them twice."]]) },
    { id: "a1-A", group: "a1", label: "A", title: "The number is left out, and a line says why", desc: "The same as the box already does for a PC.",
      build: t9Card("A", null, [["Good for", "The smallest change. No wrong number, and no offer to download."], ["The catch", "The list still looks as if nothing is installed. You close the box and open it again to ask once more."]]) },
    { id: "a1-B", group: "a1", label: "B", title: "“No answer”, a question mark at each model, and Try again", desc: "It says it does not know, in all three places.",
      build: t9Card("B", "nothing on screen is untrue, and one press can fix it, because asking also starts the Deck's AI if it is off.", [["Good for", "You are not told that your models are gone."], ["What is lost", "You cannot tick a model until the AI answers. A download would not start then anyway."], ["To be added", "One button, and the question marks."]]) },
    { id: "a1-C", group: "a1", label: "C", title: "The list from last time", desc: "The box remembers what was installed, and says that it is from last time.",
      build: t9Card("C", null, [["Good for", "You can still look up what you have."], ["The catch", "It can be out of date. The first time there is nothing to remember, so it needs B's words too."], ["To be added", "The plugin does not remember the list today. This is the most work."]]) },
  ],
});
