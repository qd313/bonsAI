/* ============================================================
   Board 10, tab 2 (plan 111): the low-memory warning and the question above it. One call, g1.
   When the warning comes in the chat shows its end, and with the ring on "Ask anyway" the person's own question
   above the warning is out of view at the top (on the Deck: scrolled 68.7, the question row 12 points above the
   pane's top; the answer area is 295 points high; lane brief A, item 2).
   Words and looks copied from the code (experimental, f8bb8a102, 2026-12-14):
     the warning's four sentences        py_modules/backend/ollama/ollama_memory_guard.py, low_memory_words(), with
                                         board 9's example numbers (6,601 MB free, 5,872 MB needed, 2,000 kept back)
     the opening the screen looks for    src/features/answer/transcript/lowMemoryNotice.ts (LOW_MEMORY_MESSAGE_START)
     the room bar and its line           src/features/answer/transcript/lowMemoryRoomBar.tsx (SIZE, the colours, the
                                         sums: GB = MB / 1024, so "Too big by 1.2 GB: needs 5.7, room for 4.5.")
     "Ask anyway" / "Asking…"            src/features/answer/transcript/ChatTranscriptHintRows.tsx
     Large text = 1.15 times every word  src/shared/text-size/chatTextSize.ts (TEXT_SCALE); heights do not grow
     the lift's 6-point clearance        src/shared/dpad/useDockClearanceOnFocus.ts (CLEARANCE_PAD_PX)
   New words, the drawer's (from the brief): g1-A's one sentence. g1-B keeps the opening, the numbers and the risk and
   drops the "To make room" sentence and the line under the bar.
   Copied, not called, from board 9 tab 9 (79-tap-and-room.js: b9t9WarnPanel, b9t9RoomBar), so this tab checks alone.
   Every name here starts with gw / GW so it cannot clash with another tab's file.
   ============================================================ */

const GW_GAME = "Deep Rock Galactic: Survivor";
const GW_Q = "How do I beat the Dreadnought?";
const GW_CHIPS = ["Which Ollama model fits my Deck setup?", "How do I fix Steam Input for this game?"];
const GW_EARLIER_Q = "Say hello in one short sentence.";   // the Deck test chat's earlier question
const GW_EARLIER_A = "Hello there, miner!";
const GW_MB = { available: 6601, needed: 5872, limit: 2000 };
const gwN = (n) => n.toLocaleString("en-US");
const GW_START = "Not enough free memory to start the AI.";
const GW_NUMBERS = (() => {
  const m = GW_MB, left = m.available - m.needed;
  const outcome = left <= 0 ? "loading it would use more than is free" : `loading it would leave only about ${gwN(left)} MB`;
  return `The Deck has about ${gwN(m.available)} MB free and the AI needs about ${gwN(m.needed)} MB, so ${outcome} (bonsAI keeps at least ${gwN(m.limit)} MB back).`;
})();
const GW_TIPS = "To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC.";
const GW_RISK = "Asking anyway may freeze the Deck.";
const GW_ONE = "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
const GW_TODAY_WORDS = [GW_START, GW_NUMBERS, GW_TIPS, GW_RISK].join(" ");
const GW_LOOK = {
  "g1-today": { words: GW_TODAY_WORDS, line: true },
  "g1-A": { words: GW_ONE, line: true },
  "g1-B": { words: [GW_START, GW_NUMBERS, GW_RISK].join(" "), line: false },
  "g1-C": { words: GW_TODAY_WORDS, line: true },
};
/* the room bar's numbers, the code's way: room = free - kept back; sizes are MB / 1024 to one decimal; the overflow
   is the rounded need minus the rounded room, so the line's three numbers add up */
const GW_ROOM = (() => {
  const m = GW_MB, room = Math.max(0, m.available - m.limit), need = m.needed, over = need - room;
  const tenths = (mb) => Math.round((mb / 1024) * 10);
  return {
    roomPct: (room / need) * 100,
    overPct: (over / need) * 100,
    over: (Math.max(1, tenths(need) - tenths(room)) / 10).toFixed(1),
    need: (tenths(need) / 10).toFixed(1),
    room: (tenths(room) / 10).toFixed(1),
  };
})();
const GW_CLEAR = 6;   // the lift leaves the ringed button this far above the question box
const GW_SCALE = { normal: 1, large: 1.15 };

