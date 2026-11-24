/* ============================================================
   Board 7, tab 4 (plan 108a, call a2): how the page moves when the ring walks out of the comfortable part
   of a long tab. Drawn 2026-11-23. The list is the Settings tab with every section open, in today's words:
     the eight sections, in order               src/features/settings/settingsTabFolds.ts:35-44
     their summaries                            settingsTabFolds.ts:119-136, folded-tabs/sectionSummary.ts (" · ")
     the choice labels                          settingsTabFolds.ts:53-57 (screenshot), 59-64 (text size),
                                                67-71 (how much to hide), 74-77 (STT model)
     each row's longer text, shown in the strip settingsTabFolds.ts:84-98
     the rows' names (the strip's first line)   SettingsTab.tsx:214, 240, 255, 272; SettingsTabChatTextSizeRow.tsx:51;
                                                SettingsTabSpoilerTierRow.tsx:65; voice/VoiceInputSettingsSection.tsx:357;
                                                characters/SettingsTabCharacterSection.tsx:151; SettingsTabDataSection.tsx:86
     the voice engine's lines and its button    VoiceInputSettingsSection.tsx:405, 407, 417, 344
     Clear cache... and Clear all data...       SettingsTabDataSection.tsx:136, 172
     Close all (every section is open)          folded-tabs/FoldAllButton.tsx:52, 136-138
     the values drawn are the shipped defaults  settings/bonsaiSettingsSchema.ts:272-279, 298, 308
   Drawn as if the microphone permission is on and the voice engine is not installed; the line naming the
   download sites under the voice button (VoiceInstallResultLines.tsx) is left out, because its words are built at
   run time. AI voice & personality is off, so its Character and Accent rows are not shown (as in the plugin).
   Open all, here Close all, and the strip sit at the end of the list and scroll with it, as tab 1 draws them
   from the Deck's measurement of 23 November (61-keepalive.css, .b7k-tail).

   The page rule is the plugin's own, copied from src/shared/dpad/tabBodyScrollPlan.ts:92-130 without the
   look-ahead: the page stays still while the ringed control is inside Steam's band (116 points clear at the top,
   80 at the bottom, each with 2 points of slack: useTabBodyFocusScroll.ts:46-50, 144-146); when it is not, the page
   turns by one step of 138 points (a folded tab's 0.32 of the 430-point pane, tabBodyScrollPlan.ts:86; measured
   137 to 138 on the Deck's own screen on 14 October), never past either end.

   The motions are the ones the measurement script and section G of the briefs draw
   (docs/planning/assets/108a-lane-briefs.md): the page is put in its new place at once, then a picture of the
   list catches up, drawn with the list's own animate() and no fill; a new press cancels a slide before it
   measures anything. Easing cubic-bezier(0.2, 0.8, 0.2, 1), the tab slide's (plugin-shell/tabGlide.ts:30-34).
   Every name here starts with b7t4 or B7T4 so it cannot clash with another tab's file.
   ============================================================ */

const B7T4_STEP = 138;
const B7T4_PAD_TOP = 116 + 2;
const B7T4_PAD_BOTTOM = 80 + 2;
const B7T4_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const B7T4_MS = 180;
const B7T4_SPEEDS = [[120, "Fast"], [180, "Middle"], [260, "Slow"]];
const B7T4_SHOW_GAP_MS = 1000;
const B7T4_SHOW_TURNS = 4;

/* the rows' longer text, word for word (settingsTabFolds.ts:84-98) */
const B7T4_HELP = {
  screenshot: "For vision questions — lower quality uses less memory.",
  textSize: "How big the words are, everywhere in bonsAI: the tabs, the chat, the chips, the question box and Settings. Rows keep their height, so a long chat name is cut off sooner on Large.",
  remember: "On puts back what you typed in the question box when you reopen the plugin. Off clears it each time.",
  spoilers: "Strategy mode masks spoiler sections until you choose to reveal them.",
  spoilerTier: "How much a Strategy answer keeps hidden. Hide more also covers bosses, endings and chapters, in every game. Default covers story twists and endings, as it always has. Hide less covers nothing. Naming a boss in your question always shows that one.",
  chips: "The suggestion row above the question box shows one chip with the whole column, so its label reads more before it needs to scroll. Off shows two chips side by side — the default.",
  voiceInput: "Local speech-to-text for the Ask bar mic button. Enable the microphone permission in Permissions first. Audio is processed on-device and never saved.",
  character: "Preset, random, or custom character tone in replies.",
  developerTab: "Adds a Developer tab with logs, exports, and advanced tuning. Default off.",
};

