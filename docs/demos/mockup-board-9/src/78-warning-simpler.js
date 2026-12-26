/* ============================================================
   Board 9, tab 8 (plan 110): the warning, simpler. The low-memory warning a third time, much plainer, and call b4
   again. The brief is docs/planning/assets/110-mockup-briefs.md, "Tab 8 — The warning, simpler". The maintainer
   turned down tab 7's warning with the bar as "too complex" and asked for "a sentence or two first, visualizations at
   the bottom of the response. Maybe show an overflow on the bar". The hard limit from the brief: in every option the
   bubble holds (1) two sentences, (2) at most one bar and two short lines under it, (3) the two buttons side by side.
   Like tab 7, this tab CALLS the drawings of tabs 4, 5 and 7 (the page is one script; the brief allows it), so it is
   checked with the whole board (sh build.sh check-all.html), never with ONLY=8:
     tab 4  B9T4_Q (the question), B9T4_A_SMALL (the smaller AI's example answer), B9T4_SMALL_LINE (b4-A's line),
            B9T4_SMALL, B9T4_BIG (the model names in Show details), b9t4Reply and b9t4Details (Show details, as on
            tab 4's b4-A), b9t4Words; its styles (.b9t4-foot, .b9t4-any, .b9t4-footline, .b9t4-think …)
     tab 5  the part colours (.b9t5-p, .b9t5-ci, .b9t5-game, .b9t5-deck, .b9t5-ai, .b9t5-free), b9t5WhenSeen
     tab 7  B9T7_BAR (the one example: 14.5 GB in all, the game 4.4, Steam and the Deck 3.5, free 6.6, the AI needs
            5.9, 2 GB kept), B9T7_X2 (exactly the brief's one-button words), B9T7_VIOLET (the Auto button picked on
            b2-B), B9T7_MODES, B9T7_GAME, b9t7Timers, b9t7Said, b9t7Btn, b9t7Dock, b9t7Frame, b9t7Col, and
            b9t7WarnPanel("today") for a hidden copy of today's warning whose height the page measures
   Where tab 7's function does almost what this tab needs, a b9t8 copy is written here instead: b9t8WarnPanel from
   b9t7WarnPanel (other words, a picture under them, no foot line after Switch to Auto), b9t8Shell and b9t8Picks
   from b9t7Shell (this tab's store id), b9t8SmallCol from b9t7MarkCol.
   New words are the brief's: the opening lines, the two warnings, "Too big by 1.3 GB: needs 5.9, room for
   4.6." (shortened after the by-tap check: the first wording wrapped), "Too big by 1.3 GB: 2 GB stay free
   for the game.", the lines under the cards and the reasons.
   This drawing's own, not the brief's: the line naming the bar's parts is cut to "Game", "Steam and the Deck",
   "AI 5.9 GB" (the brief's "The game 4.4 · Steam and the Deck 3.5 · the AI 5.9 GB" is about 270 points wide in
   10-point type, and the bubble's line is about 220: it would wrap to a third line, past the brief's limit); the
   dotted outline of the 2 GB kept for the game; the red; the Auto chip first in b4's Show details (b3-A, picked on
   tab 7); the panels' titles and the page's own lines that say what a press did.
   Every name here starts with b9t8 / B9T8.
   ============================================================ */
const B9T8_KEY = (id) => `p110-t8-${id}`;
const B9T8_WORDS = "The AI does not fit beside this game, but Auto's smaller AI does. Asking anyway may freeze the Deck.";
const B9T8_ONE = B9T7_X2; // "The AI does not fit beside this game. Asking anyway may freeze the Deck."
/* the numbers, worked out from tab 7's one example, never by eye */
const B9T8_N = (() => {
  const B = B9T7_BAR;
  const used = B.game + B.deck;                       // 7.9: the game and Steam and the Deck
  const room = B.free - B.keep;                       // 4.6: the room the AI may use beside this game
  const over = B.need - room;                         // 1.3: how far the AI runs past that room
  const tail = B.total - used - B.need;               // 0.7: what would still be free with the AI loaded
  /* honest overflow: the AI is smaller than the free memory, so it never runs past the Deck's whole memory; it runs
     into the 2 GB kept for the game. If an example ever breaks this, the memory bar look must be drawn again. */
  if (tail < 0) console.warn("Tab 8: the AI would run past the Deck's whole memory; the memory bar look is wrong for these numbers.");
  return { ...B, used, room, over, tail };
})();
const b9t8Gb = (n) => (Math.round(n * 10) / 10).toFixed(1);
const b9t8Pc = (gb, of) => ((gb / of) * 100).toFixed(3) + "%";

