/* ============================================================
   Board 7, tab 1 (plan 108b, calls b5 and b6): what the "Keep models loaded" row says.
   Drawn 2026-11-23 at tip 14d5033b6. Every word on a panel is the plugin's own, read that day, except the new
   words options A, B and C propose (B7K_NEW_HELP, B7K_FREE and its two results, and C's longer value):
     the four sections, their order and names   src/features/ai-connection/ollamaTabFolds.ts:32-35
     their summaries                            ollamaTabFolds.ts:72-86, folded-tabs/sectionSummary.ts (" · ")
     Custom timeouts and its "Default:" line    ai-connection/OllamaTab.tsx:315, 323-326 (60s and 180s:
                                                settings/bonsaiSettingsSchema.ts:264-265)
     the Keep models loaded row                 OllamaTab.tsx:351, its text ollamaTabFolds.ts:56
     the slider's own line and the value        SettingsTabOllamaKeepAliveSlider.tsx:96-97, ollamaKeepAlive.ts:59-73
     the strip and Open all at the list's end   OllamaTab.tsx:369-370, folded-tabs/FoldAllButton.tsx:51, 136
   Connection tuning is the tab's last section today (plan 107 moved AI models into the first one), so there is
   no section line under the row: Down from the knob goes to the Open all button (OllamaTab.foldedWalk.test.tsx:170).
   A row's longer text is not printed under it: the strip at the list's end shows it while the ring is on the
   row (folded-tabs/DenseRow.tsx, useHelpStrip.ts). So option A's longer text grows the strip, not the row.
   Every name here starts with b7k or B7K so it cannot clash with another tab's file.
   ============================================================ */

const B7K_STOPS = ["0", "15s", "30s", "1m", "2m", "3m", "5m", "15m", "30m", "45m", "60m", "120m", "240m"];
const B7K_START = 7; // 15m, as the plan's example has it
const B7K_ONE_MIN = 3; // the game rule: one minute, unless the slider is already shorter
const B7K_GAME = "Deep Rock Galactic: Survivor";
const B7K_HELP = "How long Ollama keeps the model in memory after a prompt (VRAM on the host).";
const B7K_NEW_HELP = "How long the AI stays in memory after an answer. Longer means the next answer starts sooner. While a game runs, the Deck's own AI is let go about a minute after each answer, and at once when a game starts.";
const B7K_FREE = "Free the AI's memory now";
const B7K_FREED = "Freed about 5.9 GB";
const B7K_NONE = "Nothing was loaded";
const B7K_SAY_MS = 2500;
const B7K_STEP_MS = 500;

