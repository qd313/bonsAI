/* ============================================================
   Board 7, tab 5 (plan 108a, end of the round): what the page slide changed, as a person notices it.
   Drawn 2026-11-27, the day it landed on the Deck. Nothing to pick; a comment box on each card (store id ba108a).

   Card 1 reuses tab 4's panel as it is (b7t4Panel in 75-scroll.js): "today" is the jump, "B" is the short hop then
   the 180 ms glide with the tab slide's easing, which is what landed. Two small things are added from outside,
   without copying tab 4's code:
     - the two panels walk together: a press on either is caught before tab 4's own handler, and pressed on both
       (b7t5Pair);
     - slow motion here is 4 times, where tab 4's is 6: the Now panel's slide is stretched by wrapping its own
       animate() call (b7t5Slow), so tab 4's switch and panels are not touched.
   Tab 4's b7t4Switch draws this tab's switches, and its .b7t4-ctl / .b7t4-show look draws the button rows.

   The films and the picture are placed by the session in media/ beside the page (b7t5-*.mp4, b7t5-bar-freed.png).
   The numbers on cards 3 to 5 are the Deck's own readings of 27 November (the plan's check rows; workshop evidence
   plan108a-P108A-GLIDE-01 to -05.json for the slide, plan108a-P108B-BAR-WORDS-01.json for the bar's words).
   Every name here starts with b7t5 or B7T5 so it cannot clash with another tab's file; the look is 67-ba108a.css.
   ============================================================ */

const B7T5_SLOW_BY = 4;
const B7T5_VIEW = { slow: true };
const b7t5Factor = () => (B7T5_VIEW.slow ? B7T5_SLOW_BY : 1);
/* the wait between presses on "Show me": long enough for a slide to finish before the next press */
const b7t5Gap = () => (B7T5_VIEW.slow ? Math.max(1000, B7T4_MS * B7T5_SLOW_BY + 300) : 900);
const B7T5_CHECKED = "checked on your Deck, 27 November";
const B7T5_MEDIA = {
  beforeSlow: "media/b7t5-before-slow.mp4", afterSlow: "media/b7t5-after-slow.mp4",
  beforeReal: "media/b7t5-before-real.mp4", afterReal: "media/b7t5-after-real.mp4",
  bar: "media/b7t5-bar-freed.png",
};
/* a cell's natural width: the 300-point panel and its 6-point margin each side (.b7t5-fit) */
const B7T5_CELL_W = 312;

const b7t5Tag = (now) => h("span", { class: "b7t5-tag" + (now ? " now" : "") }, now ? "Now" : "Before");
const b7t5Checked = () => h("span", { class: "b7t5-meas" }, B7T5_CHECKED);
const b7t5Line = (cls, ...kids) => h("li", { class: "b7t5-line" + (cls ? " " + cls : "") }, ...kids);
const b7t5Secs = (ms) => (ms / 1000).toFixed(2).replace(/0$/, "");

/* ---------- fitting two panels side by side ----------
   Each cell's panel or film is drawn at the Deck's true size, times the page's Panel size (1×, 1.5×, 2×), unless
   two would not fit across the card; then both shrink together, so Before and Now stay side by side on a phone. */
const B7T5_STAGES = new Set();
function b7t5Fit(stage) {
  const row = $(".b7t5-row", stage);
  if (!row || !row.clientWidth) return;
  const gap = parseFloat(getComputedStyle(row).columnGap) || 16;
  const want = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;
  const z = Math.floor(Math.min(want, (row.clientWidth - gap) / 2 / B7T5_CELL_W) * 100) / 100;
  for (const cell of $$(".b7t5-cell", row)) {
    cell.style.width = `${Math.floor(B7T5_CELL_W * z)}px`;
    $(".b7t5-fit", cell).style.zoom = String(z);
  }
}
function b7t5Stage(cells) {
  const stage = h("div", { class: "b7t5-stage" }, h("div", { class: "b7t5-row" }, ...cells));
  B7T5_STAGES.add(stage);
  if (typeof ResizeObserver === "function") new ResizeObserver(() => b7t5Fit(stage)).observe(stage);
  return stage;
}
const b7t5FitAll = () => B7T5_STAGES.forEach(b7t5Fit);
addEventListener("resize", b7t5FitAll);
/* the page's Panel size buttons change --zoom without resizing anything, so refit after a press on one */
document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".zoom button")) setTimeout(b7t5FitAll, 0); });

