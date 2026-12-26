/* ============================================================
   Board 10, tab 3 (plan 111): the download bar at the foot of the panel, when it comes and when it goes.
     h1  arriving: switching to Main during a download, the bar shows about 130 ms after Main is drawn, so the
         question box sits low for a moment and then jumps up 56 points.
     h2  leaving: after "Download cancelled" the bar stays about 4 seconds.
   Both are motion, so every card has "Show me" and a slow-motion switch (five times slower).
   Words and sizes copied from the code (experimental, f8bb8a102, 2026-12-14):
     the bar, its parts, 56 points          src/features/downloads/JobBar.tsx, jobLook.ts (JOB_BAR_HEIGHT_PX)
     the card, 110 points                   src/features/downloads/JobCard.tsx, jobLook.ts (JOB_CARD_HEIGHT_PX)
     4 seconds                              src/features/downloads/runningJobs.ts, RESULT_MS = 4000
     the update's title and lines           src/features/ai-connection/ollamaSetupJob.ts (TITLES, pullLines), from the
                                            installer's own example line "43% 1.3 GB/3.2 GB 25 MB/s 1m10s"
     the sites line                         sitesLine() in siteLine.ts, worked out for the five Ollama sites
     the library's titles and result        src/features/knowledge-library/knowledgeLibraryJob.ts (face, result)
     "AI & models", the two switches,       the Ollama tab as the Deck read it (plan109-P109-P-AI-ON-PC-01.json) and
       "AI models"                          OllamaWhereAiRunsSection.tsx
   Measured on the Deck (workshop test-evidence): plan109-P107-FW-LATE-WATCHERS-01.json (LB at frame 270, bar at frame
   275, about 130 ms; the question box's top 380.3 then 324.3) and plan109-P105-JOB-CARD-ELSEWHERE-01.json (the
   cancelled words stayed 4.0 s; afterwards the ring sat on Ask).
   Examples, not from the code: the library's "43% · 62 of 148 MB" (board 5's drawing), and how long "Stopping"
   lasts (0.8 s here; on the Deck it depends on the download).
   Every name here starts with hb / HB so it cannot clash with another tab's file.
   ============================================================ */

const HB_LATE_MS = 130;
const HB_SLOW = 5;
const HB_STOP_MS = 800;
const HB_RESULT_MS = { "h2-today": 4000, "h2-A": 2000, "h2-B": 4000 };
const HB_CHAT = "Hollow Knight help";
const HB_UPDATE = {
  title: "Updating AI & models", stoppingTitle: "Stopping the update",
  line1: "Downloading model 1 of 2 · gemma4:e2b-it-qat", line2: "1.3 GB of 3.2 GB · 25 MB/s · about 1m10s left",
  sites: "From ollama.com, github.com and 3 more", fraction: 0.215,
};
const HB_LIB = { title: "Downloading the library", stoppingTitle: "Stopping the download", barLine: "43% · 62 of 148 MB", fraction: 0.43 };
const HB_LIB_DONE = { tone: "quiet", title: "Library download cancelled", sentence: "Download cancelled. Nothing was installed — start it again whenever you like." };

const hbZoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;
/* timers that can all be stopped at once; `scale` stretches every wait (slow motion) */
function hbTimers(scale = () => 1) {
  const list = [];
  return {
    at(ms, fn) { list.push(setTimeout(fn, ms * scale())); },
    stop() { while (list.length) clearTimeout(list.pop()); },
  };
}
const hbSug = (why) => h("p", { class: "hb-sug" }, h("span", { class: "hb-sug-mark" }, "suggested"), why);
const hbNote = (...t) => h("p", { class: "hb-note-p" }, ...t);
const hbWatch = (t) => h("p", { class: "hb-watch" }, t);