/* One panel. `opt` is "today", "A", "B" or "C". `hear(said)` gets a plain line about what just happened. */
function b7kPanel(opt, hear) {
  const s = { idx: B7K_START, edit: false, game: false, loaded: true, open: true, saying: false };
  const help = opt === "A" || opt === "B" ? B7K_NEW_HELP : B7K_HELP;
  const timers = [];
  const tell = (t) => hear && hear(t);

  const holder = h("div", { style: "display:contents" });
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("dt", "b7k");
  const sc = h("div", { class: "dt-scroll scroll b7k-sc" });

  const line = (k, name, sum, open, last) => {
    const sumEl = h("span", { class: "b7k-ls" }, sum);
    const chev = h("span", { class: "b7k-lc", "aria-hidden": "true" }, open ? "▾" : "▸");
    const btn = h("button", { class: "b7k-line", type: "button", "data-stop": "", "data-k": k }, h("span", { class: "b7k-ln" }, name), sumEl, chev);
    const sec = h("div", { class: "b7k-sec" + (last ? " last" : ""), "data-open": open ? "true" : "false" }, btn);
    return { sec, btn, sumEl, chev };
  };
  const where = line("where", "AI & models", "Run AI on this Deck on · Start the AI with the Deck on", false);
  const kb = line("kb", "Knowledge base (offline)", "Use local knowledge base on", false);
  const reply = line("reply", "Reply style", "Balanced · Thinking: Off", false);
  const tuning = line("tuning", "Connection tuning", "", true, true);

  /* Custom timeouts: Steam's switch row, then its live line */
  const ct = h("button", { class: "b7k-tog", type: "button", "data-stop": "", "data-k": "ct" }, h("span", {}, "Custom timeouts"), h("span", { class: "t-sw" }));
  const def = h("div", { class: "b7k-def" }, "Default: ", h("span", { class: "w" }, "Warning 60s"), h("span", { class: "s" }, " | "), h("span", { class: "t" }, "Timeout 180s"));

  /* Keep models loaded: the slider's own line, the track box, and B's button */
  const chip = h("b", {});
  const head = h("div", { class: "b7k-head" }, "Keep models loaded: ", chip);
  const fill = h("div", { class: "b7k-fill" });
  const knob = h("button", { class: "b7k-knob", type: "button", "data-stop": "", "data-k": "knob", "data-start": "", "aria-label": "Keep models loaded slider" }, h("span", { class: "b7k-dot" }));
  const track = h("div", { class: "b7k-track" }, h("div", { class: "b7k-rail" }), fill, knob);
  const free = opt === "B" ? h("button", { class: "b7k-free", type: "button", "data-stop": "", "data-k": "free" }, B7K_FREE) : null;
  const row = h("div", { class: "b7k-row", "data-help": help, "data-help-label": "Keep models loaded" }, head, h("div", { class: "b7k-shell" }, track), free);
  const body = h("div", { class: "b7k-body" }, ct, def, row);
  tuning.sec.append(body);
  /* Open all and the strip are the last things in the scrolling list, not pinned over the pane: measured on the Deck
     2026-11-23 on both screens (workshop evidence plan108b-P108B-M-TAB-own.json and plan108b-P108B-M-TAB.json). They
     sit at the foot of the room under the last section (214 points, see 61-keepalive.css), the strip flush with the list's end and Open all 8
     above it; while the ring is on a row without longer text the strip is gone and Open all sits 8 above the end.
     The room grows if they ever need more than 120 points, so in this drawing they never cover the section. */
  const all = h("button", { class: "b7k-all", type: "button", "data-stop": "", "data-k": "all" }, h("i", { "aria-hidden": "true" }, "⊞"), "Open all");
  const stripL = h("span", { class: "b7k-strip-l" }), stripT = h("span", {});
  const strip = h("div", { class: "b7k-strip", hidden: true, "aria-live": "polite" }, stripL, stripT);
  const measure = h("div", { class: "b7k-strip measure", hidden: true, "aria-hidden": "true" }, h("span", { class: "b7k-strip-l" }, "Keep models loaded"), h("span", {}));
  const dock = h("div", { class: "b7k-dock" }, all, strip, measure);
  sc.append(where.sec, kb.sec, reply.sec, tuning.sec, h("div", { class: "b7k-tail" }, dock));
  holder.append(tabBar2(1), h("div", { class: "k2-gap" }), sc);

  /* ---------- drawing the values ---------- */
  const ruleShows = () => opt === "C" && s.game && s.idx > B7K_ONE_MIN;
  function paint() {
    const v = B7K_STOPS[s.idx];
    chip.replaceChildren(v, ruleShows() ? h("span", { style: "font-weight:400" }, ` · 1m while ${B7K_GAME} runs`) : "");
    const pct = (s.idx / (B7K_STOPS.length - 1)) * 100;
    fill.style.width = pct + "%";
    knob.style.left = pct + "%";
    knob.classList.toggle("edit", s.edit);
    tuning.sumEl.textContent = `Keep models loaded: ${v} · Custom timeouts off`;
    tuning.chev.textContent = s.open ? "▾" : "▸";
    tuning.sec.dataset.open = s.open ? "true" : "false";
    body.hidden = !s.open;
  }

  /* the strip shows the ringed row's longer text; then the list scrolls just enough to keep the ringed box whole in
     the pane. While the ring is anywhere in the Keep models loaded row, the box is the whole row (its line, the
     slider, and any button drawn in it), so a button under the slider is always seen with the knob. Measured from
     the boxes on screen, never from fixed sizes, so a taller font still fits. */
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
    const room = sc.clientHeight, pad = 6;
    if (bottom > sc.scrollTop + room - pad) sc.scrollTop = bottom - room + pad;
    if (top < sc.scrollTop + pad) sc.scrollTop = Math.max(0, top - pad);
  }
  root.addEventListener("ringmove", (e) => {
    if (e.detail.el !== knob && s.edit) { s.edit = false; paint(); }
    fit();
  });

  const step = (d) => {
    const n = Math.max(0, Math.min(B7K_STOPS.length - 1, s.idx + d));
    if (n === s.idx) return false;
    s.idx = n; paint(); return true;
  };

  /* B's button: the AI goes, the result shows for a moment, then the button comes back */
  function pressFree() {
    if (!free || s.saying) return;
    const freed = s.loaded;
    s.loaded = false; s.saying = true;
    free.textContent = freed ? B7K_FREED : B7K_NONE;
    free.dataset.said = freed ? "freed" : "none";
    tell(freed ? "The AI let go of its memory. The button comes back in a moment." : "Nothing was in memory, so nothing changed.");
    timers.push(setTimeout(() => { s.saying = false; free.textContent = B7K_FREE; delete free.dataset.said; root.dispatchEvent(new CustomEvent("b7kloaded")); }, B7K_SAY_MS));
    root.dispatchEvent(new CustomEvent("b7kloaded"));
  }
  if (free) free.addEventListener("click", pressFree);

  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (stop === knob && (key === "Left" || key === "Right")) {
      e.preventDefault();
      if (step(key === "Left" ? -1 : 1)) tell(`Keep models loaded: ${B7K_STOPS[s.idx]}.`);
      return;
    }
    if (key !== "A" || !stop) return;
    const k = stop.dataset.k;
    if (k === "knob") { e.preventDefault(); s.edit = !s.edit; paint(); tell(s.edit ? "The knob turns green: Left and Right move it." : "Back to the plain ring."); }
    else if (k === "free") { e.preventDefault(); pressFree(); }
    else if (k === "tuning") { e.preventDefault(); s.open = !s.open; paint(); fit(); tell(s.open ? "Connection tuning opened." : "Connection tuning closed."); }
    else if (k === "where" || k === "kb" || k === "reply") { e.preventDefault(); tell("That section is drawn shut here."); }
    else if (k === "ct") { e.preventDefault(); tell("Custom timeouts stays off in this drawing."); }
    else if (k === "all") { e.preventDefault(); tell("Open all would open the other three sections. They are not drawn here."); }
  });
  /* a tap on a line or a button is an A press; a tap on the track moves the knob there */
  for (const el of [where.btn, kb.btn, reply.btn, tuning.btn, ct, all]) el.addEventListener("click", (e) => { if (e.isTrusted) Deck.press(root, "A"); });
  const toX = (x) => {
    const r = track.getBoundingClientRect();
    const n = Math.round(Math.max(0, Math.min(1, (x - r.left) / r.width)) * (B7K_STOPS.length - 1));
    if (n !== s.idx) { s.idx = n; paint(); tell(`Keep models loaded: ${B7K_STOPS[s.idx]}.`); }
  };
  let dragging = false;
  track.addEventListener("pointerdown", (e) => { dragging = true; track.setPointerCapture(e.pointerId); toX(e.clientX); Deck.activate(root); Deck.setRing(root, knob, { scroll: false }); });
  track.addEventListener("pointermove", (e) => { if (dragging) toX(e.clientX); });
  track.addEventListener("pointerup", () => { dragging = false; });
  track.addEventListener("pointercancel", () => { dragging = false; });

  /* ---------- for the card ---------- */
  const api = {
    root, s, fit,
    setGame(on) { s.game = on; paint(); fit(); },
    setLoaded(on) { s.loaded = on; root.dispatchEvent(new CustomEvent("b7kloaded")); },
    reset() {
      while (timers.length) clearTimeout(timers.pop());
      Object.assign(s, { idx: B7K_START, edit: false, game: false, loaded: true, open: true, saying: false });
      if (free) { free.textContent = B7K_FREE; delete free.dataset.said; }
      paint();
      sc.scrollTop = 0;
      Deck.setRing(root, knob, { scroll: false });
      root.dispatchEvent(new CustomEvent("b7kloaded"));
    },
    /* Run keys one at a time; each item is a key name, or a function called at that moment */
    run(steps, done) {
      api.reset();
      Deck.activate(root);
      steps.forEach((k, i) => timers.push(setTimeout(() => {
        if (typeof k === "function") k(); else if (k) Deck.press(root, k);
        if (i === steps.length - 1 && done) done();
      }, B7K_STEP_MS * (i + 1))));
    },
    after(ms, fn) { timers.push(setTimeout(fn, ms)); },
    /* the strip's height with a text, in the panel's own points */
    stripFor(text) {
      measure.lastChild.textContent = text;
      measure.hidden = false;
      const px = measure.offsetHeight;
      measure.hidden = true;
      return px;
    },
    /* the slider's own line's height, with or without C's longer value */
    headFor(withRule) {
      const keep = s.game, keepIdx = s.idx;
      s.game = withRule; s.idx = withRule ? Math.max(s.idx, B7K_START) : s.idx;
      paint();
      const px = head.offsetHeight;
      s.game = keep; s.idx = keepIdx; paint();
      return px;
    },
  };
  root.b7k = api;
  paint();
  Deck.setRing(root, knob, { scroll: false });
  return root;
}