/* ---------- small pieces ---------- */
function gwZoom(el) {
  if (!el.closest(".deck-scale")) return 1;
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;
}
function gwTimers() {
  const list = [];
  return { at(ms, fn) { list.push(setTimeout(fn, ms)); }, stop() { while (list.length) clearTimeout(list.pop()); } };
}
function gwScrollTo(sc, top, ms) {
  cancelAnimationFrame(sc.gwAnim);
  const from = sc.scrollTop, d = top - from;
  if (Math.abs(d) < 0.5 || ms <= 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) { sc.scrollTop = top; return; }
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    sc.scrollTop = from + d * e;
    if (k < 1) sc.gwAnim = requestAnimationFrame(step);
  };
  sc.gwAnim = requestAnimationFrame(step);
}
const gwR = (n) => String(Math.round(n));
const gwSug = (why) => h("p", { class: "gw-sug" }, h("span", { class: "gw-sug-mark" }, "suggested"), why);
const gwNote = (...t) => h("p", { class: "gw-note-p" }, ...t);
const gwWatch = (t) => h("p", { class: "gw-watch" }, t);

/* the room bar and, when asked, its one line (lowMemoryRoomBar.tsx, drawn the code's way) */
function gwRoomBar(withLine) {
  const N = GW_ROOM, pc = (n) => n.toFixed(3) + "%";
  const bar = h("div", { class: "gw-room", role: "img",
    "aria-label": `The room beside this game, ${N.room} GB. The AI needs ${N.need} GB and runs ${N.over} GB past its end.` },
    h("span", { class: "gw-track", style: `width:${pc(N.roomPct)}` }),
    h("span", { class: "gw-fill", style: `right:${pc(N.overPct)}` }),
    h("span", { class: "gw-red", style: `width:${pc(N.overPct)}` }));
  const kids = [bar];
  if (withLine) kids.push(h("span", { class: "gw-line" }, h("b", {}, `Too big by ${N.over} GB:`), ` needs ${N.need}, room for ${N.room}.`));
  return h("div", { class: "gw-pic" + (withLine ? "" : " no-line") }, ...kids);
}

/* ---------- the Main tab with the warning ----------
   kind: an option id. As on the Deck (workshop:test-evidence/plan110-P110C-WARN-01-b10.json): the chat has an
   earlier question above, and when the warning comes in the chat shows its end (scrolled 68.7 there). Up from the
   question box puts the ring on "Ask anyway"; the chat already shows it, so nothing moves (a lift would only clear
   the button by 6 points). Up again puts the ring on the words and the chat comes down until the words clear
   Steam's 116-point top band (to 0 on the Deck), so the question shows. Down from the words goes back to the button
   and the chat to its end. */