/* ---------- the card around a set of options (tab 7's, with this tab's store id) ---------- */
let B9T8_TIDY = false;
function b9t8Tidy() {
  if (B9T8_TIDY) return;
  B9T8_TIDY = true;
  queueMicrotask(() => {
    B9T8_TIDY = false;
    for (const m of $$(".b9t8-drop")) { const c = m.closest(".opt"); (c || m).remove(); }
    for (const m of $$(".b9t8-mark")) {
      const c = m.closest(".opt");
      if (c) {
        const last = c.lastElementChild;
        if (last && last.classList.contains("review") && !last.closest(".b9t7-picks")) last.remove();
        c.classList.add("b9t7-card");
        const tag = $(".opt-tag", c);
        if (tag) tag.textContent = m.dataset.tag;
      }
      m.remove();
    }
  });
}
const b9t8Drop = () => { b9t8Tidy(); return h("i", { class: "b9t8-drop", hidden: true }); };
function b9t8Picks(rows) {
  return h("div", { class: "b9t7-picks" }, h("h5", {}, "Your pick: Like or Not this, for each option"),
    ...rows.map((r) => h("div", { class: "b9t7-pickrow" },
      h("p", { class: "b9t7-pickname" }, h("span", { class: "b9t7-optlabel" }, r.label), " ", r.title),
      reviewBlock(B9T8_KEY(r.id), { label: `Comments on ${r.label}` }))));
}
function b9t8Shell({ tag, sug, cols, caption, ctl, said, below = [], look, picks }) {
  const pair = h("div", { class: "b9t7-pair b9t7-diff" }, h("div", { class: "b9t7-cols" }, ...cols.map((c) => c.el)));
  const diff = h("button", { type: "button", class: "b9t7-diffbtn", "aria-pressed": "true" }, "Show the difference: on");
  diff.addEventListener("click", () => {
    const on = !pair.classList.contains("b9t7-diff");
    pair.classList.toggle("b9t7-diff", on);
    diff.setAttribute("aria-pressed", String(on));
    diff.textContent = "Show the difference: " + (on ? "on" : "off");
  });
  const paint = () => { for (const c of cols) if (c.id) c.el.dataset.verdict = (Store.picks[B9T8_KEY(c.id)] || {}).verdict || ""; };
  Store.onChange(paint);
  paint();
  b9t8Tidy();
  return [
    sug ? h("p", { class: "b9t7-sug" }, h("span", { class: "b9t7-sugmark" }, "suggested"), sug) : null,
    pair,
    h("p", { class: "b9t7-caption" }, h("b", {}, "The difference: "), caption),
    h("div", { class: "b9t7-ctl" }, ...ctl, diff),
    said ? said.el : null,
    ...below,
    look ? h("p", { class: "b9t7-look" }, h("b", {}, "Look for: "), look) : null,
    b9t8Picks(picks),
    h("i", { class: "b9t8-mark", hidden: true, "data-tag": tag }),
  ];
}

/* ---------- call b5, third look: the two pictures ---------- */
/* b5-membar: the Ollama tab's bar, thin, no key rows. The whole bar is the Deck's 14.5 GB: the game, Steam and the
   Deck (or one "Everything else" part), then the AI's part added as it would sit if it loaded. The last 2 GB is
   what bonsAI keeps free for the game (dotted outline); the AI's 1.3 GB inside it is red. */
