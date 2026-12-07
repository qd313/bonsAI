/* ============================================================
   Board 9, tab 7 (plan 110): Second look. Four cards from tabs 3 to 6 drawn again from the maintainer's notes,
   plus one new call: b2 again (the Auto button over one chat), b11 (a short follow-up), b3 again (where you see
   what Auto picked), b5 again (the low-memory warning with the memory bar), d2 again (the notice's switch on the
   day the update arrives). The brief is docs/planning/assets/110-mockup-briefs.md, "Tab 7 — Second look".
   Unlike tabs 1 to 6, this tab CALLS the drawings and words of tabs 3 to 6 (the page is one script; the brief
   allows it), so it is checked with the whole board, never with ONLY=7:
     tab 3  B9T3_MODES (the three modes' names, colours and grey sentences), B9T3_AUTO.violet (#c4b5fd, the colour
            the maintainer liked on b2-B)
     tab 4  b9t4AnsweredPanel (call b3), B9T4_Q, B9T4_WARN (today's warning, with 6,601 MB free and 5,872 MB
            needed), B9T4_WARN_SHORT (b5-C's words, the maintainer's "this wording is better"), B9T4_A_SMALL,
            B9T4_SMALL_LINE, b9t4Words; and its styles (.b9t4-chip, .b9t4-tag, .b9t4-foot, .b9t4-any …)
     tab 5  the bar's part colours (.b9t5-p, .b9t5-ci), b9t5WhenSeen (measure once the panel is on screen)
     tab 6  b9t6Scene, b9t6SteamNote, b9t6OurNote, b9t6ScreenWrap, b9t6Timers, b9t6RunClock, b9t6Toggle,
            B9T6_SW (the switch's name), B9T6_WORDS["d1-B"] (the notice's words the maintainer liked); and its styles
   Where a function of theirs does almost what this tab needs, a b9t7 copy is written here instead (the chip with a
   free label: b9t7Dock from b9t4Dock; the warning with a bar and other words: b9t7WarnPanel from b9t4MemPanel;
   the bar with the two marks: b9t7Bar from b9t5WarnBar; the screen with fixed notice places: b9t7Screen from
   b9t6Screen).
   New words are the brief's: the opening lines, the six questions, their modes and reasons, "And its second
   phase?" and "This carries on the last answer.", b5-X2's words, the two marks on the bar ("the AI needs 5.9 GB",
   "Auto's small model needs 2.0 GB"), d2's story and lines, and every caption under a pair.
   This drawing's own, not the brief's: the answers' words (examples), the second choice button under the
   Strategy answer ("I'm at: the caves"), "too much" / "fits" beside the two marks, the key's "2 GB kept for the
   game", the pink outline of "Show the difference", and the page's own lines that say what a press did.
   The option cards: each call is ONE card holding its panels side by side and one Like / Not this row per option
   under them. The kit draws a card per option, so the first option's card is the pair, and a small tidy step after
   the page is built removes the kit's own pick row from that card and the other options' empty cards (their ids
   stay in the tab's option list, so the tab's counts and the "Your picks" line still see them).
   Every name here starts with b9t7 / B9T7.
   ============================================================ */
const B9T7_GAME = "Deep Rock Galactic: Survivor";
const B9T7_MODES = B9T3_MODES;
const B9T7_VIOLET = B9T3_AUTO.violet;
const B9T7_NOTICE = B9T6_WORDS["d1-B"];
const B9T7_KEY = (id) => `p110-t7-${id}`;

/* call b2: the chat, in the brief's order (questions and reasons from plan 110's lane AA); the answers are examples */
const B9T7_CHAT = [
  { q: "Can I pause during a run?", mode: "speed", why: "This reads like a quick question.",
    a: ["Yes: press the menu button at any time and the run waits for you."] },
  { q: "How do I beat the Dreadnought?", mode: "strategy", why: "This reads like a boss question.",
    a: ["1. Keep moving and circle behind it: the glowing sacs on its back are the weak point.", "2. Clear the small bugs first so they cannot box you in.", "Where are you fighting it?"],
    choices: ["I'm at: the bridge", "I'm at: the caves"] },
  { q: "I'm at: the bridge", choice: true, mode: "strategy", why: "This carries on a Strategy answer.",
    a: ["1. The bridge has no cover, so stay at the far end.", "2. Wait for its charge, step aside, then shoot the sacs while it turns."] },
  { q: "thanks, that helped!", mode: "speed", why: "This reads like a quick question.",
    a: ["Glad it helped. Good luck on the run!"] },
  { q: "The game crashes on launch since the last update.", mode: "expert", why: "This reads like a crash or log question.",
    a: ["A crash right after an update is most often a broken file or an old shader cache.", "1. In Steam, open the game's Properties, then Installed Files, and press Verify integrity.", "2. Still crashing? Clear the shader cache in Steam's Storage settings.", "3. Still crashing? In Compatibility, pick the Proton version you had before."] },
  { q: "Give me the full build for the Gunner, every upgrade in order.", mode: "expert", why: "You asked for every detail.",
    a: ["The Gunner, every upgrade in order:", "1. Minigun: damage, then cooling, then fire rate.", "2. Burst pistol: magazine, then armour break.", "3. Grenades: sticky grenades, then the bigger blast.", "4. Armour: health first, then the shield's recharge."] },
];
/* call b11: the follow-up, read two ways; the answers are examples */
const B9T7_FOLLOW_Q = "And its second phase?";
const B9T7_FOLLOW = {
  A: { mode: "speed", why: "This reads like a quick question.", a: ["It gets faster and calls in more bugs.", "Keep moving."] },
  B: { mode: "strategy", why: "This carries on the last answer.",
    a: ["In the second phase it charges more often and calls in more bugs.", "1. Keep to the edge of the arena so the charge misses.", "2. Clear the new bugs before you go back to the sacs.", "3. Save your strongest attack for when it stops to roar."] },
};
/* call b5: b5-X2's words, and the bar's one example (Deep Rock Galactic: Survivor, 14.5 GB in all) */
const B9T7_X2 = "The AI does not fit beside this game. Asking anyway may freeze the Deck.";
const B9T7_BAR = { total: 14.5, game: 4.4, deck: 3.5, free: 6.6, need: 5.9, small: 2.0, keep: 2.0 };

