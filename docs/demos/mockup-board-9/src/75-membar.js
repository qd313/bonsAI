/* ============================================================
   Board 9, tab 5 (plan 110): the memory bar shows what is using the memory.
   Drawn 2026-12-05 on experimental at cb88ba1ea. Words that exist today are copied from the code:
     the bar's words                 src/features/ai-connection/useOllamaMemoryBar.ts:45-55 (MEMORY_BAR_WORDS):
                                     "AI in memory: ", "Nothing loaded", "Nothing was loaded", "Freeing memory…",
                                     "Freed " + size, " · next answer about 8 s slower"
     which words are bold, colours   OllamaMemoryBar.tsx:74-94 (#9ce7ff, #9fb7d5, #86efac)
     sizes: 6 gap + 33 button = 39   OllamaMemoryBar.tsx:14-16, 41-73; the fill out of 16 GB, useOllamaMemoryBar.ts:31-32
     sizes written as "5.9 GB"       useOllamaMemoryBar.ts:71-74 (one decimal)
     how long the words stay         useOllamaMemoryBar.ts:33-36 (2.5 s, 4 s); the fill empties over 700 ms (OllamaMemoryBar.tsx:44)
     the bar's strip text            ollamaTabFolds.ts:69 (OLLAMA_ROW_HELP.memoryBar), label "AI in memory"
     the slider's strip text         ollamaTabFolds.ts:66-67 (OLLAMA_ROW_HELP.keepAlive)
     the four sections and summaries ollamaTabFolds.ts:36-41, 102-119; folded-tabs/sectionSummary.ts (" · ")
     Custom timeouts, "Default:"     OllamaTab.tsx:320-334; 60 s and 180 s from settings/bonsaiSettingsSchema.ts:264-265
     the slider's line, 5m           SettingsTabOllamaKeepAliveSlider.tsx:96; ollamaKeepAlive.ts:39-54 (5m as shipped)
     the bar under the slider        OllamaTab.tsx:357-375 (only with "Run AI on this Deck" on)
     the room at the list's end      ollamaTabFolds.ts:89 (172 points), Open all from FoldAllButton.tsx
     the low-memory warning          py_modules/backend/ollama/ollama_memory_guard.py:219-231, with the Deck's numbers
                                     of 20 November beside God of War (board 8 tab 7): 3,871 MB free, 5,872 MB needed
     "Ask anyway"                    ChatTranscriptHintRows.tsx (plan 107)
   New words are the brief's (docs/planning/assets/110-mockup-briefs.md, tab 5). Two small pieces are this drawing's
   own, not the brief's: the key line under the small bar in the warning (call c4), and the stand-in box's words.
   The example sizes are the brief's (plan 108b's Deck readings, board 7's sketch); God of War's 8.1 GB is worked out
   from the warning's numbers (14.8 - 3.9 free - 2.8 for Steam and the Deck), not measured.
   Every name here starts with b9t5 / B9T5.
   ============================================================ */

const B9T5_TOTAL = 14.8;
const B9T5_FULL_GB = 16;            // today's bar: a share of 16 GB (useOllamaMemoryBar.ts:32)
const B9T5_TODAY_PX = 39;           // OllamaMemoryBar.tsx:14-16
const B9T5_GAME = "Deep Rock Galactic: Survivor";
const B9T5_BIG_GAME = "God of War";
const B9T5_WORDS = {
  label: "AI in memory",
  loaded: "AI in memory: ",
  none: "Nothing loaded",
  nothingWas: "Nothing was loaded",
  freeing: "Freeing memory…",
  freed: "Freed ",
  freedCost: " · next answer about 8 s slower",
};
const B9T5_BAR_HELP = "How much memory the AI is holding now. Press A to free it. The next answer then takes longer to start.";
const B9T5_KEEP_HELP = "How long the AI stays in memory after an answer. Longer means the next answer starts sooner. While a game runs, the Deck's own AI is let go about a minute after each answer, and at once when a game starts.";
const B9T5_WARN = "Not enough free memory to start the AI. The Deck has about 3,871 MB free and the AI needs about 5,872 MB, so loading it would use more than is free (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
const B9T5_TIP = "To give bonsAI more: close the game, or pick a smaller model.";
const B9T5_MS = { reply: 2300, freed: 4000, say: 2500, step: 600 };