/* ---------- the plugin's pieces ---------- */
function hbCardEl(face, onCancel) {
  const cancel = h("button", { class: "hb-cancel", type: "button", "data-stop": "", "data-stopping": "false", "aria-label": "Cancel local Ollama setup" }, "Cancel");
  cancel.addEventListener("click", onCancel);
  const card = h("div", { class: "hb-card", "aria-live": "polite" },
    h("div", { class: "hb-chead" }, h("span", { class: "hb-ctitle" }, face.title), cancel),
    h("div", { class: "hb-cbar", "aria-hidden": "true" }, h("span", { class: "hb-fill", style: `width:${Math.round(face.fraction * 1000) / 10}%` })),
    h("div", { class: "hb-zone" }, h("div", { class: "hb-z1" }, face.line1), h("div", { class: "hb-z2" }, face.line2), h("div", { class: "hb-z3" }, face.sites)));
  card.cancel = cancel;
  return card;
}
function hbBarRun(face, stopping, onCancel) {
  const cancel = h("button", { class: "hb-cancel", type: "button", "data-stop": "", "data-stopping": stopping ? "true" : "false", "aria-label": "Cancel: " + face.title },
    stopping ? "Stopping" : "Cancel");
  cancel.addEventListener("click", onCancel);
  const bar = h("div", { class: "hb-bar", "data-tone": "run", "aria-live": "polite" },
    h("div", { class: "hb-row" }, h("span", { class: "hb-spin", "aria-hidden": "true" }), h("span", { class: "hb-title" }, stopping ? face.stoppingTitle : face.title), cancel),
    h("div", { class: "hb-line" }, face.barLine || face.line1),
    h("div", { class: "hb-prog", "aria-hidden": "true" }, h("span", { class: "hb-fill", style: `width:${Math.round(face.fraction * 1000) / 10}%` })));
  bar.cancel = cancel;
  return bar;
}
function hbBarResult(r) {
  return h("div", { class: "hb-bar", "data-tone": r.tone, "aria-live": "polite" },
    h("div", { class: "hb-row" }, h("span", { class: "hb-mark", "aria-hidden": "true" }, r.tone === "ok" ? "✓" : "✕"), h("span", { class: "hb-title" }, r.title)),
    h("div", { class: "hb-line" }, r.sentence));
}

/* ---------- one panel: the Ollama tab and the Main tab, with the bar at the foot ----------
   kind: "h1-today" | "h1-A" | "h2-today" | "h2-A" | "h2-B".
   ui: { tell(text), read(...nodes), slow() -> bool, step(i) } */
