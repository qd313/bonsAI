/* ============================================================
   Board 7, tab 2 (plan 108b, end of round 1): what round 1 changed, as a person using bonsAI would notice it.
   Drawn 2026-11-23. The "after" side is the code as it landed at tip 6e9b23caa; the "before" side is its parent
   commits (the old help line: b1eaa1f3e, src/features/ai-connection/ollamaTabFolds.ts:56).
   Every word on an "after" panel is the plugin's own:
     the slider's new help line              src/features/ai-connection/ollamaTabFolds.ts:66-67
     the bar's help in the strip             ollamaTabFolds.ts:69
     the bar's words                         src/features/ai-connection/useOllamaMemoryBar.ts:176-183
     the bar's label in the strip            useOllamaMemoryBar.ts:177, OllamaMemoryBar.tsx:110
     which words are bold, and their colours OllamaMemoryBar.tsx:74-76, 79-92
     the fill: a share of 16 GB              useOllamaMemoryBar.ts:165, 204-207
     the fill empties at the press, 700 ms   OllamaMemoryBar.tsx:44, 108, 125; useOllamaMemoryBar.ts:278
     a press's words stay 2.5 s, then
       "Nothing loaded" and a fresh reading  useOllamaMemoryBar.ts:167, 244-257
     read every 3 s while a let-go waits     useOllamaMemoryBar.ts:170, 299-310
     the bar only with the AI on this Deck   src/features/ai-connection/OllamaTab.tsx:367
     the section line's summary              ollamaTabFolds.ts:104-107, folded-tabs/sectionSummary.ts (" · ")
   What happens behind the bar (py_modules/backend/ollama/ollama_game_unload.py): a press with all quiet lets go at
   once after the worker's 2 s look (free_memory_now, :233-255; ask/ollama_stop_service.py:456), a press while an
   answer is written leaves one waiting task and answers at once ("waiting", :246-249), and that task looks every
   5 s (:63, :158-178), so the let-go follows the answer's end within a few seconds.
   The rest of the panel is tab 1's (71-keepalive.js) and round 2's bar look (62-keepalive-r2.css, card 2C).
   Every name here starts with b7b or B7B so it cannot clash with another tab's file.
   ============================================================ */

const B7B = {
  gb: 5.9,            // the Deck's model in memory, as the bar and tab 1 draw it
  fullGb: 16,         // useOllamaMemoryBar.ts:165
  sayMs: 2500,        // useOllamaMemoryBar.ts:167
  waitReadMs: 3000,   // useOllamaMemoryBar.ts:170
  freeReplyMs: 2300,  // the worker's 2 s look, then the let-go (runbook S1.6 step 8: "within about 3 seconds")
  waitReplyMs: 400,   // a pending answer is seen before the worker's look (ollama_game_unload.py:246)
  noneReplyMs: 300,   // nothing loaded: one quick look at Ollama
  letGoMs: 4000,      // after the answer ends: the waiting task's next look (every 5 s) and the 2 s sample
};
const B7B_WORDS = {
  label: "AI in memory",
  loaded: "AI in memory: ",
  none: "Nothing loaded",
  nothingWas: "Nothing was loaded",
  freed: "Freed about ",
  answering: "The AI is answering. It will be let go when it finishes.",
};
const B7B_OLD_HELP = "How long Ollama keeps the model in memory after a prompt (VRAM on the host).";
const B7B_NEW_HELP = "How long the AI stays in memory after an answer. Longer means the next answer starts sooner. While a game runs, the Deck's own AI is let go about a minute after each answer, and at once when a game starts.";
const B7B_BAR_HELP = "How much memory the AI is holding now. Press A to free it. The next answer then takes longer to start.";
const B7B_WHERE = (onDeck) => `Run AI on this Deck ${onDeck ? "on" : "off"} · Start the AI with the Deck on`;
const B7B_GAME = "Deep Rock Galactic: Survivor";
const B7B_MEASURED = "measured on the Deck, 23 November";

