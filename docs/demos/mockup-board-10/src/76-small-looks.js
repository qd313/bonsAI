/* ============================================================
   Board 10, tab 6 (plan 111): four small looks. Store id p111-t6, calls k1 to k4.
     k1  the "Follow system" dropdown on the About tab: white while it holds the ring (today), or dark (A)
     k2  the frame around a tall answer part: today it runs under the bottom bar; A ends it at the bar
     k3  an opened ending cover: today Down stops on the underlined word; A skips it (a walk: pad and Show me)
     k4  the Kids lock and the "Offer to ask about new screenshots" switch: today it looks usable; A greys it
   Words and sizes from the code at f8bb8a102 (2026-12-14):
     k1  src/features/about/AboutTab.tsx (the blurb, the beta notice, "About bonsAI", "Version"),
         AboutReplyLanguageSection.tsx (Steam's own Dropdown, no colour of the plugin's; the hint is drawn only while
         the ring is on it), src/shared/i18n/catalog.ts:21-25 (the hint and "Steam client language: {name}"),
         aboutTabStyles.ts (every size; the link buttons' glass grey), AboutLinks.tsx (the three labels, the QR
         caption, the walk: Right to the QR, Left back to the button it came from, Down from the last holds),
         src/pluginVersion.ts (0.6.0), src/shared/constants.ts (the beta notice's green #2e8753),
         scopeBase.ts:197-202 (the plugin's own white ring on a button that sets its own colour).
         Steam's dropdown at rest #32373d and white with the ring: docs/demos/mockup-board-2/src/17-steam.css,
         colours sampled from the Deck; and the Deck's picture plan109-QA-LOOK-01-about.png (workshop repo).
     k2  src/features/answer/bubble/answerBubble.ts:202-222 (a part's 2-point left edge, its blue-grey fill, and the
         frame: 2 points of white at half strength, 2 points outside the part), buildAnswerSections.tsx:110-112;
         the walk (a tall part takes two stops: top first, then its bottom) from workshop:test-evidence/
         plan109-P109-RO1-TALL-FRAME-01.json. Parts 3's words are the Deck's own answer in that run's picture; the
         question and the other parts are examples.
     k3  MainTabBonsaiAiMarkdownChunk.tsx:557-616 (the open cover, "Spoiler — tap to hide"), GlossaryTermChip.tsx:341-351
         (the dotted underline); the question, the answer's words, "bench", "Where are you at in Hollow Knight?" and
         "A. Starting out in Dirtmouth" are the Deck's own (plan109-P109-G5B-COVER-UP-01-try2-*.png); "B. Later in Hollow
         Knight, after major challenges" is from another run of the same check (plan109-P109-G5-COVER-01-second-button.png).
     k4  src/features/settings/SettingsTabScreenshotNoticeRow.tsx (the greyed row: the whole switch at 45%, a line under
         it in 11-point blue-grey #9fb7d5), settingsTabFolds.ts (the label, the help line, the section names),
         src/features/permissions/PermissionsTab.tsx (under the lock: every switch Steam's own disabled and off, its
         usual line under it, and one yellow banner at the top), FirstRunDownloadsSwitch.tsx:29 (the only line in the
         code that names the lock under one switch: "Parental controls keep internet downloads off.").
   New words, not in the code: k4-A's line "Parental controls keep screenshot notices off." (built the way the first-run
   switch's line is built). The look of Steam's own disabled switch on the Permissions view is drawn from memory.
   Every name here starts with ks / KS so it cannot clash with another tab's file.
   ============================================================ */

const KS_STEP = 1400; // one press every 1.4 seconds; slow motion doubles it
let KS_UID = 0;

/* ---------- small shared pieces ---------- */
function ksTimers() {
  const list = [];
  return {
    at(ms, fn) { list.push(setTimeout(fn, ms)); },
    stop() { while (list.length) clearTimeout(list.pop()); },
  };
}
const ksZoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;
const ksSug = (why) => h("p", { class: "ks-sug" }, h("span", { class: "ks-sug-mark" }, "suggested"), why);
const ksNote = (...t) => h("p", { class: "ks-note" }, ...t);
const ksWatch = (t) => h("p", { class: "ks-watch" }, t);
/* A switch on the page (not the plugin's): a pill and its words. */
function ksToggle(label, onFlip) {
  const b = h("button", { type: "button", class: "ks-pgsw", "aria-pressed": "false" }, h("span", { class: "ks-pill", "aria-hidden": "true" }), label);
  b.addEventListener("click", () => { const next = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(next)); onFlip(next); });
  return b;
}
/* Show me, Start again, an optional slow-motion switch, and the line that says what happens. */
function ksControls({ play, reset, startLine, slow = false }) {
  const said = h("span", { class: "ks-said", "aria-live": "polite" }, startLine);
  const tell = (t) => { said.textContent = t || ""; };
  let k = 1;
  const show = h("button", { type: "button", class: "ks-show" }, "▶ Show me");
  show.addEventListener("click", () => play(k, tell));
  const again = h("button", { type: "button" }, "Start again");
  again.addEventListener("click", () => { reset(); tell(startLine); });
  const kids = [show, again];
  if (slow) kids.push(ksToggle("Slow motion", (on) => { k = on ? 2 : 1; }));
  return { row: h("div", { class: "ks-ctl" }, ...kids, said), tell };
}

/* ============================================================
   k1: the About tab's Reply language dropdown
   ============================================================ */