function b9t8MemBar(fold) {
  const N = B9T8_N, pc = (gb) => b9t8Pc(gb, N.total);
  const part = (k, gb) => h("span", { class: `b9t5-p ${k}`, style: `width:${pc(gb)}` });
  const rail = h("div", { class: "b9t8-rail", role: "img",
    "aria-label": `The Deck's memory: ${fold ? "everything else" : "the game, Steam and the Deck"}, then the AI. The AI's last ${b9t8Gb(N.over)} GB reaches into the 2 GB kept for the game.` },
    ...(fold ? [part("b9t5-deck", N.used)] : [part("b9t5-game", N.game), part("b9t5-deck", N.deck)]),
    part("b9t5-ai", N.need - N.over),
    part("b9t8-red", N.over),
    part("b9t5-free", N.tail),
    h("span", { class: "b9t8-kept", style: `left:${pc(N.total - N.keep)}` }));
  const dot = (cls, name, gb) => h("span", { class: `b9t5-ci ${cls}` }, h("i"), name, gb ? [" ", h("b", {}, gb)] : null);
  const names = h("span", { class: "b9t8-line b9t8-key" },
    ...(fold ? [dot("b9t5-deck", "Everything else")] : [dot("b9t5-game", "Game"), dot("b9t5-deck", "Steam and the Deck")]),
    dot("b9t5-ai", "AI", `${b9t8Gb(N.need)} GB`));
  const point = h("span", { class: "b9t8-line" }, h("b", { class: "b9t8-too" }, `Too big by ${b9t8Gb(N.over)} GB:`), ` ${b9t8Gb(N.keep).replace(".0", "")} GB stay free for the game.`);
  return h("div", { class: "b9t8-pic b9t7-mk" }, rail, names, point);
}
/* b5-room: one bar whose whole length is the room beside this game (4.6 GB). The AI's 5.9 GB is drawn from its left
   end and runs past its right end; the 1.3 GB past the end is red. So that the overflow fits inside the bubble, the
   room's track is 4.6 / 5.9 of the line, and the AI's need is the whole line. */
function b9t8RoomBar() {
  const N = B9T8_N, pc = (gb) => b9t8Pc(gb, N.need);
  const bar = h("div", { class: "b9t8-room", role: "img",
    "aria-label": `The room beside this game, ${b9t8Gb(N.room)} GB. The AI needs ${b9t8Gb(N.need)} GB and runs ${b9t8Gb(N.over)} GB past its end.` },
    h("span", { class: "b9t8-track", style: `width:${pc(N.room)}` }),
    h("span", { class: "b9t8-fill", style: `right:${pc(N.over)}` }),
    h("span", { class: "b9t8-red", style: `left:${pc(N.room)};width:${pc(N.over)}` }));
  const line = h("span", { class: "b9t8-line" }, h("b", { class: "b9t8-too" }, `Too big by ${b9t8Gb(N.over)} GB:`), ` needs ${b9t8Gb(N.need)}, room for ${b9t8Gb(N.room)}.`);
  return h("div", { class: "b9t8-pic b9t7-mk" }, bar, line);
}
const b9t8NoPic = () => h("div", { class: "b9t8-pic b9t8-none b9t7-mk", "aria-hidden": "true" });

/* the Main tab with the warning. kind "words" | "room" | "membar"; st.one: Auto is already on but cannot help, so one
   button (state i); st.fold: the game's share is not known (state ii) */