/* the moments call c2 switches between, on cards A, B and C at once (and on Today, for comparison) */
const B9T5_MOMENTS = [
  { id: "game", label: "A game is running", parts: { ai: 5.9, game: 3.3, deck: 2.8, free: 2.8 } },
  { id: "nogame", label: "No game", parts: { ai: 5.9, game: 0, deck: 2.8, free: 6.1 } },
  { id: "none", label: "The AI is not loaded", parts: { ai: 0, game: 3.3, deck: 2.8, free: 8.7 } },
  { id: "freeing", label: "Freeing memory…", parts: { ai: 5.9, game: 3.3, deck: 2.8, free: 2.8 }, say: "freeing" },
  { id: "freed", label: "Freed 5.9 GB · next answer about 8 s slower", parts: { ai: 0, game: 3.3, deck: 2.8, free: 8.7 }, say: "freed", freedGb: 5.9 },
];
const B9T5 = { moment: "game", panels: new Set(), rows: new Set() };
const b9t5Moment = (id) => { const m = B9T5_MOMENTS.find((x) => x.id === id); return { parts: { ...m.parts }, say: m.say || null, freedGb: m.freedGb || 0 }; };
function b9t5SetMoment(id) {
  B9T5.moment = id;
  for (const p of B9T5.panels) p.setView(b9t5Moment(id));
  for (const r of B9T5.rows) r();
}

const b9t5Gb = (n) => n.toFixed(1) + " GB";
const b9t5B = (t, cls) => h("b", { class: cls || null }, t);

/* the parts of the bar, in order: the AI, the game (or one folded part), Steam and the Deck, free */
function b9t5PartList(v) {
  const P = v.parts;
  const out = [{ k: "ai", name: "bonsAI's AI", short: "AI", gb: P.ai, empty: v.say === "freeing" }];
  if (v.fold) out.push({ k: "deck", name: "Everything else", short: "everything else", gb: +(P.game + P.deck).toFixed(1) });
  else {
    if (P.game) out.push({ k: "game", name: v.gameName || B9T5_GAME, short: "game", gb: P.game });
    out.push({ k: "deck", name: "Steam and the Deck", short: "Steam and the Deck", gb: P.deck });
  }
  out.push({ k: "free", name: "Free", short: "free", gb: P.free });
  return out;
}

/* the words that stand in for the head line while a press is answered (today's words, today's colours) */
function b9t5PressWords(v) {
  if (v.say === "freeing") return [b9t5B(B9T5_WORDS.freeing)];
  if (v.say === "freed") return [b9t5B(B9T5_WORDS.freed + b9t5Gb(v.freedGb || 5.9), "b9t5-ok"), B9T5_WORDS.freedCost];
  if (v.say === "nothingWas") return [b9t5B(B9T5_WORDS.nothingWas, "b9t5-none")];
  return null;
}

/* draw the bar's insides for a look: "today", "A", "B" or "C" */
function b9t5Paint(bar, look, v) {
  const said = b9t5PressWords(v);
  if (look === "today") {
    const words = said || (v.parts.ai > 0 ? [B9T5_WORDS.loaded, b9t5B(b9t5Gb(v.parts.ai))] : [b9t5B(B9T5_WORDS.none)]);
    const fill = v.say || !v.parts.ai ? 0 : (v.parts.ai / B9T5_FULL_GB) * 100;
    bar.replaceChildren(h("span", {}, ...words),
      h("span", { class: "b9t5-rail1", "aria-hidden": "true" }, h("span", { class: "b9t5-fill1", style: `width:${fill}%` })));
    return;
  }
  const parts = b9t5PartList(v);
  const rail = h("span", { class: "b9t5-rail", "aria-hidden": "true" },
    ...parts.filter((p) => p.gb > 0).map((p) => h("span", { class: `b9t5-p b9t5-${p.k}${p.k === "ai" && p.empty ? " b9t5-empty" : ""}`, style: `width:${((p.gb / B9T5_TOTAL) * 100).toFixed(3)}%` })));
  if (look === "C") {
    const line = said || parts.flatMap((p, i) => [i ? " · " : "", h("span", { class: `b9t5-ci b9t5-${p.k}` }, h("i"), p.short + " ", b9t5B(p.gb > 0 ? p.gb.toFixed(1) : "0"))]).concat(" GB");
    bar.replaceChildren(rail, h("span", {}, ...line));
    return;
  }
  const used = +(B9T5_TOTAL - v.parts.free).toFixed(1);
  const head = said || ["Memory: ", b9t5B(used.toFixed(1)), " of 14.8 GB in use"];
  const key = h("span", { class: "b9t5-key" + (look === "B" ? " b9t5-two" : "") },
    ...parts.map((p) => h("span", { class: `b9t5-k b9t5-${p.k}` }, h("i"), h("span", { class: "b9t5-n" }, p.name),
      b9t5B(p.gb > 0 ? b9t5Gb(p.gb) : "0 GB"))));
  bar.replaceChildren(h("span", {}, ...head), rail, key);
}