/* The list, top to bottom, with the shipped defaults. A row is a switch, a row of choices, a button, a pair of
   buttons or plain lines. `sum` names the row in its section's summary, as settingsTabFolds.ts:119-136 does. */
function b7t4Sections() {
  return [
    { title: "Screenshot quality", rows: [
      { t: "choice", label: "Screenshot quality", help: B7T4_HELP.screenshot, opts: ["Save memory", "Balanced", "Best detail"], sel: 0 }] },
    { title: "Text size", rows: [
      { t: "choice", label: "Text size", help: B7T4_HELP.textSize, opts: ["Tiny", "Small", "Normal", "Large"], sel: 2 }] },
    { title: "Remember what I typed", rows: [
      { t: "switch", label: "Remember what I typed", help: B7T4_HELP.remember, on: false }] },
    { title: "Story spoilers (Strategy mode)", rows: [
      { t: "switch", label: "Hide spoilers until I tap", help: B7T4_HELP.spoilers, on: true },
      { t: "choice", label: "How much to hide", help: B7T4_HELP.spoilerTier, opts: ["Hide more", "Default", "Hide less"], sel: 1 }] },
    { title: "Suggestion chips", rows: [
      { t: "switch", label: "Show one chip instead of two", help: B7T4_HELP.chips, on: false }] },
    { title: "Voice input", rows: [
      { t: "choice", label: "STT model", help: B7T4_HELP.voiceInput, opts: ["tiny.en · faster", "base.en · better"], sel: 1 },
      { t: "lines", lines: ["Engine: whisper-cli not installed", "Model: base.en not downloaded", "Tap Install voice engine below (uses podman on SteamOS)."] },
      { t: "button", label: "Install voice engine" }] },
    { title: "AI voice & personality", rows: [
      { t: "switch", label: "AI voice & personality", help: B7T4_HELP.character, on: false }] },
    { title: "Data", rows: [
      { t: "switch", label: "Show Developer tab", help: B7T4_HELP.developerTab, on: false },
      { t: "pair", a: "Clear cache...", b: "Clear all data..." }] },
  ];
}

/* a section's summary line (folded-tabs/sectionSummary.ts): choices first, then up to two switches by name */
function b7t4Summary(sec) {
  const own = (l) => l.trim().toLowerCase() === sec.title.trim().toLowerCase();
  const parts = [];
  for (const r of sec.rows) if (r.t === "choice") parts.push(own(r.label) ? r.opts[r.sel] : `${r.label}: ${r.opts[r.sel]}`);
  const sw = sec.rows.filter((r) => r.t === "switch");
  if (sw.length >= 3) parts.push(`${sw.filter((r) => r.on).length} of ${sw.length} on`);
  else for (const r of sw) parts.push(own(r.label) ? (r.on ? "on" : "off") : `${r.label} ${r.on ? "on" : "off"}`);
  return parts.join(" · ");
}

