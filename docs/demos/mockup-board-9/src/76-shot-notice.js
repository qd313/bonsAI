/* ============================================================
   Board 9, tab 6 (plan 110): a notice after a Steam screenshot. Four calls, one row of cards each:
     d1 the notice's words, d2 its switch in Settings and how it starts, d3 what a tap on it does, d4 when none shows.
   The brief is docs/planning/assets/110-mockup-briefs.md, "Tab 6"; the code facts are 110-code-look.md, section 4.
   Started from board 7's drawing of this notice (78-share.js, b7t6NoticeCard, and its panel), copied, not called.
   Today's words, copied from the code on 2026-12-05 (experimental, cb88ba1ea):
     the offer chip                        src/features/preset-carousel/FreshScreenshotChip.tsx:66
     "Screenshot attached" and its line    src/features/media/useFreshScreenshotOffer.ts:130-131
     "Remove attachment" (the X)           src/features/ask/bar/MainTabUnifiedAskBar.tsx:1010
     the two suggestion chips              src/features/preset-carousel/presets.ts:217, :201
     the question box's placeholder        src/features/ask/bar/askModeHints.ts:22 (Strategy)
     the permission's name                 src/features/permissions/PermissionsTab.tsx:219
     the Settings sections, their order,   src/features/settings/settingsTabFolds.ts (SETTINGS_SECTIONS,
       the quality buttons, the row's         SCREENSHOT_PRESET_LABEL, SETTINGS_ROW_HELP.screenshot) and the
       longer line and each summary           summary rule in src/features/folded-tabs/sectionSummary.ts, with the
                                              defaults in settings/bonsaiSettingsSchema.ts and bonsaiSettingsNormalizers.ts
     the rows inside the open section      src/features/settings/SettingsTab.tsx:210-226 (one choice row, nothing else)
     "Open all"                            src/features/folded-tabs/FoldAllButton.tsx:51
   Not in the plugin's code, so drawn as board 7 drew it: Steam's own "Screenshot taken" notice and how long it stays
   (4 seconds here); the logo on bonsAI's notice (the plugin hands Steam no picture for its notices today, so which
   icon Steam shows beside them is not known from the code); where Steam puts notices while Quick Access is open.
   New words, from the brief: the notice's two wordings, the switch's name, its longer line and its greyed line.
   Timing, from the brief and board 7: bonsAI's notice 1 second after Steam's (Steam's at 0.7 s, bonsAI's at 1.7 s),
   and bonsAI's stays 5 seconds. Show me plays everything twice as slow unless "Real speed" is on.
   Every name here starts with b9t6 / B9T6 so it cannot clash with another tab's file.
   ============================================================ */

const B9T6_STEAM = "Screenshot taken";
const B9T6_FROM = "bonsAI";
const B9T6_WORDS = { "d1-A": "Ask bonsAI about this screenshot", "d1-B": "Ask about this screenshot" };
const B9T6_OFFER = "Attach the screenshot you just took";
const B9T6_ATTACHED = ["Screenshot attached", "Recent screenshot ready for your next Ask."];
const B9T6_CHIPS = ["Which Ollama model fits my Deck setup?", "How do I fix Steam Input for this game?"];
const B9T6_PH = "Describe the level, boss, or puzzle you're stuck on.";
const B9T6_GAME = "Hollow Knight";
const B9T6_PERM = "Read game & screenshot context";
const B9T6_SW = "Offer to ask about new screenshots";
const B9T6_SW_HELP = "A notice after each Steam screenshot. Needs 'Read game & screenshot context'.";
const B9T6_SW_GREY = "Turn on 'Read game & screenshot context' first.";
const B9T6_PRESETS = ["Save memory", "Balanced", "Best detail"];
const B9T6_SHOT_HELP = "For vision questions — lower quality uses less memory.";
const B9T6_OPEN_ALL = "Open all";
/* the eight sections in order, each with its summary at the plugin's defaults */
const B9T6_SECTIONS = [
  ["Screenshot quality", "Save memory"],
  ["Text size", "Normal"],
  ["Remember what I typed", "off"],
  ["Story spoilers (Strategy mode)", "How much to hide: Default · Hide spoilers until I tap on"],
  ["Suggestion chips", "Show one chip instead of two off"],
  ["Voice input", "STT model: base.en"],
  ["AI voice & personality", "off"],
  ["Data", "Show Developer tab off"],
];
const B9T6_FRESH = { name: "20261205154512_1.jpg", size: "412 KB" };
const B9T6_ICON = {
  image: svg2('<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8 8"/>'),
  x: svg2('<path d="M6 6l12 12M18 6L6 18"/>'),
};
/* real times in milliseconds; Show me multiplies them by B9T6_SLOW unless Real speed is on */
const B9T6_SLOW = 2;
const B9T6_STEAM_AT = 700, B9T6_OURS_AT = 1700, B9T6_STEAM_FOR = 4000, B9T6_OURS_FOR = 5000;
const B9T6_STEP_MS = 1300; // the presses in call 3: about one a second and a bit, so each can be followed
let B9T6_UID = 0;