const b7t5Cell = (now, inner, watch) => h("div", { class: "b7t5-cell" }, b7t5Tag(now), h("div", { class: "b7t5-fit" }, inner), h("p", { class: "b7t5-watch" }, watch));

/* ---------- card 1: the two panels ---------- */

/* Slow motion at 4 times for one of tab 4's panels: its slide asks for tab 4's own length (180 ms, times tab 4's
   slow motion); this hands the browser 180 ms times this tab's instead. Nothing else about the slide changes. */
function b7t5Slow(panel) {
  const inner = $(".b7t4-in", panel);
  if (!inner || typeof inner.animate !== "function") return;
  const own = inner.animate.bind(inner);
  inner.animate = (kf, o) => own(kf, { ...o, duration: (o.duration / b7t4Factor()) * b7t5Factor() });
}

/* The two panels walk as one: a press on either (the arrow keys, the pad, a tap) is caught on its way in, both rings
   and both pages are lined up, and the press is given to Before, then to Now. `report(key, r)` hears what happened. */
function b7t5Pair(before, now, report) {
  const sc = (p) => $(".b7t4-sc", p);
  let syncing = false;
  function mirror(from, to) {
    const fs = Deck.stops(from), ts = Deck.stops(to);
    const i = fs.indexOf(Deck.current(from));
    if (i >= 0 && ts[i] && Deck.current(to) !== ts[i]) Deck.setRing(to, ts[i], { scroll: false });
    if (sc(to).scrollTop !== sc(from).scrollTop) sc(to).scrollTop = sc(from).scrollTop;
  }
  function press(from, key) {
    syncing = true;
    let r;
    try {
      mirror(from, from === before ? now : before);
      const top = sc(before).scrollTop, ring = Deck.current(before);
      Deck.press(before, key);
      Deck.press(now, key);
      r = { moved: sc(before).scrollTop - top, stuck: Deck.current(before) === ring, hop: now.b7t4.s.hop || 0, stop: Deck.current(before) };
    } finally { syncing = false; }
    if (report) report(key, r);
    return r;
  }
  for (const p of [before, now]) {
    p.addEventListener("deckkey", (e) => {
      if (syncing) return;
      e.preventDefault();
      e.stopPropagation();
      press(p, e.detail.key);
    }, { capture: true });
    /* a finger scroll on one page moves the other with it */
    const other = p === before ? now : before;
    sc(p).addEventListener("scroll", () => { if (!syncing && sc(other).scrollTop !== sc(p).scrollTop) sc(other).scrollTop = sc(p).scrollTop; }, { passive: true });
  }
  return {
    press: (key) => press(before, key),
    reset() { before.b7t4.reset(); now.b7t4.reset(); },
  };
}