const KS_ABOUT = {
  title: "About bonsAI",
  version: "Version 0.6.0",
  blurb: "Backend Ollama Node for Steam (A.I.) - An AI assistant embedded in the Steam Deck Quick Access Menu. Ask questions, search settings, and get game-specific performance suggestions (TDP/GPU clock recommendations are read-only — apply them yourself in Steam's Performance tab if you choose).",
  beta: "This plugin is in beta. AI-generated recommendations should be verified before relying on them. Use at your own risk!",
  lang: "Reply language",
  value: "Follow system",
  hint: "Plugin UI may stay partly English. Ask replies and translated strings follow this language.",
  system: "Steam client language: English",
  links: "Links",
  buttons: ["GitHub", "Built on Ollama!", "Bugs & Feature Requests"],
  qr: "Support my Steam Sale habit",
};
const KS_ICON = {
  code: svg2('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>'),
  chev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 8h14l-7 8z"/></svg>',
};
/* A stand-in for the plugin's QR picture (a PayPal link): the three corner squares and a made-up pattern, 25 by 25. */
let KS_QR = null;
function ksQr() {
  if (KS_QR) return KS_QR;
  const n = 25;
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const corner = (x, y) => {
    for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const u = x - ox, v = y - oy;
      if (u >= 0 && u < 7 && v >= 0 && v < 7) return { on: u === 0 || u === 6 || v === 0 || v === 6 || (u >= 2 && u <= 4 && v >= 2 && v <= 4) };
      if (u >= -1 && u <= 7 && v >= -1 && v <= 7) return { on: false };
    }
    return null;
  };
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const c = corner(x, y);
    if (c ? c.on : rnd() > 0.52) d += `M${x} ${y}h1v1h-1z`;
  }
  return (KS_QR = `<svg viewBox="-1 -1 27 27" aria-hidden="true"><rect x="-1" y="-1" width="27" height="27" fill="#fff"/><path d="${d}" fill="#000"/></svg>`);
}

/* look: "today" (Steam's own: white with the ring) | "A" (dark, with the plugin's own white ring) */
function ksAboutPanel(look, tell) {
  const dd = h("button", { class: "ks-dd", type: "button", "data-stop": "", "data-start": "", "aria-label": "Reply language: " + KS_ABOUT.value },
    h("span", { class: "ks-dd-v" }, KS_ABOUT.value), h("span", { class: "ks-dd-c", html: KS_ICON.chev }));
  const reveal = h("div", { class: "ks-reveal", hidden: true }, KS_ABOUT.hint, h("span", { class: "ks-reveal-note" }, KS_ABOUT.system));
  const icons = [KS_ICON.code, ICONS2.llama, ICONS2.bug2];
  const links = KS_ABOUT.buttons.map((t, i) => h("button", { class: "ks-link", type: "button", "data-stop": "" }, h("span", { class: "ks-link-i", html: icons[i] }), t));
  const qr = h("button", { class: "ks-qr", type: "button", "data-stop": "", "aria-label": KS_ABOUT.qr }, h("span", { class: "ks-qr-img", html: ksQr() }), h("span", { class: "ks-qr-cap" }, KS_ABOUT.qr));
  const sc = h("div", { class: "scroll ks-ascroll" },
    h("div", { class: "ks-sec first" }, KS_ABOUT.title, h("span", { class: "ks-ver" }, KS_ABOUT.version)),
    h("div", { class: "ks-blurb" }, KS_ABOUT.blurb),
    h("div", { class: "ks-beta" }, KS_ABOUT.beta),
    h("div", { class: "ks-sec" }, KS_ABOUT.lang),
    h("div", { class: "ks-langrow" }, dd, reveal),
    h("div", { class: "ks-sec" }, KS_ABOUT.links),
    h("div", { class: "ks-links" }, h("div", { class: "ks-links-col" }, ...links), qr),
    h("div", { class: "ks-atail" }));
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" }, tabBar2(5), sc) });
  root.classList.add("ks", "ks-about", look === "A" ? "ks-dd-dark" : "ks-dd-steam");

  let lastLink = 0;
  /* the hint opens only while the ring is on the dropdown (useRevealWhileRinged) */
  root.addEventListener("ringmove", (e) => { reveal.hidden = e.detail.el !== dd; });
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    const li = links.indexOf(stop);
    if (stop === dd && key === "Down") { e.preventDefault(); Deck.setRing(root, links[0]); }
    else if (li >= 0 && key === "Right") { e.preventDefault(); lastLink = li; Deck.setRing(root, qr); }
    else if (li === links.length - 1 && key === "Down") e.preventDefault(); // nothing below: hold still
    else if (stop === qr && key === "Left") { e.preventDefault(); Deck.setRing(root, links[lastLink]); }
    else if (stop === qr && key === "Down") e.preventDefault();
    else if (stop === qr && key === "Up") { e.preventDefault(); Deck.setRing(root, dd); }
  });
  dd.addEventListener("click", () => tell("A here opens Steam's list of languages. Not part of this drawing."));
  for (const b of [...links, qr]) b.addEventListener("click", () => tell("A here opens a web page. Not part of this drawing."));
  root.ks = { reset() { Deck.setRing(root, dd); } };
  Deck.setRing(root, dd, { scroll: false });
  return root;
}
function ksAboutCard(look) {
  return () => {
    const T = ksTimers();
    let panel;
    const startLine = look === "A"
      ? "The ring is on the dropdown: it stays dark, with a white ring around it like the buttons below. Press Down, or Show me."
      : "The ring is on the dropdown: Steam draws it white, with dark words. Press Down, or Show me.";
    const ctl = ksControls({
      startLine,
      reset: () => { T.stop(); panel.ks.reset(); },
      play: (k, tell) => {
        T.stop();
        Deck.activate(panel);
        panel.ks.reset();
        tell(startLine);
        T.at(1500 * k, () => { Deck.press(panel, "Down"); tell("Press 1 of 2: Down, to GitHub. The dropdown goes back to dark grey, and the lines under it close."); });
        T.at(1500 * k + 2600 * k, () => { Deck.press(panel, "Up"); tell(look === "A" ? "Press 2 of 2: Up, back to the dropdown. It stays dark; only the white ring and the lines under it show where you are." : "Press 2 of 2: Up, back to the dropdown. Steam turns it white again, and the lines under it open."); });
      },
    });
    panel = ksAboutPanel(look, ctl.tell);
    const out = [panel, ctl.row];
    if (look === "A") {
      out.push(ksNote("To draw this, the plugin would have to override Steam's own colour on Steam's own control. The fix helper advised against that: it fights Steam, and a Steam update could undo it or clash with it."),
        ksWatch("Look at the dropdown with the ring on it: dark like the buttons below, with the same white ring they get."));
    } else {
      out.push(ksNote("The white is Steam's own look for its dropdown while it holds the ring: the plugin sets no colour on it. The lines under it open only while the ring is there, which is how the Deck's picture shows the ring was on it."),
        ksWatch("Press Down: the dropdown turns dark grey as soon as the ring leaves it."));
    }
    return out;
  };
}