/* ---------- the card under each panel ---------- */
function b7kSwitch(label, on, onFlip) {
  const b = h("button", { type: "button", "aria-pressed": String(on) }, h("span", { class: "b7k-pill", "aria-hidden": "true" }), label);
  b.addEventListener("click", () => { const next = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(next)); onFlip(next); });
  return h("span", { class: "b7k-sw" }, b);
}
const b7kSet = (wrap, on) => wrap.firstChild.setAttribute("aria-pressed", String(on));

/* measure once the panel is on screen and Steam's font has loaded; again whenever the panel comes back into view */
function b7kWhenSeen(el, fn) {
  const go = () => { if (el.getClientRects().length && el.offsetHeight) fn(); };
  if (typeof IntersectionObserver !== "undefined") new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) go(); }).observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
}

function b7kCard(opt, cost) {
  return () => {
    const said = h("span", { class: "b7k-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const panel = b7kPanel(opt, tell);
    const api = panel.b7k;
    const ctl = h("div", { class: "b7k-ctl" });
    const show = h("button", { type: "button", class: "b7k-show" }, "▶ Show me");
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { api.reset(); tell("Back to the start: the ring is on the slider's knob."); });
    const out = [panel];
    b7kWhenSeen(panel, () => api.fit());

    if (opt === "today" || opt === "A") {
      show.addEventListener("click", () => {
        api.run([() => { Deck.setRing(panel, Deck.stops(panel)[0]); tell("The ring starts on the first section line. The strip is empty."); }, "Down", "Down", "Down", "Down", "Down",
          () => tell("On the slider's knob. As on the Deck, the strip with the longer text is below the screen at first…"), null, null, "Down", "Up"],
          () => tell("…one Down and one Up scroll it into view: the strip under Open all shows the row's longer text."));
      });
      ctl.append(show, again, said);
    }

    if (opt === "A") {
      const meas = h("p", { class: "b7k-meas" }, "Measuring…");
      b7kWhenSeen(panel, () => {
        const before = api.stripFor(B7K_HELP), after = api.stripFor(B7K_NEW_HELP);
        const lines = Math.round((after - before) / 15);
        meas.replaceChildren("This row grows by ", h("b", {}, "0"), " points: the longer text never sits under the row. The strip at the bottom of the panel shows it while the ring is on the slider, and that strip grows by about ",
          h("b", {}, String(after - before)), ` points (${lines} more ${lines === 1 ? "line" : "lines"}: ${before} points today, ${after} with the new words).`);
      });
      out.push(meas);
    }

    if (opt === "B") {
      const loaded = b7kSwitch("The AI is in memory", true, (on) => { api.setLoaded(on); tell(on ? "The AI is in memory again: the next press frees it." : "Nothing is in memory now: the next press says so."); });
      panel.addEventListener("b7kloaded", () => b7kSet(loaded, api.s.loaded));
      show.addEventListener("click", () => {
        api.run([() => tell("The ring is on the slider's knob."), "Down", () => tell("Down from the knob lands on the new button."), "A", null, null, null, null, null, "A"],
          () => {});
      });
      ctl.append(show, again, loaded, said);
    }

    if (opt === "C") {
      const game = b7kSwitch("A game is running", false, (on) => { api.setGame(on); tell(on ? `${B7K_GAME} started: the value says the one-minute rule.` : "The game closed: the value is the slider's own again."); });
      const flip = (on) => { b7kSet(game, on); api.setGame(on); };
      show.addEventListener("click", () => {
        api.run([() => { flip(false); tell("No game: the value is the slider's own."); }, null,
          () => { flip(true); tell(`${B7K_GAME} starts: the value changes by itself.`); }, null, null, null, null,
          () => { flip(false); tell("The game closes: the value goes back."); }]);
      });
      again.addEventListener("click", () => b7kSet(game, false));
      const meas = h("p", { class: "b7k-meas" }, "Measuring…");
      b7kWhenSeen(panel, () => {
        const plain = api.headFor(false), rule = api.headFor(true);
        meas.replaceChildren("While a game runs, this row grows by about ", h("b", {}, String(rule - plain)),
          " points: the longer value takes more lines. At one minute or less the value stays as it is, because the rule changes nothing then.");
      });
      ctl.append(show, again, game, said);
      out.push(meas);
    }

    out.splice(1, 0, ctl);
    out.push(h("p", { class: "b7k-cost" }, h("b", {}, "What it costs: "), cost));
    return out;
  };
}

TABS.push({
  id: "p108b", n: 1, name: "108b: Keep models loaded", stars: 1,
  title: "108b: what the Keep models loaded row says",
  today: [
    "On the Ollama tab, under Connection tuning, the Keep models loaded slider sets how long the AI stays in memory after an answer: 5 minutes as shipped, up to 4 hours.",
    "While a game runs, bonsAI quietly uses one minute instead on the Deck's own AI. The slider can say 15m while that happens. Nothing on screen says so.",
    "The row's longer text, shown in the strip at the bottom of the panel while the ring is on the slider, talks about “VRAM on the host”.",
  ],
  deciding: [
    "First: what the row says. Today's words; a plain line that names the game rule (A); or the value itself showing the rule while a game runs (C). A and C can go together.",
    "Second: whether to add a “Free the AI's memory now” button (B, drawn with A's words). The plan leans to not now: once this plan is built the Deck lets the AI go by itself when a game starts, and the slider's first stop already means “don't keep it”.",
  ],
  howto: "The easy way: press Show me under a panel and watch. To try it yourself, tap a panel, then use the pad at the bottom of the page. The white ring starts on the slider's knob: Left and Right move it, and the strip at the bottom shows the row's longer text. On B, press Down from the knob to reach the new button, then A. On C, flip “A game is running” under the panel. The other sections are drawn shut.",
  options: [
    { id: "today", label: "Today", today: true, title: "Today: the row as it is",
      desc: "For comparison. The slider starts at 15m. Its longer text shows in the strip at the bottom while the ring is on the knob.",
      build: b7kCard("today", "nothing changes.") },
    { id: "A", label: "A", title: "A plain line that names the game rule",
      desc: "The same row. Only the longer text in the strip changes: it says what the slider does, and what happens while a game runs.",
      build: b7kCard("A", "nothing new to press.") },
    { id: "B", label: "B", title: "A's line, plus a button that frees the memory now",
      desc: "A button under the slider lets the AI go at once. Press it once to see what it says; press it again to see what it says when nothing was loaded.",
      build: b7kCard("B", "one more stop for the D-pad on this tab; only for the AI on this Deck.") },
    { id: "C", label: "C", title: "The value shows the rule while a game runs",
      desc: "Today's longer text. While a game runs, the value beside the slider's name also says the one-minute rule, with the game's name.",
      build: b7kCard("C", "nothing new to press; the value changes by itself when a game starts.") },
  ],
});
