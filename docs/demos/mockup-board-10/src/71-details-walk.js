/* ============================================================
   Board 10, tab 1 (plan 111): Show details, the walk. Two calls.
     f1  the "From the notes" block between "Hide details" and the chips: a stop today (two Downs to the first
         chip), or not a stop (one Down, as board 9 tab 7 drew it).
     f2  a long Session list (25 questions): every row a stop today (about 30 Downs from the Session chip to the
         question box); the list as one stop that A steps into; or the newest five and a "Show all 25" line.
   Words, order and sizes copied from the code (experimental, f8bb8a102, 2026-12-14):
     "Was this helpful?", "Helpful", "Not really",
       "Show details ↓" / "Hide details ↑"     src/features/answer/reply-actions/buildReplyActionsElement.tsx
     the order under an answer                 MainTabChatTranscript.tsx 1568-1659: the reply rows, then the notes
                                               block, then the details panel; Down from the reply rows tries the
                                               notes block first (focusKbNotesBlock, line 1589)
     the notes block                           src/features/knowledge-library/buildKbNotesBlockElement.tsx: the name
                                               in bold #dcc493 with ▸ / ▾, the source line "From bonsAI's own note"
                                               (kbNoteSourcePhrase), 7 by 10 padding, 11-point words, 8 below
     the chips, their short names              ContextChipLadder.tsx chipStyle(); chip_short_labels.py ("KB search",
                                               "Balanced", "Spoilers: low", "gemma4:e2b"); auto_mode_chip.py
                                               ("Auto · Strategy", its box "Auto picked Strategy" and the reason
                                               "This reads like a boss question.", from auto_mode_rules.py)
     "Session · N", the Session box            buildDetailsPanelElement.tsx; SessionContextStrip.tsx (rows: the
                                               question's first 48 letters, 6 by 8 padding, 6 apart, the newest
                                               row lit; then that row's chips); SessionSumUpSection.tsx and
                                               chatSumUpModel.ts ("Sum up this chat", section-6.ts for its look)
     the walk                                  docs/focus-graph.md "The Show details chips grid" (Down onto the
                                               open chip; Up and Down cross rows by nearest centre; Left and Right
                                               in drawn order; Down, Right or A on the Session chip enters its box;
                                               B closes the whole panel and hands the ring back to its line)
     "24 earlier"                              the "N earlier" line (kit earlierLine2)
     the suggestion chips, the Auto hint       presets.ts (board 9's copies); askModeHints.ts
   New, from the brief: f2-A's list as one stop (A in, B out; inside, the ring holds at both ends) and f2-B's
   "Show all 25" (drawn in the "Show N more" line's look; A shows every row and puts the ring on the first new one).
   Examples, not from any code: the game, the question, the answer, the note's name and its lines, the 24 earlier
   questions. Every name here starts with fw / FW so it cannot clash with another tab's file.
   ============================================================ */

const FW_GAME = "Deep Rock Galactic: Survivor";
const FW_Q = "How do I beat the Dreadnought?";
const FW_A = ["Keep moving and circle behind it: the glowing sacs on its back are the weak point.", "Clear the small bugs first so they cannot box you in."];
const FW_SUG = ["Which Ollama model fits my Deck setup?", "How do I fix Steam Input for this game?"];
const FW_HINT = "Ask anything. bonsAI picks the mode.";
const FW_CHIPS = [
  { s: "Auto · Strategy", title: "Auto picked Strategy", bullets: ["This reads like a boss question."] },
  { s: "KB search" }, { s: "Balanced" }, { s: "Spoilers: low" }, { s: "gemma4:e2b" },
];
const FW_NOTE = { name: "Dreadnought", source: "From bonsAI's own note",
  lines: [["Summary", "A huge armoured bug that guards the end of the stage."], ["Weak points", "The glowing sacs on its back."]] };