/* ============================================================
   k2: the frame around a tall answer part
   ============================================================ */
const KS_TALL_Q = "Give me some tips for my first runs in this roguelike.";
const KS_TALL_PARTS = [
  [["1. Take It Slow"], "Your first runs are for learning. Do not worry about winning; watch how enemies move and what hurts you."],
  [["2. Read Every Upgrade"], "Before you pick an upgrade, read what it does. Some only help one weapon, and a few have a cost."],
  [["5. Learn the Map and Navigation"],
    "Understand the layout of the immediate area you are in. Where are the exits? Where are the potential threats? Familiarize yourself with the map structure so you can make informed decisions about where to venture next, rather than just wandering aimlessly.",
    ["6. Experiment with Different Builds"],
    "Roguelikes often feature diverse classes or starting options. Try a few different starting builds or class combinations. This helps you quickly gauge which playstyles feel intuitive or fun for you, without committing to a single, complex strategy."],
  [["7. Rest Between Runs"], "A short break after a hard run helps more than one more try straight away."],
];
const KS_TALL_GAME = "No game";

/* look: "today" (the frame is cut by the bar) | "A" (a lower edge is drawn at the bar).
   mag: 0 for the true-size panel inside the card (the page's own size setting applies); a number for the same panel
   drawn that many times bigger inside a "Look closer" picture, where the page's size setting does not reach. */
function ksTallPanel(look, report, { mag = 0 } = {}) {
  const Z = () => mag || ksZoom();
  const parts = KS_TALL_PARTS.map((bits, i) => h("div", { class: "ks-part", "data-stop": "", "data-start": i === 1 && !mag ? "" : null, "aria-label": `Answer, part ${i + 1}` },
    ...bits.map((b) => (Array.isArray(b) ? h("p", { class: "ks-ph" }, b[0]) : h("p", {}, b)))));
  const bubble = h("div", { class: "k2-answer ks-tall" }, ...parts,
    h("span", { class: "k2-bspeak", html: ICONS2.speaker }), h("span", { class: "k2-copy", html: ICONS2.copy }));
  const sc = h("div", { class: "scroll k2-scroll" }, h("div", { class: "k2-turn" }, qBubble2(KS_TALL_Q, { stop: false }), bubble));
  const dk = dock2({ game: KS_TALL_GAME, mode: "Speed", chips: ["How do I fix stuttering?", "Why can't bonsAI reach my PC?"] });
  const edge = h("span", { class: "ks-edge", hidden: true });
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" },
    tabBar2(0), nameRow2("First run tips", 1, 7, { stop: false }), h("div", { class: "k2-gap" }), sc, dk) });
  root.classList.add("ks", "ks-tallp");
  const qam = $(".qam", root);
  qam.append(edge);

  /* the room the frame takes outside the part: 2 points of gap and 2 of line */
  const OUT = 4;
  const cur = () => parts.find((p) => p.classList.contains("ring"));
  /* where the part with the ring ends against the bar, measured from the drawing */
  function measure() {
    const p = cur();
    if (!p) { edge.hidden = true; return; }
    const z = Z(), r = p.getBoundingClientRect(), s = sc.getBoundingClientRect(), q = qam.getBoundingClientRect();
    const under = (r.bottom - s.bottom) / z + OUT;
    const over = (s.top - r.top) / z + OUT;
    if (look === "A" && under > 0.5) {
      edge.hidden = false;
      edge.style.left = ((r.left - q.left) / z - OUT) + "px";
      edge.style.width = (r.width / z + OUT * 2) + "px";
      edge.style.top = ((s.bottom - q.top) / z - 2) + "px";
    } else edge.hidden = true;
    report && report({ part: parts.indexOf(p) + 1, under: Math.round(under), over: Math.round(over) });
  }
  let tick = 0;
  const soon = () => { if (!tick) tick = setTimeout(() => { tick = 0; measure(); }, 30); };
  sc.addEventListener("scroll", soon, { passive: true });
  root.addEventListener("ringmove", soon);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(soon).observe(sc);

  /* line a part up at its top (8 points under the chat's top) or its bottom (its frame on the bar's top edge) */
  function align(p, where, smooth = true) {
    const z = Z(), r = p.getBoundingClientRect(), s = sc.getBoundingClientRect();
    const dy = where === "top" ? (r.top - s.top) / z - 8 : (r.bottom - s.bottom) / z + OUT;
    /* its own short glide on timers: a browser's smooth scroll can stall in a page that is not in front */
    clearInterval(glide);
    const from = sc.scrollTop, to = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, from + dy));
    if (!smooth || matchMedia("(prefers-reduced-motion: reduce)").matches) { sc.scrollTop = to; measure(); return; }
    const t0 = Date.now(), ms = 260;
    glide = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / ms);
      sc.scrollTop = from + (to - from) * (1 - Math.pow(1 - k, 3));
      if (k >= 1) { clearInterval(glide); measure(); }
    }, 16);
  }
  let glide = 0;
  const tall = (p) => p.offsetHeight + 12 + OUT * 2 > sc.clientHeight;
  /* Steam's walk over the parts: a tall part takes two stops, its top first, then its bottom (the Deck's run) */
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (key !== "Up" && key !== "Down") return;
    const i = parts.indexOf(stop);
    if (i < 0) return;
    e.preventDefault();
    const z = Z(), r = stop.getBoundingClientRect(), s = sc.getBoundingClientRect();
    if (key === "Down" && (r.bottom - s.bottom) / z + OUT > 1) { align(stop, "bottom"); return; }
    if (key === "Up" && (s.top - r.top) / z + 8 > 1) { align(stop, "top"); return; }
    const n = parts[i + (key === "Down" ? 1 : -1)];
    if (!n) return;
    Deck.setRing(root, n, { scroll: false });
    if (tall(n)) { align(n, key === "Down" ? "top" : "bottom"); return; }
    const nr = n.getBoundingClientRect();
    if ((nr.bottom - s.bottom) / z + OUT > 0) align(n, "bottom");
    else if ((s.top - nr.top) / z + 8 > 0) align(n, "top");
    else measure();
  });
  root.ks = {
    /* the ring on part 2, scrolled so part 2 sits at the top of the chat */
    reset() { Deck.setRing(root, parts[1], { scroll: false }); align(parts[1], "top", false); measure(); },
    down: () => Deck.press(root, "Down"),
    up: () => Deck.press(root, "Up"),
    /* the moment the two looks differ: the ring on part 3, lined up at its top (the first Down from the start) */
    pose() { Deck.setRing(root, parts[2], { scroll: false }); align(parts[2], "top", false); measure(); },
    /* where part 3's frame, on its left, meets the top of the bottom bar, in the panel's own points */
    spot() {
      const z = Z(), o = root.getBoundingClientRect(), r = parts[2].getBoundingClientRect(), s = sc.getBoundingClientRect();
      return { x: (r.left - o.left) / z - OUT, y: (s.bottom - o.top) / z };
    },
  };
  /* the tab may be hidden when this is built, so line up part 2 (or, in a Look closer picture, part 3) as soon as
     the drawing has a size */
  const wait = setInterval(() => { if (sc.clientHeight > 0) { clearInterval(wait); if (mag) root.ks.pose(); else root.ks.reset(); } }, 250);
  return root;
}