/* ---------- small shared pieces ---------- */
const B9T6_SCENES = [];
/* The placeholder game picture (board 7's), 1280 by 800 like a Deck screenshot. No real game art. */
function b9t6Scene(v = 0) {
  if (B9T6_SCENES[v]) return B9T6_SCENES[v];
  const P = [
    { s1: "#28406e", s2: "#e8955a", sun: "#ffd98a", far: "#46457a", near: "#2a3355", gr: "#1a2235" },
    { s1: "#0f2a2a", s2: "#3f7a5a", sun: "#d7f5c9", far: "#1f4a3a", near: "#163628", gr: "#0e1f17" },
  ][v % 2];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800">`
    + `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient></defs>`
    + `<rect width="1280" height="800" fill="url(#g)"/>`
    + `<circle cx="${930 - v * 170}" cy="290" r="90" fill="${P.sun}" opacity=".9"/>`
    + `<path d="M0 520 L180 380 L330 470 L520 300 L700 460 L860 360 L1060 480 L1280 340 L1280 800 L0 800Z" fill="${P.far}"/>`
    + `<path d="M0 600 C200 540 380 620 600 580 S1000 540 1280 600 L1280 800 L0 800Z" fill="${P.near}"/>`
    + `<rect y="660" width="1280" height="140" fill="${P.gr}"/>`
    + `<g transform="translate(${420 + v * 60} 560)"><rect x="-22" y="0" width="44" height="80" rx="14" fill="#f2ead8"/><circle cx="0" cy="-18" r="26" fill="#f2ead8"/>`
    + `<circle cx="-9" cy="-20" r="5" fill="#1a2235"/><circle cx="9" cy="-20" r="5" fill="#1a2235"/><path d="M26 30 L96 -30" stroke="#cfd8e6" stroke-width="10" stroke-linecap="round"/></g>`
    + `<g transform="translate(${860 - v * 40} 590)"><ellipse cx="0" cy="30" rx="90" ry="64" fill="#b8324a"/><circle cx="-30" cy="10" r="14" fill="#fff"/><circle cx="30" cy="10" r="14" fill="#fff"/>`
    + `<circle cx="-26" cy="12" r="6" fill="#111"/><circle cx="26" cy="12" r="6" fill="#111"/><path d="M-40 52 Q0 72 40 52" stroke="#5a0f1e" stroke-width="8" fill="none"/></g>`
    + `<g fill="#e84a5f"><circle cx="60" cy="60" r="16"/><circle cx="104" cy="60" r="16"/><circle cx="148" cy="60" r="16"/></g>`
    + `<rect x="40" y="96" width="220" height="14" rx="7" fill="#000" opacity=".4"/><rect x="40" y="96" width="${150 - v * 25}" height="14" rx="7" fill="#7fd1ff"/></svg>`;
  return (B9T6_SCENES[v] = "data:image/svg+xml," + encodeURIComponent(svg));
}
const b9t6Thumb = () => h("img", { class: "b9t6-thumb", src: b9t6Scene(0), alt: "" });
const b9t6Zoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;

/* A list of timers that can all be stopped at once. */
function b9t6Timers() {
  const list = [];
  return {
    at(ms, fn) { list.push({ t: setTimeout(fn, ms) }); },
    every(ms, fn) { list.push({ i: setInterval(fn, ms) }); },
    stop() { while (list.length) { const x = list.pop(); if (x.i != null) clearInterval(x.i); else clearTimeout(x.t); } },
  };
}
/* A switch on the page (not the plugin's): a pill and its words. */
function b9t6Toggle(label, onFlip) {
  const b = h("button", { type: "button", class: "b9t6-sw", "aria-pressed": "false" }, h("span", { class: "b9t6-pill", "aria-hidden": "true" }), label);
  b.addEventListener("click", () => { const next = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(next)); onFlip(next); });
  return b;
}
const b9t6Sug = (why) => h("p", { class: "b9t6-sug" }, h("span", { class: "b9t6-sug-mark" }, "suggested"), why);
const b9t6Note = (...t) => h("p", { class: "b9t6-note-p" }, ...t);
const b9t6Watch = (t) => h("p", { class: "b9t6-watch" }, t);
const b9t6Said = (first) => h("span", { class: "b9t6-said", "aria-live": "polite" }, first || "");

/* bonsAI's notice and Steam's, as the corner of the screen shows them */
const b9t6SteamNote = () => h("div", { class: "b9t6-note" }, h("img", { class: "b9t6-note-pic", src: b9t6Scene(0), alt: "" }), h("div", {}, h("b", {}, B9T6_STEAM)));
function b9t6OurNote(words, tag = "div", attrs = {}) {
  return h(tag, { class: "b9t6-note ours", ...attrs }, h("span", { class: "b9t6-note-logo", html: ICONS2.logo }), h("div", {}, h("small", {}, B9T6_FROM), h("b", {}, words)));
}

/* ---------- the whole Deck screen: a game, a flash, the two notices, a clock of real seconds ---------- */
function b9t6Screen(label) {
  const fl = h("div", { class: "b9t6-flash" });
  const steamSlot = h("div", { style: "display:contents" });
  const ourSlot = h("div", { style: "display:contents" });
  const notes = h("div", { class: "b9t6-notes" }, steamSlot, ourSlot);
  const clock = h("span", { class: "b9t6-clock" });
  const el = h("div", { class: "b9t6-screen", role: "img", "aria-label": label }, h("img", { src: b9t6Scene(0), alt: "" }), fl, notes, clock);
  let col = null;
  function show(slot, make, now) {
    const n = make();
    slot.replaceChildren(n);
    if (now) n.classList.add("in");
    else setTimeout(() => n.classList.add("in"), 30);
  }
  const hide = (slot) => { const n = slot.firstChild; if (n) n.classList.remove("in"); };
  return {
    el,
    flash() { fl.classList.remove("go"); void fl.offsetWidth; fl.classList.add("go"); },
    steam(on, { now = false } = {}) { if (on) show(steamSlot, b9t6SteamNote, now); else hide(steamSlot); },
    ours(words, { now = false } = {}) { if (words) show(ourSlot, () => b9t6OurNote(words), now); else hide(ourSlot); },
    clock(t) { clock.textContent = t || ""; },
    reset() { steamSlot.replaceChildren(); ourSlot.replaceChildren(); clock.textContent = ""; fl.classList.remove("go"); },
    openPanel(c) { col = c; if (!el.contains(c)) el.insertBefore(c, notes); el.classList.add("panel-open"); },
    closePanel() { if (col) col.remove(); el.classList.remove("panel-open"); },
  };
}
/* On a narrow screen (a phone) the drawing opens already scrolled to its right-hand side, where the notices arrive. */
function b9t6ScreenWrap(scr) {
  const wrap = h("div", { class: "b9t6-screen-wrap" }, scr.el);
  let done = false;
  const toCorner = () => { if (done || !wrap.clientWidth) return; done = true; wrap.scrollLeft = wrap.scrollWidth; };
  if (typeof IntersectionObserver !== "undefined") new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) toCorner(); }).observe(wrap);
  setTimeout(toCorner, 300);
  return wrap;
}
const b9t6ScreenSize = () => b9t6Note("The whole Deck screen at its real size, 853 by 533 points. On a phone it opens at the right-hand side, where the notices arrive; scroll sideways to see the rest.");