/* measure once the panel is on screen and the font has loaded, and again whenever it comes back into view */
function b9t5WhenSeen(el, fn) {
  const go = () => { if (el.getClientRects().length && el.offsetHeight) fn(); };
  if (typeof IntersectionObserver !== "undefined") new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) go(); }).observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  setTimeout(go, 300);
}

/* ---------- one Ollama tab, open at Connection tuning, with the bar under the Keep models loaded slider ---------- */
function b9t5Panel({ look, view, tell, extra = null, follow = false }) {
  const say = (t) => tell && tell(t);
  const holder = h("div", { style: "display:contents" });
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("dt", "b9t5");
  const sc = h("div", { class: "dt-scroll scroll b9t5-sc" });

  const line = (k, name, sum, open, last) => {
    const btn = h("button", { class: "b9t5-line", type: "button", "data-stop": "", "data-k": k },
      h("span", { class: "b9t5-ln" }, name), h("span", { class: "b9t5-ls" }, sum), h("span", { class: "b9t5-lc", "aria-hidden": "true" }, open ? "▾" : "▸"));
    return { sec: h("div", { class: "b9t5-sec" + (last ? " b9t5-last" : ""), "data-open": open ? "true" : "false" }, btn), btn };
  };
  const where = line("where", "AI & models", "Run AI on this Deck on · Start the AI with the Deck on", false);
  const kb = line("kb", "Knowledge base (offline)", "Use local knowledge base on", false);
  const reply = line("reply", "Reply style", "Balanced · Thinking: Off", false);
  const tuning = line("tuning", "Connection tuning", "Keep models loaded: 5m · Custom timeouts off", true, true);

  const ct = h("button", { class: "b9t5-tog", type: "button", "data-stop": "", "data-k": "ct" }, h("span", {}, "Custom timeouts"), h("span", { class: "t-sw" }));
  const def = h("div", { class: "b9t5-def" }, "Default: ", h("span", { class: "b9t5-w" }, "Warning 60s"), h("span", { class: "b9t5-s" }, " | "), h("span", { class: "b9t5-t" }, "Timeout 180s"));
  const pct = (6 / 12) * 100; // 5m is the 7th of 13 stops
  const knob = h("button", { class: "b9t5-knob", type: "button", "data-stop": "", "data-k": "knob", "data-start": "", style: `left:${pct}%`, "aria-label": "Keep models loaded slider" }, h("span", { class: "b9t5-dot" }));
  const shell = h("div", { class: "b9t5-shell" }, h("div", { class: "b9t5-track" }, h("div", { class: "b9t5-trail" }), h("div", { class: "b9t5-tfill", style: `width:${pct}%` }), knob));

  const bar = h("button", { class: "b9t5-mem" + (look === "C" ? " b9t5-c" : ""), type: "button", "data-stop": "", "data-k": "bar", "aria-label": "The memory bar. A frees the AI's memory." });
  const barRow = h("div", { class: "b9t5-gap", "data-help": B9T5_BAR_HELP, "data-help-label": B9T5_WORDS.label }, bar);
  const block = h("div", { class: "b9t5-block" }, barRow);
  const row = h("div", { class: "b9t5-row", "data-help": B9T5_KEEP_HELP, "data-help-label": "Keep models loaded" },
    h("div", { class: "b9t5-head" }, "Keep models loaded: ", h("b", {}, "5m")), shell, block);
  tuning.sec.append(h("div", { class: "b9t5-body" }, ct, def, row));

  const all = h("button", { class: "b9t5-all", type: "button", "data-stop": "", "data-k": "all" }, h("i", { "aria-hidden": "true" }, "⊞"), "Open all");
  const stripL = h("span", { class: "b9t5-strip-l" }), stripT = h("span", {});
  const strip = h("div", { class: "b9t5-strip", hidden: true, "aria-live": "polite" }, stripL, stripT);
  /* the dock (Open all, then the strip) is drawn over the pane's bottom, as the plugin draws it today
     (folded-tabs/foldedTabs.ts, "The dock"); the room at the list's end lets the last rows scroll up clear of it */
  const dock = h("div", { class: "b9t5-dock" }, all, strip);
  sc.append(where.sec, kb.sec, reply.sec, tuning.sec, h("div", { class: "b9t5-tail" }));
  holder.append(tabBar2(1), h("div", { class: "k2-gap" }), sc, dock);

  /* the strip shows the ringed row's longer text; the list scrolls just enough to keep the ringed box whole
     (while the ring is in the Keep models loaded row, the box is the whole row: the slider and the bar together) */
  function fit() {
    const el = Deck.current(root);
    const host = el && el.closest("[data-help]");
    if (host) { stripL.textContent = host.dataset.helpLabel; stripT.textContent = host.dataset.help; strip.hidden = false; }
    else strip.hidden = true;
    if (!el || !sc.contains(el)) return;
    const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;
    const sr = sc.getBoundingClientRect();
    if (!sr.height) return;
    const er = (row.contains(el) ? row : el).getBoundingClientRect();
    const top = (er.top - sr.top) / z + sc.scrollTop, bottom = (er.bottom - sr.top) / z + sc.scrollTop;
    const room = sc.clientHeight - dock.offsetHeight, pad = 6;
    if (bottom > sc.scrollTop + room - pad) sc.scrollTop = bottom - room + pad;
    if (top < sc.scrollTop + pad) sc.scrollTop = Math.max(0, top - pad);
  }
  root.addEventListener("ringmove", fit);

  /* the bar's own press: A frees the AI, as today */
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const stop = () => { while (timers.length) clearTimeout(timers.pop()); };
  let base = view, local = null, busy = false;
  const cur = () => local || base;
  const draws = [];
  function draw() { b9t5Paint(bar, look, cur()); fit(); for (const fn of draws) fn(); }
  const freedOf = (v) => ({ ...v, parts: { ...v.parts, ai: 0, free: +(v.parts.free + v.parts.ai).toFixed(1) }, freedGb: v.parts.ai });
  function press() {
    const v = cur();
    if (busy || v.say) return;
    busy = true;
    if (v.parts.ai > 0) {
      local = { ...v, say: "freeing" }; draw();
      say("A on the bar: the words change at once to “Freeing memory…”, and the AI's part empties.");
      later(B9T5_MS.reply, () => {
        local = { ...freedOf(v), say: "freed" }; draw();
        say("The AI is let go. Its memory is free now, and the line says what that costs. It stays for 4 seconds.");
        later(B9T5_MS.freed, () => { local = { ...freedOf(v), say: null }; busy = false; draw(); say("Back to the plain bar, with the AI not loaded. Start again puts it back."); });
      });
    } else {
      local = { ...v, say: "nothingWas" }; draw();
      say("Nothing was in memory, so the bar says so for 2.5 seconds.");
      later(B9T5_MS.say, () => { local = null; busy = false; draw(); });
    }
  }
  bar.addEventListener("click", press);

  const plain = { where: "That section is drawn shut here.", kb: "That section is drawn shut here.", reply: "That section is drawn shut here.",
    tuning: "Connection tuning stays open in this drawing.", ct: "Custom timeouts stays off in this drawing.",
    knob: "The slider is not part of this choice. Down from it reaches the memory bar.", all: "Open all would open the other three sections. They are not drawn here." };
  for (const el of [where.btn, kb.btn, reply.btn, tuning.btn, ct, knob, all]) el.addEventListener("click", () => say(plain[el.dataset.k]));

  const api = {
    root, bar, block, row, sc, fit, draws, stop,
    setView(v) { stop(); base = v; local = null; busy = false; draw(); },
    reset() { stop(); local = null; busy = false; draw(); sc.scrollTop = 0; Deck.setRing(root, knob, { scroll: false }); fit(); },
    run(steps, done) {
      api.reset();
      Deck.activate(root);
      steps.forEach((k, i) => timers.push(setTimeout(() => {
        if (typeof k === "function") k(); else if (k) Deck.press(root, k);
        if (i === steps.length - 1 && done) done();
      }, B9T5_MS.step * (i + 1))));
    },
    later,
  };
  if (extra) extra(api, barRow, say);
  if (follow) { B9T5.panels.add(api); base = b9t5Moment(B9T5.moment); }
  root.b9t5 = api;
  draw();
  Deck.setRing(root, knob, { scroll: false });
  b9t5WhenSeen(root, fit);
  return root;
}