/* ---------- the memory bar, on tab 1's panel with A's help line ---------- */
function b7bMemoryBar(panel, tell) {
  const p = b7rParts(panel);
  const words = h("span", { style: "display:block" });
  const fill = h("span", { class: "b7r-mem-fill" });
  const bar = b7rStop("button", "b7r-mem", "mem", B7B_WORDS.label, B7B_BAR_HELP, words, h("span", { class: "b7r-mem-rail", "aria-hidden": "true" }, fill));
  p.row.append(bar);
  const where = panel.querySelector('.b7k-line[data-k="where"] .b7k-ls');
  const gb = B7B.gb.toFixed(1) + " GB";
  const st = {};
  const timers = [];
  let reading = 0;
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const changed = () => panel.dispatchEvent(new CustomEvent("b7bchange"));
  const fresh = () => Object.assign(st, { loaded: true, answer: false, waiting: false, pc: false, view: "loaded", emptying: false, pressing: false, saying: false });

  function draw() {
    const v = st.view, B = (t) => h("b", {}, t);
    if (v === "loaded") words.replaceChildren(B7B_WORDS.loaded, B(gb));
    else if (v === "freed") words.replaceChildren(B(B7B_WORDS.freed + gb));
    else if (v === "nothingWas") words.replaceChildren(B(B7B_WORDS.nothingWas));
    else if (v === "answering") words.replaceChildren(B7B_WORDS.answering);
    else words.replaceChildren(B(B7B_WORDS.none));
    bar.dataset.said = v;
    const held = v === "loaded" || v === "answering";
    fill.style.width = (st.emptying || !held ? 0 : (B7B.gb / B7B.fullGb) * 100) + "%";
    bar.hidden = st.pc;
    where.textContent = B7B_WHERE(!st.pc);
    /* the quicker reading while a let-go waits for the answer to end */
    if (v === "answering" && !reading) reading = setInterval(read, B7B.waitReadMs);
    else if (v !== "answering" && reading) { clearInterval(reading); reading = 0; }
  }

  /* what a reading shows: nothing, the AI, or (while a let-go waits) the answering line */
  function read() {
    if (st.pressing || st.saying) return;
    const was = st.view;
    st.view = !st.loaded ? "none" : st.waiting ? "answering" : "loaded";
    draw();
    if (was === "answering" && st.view === "none") tell("The answer ended and the AI was let go by itself: the bar reads “Nothing loaded”.");
    changed();
  }

  function say(view, line) {
    st.saying = true; st.view = view; draw(); tell(line);
    later(B7B.sayMs, () => { st.saying = false; st.view = "none"; draw(); read(); });
  }

  function settle(state) {
    st.pressing = false; st.emptying = false;
    if (state === "let_go") say("freed", "…then it lets the AI go. “Freed about 5.9 GB” shows for 2.5 seconds, then “Nothing loaded”. Press A again to see what it says then.");
    else if (state === "nothing_loaded") say("nothingWas", "Nothing was in memory: “Nothing was loaded” shows for 2.5 seconds, then “Nothing loaded”.");
    else { st.view = "answering"; draw(); tell("An answer is being written, so nothing is cut off: the AI will be let go when it finishes. End the answer with the switch under the panel."); }
    changed();
  }

  function press() {
    if (st.pc || st.pressing || st.saying) return;
    st.pressing = true;
    if (st.view === "loaded") { st.emptying = true; draw(); }
    if (!st.loaded) later(B7B.noneReplyMs, () => settle("nothing_loaded"));
    else if (st.answer) { st.waiting = true; later(B7B.waitReplyMs, () => settle("waiting")); }
    else {
      tell("A on the bar: the fill empties at once, and the Deck checks the AI is idle for about 2 seconds…");
      later(B7B.freeReplyMs, () => { st.loaded = false; settle("let_go"); });
    }
  }

  panel.addEventListener("deckkey", (e) => {
    if (e.detail.key === "A" && e.detail.stop === bar) { e.preventDefault(); press(); }
  });
  bar.addEventListener("click", (e) => { if (e.isTrusted) press(); });

  const api = {
    st, bar, press,
    setLoaded(on) {
      if (on) st.loaded = true;
      else Object.assign(st, { loaded: false, answer: false, waiting: false });
      read();
    },
    /* an answer loads the AI; when it ends, a waiting let-go happens a few seconds later */
    setAnswer(on) {
      if (on) { st.answer = true; st.loaded = true; read(); return; }
      st.answer = false;
      if (st.waiting) later(B7B.letGoMs, () => { st.loaded = false; st.waiting = false; changed(); });
      changed();
    },
    setPc(on) {
      st.pc = on;
      if (on && Deck.current(panel) === bar) Deck.setRing(panel, p.knob, { scroll: false });
      draw(); changed();
    },
    reset() {
      while (timers.length) clearTimeout(timers.pop());
      fresh(); draw(); changed();
    },
  };
  fresh(); draw();
  return api;
}