/* Show me, Real speed and the line saying what happens, for the drawings that play out in time. */
function b9t6PlayRow(play, first, extra = []) {
  let real = false;
  const said = b9t6Said(first);
  const show = h("button", { type: "button", class: "b9t6-show" }, "▶ Show me");
  show.addEventListener("click", () => play(real ? 1 : B9T6_SLOW, said));
  const speed = b9t6Toggle("Real speed (off: slow motion)", (on) => { real = on; });
  return h("div", { class: "b9t6-ctl" }, show, ...extra, speed, said);
}
/* a clock of real seconds, running while a story plays */
function b9t6RunClock(T, scr, k, label = () => "") {
  const t0 = Date.now();
  const tick = () => scr.clock(`${((Date.now() - t0) / k / 1000).toFixed(1)} s${label()}`);
  tick();
  T.every(100, tick);
}

/* ---------- call d1: the words ---------- */
function b9t6WordsCard(kind, { why } = {}) {
  return () => {
    const words = B9T6_WORDS[kind] || null;
    const scr = b9t6Screen(words ? "The whole Deck screen with a game, and Steam's and bonsAI's notices in its corner" : "The whole Deck screen with a game, and Steam's notice in its corner");
    const still = () => { scr.reset(); scr.steam(true, { now: true }); if (words) scr.ours(words, { now: true }); };
    still();
    const T = b9t6Timers();
    const play = (k, said) => {
      const tell = (t) => { said.textContent = t; };
      T.stop(); scr.reset(); scr.flash();
      b9t6RunClock(T, scr, k);
      tell("You press Steam + R1 in the game. The screen flashes: Steam saved the picture.");
      T.at(B9T6_STEAM_AT * k, () => { scr.steam(true); tell(words ? "Steam's own notice arrives…" : "Steam's own notice arrives. Nothing comes from bonsAI."); });
      if (words) T.at(B9T6_OURS_AT * k, () => { scr.ours(words); tell("…and about a second later bonsAI's arrives under it."); });
      T.at((B9T6_STEAM_AT + B9T6_STEAM_FOR) * k, () => { scr.steam(false); if (words) tell("Steam's goes. bonsAI's stays a little longer, about five seconds in all."); });
      const end = words ? B9T6_OURS_AT + B9T6_OURS_FOR : B9T6_STEAM_AT + B9T6_STEAM_FOR;
      if (words) T.at(end * k, () => scr.ours(null));
      T.at((end + 500) * k, () => { T.stop(); scr.clock(""); tell("Both notices go by themselves. Press Show me to watch again."); });
    };
    const out = [];
    if (why) out.push(b9t6Sug(why));
    out.push(b9t6ScreenSize(), b9t6ScreenWrap(scr),
      b9t6PlayRow(play, words ? "Both notices are shown. Show me plays them as they would arrive." : "Steam's notice is shown. Show me plays it as it would arrive."));
    if (words) out.push(b9t6Note(h("b", {}, "Steam shows its own notice first; bonsAI's follows about a second later and stays about five seconds.")));
    out.push(b9t6Note("How long Steam's own notice stays is drawn, not measured (4 seconds here)."),
      b9t6Watch(words ? "Look at the corner: Steam's notice, then bonsAI's under it. Can you read bonsAI's words at a glance?" : "Look at the corner: one notice, Steam's own."));
    return out;
  };
}