function hbPanel(kind, ui) {
  const speed = () => (ui.slow() ? HB_SLOW : 1);
  const T = hbTimers(speed);
  const holder = h("div", { style: "display:contents" });
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("hb");
  const qam = $(".qam", root);
  const s = { view: "", bar: null, resultAt: 0, resultSpeed: 1, raf: 0, pressAfter: null };
  let dockEl = null, barEl = null, card = null, was = null;

  const notPart = () => ui.tell("Not part of this drawing. Press Start again to go back.");
  function mainView() {
    const sc = h("div", { class: "scroll k2-scroll" }, h("div", { class: "k2-turn" }, qBubble2(SAMPLE.q, { stop: false }), aBubble2(SAMPLE.a, { stopEach: false })));
    dockEl = dock2({ game: "No game", mode: "Strategy" });
    dockEl.field.addEventListener("click", () => ui.tell("On the Deck, A here opens the keyboard to type a question."));
    for (const b of $$(".k2-chip", dockEl).concat([dockEl.mic, dockEl.ask])) b.addEventListener("click", notPart);
    holder.replaceChildren(tabBar2(0), nameRow2(HB_CHAT, 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dockEl);
    sc.scrollTop = sc.scrollHeight;
    s.view = "main";
  }
  function ollamaView() {
    card = hbCardEl(HB_UPDATE, () => ui.tell("Cancel on the card would stop the update. Not part of this drawing."));
    const row = (label) => {
      const b = h("button", { class: "k-row", type: "button", "data-stop": "" }, h("span", { class: "k-l" }, label), h("span", { class: "k-sw on" }));
      b.addEventListener("click", notPart);
      return b;
    };
    const models = h("button", { class: "k-btn", type: "button", "data-stop": "" }, "AI models");
    models.addEventListener("click", notPart);
    const sc = h("div", { class: "scroll", style: "padding:0 0 8px" }, h("div", { class: "k-sec first" }, "AI & models"),
      row("Run AI on this Deck"), row("Start the AI with the Deck"), card, models);
    holder.replaceChildren(tabBar2(1), h("div", { class: "k2-gap" }), sc);
    dockEl = null;
    s.view = "ollama";
  }
  function setBar(el) {
    if (barEl) barEl.remove();
    barEl = el;
    if (el) holder.append(el);
  }
  /* the question box's top, in points from the panel's top, measured from the drawing */
  function boxTop() {
    const b = dockEl && $(".k2-box", dockEl);
    if (!b) return null;
    const r = b.getBoundingClientRect(), q = qam.getBoundingClientRect();
    return r.height ? Math.round((r.top - q.top) / hbZoom()) : null;
  }
  function clearWas() { if (was) was.remove(); was = null; }
  function markWas(top) {
    clearWas();
    if (top == null) return;
    was = h("div", { class: "hb-was", style: `top:${top}px` }, h("span", {}, "its top before the jump"));
    qam.append(was);
    const w = was;
    T.at(2500, () => w.classList.add("fade"));
  }
  function stopTick() { if (s.raf) cancelAnimationFrame(s.raf); s.raf = 0; }
  const secsOnBar = () => (performance.now() - s.resultAt) / s.resultSpeed / 1000;

  /* ---- call h1: arriving ---- */
  function h1Main(hold) {
    if (s.view !== "ollama") return;
    mainView();
    if (kind === "h1-A") setBar(hbBarRun(HB_UPDATE, false, notPart));
    Deck.setRing(root, dockEl.field, { scroll: false });
    const t0 = boxTop();
    ui.step(1);
    if (kind === "h1-today") {
      ui.tell("LB: Main is drawn. For a moment there is no bar, so the question box sits low.");
      ui.read("Main's first moment: the question box's top is ", h("b", {}, `${t0} points`), " from the panel's top, with no bar under it yet.");
    } else {
      ui.tell("LB: Main is drawn with the bar already at its foot. The question box is in its place from the start.");
      ui.read("Main's first moment: the question box's top is ", h("b", {}, `${t0} points`), " from the panel's top, with the bar already under it.");
    }
    const later = () => {
      if (kind === "h1-today") { setBar(hbBarRun(HB_UPDATE, false, notPart)); markWas(t0); }
      const t1 = boxTop();
      ui.step(2);
      if (kind === "h1-today") {
        ui.tell("130 ms later the bar arrives, and in the same moment the question box jumps up.");
        ui.read("130 ms later: the question box's top went from ", h("b", {}, `${t0} to ${t1} points`), `: it jumped up ${t0 - t1} points.`);
      } else {
        ui.tell("130 ms later: nothing has moved.");
        ui.read("130 ms later: the question box's top is still ", h("b", {}, `${t1} points`), ". Nothing moved.");
      }
    };
    if (hold === "now") later();
    else if (!hold) T.at(HB_LATE_MS, later);
  }

  /* ---- call h2: leaving ---- */
  function h2Cancel(hold) {
    if (s.bar !== "run") return;
    s.bar = "stopping";
    const ringOn = barEl && barEl.contains(Deck.current(root));
    setBar(hbBarRun(HB_LIB, true, () => {}));
    if (ringOn) Deck.setRing(root, barEl.cancel, { scroll: false });
    ui.step(1);
    ui.tell("You pressed Cancel. The bar says “Stopping the download” until the download has stopped.");
    if (!hold) T.at(HB_STOP_MS, h2Result);
  }
  function h2Result() {
    if (s.bar !== "stopping") return;
    s.bar = "result";
    const ringOn = barEl && barEl.contains(Deck.current(root));
    setBar(hbBarResult(HB_LIB_DONE));
    if (ringOn) Deck.setRing(root, dockEl.ask, { scroll: false }); // the way back off the bar: where the ring came from
    s.resultAt = performance.now();
    s.resultSpeed = speed();
    ui.step(2);
    const how = kind === "h2-A" ? "It stays 2 seconds." : kind === "h2-B" ? "It goes at your next press, or after 4 seconds." : "It stays 4 seconds.";
    ui.tell("Stopped. The bar says “Library download cancelled”, with no button, and the ring went back to Ask. " + how);
    const tick = () => {
      ui.read("“Download cancelled” has been on the bar for ", h("b", {}, `${secsOnBar().toFixed(1)} s`), " (Deck time).");
      s.raf = requestAnimationFrame(tick);
    };
    stopTick();
    tick();
    T.at(HB_RESULT_MS[kind], () => h2End("time"));
    if (s.pressAfter != null) {
      T.at(s.pressAfter, () => { if (s.bar === "result") { ui.tell("Press: Up."); Deck.press(root, "Up"); } });
    }
  }
  function h2End(why) {
    if (s.bar !== "result") return;
    stopTick();
    const secs = secsOnBar(), t0 = boxTop();
    s.bar = null;
    setBar(null);
    const t1 = boxTop();
    ui.step(3);
    ui.tell(why === "press"
      ? "Your press moved the ring, and the bar went in the same moment. The question box dropped back down."
      : "The bar has gone by itself. The question box dropped back down.");
    const moved = ["The question box's top went from ", h("b", {}, `${t0} to ${t1} points`), `: down ${t1 - t0}.`];
    if (why === "jump") ui.read(...moved);
    else ui.read("The bar stayed ", h("b", {}, `${secs.toFixed(1)} s`), ". ", ...moved);
  }

  /* h2-B: the next press ends the cancelled words (the press itself still does what it does) */
  root.addEventListener("deckkey", () => {
    if (kind === "h2-B" && s.bar === "result") setTimeout(() => h2End("press"), 0);
  });
  qam.addEventListener("pointerdown", () => {
    if (kind === "h2-B" && s.bar === "result") setTimeout(() => h2End("press"), 0);
  });

  const api = {
    reset() {
      T.stop(); stopTick(); clearWas();
      s.pressAfter = null;
      if (kind.startsWith("h1")) {
        setBar(null);
        ollamaView();
        Deck.setRing(root, card.cancel, { scroll: false });
      } else {
        mainView();
        s.bar = "run";
        setBar(hbBarRun(HB_LIB, false, () => h2Cancel()));
        Deck.setRing(root, barEl.cancel, { scroll: false });
      }
      ui.step(0);
    },
    lb: () => h1Main(),
    jump(step) {
      api.reset();
      if (kind.startsWith("h1")) {
        if (step === 1) h1Main(true);
        if (step === 2) h1Main("now");
        return;
      }
      if (step >= 1) h2Cancel(true);
      if (step >= 2) h2Result();
      if (step >= 3) h2End("jump");
    },
    pressAfter(ms) { s.pressAfter = ms; },
    stop() { T.stop(); stopTick(); },
    slow(on) { root.classList.toggle("hb-slow", on); },
  };
  root.hb = api;
  api.reset();
  return root;
}

/* the steps each call plays; each can be jumped to */
const HB_STEPS = {
  h1: ["1. Ollama tab", "2. Main, first moment", "3. 130 ms later"],
  h2: ["1. Downloading", "2. Cancel pressed", "3. “Download cancelled”", "4. Bar gone"],
};
const HB_START = {
  h1: "You are on the Ollama tab. An update is downloading and its card is in sight, so there is no bar. Press LB under the panel, or Show me.",
  h2: "You are on Main. The library is downloading, and its card is on another tab, so the bar at the foot shows it. The ring is on the bar's Cancel. Press A (or tap Cancel), or Show me.",
};

function hbCard(kind, { why } = {}) {
  return () => {
    const call = kind.slice(0, 2);
    const said = h("span", { class: "hb-said", "aria-live": "polite" });
    const read = h("p", { class: "hb-read", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const slowBox = h("input", { type: "checkbox" });
    let caps = [];
    const light = (i) => caps.forEach((c, j) => { c.classList.toggle("on", j === i); c.classList.toggle("done", j < i); });
    const panel = hbPanel(kind, { tell, read: (...x) => read.replaceChildren(...x), slow: () => slowBox.checked, step: light });
    const api = panel.hb;
    const R = hbTimers();
    const startLine = HB_START[call];
    const firstRead = call === "h1"
      ? "Nothing measured yet. The numbers come from the drawing when you play it."
      : "The question box sits above the bar. Nothing measured yet.";
    const restart = () => { R.stop(); api.reset(); tell(startLine); read.replaceChildren(firstRead); };
    caps = HB_STEPS[call].map((label, i) => {
      const b = h("button", { type: "button", class: "hb-cap", title: "Jump to this step" }, label);
      b.addEventListener("click", () => { R.stop(); Deck.activate(panel); api.jump(i); });
      return b;
    });
    const capRow = h("div", { class: "hb-caps" }, h("span", {}, "The steps (tap one to jump to it):"), ...caps);
    slowBox.addEventListener("change", () => api.slow(slowBox.checked));
    const slow = h("label", {}, slowBox, "Slow motion (5 times slower)");
    const play = (withPress) => {
      R.stop();
      Deck.activate(panel);
      api.reset();
      tell(startLine);
      if (call === "h1") R.at(1600, () => api.lb());
      else {
        if (withPress) api.pressAfter(1500);
        R.at(1600, () => { tell("Press: A on Cancel."); Deck.press(panel, "A"); });
      }
    };
    const ctl = [];
    if (kind === "h2-B") {
      const a = h("button", { type: "button", class: "hb-show" }, "▶ Show me, with a press");
      const b = h("button", { type: "button", class: "hb-show" }, "▶ Show me, no press");
      a.addEventListener("click", () => play(true));
      b.addEventListener("click", () => play(false));
      ctl.push(a, b);
    } else {
      const show = h("button", { type: "button", class: "hb-show" }, "▶ Show me");
      show.addEventListener("click", () => play(false));
      ctl.push(show);
    }
    if (call === "h1") {
      const lb = h("button", { type: "button" }, "LB (to the Main tab)");
      lb.addEventListener("click", () => { R.stop(); Deck.activate(panel); api.lb(); });
      ctl.push(lb);
    }
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", restart);
    ctl.push(slow, again, said);
    tell(startLine);
    read.replaceChildren(firstRead);

    const out = [];
    if (why) out.push(hbSug(why));
    out.push(capRow, panel, h("div", { class: "hb-ctl" }, ...ctl), read);
    if (kind === "h1-today") {
      out.push(hbNote("Measured on the Deck: Main was drawn with no bar for 5 frames, about 130 ms, then the bar and the jump came together. In slow motion the gap lasts about two thirds of a second."),
        hbNote("The pink dashed line is the board's own mark, not the plugin's: where the question box's top was just before the jump."),
        hbWatch("Watch the question box right after LB: it sits low, then jumps up."));
    } else if (kind === "h1-A") {
      out.push(hbNote("The bar and its room come with Main's first moment, so the question box is drawn where it stays."),
        hbWatch("Watch the question box right after LB: it never moves."));
    } else if (kind === "h2-today") {
      out.push(hbNote("Measured on the Deck: the cancelled words stayed 4.0 seconds, as drawn on board 5. How long “Stopping” lasts depends on the download; 0.8 s here is an example."),
        hbNote("When the bar goes, the question box drops back down by the bar's height. That happens on every card of this call; only the waiting time differs."),
        hbWatch("Watch how long the cancelled words stay before the bar goes."));
    } else if (kind === "h2-A") {
      out.push(hbNote("The same words, for half as long. The title is easy to read in 2 seconds; the longer sentence under it may not be."),
        hbWatch("Watch how long the cancelled words stay before the bar goes."));
    } else {
      out.push(hbNote("Any press counts: a move of the ring, A or B. With no press, the bar goes after 4 seconds, as today. Try both buttons above."),
        hbWatch("Watch the bar go the moment the ring moves."));
    }
    return out;
  };
}

/* the story above the cards */
function hbTop() {
  return h("div", {},
    h("p", { class: "hb-story" }, "When a download runs and its card is out of sight, a bar sits at the foot of the panel, 56 points tall, and the question box moves up to make room. Two moments: when the bar arrives (it is late by about 130 ms, so the question box jumps), and how long the bar stays after a download is cancelled (4 seconds)."),
    h("p", { class: "hb-note-p" }, "Suggested: ", h("b", {}, "A"), " for arriving (the bar there from the first moment). No suggestion for leaving."));
}

TABS.push({
  id: "p111-t3", n: 3, name: "Download bar timing", stars: 1,
  title: "The download bar: when it comes and when it goes",
  controls: hbTop,
  today: [
    "Switch to Main while a download runs: Main is drawn with no bar, and about 130 ms later the bar arrives and the question box jumps up 56 points.",
    "Cancel a download from the bar: “Library download cancelled” stays on the bar for 4 seconds, then the bar goes and the question box drops back down.",
  ],
  deciding: [
    "1. Whether the bar is there from Main's first moment, so nothing jumps.",
    "2. How long the bar stays after a cancelled download: 4 seconds, 2 seconds, or until your next press.",
  ],
  howto: "Press Show me under a drawing and watch. Turn on Slow motion to see it five times slower. The step buttons above a panel jump straight to each step. The panels are the plugin's real size: tap one, then use the pad at the bottom of the page. LB is a button under the panel, because the pad has none. Start again puts a drawing back.",
  options: [
    { id: "h1-today", group: "h1", groupTitle: "1. Arriving: switching to Main during a download", today: true, label: "Today",
      title: "The bar comes 130 ms late, and the question box jumps",
      desc: "Main is drawn with the question box low. A moment later the bar arrives at the foot and the question box jumps up 56 points.",
      build: hbCard("h1-today") },
    { id: "h1-A", group: "h1", label: "A", title: "The bar is there from Main's first moment",
      desc: "Main is drawn with the bar already at its foot and the question box already above it. Nothing jumps.",
      build: hbCard("h1-A", { why: "Nothing moves under your eyes, and nothing else changes." }) },

    { id: "h2-today", group: "h2", groupTitle: "2. Leaving: after “Download cancelled”", today: true, label: "Today",
      title: "The bar stays 4 seconds",
      desc: "Cancel from the bar: “Stopping the download”, then “Library download cancelled” for 4 seconds, then the bar goes.",
      build: hbCard("h2-today") },
    { id: "h2-A", group: "h2", label: "A", title: "The bar stays about 2 seconds",
      desc: "The same words, gone after 2 seconds.",
      build: hbCard("h2-A") },
    { id: "h2-B", group: "h2", label: "B", title: "It goes at your next press, or after 4 seconds",
      desc: "The cancelled words stay until you press anything, and never longer than 4 seconds.",
      build: hbCard("h2-B") },
  ],
});