/* ---------- small shared pieces ---------- */
function b9t7Timers() {
  const list = [];
  return { at(ms, fn) { list.push(setTimeout(fn, ms)); }, stop() { while (list.length) clearTimeout(list.pop()); } };
}
function b9t7Said(first) {
  const el = h("p", { class: "b9t7-said", "aria-live": "polite" }, first || "");
  return { el, tell: (...t) => el.replaceChildren(...t) };
}
const b9t7Btn = (text, cls) => h("button", { type: "button", class: cls || null }, text);
const b9t7ModeWord = (id) => h("b", { class: "b9t7-modeword", style: `--b9t7-m:${B9T7_MODES[id].acc}` }, B9T7_MODES[id].label);
/* the kit's dock, with the mode label swapped for the plugin's chip; unlike tab 4's, any label and colour */
function b9t7Dock(look, typed) {
  const d = dock2({ game: B9T7_GAME, typed: typed || "" });
  const text = h("span", {});
  const chip = h("button", { class: "b9t4-chip", type: "button", "data-stop": "", "data-row": "strip" }, text);
  const anchor = h("span", { class: "b9t4-anchor" }, chip);
  $(".k2-mode", d).replaceWith(anchor);
  d.chip = chip; d.anchor = anchor;
  d.setLook = (lk, label) => {
    const t = label || lk.label;
    text.textContent = t;
    chip.classList.toggle("wide", t.length > 10);
    chip.setAttribute("aria-label", `Mode: ${t}`);
    d.style.setProperty("--b9t4-acc", lk.acc);
    d.style.setProperty("--b9t4-fill", lk.fill);
    /* a label means Auto is still on and only names its last pick ("Auto · Strategy"), so the grey sentence stays Auto's */
    if (!d.field.classList.contains("typed")) d.field.textContent = label ? B9T7_VIOLET.hint : lk.hint;
  };
  d.setTyped = (t) => { d.field.classList.toggle("typed", !!t); d.field.textContent = t || B9T7_VIOLET.hint; };
  d.setLook(look);
  return d;
}
/* a panel's frame on the page: the dark backdrop and the kit's zoom (the kit wraps only top-level panels itself) */
function b9t7Frame(deck) {
  const scale = h("div", { class: "deck-scale" }, deck);
  return { el: h("div", { class: "b9t7-dw" }, scale), put: (d) => scale.replaceChildren(d) };
}
/* one column of a pair: its option label and short title, then whatever is drawn */
function b9t7Col(id, label, title, kids, wide) {
  return { id, el: h("div", { class: "b9t7-col" + (wide ? " b9t7-wide" : "") }, h("p", { class: "b9t7-colhead" }, h("span", { class: "b9t7-optlabel" }, label), " ", title), ...kids) };
}

/* After the page is built: the kit's own pick row comes off each pair card (its rows are inside the card), the
   other options' cards go, and the card's small tag says what it holds. Runs once, right after the build. */