/* ---------- call d2: the switch in Settings ---------- */
/* The Settings tab, folded, with Screenshot quality open. kind: "today" (no switch) | "off" | "on" (the new switch). */
function b9t6SettingsPanel(kind, tell) {
  const uid = ++B9T6_UID;
  const hasSw = kind !== "today";
  const s = { sw: kind === "on", perm: true, preset: 0 };
  const stripL = h("span", { class: "b9t6-strip-l" }), stripT = h("span", {});
  const strip = h("div", { class: "b9t6-strip", "aria-live": "polite", hidden: true }, stripL, stripT);
  const helpFor = { shot: [B9T6_SECTIONS[0][0], B9T6_SHOT_HELP], sw: [B9T6_SW, B9T6_SW_HELP] };

  const chs = B9T6_PRESETS.map((p) => h("button", { class: "b9t6-ch", type: "button", "data-stop": "", "data-row": "b9t6ch" + uid, "data-help": "shot" }, p));
  const pill = h("span", { class: "b9t6-tsw", "aria-hidden": "true" });
  const swRow = hasSw ? h("button", { class: "b9t6-tog new", type: "button", "data-stop": "", "data-help": "sw", "aria-label": B9T6_SW },
    h("span", { class: "b9t6-tlab" }, h("span", {}, B9T6_SW), pill)) : null;
  const grey = hasSw ? h("div", { class: "b9t6-greyline", hidden: true }, B9T6_SW_GREY) : null;
  const sum0t = h("span", { class: "b9t6-lst" });
  const sum0 = h("span", { class: "b9t6-ls" }, sum0t);
  const line = (title, sumEl, open) => h("button", { class: "b9t6-line", type: "button", "data-stop": "" },
    h("span", { class: "b9t6-ln" }, title), sumEl, h("span", { class: "b9t6-lc", "aria-hidden": "true" }, open ? "▾" : "▸"));
  const first = line(B9T6_SECTIONS[0][0], sum0, true);
  const block0 = h("div", { class: "b9t6-sec open" }, first, h("div", { class: "b9t6-body" }, h("div", { class: "b9t6-chrow" }, ...chs), swRow, grey));
  const rest = B9T6_SECTIONS.slice(1).map(([t, sm]) => {
    const ln = line(t, h("span", { class: "b9t6-ls" }, h("span", { class: "b9t6-lst" }, sm)), false);
    ln.addEventListener("click", () => tell(`The “${t}” section opens here. Not part of this drawing.`));
    return h("div", { class: "b9t6-sec" }, ln);
  });
  const sc = h("div", { class: "scroll b9t6-scroll" }, block0, ...rest, h("div", { class: "b9t6-tail" }));
  const all = h("button", { class: "b9t6-all", type: "button", "data-stop": "" }, h("span", { "aria-hidden": "true" }, "⊞"), B9T6_OPEN_ALL);
  const holder = h("div", { style: "display:contents" }, tabBar2(2), h("div", { class: "k2-gap" }), sc, h("div", { class: "b9t6-dock" }, all, strip));
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("b9t6-set");

  function paint() {
    chs.forEach((b, i) => { b.classList.toggle("on", i === s.preset); b.setAttribute("aria-pressed", String(i === s.preset)); });
    if (swRow) {
      pill.classList.toggle("on", s.sw);
      swRow.classList.toggle("grey", !s.perm);
      swRow.setAttribute("aria-pressed", String(s.sw));
      grey.hidden = s.perm;
    }
    // the section's summary, by the plugin's rule: the choice first, then the switch with "on" or "off"
    sum0t.textContent = hasSw ? `${B9T6_PRESETS[s.preset]} · ${B9T6_SW} ${s.sw ? "on" : "off"}` : B9T6_PRESETS[s.preset];
  }
  root.addEventListener("ringmove", (e) => {
    const k = e.detail.el && e.detail.el.dataset.help;
    const hp = k && helpFor[k];
    strip.hidden = !hp;
    if (hp) { stripL.textContent = hp[0]; stripT.textContent = hp[1]; }
  });
  chs.forEach((b, i) => b.addEventListener("click", () => { s.preset = i; paint(); tell(`Screenshot quality: ${B9T6_PRESETS[i]}.${hasSw ? " The switch under it is not touched." : ""}`); }));
  if (swRow) swRow.addEventListener("click", () => {
    if (!s.perm) { tell(`Greyed: it cannot be changed until “${B9T6_PERM}” is on, on the Permissions tab.`); return; }
    s.sw = !s.sw; paint();
    tell(s.sw ? "On: bonsAI's notice will show after each Steam screenshot. The grey summary on the section's line now ends “on”." : "Off: no notice from bonsAI after a screenshot. The offer in the chips' place still shows when you open bonsAI.");
  });
  first.addEventListener("click", () => tell("A here closes the section. Not part of this drawing."));
  all.addEventListener("click", () => tell("Open all opens every section. Not part of this drawing."));

  const start = swRow || chs[0];
  start.setAttribute("data-start", "");
  root.b9t6 = {
    setPerm(on) { s.perm = on; paint(); },
    reset() { Object.assign(s, { sw: kind === "on", perm: true, preset: 0 }); paint(); sc.scrollTop = 0; Deck.setRing(root, start, { scroll: false }); },
  };
  root.b9t6.reset();
  return root;
}
function b9t6SwitchCard(kind, { why } = {}) {
  return () => {
    const said = b9t6Said();
    const tell = (t) => { said.textContent = t || ""; };
    const panel = b9t6SettingsPanel(kind, tell);
    const ctl = h("div", { class: "b9t6-ctl" });
    let perm = null;
    if (kind !== "today") {
      perm = b9t6Toggle(`Show it with “${B9T6_PERM}” off`, (on) => {
        panel.b9t6.setPerm(!on);
        tell(on ? `With “${B9T6_PERM}” off (on the Permissions tab), the switch is greyed and the line under it says what to do first. It is a state, not a choice: no pick needed.` : "The permission is back on: the switch works again.");
      });
    }
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { panel.b9t6.reset(); if (perm) perm.setAttribute("aria-pressed", "false"); tell(startLine); });
    const startLine = kind === "today"
      ? "The Settings tab today, Screenshot quality open. The ring is on the first quality button; the strip at the bottom shows that row's longer line."
      : `The new switch sits under the quality buttons, ${kind === "on" ? "on" : "off"} at the start. The ring is on it, so the strip at the bottom shows its longer line. Tap it to flip it.`;
    ctl.append(...(perm ? [perm] : []), again, said);
    tell(startLine);
    const out = [];
    if (why) out.push(b9t6Sug(why));
    out.push(panel, ctl);
    if (kind === "today") {
      out.push(b9t6Note("bonsAI has no switch for any of its notices today: the “reply is ready” notice has none either. The new switch would be the first."),
        b9t6Watch("Look at the Screenshot quality section: one row, the three quality buttons."));
    } else {
      out.push(b9t6Note("Its longer line is not printed under the switch: on the folded Settings tab every row's longer line shows in the strip at the bottom while the ring is on that row. The thin yellow edge only marks what is new; it is not part of the plugin."),
        b9t6Note("The section is still called “Screenshot quality”, now holding a switch that is not about quality."),
        b9t6Watch("Look at where the switch sits, at the section's grey summary on its line, and at the strip. Tap the first button under the panel to see the switch greyed."));
    }
    return out;
  };
}

/* ---------- call d3: what a tap on the notice does ---------- */
/* The Main tab, 300 by 454, first covered by the game (Quick Access closed) with the notices in its corner.
   kind: "today" (no bonsAI notice: you open bonsAI yourself) | "d3-A" (the offer waits) | "d3-B" (already attached). */