/* One panel. `opt` is "today", "A", "B", "C" or "D". `hear(said)` gets a plain line about each press. */
function b7t4Panel(opt, hear) {
  const s = { ms: B7T4_MS, presses: 0, turns: 0, anim: null };
  const tell = (t) => hear && hear(t);
  const counts = new Set();

  const holder = h("div", { style: "display:contents" });
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("dt", "b7t4");
  const inner = h("div", { class: "b7t4-in" });
  const list = h("div", { class: "b7t4-list" }, inner);
  const sc = h("div", { class: "b7t4-sc" }, list);
  const band = h("div", { class: "b7t4-band", hidden: true, "aria-hidden": "true" }, h("i", { class: "top", style: `height:${B7T4_PAD_TOP - 2}px` }), h("i", { class: "bot", style: `height:${B7T4_PAD_BOTTOM - 2}px` }));
  const pane = h("div", { class: "b7t4-pane" }, sc, band);
  holder.append(tabBar2(2), h("div", { class: "k2-gap" }), pane);

  /* ---------- the list ---------- */
  const sections = b7t4Sections();
  let rowN = 0;
  const sums = [], resets = [];
  const paintSums = () => sums.forEach(({ sec, el }) => { el.textContent = b7t4Summary(sec); });
  sections.forEach((sec, i) => {
    const sum = h("span", { class: "b7t4-ls" });
    sums.push({ sec, el: sum });
    const line = h("button", { class: "b7t4-line", type: "button", "data-stop": "", "data-k": "line" }, h("span", { class: "b7t4-ln" }, sec.title), sum, h("span", { class: "b7t4-lc", "aria-hidden": "true" }, "▾"));
    const body = h("div", { class: "b7t4-body" });
    for (const r of sec.rows) {
      const helpAttrs = r.help ? { "data-help": r.help, "data-help-label": r.label } : {};
      if (r.t === "switch") {
        const sw = h("span", { class: "t-sw" + (r.on ? " on" : "") });
        const b = h("button", { class: "b7t4-tog", type: "button", "data-stop": "", "data-k": "switch", ...helpAttrs }, h("span", {}, r.label), sw);
        const init = r.on;
        resets.push(() => { r.on = init; sw.classList.toggle("on", init); });
        b.b7t4Flip = () => { r.on = !r.on; sw.classList.toggle("on", r.on); paintSums(); tell(`${r.label}: ${r.on ? "on" : "off"}. Nothing else changes in this drawing.`); };
        body.append(b);
      } else if (r.t === "choice") {
        const rid = `b7t4r${++rowN}`;
        const btns = r.opts.map((o, k) => {
          const b = h("button", { class: "b7t4-opt" + (k === r.sel ? " on" : ""), type: "button", "data-stop": "", "data-row": rid, "data-k": "choice" }, o);
          b.b7t4Pick = () => { r.sel = k; btns.forEach((x, j) => x.classList.toggle("on", j === k)); paintSums(); tell(`${r.label}: ${o}.`); };
          return b;
        });
        const init = r.sel;
        resets.push(() => { r.sel = init; btns.forEach((x, j) => x.classList.toggle("on", j === init)); });
        body.append(h("div", { class: "b7t4-opts", ...helpAttrs }, ...btns));
      } else if (r.t === "lines") {
        body.append(h("div", { class: "b7t4-txt" }, ...r.lines.flatMap((l, k) => (k ? [h("br"), l] : [l]))));
      } else if (r.t === "button") {
        body.append(h("div", {}, h("button", { class: "b7t4-gb", type: "button", "data-stop": "", "data-k": "button" }, r.label)));
      } else if (r.t === "pair") {
        const rid = `b7t4r${++rowN}`;
        body.append(h("div", { class: "b7t4-pair" },
          h("button", { class: "b7t4-gb", type: "button", "data-stop": "", "data-row": rid, "data-k": "button" }, r.a),
          h("button", { class: "b7t4-gb", type: "button", "data-stop": "", "data-row": rid, "data-k": "button" }, r.b)));
      }
    }
    inner.append(h("div", { class: "b7t4-sec" + (i === sections.length - 1 ? " last" : "") }, line, body));
  });
  const all = h("button", { class: "b7t4-all", type: "button", "data-stop": "", "data-k": "all" }, h("i", { "aria-hidden": "true" }, "⊟"), "Close all");
  const stripL = h("span", { class: "b7t4-strip-l" }), stripT = h("span", {});
  const strip = h("div", { class: "b7t4-strip", hidden: true, "aria-live": "polite" }, stripL, stripT);
  inner.append(h("div", { class: "b7t4-tail" }, h("div", { class: "b7t4-dock" }, all, strip)));
  paintSums();

  /* ---------- the strip: the ringed row's name and longer text ---------- */
  function paintStrip() {
    const el = Deck.current(root);
    const host = el && el.closest("[data-help]");
    if (host) { stripL.textContent = host.dataset.helpLabel; stripT.textContent = host.dataset.help; strip.hidden = false; }
    else strip.hidden = true;
  }
  root.addEventListener("ringmove", paintStrip);

  /* ---------- the motion ---------- */
  /* a running slide is cancelled before anything is measured, so the page shows its true place at once */
  function settle() {
    if (s.anim) { try { s.anim.cancel(); } catch (e) { /* gone */ } s.anim = null; }
  }
  /* where a control is in the list, in the list's own points (a slide's picture does not change it) */
  function topOf(el) {
    let y = 0;
    for (let n = el; n && n !== list; n = n.offsetParent) y += n.offsetTop;
    return y;
  }
  function draw(moved, rowTop, rowBottom) {
    if (typeof inner.animate !== "function") return;
    let kf = null, ms = B7T4_MS;
    if (opt === "A") { kf = [{ transform: `translateY(${moved}px)` }, { transform: "translateY(0px)" }]; ms = s.ms; }
    else if (opt === "B") {
      /* the hop: as far as it takes for the ringed control to be inside the band; the rest glides */
      const view = sc.clientHeight;
      const from = Math.max(Math.min(0, B7T4_PAD_TOP - rowTop), Math.min(Math.max(0, view - B7T4_PAD_BOTTOM - rowBottom), moved));
      if (Math.abs(from) >= 1) kf = [{ transform: `translateY(${from}px)` }, { transform: "translateY(0px)" }];
      s.hop = Math.round(Math.abs(moved - from));
    } else if (opt === "C") kf = [{ opacity: 0.5 }, { opacity: 1 }];
    else if (opt === "D") kf = [{ filter: "blur(3px)" }, { filter: "blur(0px)" }];
    if (!kf) return;
    const a = inner.animate(kf, { duration: ms, easing: B7T4_EASE });
    const done = () => { if (s.anim === a) s.anim = null; };
    a.onfinish = done; a.oncancel = done;
    s.anim = a;
  }
  /* the plugin's rule (tabBodyScrollPlan.ts:92-130, without the look-ahead): still inside the band, else one step */
  function place(el) {
    settle();
    const top = topOf(el), bottom = top + el.offsetHeight;
    const view = sc.clientHeight, max = Math.max(0, sc.scrollHeight - view), st = sc.scrollTop;
    const clamp = (v) => Math.max(0, Math.min(max, v));
    const topOnEdge = top - B7T4_PAD_TOP, bottomOnEdge = bottom - (view - B7T4_PAD_BOTTOM);
    const lo = clamp(Math.min(topOnEdge, bottomOnEdge)), hi = clamp(Math.max(topOnEdge, bottomOnEdge));
    const fits = bottomOnEdge <= topOnEdge;
    let to;
    if (st >= lo - 0.5 && st <= hi + 0.5) to = st;
    else if (!fits) to = st < lo ? lo : hi;
    else to = st < lo ? Math.min(hi, Math.max(lo, st + B7T4_STEP)) : Math.max(lo, Math.min(hi, st - B7T4_STEP));
    sc.scrollTop = Math.round(to);
    const moved = sc.scrollTop - st;
    if (Math.abs(moved) < 1) return 0;
    draw(moved, top - sc.scrollTop, bottom - sc.scrollTop);
    return moved;
  }

  /* ---------- the D-pad ---------- */
  function move(key) {
    settle();
    const rows = Deck.rows(root);
    const cur = Deck.current(root);
    if (!rows.length) return;
    if (!cur) { Deck.setRing(root, rows[0].items[0], { scroll: false }); return; }
    const ri = rows.findIndex((r) => r.items.includes(cur));
    const row = rows[ri], ci = row.items.indexOf(cur);
    let next = null;
    if (key === "Left" && ci > 0) next = row.items[ci - 1];
    else if (key === "Right" && ci < row.items.length - 1) next = row.items[ci + 1];
    else if (key === "Up" || key === "Down") {
      const nr = rows[ri + (key === "Down" ? 1 : -1)];
      if (!nr) { tell(key === "Up" ? "This is the top of the list. On the Deck, Up again goes to the tab bar." : "This is the end of the list: Down does nothing more."); return; }
      const cx = cur.getBoundingClientRect().left + cur.getBoundingClientRect().width / 2;
      let bd = Infinity;
      for (const it of nr.items) {
        const r = it.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - cx);
        if (d < bd) { bd = d; next = it; }
      }
    }
    if (!next) return;
    Deck.setRing(root, next, { scroll: false });
    if (key === "Left" || key === "Right") return;
    s.presses += 1;
    const moved = place(next);
    if (moved) s.turns += 1;
    const how = !moved ? "the page stayed still."
      : `the page moved ${Math.round(Math.abs(moved))} points` + ({
        today: ", all in one frame.",
        A: `, sliding over ${(s.ms / 1000).toFixed(2)} s.`,
        B: s.hop >= Math.round(Math.abs(moved)) ?", all at once." : s.hop ? `: a hop of ${s.hop} points at once, then a slide for the rest.` : ", sliding.",
        C: " at once, and the list came back from half strength.",
        D: " at once, and the list sharpened from a blur.",
      })[opt];
    tell(`${key}: ${how}`);
    counts.forEach((f) => f());
  }

  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (key === "Up" || key === "Down" || key === "Left" || key === "Right") { e.preventDefault(); move(key); return; }
    if (key !== "A" || !stop) return;
    e.preventDefault();
    const k = stop.dataset.k;
    if (k === "switch") stop.b7t4Flip();
    else if (k === "choice") stop.b7t4Pick();
    else if (k === "line") tell("Every section stays open in this drawing, so the list is long enough to turn the page.");
    else if (k === "all") tell("Close all would shut every section. Here they stay open, so the list stays long.");
    else tell("That button opens a box on the Deck. It does nothing in this drawing.");
  });
  /* a tap on a control is an A press (the kit has already put the ring on it, without moving the page) */
  for (const el of $$("[data-stop]", inner)) el.addEventListener("click", (e) => { if (e.isTrusted) Deck.press(root, "A"); });

  /* ---------- for the card ---------- */
  const timers = [];
  const api = {
    root, s,
    onCount(f) { counts.add(f); },
    setMs(ms) { s.ms = ms; },
    showBand(on) { band.hidden = !on; },
    stopShow() { while (timers.length) clearTimeout(timers.pop()); },
    reset() {
      api.stopShow();
      settle();
      resets.forEach((f) => f());
      paintSums();
      sc.scrollTop = 0;
      s.presses = 0; s.turns = 0;
      Deck.setRing(root, Deck.stops(root)[0], { scroll: false });
      counts.forEach((f) => f());
    },
    /* Show me: one press a second, Down until the page has turned four times, then Up until it has turned four more */
    show(onStep, onDone) {
      api.reset();
      Deck.activate(root);
      let dir = "Down", turnsAt = 0, n = 0;
      const tick = () => {
        const before = s.turns;
        Deck.press(root, dir);
        n += 1;
        const turned = s.turns - turnsAt;
        if (s.turns !== before && onStep) onStep(dir, turned);
        if (dir === "Down" && turned >= B7T4_SHOW_TURNS) { dir = "Up"; turnsAt = s.turns; }
        else if ((dir === "Up" && (turned >= B7T4_SHOW_TURNS || sc.scrollTop === 0)) || n > 80) { onDone && onDone(); return; }
        timers.push(setTimeout(tick, B7T4_SHOW_GAP_MS));
      };
      timers.push(setTimeout(tick, B7T4_SHOW_GAP_MS));
    },
  };
  root.b7t4 = api;
  Deck.setRing(root, Deck.stops(root)[0], { scroll: false });
  return root;
}