/* ---------- small pieces for the cards ---------- */
const b7bWrap = (panel) => h("div", { class: "deck-wrap" }, h("div", { class: "deck-scale" }, panel));
const b7bTag = (after) => h("span", { class: "b7b-tag " + (after ? "after" : "before") }, after ? "After" : "Before");
const b7bMeasured = () => h("span", { class: "b7b-meas" }, B7B_MEASURED);
function b7bSaidLine() {
  const said = h("span", { class: "b7k-said", "aria-live": "polite" });
  return { said, tell: (t) => { said.textContent = t || ""; } };
}
/* a gauge of the Deck's 16 GB: the AI, everything else in use, and what is free (low = too little) */
function b7bGauge(ai, free, { low = false } = {}) {
  const used = Math.max(0, B7B.fullGb - ai - free);
  const pc = (gb) => (gb / B7B.fullGb) * 100 + "%";
  return h("div", { class: "b7b-gauge", role: "img", "aria-label": `AI ${ai} GB, free ${free} GB, of the Deck's 16 GB` },
    ai ? h("span", { class: "b7b-g-ai", style: `width:${pc(ai)}` }) : "",
    h("span", { class: "b7b-g-used", style: `width:${pc(used)}` }),
    h("span", { class: low ? "b7b-g-low" : "b7b-g-free", style: `width:${pc(free)}` }));
}
function b7bLegend() {
  const k = (cls, t) => h("span", {}, h("i", { class: cls }), t);
  return h("p", { class: "b7b-legend" }, "Each bar is the Deck's 16 GB of memory:", k("b7b-g-ai", "the AI"), k("b7b-g-used", "the game and the Deck itself"),
    k("b7b-g-free", "free"), k("b7b-g-low", "too little free"));
}
const b7bStep = (cls, ...kids) => h("li", { class: "b7b-step" + (cls ? " " + cls : "") }, ...kids);
/* one line of a time line: how long the AI stays, on a shared scale of `max` units */
function b7bTime(label, value, max, text) {
  const w = (value / max) * 100;
  /* a short bar has no room for its words: they go just to its right */
  const parts = value <= 0 ? [h("span", { class: "b7b-tbar none" }, text)]
    : w < 20 ? [h("span", { class: "b7b-tbar", style: `width:${w}%` }), h("span", { class: "b7b-tout", style: `left:calc(${w}% + 6px)` }, text)]
    : [h("span", { class: "b7b-tbar", style: `width:${w}%` }, text)];
  return h("div", { class: "b7b-trow" }, h("span", { class: "b7b-tlab" }, label), h("span", { class: "b7b-track" }, ...parts));
}
const b7bAxis = (...marks) => h("div", { class: "b7b-axis", "aria-hidden": "true" }, ...marks.map((m) => h("span", {}, m)));