function b9t6TapPanel(kind, tell) {
  const uid = ++B9T6_UID;
  const s = { game: true, offer: false, att: false };
  const T = b9t6Timers();
  const sc = h("div", { class: "scroll k2-scroll" }, h("div", { class: "turn" }, qBubble2(SAMPLE.q, { stop: false }), aBubble2(SAMPLE.a, { stopEach: false })));
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(pin).observe(sc);

  const chips = B9T6_CHIPS.map((t) => h("button", { class: "b9t6-chip", type: "button", "data-stop": "", "data-row": "b9t6c" + uid, title: t }, t));
  const chipRow = h("div", { class: "b9t6-chips" }, ...chips);
  const offer = h("button", { class: "b9t6-offer", type: "button", "data-stop": "", hidden: true }, b9t6Thumb(), h("span", {}, B9T6_OFFER));
  const field = h("button", { class: "k2-field", type: "button", "data-stop": "", "data-box": "" }, B9T6_PH);
  const strip = "b9t6s" + uid;
  const badge = h("span", { class: "b9t6-badge", hidden: true }, "1");
  const clip = h("button", { class: "k2-ic b9t6-clip", type: "button", "data-stop": "", "data-row": strip, "aria-label": "Attach screenshot to Ask" },
    h("span", { class: "b9t6-clipi", html: ICONS2.clip }), badge);
  const mode = h("button", { class: "k2-mode", type: "button", "data-stop": "", "data-row": strip }, "Strategy");
  const mic = h("button", { class: "k2-ic k2-mic", type: "button", "data-stop": "", "data-row": strip, "aria-label": "Speak", html: ICONS2.mic });
  const ask = h("button", { class: "k2-ask", type: "button", "data-stop": "", "data-row": strip }, "Ask", h("span", { html: ICONS2.send }));
  const box = h("div", { class: "k2-box" }, h("span", { class: "k2-avatar" }), field,
    h("div", { class: "k2-strip" }, clip, h("span", { class: "k2-game" }, h("span", { html: ICONS2.game }), B9T6_GAME), mode, mic, ask));
  const attPv = h("button", { class: "b9t6-att-pv", type: "button", "data-stop": "", "data-row": "b9t6a" + uid },
    h("span", { class: "b9t6-att-i", html: B9T6_ICON.image }), h("img", { class: "b9t6-big", src: b9t6Scene(0), alt: B9T6_FRESH.name }),
    h("div", { class: "b9t6-att-tx" }, h("span", { class: "b9t6-att-n" }, B9T6_FRESH.name), h("span", { class: "b9t6-att-s" }, B9T6_FRESH.size)));
  const attX = h("button", { class: "b9t6-att-x", type: "button", "data-stop": "", "data-row": "b9t6a" + uid, "aria-label": "Remove attachment", html: B9T6_ICON.x });
  const attRow = h("div", { class: "b9t6-att", hidden: true }, attPv, attX);
  const dock = h("div", { class: "k2-dock" }, h("div", { class: "b9t6-host" }, chipRow, offer), box, attRow);
  const holder = h("div", { style: "display:contents" }, tabBar2(0), nameRow2("Hollow Knight help", 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dock);
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("b9t6");
  const qam = $(".qam", root);

  function paint(arrive) {
    offer.hidden = !s.offer;
    chipRow.hidden = s.offer;
    attRow.hidden = !s.att;
    badge.hidden = !s.att;
    offer.classList.toggle("arrive", !!arrive && s.offer);
    attRow.classList.toggle("arrive", !!arrive && s.att);
  }
  let toastEl = null;
  function toast([title, body]) {
    if (toastEl) toastEl.remove();
    const el = h("div", { class: "b9t6-toast", role: "status" }, h("span", { class: "b9t6-toast-i", html: ICONS2.logo }), h("div", {}, h("b", {}, title), h("span", {}, body)));
    toastEl = el; qam.append(el);
    T.at(2800, () => { el.remove(); if (toastEl === el) toastEl = null; });
  }
  function tapFx(el) {
    const z = b9t6Zoom(), q = qam.getBoundingClientRect(), r = el.getBoundingClientRect();
    const fx = h("span", { class: "b9t6-tapfx" });
    fx.style.left = ((r.left + r.width / 2 - q.left) / z) + "px";
    fx.style.top = ((r.top + r.height / 2 - q.top) / z) + "px";
    qam.append(fx);
    T.at(750, () => fx.remove());
  }

  let gameEl = null, tapEl = null;
  function gameOn() {
    if (gameEl) gameEl.remove();
    const steamN = b9t6SteamNote(); steamN.classList.add("in");
    const kids = [h("img", { src: b9t6Scene(0), alt: "The game, with Quick Access closed" }), h("span", { class: "b9t6-game-l" }, "The game (the screen cut to the panel's width)")];
    if (kind === "today") {
      tapEl = h("button", { class: "b9t6-open", type: "button", "data-stop": "" }, "Open bonsAI yourself (a board button)");
      kids.push(h("div", { class: "b9t6-notes" }, steamN), tapEl);
    } else {
      tapEl = b9t6OurNote(B9T6_WORDS["d1-A"], "button", { type: "button", "data-stop": "", "aria-label": "bonsAI's notice: " + B9T6_WORDS["d1-A"] });
      tapEl.classList.add("in");
      kids.push(h("div", { class: "b9t6-notes" }, steamN, tapEl));
    }
    tapEl.addEventListener("click", () => api.tap());
    gameEl = h("div", { class: "b9t6-game" }, ...kids);
    qam.append(gameEl);
    s.game = true;
    Deck.setRing(root, tapEl, { scroll: false });
  }
  function attach() {
    s.offer = false; s.att = true; paint(true);
    Deck.setRing(root, field, { scroll: false });
    toast(B9T6_ATTACHED);
    tell("Attached: the picture's row is under the question box, the suggestion chips are back, and the ring is on the question box. A notice says so, as today.");
  }

  root.addEventListener("deckkey", (e) => {
    if (!s.game) return;
    e.preventDefault();
    if (e.detail.key === "A" && tapEl) tapEl.click();
  });
  offer.addEventListener("click", attach);
  attX.addEventListener("click", () => { s.att = false; paint(); Deck.setRing(root, field, { scroll: false }); tell("Removed: the picture is no longer attached. Nothing was sent."); });
  attPv.addEventListener("click", () => tell("The picture's row opens the picker, to choose another. Not part of this drawing."));
  field.addEventListener("click", () => tell("On the Deck, A here opens the keyboard to type a question."));
  for (const c of chips) c.addEventListener("click", () => tell("A suggestion chip puts its question in the box. Not part of this drawing."));
  for (const b of [clip, mode, mic, ask]) b.addEventListener("click", () => tell("Not part of this drawing."));

  const api = {
    reset() {
      T.stop();
      if (toastEl) toastEl.remove();
      toastEl = null;
      for (const fx of $$(".b9t6-tapfx", qam)) fx.remove();
      Object.assign(s, { offer: false, att: false });
      paint();
      gameOn();
      pin();
    },
    tap() {
      if (!s.game || !tapEl) return;
      tapFx(tapEl);
      T.at(380, () => {
        if (gameEl) gameEl.remove();
        gameEl = null; s.game = false;
        if (kind === "d3-B") s.att = true; else s.offer = true;
        paint(true);
        pin();
        Deck.setRing(root, field, { scroll: false });
        tell(kind === "today" ? "You opened Quick Access and bonsAI yourself. The offer waits in the suggestion chips' place; the ring is on the question box. Up, then A, attaches it."
          : kind === "d3-B" ? "The tap opened Quick Access on bonsAI's Main tab with the picture already attached: its row is under the question box with the X to remove it. The ring is on the question box: type your question."
          : "The tap opened Quick Access on bonsAI's Main tab. The offer waits in the suggestion chips' place; the ring is on the question box. Up, then A, attaches it.");
      });
    },
  };
  root.b9t6 = api;
  api.reset();
  return root;
}
function b9t6TapSteps(kind, api) {
  const P = (k, say, more = {}) => ({ k, say, cap: { Up: "▲", A: "A" }[k], ...more });
  const shot = { pre: "Steam + R1", fn: () => api.reset(), wait: 2400,
    say: kind === "today" ? "You take a screenshot in the game. Steam's own notice shows; nothing comes from bonsAI." : "You take a screenshot in the game. Steam's notice shows, and bonsAI's under it." };
  const tap = { pre: kind === "today" ? "Open bonsAI" : "Tap the notice", fn: () => api.tap(), wait: 2800,
    say: kind === "today" ? "You open Quick Access and go to bonsAI yourself…" : "You tap bonsAI's notice. Quick Access opens on bonsAI's Main tab…" };
  if (kind === "d3-B") return [shot, tap, { say: "…the picture is already attached, with its X to remove it, and the ring is on the question box. The tap was the yes.", wait: 2400 }];
  return [shot, tap, P("Up", "Press 1 of 2: Up. The ring moves to the offer, in the suggestion chips' place."),
    P("A", "Press 2 of 2: A. Attached: the picture's row is under the question box, the chips are back, the ring is on the question box.", { wait: 3000 })];
}
function b9t6TapCard(kind, { why } = {}) {
  return () => {
    const said = b9t6Said();
    const tell = (t) => { said.textContent = t || ""; };
    const panel = b9t6TapPanel(kind, tell);
    const api = panel.b9t6;
    const R = b9t6Timers();
    const steps = b9t6TapSteps(kind, api);
    const capEls = steps.filter((st) => st.pre || st.cap).map((st) => h("span", { class: "b9t6-cap" + (st.pre ? " pre" : "") }, st.pre || st.cap));
    const n = steps.filter((st) => st.k).length;
    const caps = h("div", { class: "b9t6-caps", "aria-label": "The steps" }, h("span", {}, "The steps:"), ...capEls,
      h("b", {}, n ? ` then ${n} ${n === 1 ? "press" : "presses"}` : " and nothing more to press"));
    const light = (i) => capEls.forEach((c, j) => { c.classList.toggle("on", j === i); c.classList.toggle("done", j < i); });
    const startLine = kind === "today"
      ? "You have just taken a screenshot: Steam's notice is in the corner. Tap “Open bonsAI yourself”, or press Show me."
      : "You have just taken a screenshot: bonsAI's notice is in the corner. Tap it, or press Show me.";
    const show = h("button", { type: "button", class: "b9t6-show" }, "▶ Show me");
    show.addEventListener("click", () => {
      R.stop();
      Deck.activate(panel);
      let t = 0, c = 0;
      steps.forEach((st) => {
        const ci = st.pre || st.cap ? c++ : -1;
        R.at(t, () => { if (st.fn) st.fn(); if (st.k) Deck.press(panel, st.k); if (ci >= 0) light(ci); tell(st.say); });
        t += st.wait || B9T6_STEP_MS;
      });
      R.at(t, () => light(capEls.length));
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { R.stop(); light(-1); api.reset(); tell(startLine); });
    tell(startLine);
    const out = [];
    if (why) out.push(b9t6Sug(why));
    out.push(caps, panel, h("div", { class: "b9t6-ctl" }, show, again, said));
    if (kind === "d3-B") out.push(b9t6Note("No “Screenshot attached” notice is drawn on opening: the picture in its row says it. Today a notice says so when the offer is used."));
    if (kind === "today") out.push(b9t6Note("“Open bonsAI yourself” is the board's own button, standing in for opening Quick Access and going to bonsAI's tab."));
    out.push(b9t6Watch(kind === "today" ? "Watch: you open bonsAI yourself, then Up and A."
      : kind === "d3-B" ? "Watch: one tap, and the picture is already attached. The X takes it off."
      : "Watch: one tap, then Up and A, as the offer works today."));
    return out;
  };
}

/* ---------- call d4: when no notice shows ---------- */
/* The plugin's Main tab, still, inside the open Quick Access column at the screen's right. */
function b9t6MiniPanel() {
  const chipRow = h("div", { class: "b9t6-chips" }, ...B9T6_CHIPS.map((t) => h("span", { class: "b9t6-chip" }, t)));
  const offer = h("div", { class: "b9t6-offer", hidden: true }, b9t6Thumb(), h("span", {}, B9T6_OFFER));
  const box = h("div", { class: "k2-box" }, h("span", { class: "k2-avatar" }), h("span", { class: "k2-field" }, B9T6_PH),
    h("div", { class: "k2-strip" }, h("span", { class: "k2-ic", html: ICONS2.clip }), h("span", { class: "k2-game" }, h("span", { html: ICONS2.game }), B9T6_GAME),
      h("span", { class: "k2-mode" }, "Strategy"), h("span", { class: "k2-ic k2-mic", html: ICONS2.mic }), h("span", { class: "k2-ask" }, "Ask", h("span", { html: ICONS2.send }))));
  const sc = h("div", { class: "scroll k2-scroll" }, h("div", { class: "turn" }, qBubble2(SAMPLE.q, { stop: false }), aBubble2(SAMPLE.a, { stopEach: false })));
  const qam = h("div", { class: "qam", style: `height:${PANEL.h}px` }, tabBar2(0), nameRow2("Hollow Knight help", 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc,
    h("div", { class: "k2-dock" }, h("div", { class: "b9t6-host" }, chipRow, offer), box));
  const col = h("div", { class: "b9t6-qamcol b9t6" }, h("span", { class: "b9t6-qamcol-l" }, "Quick Access, open on bonsAI"), qam);
  return {
    el: col,
    offer(on) { offer.hidden = !on; chipRow.hidden = on; offer.classList.toggle("arrive", on); },
    pin() { sc.scrollTop = sc.scrollHeight; },
  };
}
function b9t6BurstCard(kind, { why } = {}) {
  return () => {
    const scr = b9t6Screen("The whole Deck screen with a game; three screenshots in ten seconds and the notices they bring");
    const mini = b9t6MiniPanel();
    const tapNow = h("p", { class: "b9t6-tapnow", "aria-live": "polite" });
    const T = b9t6Timers();
    const words = B9T6_WORDS["d1-A"];
    const SHOTS = [0, 4000, 8000];
    let shotNo = 0;
    const setTap = (n) => tapNow.replaceChildren(...(n ? ["A tap on bonsAI's notice now would offer ", h("b", {}, `screenshot ${n}`), ", the newest."] : []));

    const playBurst = (k, said) => {
      const tell = (t) => { said.textContent = t; };
      T.stop(); scr.reset(); scr.closePanel(); setTap(0); shotNo = 0;
      b9t6RunClock(T, scr, k, () => (shotNo ? ` · screenshot ${shotNo} of 3` : ""));
      let oursUp = false;
      SHOTS.forEach((at, i) => {
        const n = i + 1;
        T.at(at * k, () => {
          shotNo = n; scr.flash();
          if (kind === "d4-A" && n > 1) {
            if (oursUp) { setTap(n); tell(`Screenshot ${n}. Steam's notice again. bonsAI's stays as it is, no second one; a tap on it would now offer screenshot ${n}.`); }
            else tell(`Screenshot ${n}. Steam's notice again. bonsAI's does not come back: this is still within ten seconds of the first.`);
          } else tell(`Screenshot ${n} of 3.${kind === "today" ? " Steam's notice; nothing from bonsAI." : ""}`);
        });
        T.at((at + B9T6_STEAM_AT) * k, () => scr.steam(true));
        if (kind === "d4-B" || (kind === "d4-A" && n === 1)) {
          T.at((at + B9T6_OURS_AT) * k, () => {
            scr.ours(words); oursUp = true; setTap(n);
            if (kind === "d4-B") tell(n === 1 ? "bonsAI's notice arrives under Steam's." : `bonsAI's notice arrives again, in place of the last one (bonsAI shows one notice at a time).`);
            else tell("bonsAI's notice arrives under Steam's: one notice for the whole burst.");
          });
          if (kind === "d4-A" || n === 3) T.at((at + B9T6_OURS_AT + B9T6_OURS_FOR) * k, () => { scr.ours(null); oursUp = false; setTap(0); });
        }
      });
      const last = SHOTS[2];
      T.at((last + B9T6_STEAM_AT + B9T6_STEAM_FOR) * k, () => scr.steam(false));
      const end = kind === "d4-B" ? last + B9T6_OURS_AT + B9T6_OURS_FOR + 500 : last + B9T6_STEAM_AT + B9T6_STEAM_FOR + 500;
      T.at(end * k, () => {
        T.stop(); scr.clock("");
        tell(kind === "today" ? "Three screenshots, three of Steam's own notices, nothing from bonsAI. Open bonsAI now and the newest, screenshot 3, is offered in the chips' place."
          : kind === "d4-A" ? "Three screenshots in ten seconds, one notice from bonsAI. Open bonsAI now and the newest, screenshot 3, is offered."
          : "Three screenshots, three notices from bonsAI, each in place of the one before.");
      });
    };
    const playOpen = (k, said) => {
      const tell = (t) => { said.textContent = t; };
      T.stop(); scr.reset(); setTap(0); shotNo = 0;
      scr.openPanel(mini.el); mini.offer(false); mini.pin();
      b9t6RunClock(T, scr, k);
      scr.flash();
      tell("bonsAI's panel is open. You take a screenshot (Steam + R1).");
      T.at(B9T6_STEAM_AT * k, () => { scr.steam(true); tell("Steam's own notice arrives (where Steam puts it while the menu is open is drawn, not known)."); });
      T.at(B9T6_OURS_AT * k, () => {
        if (kind === "today") { tell("Nothing changes in the panel: today the offer looks for a new picture only when the panel opens. Close bonsAI and open it again, and it is there."); return; }
        mini.offer(true);
        if (kind === "d4-B") { scr.ours(words); tell("bonsAI's notice arrives too, just left of the menu (on a phone, scroll left to see it), and the offer appears in the panel, in the suggestion chips' place."); }
        else tell("No notice from bonsAI: its panel is open, and the offer appears right there, in the suggestion chips' place.");
      });
      T.at((B9T6_STEAM_AT + B9T6_STEAM_FOR) * k, () => scr.steam(false));
      const end = kind === "d4-B" ? B9T6_OURS_AT + B9T6_OURS_FOR : B9T6_STEAM_AT + B9T6_STEAM_FOR;
      if (kind === "d4-B") T.at(end * k, () => scr.ours(null));
      T.at((end + 500) * k, () => { T.stop(); scr.clock(""); });
    };
    let real = false;
    const said = b9t6Said("Press Show me: three screenshots within ten seconds. The clock counts real seconds; the drawing plays twice as slow.");
    const show = h("button", { type: "button", class: "b9t6-show" }, "▶ Show me: three screenshots");
    show.addEventListener("click", () => playBurst(real ? 1 : B9T6_SLOW, said));
    const showOpen = h("button", { type: "button", class: "b9t6-show" }, "▶ Show me: with bonsAI open");
    showOpen.addEventListener("click", () => playOpen(real ? 1 : B9T6_SLOW, said));
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { T.stop(); scr.reset(); scr.closePanel(); setTap(0); said.textContent = "Back to the start: the game, nothing on screen."; });
    const speed = b9t6Toggle("Real speed (off: slow motion)", (on) => { real = on; });
    const out = [];
    if (why) out.push(b9t6Sug(why));
    out.push(b9t6ScreenSize(), b9t6ScreenWrap(scr), tapNow, h("div", { class: "b9t6-ctl" }, show, showOpen, again, speed, said));
    if (kind !== "today") out.push(b9t6Note("Today the offer looks for a new picture only when bonsAI's panel opens. For it to appear in a panel that is already open, as drawn here, the new screenshot watch would have to update it too."));
    if (kind === "d4-A") out.push(b9t6Note("The ten seconds are counted from the first notice. A screenshot after that brings a new notice."));
    out.push(b9t6Watch(kind === "today" ? "Watch the corner: only Steam's notices, three times."
      : kind === "d4-A" ? "Watch the corner: one bonsAI notice for three screenshots, and none at all while bonsAI is open."
      : "Watch the corner: bonsAI's notice comes back after every screenshot, even with bonsAI open."));
    return out;
  };
}

/* the story above the cards */
function b9t6Top() {
  return h("div", {},
    h("p", { class: "b9t6-story" }, "You take a screenshot in a game with Steam + R1. Should bonsAI say, right then, that you can ask about it? Four small calls: the words, the switch, what a tap does, and when it stays quiet."),
    h("p", { class: "b9t6-note-p" }, "Suggested: ", h("b", {}, "A"), " for the words, ", h("b", {}, "off"), " at the start, ", h("b", {}, "B"), " for the tap (already attached), ", h("b", {}, "A"), " for quiet times (one notice per burst, none while bonsAI is open)."));
}

TABS.push({
  id: "p110-t6", n: 6, name: "Screenshot notice", stars: 2, wide: true,
  title: "A notice after a Steam screenshot",
  controls: b9t6Top,
  today: [
    "After a Steam screenshot only Steam's own notice shows. bonsAI says nothing until you open it.",
    "Open bonsAI within two minutes and the picture is offered in the suggestion chips' place: “Attach the screenshot you just took”. Up, then A, attaches it.",
    "With “Read game & screenshot context” off, or with the Kids lock on, nothing is offered.",
  ],
  deciding: [
    "1. The words on bonsAI's notice.",
    "2. Its switch in Settings, and whether it starts off or on.",
    "3. What a tap on the notice does.",
    "4. When no notice shows: several screenshots in a row, and while bonsAI is already open.",
  ],
  howto: "Press Show me under a drawing and watch. Everything plays in slow motion, twice as slow, and a clock in the corner counts the real seconds; switch on Real speed to see it as fast as it would really be. The whole-screen drawings are the Deck's real size: on a phone they open at the corner where the notices arrive; scroll sideways to see the rest. The Settings and Main tab panels are the plugin's real size: tap a panel, then use the pad at the bottom of the page. Start again puts a drawing back.",
  options: [
    { id: "d1-today", group: "d1", groupTitle: "1. The words on the notice", label: "Today", today: true, title: "Today: only Steam's notice",
      desc: "For comparison. Steam says “Screenshot taken”; nothing comes from bonsAI.", build: b9t6WordsCard("today") },
    { id: "d1-A", group: "d1", label: "A", title: "“Ask bonsAI about this screenshot”",
      desc: "bonsAI's notice under Steam's: the logo, “bonsAI” in small letters, and the words. The drawing you liked on board 7.",
      build: b9t6WordsCard("d1-A", { why: "The words alone say whose notice it is and what a tap does, even if the small “bonsAI” line is missed." }) },
    { id: "d1-B", group: "d1", label: "B", title: "“Ask about this screenshot”",
      desc: "The same notice with shorter words. Only the small “bonsAI” line above them says whose notice it is.", build: b9t6WordsCard("d1-B") },

    { id: "d2-today", group: "d2", groupTitle: "2. The switch in Settings, and how it starts", label: "Today", today: true, title: "Today: no switch",
      desc: "The Settings tab with the Screenshot quality section open. It holds one row today: the three quality buttons.", build: b9t6SwitchCard("today") },
    { id: "d2-off", group: "d2", label: "Off", title: "A new switch under the quality buttons, off at the start",
      desc: "“Offer to ask about new screenshots”, right under the three quality buttons. Nobody sees the notice until they turn it on.",
      build: b9t6SwitchCard("off", { why: "Nobody gets a second notice on every screenshot without asking for it." }) },
    { id: "d2-on", group: "d2", label: "On", title: "The same switch, on at the start",
      desc: "Everyone with “Read game & screenshot context” on gets bonsAI's notice after each Steam screenshot, until they turn it off.", build: b9t6SwitchCard("on") },

    { id: "d3-today", group: "d3", groupTitle: "3. What a tap on the notice does", label: "Today", today: true, title: "Today: no notice; you open bonsAI yourself",
      desc: "The picture waits in the suggestion chips' place. Up, then A, attaches it.", build: b9t6TapCard("today") },
    { id: "d3-A", group: "d3", label: "A", title: "A tap opens bonsAI with the offer waiting",
      desc: "Quick Access opens on bonsAI's Main tab with today's offer in the chips' place. Up, then A, attaches it.", build: b9t6TapCard("d3-A") },
    { id: "d3-B", group: "d3", label: "B", title: "A tap opens bonsAI with the picture already attached",
      desc: "The picture's row is under the question box with its X to remove it, and the ring is on the question box, ready to type.",
      build: b9t6TapCard("d3-B", { why: "The tap was the yes: no second press to say it again, and the X takes it off." }) },

    { id: "d4-today", group: "d4", groupTitle: "4. When no notice shows", label: "Today", today: true, title: "Today: no notice from bonsAI",
      desc: "Three screenshots within ten seconds bring three of Steam's notices and nothing from bonsAI.", build: b9t6BurstCard("today") },
    { id: "d4-A", group: "d4", label: "A", title: "One notice for a burst, none while bonsAI is open",
      desc: "The first screenshot brings bonsAI's notice; more within ten seconds bring no new one, and a tap offers the newest picture. With bonsAI's panel open, no notice: the offer is already there.",
      build: b9t6BurstCard("d4-A", { why: "One notice is enough to say a picture can be asked about; three in ten seconds would be noise." }) },
    { id: "d4-B", group: "d4", label: "B", title: "A notice for every screenshot",
      desc: "Each screenshot brings bonsAI's notice again, in place of the one before. It shows with bonsAI open too.", build: b9t6BurstCard("d4-B") },
  ],
});