const FW_ROWS = [
  "Which class should I start with?", "What does the Scout's flare gun do?", "Best weapon for the Driller?",
  "How do I unlock the Engineer?", "What are mutators?", "How do I get more Nitra?", "Is the Gunner good for beginners?",
  "What does overclocking do?", "How do I beat the first boss?", "Where do I find Morkite?", "What are the best early upgrades?",
  "How does hazard level work?", "Should I pick armour or speed?", "What kills Praetorians fast?", "How do I survive the swarms?",
  "What are artifacts for?", "Which perks stack well?", "How do I unlock Hazard 5?", "Why do I keep running out of ammo?",
  "How do the drop pods work?", "What is the best build for the Scout?", "Does the Driller's drill hurt bugs?",
  "What does the Dreadnought drop?", "How do I reach the Dreadnought fast?", FW_Q,
];
const FW_KEYS = new Set(["Up", "Down", "Left", "Right", "A", "B"]);

/* ---------- small pieces ---------- */
function fwZoom(el) {
  if (!el.closest(".deck-scale")) return 1;
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;
}
function fwTimers() {
  const list = [];
  return { at(ms, fn) { list.push(setTimeout(fn, ms)); }, stop() { while (list.length) clearTimeout(list.pop()); } };
}
const fwSug = (why) => h("p", { class: "fw-sug" }, h("span", { class: "fw-sug-mark" }, "suggested"), why);
const fwNote = (...t) => h("p", { class: "fw-note-p" }, ...t);
const fwWatch = (t) => h("p", { class: "fw-watch" }, t);
const fwShown = (el) => el && el.isConnected && !el.closest("[hidden]");
/* the chips of one grid, in rows as they are drawn (read off their boxes at the moment, as the plugin does) */
function fwGridRows(chips) {
  const rows = [];
  for (const c of chips.filter(fwShown)) {
    const t = c.getBoundingClientRect().top, last = rows[rows.length - 1];
    if (last && Math.abs(last.t - t) < 4) last.items.push(c);
    else rows.push({ t, items: [c] });
  }
  return rows.map((r) => r.items);
}
function fwNearest(list, from) {
  const fr = from.getBoundingClientRect(), cx = fr.left + fr.width / 2;
  let best = list[0], bd = Infinity;
  for (const el of list) {
    const r = el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - cx);
    if (d < bd - 0.5) { bd = d; best = el; }
  }
  return best;
}
/* an open chip's box, in the plugin's look; only Auto's box is drawn in full */
function fwChipBox(c) {
  return h("div", { class: "fw-dbody" }, h("div", { class: "t" }, c.title || c.s),
    c.bullets ? h("ul", {}, ...c.bullets.map((b) => h("li", {}, b))) : h("div", { class: "same" }, "This box is as today. It is not drawn here."));
}

/* ---------- the panel ----------
   kind: an option id. f1 cards: an answer that used one of bonsAI's notes, Show details open, the ring on its line.
   f2 cards: no note, a chat of 25 questions, the ring on the Session chip (its box open). The walk is written out
   here by hand rather than left to the kit's engine, so every press goes where the plugin (or the option) sends it. */