/* ---------- the card under each panel ---------- */
function b7t4Switch(label, on, onFlip) {
  const b = h("button", { type: "button", "aria-pressed": String(on) }, h("span", { class: "b7t4-pill", "aria-hidden": "true" }), label);
  b.addEventListener("click", () => { const next = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(next)); onFlip(next); });
  return h("span", { class: "b7t4-sw" }, b);
}

function b7t4Card(opt, cost) {
  return () => {
    const said = h("span", { class: "b7t4-said", "aria-live": "polite" }, "The ring starts on the first section line, at the top of the list.");
    const tell = (t) => { said.textContent = t || ""; };
    const panel = b7t4Panel(opt, tell);
    const api = panel.b7t4;
    const count = h("span", { class: "b7t4-count" });
    const paintCount = () => count.replaceChildren("Presses: ", h("b", {}, String(api.s.presses)), " · the page moved on ", h("b", {}, String(api.s.turns)), " of them");
    api.onCount(paintCount);
    paintCount();

    const show = h("button", { type: "button", class: "b7t4-show", "aria-pressed": "false" }, "▶ Show me");
    const showing = (on) => { show.setAttribute("aria-pressed", String(on)); show.textContent = on ? "■ Stop" : "▶ Show me"; };
    show.addEventListener("click", () => {
      if (show.getAttribute("aria-pressed") === "true") { api.stopShow(); showing(false); tell("Stopped. Press Show me to watch from the start."); return; }
      showing(true);
      tell("Watch the list: one press a second. The page stays still while the ring is in the middle part, then moves.");
      api.show((dir, n) => {
        said.textContent += ` (Move ${n} of ${B7T4_SHOW_TURNS} on the way ${dir === "Down" ? "down" : "back up"}.)`;
      },() => { showing(false); tell("That was four page moves down and four back up. Press Show me to watch again."); });
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { api.reset(); showing(false); tell("Back to the start: the ring is on the first section line."); });
    const band = b7t4Switch("Show where the page stays still", false, (on) => {
      api.showBand(on);
      tell(on ? "The page stays still while the ring is between the two yellow lines. When the ring goes past one, the page moves." : "");
    });
    const ctl = h("div", { class: "b7t4-ctl" }, show, again, band);

    if (opt === "A") {
      const btns = B7T4_SPEEDS.map(([ms, name]) => {
        const b = h("button", { type: "button", "aria-pressed": String(ms === B7T4_MS) }, `${name} · ${(ms / 1000).toFixed(2)} s`);
        b.addEventListener("click", () => {
          api.setMs(ms);
          btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          tell(`${name}: each slide now takes ${(ms / 1000).toFixed(2)} of a second (${ms} ms). Walk to the edge to see it.`);
        });
        return b;
      });
      ctl.append(h("span", { class: "b7t4-speed", role: "group", "aria-label": "How long a slide takes" }, h("span", {}, "Slide length:"), ...btns));
    }
    ctl.append(said, count);
    return [panel, ctl, h("p", { class: "b7t4-cost" }, h("b", {}, "What it costs: "), cost)];
  };
}

/* the one line under the cards */
function b7t4Under() {
  const panel = document.getElementById("tab-t4");
  if (!panel || panel.querySelector(".b7t4-under")) return;
  const grid = panel.querySelector(".opts");
  if (grid) grid.after(h("p", { class: "b7t4-under" }, "With Steam's Reduce Motion on, every choice moves like Today."));
}
document.addEventListener("DOMContentLoaded", () => setTimeout(b7t4Under, 0));
if (document.readyState !== "loading") setTimeout(b7t4Under, 0);

TABS.push({
  id: "t4", n: 4, name: "108a: page turns", stars: 3,
  title: "108a: how the page moves when the ring nears the edge",
  onShow: b7t4Under,
  today: [
    "On a long tab such as Settings, the page stays still while the white ring moves down the list. When the ring nears the bottom, the page jumps up by about a third of the screen (138 points) in a single frame.",
    "That happens on about one press in three or four. It feels like a snap.",
    "Where the page stops and how far it moves were settled in October and stay as they are. Only the look of the move is open.",
  ],
  deciding: [
    "How the move should look: today's jump, a slide (at three speeds), a short hop then a slide, a jump with a quick fade, or a jump with a quick blur.",
    "Press Like on every one you could live with, and say in a comment which comes first. A measurement on the Deck then decides which of your likes can be built.",
  ],
  howto: "The easy way: press Show me under a panel and watch. The ring walks down one press a second until the page has moved four times, then back up. To try it yourself, tap a panel, then use the pad at the bottom of the page or the arrow keys: Down and Up walk the ring. Every section is drawn open so the list is long. Flip “Show where the page stays still” to see the part of the screen the ring moves in before the page moves.",
  options: [
    { id: "today", label: "Today", today: true, title: "Today: the page jumps",
      desc: "For comparison. When the page moves, it is in its new place on the next frame.",
      build: b7t4Card("today", "nothing changes.") },
    { id: "A", label: "A", title: "A slide",
      desc: "The same move, drawn as a slide with the same easing as the tab change on LB and RB. Pick its length under the panel: fast, middle (the tab change's own) or slow. A press during a slide moves the ring at once.",
      build: b7t4Card("A", "a small change; the Deck test must show Steam leaves it alone.") },
    { id: "B", label: "B", title: "A short hop, then a slide",
      desc: "The first part of the move happens at once, just far enough to bring the ringed row into the comfortable part (in this list, from a few points to about 60). The rest slides, as in A. This is what A becomes if Steam will not leave a full slide alone.",
      build: b7t4Card("B", "a small change; the Deck test must show Steam leaves it alone.") },
    { id: "C", label: "C", title: "A jump with a quick fade",
      desc: "The page jumps as today, and the list dims to half strength and comes back over about a fifth of a second.",
      build: b7t4Card("C", "cannot upset Steam; the cheapest.") },
    { id: "D", label: "D", title: "A jump with a quick blur",
      desc: "The page jumps as today, and the list is blurred for a moment and sharpens over about a fifth of a second.",
      build: b7t4Card("D", "cannot upset Steam; the most drawing work for the Deck, measured before it is built.") },
  ],
});