/* ---------- card 1: the Ollama tab, pressable ---------- */
function b7bOllamaCard() {
  return () => {
    /* before: tab 1's "today" panel, with the help line as it was */
    const b = b7bSaidLine();
    const before = b7kPanel("today", b.tell);
    before.querySelector(".b7k-row").dataset.help = B7B_OLD_HELP;
    const bApi = before.b7k;
    b7kWhenSeen(before, () => bApi.fit());
    const bShow = h("button", { type: "button", class: "b7k-show" }, "▶ Show me");
    const bAgain = h("button", { type: "button" }, "Start again");
    bShow.addEventListener("click", () => bApi.run([() => b.tell("The ring is on the slider's knob. As on the Deck, the strip is below the screen at first…"), null, "Down", "Up"],
      () => b.tell("…one Down and one Up bring it into view: the strip under Open all shows the old text, “VRAM on the host”. Down from the knob goes straight to Open all: there is nothing under the slider.")));
    bAgain.addEventListener("click", () => { bApi.reset(); b.tell("Back to the start: the ring is on the slider's knob."); });

    /* after: tab 1's panel with A's help line (the landed words), and the memory bar under the slider */
    const a = b7bSaidLine();
    const after = b7kPanel("A", a.tell);
    after.classList.add("b7b");
    after.querySelector(".b7k-row").dataset.help = B7B_NEW_HELP;
    const aApi = after.b7k;
    const bar = b7bMemoryBar(after, a.tell);
    const baseReset = aApi.reset;
    aApi.reset = () => { bar.reset(); baseReset(); aApi.fit(); };
    b7kWhenSeen(after, () => aApi.fit());

    const loaded = b7kSwitch("The AI is in memory", true, (on) => { bar.setLoaded(on); a.tell(on ? "The AI is in memory: the bar reads “AI in memory: 5.9 GB”." : "Nothing is in memory: the bar reads “Nothing loaded”."); });
    const answer = b7kSwitch("An answer is being written", false, (on) => { bar.setAnswer(on); a.tell(on ? "An answer is being written (it loads the AI). Press A on the bar now." : bar.st.waiting ? "The answer ended. Within a few seconds the AI is let go and the bar reads “Nothing loaded”." : "The answer ended. The AI stays for the slider's time."); });
    const pc = b7kSwitch("The AI runs on a PC", false, (on) => { bar.setPc(on); a.tell(on ? "With the AI on a PC the bar is not drawn and is never a stop. A PC's AI is never touched." : "The AI is on this Deck again: the bar is back under the slider."); });
    /* a change of state can change the bar's height: keep the ringed box whole, and the switches true */
    after.addEventListener("b7bchange", () => { b7kSet(loaded, bar.st.loaded); b7kSet(answer, bar.st.answer); b7kSet(pc, bar.st.pc); aApi.fit(); });

    const aShow = h("button", { type: "button", class: "b7k-show" }, "▶ Show me");
    const aBusy = h("button", { type: "button" }, "▶ During an answer");
    const aAgain = h("button", { type: "button" }, "Start again");
    const wait = (n) => Array(n).fill(null);
    aShow.addEventListener("click", () => aApi.run([() => a.tell("The ring is on the slider's knob, with the AI in memory."),
      "Down", () => a.tell("Down from the knob lands on the new bar: “AI in memory: 5.9 GB”. The strip says what it is and what A does."), null,
      "A", ...wait(11), "A", ...wait(6)], () => a.tell("That is every state of the bar. Try “During an answer”, or flip the switches.")));
    aBusy.addEventListener("click", () => aApi.run([() => { bar.setAnswer(true); a.tell("An answer is being written, so the AI is in memory."); }, "Down", "A", ...wait(5),
      () => { bar.setAnswer(false); a.tell("The answer ends. The Deck waits for its next look, then lets the AI go…"); }, ...wait(16)]));
    aAgain.addEventListener("click", () => { aApi.reset(); a.tell("Back to the start: the AI is in memory, no answer is being written, and the ring is on the slider's knob."); });

    const side = (isAfter, panel, ...ctl) => h("div", { class: "b7b-side" }, b7bTag(isAfter), b7bWrap(panel), h("div", { class: "b7k-ctl" }, ...ctl));
    return [
      h("div", { class: "b7b-pair" },
        side(false, before, bShow, bAgain, b.said),
        side(true, after, aShow, aBusy, aAgain, loaded, answer, pc, a.said)),
      h("p", { class: "b7b-note" }, h("b", {}, "Also new: "), "on the Search tab, searching “free memory” finds “AI in memory” and puts the ring on the bar. With the AI on a PC it lands on the Connection tuning line."),
    ];
  };
}

