/* ============================================================
   Board 9, tab 2 (plan 110): searching the web, while it answers. Five calls, one row of cards each.
   Real words and pieces, copied from the code at tip cb88ba1ea:
     - the waiting line: "Thinking…" is THINKING_BLURB_PLACEHOLDER (thinkingSummaryText.ts), the first line of every
       question; "Searching knowledge base…" and its woven form 'Searching knowledge base for "<question>" in <game>.'
       are bonsai_stream_tags.py (format_thinking_phase, _phase_pool); "Stopped." is MainTabChatTranscript.tsx;
     - Stop takes the microphone's place in the question box's strip while an answer runs (MainTabUnifiedAskBar.tsx,
       AskStopIcon);
     - the question's bubble and its small tag: buildTurnHeaderElement.tsx (plan 105's game or day tag);
     - "Show details ↓" and "Hide details ↑": DetailsSlot.tsx; "Helpful" and "Not really": buildReplyActionsElement.tsx;
     - the chips' short names: chip_short_labels.py ("Balanced", "Spoilers: low", "gemma4:e2b") and
       buildDetailsPanelElement.tsx ("Session · N"); the open Reply style box: transparency_service.py ("Reply
       verbosity", "Active style: …", full label "Reply style: …").
   New words are the brief's (docs/planning/assets/110-mockup-briefs.md, tab 2). The answers, the page names and
   their addresses are made up for the drawing; 2321470 is the game's number on Steam.
   Every name here starts with b9t2 / B9T2.
   ============================================================ */
const B9T2_GAME = "Deep Rock Galactic: Survivor";
const B9T2_Q = "What changed in the latest patch?";
const B9T2_PLACEHOLDER = "Describe the level, boss, or puzzle you're stuck on.";
const B9T2_THINK = "Thinking…";
const B9T2_KB_WOVEN = `Searching knowledge base for "What changed in the latest patch?" in Deep Rock Galactic: Survivor.`;
// new words (the brief)
const B9T2_WEB_A = "Searching the web…";
const B9T2_WEB_B = "Searching the web: deep rock galactic survivor patch…";
const B9T2_SLOW = "The web did not answer in time. Answering from this Deck.";
const B9T2_MARK = "From the web · today 3:42 pm";
const B9T2_SEARCHED = "Searched for: deep rock galactic survivor latest patch";
const B9T2_NONE = "Web: no answer in time, so this came from this Deck only.";
const B9T2_COST = "A search uses one of your searches with your search service each time.";
// made up for the drawing
const B9T2_ANSWER = [
  "Patch 1.2 started the Steam Awards season: a new set of weekly challenges and a cosmetics track to earn.",
  "It also rebalanced a few weapons and fixed a crash on the loading screen. Steam's news post has the full list.",
];
const B9T2_LOCAL = [
  "I have no notes on the newest patch, so I can't say what it changed.",
  "Steam's news page for the game lists every patch, newest first.",
];
const B9T2_PAGES = [
  { t: "1.2 - Patch & Steam Awards season", site: "store.steampowered.com", url: "https://store.steampowered.com/news/app/2321470/view/529853893829461372" },
  { t: "Patch Notes | Deep Rock Galactic: Survivor Wiki", site: "deep-rock-galactic-survivor.fandom.com", url: "https://deep-rock-galactic-survivor.fandom.com/wiki/Patch_Notes" },
  { t: "Patch 1.2 is out – what changed for the Driller?", site: "steamcommunity.com", url: "https://steamcommunity.com/app/2321470/discussions/0/4296366201872937521/" },
];
const B9T2_STOP_SVG = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.25" fill="rgba(236,240,245,0.96)" stroke="rgba(15,22,32,0.14)" stroke-width="0.85"/><rect x="8.35" y="8.35" width="7.3" height="7.3" rx="1.15" fill="#1a2633"/></svg>';