/* ---------- pieces under a panel ---------- */
const b9t5Sug = (why) => h("p", { class: "b9t5-sug" }, h("span", { class: "b9t5-sugmark" }, "suggested"), why);
const b9t5Look = (t) => h("p", { class: "b9t5-look" }, h("b", {}, "Look for: "), t);
function b9t5Said() {
  const said = h("span", { class: "b9t5-said", "aria-live": "polite" });
  return { said, tell: (t) => { said.textContent = t || ""; } };
}
/* the height line: the bar (and anything drawn with it) as the page measures it, beside today's 39 */
function b9t5Meas(api, what) {
  const p = h("p", { class: "b9t5-meas", "data-b9t5-meas": what }, "Measuring…");
  const go = () => {
    const px = api.block.offsetHeight;
    if (!px) return;
    p.dataset.px = String(px);
    p.replaceChildren(what === "today" ? "Today's bar: " : "This look: ", h("b", {}, px + " points"), " tall",
      what === "today" ? ` (the plugin's own sizes add up to ${B9T5_TODAY_PX}).` : `, against today's ${B9T5_TODAY_PX}.`);
  };
  api.draws.push(() => requestAnimationFrame(go));
  b9t5WhenSeen(api.root, go);
  return p;
}
/* the row of moments (call c2); every copy of it stays in step */
function b9t5MomentRow() {
  const btns = B9T5_MOMENTS.map((m) => {
    const b = h("button", { type: "button", "aria-pressed": String(m.id === B9T5.moment) }, m.label);
    b.addEventListener("click", () => b9t5SetMoment(m.id));
    return [m.id, b];
  });
  B9T5.rows.add(() => { for (const [id, b] of btns) b.setAttribute("aria-pressed", String(id === B9T5.moment)); });
  return h("div", { class: "b9t5-moments", role: "group", "aria-label": "Show another moment" },
    h("span", {}, "Show another moment (changes the Today, A, B and C panels together):"), ...btns.map((x) => x[1]));
}
const b9t5Wait = (n) => Array(n).fill(null);