/* ---------- card 2: a game starting ---------- */
function b7bGameCard() {
  return () => [
    h("div", { class: "b7b-pair" },
      h("div", { class: "b7b-side" }, b7bTag(false), h("ol", { class: "b7b-steps" },
        b7bStep("", h("b", {}, "You ask with no game."), " The AI loads and holds about 5.9 GB.", b7bGauge(5.9, 5.9),
          h("span", { class: "b7b-key" }, "About 5.9 GB free", b7bMeasured())),
        b7bStep("bad", h("b", {}, `You start ${B7B_GAME}.`), " The AI is still holding its 5.9 GB: it stays for the slider's time after your answer, 5 minutes as shipped.", b7bGauge(5.9, 2.2, { low: true }),
          h("span", { class: "b7b-key" }, "Free memory fell to about 2.2 GB, and about 1 GB was pushed into the slower overflow memory", b7bMeasured())),
        b7bStep("", h("b", {}, "5 minutes after your answer,"), " the AI leaves and the game gets its memory."))),
      h("div", { class: "b7b-side" }, b7bTag(true), h("ol", { class: "b7b-steps" },
        b7bStep("", h("b", {}, "You ask with no game."), " The same: the AI loads and holds about 5.9 GB.", b7bGauge(5.9, 5.9)),
        b7bStep("good", h("b", {}, "You start a game."), " The Deck's own AI lets go at once: under a second after the game started, on the Deck on 23 November. An answer still being written finishes first; nothing is cut off.", h("span", { class: "b7b-key" }, b7bMeasured())),
        b7bStep("good", h("b", {}, "The game starts on a Deck without the AI,"), " like a clean start.", b7bGauge(0, 7.6),
          h("span", { class: "b7b-key" }, "On a clean start, free memory never went below about 7.6 GB", b7bMeasured())),
        b7bStep("cost", h("b", {}, "The cost:"), " the first question after that waits a few seconds longer, while the AI loads again. With no game: about 9 seconds to the first words, against about 1 second when it was already loaded.",
          h("span", { class: "b7b-key" }, b7bMeasured()))))),
    b7bLegend(),
  ];
}

/* ---------- card 3: "Ask anyway" ---------- */
function b7bAskAnywayCard() {
  return () => {
    /* the warning as the Deck showed it on 23 November (ollama_memory_guard.py:227-230), in plan 107's bubble look */
    const warn = "Not enough free memory to start the AI. The Deck has about 6,601 MB free and the AI needs about 5,872 MB, so loading it would leave only about 729 MB (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
    const bubble = aBubble2([warn], { stopEach: false });
    bubble.insertBefore(h("div", { class: "b7b-foot" }, h("span", { class: "b7b-any" }, "Ask anyway")), bubble.querySelector(".k2-bspeak"));
    const mini = h("div", { class: "qam b7b-mini" }, bubble);
    const scale = (...rows) => h("div", { class: "b7b-time" }, ...rows, b7bAxis("answer ends", "20 s", "40 s", "60 s"));
    return [
      b7bWrap(mini),
      h("p", { class: "b7b-note" }, "The warning, word for word as it showed beside a game on the Deck on 23 November, with plan 107's “Ask anyway” button. Pressing it asks anyway; the AI loads, even though memory is short."),
      h("div", { class: "b7b-pair" },
        h("div", { class: "b7b-side" }, b7bTag(false), scale(b7bTime("After the answer, the AI stays:", 60, 60, "about 1 minute")),
          h("p", { class: "b7b-note" }, "The one-minute rule beside a game: the memory stays short for another minute.")),
        h("div", { class: "b7b-side" }, b7bTag(true), scale(b7bTime("After the answer, the AI stays:", 3, 60, "a few seconds")),
          h("p", { class: "b7b-note" }, "It leaves as the answer ends: the Deck let it go within a second of the last word, and it was gone from memory a few seconds later (23 November). The answer itself is never cut off."))),
    ];
  };
}

/* ---------- card 4: the warm-up (rewritten 2026-11-24 after the note "I don't understand what is happening here") ----------
   The switch's name: src/features/developer/developerTabFolds.ts:79; off unless turned on: bonsaiSettingsSchema.ts
   (dev_preload_ask_model, "Off by default"). It only warms a model of 3 billion parameters or fewer (developerTabFolds.ts:97),
   and the Deck's model reports 4.6 billion, so on today's Deck it never runs (plan 108b § 10, P108B-WARMUP-01). */