/* "Look closer": the same panel again, four times bigger, framed on the spot where part 3's frame meets the bar,
   with one label on what differs. Look only: no stops, no ring walk, nothing to press. */
const KS_MAG = 4;
function ksLoupe(look, { short = false } = {}) {
  const panel = ksTallPanel(look, null, { mag: KS_MAG });
  const inner = h("div", { class: "ks-lp-in" }, panel);
  const label = h("span", { class: "ks-lp-lab" }, look === "A" ? "↑ This line closes the frame"
    : short ? "↑ Nothing in the box: no bottom edge" : "↑ Nothing in the box: the sides go on under the bar, with no bottom edge");
  /* the page's own yellow box (not part of the drawing) around the 2 points just above the bar, the same place in
     both pictures: A's line is inside it, today's frame has nothing there */
  const mark = h("span", { class: "ks-lp-mark" });
  const win = h("div", { class: "ks-lp-win", "aria-hidden": "true", inert: true }, inner, mark, label);
  function place() {
    if (!panel.isConnected || win.clientWidth === 0) return;
    const { x, y } = panel.ks.spot(), W = win.clientWidth, H = win.clientHeight, bar = H * 0.42;
    inner.style.left = (W * 0.24 - x * KS_MAG) + "px";
    inner.style.top = (bar - y * KS_MAG) + "px";
    /* the panel may not sit exactly at the corner of its holder: measure where it landed and take up any gap */
    const o = panel.getBoundingClientRect(), I = inner.getBoundingClientRect();
    inner.style.left = (parseFloat(inner.style.left) - (o.left - I.left)) + "px";
    inner.style.top = (parseFloat(inner.style.top) - (o.top - I.top)) + "px";
    mark.style.left = (W * 0.24 - 6) + "px";
    mark.style.top = (bar - 2 * KS_MAG - 6) + "px";
    mark.style.height = (2 * KS_MAG + 12) + "px";
    label.style.top = (bar + 12) + "px";
  }
  /* line up again whenever the drawing changes size: the tab shown, the fonts loaded, the phone turned */
  let tick = 0;
  const again = () => { if (!tick) tick = setTimeout(() => { tick = 0; if (win.clientWidth) { panel.ks.pose(); place(); } }, 60); };
  if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(again); ro.observe(win); ro.observe($(".ks-tall", panel)); }
  const wait = setInterval(() => { if (win.clientWidth > 0) { clearInterval(wait); again(); } }, 250);
  return win;
}
const KS_THIN = "At true size this line is only 2 points thick, white at half strength, so on the Deck's screen the two looks differ by one hairline.";
/* the two Look closer pictures side by side, above both cards */
function ksLoupeStrip() {
  const fig = (look, name) => h("figure", { class: "ks-lp-fig" }, ksLoupe(look, { short: true }), h("figcaption", {}, name));
  return h("section", { class: "ks-lp-strip", "aria-label": "Look closer: Today and A side by side" },
    h("p", { class: "ks-lp-head" }, h("b", {}, "Look closer. "), "Where the tall part's frame (the one with the ring) meets the bottom bar, after the first Down, four times bigger. The yellow box marks the same spot in both."),
    h("div", { class: "ks-lp-pair" }, fig("today", "Today"), fig("A", "A")),
    h("p", { class: "ks-lp-small" }, KS_THIN));
}
/* the strip is built with the first card; once the card is on the page, move it above both cards */
function ksLoupeStripAboveCards() {
  const strip = ksLoupeStrip();
  let tries = 0;
  const move = setInterval(() => {
    const grid = strip.closest(".opts");
    if (!grid) { if (++tries > 100) clearInterval(move); return; }
    clearInterval(move);
    grid.parentNode.insertBefore(strip, grid);
  }, 50);
  return strip;
}
function ksTallCard(look) {
  return () => {
    const T = ksTimers();
    const read = h("p", { class: "ks-read", "aria-live": "polite" }, "Measuring…");
    const report = ({ part, under }) => {
      if (under > 0.5) read.replaceChildren("Part ", h("b", {}, String(part)), " holds the ring. Its frame runs ", h("b", {}, `${under} points`), " below the top of the bottom bar",
        look === "A" ? ": here a line is drawn along the bar's edge instead." : ", hidden behind it: no bottom edge is drawn.");
      else read.replaceChildren("Part ", h("b", {}, String(part)), " holds the ring. Its frame ends above the bar: all four sides are drawn.");
    };
    let panel;
    const startLine = "The ring is on part 2. Press Down: part 3 is taller than the chat, so it lines up at its top first.";
    const ctl = ksControls({
      startLine, slow: true,
      reset: () => { T.stop(); panel.ks.reset(); },
      play: (k, tell) => {
        T.stop();
        Deck.activate(panel);
        panel.ks.reset();
        tell(startLine);
        const s = 1800 * k;
        T.at(s, () => { panel.ks.down(); tell(look === "A"
          ? "Press 1 of 3: Down, onto part 3, lined up at its top. Its frame ends in a line along the bar, although the words go on below."
          : "Press 1 of 3: Down, onto part 3, lined up at its top. Its frame runs on under the bar, like the words."); });
        T.at(s + 3000 * k, () => { panel.ks.down(); tell("Press 2 of 3: Down again. Part 3 lines up at its bottom: its frame now ends right at the bar, all four sides drawn."); });
        T.at(s + 6000 * k, () => { panel.ks.up(); tell(look === "A"
          ? "Press 3 of 3: Up. Part 3 lines up at its top again, and the line along the bar comes back."
          : "Press 3 of 3: Up. Part 3 lines up at its top again, and its frame runs under the bar again."); });
      },
    });
    panel = ksTallPanel(look, report);
    const closer = h("figure", { class: "ks-lp-card" },
      h("figcaption", {}, h("b", {}, "Look closer: "), "the bottom left of the tall part's frame after the first Down, four times bigger."),
      ksLoupe(look));
    const out = [];
    if (look === "today") out.push(ksLoupeStripAboveCards());
    out.push(panel, ctl.row, read, closer);
    if (look === "A") {
      out.push(ksNote("The line along the bar says “this part ends here” although it goes on below; the words themselves are cut by the bar the same way they are today. The fix helper advised against it for that reason."),
        ksWatch("Look at the bottom of part 3 after the first Down: a closed frame, with more words under the bar."));
    } else {
      out.push(ksNote("The plugin draws the frame itself, so the chat clips it and the bar covers it, like the words. On the Deck the frame ran 17 to 33 points under the bar. The Deck's picture shows its sides fading just above the bar; nothing in the code draws a fade, so the drawing simply cuts it there."),
        ksWatch("Look at the bottom of part 3 after the first Down: the sides run on into the bar, with no bottom edge."));
    }
    return out;
  };
}