/* ---------- call c1: the look ---------- */
function b9t5LookCard(look, sug, lookFor) {
  return () => {
    const s = b9t5Said();
    const panel = b9t5Panel({ look, view: b9t5Moment("game"), tell: s.tell, follow: true });
    const api = panel.b9t5;
    const show = h("button", { type: "button", class: "b9t5-show" }, "▶ Show me");
    const again = h("button", { type: "button" }, "Start again");
    show.addEventListener("click", () => api.run([
      () => s.tell("The ring is on the slider's knob."),
      "Down", () => s.tell("Down from the knob lands on the bar. The whole bar is one button."), null,
      "A", ...b9t5Wait(12)], () => s.tell("That is a press on the bar. Try the moments below, or tap the bar yourself.")));
    again.addEventListener("click", () => { api.reset(); s.tell("Back to the start: the ring is on the slider's knob."); });
    return [
      sug ? b9t5Sug(sug) : null,
      panel,
      h("div", { class: "b9t5-ctl" }, show, again, s.said),
      b9t5MomentRow(),
      b9t5Meas(api, look === "today" ? "today" : look),
      b9t5Look(lookFor),
    ];
  };
}

/* ---------- call c2: the game's part when game details are off ---------- */
function b9t5FoldCard(fold, sug, lookFor) {
  return () => {
    const s = b9t5Said();
    const v = { ...b9t5Moment("game"), fold, gameName: fold ? null : "A game" };
    const panel = b9t5Panel({ look: "B", view: v, tell: s.tell });
    const api = panel.b9t5;
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { api.reset(); s.tell("Back to the start."); });
    return [
      sug ? b9t5Sug(sug) : null,
      panel,
      h("div", { class: "b9t5-ctl" }, again, s.said),
      b9t5Meas(api, fold ? "c2-A" : "c2-B"),
      b9t5Look(lookFor),
    ];
  };
}