const b9t2Note = (...t) => h("p", { class: "b9t2-note" }, ...t);
const b9t2Look = (t) => h("p", { class: "b9t2-look" }, h("b", {}, "What to look for: "), t);
const b9t2Sug = (why) => h("p", { class: "b9t2-sug" }, h("b", {}, "suggested"), why);
const b9t2Words = (s) => s.split(/\s+/).filter((x) => x && x !== "·" && x !== "–").length;

/* ---------- the pieces of a turn ---------- */
function b9t2Answer(paras, { mark = false } = {}) {
  const ab = aBubble2(paras, { stopEach: true });
  if (mark) ab.insertBefore(h("p", { class: "b9t2-mark b9t2-new" }, B9T2_MARK), ab.querySelector(".k2-bspeak"));
  return ab;
}
function b9t2Reply() {
  return h("div", { class: "b9t2-reply" }, h("span", { class: "b9t2-rl" }, "Was this helpful?"), h("div", { class: "b9t2-thumbs" },
    h("span", { class: "b9t2-pill" }, h("span", { class: "b9t2-ico", html: ICONS.up }), "Helpful"),
    h("span", { class: "b9t2-pill" }, h("span", { class: "b9t2-ico", html: ICONS.down }), "Not really")));
}
function b9t2DetailsLine(open) {
  return h("button", { type: "button", class: "b9t2-details", "data-stop": "" }, h("i"), h("span", {}, open ? "Hide details ↑" : "Show details ↓"), h("i"));
}
function b9t2Chip(t, { on = false, isNew = false, session = false, start = false } = {}) {
  return h("span", { class: "b9t2-chip" + (on ? " on" : "") + (isNew ? " new" : "") + (session ? " session" : ""), "data-stop": "", "data-row": "b9t2chips", "data-start": start ? "" : null }, t);
}
/* Show details open on the new Web chip (a7). B adds each page's full address under its title. */
function b9t2OpenWeb(v) {
  return h("div", { class: "b9t2-open" },
    h("div", { class: "b9t2-chips" }, b9t2Chip("Web · 3 pages", { on: true, isNew: true, start: true }), b9t2Chip("Balanced"), b9t2Chip("Spoilers: low"), b9t2Chip("gemma4:e2b"), b9t2Chip("Session · 1", { session: true })),
    h("div", { class: "b9t2-body b9t2-new" }, h("div", { class: "b9t2-bt" }, B9T2_SEARCHED),
      ...B9T2_PAGES.map((pg) => h("div", { class: "b9t2-page" },
        h("div", { class: "b9t2-pt" }, pg.t),
        v === "B" ? h("div", { class: "b9t2-url" }, pg.url) : null,
        h("div", { class: "b9t2-ps" }, `${pg.site} · read today 3:42 pm`)))));
}
/* Show details open on today's first chip, with or without the quiet line (a8). */
function b9t2OpenNone(v) {
  return h("div", { class: "b9t2-open" },
    h("div", { class: "b9t2-chips" }, b9t2Chip("Balanced", { on: true, start: true }), b9t2Chip("Spoilers: low"), b9t2Chip("gemma4:e2b"), b9t2Chip("Session · 1", { session: true })),
    v === "B" ? h("p", { class: "b9t2-quiet b9t2-new" }, B9T2_NONE) : null,
    h("div", { class: "b9t2-body" },
      h("div", { class: "b9t2-bt" }, "Reply verbosity", h("span", { class: "b9t2-bfull" }, "Reply style: balanced")),
      h("ul", {}, h("li", {}, "Active style: balanced"))));
}
function b9t2Turn({ tag = false, mark = false, open = null, answer = B9T2_ANSWER } = {}) {
  const q = qBubble2(B9T2_Q, { stop: false });
  if (tag) q.append(h("span", { class: "b9t2-tag b9t2-new" }, "Web"));
  const turn = h("div", { class: "k2-turn" }, q, b9t2Answer(answer, { mark }), b9t2Reply(), b9t2DetailsLine(!!open));
  if (open) turn.append(open);
  return turn;
}