/* ============================================================
   k3: an opened ending cover, walked with Down and Up
   ============================================================ */
const KS_END = {
  q: "How does Hollow Knight end?",
  hide: "Spoiler — tap to hide",
  p1: "The ending of Hollow Knight involves progressing through the kingdom and challenging the final major obstacles.",
  p2a: "The game progresses by exploring the kingdom and gaining abilities. The final confrontation involves challenging the Mantis Lords, which leads to a specific outcome where a ",
  word: "bench",
  p2b: " opens and a chest containing the Mark of Pride is found.",
  ask: "Where are you at in Hollow Knight?",
  choices: ["A. Starting out in Dirtmouth", "B. Later in Hollow Knight, after major challenges"],
};
/* look: "today" (the underlined word is a stop) | "A" (it is not) */
function ksCoverPanel(look, tell) {
  const hide = h("button", { class: "ks-hide", type: "button", "data-stop": "", "data-start": "" }, KS_END.hide);
  const word = h("span", { class: "ks-word", "data-stop": look === "today" ? "" : null, role: "button", tabindex: "-1" }, KS_END.word);
  const open = h("div", { class: "ks-open" }, hide, h("p", {}, KS_END.p1), h("p", {}, KS_END.p2a, word, KS_END.p2b));
  const bubble = h("div", { class: "k2-answer ks-endans" }, open,
    h("span", { class: "k2-bspeak", html: ICONS2.speaker }), h("span", { class: "k2-copy", html: ICONS2.copy }));
  const btns = KS_END.choices.map((t) => h("button", { class: "ks-choice", type: "button", "data-stop": "" }, t));
  const menu = h("div", { class: "ks-menu" }, h("p", { class: "ks-menu-t" }, KS_END.ask), ...btns);
  const sc = h("div", { class: "scroll k2-scroll" }, h("div", { class: "k2-turn" }, qBubble2(KS_END.q, { stop: false }), bubble, menu));
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" },
    tabBar2(0), nameRow2(KS_END.q, 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dock2({ game: "No game", mode: "Strategy" })) });
  root.classList.add("ks", "ks-coverp");

  /* the walk stays on the answer and its choices: no Down past the last choice, no Up past "tap to hide" */
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (stop === hide && key === "Up") e.preventDefault();
    if (stop === btns[btns.length - 1] && key === "Down") e.preventDefault();
    if (key === "B" && stop && stop.closest(".ks-endans")) { e.preventDefault(); tell("B here would close the cover again. Not part of this walk."); }
  });
  hide.addEventListener("click", () => tell("A here would close the cover again. Not part of this walk."));
  word.addEventListener("click", () => tell(look === "today"
    ? "A on the word opens a small box with its meaning. Not part of this drawing."
    : "A finger can still tap the word to open its meaning; only the D-pad passes it by."));
  for (const b of btns) b.addEventListener("click", () => tell("A here picks this answer and asks again. Not part of this drawing."));
  root.ks = { reset() { sc.scrollTop = 0; Deck.setRing(root, hide); } };
  root.ks.reset();
  return root;
}
const KS_WALK = {
  today: [
    ["Down", "Down: from “tap to hide” to the underlined word, “bench”."],
    ["Down", "Down: from the word to the first choice."],
    ["Down", "Down: to the second choice."],
    ["Up", "Up: back to the first choice."],
    ["Up", "Up: back to the underlined word."],
    ["Up", "Up: back to “tap to hide”. The same stops, the other way."],
  ],
  A: [
    ["Down", "Down: from “tap to hide” straight to the first choice. The word is passed by."],
    ["Down", "Down: to the second choice."],
    ["Up", "Up: back to the first choice."],
    ["Up", "Up: back to “tap to hide”. The word is passed by again."],
  ],
};
function ksCoverCard(look) {
  return () => {
    const T = ksTimers();
    let panel;
    const startLine = "The cover is open and the ring is on “Spoiler — tap to hide”. Press Down, or Show me.";
    const ctl = ksControls({
      startLine, slow: true,
      reset: () => { T.stop(); panel.ks.reset(); },
      play: (k, tell) => {
        T.stop();
        Deck.activate(panel);
        panel.ks.reset();
        tell(startLine);
        const steps = KS_WALK[look];
        steps.forEach(([key, say], i) => T.at((1300 + i * KS_STEP * 1.25) * k, () => { Deck.press(panel, key); tell(`Press ${i + 1} of ${steps.length}: ${say}`); }));
        T.at((1300 + steps.length * KS_STEP * 1.25) * k, () => tell(`Done: ${look === "today" ? "three" : "two"} presses down to the last choice, the same back up.`));
      },
    });
    panel = ksCoverPanel(look, ctl.tell);
    const out = [panel, ctl.row];
    if (look === "A") {
      out.push(ksNote("The word keeps its dotted underline and a finger can still tap it. With the D-pad, its meaning can no longer be opened inside an opened cover."),
        ksWatch("Count the presses from “tap to hide” to the first choice: one."));
    } else {
      out.push(ksNote("This is what the code does since 2 December: Down and Up stop on the same places, the word included. It has not yet been checked on the Deck with a word in the answer."),
        ksWatch("Count the presses from “tap to hide” to the first choice: two, because the word is a stop."));
    }
    return out;
  };
}