function b9t8WarnPanel(kind, st, log) {
  const say = (...t) => log.replaceChildren(...t);
  const dockEl = b9t7Dock(st.one ? B9T7_VIOLET : B9T7_MODES.strategy);
  const body = mainTab2({ transcript: [], chatName: B9T7_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t4", "b9t8-warnp");
  const sc = body.scroller, T = b9t7Timers();
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  const words = h("p", {}, st.one ? B9T8_ONE : B9T8_WORDS);
  const pic = kind === "room" ? b9t8RoomBar() : kind === "membar" ? b9t8MemBar(st.fold) : b9t8NoPic();
  const warn = aBubble2([words, pic], { stopEach: false });
  const two = !st.one;
  const mk = (t) => h("button", { class: "b9t4-any", type: "button", "data-stop": "", "data-row": two ? "b9t8-foot" : null }, t);
  const any = mk("Ask anyway"), sw = two ? mk("Switch to Auto") : null;
  const foot = h("div", { class: "b9t4-foot b9t7-foot" }, sw, any);
  warn.insertBefore(foot, warn.querySelector(".k2-bspeak"));
  sc.append(h("div", { class: "k2-turn" }, qBubble2(B9T4_Q, { stop: false }), warn));
  const first = sw || any;
  let busy = false;
  const leave = () => { const ringOn = !!$(".ring", foot); foot.remove(); if (ringOn) Deck.setRing(root, dockEl.field, { scroll: false }); };
  any.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    any.replaceChildren(h("span", { class: "b9t4-spin" }), "Asking…");
    any.classList.add("busy");
    say(h("b", {}, "Ask anyway: "), "the button reads Asking… at once.");
    T.at(700, () => {
      leave();
      sc.append(h("div", { class: "k2-turn" }, qBubble2(B9T4_Q, { stop: false }), aBubble2([h("p", { class: "b9t4-think" }, "Thinking…")], { stopEach: false })));
      pin();
      say(h("b", {}, "The question went again, with the usual AI. "), "What comes next depends on the game: an answer, minutes of waiting, or a frozen Deck.");
    });
  });
  /* Switch to Auto plays what tab 7 plays, with the picks now made: the button turns violet and reads "Auto" (b2-B),
     the same question goes again by itself, and the smaller AI answers. No line at the foot of that answer here:
     whether there is one is call b4, the next card. */
  if (sw) sw.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    leave();
    dockEl.setLook(B9T7_VIOLET);
    say(h("b", {}, "Switch to Auto: "), "the button in the question box now reads “Auto”, and the same question goes again by itself.");
    const think = h("p", { class: "b9t4-think" }, "Thinking…");
    const ans = aBubble2([think], { stopEach: false });
    sc.append(h("div", { class: "k2-turn" }, qBubble2(B9T4_Q, { stop: false }), ans));
    pin();
    T.at(1800, () => {
      think.replaceWith(...B9T4_A_SMALL.map((p) => h("p", {}, p)));
      pin();
      say(h("b", {}, "Answered by the smaller AI. "), "No warning. Whether a line on the answer says so is the next card. Auto stays on for the next question.");
    });
  });
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (!foot.isConnected) return;
    if (key === "Up" && stop === dockEl.field) { e.preventDefault(); Deck.setRing(root, first); }
    else if (key === "Down" && (stop === any || stop === sw)) { e.preventDefault(); Deck.setRing(root, dockEl.field, { scroll: false }); }
    else if (key === "Up" && (stop === any || stop === sw)) e.preventDefault(); // the warning's words are above: the ring holds
  });
  dockEl.chip.addEventListener("click", () => say("The button's menu is drawn on tab 3."));
  dockEl.ask.addEventListener("click", () => say("Asking again is not part of this card. Press Start again, or Show me."));
  pin();
  Deck.setRing(root, dockEl.field, { scroll: false });
  root.b9t8 = { warn, foot, sw, any, pic, stop: () => T.stop() };
  return root;
}