/* a clock face with the share of an hour the AI stays filled in; 0 minutes is an empty face */
function b7bClock(minutes, cls) {
  const a = (minutes / 60) * 2 * Math.PI;
  const x = (18 + 15 * Math.sin(a)).toFixed(2), y = (18 - 15 * Math.cos(a)).toFixed(2);
  const wedge = minutes > 0 ? `<path d="M18 18 L18 3 A15 15 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y} Z" class="w"/>` : "";
  return h("span", { class: "b7b-clk " + cls, "aria-hidden": "true",
    html: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" class="f"/>${wedge}<path d="M18 18 L18 7" class="hand"/><circle cx="18" cy="18" r="1.6" class="hub"/></svg>` });
}
/* one picture line: your setting (a small slider) and how long the warmed AI stays (a clock) */
function b7bWarmLine(value, pct, minutes, said, kind) {
  const slider = h("span", { class: "b7b-ms" },
    h("span", { class: "b7b-ms-l" }, "Your setting: ", h("b", {}, value)),
    h("span", { class: "b7b-ms-t", "aria-hidden": "true" }, h("span", { class: "b7b-ms-f", style: `width:${pct}%` }), h("span", { class: "b7b-ms-k", style: `left:${pct}%` })));
  return h("div", { class: "b7b-wl " + kind },
    slider, h("span", { class: "b7b-wl-arrow", "aria-hidden": "true" }, "→"),
    h("span", { class: "b7b-wl-out" }, b7bClock(minutes, kind), h("span", {}, said)));
}
function b7bWarmCard() {
  return () => [
    h("p", { class: "b7b-lead" }, h("b", {}, "What it is: "), "a switch on the Developer tab, “Warm the Ask model at boot”, that loads the AI as the Deck starts, so your first question is quick. It is off unless you turn it on, and most people never do."),
    h("div", { class: "b7b-pair" },
      h("div", { class: "b7b-side" }, b7bTag(false),
        h("p", { class: "b7b-line" }, "It kept the AI loaded for 5 minutes, whatever your “Keep models loaded” setting said."),
        b7bWarmLine("15m", 58.3, 5, "kept 5 min", "bad"),
        b7bWarmLine("0", 0, 5, "kept 5 min", "bad")),
      h("div", { class: "b7b-side" }, b7bTag(true),
        h("p", { class: "b7b-line" }, "It keeps the AI as long as your setting says, and at “0” it does not load it at all."),
        b7bWarmLine("15m", 58.3, 15, "kept 15 min", "good"),
        b7bWarmLine("0", 0, 0, "not loaded", "good"))),
    h("p", { class: "b7b-note" }, "On today's Deck the switch does nothing yet: it only loads small models, and the Deck's model is bigger. That is a small bug of its own."),
  ];
}

/* ---------- card 5: what did not change ---------- */
function b7bSameCard() {
  return () => [h("ul", { class: "b7b-same" },
    h("li", {}, h("b", {}, "The slider and its stops."), " Keep models loaded still runs from 0 to 240m, 5 minutes as shipped."),
    h("li", {}, h("b", {}, "The AI on a PC is never touched."), " None of this lets a PC's AI go, and with the AI on a PC there is no bar."),
    h("li", {}, h("b", {}, "The one-minute rule beside a game stays."), " The Deck test showed that even a light game left too little memory with the AI loaded: free memory fell to about 1.5 GB.", b7bMeasured()),
    h("li", {}, h("b", {}, "No new setting."), " The bar is the only new thing to press."))];
}

/* ---------- ideas for later: two sketches, not built (added 2026-11-24 from the maintainer's notes) ---------- */
const b7bIdeaHead = (note) => [
  h("p", { class: "b7b-idea" }, "An idea for later: not built"),
  h("p", { class: "b7b-quote" }, h("b", {}, "Your note: "), "“" + note + "”"),
];

/* the split memory bar. Sizes from plan 108b § 3 (the Deck, 2026-11-15): the AI about 5.9 GB; 11,962 MB free with
   nothing running and 8,682 MB with Deep Rock Galactic: Survivor, so the game about 3.3 GB; the Deck can use about
   14.8 GB, so Steam and the Deck itself about 2.8 GB; what is left, about 2.8 GB, matches § 3's "2.4 to 2.8 GB" */
const B7B_SPLIT = [
  { k: "ai", name: "bonsAI's AI", gb: 5.9 },
  { k: "game", name: B7B_GAME, gb: 3.3 },
  { k: "deck", name: "Steam and the Deck", gb: 2.8 },
  { k: "free", name: "Free", gb: 2.8 },
];
function b7bSplitIdeaCard() {
  return () => {
    const total = B7B_SPLIT.reduce((s, x) => s + x.gb, 0);
    const said = h("p", { class: "b7b-note b7b-said" }, "Tap a part of the bar, or a name under it.");
    const parts = [], keys = [];
    const pick = (i) => {
      parts.forEach((p, j) => p.classList.toggle("on", j === i));
      keys.forEach((k, j) => k.classList.toggle("on", j === i));
      const x = B7B_SPLIT[i];
      said.textContent = x.k === "ai" ? "bonsAI's AI: 5.9 GB. A on the bar frees this part, as today."
        : x.k === "game" ? `${x.name}: about 3.3 GB, from the Deck's own readings. bonsAI cannot take memory from a running game.`
        : x.k === "deck" ? "Steam and the Deck itself: about 2.8 GB. Always there."
        : "Free: about 2.8 GB. bonsAI keeps at least 2 GB of this back before it loads the AI.";
    };
    B7B_SPLIT.forEach((x, i) => {
      parts.push(h("button", { type: "button", class: "b7b-sp-part " + x.k, style: `width:${(x.gb / total) * 100}%`, "aria-label": `${x.name} ${x.gb} GB` }));
      keys.push(h("button", { type: "button", class: "b7b-sp-key " + x.k }, h("i", { "aria-hidden": "true" }), h("span", { class: "n" }, x.name), h("b", {}, x.gb.toFixed(1) + " GB")));
    });
    [...parts, ...keys].forEach((el, n) => el.addEventListener("click", () => pick(n % B7B_SPLIT.length)));
    const sketch = h("div", { class: "qam b7b-mini b7b-sp" },
      h("div", { class: "b7b-sp-head" }, "Memory in use: ", h("b", {}, (total - 2.8).toFixed(1) + " GB"), " of 14.8 GB"),
      h("div", { class: "b7b-sp-rail" }, ...parts),
      h("div", { class: "b7b-sp-keys" }, ...keys));
    return [
      ...b7bIdeaHead("Mark in the bar what is bonsAI, what is the game, so the user know exactly whats taking up the memory and if they want to allocate more to bonsAI, they can"),
      b7bWrap(sketch), said,
      h("p", { class: "b7b-note" }, "The bar under the slider would show four parts with their sizes: bonsAI's AI, the game, Steam and the Deck, and what is free. Sizes are the Deck's own, with Deep Rock Galactic: Survivor running. The Deck's memory is shared, so “more for bonsAI” in practice means closing the game or using a smaller model; the bar could say so."),
    ];
  };
}

/* "Use a lighter model" beside "Ask anyway", in the same warning (words: ollama_memory_guard.py:227-230, as card 3).
   Speed is the question box's quick mode (src/features/ask/bar/askMode.ts), its green #4ade80; qwen2.5:1.5b is the
   smaller model the plugin already suggests for Speed (py_modules/backend/ask/ollama_stream_failures.py:79). */
function b7bLighterIdeaCard() {
  return () => {
    const warn = "Not enough free memory to start the AI. The Deck has about 6,601 MB free and the AI needs about 5,872 MB, so loading it would leave only about 729 MB (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
    const bubble = aBubble2([warn], { stopEach: false });
    const any = h("button", { type: "button", class: "b7b-any" }, "Ask anyway");
    const light = h("button", { type: "button", class: "b7b-any b7b-light" }, "Use a lighter model");
    const sub = h("span", { class: "b7b-light-sub" }, "Switches to Speed and answers with a smaller model.");
    bubble.insertBefore(h("div", { class: "b7b-foot b7b-foot2" }, any, light, sub), bubble.querySelector(".k2-bspeak"));
    const said = h("p", { class: "b7b-note b7b-said" }, "Tap either button.");
    const timers = [];
    const reset = () => { while (timers.length) clearTimeout(timers.pop()); light.textContent = "Use a lighter model"; delete light.dataset.busy; };
    any.addEventListener("click", () => { reset(); said.textContent = "“Ask anyway” is unchanged: it asks again with the usual model, even though memory is short."; });
    light.addEventListener("click", () => {
      reset();
      light.textContent = "Loading a lighter model…"; light.dataset.busy = "";
      said.textContent = "The question box switches to Speed, and the smaller model loads in place of the usual one…";
      timers.push(setTimeout(() => { reset(); said.textContent = "…and it answers. A smaller model needs much less memory, so it should fit beside the game, but that is not measured. Its answers are shorter and plainer."; }, 2200));
    });
    return [
      ...b7bIdeaHead("Add an option to switch to speed mode and load a lighter model to answer"),
      b7bWrap(h("div", { class: "qam b7b-mini" }, bubble)), said,
      h("p", { class: "b7b-note" }, "The warning's words are the Deck's of 23 November; “Ask anyway” stays as it is. One catch: the Deck has one model today, so a lighter one has to be downloaded first. The plugin already names qwen2.5:1.5b for Speed, about 1 GB to download on Ollama's site."),
    ];
  };
}

TABS.push({
  id: "ba108b", n: 2, name: "108b: before and after", stars: 1, wide: true,
  title: "108b, round 1: before and after",
  today: [
    "Round 1 of plan 108b is built. On the Ollama tab, the Keep models loaded slider has plain words, and a new bar under it shows how much memory the AI holds. A on the bar frees it.",
    "Behind it, the Deck's own AI now leaves by itself soon after a game starts and soon after an “Ask anyway” answer, and the warm-up keeps to the slider.",
    "Every word on an “after” panel is copied from the plugin as built. Numbers marked “measured” come from the Deck on 23 November.",
  ],
  deciding: [
    "Nothing to pick on this tab: it shows what changed. If something looks wrong or should change, leave a comment on that card.",
  ],
  howto: "Card 1 can be pressed: press Show me under a panel, or tap a panel and use the pad at the bottom of the page. On the After side, Down from the slider's knob reaches the memory bar and A frees it; the switches under it put the AI in memory, start an answer, or move the AI to a PC. Cards 2 to 4 are pictures. The two ideas at the end are sketches you can tap, not built.",
  options: [
    { id: "ollama", label: "1", title: "1. The Ollama tab: plainer words, and a memory bar",
      desc: "What you notice: the slider's text says what it does, and a thin bar under it shows how much memory the AI holds. A on the bar frees it.",
      build: b7bOllamaCard() },
    { id: "game", label: "2", title: "2. A game starting",
      desc: "What you notice: a game started soon after a question no longer has to squeeze in beside the AI. The first question after that starts a little slower.",
      build: b7bGameCard() },
    { id: "anyway", label: "3", title: "3. After “Ask anyway”",
      desc: "What you notice: after an answer you asked for anyway, the AI leaves within seconds instead of a minute.",
      build: b7bAskAnywayCard() },
    { id: "warm", label: "4", title: "4. The warm-up at start (Developer tab)",
      desc: "A switch most people never turn on. What changed: it now keeps to your “Keep models loaded” setting.",
      build: b7bWarmCard() },
    { id: "same", label: "5", title: "5. What did not change",
      desc: "So you know what to expect as before.",
      build: b7bSameCard() },
    { id: "idea-split", label: "Idea", group: "ideas", groupTitle: "Ideas for later: not built. Two of your notes ask for something new; these sketches keep the idea as a picture",
      title: "Idea: the bar shows what is bonsAI, what is the game, and what is free",
      desc: "From your note on card 2. Not built in this round.",
      build: b7bSplitIdeaCard() },
    { id: "idea-lighter", label: "Idea", group: "ideas", title: "Idea: “Use a lighter model” in the low-memory warning",
      desc: "From your note on card 3. Not built in this round.",
      build: b7bLighterIdeaCard() },
  ],
});