const GW_TOP_BAND = 116;
function gwPanel(kind, { scale = 1, tell = () => {} } = {}) {
  const look = GW_LOOK[kind];
  const dockEl = dock2({ chips: GW_CHIPS, game: GW_GAME, mode: "Strategy" });
  const words = h("p", { class: "gw-words", "data-stop": "" }, look.words);
  const warn = aBubble2([words, gwRoomBar(look.line)], { stopEach: false });
  const any = h("button", { class: "gw-any", type: "button", "data-stop": "" }, "Ask anyway");
  const foot = h("div", { class: "gw-foot" }, any);
  warn.insertBefore(foot, warn.querySelector(".k2-bspeak"));
  const q = qBubble2(GW_Q, { stop: false });
  const turn = h("div", { class: "k2-turn" }, q, warn);
  const before = h("div", { class: "k2-turn" }, qBubble2(GW_EARLIER_Q, { stop: false, open: false }), aBubble2([GW_EARLIER_A], { stopEach: false }));
  const body = mainTab2({ transcript: [before, turn], chatName: GW_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("gw");
  const sc = body.scroller, T = gwTimers();
  let busy = false, extra = null;
  const ms = () => (root.gwSlow ? 900 : 280);

  function setScale(v) {
    root.style.setProperty("--gw-ts", String(v));
    root.style.setProperty("--ans-fs", (12 * v) + "px");
  }
  /* where the chat sits with the ring on "Ask anyway": at its end, or lower still if the button needed a lift */
  function geom() {
    const z = gwZoom(root), sr = sc.getBoundingClientRect();
    const at = (el, side) => (el.getBoundingClientRect()[side] - sr.top) / z + sc.scrollTop;
    const H = sc.clientHeight, qTop = at(q, "top"), anyBottom = at(any, "bottom");
    const top = Math.max(sc.scrollHeight - H, anyBottom + GW_CLEAR - H);
    const cut = top - qTop;
    return { H, top, cut, inView: cut <= 0.5, spare: -cut, wordsTop: at(words, "top"), bubble: warn.getBoundingClientRect().height / z };
  }
  function toAny() {
    Deck.setRing(root, any, { scroll: false });
    const g = geom();
    gwScrollTo(sc, g.top, ms());
    return g;
  }
  function toWords() {
    Deck.setRing(root, words, { scroll: false });
    const g = geom();
    gwScrollTo(sc, Math.min(sc.scrollTop, Math.max(0, g.wordsTop - GW_TOP_BAND)), ms());
  }
  const sayAny = (g) => g.inView
    ? `The ring is on “Ask anyway”. Your question is still in view, ${gwR(g.spare)} points below the top of the chat.`
    : `The ring is on “Ask anyway”. Your question is out of view: its top is ${gwR(g.cut)} points above the top of the chat.`;

  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    const hold = () => e.preventDefault();
    if (stop === dockEl.field && key === "Up") { hold(); if (foot.isConnected) tell(sayAny(toAny())); }
    else if (stop === words && key === "Down") { hold(); if (foot.isConnected) tell(sayAny(toAny())); }
    else if (stop === any && key === "Up") { hold(); toWords(); tell("The ring is on the warning's words. The chat goes back to its top, and your question shows again."); }
    else if (stop === any && key === "Down") { hold(); Deck.setRing(root, dockEl.field, { scroll: false }); tell("The ring is back on the question box."); }
    else if (GW_CHIPS.length && stop && stop.classList.contains("k2-chip") && key === "Up") { hold(); if (foot.isConnected) tell(sayAny(toAny())); }
    else if ((stop === words || stop === any) && key !== "A") hold(); // nothing sits beside them; the words are the top
  });
  any.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    any.replaceChildren(h("span", { class: "gw-spin" }), "Asking…");
    any.classList.add("busy");
    tell("Ask anyway: the button reads “Asking…” at once.");
    T.at(700, () => {
      const ringOn = any.classList.contains("ring");
      foot.remove();
      if (ringOn) Deck.setRing(root, dockEl.field, { scroll: false });
      extra = h("div", { class: "k2-turn" }, qBubble2(GW_Q, { stop: false }), aBubble2([h("p", { class: "gw-think" }, "Thinking…")], { stopEach: false }));
      sc.append(extra);
      sc.scrollTop = sc.scrollHeight;
      tell("The question went again, with the usual AI. Press Start again to put the drawing back.");
    });
  });
  dockEl.field.addEventListener("click", () => tell("On the Deck, A here opens the keyboard to type a question."));
  dockEl.ask.addEventListener("click", () => tell("Asking again is not part of this card. Press Start again."));
  dockEl.mic.addEventListener("click", () => tell("The microphone is not part of this card."));
  words.addEventListener("click", () => tell("The warning's words. A does nothing here; Down goes to “Ask anyway”."));

  function reset() {
    T.stop();
    busy = false;
    if (extra) { extra.remove(); extra = null; }
    any.replaceChildren("Ask anyway");
    any.classList.remove("busy");
    if (!foot.isConnected) warn.insertBefore(foot, warn.querySelector(".k2-bspeak"));
    cancelAnimationFrame(sc.gwAnim);
    sc.scrollTop = sc.scrollHeight; // the warning has come in: the chat shows its end
    Deck.setRing(root, dockEl.field, { scroll: false });
  }
  setScale(scale);
  reset();
  /* the page lays a panel out only once its tab shows: pin the chat to its end then */
  if (typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver((es) => {
      if (es.some((x) => x.isIntersecting) && sc.clientHeight) { io.disconnect(); if (Deck.current(root) === dockEl.field) sc.scrollTop = sc.scrollHeight; }
    });
    io.observe(root);
  }
  root.gw = { reset, geom, setScale, up: () => Deck.press(root, "Up") };
  return root;
}