/* ============================================================
   k4: the Kids lock and the "Offer to ask about new screenshots" switch
   ============================================================ */
const KS_SW = "Offer to ask about new screenshots";
const KS_SW_HELP = "A notice after each Steam screenshot. Needs 'Read game & screenshot context'.";
const KS_SW_LOCK = "Parental controls keep screenshot notices off.";
const KS_PRESETS = ["Save memory", "Balanced", "Best detail"];
const KS_SHOT_HELP = "For vision questions — lower quality uses less memory.";
/* the other seven sections in order, each with its summary at the plugin's defaults (board 9's copy) */
const KS_SECTIONS = [
  ["Text size", "Normal"],
  ["Remember what I typed", "off"],
  ["Story spoilers (Strategy mode)", "How much to hide: Default · Hide spoilers until I tap on"],
  ["Suggestion chips", "Show one chip instead of two off"],
  ["Voice input", "STT model: base.en"],
  ["AI voice & personality", "off"],
  ["Data", "Show Developer tab off"],
];
const KS_PERM = {
  banner: "Parental controls active: every switch here is off. Ask still works with your local AI. The switches come back when Steam unlocks. bonsAI does not filter what the AI says.",
  intro: "Everything here starts off until you turn it on. AI questions to a PC on your home network are not blocked by these switches.",
  rows: [
    ["Read game & screenshot context", "Attaches screenshots and game logs to your questions for the AI."],
    ["Save files to Desktop", "Saves notes and logs to Desktop/bonsAI_logs."],
    ["Voice input (microphone)", "Speak your question. Audio stays on this Deck, never saved."],
    ["Internet downloads", "Lets bonsAI download Ollama, models and the knowledge library. Off: nothing downloads."],
  ],
};