function b9t8WarnCard() {
  const said = b9t7Said();
  const st = { one: false, fold: false };
  const KINDS = [
    { kind: "words", id: "b5-words", label: "Words", title: "The two sentences and the two buttons. No picture" },
    { kind: "room", id: "b5-room", label: "Room", title: "A bar of the room beside this game, and the AI running past its end" },
    { kind: "membar", id: "b5-membar", label: "Memory bar", title: "The memory bar, thin: the AI's part added, its overflow in red" },
  ];
  const START = "Memory is short. The ring is on the question box: press Up once, then A, or tap a button.";
  const panels = KINDS.map((K) => {
    const log = h("p", { class: "b9t4-log b9t7-log", "aria-live": "polite" });
    const frame = b9t7Frame(h("div"));
    const meas = h("p", { class: "b9t7-meas" }, "Measuring…");
    const P = { ...K, log, frame, meas, root: null, px: 0 };
    P.put = () => {
      if (P.root) P.root.b9t8.stop();
      P.root = b9t8WarnPanel(K.kind, st, log);
      frame.put(P.root);
      log.replaceChildren(START);
    };
    P.put();
    P.col = b9t7Col(K.id, K.label, K.title, [frame.el, meas, log]);
    return P;
  });
  /* today's warning, in a hidden copy (never shown, never pressed), only so its height can be measured beside these */
  const today = b9t7WarnPanel("today", { one: false, fold: false }, h("p"));
  const ghost = h("div", { class: "b9t8-ghost", "aria-hidden": "true", inert: "" }, b9t7Frame(today).el);
  const summary = h("p", { class: "b9t7-meas b9t7-sum" }, "Measuring the warnings… (the numbers show only on a page open on screen)");
  /* measured by the page: each warning bubble's height, whether the two buttons share one line, and whether each line
     under a bar stays on one line (jsdom and a hidden tab measure 0: the lines then keep saying "Measuring…") */
  const measure = () => {
    for (const P of panels) {
      const r = P.root && P.root.b9t8;
      if (!r || !r.foot.isConnected || !r.warn.offsetHeight) continue;
      P.px = r.warn.offsetHeight;
      let fit = "";
      if (r.sw) {
        const same = Math.abs(r.sw.offsetTop - r.any.offsetTop) < 2;
        const spare = r.foot.clientWidth - r.sw.offsetWidth - r.any.offsetWidth - 8;
        fit = same ? ` The two buttons fit side by side, with ${spare} points to spare.` : " The two buttons do not fit side by side: the second drops under the first.";
      }
      const lines = $$(".b9t8-line", r.pic).map((l) => Math.max(1, Math.round(l.offsetHeight / 13)));
      const wrap = !lines.length ? "" : lines.every((n) => n === 1)
        ? ` ${lines.length === 1 ? "The line" : "Each line"} under the bar stays on one line.`
        : ` A line under the bar wraps (${lines.join(" and ")} lines): past the limit of two short lines.`;
      P.meas.replaceChildren("This warning: ", h("b", {}, `${P.px} points`), " tall.", fit, wrap);
    }
    const tw = today.b9t7 && today.b9t7.warn.offsetHeight;
    const got = panels.filter((P) => P.px > 0);
    if (got.length) summary.replaceChildren("The warning bubble's height, measured by this page: ",
      ...(tw ? ["today's warning ", h("b", {}, `${tw} points`), " · "] : []),
      ...got.flatMap((P, i) => [i ? " · " : "", `${P.label} `, h("b", {}, `${P.px} points`)]), ".");
  };
  const later = () => setTimeout(measure, 80);
  const rebuild = () => { for (const P of panels) P.put(); later(); };
  const states = [
    ["drawn", "As drawn"],
    ["one", "(i) Auto is already on, but its smaller AI is not downloaded, or the question has a picture"],
    ["fold", "(ii) “Read game & screenshot context” is off"],
  ];
  const stLine = h("p", { class: "b9t7-small" });
  const stBtns = states.map(([id, t]) => {
    const b = h("button", { type: "button", "aria-pressed": String(id === "drawn") }, t);
    b.addEventListener("click", () => {
      st.one = id === "one"; st.fold = id === "fold";
      for (const x of stBtns) x.setAttribute("aria-pressed", String(x === b));
      stLine.textContent = id === "one" ? `Auto cannot help here, so all three show the shorter words, “${B9T8_ONE}”, and one button, “Ask anyway”. The button in the question box reads “Auto”. The two pictures do not change.`
        : id === "fold" ? "The game's share is not known, so the memory bar folds the game and Steam and the Deck into one part, “Everything else” (7.9 GB). The room bar does not change: it never needed the game's share, which is a point in its favour. Words has no picture."
        : "";
      rebuild();
    });
    return b;
  });
  const strip = h("div", { class: "b9t7-states", role: "group", "aria-label": "Other states, no pick" }, h("span", {}, "Other states (no pick):"), ...stBtns);
  let run = 0;
  const show = b9t7Btn("▶ Show me", "go");
  show.addEventListener("click", async () => {
    run += 1;
    const my = run;
    rebuild();
    Deck.activate(panels[2].root);
    said.tell("All three play together, slowly. First Up, from the question box to the first button…");
    const step = async (key, msg, ms) => {
      await sleep(ms);
      if (my !== run) return false;
      for (const P of panels) Deck.press(P.root, key);
      said.tell(msg);
      return true;
    };
    if (st.one) {
      if (!await step("Up", "Up lands on “Ask anyway”, the only button.", 1600)) return;
      await step("A", "A asks anyway, with the usual AI.", 1800);
      return;
    }
    if (!await step("Up", "Up lands on “Switch to Auto”, the first of the two buttons, in all three.", 1600)) return;
    if (!await step("Right", "Right moves to “Ask anyway”, beside it.", 1600)) return;
    if (!await step("Left", "Left goes back to “Switch to Auto”.", 1600)) return;
    await step("A", "A: the button in the question box reads “Auto” in violet, the same question goes again by itself, and the smaller AI answers.", 1800);
  });
  const again = b9t7Btn("Start again");
  again.addEventListener("click", () => { run += 1; rebuild(); said.tell("Back to the warning, in all three."); });
  said.tell("Auto is off and memory is short, so the question got the warning. Tap a button in a panel, or press Show me.");
  const out = b9t8Shell({
    tag: "Three side by side",
    sug: "Memory bar. It is the bar you asked for, and the only look that shows what is using the memory, which is what tells you that closing the game would help. Room is the fallback if this still reads as too much.",
    cols: panels.map((P) => P.col),
    caption: "only the picture between the words and the buttons. Words has none. Room is the room beside this game, with the AI running past its end in red. Memory bar is the Deck's whole memory, with the AI's part added and the stretch that reaches into the 2 GB kept for the game in red. The words and the buttons are the same in all three.",
    ctl: [show, again],
    said,
    below: [strip, stLine,
      h("p", { class: "b9t7-count" }, `The words: ${b9t4Words(B9T8_WORDS)} words, the same in all three. With one button: ${b9t4Words(B9T8_ONE)} words.`),
      summary,
      h("p", { class: "b9t7-small" }, `The numbers: the Deck has ${b9t8Gb(B9T8_N.total)} GB; the game uses ${b9t8Gb(B9T8_N.game)}, Steam and the Deck ${b9t8Gb(B9T8_N.deck)}, and ${b9t8Gb(B9T8_N.free)} is free. The AI needs ${b9t8Gb(B9T8_N.need)} GB, and bonsAI keeps 2 GB free for the game, so the room beside this game is ${b9t8Gb(B9T8_N.room)} GB and the AI is ${b9t8Gb(B9T8_N.over)} GB too big. It still fits in the free memory, so neither bar runs past the Deck's whole memory: the red is the part that would reach into the 2 GB kept for the game. The sizes are examples.`),
      h("p", { class: "b9t7-small" }, "Heights, “do the two buttons fit” and “does each line stay on one line” are measured by this page in the font it has loaded. These numbers are only true on the live page, in Steam's own font; opened from a file, the font is a stand-in."),
      ghost],
    look: "Does the picture tell you something the two sentences do not, at a glance? If not, pick the words alone.",
    picks: KINDS.map((K) => ({ id: K.id, label: K.label, title: K.title })),
  });
  if (typeof b9t5WhenSeen === "function") b9t5WhenSeen(panels[0].frame.el, measure);
  return out;
}