/* Measures one look at Normal and at Large in two hidden copies (outside the page's zoom), as the drawing lays them
   out here. True only on the live page, in Steam's font. */
function gwMeasure(kind) {
  const host = h("div", { class: "gw-measure", "aria-hidden": "true" });
  document.body.append(host);
  const out = {};
  for (const [name, v] of Object.entries(GW_SCALE)) {
    const p = gwPanel(kind, { scale: v });
    host.append(p);
    out[name] = p.gw.geom();
  }
  host.remove();
  return out;
}
function gwVerdict(g, size) {
  return g.inView
    ? h("li", {}, h("b", {}, `${size}: in view. `), `Your question stays in view with the ring on “Ask anyway”, ${gwR(g.spare)} points to spare.`)
    : h("li", {}, h("b", {}, `${size}: out of view. `), `With the ring on “Ask anyway” your question's top sits ${gwR(g.cut)} points above the top of the chat.`);
}

/* ---------- one card ---------- */
function gwCard(kind, { why, notes = [], watch } = {}) {
  return () => {
    const said = h("span", { class: "gw-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const panel = gwPanel(kind, { tell });
    const R = gwTimers();
    let scale = 1;
    const sizeBtns = Object.entries(GW_SCALE).map(([name, v]) => {
      const b = h("button", { type: "button", "aria-pressed": String(v === 1) }, name === "normal" ? "Normal text" : "Large text");
      b.addEventListener("click", () => {
        scale = v;
        for (const x of sizeBtns) x.setAttribute("aria-pressed", String(x === b));
        R.stop(); panel.gw.setScale(v); panel.gw.reset(); tell(startLine());
      });
      return b;
    });
    const sizeRow = h("div", { class: "gw-size", role: "group", "aria-label": "Text size in the drawing" }, h("span", {}, "Text size in the drawing:"), ...sizeBtns);
    const slow = h("input", { type: "checkbox" });
    slow.addEventListener("change", () => { panel.gwSlow = slow.checked; });
    const startLine = () => `The warning has come in. The ring is on the question box (${scale === 1 ? "Normal" : "Large"} text). Press Show me, or tap the panel and press Up.`;
    const show = h("button", { type: "button", class: "gw-show" }, "▶ Show me");
    show.addEventListener("click", () => {
      R.stop();
      Deck.activate(panel);
      panel.gw.reset();
      tell(startLine());
      const k = slow.checked ? 2.4 : 1;
      R.at(1300 * k, () => { Deck.press(panel, "Up"); said.textContent = "Press 1 of 2: Up. " + said.textContent; });
      R.at(4200 * k, () => { Deck.press(panel, "Up"); said.textContent = "Press 2 of 2: Up. " + said.textContent; });
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { R.stop(); panel.gw.reset(); tell(startLine()); });
    tell(startLine());

    const verdicts = h("ul", { class: "gw-verdicts" }, h("li", {}, "Measured when the drawing comes into view…"));
    const tall = h("p", { class: "gw-note-p" });
    const fill = () => {
      const m = gwMeasure(kind);
      verdicts.replaceChildren(gwVerdict(m.normal, "Normal text"), gwVerdict(m.large, "Large text"));
      tall.replaceChildren(`The warning's bubble here is ${gwR(m.normal.bubble)} points tall at Normal text and ${gwR(m.large.bubble)} at Large; the chat above the question box is ${gwR(m.normal.H)} points high. Measured from this drawing: true only on the live page, in Steam's font.`);
    };
    let filled = false;
    const go = () => { if (filled) return; filled = true; fill(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fill); };
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); requestAnimationFrame(go); } });
      io.observe(panel);
    } else setTimeout(go, 400);

    const out = [];
    if (why) out.push(gwSug(why));
    out.push(h("div", { class: "gw-result" }, h("p", { class: "gw-result-h" }, "Is your question in view with the ring on “Ask anyway”?"), verdicts),
      sizeRow, panel,
      h("div", { class: "gw-ctl" }, show, again, h("label", { class: "gw-slow" }, slow, "Slow motion"), said),
      tall, ...notes.map((n) => gwNote(n)));
    if (watch) out.push(gwWatch(watch));
    return out;
  };
}