function fwPanel(kind, tell = () => {}) {
  const f2 = kind.startsWith("f2");
  const listOne = kind === "f2-A", fiveFirst = kind === "f2-B";
  const noteStop = kind !== "f1-A";
  const rowsText = f2 ? FW_ROWS : [FW_Q];
  const n = rowsText.length;
  const SESSION = FW_CHIPS.length;
  const s = {};

  /* the dock: the suggestion chips and the question box (Auto, as the answer was) */
  const dockEl = dock2({ chips: FW_SUG, game: FW_GAME, mode: "Auto", placeholder: FW_HINT });
  $(".k2-mode", dockEl).classList.add("fw-auto");
  const sugs = $$(".k2-chip", dockEl);

  /* the answer and the rows under it */
  const ansPs = FW_A.map((t) => h("p", { "data-stop": "" }, t));
  const ans = aBubble2(ansPs, { stopEach: false });
  const thumb = (icon, t) => h("button", { class: "fw-btn", type: "button", "data-stop": "" }, h("span", { html: ICONS[icon] }), t);
  const help = thumb("up", "Helpful"), nope = thumb("down", "Not really");
  const dline = h("button", { class: "fw-dline", type: "button", "data-stop": "", "aria-expanded": "true" }, h("i"), h("b", {}, "Hide details ↑"), h("i"));
  const reply = h("div", { class: "fw-reply" }, h("span", { class: "fw-rl" }, "Was this helpful?"), h("div", { class: "fw-thumbs" }, help, nope), dline);

  /* the notes block (f1 only): one stop on "f1-today", shown but not a stop on "f1-A" */
  let note = null, noteBody = null, noteChev = null;
  if (!f2) {
    noteChev = h("span", { class: "fw-note-chev" }, "▸");
    noteBody = h("div", { class: "fw-note-body", hidden: true },
      ...FW_NOTE.lines.map(([k, v]) => h("div", {}, h("b", {}, k + ":"), " " + v)));
    note = h("div", { class: "fw-note", "data-stop": noteStop ? "" : null, role: "button", "aria-label": `${FW_NOTE.name} · ${FW_NOTE.source}, show` },
      h("div", { class: "fw-note-h" },
        h("div", { class: "fw-note-top" }, h("b", { class: "fw-note-name" }, FW_NOTE.name), noteChev),
        h("div", { class: "fw-note-src" }, FW_NOTE.source)),
      noteBody);
  }

  /* Show details: this answer's chips, then the dashed Session chip; the open chip's box under them */
  const chipEl = (c, session) => h("button", { class: "fw-dchip" + (session ? " session" : ""), type: "button", "data-stop": "" }, c);
  const outer = [...FW_CHIPS.map((c) => chipEl(c.s)), chipEl(`Session · ${n}`, true)];
  const sessionChip = outer[SESSION];
  const box = h("div", { class: "fw-box" });
  const ladder = h("div", { class: "fw-ladder" }, h("div", { class: "fw-grid" }, ...outer), box);

  /* the Session box: Sum up, the questions, the lit question's chips */
  const sumUp = h("button", { class: "fw-sumup", type: "button", "data-stop": "" }, "Sum up this chat");
  const rows = rowsText.map((t) => h("button", { class: "fw-srow", type: "button", "data-stop": "" }, t.slice(0, 48)));
  const list = h("div", { class: "fw-rows" + (listOne ? " fw-list" : ""), "data-stop": listOne ? "" : null,
    "aria-label": listOne ? `The chat's questions, ${n}. A to read them one by one.` : null }, ...rows);
  const showAll = fiveFirst ? h("button", { class: "fw-more", type: "button", "data-stop": "" }, h("span", { class: "fw-mpill" }, `Show all ${n}`), h("span", { class: "fw-mrule" })) : null;
  const inner = FW_CHIPS.map((c) => chipEl(c.s));
  const innerBox = h("div", { class: "fw-box" });
  const sbody = h("div", { class: "fw-sbody" }, sumUp, list, showAll, h("div", { class: "fw-ladder in" }, h("div", { class: "fw-grid" }, ...inner), innerBox));

  const col = h("div", { class: "fw-col" }, reply, note, ladder);
  const turn = h("div", { class: "k2-turn" }, qBubble2(FW_Q, { stop: false }), ans, col);
  const earlier = f2 ? earlierLine2(`${n - 1} earlier`) : null;
  if (earlier) earlier.removeAttribute("data-stop");
  const body = mainTab2({ transcript: [earlier, turn].filter(Boolean), chatName: FW_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("fw");
  const sc = body.scroller;
  const ring = (el, o) => Deck.setRing(root, el, o);

  /* ---------- drawing the state ---------- */
  function paintBox() {
    outer.forEach((c, i) => c.classList.toggle("on", i === s.openChip));
    box.replaceChildren(s.openChip === SESSION ? sbody : fwChipBox(FW_CHIPS[s.openChip]));
  }
  function paintInner() {
    inner.forEach((c, i) => c.classList.toggle("on", i === s.innerOpen));
    innerBox.replaceChildren(fwChipBox(FW_CHIPS[s.innerOpen]));
  }
  function paintRows() {
    rows.forEach((r, i) => { r.classList.toggle("on", i === s.active); r.hidden = fiveFirst && !s.all && i < n - 5; });
    if (showAll) showAll.hidden = s.all;
  }
  function setOpen(v) {
    s.open = v;
    ladder.hidden = !v;
    $("b", dline).textContent = v ? "Hide details ↑" : "Show details ↓";
    dline.setAttribute("aria-expanded", String(v));
  }
  function setNote(v) {
    if (!note) return;
    s.noteOpen = v;
    noteBody.hidden = !v;
    noteChev.textContent = v ? "▾" : "▸";
  }

  /* ---------- the walk ---------- */
  const inList = (el) => rows.includes(el);
  function levels() {
    const L = ansPs.map((p) => [p]);
    L.push([help, nope], [dline]);
    if (note && noteStop) L.push([note]);
    if (s.open) {
      L.push(...fwGridRows(outer));
      if (s.openChip === SESSION) {
        L.push([sumUp]);
        if (listOne && !s.inside) L.push([list]);
        else for (const r of rows.filter(fwShown)) L.push([r]);
        if (showAll && fwShown(showAll)) L.push([showAll]);
        L.push(...fwGridRows(inner));
      }
    }
    L.push(sugs, [dockEl.field], [dockEl.mic, dockEl.ask]);
    return L;
  }
  function move(key, stop) {
    const L = levels(), i = L.findIndex((l) => l.includes(stop));
    if (i < 0) { ring(dline); return; }
    if (key === "Up" && stop === sumUp) { ring(sessionChip); return; } // back onto the Session chip, never a neighbour
    const j = i + (key === "Down" ? 1 : -1);
    if (j < 0 || j >= L.length) return; // nothing further: the ring holds
    const next = L[j];
    /* coming into a chip grid from outside it, the ring lands on that grid's open chip (the grid's own stop) */
    if (next.every((el) => outer.includes(el)) && !outer.includes(stop)) { ring(outer[s.openChip]); return; }
    if (next.every((el) => inner.includes(el)) && !inner.includes(stop)) { ring(inner[s.innerOpen]); return; }
    ring(fwNearest(next, stop));
  }
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (!FW_KEYS.has(key)) return;
    e.preventDefault();
    if (!stop) { ring(f2 ? sessionChip : dline); return; }
    if (key === "A") { (stop.fwA || (() => stop.click()))(); return; }
    if (key === "B") {
      if (listOne && s.inside && inList(stop)) { s.inside = false; ring(list); tell("B: out of the list. The ring is on the whole list again; Down goes on past it."); return; }
      if (ladder.contains(stop) || (note && stop === note && s.open)) {
        setOpen(false); ring(dline); tell("B closed Show details. The ring is back on its line.");
      }
      return;
    }
    if (listOne && s.inside && inList(stop)) { // inside the list: row by row, holding at both ends
      if (key === "Up" || key === "Down") { const k = rows.indexOf(stop) + (key === "Down" ? 1 : -1); if (rows[k]) ring(rows[k]); }
      return;
    }
    const grid = outer.includes(stop) ? outer : inner.includes(stop) ? inner : null;
    if (grid && (key === "Left" || key === "Right")) {
      const k = grid.indexOf(stop) + (key === "Right" ? 1 : -1);
      if (grid[k]) ring(grid[k]);
      else if (key === "Right") move("Down", stop); // past the last chip: where Down goes
      return;
    }
    if (key === "Left" || key === "Right") {
      const row = levels().find((l) => l.includes(stop)) || [];
      const k = row.indexOf(stop) + (key === "Right" ? 1 : -1);
      if (row[k]) ring(row[k]);
      return;
    }
    move(key, stop);
  });
  /* the ring opens the chip it lands on; in f2-A it knows whether it is inside the list */
  root.addEventListener("ringmove", (e) => {
    const el = e.detail.el;
    const oi = outer.indexOf(el);
    if (oi >= 0 && oi !== s.openChip) { s.openChip = oi; paintBox(); }
    const ii = inner.indexOf(el);
    if (ii >= 0 && ii !== s.innerOpen) { s.innerOpen = ii; paintInner(); }
    if (listOne) s.inside = inList(el);
  });

  /* ---------- A and taps ---------- */
  dline.addEventListener("click", () => {
    setOpen(!s.open);
    if (s.open) { s.openChip = f2 ? SESSION : 0; paintBox(); }
    tell(s.open ? "Show details is open again." : "Show details is closed. A on its line opens it again.");
  });
  if (note) note.addEventListener("click", () => {
    setNote(!s.noteOpen);
    tell(s.noteOpen ? "The note is open: what bonsAI's own note says about the Dreadnought. A again closes it." : "The note is closed.");
  });
  outer.forEach((c, i) => { c.fwA = i === SESSION ? () => ring(sumUp) : () => tell("A does nothing on a chip, as today. The ring on a chip is what opens its box."); });
  inner.forEach((c) => { c.fwA = () => tell("A does nothing on a chip, as today."); });
  sessionChip.addEventListener("click", () => tell("The Session chip's box is open: Sum up, then the chat's questions."));
  sumUp.addEventListener("click", () => tell("Sum up this chat writes a short summary the AI keeps. Not part of this drawing."));
  rows.forEach((r, i) => r.addEventListener("click", (e) => {
    e.stopPropagation();
    s.active = i; paintRows();
    tell(`A on a question lights it: its own chips show under the list (here they are the same as the newest one's).`);
  }));
  if (listOne) list.addEventListener("click", () => {
    s.inside = true; ring(rows[0]);
    tell("A: inside the list. Down and Up read it row by row; B steps back out.");
  });
  if (showAll) showAll.addEventListener("click", () => {
    s.all = true; paintRows(); ring(rows[0]);
    tell(`All ${n} questions show now, and the ring is on the first one that was hidden.`);
  });
  for (const b of [help, nope]) b.addEventListener("click", () => tell("Helpful and Not really work as today. Not part of this drawing."));
  for (const c of sugs) c.addEventListener("click", () => tell("A suggestion chip puts its question in the box. Not part of this drawing."));
  dockEl.field.addEventListener("click", () => tell("On the Deck, A here opens the keyboard to type a question."));
  for (const b of [dockEl.mic, dockEl.ask]) b.addEventListener("click", () => tell("Not part of this drawing."));

  /* ---------- start ---------- */
  const startEl = f2 ? sessionChip : dline;
  startEl.setAttribute("data-start", "");
  function place() { // the Hide details line near the top of the chat, as after opening it
    const z = fwZoom(root), sr = sc.getBoundingClientRect();
    if (!sr.height) return false;
    sc.scrollTop = Math.max(0, (dline.getBoundingClientRect().top - sr.top) / z + sc.scrollTop - 8);
    return true;
  }
  function reset() {
    Object.assign(s, { open: true, openChip: f2 ? SESSION : 0, innerOpen: 0, noteOpen: false, inside: false, all: false, active: n - 1 });
    setOpen(true); setNote(false); paintBox(); paintInner(); paintRows();
    ring(startEl, { scroll: false });
    place();
  }
  reset();
  if (typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting) && place()) io.disconnect(); });
    io.observe(root);
  }
  /* plain words for where the ring is, for the line under the panel */
  function where(el) {
    if (el === note) return "the note (“From bonsAI's own note”)";
    if (el === outer[0]) return "the first chip, “Auto · Strategy”";
    if (outer.includes(el)) return el === sessionChip ? "the Session chip" : `the chip “${el.textContent}”`;
    if (el === sumUp) return "“Sum up this chat”";
    if (el === list) return `the whole list of ${n} questions (one stop)`;
    if (inList(el)) return `question ${rows.indexOf(el) + 1} of ${n} in the list`;
    if (el === showAll) return `“Show all ${n}”`;
    if (inner.includes(el)) return "a chip of the lit question";
    if (sugs.includes(el)) return "a suggestion chip";
    if (el === dockEl.field) return "the question box";
    if (el === dline) return "“Hide details”";
    if (el === help || el === nope) return `“${el.textContent}”`;
    if (el === dockEl.mic || el === dockEl.ask) return "the question box's strip";
    return "the answer";
  }
  root.fw = { reset, where, ring: () => Deck.current(root), firstChip: outer[0], field: dockEl.field, sessionChip, list, showAll, rows };
  return root;
}