/* ---------- call b4 again: the smaller AI's answer, with or without a line that says so ---------- */
function b9t8SmallPanel(kind, log) {
  const say = (...t) => log.replaceChildren(...t);
  const dockEl = b9t7Dock(B9T7_VIOLET);
  const ans = aBubble2(B9T4_A_SMALL.map((p) => h("p", {}, p)), { stopEach: false });
  /* A: one quiet line at the foot (not a button, not a stop for the D-pad). None: the same place, empty */
  const foot = kind === "A"
    ? h("div", { class: "b9t4-foot b9t7-mk" }, h("span", { class: "b9t4-footline" }, B9T4_SMALL_LINE))
    : h("div", { class: "b9t8-nofoot b9t7-mk", "aria-hidden": "true" });
  ans.insertBefore(foot, ans.querySelector(".k2-bspeak"));
  const reply = b9t4Reply(say);
  reply.line.setAttribute("data-start", "");
  const turn = h("div", { class: "k2-turn" }, qBubble2(B9T4_Q, { stop: false }), ans, reply.el);
  const body = mainTab2({ transcript: [turn], chatName: B9T7_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t4");
  /* Show details as on tab 4's b4-A, with the Auto chip first (b3-A: the mode is named only here); it opens on the
     model chip, which names the smaller AI */
  const chips = [
    { s: "Auto · Strategy", title: "Auto picked Strategy", bullets: ["This reads like a boss question."] },
    { s: "KB search" }, { s: "Balanced" }, { s: "Spoilers: low" },
    { s: B9T4_SMALL, title: "Model source policy", full: "Routed " + B9T4_SMALL, bullets: ["Routed " + B9T4_SMALL] },
    { s: "Session · 1", session: true },
  ];
  b9t4Details(root, reply, chips, 4, body.scroller, (open) => say(...(open
    ? [h("b", {}, "Show details is open. "), `The model chip reads ${B9T4_SMALL}, the smaller AI, where it reads ${B9T4_BIG} on other answers.`]
    : [h("b", {}, "Closed. "), kind === "A" ? "The line at the foot says the smaller AI wrote it." : "Nothing on the answer says the smaller AI wrote it."])));
  dockEl.chip.addEventListener("click", () => say("The button's menu is drawn on tab 3."));
  dockEl.ask.addEventListener("click", () => say("Asking again is not part of this card."));
  Deck.setRing(root, reply.line, { scroll: false });
  return root;
}
function b9t8SmallCol(kind) {
  const log = h("p", { class: "b9t4-log b9t7-log", "aria-live": "polite" });
  const frame = b9t7Frame(h("div"));
  const btn = b9t7Btn("Show details", "b9t7-mini");
  let root = null;
  const sync = () => { const l = root && $(".b9t4-dline", root); btn.textContent = l && l.getAttribute("aria-expanded") === "true" ? "Hide details" : "Show details"; };
  const put = () => {
    root = b9t8SmallPanel(kind, log);
    root.addEventListener("click", sync);
    root.addEventListener("deckkey", () => setTimeout(sync, 0));
    frame.put(root);
    log.replaceChildren(kind === "A" ? "One quiet line at the foot of the answer says why it is plainer. Show details is closed." : "Nothing on the answer says who wrote it. Show details is closed.");
    sync();
  };
  btn.addEventListener("click", () => { const l = $(".b9t4-dline", root); if (l) l.click(); sync(); });
  put();
  return {
    put,
    open(v) { const l = $(".b9t4-dline", root); if (l && (l.getAttribute("aria-expanded") === "true") !== v) l.click(); sync(); },
    el: [frame.el, btn, log],
  };
}
function b9t8SmallCard() {
  const said = b9t7Said();
  const cols = { none: b9t8SmallCol("none"), A: b9t8SmallCol("A") };
  let run = 0;
  const START = "Memory is short and Auto is on, so the smaller AI answered. The same answer in both, Show details closed.";
  const show = b9t7Btn("▶ Show me", "go");
  show.addEventListener("click", async () => {
    run += 1;
    const my = run;
    cols.none.put(); cols.A.put();
    said.tell("Look at the foot of each answer first…");
    await sleep(2400);
    if (my !== run) return;
    cols.none.open(true); cols.A.open(true);
    said.tell("Show details is open in both. In both, the model chip names the smaller AI.");
    await sleep(4400);
    if (my !== run) return;
    cols.none.open(false); cols.A.open(false);
    said.tell("Closed again. Only A still says, on the answer itself, that the smaller AI wrote it.");
  });
  const again = b9t7Btn("Start again");
  again.addEventListener("click", () => { run += 1; cols.none.put(); cols.A.put(); said.tell(START); });
  said.tell(START);
  return b9t8Shell({
    tag: "Side by side",
    sug: "The smaller AI's answers are shorter and plainer. Without the line, nothing on the answer says why, unless you open Show details.",
    cols: [
      b9t7Col("b4-none", "None", "Nothing on the answer. Show details names the smaller AI", cols.none.el),
      b9t7Col("b4-A", "A", "One quiet line at the foot of the answer", cols.A.el),
    ],
    caption: `the foot of the answer. A ends with one quiet line, “${B9T4_SMALL_LINE}”; None has nothing there. Inside Show details both are the same.`,
    ctl: [show, again],
    said,
    below: [h("p", { class: "b9t7-small" }, `The line is not a button and the ring never stops on it. If neither is picked, None holds: no pick, nothing built. The model's name (${B9T4_SMALL}) is the one we expect to use; a test on the Deck picks the real one. The answer is an example.`)],
    look: "the outlined foot of each answer. Then open Show details under each: both name the smaller AI there.",
    picks: [{ id: "b4-none", label: "None", title: "Nothing on the answer" }, { id: "b4-A", label: "A", title: "One quiet line at the foot of the answer" }],
  });
}

function b9t8Top() {
  return h("div", { class: "b9t7-top" },
    h("p", { class: "b9t7-open" }, "You said the warning with the bar was still too complex: a sentence or two first, the picture at the bottom, maybe an overflow on the bar. Here it is again, three ways. Tab 7's other four cards are settled; this is the only tab waiting for you."),
    h("p", { class: "b9t7-topnote" }, "Each card holds its choices side by side (one above the other on a phone). ", h("b", {}, "Show the difference"),
      " is on at the start: a pink dashed line pulses slowly around the one place that differs, in every panel. Tap it to turn it off. Under the panels, one line says the difference in words, then a Like and Not this row for each option."));
}

TABS.push({
  id: "p110-t8", n: 8, name: "Warning, simpler", stars: 2, wide: true,
  title: "The warning, simpler: the low-memory warning a third time, and b4 again",
  controls: b9t8Top,
  today: [
    "Beside a heavy game, a question gets a long low-memory warning with one button, “Ask anyway”.",
    "There is no Auto and no smaller AI yet, so nothing answers in the warning's place.",
  ],
  deciding: [
    "b5, third look: the warning in two sentences, with no picture, with a bar of the room beside the game, or with the memory bar and its overflow in red.",
    "b4 again: when memory is short and the smaller AI answers, does one quiet line on the answer say so?",
  ],
  howto: "Every panel is the plugin at true size and can be tapped. <b>Show me</b> plays a card slowly by itself; <b>Start again</b> puts it back. To press the plugin's buttons yourself, tap a panel and use the pad at the bottom of the page: ▲ from the question box reaches the warning's buttons, ◀ and ▶ move between them, A presses.",
  options: [
    { id: "b5-words", label: "Words", group: "b9t8-b5", groupTitle: "Call b5, third look: the low-memory warning, simpler",
      title: "The same two sentences, three pictures",
      desc: "Auto is off and memory is short. Two sentences first, then the picture, then the two buttons side by side. The three panels differ only in the picture.",
      build: b9t8WarnCard },
    { id: "b5-room", label: "Room", group: "b9t8-b5", title: "A bar of the room beside this game, and the AI running past its end", desc: "", build: b9t8Drop },
    { id: "b5-membar", label: "Memory bar", group: "b9t8-b5", title: "The memory bar, thin, with its overflow in red", desc: "", build: b9t8Drop },

    { id: "b4-none", label: "None", group: "b9t8-b4", groupTitle: "Call b4 again: memory is short and Auto is on, so the smaller AI answers. Does the answer say so?",
      title: "The same answer from the smaller AI, Show details closed in both",
      desc: "This call sat on tab 4 without a pick. You picked that the mode is named only in Show details; this decides whether anything on such an answer says a smaller AI wrote it.",
      build: b9t8SmallCard },
    { id: "b4-A", label: "A", group: "b9t8-b4", title: "One quiet line at the foot of the answer", desc: "", build: b9t8Drop },
  ],
});