/* the story above the cards */
function gwTop() {
  return h("div", {},
    h("p", { class: "gw-story" }, "When memory is short, your question gets a warning instead of an answer. On the Deck, the warning came in with the chat showing its end, and with the ring on “Ask anyway” your own question sat just above the top, out of view. The warning grew when the room bar was added. The chat area is 295 points high on the Deck's own screen."),
    h("p", { class: "gw-note-p" }, "Your rule for warnings (6 December) holds on every card: a sentence or two in plain words first, then one simple picture at the bottom. No suggestion here: each card says, from the drawing, whether your question stays in view at Normal and at Large text."));
}

TABS.push({
  id: "p111-t2", n: 2, name: "Warning and question", stars: 2,
  title: "The low-memory warning and the question above it",
  controls: gwTop,
  today: [
    "When memory is short, the question gets a warning: four sentences, the room bar with its line, and “Ask anyway” at the foot.",
    "The chat shows the end of the warning, and with the ring on “Ask anyway” your question above it is out of view. One Up, onto the warning's words, brings it back.",
  ],
  deciding: [
    "Make the warning shorter so your question stays in view, or keep it as it is and accept that the question is out of view while the ring is on the button.",
  ],
  howto: "Press Show me under a drawing: Up puts the ring on “Ask anyway”, a second Up goes back to the words. The two buttons above a drawing switch it between Normal and Large text. The panels are the plugin's real size: tap one, then use the pad at the bottom of the page. Start again puts a drawing back.",
  options: [
    { id: "g1-today", group: "g1", groupTitle: "The warning, and whether your question stays in view", label: "Today", today: true,
      title: "Four sentences, the bar and its line",
      desc: "The warning as the plugin shows it now.",
      build: gwCard("g1-today", {
        notes: ["Word for word the plugin's warning, with an example of 6,601 MB free and 5,872 MB needed.",
          "On the Deck, at Normal text, the question was out of view by 12 points. This drawing lands within a few points of the edge at Normal, so Steam's own font decides it; at Large it is clearly out."],
        watch: "Watch the top of the chat when the ring lands on “Ask anyway”." }) },
    { id: "g1-A", group: "g1", label: "A",
      title: "One short sentence, then the bar and its line",
      desc: "“Not enough free memory to start the AI, and asking anyway may freeze the Deck.” The bar's line says how far over.",
      build: gwCard("g1-A", {
        notes: ["Gone: the numbers in words and the tips on making room (close the game, a smaller model, the AI on a PC).",
          "Not possible today: the plugin finds the warning by its exact first sentence and reads the bar's numbers out of the words. With these words it would need the four numbers sent beside them, and that check changed."],
        watch: "Watch: is your question still there with the ring on “Ask anyway”?" }) },
    { id: "g1-B", group: "g1", label: "B",
      title: "The words with the numbers, the bar, no line",
      desc: "The tips sentence goes, and so does the line under the bar: the words already hold the numbers.",
      build: gwCard("g1-B", {
        notes: ["Gone: “To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC.” and the red line under the bar.",
          "The numbers stay in the words, so the bar reads them as it does today."],
        watch: "Watch: is your question still there with the ring on “Ask anyway”?" }) },
    { id: "g1-C", group: "g1", label: "C",
      title: "Keep it as it is, and accept it",
      desc: "Nothing changes. While the ring is on “Ask anyway”, your question may sit above the top; one Up brings it back.",
      build: gwCard("g1-C", {
        notes: ["The same warning as today. This card is the choice to close the bug as “by design”: the warning and the question box together leave too little room.",
          "On the Deck, at Normal text, the question was out of view by 12 points; at Large it is further out."],
        watch: "Watch: one Up from “Ask anyway” brings your question back." }) },
  ],
});