/* ---------- call c3: "give more to bonsAI" ---------- */
const B9T5_SHORT = { parts: { ai: 0, game: 8.1, deck: 2.8, free: 3.9 }, say: null, gameName: B9T5_BIG_GAME };
function b9t5MoreCard(kind, sug, lookFor) {
  return () => {
    const s = b9t5Said();
    const extra = kind === "today" ? null : (api, barRow, say) => {
      barRow.append(h("div", { class: "b9t5-tip" }, B9T5_TIP));
      if (kind !== "B") return;
      const pick = h("button", { class: "b9t5-pick", type: "button", "data-stop": "", "data-k": "pick" }, "Pick a smaller model");
      barRow.append(pick);
      const close = h("button", { class: "b9t5-close", type: "button", "data-stop": "" }, "Close");
      const scrim = h("div", { class: "b9t5-scrim", hidden: true }, h("div", { class: "b9t5-box", role: "dialog", "aria-label": "Stand-in for the AI models box" },
        h("div", { class: "b9t5-box-t" }, "AI models"),
        h("div", { class: "b9t5-box-m" }, "A stand-in: the AI models box opens here, as it does from the AI & models section today. It lists the models on this Deck and smaller ones to download. Not drawn on this board."),
        close));
      api.root.querySelector(".qam").append(scrim);
      const open = () => { scrim.hidden = false; api.sc.classList.add("is-gone"); Deck.setRing(api.root, close, { scroll: false }); say("The AI models box opens. Close (or B) brings you back to the button."); };
      const shut = () => { if (scrim.hidden) return; scrim.hidden = true; api.sc.classList.remove("is-gone"); Deck.setRing(api.root, pick, { scroll: false }); say("Back on the Ollama tab, the ring on “Pick a smaller model”."); };
      pick.addEventListener("click", open);
      close.addEventListener("click", shut);
      api.root.addEventListener("deckkey", (e) => { if (e.detail.key === "B" && !scrim.hidden) { e.preventDefault(); shut(); } });
      const baseReset = api.reset;
      api.reset = () => { scrim.hidden = true; api.sc.classList.remove("is-gone"); baseReset(); };
    };
    const panel = b9t5Panel({ look: "B", view: { ...B9T5_SHORT, parts: { ...B9T5_SHORT.parts } }, tell: s.tell, extra });
    const api = panel.b9t5;
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { api.reset(); s.tell("Back to the start: the ring is on the slider's knob."); });
    const ctl = h("div", { class: "b9t5-ctl" });
    if (kind === "B") {
      const show = h("button", { type: "button", class: "b9t5-show" }, "▶ Show me");
      show.addEventListener("click", () => api.run([() => s.tell("The ring is on the slider's knob."), "Down",
        () => s.tell("Down reaches the bar first. A here would still free the AI's memory, as today."), null, "Down",
        () => s.tell("One more Down reaches the new button."), null, "A", ...b9t5Wait(4), "B"], () => {}));
      ctl.append(show);
    }
    ctl.append(again, s.said);
    return [
      sug ? b9t5Sug(sug) : null,
      panel, ctl,
      b9t5Meas(api, "c3-" + kind),
      h("p", { class: "b9t5-plain" }, "bonsAI cannot take memory from a running game. Only closing the game, or a smaller AI model, makes more room."),
      b9t5Look(lookFor),
    ];
  };
}