function b7t5NoticeCard() {
  return () => {
    const said = h("span", { class: "b7t5-said", "aria-live": "polite" }, "Both rings start on the first section line, at the top of the list.");
    const tell = (t) => { said.textContent = t; };
    const len = () => (B7T5_VIEW.slow ? `${b7t5Secs(B7T4_MS * B7T5_SLOW_BY)} s in slow motion (${b7t5Secs(B7T4_MS)} s on the Deck)` : `${b7t5Secs(B7T4_MS)} s`);

    function report(key, r) {
      if (key === "A") {
        const k = r.stop && r.stop.dataset.k;
        tell(k === "switch" || k === "choice" ? "Changed on both panels. Nothing else happens in this drawing." : "That does nothing in this drawing; the sections stay open so the list stays long.");
        return;
      }
      if (key === "Left" || key === "Right") { tell(r.stuck ? "The ring is already at the end of this row." : "The ring moved along the row on both. The page never moves sideways."); return; }
      if (key !== "Up" && key !== "Down") return;
      if (r.stuck) { tell(key === "Down" ? "This is the end of the list: Down does nothing more. Press Start again to go back to the top." : "This is the top of the list. On the Deck, Up again goes to the tab bar."); return; }
      if (!r.moved) { tell(`${key}: the ring moved, and both pages stayed still.`); return; }
      const n = Math.round(Math.abs(r.moved));
      const nowSays = r.hop >= n ? "all at once as well, because the ring was far past the comfortable part."
        : r.hop ? `a jump of ${r.hop} points, then the rest slides in over ${len()}.`
        : `the whole move slides in over ${len()}.`;
      tell(`${key}: the page turned ${n} points. Before: all in one frame. Now: ${nowSays}`);
    }

    const before = b7t4Panel("today", null);
    const now = b7t4Panel("B", null);
    b7t5Slow(now);
    const pair = b7t5Pair(before, now, report);

    /* Show me a page turn: Down on both, a press at a time, until the page turns once; from the end, back to the top first */
    const show = h("button", { type: "button", class: "b7t4-show", "aria-pressed": "false" }, "▶ Show me a page turn");
    const timers = [];
    const stopShow = () => { while (timers.length) clearTimeout(timers.pop()); show.setAttribute("aria-pressed", "false"); show.textContent = "▶ Show me a page turn"; };
    show.addEventListener("click", () => {
      if (show.getAttribute("aria-pressed") === "true") { stopShow(); tell("Stopped."); return; }
      show.setAttribute("aria-pressed", "true"); show.textContent = "■ Stop";
      Deck.activate(before);
      let n = 0;
      tell("Down is pressed on both, about once a second, until the page turns. Watch the two lists.");
      const tick = () => {
        const r = pair.press("Down");
        n += 1;
        if (r.moved) {
          stopShow();
          said.textContent += " Press the button again for the next page turn.";
          return;
        }
        if (r.stuck) { pair.reset(); Deck.activate(before); tell("That was the end of the list, so both went back to the top. Walking down again…"); }
        if (n > 40) { stopShow(); return; }
        timers.push(setTimeout(tick, b7t5Gap()));
      };
      timers.push(setTimeout(tick, 500));
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { stopShow(); pair.reset(); tell("Back to the start: both rings are on the first section line."); });
    const slowSaid = h("span", { class: "b7t5-said", style: "min-height:0" }, "");
    const slow = b7t4Switch(`Slow motion (${B7T5_SLOW_BY}× slower), so you can see the slide; on the Deck it is fast`, B7T5_VIEW.slow, (on) => {
      B7T5_VIEW.slow = on;
      slowSaid.textContent = on ? `Slow motion is on: the slide takes ${B7T5_SLOW_BY} times as long. The jump is one frame either way.` : "Slow motion is off: this is the Deck's real speed.";
    });

    return [
      h("div", { class: "b7t4-ctl" }, slow, slowSaid),
      b7t5Stage([
        b7t5Cell(false, before, [h("b", {}, "Watch for: "), "the list is in its new place on the very next frame."]),
        b7t5Cell(true, now, [h("b", {}, "Watch for: "), "a short jump, just far enough for the ringed option to be comfortable, then the rest slides in."]),
      ]),
      h("div", { class: "b7t4-ctl" }, show, again, said),
      h("p", { class: "b7t5-under" }, "The page ends in exactly the same place as before; only the move between is new."),
    ];
  };
}

/* ---------- card 2: the films ---------- */
function b7t5FilmCard() {
  return () => {
    const film = (slow, real, label) => {
      const v = h("video", { class: "b7t5-vid", src: slow, muted: true, loop: true, playsinline: true, autoplay: true, preload: "auto", width: "300", height: "453", "aria-label": label });
      /* set as properties too: a video made by script is not muted by the attribute alone, and will not start by itself */
      v.muted = true; v.playsInline = true;
      v.dataset.slow = slow; v.dataset.real = real;
      return v;
    };
    const vb = film(B7T5_MEDIA.beforeSlow, B7T5_MEDIA.beforeReal, "Before: the Settings tab on the Deck, the page jumping");
    const va = film(B7T5_MEDIA.afterSlow, B7T5_MEDIA.afterReal, "Now: the Settings tab on the Deck, the page sliding");
    const vids = [vb, va];
    const playBoth = () => vids.forEach((v) => { try { v.currentTime = 0; } catch (e) { /* not loaded yet */ } const p = v.play(); if (p && p.catch) p.catch(() => {}); });
    const said = h("span", { class: "b7t5-said", style: "min-height:0" }, "Slowed down 4 times: each film is 4.8 seconds, a still moment and then the press.");
    const real = b7t4Switch("Real speed", false, (on) => {
      vids.forEach((v) => { v.src = on ? v.dataset.real : v.dataset.slow; v.load(); });
      playBoth();
      said.textContent = on ? "The Deck's real speed: each film is 1.2 seconds, so watch closely." : "Slowed down 4 times: each film is 4.8 seconds, a still moment and then the press.";
    });
    const both = h("button", { type: "button", class: "b7t4-show" }, "▶ Play both from the start");
    both.addEventListener("click", playBoth);
    return [
      h("p", { class: "b7t5-note" }, "The same press on the real Deck: Settings with every section open, and the ring moving down onto “Remember what I typed”. Both films loop."),
      h("div", { class: "b7t4-ctl" }, both, real, said),
      b7t5Stage([
        b7t5Cell(false, vb, "The list is in its new place in one frame."),
        b7t5Cell(true, va, "Watch it slide up the last stretch."),
      ]),
      h("p", { class: "b7t5-note" }, "The two films were made at different quality settings, so the “Now” one looks a little softer. That is the film, not the Deck."),
    ];
  };
}

/* ---------- card 3: where it slides ---------- */
function b7t5WhereCard() {
  const tab = (name, not) => h("li", { class: not ? "not" : "" }, name);
  return () => [
    h("ul", { class: "b7t5-tabs", "aria-label": "Which tabs slide" },
      tab("Main", true), tab("Search"), tab("Ollama"), tab("Settings"), tab("Permissions"), tab("Developer"), tab("About")),
    h("ul", { class: "b7t5-lines" },
      b7t5Line("", h("b", {}, "It slides on Search, Ollama, Settings, Permissions, Developer and About.")),
      b7t5Line("same", h("b", {}, "Main does not change."), " That is for later.")),
    h("p", { class: "b7t5-h" }, "It stays as today, one jump:"),
    h("ul", { class: "b7t5-lines" },
      b7t5Line("same", h("b", {}, "While a game runs."), " With a game, the slide cost the panel about 10 frames a second, more than the 5 allowed."),
      b7t5Line("same", h("b", {}, "With Steam's Reduce Motion on.")),
      b7t5Line("same", h("b", {}, "On a row that “Open sections as you walk” keeps still."), " That row never slides.")),
  ];
}

/* ---------- card 4: what the Deck checks found ---------- */
function b7t5CheckedCard() {
  return () => [
    h("p", { class: "b7t5-note" }, b7t5Checked()),
    h("ul", { class: "b7t5-lines" },
      b7t5Line("", h("b", {}, "Every page turn ended exactly where it did before:"), " 24 of 24, not a point off."),
      b7t5Line("", h("b", {}, "Each slide took about 0.15 to 0.17 seconds.")),
      b7t5Line("", h("b", {}, "Smooth:"), " 1 page turn in 24 had one frame slower than a twentieth of a second. In the earlier test it was 6 in 72, for the old page and the slide alike."),
      b7t5Line("", h("b", {}, "Ten quick presses land on the same option as ten slow ones."))),
    h("p", { class: "b7t5-note" }, h("b", {}, "With a game running, nothing slid."), " The page jumped, as it does today."),
  ];
}

/* ---------- card 5: the memory bar's new words ---------- */
function b7t5BarCard() {
  const step = (bar, when) => h("div", {}, h("span", { class: "b7t5-bar" }, ...bar), h("span", { class: "b7t5-when" }, when));
  return () => [
    h("p", { class: "b7t5-note" }, "The wording you picked on tab 1 (round 3, card 3A), now on the Deck: on the Ollama tab, A on the memory bar says what it did and what it costs."),
    h("div", { class: "b7t5-pair" },
      h("figure", { class: "b7t5-fig" },
        b7t5Tag(true),
        h("img", { src: B7T5_MEDIA.bar, alt: "The Ollama tab on the Deck, a moment after A on the memory bar: Freed, next answer about 8 s slower", width: "300", height: "453" }),
        h("figcaption", {}, "On the Deck today, a moment after A on the bar. This picture was taken on a later try, with less in memory, so its number is smaller.")),
      h("div", { class: "b7t5-steps" },
        h("p", { class: "b7t5-h" }, "What you see, in order"),
        step([h("b", { class: "go" }, "Freeing memory…")], "At the press. On the Deck it shows only for a moment, because freeing took a fraction of a second."),
        step([h("b", { class: "ok" }, "Freed 2.1 GB"), " · next answer about 8 s slower"], "For 4 seconds."),
        step([h("b", { class: "none" }, "Nothing loaded")], "Then this, until the AI is used again."))),
  ];
}

/* ---------- card 6: what is left for the maintainer ---------- */
function b7t5YoursCard() {
  return () => [
    h("ul", { class: "b7t5-lines" },
      b7t5Line("num", h("b", {}, "On the Deck, walk Settings and Developer down and up,"), " once with no game and once with a game running. Does the page move the way you picked? (With a game, it should jump, as before.)"),
      b7t5Line("num", h("b", {}, "Switch on Steam's Reduce Motion"), " (Steam Settings, Accessibility) and walk Settings. Every move should be one jump, as before.")),
    h("p", { class: "b7t5-left" }, "These two checks are what is left before this is finished."),
  ];
}

TABS.push({
  id: "ba108a", n: 5, name: "108a: before and after", stars: 1, wide: true,
  title: "108a: before and after",
  onShow: () => setTimeout(b7t5FitAll, 0),
  today: [
    "The page slide you picked is on the Deck. On a long tab such as Settings, when the white ring nears the bottom and the page turns, the list now jumps a little and slides the rest of the way, instead of jumping all at once.",
    "Where the page ends is exactly as before. Only the move in between is new.",
    "The memory bar on the Ollama tab also has its new words on the Deck now.",
  ],
  deciding: [
    "Nothing to pick on this tab: it shows what changed. If something looks wrong or should change, leave a comment on that card.",
    "Two checks at the end are yours to do on the Deck. They are what is left before this is finished.",
  ],
  howto: "Card 1 can be pressed: press “Show me a page turn”, or tap either panel and use the pad at the bottom of the page or the arrow keys. Both panels walk together. Slow motion is on, so the slide is easy to see; switch it off for the Deck's real speed. Card 2 plays two films from the Deck side by side. On a phone, turn it sideways for bigger panels.",
  options: [
    { id: "notice", label: "1", title: "1. What you'll notice",
      desc: "Before, the list jumped to its new place. Now it jumps a little, then slides the last stretch.",
      build: b7t5NoticeCard() },
    { id: "film", label: "2", title: "2. Filmed on the Deck",
      desc: "The same press on the real Deck, before and now.",
      build: b7t5FilmCard() },
    { id: "where", label: "3", title: "3. Where it slides, and where it doesn't",
      desc: "Every tab but Main, unless a game is running or Steam's Reduce Motion is on.",
      build: b7t5WhereCard() },
    { id: "checked", label: "4", title: "4. Checked on the Deck today",
      desc: "The page lands where it always did, and the slide is quick and smooth.",
      build: b7t5CheckedCard() },
    { id: "bar", label: "5", title: "5. Also on the Deck now: the memory bar's new words",
      desc: "A on the bar now says what it freed and what the next answer costs.",
      build: b7t5BarCard() },
    { id: "yours", label: "6", title: "6. Two checks only you can do",
      desc: "Two walks on the Deck, by hand.",
      build: b7t5YoursCard() },
  ],
});