let B9T7_TIDY = false;
function b9t7Tidy() {
  if (B9T7_TIDY) return;
  B9T7_TIDY = true;
  queueMicrotask(() => {
    B9T7_TIDY = false;
    for (const m of $$(".b9t7-drop")) { const c = m.closest(".opt"); (c || m).remove(); }
    for (const m of $$(".b9t7-keep")) {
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
const b9t7Drop = () => { b9t7Tidy(); return h("i", { class: "b9t7-drop", hidden: true }); };

/* one Like / Not this row (with its comments) per option, under the pair */
function b9t7Picks(rows) {
  return h("div", { class: "b9t7-picks" }, h("h5", {}, "Your pick: Like or Not this, for each option"),
    ...rows.map((r) => h("div", { class: "b9t7-pickrow" },
      h("p", { class: "b9t7-pickname" }, h("span", { class: "b9t7-optlabel" }, r.label), " ", r.title),
      reviewBlock(B9T7_KEY(r.id), { label: `Comments on ${r.label}` }))));
}
/* the card around a pair: panels side by side, the difference outlined, the line saying it, the buttons, the picks */
function b9t7Shell({ tag, sug, cols, caption, ctl, said, below = [], look, picks }) {
  const pair = h("div", { class: "b9t7-pair b9t7-diff" }, h("div", { class: "b9t7-cols" }, ...cols.map((c) => c.el)));
  const diff = h("button", { type: "button", class: "b9t7-diffbtn", "aria-pressed": "true" }, "Show the difference: on");
  diff.addEventListener("click", () => {
    const on = !pair.classList.contains("b9t7-diff");
    pair.classList.toggle("b9t7-diff", on);
    diff.setAttribute("aria-pressed", String(on));
    diff.textContent = "Show the difference: " + (on ? "on" : "off");
  });
  /* each column shows its own option's pick (the kit would colour the whole card by one of them) */
  const paint = () => { for (const c of cols) if (c.id) c.el.dataset.verdict = (Store.picks[B9T7_KEY(c.id)] || {}).verdict || ""; };
  Store.onChange(paint);
  paint();
  b9t7Tidy();
  return [
    sug ? h("p", { class: "b9t7-sug" }, h("span", { class: "b9t7-sugmark" }, "suggested"), sug) : null,
    pair,
    h("p", { class: "b9t7-caption" }, h("b", {}, "The difference: "), caption),
    h("div", { class: "b9t7-ctl" }, ...ctl, diff),
    said ? said.el : null,
    ...below,
    look ? h("p", { class: "b9t7-look" }, h("b", {}, "Look for: "), look) : null,
    b9t7Picks(picks),
    h("i", { class: "b9t7-keep", hidden: true, "data-tag": tag }),
  ];
}

/* ---------- call b2 again: the Auto button over one chat ---------- */
function b9t7ChatPanel(showPick, tell, onChoice) {
  const dockEl = b9t7Dock(B9T7_VIOLET);
  dockEl.anchor.classList.add("b9t7-mk");
  const body = mainTab2({ transcript: [], chatName: B9T7_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t7-chat");
  const sc = body.scroller;
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  let choices = [];
  dockEl.chip.addEventListener("click", () => tell("The button's menu is drawn on tab 3. Here it only shows what it reads."));
  dockEl.ask.addEventListener("click", () => tell("Use Next question under the panels: both chats move on together."));
  return {
    root,
    reset() { sc.replaceChildren(); choices = []; dockEl.setLook(B9T7_VIOLET); Deck.setRing(root, dockEl.field, { scroll: false }); },
    ask(i, T, ms) {
      const s = B9T7_CHAT[i];
      if (s.choice) for (const b of choices) b.classList.toggle("b9t7-chosen", b.textContent === s.q);
      const think = h("p", { class: "b9t4-think" }, "Thinking…");
      const ans = aBubble2([think], { stopEach: false });
      sc.append(h("div", { class: "k2-turn" }, qBubble2(s.q, { stop: false }), ans));
      pin();
      T.at(ms, () => {
        think.replaceWith(...s.a.map((p) => h("p", {}, p)));
        if (s.choices) {
          choices = s.choices.map((c) => {
            const b = h("button", { class: "b9t4-any", type: "button", "data-stop": "", "data-row": "b9t7-choice" }, c);
            b.addEventListener("click", () => onChoice(c));
            return b;
          });
          ans.insertBefore(h("div", { class: "b9t4-foot" }, ...choices), ans.querySelector(".k2-bspeak"));
        }
        if (showPick) { const m = B9T7_MODES[s.mode]; dockEl.setLook(m, "Auto · " + m.label); }
        pin();
      });
    },
  };
}
function b9t7ChatCard() {
  const said = b9t7Said();
  const tell = said.tell;
  const START = "A new chat with Auto on. Both buttons read “Auto”. Press Next question, or Show me to play the whole chat slowly.";
  let next = 0, busy = false, run = 0;
  const T = b9t7Timers();
  const onChoice = (c) => {
    if (next === 2 && !busy && c === B9T7_CHAT[2].q) step(1500);
    else tell("This choice is part of question 3. Use Next question to move the chat on.");
  };
  const panels = [b9t7ChatPanel(false, tell, onChoice), b9t7ChatPanel(true, tell, onChoice)];
  const frames = panels.map((p) => b9t7Frame(p.root));
  const rows = h("ol", { class: "b9t7-why-list" });
  const empty = h("p", { class: "b9t7-why-empty" }, "Empty until the first question.");
  const why = h("aside", { class: "b9t7-why" }, h("h5", {}, "What Auto picked, and why"),
    h("p", { class: "b9t7-why-note" }, "A list on this page, not part of the plugin. The reason is what Show details will say."), empty, rows);
  const nextBtn = b9t7Btn("", "go");
  const label = () => { nextBtn.textContent = next < B9T7_CHAT.length ? `Next question (${next + 1} of ${B9T7_CHAT.length})` : "Start a new chat"; };
  const reset = (msg) => {
    run += 1; T.stop(); busy = false; next = 0;
    panels.forEach((p) => p.reset());
    rows.replaceChildren(); empty.hidden = false;
    label(); tell(msg || START);
  };
  function step(ms) {
    if (busy) return;
    if (next >= B9T7_CHAT.length) { reset("A new chat: both buttons read “Auto” again, until its first answer."); return; }
    const i = next++;
    busy = true; label();
    const s = B9T7_CHAT[i], m = B9T7_MODES[s.mode];
    empty.hidden = true;
    rows.append(h("li", {}, h("span", { class: "b9t7-why-q" }, s.choice ? `The choice “${s.q}”` : `“${s.q}”`),
      h("span", { class: "b9t7-why-m", style: `--b9t7-m:${m.acc}` }, m.label), h("span", { class: "b9t7-why-r" }, s.why)));
    panels.forEach((p) => p.ask(i, T, ms));
    tell(h("b", {}, `Question ${i + 1}. `), s.choice ? `You press the choice “${s.q}” under the Strategy answer. ` : "",
      "Auto reads it and picks ", b9t7ModeWord(s.mode), ". While the answer comes, both buttons stay as they were.");
    T.at(ms + 20, () => {
      busy = false;
      const same = i > 0 && B9T7_CHAT[i - 1].mode === s.mode;
      tell(h("b", {}, `Answered in ${m.label}. `), "On the left (B) the button still reads “Auto”. On the right (B + C) it now reads “Auto · ", m.label, "”",
        same ? ", as after the last answer, so it did not change." : ".",
        i === B9T7_CHAT.length - 1 ? " That was the last question: press Start a new chat to see it go back to “Auto”." : "");
    });
  }
  nextBtn.addEventListener("click", () => step(1100));
  const show = b9t7Btn("▶ Show me", "go");
  show.addEventListener("click", async () => {
    reset("Playing the chat slowly, one question every few seconds…");
    const my = run;
    Deck.activate(panels[1].root);
    for (let i = 0; i < B9T7_CHAT.length; i += 1) {
      await sleep(i ? 3600 : 700);
      if (my !== run) return;
      step(1800);
    }
  });
  const again = b9t7Btn("Start again");
  again.addEventListener("click", () => reset());
  reset();
  return b9t7Shell({
    tag: "Side by side",
    cols: [
      b9t7Col("b2-B", "B", "Violet, always “Auto”", [frames[0].el]),
      b9t7Col("b2-BC", "B + C", "Violet “Auto” until the first answer, then the last pick, such as “Auto · Strategy”, in that mode's colour", [frames[1].el]),
      { id: "", el: why },
    ],
    caption: "the only place that differs is the Auto button in the question box. On the left it always reads “Auto”. On the right it names the last pick, in that mode's colour, from the moment the answer is in.",
    ctl: [nextBtn, show, again],
    said,
    below: [h("p", { class: "b9t7-plain" }, "Auto reads each question by itself, so the mode can change from one question to the next in the same chat. It never changes in the middle of an answer. A mode you pick by hand turns Auto off until you pick Auto again."),
      h("p", { class: "b9t7-small" }, "“Was this helpful?” and Show details are left out under each answer, so the button is easier to watch. The answers are examples.")],
    look: "With B the button never changes. With B + C it tells you the last pick without opening anything, and changes by itself after an answer.",
    picks: [{ id: "b2-B", label: "B", title: "Violet, always “Auto”" }, { id: "b2-BC", label: "B + C", title: "Violet “Auto”, then the last pick in its own colour" }],
  });
}

/* ---------- call b11: a short follow-up ---------- */
function b9t7FollowPanel(kind, tell) {
  const f = B9T7_FOLLOW[kind], m = B9T7_MODES[f.mode];
  const dockEl = b9t7Dock(B9T7_VIOLET);
  const body = mainTab2({ transcript: [], chatName: B9T7_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t7-follow");
  const sc = body.scroller, T = b9t7Timers();
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  let stage = "answered", busy = false;
  const earlier = () => h("div", { class: "k2-turn" }, qBubble2(B9T7_CHAT[1].q, { stop: false, open: false }), aBubble2(B9T7_CHAT[1].a.slice(0, 2), { stopEach: false }));
  const turn = () => {
    const q = qBubble2(B9T7_FOLLOW_Q, { stop: false });
    const think = h("p", { class: "b9t4-think" }, "Thinking…");
    const ans = aBubble2([think], { stopEach: false });
    return { q, think, ans, el: h("div", { class: "k2-turn" }, q, ans) };
  };
  const land = (t) => {
    t.think.replaceWith(...f.a.map((p) => h("p", {}, p)));
    t.q.append(h("span", { class: "b9t4-tag b9t7-mk" }, "Auto · " + m.label));
    t.ans.classList.add("b9t7-mk");
    pin();
  };
  const api = {
    root,
    stop: () => T.stop(),
    answered() {
      T.stop(); busy = false; stage = "answered";
      dockEl.setTyped(null);
      const t = turn();
      sc.replaceChildren(earlier(), t.el);
      land(t);
      Deck.setRing(root, dockEl.field, { scroll: false });
    },
    typed() {
      T.stop(); busy = false; stage = "typed";
      sc.replaceChildren(earlier());
      dockEl.setTyped(B9T7_FOLLOW_Q);
      pin();
      Deck.setRing(root, dockEl.ask, { scroll: false });
    },
    ask(ms) {
      if (stage !== "typed" || busy) return false;
      busy = true;
      dockEl.setTyped(null);
      const t = turn();
      sc.append(t.el);
      pin();
      Deck.setRing(root, dockEl.field, { scroll: false });
      T.at(ms, () => { land(t); busy = false; stage = "answered"; tell(h("b", {}, kind === "A" ? "A: Speed. " : "B: Strategy. "), kind === "A" ? "No boss word, so the follow-up is read by itself: a short answer in two lines." : "It leans on the last answer, so it stays in Strategy and answers with steps."); });
      return true;
    },
  };
  dockEl.ask.addEventListener("click", () => { if (!api.ask(1600)) tell("This question is already answered. Press Show me to ask it again from the start."); });
  dockEl.chip.addEventListener("click", () => tell("The button's menu is drawn on tab 3."));
  api.answered();
  return api;
}
function b9t7FollowCard() {
  const said = b9t7Said();
  const tell = said.tell;
  const START = "The same chat after question 2's Strategy answer. You typed “And its second phase?” and pressed Ask. Both answers are in.";
  let run = 0;
  const panels = { A: b9t7FollowPanel("A", tell), B: b9t7FollowPanel("B", tell) };
  const under = (kind) => h("p", { class: "b9t7-under" }, "Auto picks ", b9t7ModeWord(B9T7_FOLLOW[kind].mode), ". What Show details would say: ", h("b", {}, `“${B9T7_FOLLOW[kind].why}”`));
  const reset = () => { run += 1; panels.A.answered(); panels.B.answered(); tell(START); };
  const show = b9t7Btn("▶ Show me", "go");
  show.addEventListener("click", async () => {
    run += 1;
    const my = run;
    panels.A.typed(); panels.B.typed();
    Deck.activate(panels.B.root);
    tell("The question is typed in both. Ask goes next…");
    await sleep(1600);
    if (my !== run) return;
    panels.A.ask(1900); panels.B.ask(1900);
    tell("Asked. Auto reads the question…");
  });
  const again = b9t7Btn("Start again");
  again.addEventListener("click", reset);
  tell(START);
  return b9t7Shell({
    tag: "Side by side",
    sug: "It keeps a follow-up in the mode of the answer it leans on, so the second phase gets the same kind of answer as the first.",
    cols: [
      b9t7Col("b11-A", "A", "Each question is read by itself: Speed, a short answer", [b9t7Frame(panels.A.root).el, under("A")]),
      b9t7Col("b11-B", "B", "A short follow-up stays in the last answer's mode: Strategy, with steps", [b9t7Frame(panels.B.root).el, under("B")]),
    ],
    caption: "the newest answer and the small mark by its question. A answers in Speed, in two short lines. B stays in Strategy and answers with steps.",
    ctl: [show, again],
    said,
    below: [h("p", { class: "b9t7-small" }, "A is what the rules do as written today: “And its second phase?” has no boss word, so it reads like a quick question. The answers are examples; what matters is their shape.")],
    look: "the shape of the last answer: two short lines, or steps.",
    picks: [{ id: "b11-A", label: "A", title: "Each question by itself (Speed here)" }, { id: "b11-B", label: "B", title: "A short follow-up stays in the last answer's mode (Strategy here)" }],
  });
}

/* ---------- call b3 again: where you see what Auto picked ---------- */
function b9t7MarkCol(kind) {
  const log = h("p", { class: "b9t4-log b9t7-log", "aria-live": "polite" });
  const frame = b9t7Frame(h("div"));
  const zoom = h("div", { class: "b9t7-zoomwrap" });
  const btn = b9t7Btn("Show details", "b9t7-mini");
  let root = null;
  const sync = () => { const l = root && $(".b9t4-dline", root); btn.textContent = l && l.getAttribute("aria-expanded") === "true" ? "Hide details" : "Show details"; };
  const put = () => {
    root = b9t4AnsweredPanel({ auto: true, tag: kind === "B" }, log);
    const d = $(".k2-dock", root);
    d.style.setProperty("--b9t4-acc", B9T7_VIOLET.acc);
    d.style.setProperty("--b9t4-fill", B9T7_VIOLET.fill);
    const q = $(".k2-q", root);
    if (kind === "B") { const t = $(".b9t4-tag", q); if (t) t.classList.add("b9t7-mk"); }
    else q.append(h("span", { class: "b9t4-tag b9t7-ghost b9t7-mk", "aria-hidden": "true" }, "Auto · Strategy"));
    root.addEventListener("click", sync);
    root.addEventListener("deckkey", () => setTimeout(sync, 0));
    frame.put(root);
    zoom.replaceChildren(h("span", { class: "b9t7-zoomlabel" }, "close-up"),
      h("div", { class: "b9t7-zoombox" }, h("div", { class: "b9t7-zoomx" }, q.cloneNode(true))));
    log.replaceChildren(kind === "B" ? "The question's row ends with “Auto · Strategy”. Show details is closed." : "Nothing on the question or the answer names the mode. Show details is closed.");
    sync();
  };
  btn.addEventListener("click", () => { const l = $(".b9t4-dline", root); if (l) l.click(); sync(); });
  put();
  return {
    put,
    root: () => root,
    open(v) { const l = $(".b9t4-dline", root); if (l && (l.getAttribute("aria-expanded") === "true") !== v) l.click(); sync(); },
    el: [frame.el, zoom, btn, log],
  };
}
function b9t7MarkCard() {
  const said = b9t7Said();
  const cols = { A: b9t7MarkCol("A"), B: b9t7MarkCol("B") };
  let run = 0;
  const START = "The same answered question in both, with Show details closed.";
  const show = b9t7Btn("▶ Show me", "go");
  show.addEventListener("click", async () => {
    run += 1;
    const my = run;
    cols.A.put(); cols.B.put();
    said.tell("Look at the end of each question's row first…");
    await sleep(2200);
    if (my !== run) return;
    cols.A.open(true); cols.B.open(true);
    said.tell("Show details is open in both. Both have the same first chip, “Auto · Strategy”, and its box says why.");
    await sleep(4200);
    if (my !== run) return;
    cols.A.open(false); cols.B.open(false);
    said.tell("Closed again. Only B still tells you the mode.");
  });
  const again = b9t7Btn("Start again");
  again.addEventListener("click", () => { run += 1; cols.A.put(); cols.B.put(); said.tell(START); });
  said.tell(START);
  return b9t7Shell({
    tag: "Side by side",
    sug: "If you pick the button that names the last pick (b2, B + C), this mark is what still tells you the mode of older answers.",
    cols: [
      b9t7Col("b3-A", "A", "Only in Show details", cols.A.el),
      b9t7Col("b3-B", "B", "A small mark by the question, and the same chip in Show details", cols.B.el),
    ],
    caption: "the end of the question's row. B carries the small mark “Auto · Strategy”; A has nothing there. Inside Show details both are the same.",
    ctl: [show, again],
    said,
    look: "the outlined corner of each question, and its close-up. Then open Show details under each: the same chip in both.",
    picks: [{ id: "b3-A", label: "A", title: "Only in Show details" }, { id: "b3-B", label: "B", title: "A mark by the question, and the chip in Show details" }],
  });
}

/* ---------- call b5 again: the low-memory warning with the memory bar ---------- */
/* the small bar above the warning's words: the game, Steam and the Deck (or one "Everything else" part), free; the
   2 GB bonsAI keeps for the game marked at the end of free; under it, the two marks, each drawn from where free
   memory starts */
function b9t7Bar(fold) {
  const B = B9T7_BAR, pc = (gb, of = B.total) => ((gb / of) * 100).toFixed(3) + "%";
  const start = B.total - B.free;                     // where free memory starts: 7.9 of 14.5
  const used = fold ? [["deck", B.game + B.deck]] : [["game", B.game], ["deck", B.deck]];
  const rail = h("div", { class: "b9t7-rail", "aria-hidden": "true" },
    ...used.map(([k, gb]) => h("span", { class: `b9t5-p b9t5-${k}`, style: `width:${pc(gb)}` })),
    h("span", { class: "b9t5-p b9t5-free", style: `width:${pc(B.free)}` }),
    h("span", { class: "b9t7-keep", style: `left:${pc(B.total - B.keep)};width:${pc(B.keep)}` }));
  const fitsTo = (B.free - B.keep) / B.free;          // the part of free memory the AI may use: 4.6 of 6.6
  const mark = (cls, label, gb, verdict) => {
    const cell = h("span", { class: "b9t7-mcell" },
      h("span", { class: "b9t7-mbar", style: `width:${pc(gb, B.free)}` }),
      gb / B.free > fitsTo ? h("span", { class: "b9t7-over", style: `left:${(fitsTo * 100).toFixed(3)}%;width:${pc(gb - (B.free - B.keep), B.free)}` }) : null,
      h("span", { class: "b9t7-kline", style: `left:${(fitsTo * 100).toFixed(3)}%` }));
    return h("div", { class: "b9t7-mrow " + cls, style: `grid-template-columns:${pc(start)} minmax(0,1fr)` },
      h("span", { class: "b9t7-mlab" }, label + " ", h("b", {}, verdict)), cell);
  };
  const k = (cls, name, gb) => h("span", { class: `b9t5-ci ${cls}` }, h("i"), name + " ", h("b", {}, gb));
  return h("div", { class: "b9t7-wbar" }, rail,
    mark("need", "the AI needs 5.9 GB", B.need, "too much"),
    mark("small", "Auto's small model needs 2.0 GB", B.small, "fits"),
    h("div", { class: "b9t7-wkey" },
      ...(fold ? [k("b9t5-deck", "Everything else", "7.9")] : [k("b9t5-game", B9T7_GAME, "4.4"), k("b9t5-deck", "Steam and the Deck", "3.5")]),
      k("b9t5-free", "free", "6.6 GB"), h("span", { class: "b9t5-ci b9t7-keepk" }, h("i"), "2 GB kept for the game")));
}
/* the Main tab with the warning; kind "today" | "X1" | "X2"; st.one: one button (state i); st.fold: game folded (state ii) */
function b9t7WarnPanel(kind, st, log) {
  const say = (...t) => log.replaceChildren(...t);
  const autoOn = kind !== "today" && st.one;
  const dockEl = b9t7Dock(autoOn ? B9T7_VIOLET : B9T7_MODES.strategy);
  const body = mainTab2({ transcript: [], chatName: B9T7_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t4", "b9t7-warnp");
  const sc = body.scroller, T = b9t7Timers();
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  const words = h("p", { class: "b9t7-mk b9t7-words" }, kind === "today" ? B9T4_WARN : kind === "X1" ? B9T4_WARN_SHORT : B9T7_X2);
  const bar = kind === "today" ? null : b9t7Bar(st.fold);
  const warn = aBubble2(bar ? [bar, words] : [words], { stopEach: false });
  const two = kind !== "today" && !st.one;
  const mk = (t) => h("button", { class: "b9t4-any", type: "button", "data-stop": "", "data-row": two ? "b9t7-foot" : null }, t);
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
      say(h("b", {}, "The question went again, with the usual model. "), "What comes next depends on the game: an answer, minutes of waiting, or a frozen Deck.");
    });
  });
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
      ans.insertBefore(h("div", { class: "b9t4-foot" }, h("span", { class: "b9t4-footline" }, B9T4_SMALL_LINE)), ans.querySelector(".k2-bspeak"));
      pin();
      say(h("b", {}, "Answered by the small model. "), "No warning. One line at the foot of the answer says why. Auto stays on for the next question.");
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
  root.b9t7 = { warn, foot, sw, any, stop: () => T.stop() };
  return root;
}
function b9t7WarnCard() {
  const said = b9t7Said();
  const st = { one: false, fold: false };
  const KINDS = [
    { kind: "today", id: "b5-today", label: "Today", title: "Today's warning in full, one button" },
    { kind: "X1", id: "b5-X1", label: "X1", title: "The bar, the shorter words you liked, two buttons side by side" },
    { kind: "X2", id: "b5-X2", label: "X2", title: "The bar, the words cut to what the bar does not say, two buttons side by side" },
  ];
  const panels = KINDS.map((K) => {
    const log = h("p", { class: "b9t4-log b9t7-log", "aria-live": "polite" });
    const frame = b9t7Frame(h("div"));
    const meas = h("p", { class: "b9t7-meas" }, "Measuring…");
    const text = K.kind === "today" ? B9T4_WARN : K.kind === "X1" ? B9T4_WARN_SHORT : B9T7_X2;
    const count = h("p", { class: "b9t7-count" }, `${b9t4Words(text)} words`);
    const P = { ...K, log, frame, meas, root: null, px: 0 };
    P.put = () => {
      if (P.root) P.root.b9t7.stop();
      P.root = b9t7WarnPanel(K.kind, st, log);
      frame.put(P.root);
      log.replaceChildren("Memory is short. The ring is on the question box: press Up once, then A, or tap a button.");
    };
    P.put();
    P.col = b9t7Col(K.id, K.label, K.title, [frame.el, count, meas, log]);
    return P;
  });
  const summary = h("p", { class: "b9t7-meas b9t7-sum" }, "Measuring the three warnings…");
  /* measured by the page once the panels are on screen: each warning bubble's height, and whether the two buttons
     share one line (jsdom and a hidden tab measure 0: the lines then keep saying "Measuring…") */
  const measure = () => {
    for (const P of panels) {
      const r = P.root && P.root.b9t7;
      if (!r || !r.foot.isConnected || !r.warn.offsetHeight) continue;
      P.px = r.warn.offsetHeight;
      let fit = "";
      if (r.sw) {
        const same = Math.abs(r.sw.offsetTop - r.any.offsetTop) < 2;
        const spare = r.foot.clientWidth - r.sw.offsetWidth - r.any.offsetWidth - 8;
        fit = same ? ` The two buttons fit side by side, with ${spare} points to spare.` : " The two buttons do not fit side by side: the second drops under the first.";
      }
      P.meas.replaceChildren("This warning: ", h("b", {}, `${P.px} points`), " tall.", fit);
    }
    const got = panels.filter((P) => P.px > 0);
    if (got.length) summary.replaceChildren("The warning bubble's height, measured by this page: ",
      ...got.flatMap((P, i) => [i ? " · " : "", `${P.label} `, h("b", {}, `${P.px} points`)]), ".");
  };
  const later = () => setTimeout(measure, 80);
  const rebuild = (which) => { for (const P of panels) if (which === "all" || P.kind !== "today") P.put(); later(); };
  const states = [
    ["drawn", "As drawn"],
    ["one", "(i) Auto is already on, but the small model is not downloaded, or the question has a picture"],
    ["fold", "(ii) “Read game & screenshot context” is off"],
  ];
  const stLine = h("p", { class: "b9t7-small" });
  const stBtns = states.map(([id, t]) => {
    const b = h("button", { type: "button", "aria-pressed": String(id === "drawn") }, t);
    b.addEventListener("click", () => {
      st.one = id === "one"; st.fold = id === "fold";
      for (const x of stBtns) x.setAttribute("aria-pressed", String(x === b));
      stLine.textContent = id === "one" ? "X1 and X2 now show the bar and one button, “Ask anyway”. The X1 words still say Auto can answer with a smaller model; the words for this case are not decided. Today's card does not change."
        : id === "fold" ? "The bar folds the game and Steam and the Deck into one part, “Everything else 7.9 GB”, so no game is named. Today's card has no bar and does not change."
        : "";
      rebuild("x");
    });
    return b;
  });
  const strip = h("div", { class: "b9t7-states", role: "group", "aria-label": "Other states, no pick" }, h("span", {}, "Other states (no pick; they change X1 and X2):"), ...stBtns);
  let run = 0;
  const show = b9t7Btn("▶ Show me", "go");
  show.addEventListener("click", async () => {
    run += 1;
    const my = run;
    rebuild("all");
    Deck.activate(panels[1].root);
    said.tell("All three play together. First Up, from the question box to the first button…");
    await sleep(1400);
    if (my !== run) return;
    for (const P of panels) Deck.press(P.root, "Up");
    said.tell(st.one ? "Up lands on “Ask anyway”, the only button." : "Up lands on “Switch to Auto” in X1 and X2, and on “Ask anyway” in Today.");
    await sleep(1600);
    if (my !== run) return;
    for (const P of panels) Deck.press(P.root, "A");
    said.tell(st.one ? "A asks anyway, with the usual model." : "A: in X1 and X2 the button turns to “Auto” and the small model answers; in Today the question goes again with the usual model.");
  });
  const again = b9t7Btn("Start again");
  again.addEventListener("click", () => { run += 1; rebuild("all"); said.tell("Back to the warning, in all three."); });
  said.tell("Auto is off and memory is short, so the question got the warning. Tap a button in a panel, or press Show me.");
  const out = b9t7Shell({
    tag: "Three side by side",
    sug: "X1. “Asking anyway may freeze the Deck.” stays in every option: it is the safety line.",
    cols: panels.map((P) => P.col),
    caption: "Today has no bar and one button. X1 and X2 both add the bar and “Switch to Auto”; they differ only in the words: X2 drops what the bar already shows.",
    ctl: [show, again],
    said,
    below: [strip, stLine, summary,
      h("p", { class: "b9t7-small" }, "The bar: Deep Rock Galactic: Survivor 4.4 GB, Steam and the Deck 3.5 GB, free 6.6 GB, of 14.5 GB. The AI needs 5.9 GB, and bonsAI keeps 2 GB free for the game, so it does not fit; Auto's small model needs 2.0 GB, so it does. The sizes are examples."),
      h("p", { class: "b9t7-small" }, "Heights and the side-by-side check are measured by this page in the font it has loaded. On the live page that is Steam's own font; opened from a file it is a stand-in, so trust the live page's numbers.")],
    look: "the three heights, and whether X2's shorter words are enough with the bar above them.",
    picks: KINDS.map((K) => ({ id: K.id, label: K.label, title: K.title })),
  });
  if (typeof b9t5WhenSeen === "function") b9t5WhenSeen(panels[0].frame.el, measure);
  return out;
}

/* ---------- call d2 again: the notice's switch, on the day the update arrives ---------- */
/* the whole Deck screen (tab 6's), with Steam's notice and bonsAI's each in a fixed place, so the only place that
   differs between the two columns is bonsAI's */
function b9t7Screen(label) {
  const fl = h("div", { class: "b9t6-flash" });
  const steamSlot = h("div", { class: "b9t7-slot b9t7-steam" });
  const ourSlot = h("div", { class: "b9t7-slot b9t7-ours b9t7-abs b9t7-mk" });
  const clock = h("span", { class: "b9t6-clock" });
  const el = h("div", { class: "b9t6-screen", role: "img", "aria-label": label }, h("img", { src: b9t6Scene(0), alt: "" }), fl, steamSlot, ourSlot, clock);
  const show = (slot, make, now) => { const n = make(); slot.replaceChildren(n); if (now) n.classList.add("in"); else setTimeout(() => n.classList.add("in"), 30); };
  const hide = (slot) => { const n = slot.firstChild; if (n) n.classList.remove("in"); };
  return {
    el,
    flash() { fl.classList.remove("go"); void fl.offsetWidth; fl.classList.add("go"); },
    steam(on, now) { if (on) show(steamSlot, b9t6SteamNote, now); else hide(steamSlot); },
    ours(on, now) { if (on) show(ourSlot, () => b9t6OurNote(B9T7_NOTICE), now); else hide(ourSlot); },
    clock(t) { clock.textContent = t || ""; },
    reset() { steamSlot.replaceChildren(); ourSlot.replaceChildren(); clock.textContent = ""; fl.classList.remove("go"); },
  };
}
function b9t7UpdateCol(startOn, tell) {
  const scr = b9t7Screen(startOn ? "The whole Deck screen with a game: Steam's notice, then bonsAI's" : "The whole Deck screen with a game: Steam's notice only");
  let on = startOn;
  const pill = h("span", { class: "b9t6-tsw" });
  const swBtn = h("button", { type: "button", class: "b9t6-tog b9t7-swrow", "aria-label": B9T6_SW },
    h("span", { class: "b9t6-tlab" }, h("span", {}, B9T6_SW), h("span", { class: "b9t7-mk b9t7-pillwrap" }, pill)));
  const swLine = h("p", { class: "b9t7-swline" });
  const paint = () => {
    pill.classList.toggle("on", on);
    swBtn.setAttribute("aria-pressed", String(on));
    swLine.textContent = on ? "To stop it: Settings, then switch it off." : "To get the notice: Settings, then switch it on.";
  };
  const still = () => { scr.reset(); scr.steam(true, true); if (on) scr.ours(true, true); };
  swBtn.addEventListener("click", () => {
    on = !on; paint(); still();
    tell(h("b", {}, on ? "Switched on here. " : "Switched off here. "), on ? "From the next screenshot, bonsAI's notice follows Steam's." : "From the next screenshot, only Steam's notice shows.");
  });
  const box = h("div", { class: "b9t7-swbox" }, h("span", { class: "b9t7-swcap" }, "The switch as it sits after the update"), swBtn, swLine);
  const api = {
    scr,
    on: () => on,
    reset() { on = startOn; paint(); still(); },
    el: [b9t6ScreenWrap(scr), box],
  };
  api.reset();
  return api;
}
function b9t7UpdateCard() {
  const said = b9t7Said();
  const tell = said.tell;
  const cols = { off: b9t7UpdateCol(false, tell), on: b9t7UpdateCol(true, tell) };
  const T = b9t6Timers();
  const START = "Both screens show the moment just after the screenshot. Press Show me to watch it arrive, in slow motion.";
  const play = (k) => {
    T.stop();
    const both = [cols.off, cols.on];
    for (const c of both) { c.scr.reset(); c.scr.flash(); }
    b9t6RunClock(T, cols.off.scr, k);
    b9t6RunClock(T, cols.on.scr, k);
    tell("You press Steam + R1 in the game. Both screens flash: Steam saved the picture.");
    T.at(700 * k, () => { for (const c of both) c.scr.steam(true); tell("Steam's own notice, “Screenshot taken”, arrives on both…"); });
    T.at(1700 * k, () => {
      for (const c of both) if (c.on()) c.scr.ours(true);
      tell(cols.on.on() && !cols.off.on() ? "…and on the right only, bonsAI's notice arrives under it. On the left, nothing more." : "…and bonsAI's notice follows wherever the switch is on.");
    });
    T.at(4700 * k, () => { for (const c of both) c.scr.steam(false); });
    T.at(6700 * k, () => { for (const c of both) c.scr.ours(false); });
    T.at(7200 * k, () => {
      T.stop();
      for (const c of both) { c.scr.clock(""); c.scr.reset(); c.scr.steam(true, true); if (c.on()) c.scr.ours(true, true); }
      tell("Both notices go by themselves. Shown again: the moment after the screenshot. Press Show me to watch again.");
    });
  };
  let real = false;
  const show = b9t7Btn("▶ Show me", "go");
  show.addEventListener("click", () => play(real ? 1 : B9T6_SLOW));
  const speed = b9t6Toggle("Real speed (off: slow motion)", (v) => { real = v; });
  const again = b9t7Btn("Start again");
  again.addEventListener("click", () => { T.stop(); cols.off.reset(); cols.on.reset(); tell(START); });
  tell(START);
  return [
    h("p", { class: "b9t7-story" }, "The update has just arrived. You have not opened Settings. You take a screenshot."),
    ...b9t7Shell({
      tag: "Side by side",
      sug: "Off. Nobody gets a second notice on every screenshot without asking for it.",
      cols: [
        b9t7Col("d2-off", "Off", "It starts off: Steam's “Screenshot taken” shows, and nothing else", cols.off.el, true),
        b9t7Col("d2-on", "On", "It starts on: Steam's notice, then bonsAI's “Ask about this screenshot”, after every screenshot from the first day, for everyone who already has “Read game & screenshot context” on", cols.on.el, true),
      ],
      caption: "the corner where bonsAI's notice arrives, and the switch under the screen. The switch is the same either way and you can flip it at any time. The pick is only how it starts.",
      ctl: [show, again, speed],
      said,
      below: [h("p", { class: "b9t7-small" }, "Each screen is the Deck's real size, 853 by 533 points. It opens at its right-hand side, where the notices arrive; scroll sideways to see the rest. Steam's notice is drawn in the same place in both, so only bonsAI's place differs; on the Deck, Steam's notice may sit lower when it is alone. Tap a switch to flip it and press Show me again.")],
      look: "the empty outlined corner on the left, and bonsAI's notice in it on the right.",
      picks: [{ id: "d2-off", label: "Off", title: "It starts off" }, { id: "d2-on", label: "On", title: "It starts on" }],
    }),
  ];
}

function b9t7Top() {
  return h("div", { class: "b9t7-top" },
    h("p", { class: "b9t7-open" }, "You left notes on four cards. Here they are again, drawn so the difference shows."),
    h("p", { class: "b9t7-topnote" }, "Each card holds its choices side by side (one above the other on a phone). ", h("b", {}, "Show the difference"),
      " is on at the start: a pink dashed line pulses slowly around the one place that differs, in every panel. Tap it to turn it off. Under the panels, one line says the difference in words, then a Like and Not this row for each option."));
}

TABS.push({
  id: "p110-t7", n: 7, name: "Second look", stars: 2, wide: true,
  title: "Second look: four cards redrawn from your notes",
  controls: b9t7Top,
  today: [
    "You pick the mode yourself, and nothing on an answer says which mode it used.",
    "Beside a heavy game you get a long low-memory warning with one button, “Ask anyway”.",
    "After a Steam screenshot only Steam's own notice shows.",
  ],
  deciding: [
    "b2 again: the Auto button, played over one chat, so you can see when it changes.",
    "b11, new: does a short follow-up stay in the last answer's mode?",
    "b3 again: where you see what Auto picked, with the place outlined.",
    "b5 again: the warning with the memory bar, and two ways to cut its words.",
    "d2 again: what you see on the day the update arrives, with the switch off or on at the start.",
  ],
  howto: "Every panel is the plugin at true size and can be tapped. <b>Show me</b> plays a card slowly by itself; <b>Start again</b> puts it back. On the first card, <b>Next question</b> moves both chats on by one question. To press the plugin's buttons yourself, tap a panel and use the pad at the bottom of the page.",
  options: [
    { id: "b2-B", label: "B", group: "b9t7-b2", groupTitle: "Call b2 again: the Auto button over one chat",
      title: "B and B + C over the same chat",
      desc: "One chat with Auto on, six questions. The two panels differ only in the button in the question box. Your question was: when does Auto change modes, and can it change in the middle of a chat?",
      build: b9t7ChatCard },
    { id: "b2-BC", label: "B + C", group: "b9t7-b2", title: "Violet “Auto”, then the last pick in its own colour", desc: "", build: b9t7Drop },

    { id: "b11-A", label: "A", group: "b9t7-b11", groupTitle: "Call b11 (new): a short follow-up",
      title: "“And its second phase?”: a quick question, or more of the same?",
      desc: "The same chat after question 2's Strategy answer. The follow-up has no boss word of its own.",
      build: b9t7FollowCard },
    { id: "b11-B", label: "B", group: "b9t7-b11", title: "A short follow-up stays in the last answer's mode", desc: "", build: b9t7Drop },

    { id: "b3-A", label: "A", group: "b9t7-b3", groupTitle: "Call b3 again: where you see what Auto picked",
      title: "The same answer, Show details closed in both",
      desc: "You wrote that you could not see the difference between A and B. It is the end of the question's row.",
      build: b9t7MarkCard },
    { id: "b3-B", label: "B", group: "b9t7-b3", title: "A small mark by the question, and the chip in Show details", desc: "", build: b9t7Drop },

    { id: "b5-today", label: "Today", today: true, group: "b9t7-b5", groupTitle: "Call b5 again, with the memory bar: the low-memory warning as asked",
      title: "Today, and the warning with the bar, two ways",
      desc: "Auto is off and memory is short. You asked for the shorter words of option C on tab 4, the two buttons side by side, and the memory bar inside the warning.",
      build: b9t7WarnCard },
    { id: "b5-X1", label: "X1", group: "b9t7-b5", title: "The bar, the shorter words you liked, two buttons side by side", desc: "", build: b9t7Drop },
    { id: "b5-X2", label: "X2", group: "b9t7-b5", title: "The bar, the words cut further, two buttons side by side", desc: "", build: b9t7Drop },

    { id: "d2-off", label: "Off", group: "b9t7-d2", groupTitle: "Call d2 again: the notice's switch, on the day the update arrives",
      title: "Off or on at the start, as a story",
      desc: "The cards on tab 6 drew the same switch twice and differed only in where it started. Here is what that start means the first time you take a screenshot after the update.",
      build: b9t7UpdateCard },
    { id: "d2-on", label: "On", group: "b9t7-d2", title: "It starts on", desc: "", build: b9t7Drop },
  ],
});