/* ---------- call c4: the same bar inside the low-memory warning ---------- */
function b9t5WarnBar() {
  const P = B9T5_SHORT.parts, pc = (gb) => ((gb / B9T5_TOTAL) * 100).toFixed(3) + "%";
  const part = (k, gb) => h("span", { class: `b9t5-p b9t5-${k}`, style: `width:${pc(gb)}` });
  /* the rail is 85% of the line, so the AI's need, drawn from where free memory starts, ends past the rail inside the bubble */
  const rail = h("div", { class: "b9t5-wrail", style: "width:85%", "aria-hidden": "true" }, part("game", P.game), part("deck", P.deck), part("free", P.free),
    h("span", { class: "b9t5-need", style: `left:${pc(P.game + P.deck)};width:${pc(5.9)}` }));
  const k = (cls, name, gb) => h("span", { class: `b9t5-ci ${cls}` }, h("i"), name + " ", b9t5B(gb));
  return h("div", { class: "b9t5-wbar" }, rail,
    h("div", { class: "b9t5-wkey" }, k("b9t5-game", B9T5_BIG_GAME, "8.1"), k("b9t5-deck", "Steam and the Deck", "2.8"), k("b9t5-free", "free", "3.9"),
      k("b9t5-needk", "the AI needs", "5.9 GB")));
}
function b9t5WarnCard(withBar, sug, lookFor) {
  return () => {
    const s = b9t5Said();
    const words = h("p", {}, B9T5_WARN);
    const mini = withBar ? b9t5WarnBar() : null;
    const warn = aBubble2(withBar ? [mini, words] : [words], { stopEach: false });
    const any = h("button", { class: "b9t5-any", type: "button", "data-stop": "" }, "Ask anyway");
    warn.insertBefore(h("div", { class: "b9t5-foot" }, any), warn.querySelector(".k2-bspeak"));
    const turn = h("div", { class: "k2-turn" }, qBubble2("How do I beat the Valkyrie Queen?", { stop: false }), warn);
    const dockEl = dock2({ game: B9T5_BIG_GAME });
    dockEl.field.setAttribute("data-start", "");
    const body = mainTab2({ transcript: [turn], chatName: "God of War help", dockEl });
    const root = deckFrame({ body, header: false });
    root.classList.add("b9t5");
    const toBottom = () => requestAnimationFrame(() => { body.scroller.scrollTop = body.scroller.scrollHeight; });
    toBottom();
    b9t5WhenSeen(root, toBottom);
    Deck.setRing(root, dockEl.field, { scroll: false });
    root.addEventListener("deckkey", (e) => {
      if (e.detail.key === "Up" && e.detail.stop === dockEl.field) { e.preventDefault(); Deck.setRing(root, any); }
    });
    any.addEventListener("click", () => s.tell("“Ask anyway” asks again with the usual model, as today. Nothing about it changes here."));
    const out = [sug ? b9t5Sug(sug) : null, root];
    if (withBar) {
      const meas = h("p", { class: "b9t5-meas", "data-b9t5-meas": "c4-now" }, "Measuring…");
      b9t5WhenSeen(root, () => {
        const px = mini.offsetHeight + (parseFloat(getComputedStyle(mini).marginBottom) || 0);
        if (!px) return;
        meas.dataset.px = String(Math.round(px));
        meas.replaceChildren("The small bar makes the warning ", h("b", {}, Math.round(px) + " points"), " taller.");
      });
      out.push(meas);
    }
    out.push(h("div", { class: "b9t5-ctl" }, s.said), b9t5Look(lookFor));
    return out;
  };
}