/* The Settings tab, folded, Screenshot quality open, with Steam's Kids lock on. look: "today" | "A" */
function ksLockPanel(look, tell) {
  const uid = ++KS_UID;
  const locked = look === "A";
  const s = { on: !locked, preset: 2 }; // today the switch shows the saved "on"; under A it reads off
  const stripL = h("span", { class: "ks-strip-l" }), stripT = h("span", {});
  const strip = h("div", { class: "ks-strip", hidden: true }, stripL, stripT);
  const helpFor = { shot: ["Screenshot quality", KS_SHOT_HELP], sw: [KS_SW, KS_SW_HELP] };
  const chs = KS_PRESETS.map((p) => h("button", { class: "ks-ch", type: "button", "data-stop": "", "data-row": "ksch" + uid, "data-help": "shot" }, p));
  const pill = h("span", { class: "ks-tsw", "aria-hidden": "true" });
  const swRow = h("button", { class: "ks-tog", type: "button", "data-stop": "", "data-start": "", "data-help": "sw", "aria-label": KS_SW },
    h("span", { class: "ks-tlab" }, h("span", {}, KS_SW), pill));
  const swWrap = h("div", { class: "ks-togwrap" + (locked ? " greyed" : "") }, swRow);
  const lockLine = locked ? h("div", { class: "ks-greyline" }, KS_SW_LOCK) : null;
  const sumT = h("span", { class: "ks-lst" });
  const line = (title, sumEl, open) => h("button", { class: "ks-line", type: "button", "data-stop": "" },
    h("span", { class: "ks-ln" }, title), h("span", { class: "ks-ls" }, sumEl), h("span", { class: "ks-lc", "aria-hidden": "true" }, open ? "▾" : "▸"));
  const first = line("Screenshot quality", sumT, true);
  const block0 = h("div", { class: "ks-fsec open" }, first, h("div", { class: "ks-fbody" }, h("div", { class: "ks-chrow" }, ...chs), swWrap, lockLine));
  const rest = KS_SECTIONS.map(([t, sm]) => {
    const ln = line(t, h("span", { class: "ks-lst" }, sm), false);
    ln.addEventListener("click", () => tell(`The “${t}” section opens here. Not part of this drawing.`));
    return h("div", { class: "ks-fsec" }, ln);
  });
  const sc = h("div", { class: "scroll ks-fscroll" }, block0, ...rest, h("div", { class: "ks-ftail" }));
  const all = h("button", { class: "ks-all", type: "button", "data-stop": "" }, h("span", { "aria-hidden": "true" }, "⊞"), "Open all");
  const setView = h("div", { class: "ks-view" }, tabBar2(2), h("div", { class: "k2-gap" }), sc, h("div", { class: "ks-fdock" }, all, strip));

  /* the Permissions tab under the lock, to compare: look only, no stops (Steam's disabled switches are not stops) */
  const permRows = KS_PERM.rows.map(([t, d]) => h("div", { class: "ks-prow" },
    h("div", { class: "ks-prow-tx" }, h("span", { class: "ks-prow-t" }, t), h("span", { class: "ks-prow-d" }, d)), h("span", { class: "ks-tsw" })));
  const permView = h("div", { class: "ks-view", hidden: true }, tabBar2(3),
    h("div", { class: "scroll ks-pscroll" }, h("div", { class: "ks-psec" }, "Permissions"),
      h("div", { class: "ks-banner" }, KS_PERM.banner), h("div", { class: "ks-pintro" }, KS_PERM.intro), ...permRows));

  const root = deckFrame({ body: h("div", { style: "display:contents" }, setView, permView), header: false });
  root.classList.add("ks", "ks-lockp");

  function paint() {
    chs.forEach((b, i) => { b.classList.toggle("on", i === s.preset); b.setAttribute("aria-pressed", String(i === s.preset)); });
    pill.classList.toggle("on", s.on);
    swRow.setAttribute("aria-pressed", String(s.on));
    /* the section's summary, by the plugin's rule: the choice first, then the switch with "on" or "off" */
    sumT.textContent = `${KS_PRESETS[s.preset]} · ${KS_SW} ${s.on ? "on" : "off"}`;
  }
  root.addEventListener("ringmove", (e) => {
    const k = e.detail.el && e.detail.el.dataset.help;
    const hp = k && helpFor[k];
    strip.hidden = !hp;
    if (hp) { stripL.textContent = hp[0]; stripT.textContent = hp[1]; }
  });
  chs.forEach((b, i) => b.addEventListener("click", () => { s.preset = i; paint(); tell(`Screenshot quality: ${KS_PRESETS[i]}.`); }));
  swRow.addEventListener("click", () => {
    if (locked) { tell("Nothing changes: the switch stays off and greyed while Steam's Kids lock is on."); return; }
    s.on = !s.on; paint();
    tell(s.on
      ? "On again, and saved. Still no notice comes while the Kids lock is on, so the switch says one thing and does another."
      : "Off, and saved. It looked as if it mattered, but under the Kids lock no notice comes either way.");
  });
  first.addEventListener("click", () => tell("A here closes the section. Not part of this drawing."));
  all.addEventListener("click", () => tell("Open all opens every section. Not part of this drawing."));

  root.ks = {
    reset() { s.on = !locked; s.preset = 2; paint(); permView.hidden = true; setView.hidden = false; sc.scrollTop = 0; Deck.setRing(root, swRow, { scroll: false }); },
    showPerms(on) {
      permView.hidden = !on; setView.hidden = on;
      if (on) Deck.setRing(root, null); else Deck.setRing(root, swRow, { scroll: false });
    },
  };
  root.ks.reset();
  return root;
}
function ksLockCard(look, { why } = {}) {
  return () => {
    let panel;
    const startLine = look === "A"
      ? "Steam's Kids lock is on. The switch is greyed and off, with one line under it. The ring is on it: press A, it changes nothing."
      : "Steam's Kids lock is on, but the switch looks as usable as any other, and on. The ring is on it: press A to flip it.";
    const said = h("span", { class: "ks-said", "aria-live": "polite" }, startLine);
    const tell = (t) => { said.textContent = t || ""; };
    panel = ksLockPanel(look, tell);
    const perms = ksToggle("Show the Permissions tab under the lock", (on) => {
      panel.ks.showPerms(on);
      tell(on
        ? "The Permissions tab under the lock: a yellow line at the top, and every switch greyed by Steam, off, with its usual words under it."
        : startLine);
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { panel.ks.reset(); perms.setAttribute("aria-pressed", "false"); tell(startLine); });
    const out = [];
    if (why) out.push(ksSug(why));
    out.push(h("p", { class: "ks-lockon" }, h("span", { class: "ks-lockdot", html: ICONS2.padlock }), "In both drawings Steam's Kids lock is on."),
      panel, h("div", { class: "ks-ctl" }, perms, again, said));
    if (look === "A") {
      out.push(ksNote("The greyed look is the one this switch already uses when “Read game & screenshot context” is off: the whole switch at 45%, still a stop, with a line under it in small blue-grey words. It shows off, as every switch on the Permissions tab does under the lock, and the section's summary then ends “off”."),
        ksNote("The words of the line are new. No switch line in the plugin names this lock yet; the first-time setup's downloads switch says “Parental controls keep internet downloads off.”, and this line is built the same way. The Permissions tab itself puts one line at the top instead."),
        ksWatch("Look at the switch: greyed, off, and one line saying why."));
    } else {
      out.push(ksNote("Today the switch shows what was saved before the lock, not the lock. A flip is saved, but no notice comes while the lock is on, whatever it says."),
        ksWatch("Look at the switch: nothing tells you the lock has turned it off."));
    }
    return out;
  };
}

/* the line above the cards */
function ksTop() {
  return h("p", { class: "ks-story" }, "Four small things, each a look or a walk you might want different. Each call has today's card first; pick on each call on its own.");
}

TABS.push({
  id: "p111-t6", n: 6, name: "Four small looks", stars: 1,
  title: "Four small looks: the About dropdown, a tall part's frame, an opened cover's walk, the Kids lock switch",
  controls: ksTop,
  today: [
    "On the About tab, the “Follow system” dropdown turns white while the ring is on it; everything around it is dark.",
    "When a tall part of an answer lines up at its top, its frame runs on under the bottom bar.",
    "In an opened ending cover, Down stops on an underlined word in the answer before the choice buttons.",
    "With Steam's Kids lock on, the “Offer to ask about new screenshots” switch still looks usable.",
  ],
  deciding: [
    "1. The dropdown with the ring on it: Steam's white, or dark.",
    "2. A tall part's frame: cut by the bar, or closed at the bar.",
    "3. The underlined word inside an opened cover: a stop on the walk, or not.",
    "4. The screenshot switch under the Kids lock: as today, or greyed with a line.",
  ],
  howto: "Tap a panel, then use the pad at the bottom of the page (or the arrow keys, Enter for A, Esc for B). Show me plays the presses for you; Slow motion halves their speed. Start again puts a drawing back.",
  options: [
    { id: "k1-today", group: "k1", groupTitle: "1. The “Follow system” dropdown on the About tab", label: "Today", today: true, title: "White while the ring is on it (Steam's own look)",
      desc: "Steam's dropdown turns white with dark words while it holds the ring, and dark grey when the ring leaves. The plugin sets no colour on it.",
      build: ksAboutCard("today") },
    { id: "k1-A", group: "k1", label: "A", title: "Dark, like the controls around it",
      desc: "The dropdown stays dark grey with the ring on it; a white ring around it shows where you are, as on the link buttons below.",
      build: ksAboutCard("A") },

    { id: "k2-today", group: "k2", groupTitle: "2. The frame around a tall part of an answer", label: "Today", today: true, title: "The frame runs on under the bottom bar",
      desc: "Lined up at its top, a part taller than the chat keeps its frame going under the bar, like its words. No bottom edge until you press Down again.",
      build: ksTallCard("today") },
    { id: "k2-A", group: "k2", label: "A", title: "The frame ends at the bar",
      desc: "A line is drawn along the bar's edge, closing the frame, while the part's words still go on under the bar.",
      build: ksTallCard("A") },

    { id: "k3-today", group: "k3", groupTitle: "3. An opened ending cover: the walk down to the choices", label: "Today", today: true, title: "Down stops on the underlined word",
      desc: "Down goes “tap to hide”, then the underlined word, then the first choice. Up goes back the same way.",
      build: ksCoverCard("today") },
    { id: "k3-A", group: "k3", label: "A", title: "The underlined word is not a stop here",
      desc: "Down goes from “tap to hide” straight to the first choice. The word stays underlined and can still be tapped.",
      build: ksCoverCard("A") },

    { id: "k4-today", group: "k4", groupTitle: "4. The Kids lock and the “Offer to ask about new screenshots” switch", label: "Today", today: true, title: "The switch still looks usable",
      desc: "Under the Kids lock the switch shows what was saved before, can be flipped and saves the flip, though no notice comes.",
      build: ksLockCard("today") },
    { id: "k4-A", group: "k4", label: "A", title: "Greyed and off, with one line under it",
      desc: "The switch is greyed and off while the lock is on, with “Parental controls keep screenshot notices off.” under it. A on it changes nothing.",
      build: ksLockCard("A", { why: "It says what is true: under the lock no notice comes, as every switch on the Permissions tab already shows." }) },
  ],
});