/* ---------- the Main tab, and a played question ---------- */
function b9t2Panel() {
  const dockEl = dock2({ game: B9T2_GAME, placeholder: B9T2_PLACEHOLDER });
  dockEl.field.setAttribute("data-start", "");
  const body = mainTab2({ transcript: [], chatName: B9T2_GAME, chatNo: 1, chatCount: 3, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t2");
  const micHtml = dockEl.mic.innerHTML;
  const p = { root, body, dockEl, timers: [], asking: false, status: null, turn: null, onStop: null };
  p.clear = () => { while (p.timers.length) clearTimeout(p.timers.pop()); };
  p.at = (ms, fn) => { p.timers.push(setTimeout(fn, ms)); };
  p.bottom = () => requestAnimationFrame(() => { body.scroller.scrollTop = body.scroller.scrollHeight; });
  p.setAsking = (on) => {
    p.asking = on;
    dockEl.mic.innerHTML = on ? B9T2_STOP_SVG : micHtml;
    dockEl.mic.classList.toggle("b9t2-stop", on);
    dockEl.mic.setAttribute("aria-label", on ? "Stop" : "Speak");
  };
  p.reset = () => {
    p.clear(); p.setAsking(false);
    body.scroller.replaceChildren();
    dockEl.field.textContent = B9T2_PLACEHOLDER; dockEl.field.classList.remove("typed");
    for (const el of $$(".b9t2-press", root)) el.classList.remove("b9t2-press");
  };
  /* Stop ends it at once: no answer, the line reads "Stopped." */
  p.stopNow = () => {
    if (!p.asking) return;
    p.clear();
    dockEl.mic.classList.remove("b9t2-press");
    const line = h("div", { class: "b9t2-status stopped", role: "status" }, "Stopped.");
    if (p.status && p.status.isConnected) p.status.replaceWith(line); else if (p.turn) p.turn.append(line);
    p.setAsking(false);
    p.bottom();
    if (p.onStop) p.onStop();
  };
  dockEl.mic.addEventListener("click", () => p.stopNow());
  return p;
}
/* lines: [text, ms, words for the log under the panel?] shown one after another, then the answer. */
function b9t2Play(p, { q = B9T2_Q, lines, answer = B9T2_ANSWER, slow = false, stopAfter = null, say, sayEnd }) {
  p.reset();
  const f = p.dockEl.field;
  f.textContent = q; f.classList.add("typed");
  Deck.setRing(p.root, p.dockEl.ask, { scroll: false });
  p.dockEl.ask.classList.add("b9t2-press");
  say(h("b", {}, "Asked: "), q);
  p.at(500, () => {
    p.dockEl.ask.classList.remove("b9t2-press");
    f.textContent = B9T2_PLACEHOLDER; f.classList.remove("typed");
    Deck.setRing(p.root, f, { scroll: false });
    p.turn = h("div", { class: "k2-turn" }, qBubble2(q, { stop: false }));
    p.body.scroller.append(p.turn);
    p.setAsking(true);
    p.status = h("div", { class: "b9t2-status" + (slow ? " slow" : ""), role: "status" }, h("span", { class: "b9t2-spin" }), h("span", {}, ""));
    let t = 0;
    for (const [text, ms, words] of lines) {
      p.at(t, () => {
        p.status.lastChild.textContent = text;
        if (!p.status.isConnected) p.turn.append(p.status);
        p.bottom();
        if (words) say(...[].concat(words));
      });
      t += ms;
    }
    if (stopAfter != null) {
      p.at(stopAfter, () => { Deck.setRing(p.root, p.dockEl.mic, { scroll: false }); p.dockEl.mic.classList.add("b9t2-press"); });
      p.at(stopAfter + 300, () => p.stopNow());
    }
    p.at(t, () => {
      p.status.remove();
      p.turn.append(b9t2Answer(answer), b9t2Reply(), b9t2DetailsLine(false));
      p.setAsking(false);
      p.bottom();
      if (sayEnd) sayEnd();
    });
  });
}
function b9t2Holder(p) { return h("div", { class: "deck-swap" }, p.root); }
function b9t2Log() { return h("p", { class: "b9t2-log", "aria-live": "polite" }); }
function b9t2Btn(t, fn, cls) { const b = h("button", { type: "button", class: cls || null }, t); b.addEventListener("click", fn); return b; }

/* ---------- (a5) the line while it searches ---------- */
function b9t2A5Card(v) {
  return () => {
    const web = v === "A" ? B9T2_WEB_A : B9T2_WEB_B;
    const p = b9t2Panel();
    const log = b9t2Log();
    const say = (...t) => log.replaceChildren(...t);
    p.onStop = () => say(h("b", {}, "Stopped at once. "), "No answer comes and nothing more is searched. The line reads “Stopped.”");
    const play = (stopAfter) => b9t2Play(p, {
      lines: [[B9T2_THINK, 700], [web, 4000, [h("b", {}, "Searching: "), "the line shows for about two seconds on the Deck; here it is slowed to four. Stop, the round white button in the question box's strip, works the whole time."]]],
      slow: true, stopAfter, say,
      sayEnd: () => say(h("b", {}, "The answer arrived. "), "The search line went away when the first words came."),
    });
    const start = () => { p.reset(); say("Press Show me. Or Show me Stop: it presses Stop while the line shows."); };
    start();
    return [
      v === "A" ? b9t2Sug("Short, and in the same place and style as today's knowledge-base line.") : null,
      b9t2Holder(p), log,
      h("div", { class: "b9t2-ctl" }, b9t2Btn("Show me", () => play(null), "go"), b9t2Btn("Show me Stop", () => play(2200), "go"), b9t2Btn("Start again", start)),
      v === "A" ? b9t2Note("Good to know: today's knowledge-base line quotes your question when there is one, for example: ", h("i", {}, B9T2_KB_WOVEN),
        " The short “Searching knowledge base…” shows only when there is no question to quote. This line would stay short either way.") : null,
      v === "B" ? b9t2Note(`The line is ${b9t2Words(B9T2_WEB_B)} words and wraps to two lines in the plugin's column.`) : null,
      b9t2Look(v === "A" ? "a plain line that only says the web is being searched." : "the line names the words sent to the search service, and takes two lines."),
    ];
  };
}
/* the state strip under a5: the search takes too long (real time) */
function b9t2SlowStrip() {
  const p = b9t2Panel();
  const log = b9t2Log();
  const say = (...t) => log.replaceChildren(...t);
  p.onStop = () => say(h("b", {}, "Stopped at once. "), "Stop works here too.");
  const wait = Array.from({ length: 8 }, (_, i) => [B9T2_WEB_A, 1000, [h("b", {}, "Waiting for the web: "), `${i} of 8 seconds.`]]);
  const play = () => b9t2Play(p, {
    lines: [[B9T2_THINK, 700], ...wait, [B9T2_SLOW, 2500, [h("b", {}, "After eight seconds: "), "the line changes and the AI answers from this Deck alone."]]],
    answer: B9T2_LOCAL, say,
    sayEnd: () => say(h("b", {}, "The answer came from this Deck. "), "It could not use the web."),
  });
  const start = () => { p.reset(); say("Press Show me. This one runs at the Deck's real speed: eight seconds of waiting."); };
  start();
  return [h("div", { class: "deck-wrap" }, h("div", { class: "deck-scale" }, p.root)), log,
    h("div", { class: "b9t2-ctl" }, b9t2Btn("Show me", play, "go"), b9t2Btn("Start again", start))];
}

/* ---------- (a6) (a7) (a8): a finished answer ---------- */
function b9t2DoneCard({ why = null, open = null, look, note = null, ...turn }) {
  return () => {
    const p = b9t2Panel();
    const t = b9t2Turn({ ...turn, open: open ? open() : null });
    p.body.scroller.append(t);
    if (!open) p.bottom();
    return [why ? b9t2Sug(why) : null, b9t2Holder(p), note ? b9t2Note(note) : null, b9t2Look(look)];
  };
}

/* ---------- (a9) when a search runs at all ---------- */
const B9T2_QS = [
  { q: "What changed in the latest patch?", now: true, answer: B9T2_ANSWER },
  { q: "How do I beat the Dreadnought?", now: false, answer: ["Keep moving in wide circles and stay out of its charge.", "Shoot the glowing weak spots when it stops to roar."] },
  { q: "Is there an event this week?", now: true, answer: ["Yes: a weekend event with extra gold runs until Monday."] },
  { q: "Search the web: best build for the Driller", words: true, answer: ["Players favour fire damage with the flamethrower, and a drill upgrade early on."] },
];
function b9t2A9Card(v) {
  return () => {
    const p = b9t2Panel();
    const log = b9t2Log();
    const say = (...t) => log.replaceChildren(...t);
    p.onStop = () => say(h("b", {}, "Stopped at once."));
    const ask = (x) => {
      const searches = x.now || (v === "B" && x.words);
      const why = x.now ? "the question is about something new." : x.words ? "you asked for it in words." : "";
      b9t2Play(p, {
        q: x.q, answer: searches ? x.answer : (x.words ? ["From what I know: a drill upgrade early on, then fire damage with the flamethrower."] : x.answer),
        lines: searches ? [[B9T2_THINK, 700], [B9T2_WEB_A, 2500]] : [[B9T2_THINK, 2000]],
        say,
        sayEnd: () => say(h("b", {}, searches ? "Searched the web: " : "No search: "), searches ? why
          : x.words ? "in this option, saying so does not count, and a best build is not something new. The answer comes from this Deck." : "it is not about something new. The answer comes from this Deck, as today."),
      });
    };
    const start = () => { p.reset(); say("Tap a question under the panel to ask it."); };
    start();
    return [
      v === "B" ? b9t2Sug("Saying “search the web” is the one sure way to make a search happen.") : null,
      b9t2Holder(p), log,
      h("div", { class: "b9t2-ctl qs" }, ...B9T2_QS.map((x) => b9t2Btn(x.q, () => ask(x), "go")), b9t2Btn("Start again", start)),
      b9t2Look(v === "A" ? "only the patch and event questions search; the Driller question, which asks for it, does not."
        : "the Driller question searches because it says so; the Dreadnought question still does not."),
    ];
  };
}

/* A plain block between two rows of cards (a state strip or a note): placed once the page is built. */
function b9t2After(group, ...nodes) {
  const run = () => {
    const card = $(`#tab-p110-t2 .opt[data-group="${group}"]`);
    if (card && card.parentElement) card.parentElement.after(h("div", { class: "b9t2-between" }, ...nodes));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(run, 0));
  else setTimeout(run, 0);
}
b9t2After("a5", h("h4", {}, "When the search takes too long (a state, not a pick)"),
  h("p", {}, "After eight seconds with no answer from the web, the line changes and the AI answers from this Deck alone."),
  ...b9t2SlowStrip());
b9t2After("a9", h("p", {}, B9T2_COST));

TABS.push({
  /* shelved by the maintainer on 2026-12-06: the tab stays as drawn, for a later version, and says it needs no pick */
  id: "p110-t2", n: 2, name: "Shelved · Web search: while it answers", stars: 2,
  title: "Shelved, no pick needed · Searching the web: what you see while it answers, and after",
  today: [
    "While bonsAI works on a question, one line under the question says what it is doing, for example searching the knowledge base. Stop, in the question box's strip, ends it at once.",
    "An answer does not say where it came from. Show details, under it, lists what the AI was given, one chip each.",
  ],
  deciding: [
    "Nothing now. You shelved searching the web on 6 December, so this tab needs no pick. The drawings are kept for a later version.",
    "(a5) The line while it searches: short, or naming what is sent?",
    "(a6) A mark on an answer that used the web: none, a line at the bubble's foot, or a tag on the question?",
    "(a7) The new Web chip in Show details: titles and sites, or the full addresses too?",
    "(a8) When the web gives nothing in time: say so in Show details, or say nothing?",
    "(a9) When a search runs: only when a question is about now, or also whenever you ask for one?",
  ],
  howto: "Show me plays the story in the panel; Show me Stop plays it and presses Stop half-way. You can tap Stop yourself too: the round white button in the question box's strip, while the line shows. In (a9), tap a question under the panel to ask it. Start again resets a panel. The dashed outline marks what is new. The game is Deep Rock Galactic: Survivor; the answers, page names and addresses are made up for the drawing. Calls a5, a7, a8 and a9 have no Today card: today there is no web search, so there is nothing of it to show.",
  options: [
    { id: "a5-A", label: "A", group: "a5", groupTitle: "(a5) The line while it searches",
      title: "“Searching the web…”",
      desc: "In the same place and style as today's knowledge-base line. It says only that the web is being searched.",
      build: b9t2A5Card("A") },
    { id: "a5-B", label: "B", group: "a5",
      title: "The line names what is sent",
      desc: "“Searching the web: deep rock galactic survivor patch…”. You see the words that go to the search service. It wraps to two lines.",
      build: b9t2A5Card("B") },

    { id: "a6-today", label: "Today", today: true, group: "a6", groupTitle: "(a6) The mark on an answer that used the web",
      title: "Today: nothing on the bubble",
      desc: "An answer looks the same wherever it came from. Only Show details tells.",
      build: b9t2DoneCard({ look: "nothing tells you the answer used the web unless you open Show details." }) },
    { id: "a6-A", label: "A", group: "a6",
      title: "A small line at the bubble's foot",
      desc: "“From the web · today 3:42 pm”, small and grey, as the answer's last line.",
      build: b9t2DoneCard({ mark: true, why: "It says where the answer came from, and when, right where you read it, with nothing to open.",
        look: "the line sits inside the bubble, above the speaker and copy icons." }) },
    { id: "a6-B", label: "B", group: "a6",
      title: "A small “Web” tag on the question",
      desc: "A tag at the end of the question's bubble, in the style of the game and day tags older questions carry today.",
      build: b9t2DoneCard({ tag: true, look: "the tag is on the question, not the answer, and does not say when the page was read." }) },

    { id: "a7-A", label: "A", group: "a7", groupTitle: "(a7) Show details: the pages it read",
      title: "Each page: its title, its site, when it was read",
      desc: "A new chip, “Web · 3 pages”, beside today's chips. Opened, it says what was searched for, then one row per page.",
      build: b9t2DoneCard({ open: () => b9t2OpenWeb("A"), why: "Three short rows fit the column and say what you need to judge the answer.",
        look: "three rows of two lines each; the site's name tells you where it came from." }) },
    { id: "a7-B", label: "B", group: "a7",
      title: "The same, plus each page's full address",
      desc: "Each title gets its full address under it. At this width an address wraps to two or three lines.",
      build: b9t2DoneCard({ open: () => b9t2OpenWeb("B"),
        look: "the addresses make the box much taller, and on the Deck you cannot open them anyway." }) },

    { id: "a8-A", label: "A", group: "a8", groupTitle: "(a8) When the web gives nothing",
      title: "Nothing is said",
      desc: "The answer comes from this Deck, as today. Show details looks as it does today.",
      build: b9t2DoneCard({ answer: B9T2_LOCAL, open: () => b9t2OpenNone("A"),
        look: "nothing tells you the web was tried." }) },
    { id: "a8-B", label: "B", group: "a8",
      title: "One quiet line in Show details",
      desc: "Under the chips: “Web: no answer in time, so this came from this Deck only.” Nothing on the answer itself.",
      build: b9t2DoneCard({ answer: B9T2_LOCAL, open: () => b9t2OpenNone("B"), why: "One quiet line, only for someone who opens Show details, says why the web was not used.",
        look: "the line is there only for someone who looks." }) },

    { id: "a9-A", label: "A", group: "a9", groupTitle: "(a9) When a search runs at all",
      title: "By itself, only when a question is about now",
      desc: "As agreed in July: a question that looks like it is about something new searches; any other does not.",
      build: b9t2A9Card("A") },
    { id: "a9-B", label: "B", group: "a9",
      title: "The same, and always when you say “search the web”",
      desc: "As A, and a question that says “search the web” always searches.",
      build: b9t2A9Card("B") },
  ],
});