TABS.push({
  id: "p110-t5", n: 5, name: "The memory bar", stars: 1, wide: true,
  title: "The memory bar shows what is using the memory",
  today: [
    "On the Ollama tab, under the Keep models loaded slider, a thin bar says how much memory bonsAI's AI holds: “AI in memory: 5.9 GB”. Press A on it and the AI lets its memory go.",
    "It says nothing about the game, or about Steam and the Deck, or how much is free. You cannot tell what is taking the memory.",
    "The bar is shown only while the AI runs on this Deck.",
  ],
  deciding: [
    "(c1) How the bar looks: today's thin bar, or a bar in four colours with a key (A: four rows, B: two columns, C: one line).",
    "(c2) No pick for the moments row. One pick below it: what the game's part is called when you have turned off game details.",
    "(c3) When there is not enough free memory for the AI: say what helps, and maybe add a button. bonsAI cannot take memory from a running game.",
    "(c4) Whether the low-memory warning in the chat gets the same small bar now, or later.",
  ],
  howto: "Each panel can be tapped. The ring starts on the slider's knob; Down reaches the memory bar, and A (or a tap on the bar) frees the AI's memory, as today. Under the first four panels, the moment buttons switch them all at once: a game running, no game, the AI not loaded, and the two lines a press shows. Show me plays the presses. No keyboard? Tap a panel and use the pad at the bottom of the page. Example sizes: bonsAI's AI 5.9 GB, Deep Rock Galactic: Survivor 3.3 GB, Steam and the Deck 2.8 GB, free 2.8 GB, of 14.8 GB.",
  options: [
    { id: "c1-today", label: "Today", today: true, group: "c1", groupTitle: "(c1) How the bar looks",
      title: "Today: “AI in memory: 5.9 GB” and a thin bar",
      desc: "What the plugin shows now: one line and a thin bar in one colour, a share of 16 GB.",
      build: b9t5LookCard("today", null, "the bar says only what the AI holds. The game and the free memory are not there.") },
    { id: "c1-A", label: "A", group: "c1",
      title: "A head line, a bar in four colours, and a key of four rows",
      desc: "“Memory: 12.0 of 14.8 GB in use”, a thicker bar split into the AI, the game, Steam and the Deck, and free, then one row per part with its colour, name and size.",
      build: b9t5LookCard("A", null, "every part has a row of its own, easy to read, but the bar is the tallest of the three.") },
    { id: "c1-B", label: "B", group: "c1",
      title: "The same, with the key in two columns of two",
      desc: "The same head line and bar. The key takes two rows instead of four. A long name is cut to fit on one line; its size always shows.",
      build: b9t5LookCard("B", "Shows every part with its name and size, and stays shorter than A.", "whether two columns still read easily, and the long game name cut short.") },
    { id: "c1-C", label: "C", group: "c1",
      title: "The bar and one line of sizes",
      desc: "No head line and no key: the bar, then “AI 5.9 · game 3.3 · Steam and the Deck 2.8 · free 2.8 GB”.",
      build: b9t5LookCard("C", null, "the shortest of the three. The game is called just “game”.") },

    { id: "c2-A", label: "A", group: "c2", groupTitle: "(c2) With “Read game & screenshot context” off, or under the Kids lock",
      title: "The game is folded in: “Everything else 6.1 GB”",
      desc: "Drawn on look B with a game running. The game and Steam and the Deck become one grey part. Nothing on the bar says a game is running. Today's bar shows only the AI either way.",
      build: b9t5FoldCard(true, "With game details off, the bar does not even hint that a game is running.", "three parts instead of four, and no game name anywhere.") },
    { id: "c2-B", label: "B", group: "c2",
      title: "The game's part stays, named only “A game”",
      desc: "Drawn on look B with a game running. The game's part keeps its colour and size, but not its name.",
      build: b9t5FoldCard(false, null, "you still see how much the game takes, without its name.") },

    { id: "c3-today", label: "Today", today: true, group: "c3", groupTitle: "(c3) “Give more to bonsAI”: when free memory is less than the AI needs",
      title: "Today: nothing more",
      desc: "Drawn on look B with God of War running and the AI not loaded: 3.9 GB free, and the AI needs about 5.9 GB. The bar shows it, and says nothing about what helps.",
      build: b9t5MoreCard("today", null, "the bar shows the game is big and little is free, but not what you can do.") },
    { id: "c3-A", label: "A", group: "c3",
      title: "One line under the bar",
      desc: "“To give bonsAI more: close the game, or pick a smaller model.” Shown only when free memory is less than the AI needs.",
      build: b9t5MoreCard("A", "Says what helps in one line, and adds nothing new to press.", "one more line under the bar, and still one stop for the D-pad.") },
    { id: "c3-B", label: "B", group: "c3",
      title: "The line, and a button “Pick a smaller model”",
      desc: "The same line, plus a button that opens the AI models box. Down from the bar reaches it.",
      build: b9t5MoreCard("B", null, "one more stop for the D-pad, and a taller row. The box itself is a stand-in here.") },

    { id: "c4-later", label: "Later", today: true, group: "c4", groupTitle: "(c4) The same bar inside the low-memory warning",
      title: "Later: the warning stays as today, for now",
      desc: "The warning in the chat, word for word as the Deck showed it beside God of War. Build the bar in it in a later round, if at all.",
      build: b9t5WarnCard(false, "The warning already names what helps; the bar on the Ollama tab comes first.", "the words alone say how much is free and what the AI needs.") },
    { id: "c4-now", label: "Now", group: "c4",
      title: "Build now: a small four-colour bar above the warning's words",
      desc: "The same warning, with a small bar of the Deck's memory on top: God of War, Steam and the Deck, free, and a dashed outline for what the AI needs. The outline runs past the free part, so you see why it does not fit. The key line under the bar is this drawing's own.",
      build: b9t5WarnCard(true, null, "whether the picture makes the warning quicker to understand, and how much taller it gets.") },
  ],
});