/* ---------- one card ----------
   target: where the counted walk ends ("chip": the first chip, from Hide details; "box": the question box, from the
   Session chip). extra: a second played walk, [label, [[key, words], ...]]. */
function fwCard(kind, { why, target, notes = [], watch, extra } = {}) {
  return () => {
    const said = h("span", { class: "fw-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const panel = fwPanel(kind, tell);
    const api = panel.fw;
    const R = fwTimers();
    const count = h("b", { class: "fw-count" }, "Downs: 0");
    const slow = h("input", { type: "checkbox" });
    const stepMs = () => (slow.checked ? 1500 : target === "chip" ? 1000 : 420);
    const startLine = target === "chip"
      ? "Show details is open and the ring is on “Hide details”. Press Show me, or tap the panel and press Down."
      : `Show details is open on the Session chip: its box lists the chat's ${FW_ROWS.length} questions. Press Show me, or tap the panel and press Down.`;
    const goal = () => (target === "chip" ? api.firstChip : api.field);
    const show = h("button", { type: "button", class: "fw-show" }, "▶ Show me");
    show.addEventListener("click", () => {
      R.stop();
      Deck.activate(panel);
      api.reset();
      let k = 0;
      count.textContent = "Downs: 0";
      tell(startLine);
      const step = () => {
        if (Deck.current(panel) === goal() || k >= 60) {
          tell(target === "chip"
            ? `${k} ${k === 1 ? "Down" : "Downs"} from “Hide details” to the first chip.`
            : `${k} Downs from the Session chip to the question box.`);
          return;
        }
        Deck.press(panel, "Down");
        k += 1;
        count.textContent = `Downs: ${k}`;
        tell(`Down ${k}: ${api.where(Deck.current(panel))}.`);
        R.at(stepMs(), step);
      };
      R.at(1200, step);
    });
    const buttons = [show];
    if (extra) {
      const [label, seq] = extra;
      const b = h("button", { type: "button", class: "fw-show" }, "▶ " + label);
      b.addEventListener("click", () => {
        R.stop();
        Deck.activate(panel);
        api.reset();
        count.textContent = "";
        tell(startLine);
        let t = 1200;
        seq.forEach(([key, words], i) => {
          R.at(t, () => { Deck.press(panel, key); tell(`Press ${i + 1} of ${seq.length}: ${key}. ${words || ""} The ring is on ${api.where(Deck.current(panel))}.`); });
          t += stepMs() * (key === "A" || key === "B" ? 2.2 : 1.6);
        });
      });
      buttons.push(b);
    }
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { R.stop(); api.reset(); count.textContent = "Downs: 0"; tell(startLine); });
    tell(startLine);
    const out = [];
    if (why) out.push(fwSug(why));
    out.push(panel, h("div", { class: "fw-ctl" }, ...buttons, again, h("label", { class: "fw-slow" }, slow, "Slow motion"), count, said), ...notes.map((x) => fwNote(x)));
    if (watch) out.push(fwWatch(watch));
    return out;
  };
}

/* the story above the cards */
function fwTop() {
  return h("div", {},
    h("p", { class: "fw-story" }, "Under an answer, “Show details” opens a row of small chips that say how the answer was made. Two things on the way down are slow: when the answer used one of bonsAI's notes, the note sits between “Hide details” and the chips, so the first chip is two Downs away (board 9 drew it one). And the last chip, Session, opens a list of every question in the chat, each one its own stop: in a long chat that is about 30 Downs before you get out."),
    h("p", { class: "fw-note-p" }, "Suggested: ", h("b", {}, "A"), " for the note (one Down to the chips, as drawn on board 9). For the long list there is no suggestion: each card says what the plugin already does elsewhere."));
}

TABS.push({
  id: "p111-t1", n: 1, name: "Show details, the walk", stars: 2,
  title: "Show details: the note on the way to the chips, and a long list of questions",
  controls: fwTop,
  today: [
    "With Show details open, Down from “Hide details” stops on the note (“From bonsAI's own note”) when the answer used one, then reaches the first chip. Without a note it is one Down.",
    "The Session chip's box lists every question in the chat, one stop each. With 25 questions, Down walks all 25 before the chips and the question box.",
  ],
  deciding: [
    "1. Is the note a stop between “Hide details” and the chips?",
    "2. How Down gets past a long list of questions in the Session box.",
  ],
  howto: "Press Show me under a drawing: it presses Down for you and counts. Slow motion plays it slower. The panels are the plugin's real size: tap one, then use the pad at the bottom of the page (A opens the note or steps into a list, B steps out or closes Show details). Start again puts a drawing back.",
  options: [
    { id: "f1-today", group: "f1", groupTitle: "1. The note between “Hide details” and the chips", label: "Today", today: true,
      title: "The note is a stop: two Downs to the first chip",
      desc: "Down from “Hide details” stops on the note first. A there opens it. One more Down reaches “Auto · Strategy”.",
      build: fwCard("f1-today", { target: "chip",
        notes: ["The note shows only when the answer used one of bonsAI's notes. Without one, the first chip is one Down away today too."],
        watch: "Watch the counter: two Downs from “Hide details” to the first chip." }) },
    { id: "f1-A", group: "f1", label: "A",
      title: "The note is not a stop: one Down to the first chip",
      desc: "The note is still shown, but Down passes over it, as board 9 drew it.",
      build: fwCard("f1-A", { target: "chip", why: "One Down to the chips, as you saw it drawn on board 9, and the note is still on screen.",
        notes: ["With the pad, nothing opens the note in this drawing; a tap on it still does. (Keeping it a stop only while Show details is closed is not drawn.)"],
        watch: "Watch the counter: one Down from “Hide details” to the first chip." }) },

    { id: "f2-today", group: "f2", groupTitle: "2. A long list of questions in the Session box (25 in the example)", label: "Today", today: true,
      title: "Every question is a stop",
      desc: "Down from the Session chip: Sum up, each of the 25 questions, the lit question's chips, then a suggestion chip and the question box.",
      build: fwCard("f2-today", { target: "box",
        notes: ["A on a question lights it, so its chips show under the list. B anywhere in the box closes Show details."],
        watch: "Watch the counter: about 30 Downs from the Session chip to the question box." }) },
    { id: "f2-A", group: "f2", label: "A",
      title: "The list is one stop: A steps in, B steps out",
      desc: "Down passes the whole list in one press. A on it steps inside to read it row by row; B steps back out.",
      build: fwCard("f2-A", { target: "box",
        extra: ["Show me inside the list", [["Down", ""], ["Down", "Down passes Sum up and lands on the whole list."], ["A", "A steps inside, onto the first question."], ["Down", ""], ["Down", ""], ["B", "B steps back out onto the whole list."], ["Down", "Down goes on past it."]]],
        notes: ["Where the plugin does this today: nowhere quite like it. The nearest is a folded section on the Ollama, Settings and Developer tabs: one line that A opens, with its rows under it.",
          "Inside the list, the ring stops at the first and the last question: B is the way out."],
        watch: "Watch the counter: six Downs from the Session chip to the question box." }) },
    { id: "f2-B", group: "f2", label: "B",
      title: "The newest five, then “Show all 25”",
      desc: "Only the five newest questions show, then one line, “Show all 25”. A on it shows the rest.",
      build: fwCard("f2-B", { target: "box",
        extra: ["Show me “Show all 25”", [["Down", ""], ["Down", ""], ["Down", ""], ["Down", ""], ["Down", ""], ["Down", ""], ["Down", "The line after the five newest questions."], ["A", "Every question shows, and the ring goes to the first one that was hidden."]]],
        notes: ["Where the plugin does this today: the “N earlier” list. An open day shows six questions, then a “Show 6 more” line; A on it shows the next ones. This is the same idea, drawn in that line's look.",
          "The words “Show all 25” are the plan's, not yet the plugin's."],
        watch: "Watch the counter: eleven Downs from the Session chip to the question box." }) },
  ],
});
