/* ============================================================
   Board 7, tab 6 (plan 108f, calls f1, f3 and f4): where the "screenshot you just took" offer sits.
   Drawn 2026-11-29 on experimental. The plan is docs/planning/108f-steamos-share-path.md (sections 1, 3 and 4),
   the brief section M of docs/planning/assets/108f-lane-briefs.md. Every word on a panel is the plugin's own,
   read that day, except the offer's own words, which the plan proposes ("Attach the screenshot you just took"):
     the menu's two lines                       src/features/ask/bar/MainTabAttachMenuPopover.tsx:47-50
     the notices                                src/features/media/useScreenshotBrowser.ts:186-189 ("Screenshot
                                                saved") and :232-235 ("Screenshot attached")
     the capture line under the box             ask/bar/MainTabUnifiedAskBar.tsx:880 ("Closing this menu and
                                                capturing a game screenshot…")
     the attached row and the paperclip's "1"   MainTabUnifiedAskBar.tsx:911-1017 and :643-664
     the picker (Back, Paste clipboard, Refresh, the tiles, "Size: ")   media/MainTabScreenshotBrowser.tsx:201-316
     a file's size and time                     media/mediaFormat.ts (formatBytes, formatScreenshotTimestamp)
     Steam's file names                         Steam's own YYYYMMDDHHMMSS_1.jpg; bonsAI's own capture
                                                py_modules/backend/media/screenshot_media.py:439-440 (made .jpg)
     the two suggestion chips                   preset-carousel/presets.ts:201, :217; 26 tall (presetRowLayout.ts:37)
     the AI's own chip's place (option B)       MainTabPresetRow.tsx:248-265, under the chips with the row's 8 gap
     the help chip's full-width look (option C) MainTabPresetRow.tsx:207-226
     the placeholder and the mode               ask/bar/askModeHints.ts:22, "Strategy"
   Presses, from the question box: Left reaches the paperclip (MainTabUnifiedAskBar.tsx:572); the menu opens with
   the ring on its first line (MainTabAttachMenuPopover.tsx:105-110); the picker puts the ring on the newest
   picture once its list has loaded (plan 96); choosing a picture hands the ring to the question box.
   Drawn, not read: the menu opens BELOW the paperclip in the code; with the question box at the panel's foot that
   is off this drawing's panel, so it is drawn opening upward from the paperclip, as board 3 drew it. Where it
   really lands on the Deck is one of step 0's measurements. The picker's wait is drawn as 1.8 s; step 0 measures it.
   Every name here starts with b7t6 or B7T6 so it cannot clash with another tab's file.
   ============================================================ */

const B7T6_OFFER = "Attach the screenshot you just took";
const B7T6_MENU = ["Close menu & take screenshot", "Attach recent screenshot"];
const B7T6_SAVED = ["Screenshot saved", "Find it under Attach → Attach recent screenshot."];
const B7T6_ATTACHED = ["Screenshot attached", "Recent screenshot ready for your next Ask."];
const B7T6_CAPTURING = "Closing this menu and capturing a game screenshot…";
const B7T6_CHIPS = ["Which Ollama model fits my Deck setup?", "How do I fix Steam Input for this game?"];
const B7T6_PH = "Describe the level, boss, or puzzle you're stuck on.";
const B7T6_GAME = "Hollow Knight";
const B7T6_Q = "what is this boss weak to?";
const B7T6_FRESH = { name: "20261129154512_1.jpg", size: "412 KB", time: "11/29/2026, 3:45:12 PM", scene: 0 };
const B7T6_OWN = { name: "20261129-154630.jpg", size: "238 KB", time: "11/29/2026, 3:46:30 PM", scene: 0 };
const B7T6_OLDER = [
  { name: "20261128210233_1.jpg", size: "388 KB", time: "11/28/2026, 9:02:33 PM", scene: 1 },
  { name: "20261127184410_1.jpg", size: "455 KB", time: "11/27/2026, 6:44:10 PM", scene: 2 },
  { name: "20261125120905_1.jpg", size: "301 KB", time: "11/25/2026, 12:09:05 PM", scene: 3 },
];
const B7T6_STEP_MS = 1100;     // Show me: one press about every second, so each move can be followed
const B7T6_LOAD_MS = 1800;     // the picker's wait for its pictures (drawn; step 0 measures the real one)
const B7T6_SHOT_MS = 1000;     // "Close menu & take screenshot" waits a second before it saves (the plan, section 3)
const B7T6_CLOSE_MS = 700;     // how long the capture line shows before the panel closes
const B7T6_ICON = {
  image: svg2('<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8 8"/>'),
  x: svg2('<path d="M6 6l12 12M18 6L6 18"/>'),
  back: svg2('<path d="M14.5 6l-6 6 6 6"/>'),
  refresh: ICONS2.redo,
};
let B7T6_UID = 0;

/* The placeholder picture: a simple game-like scene drawn here, 1280 by 800 like a Deck screenshot. No real game art.
   v picks one of four colourings, so older pictures in the picker look different from the new one. */
const B7T6_SCENES = [];
function b7t6Scene(v = 0) {
  if (B7T6_SCENES[v]) return B7T6_SCENES[v];
  const P = [
    { s1: "#28406e", s2: "#e8955a", sun: "#ffd98a", far: "#46457a", near: "#2a3355", gr: "#1a2235" },
    { s1: "#0f2a2a", s2: "#3f7a5a", sun: "#d7f5c9", far: "#1f4a3a", near: "#163628", gr: "#0e1f17" },
    { s1: "#1a1030", s2: "#5a3a7a", sun: "#f3c6ff", far: "#3a2a5a", near: "#261c40", gr: "#140e24" },
    { s1: "#3a1a10", s2: "#c0502a", sun: "#ffe0a0", far: "#6a2a1a", near: "#401a12", gr: "#22100a" },
  ][v % 4];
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
    + `<rect x="40" y="96" width="220" height="14" rx="7" fill="#000" opacity=".4"/><rect x="40" y="96" width="${150 - v * 25}" height="14" rx="7" fill="#7fd1ff"/>`
    + `<text x="1220" y="74" font-family="sans-serif" font-size="40" font-weight="700" fill="#ffe08a" text-anchor="end">${128 + v * 37}</text></svg>`;
  return (B7T6_SCENES[v] = "data:image/svg+xml," + encodeURIComponent(svg));
}
const b7t6Thumb = (v = 0) => h("img", { class: "b7t6-thumb", src: b7t6Scene(v), alt: "" });
const b7t6Zoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;

/* Move the ring inside one box only (the open menu or the picker), with the kit's own row rule. */
function b7t6MoveWithin(root, box, cur, key) {
  const rows = Deck.rows(box);
  if (!rows.length) return;
  const ri = rows.findIndex((r) => r.items.includes(cur));
  if (ri < 0) { Deck.setRing(root, rows[0].items[0]); return; }
  const row = rows[ri], ci = row.items.indexOf(cur);
  if (key === "Left" && ci > 0) Deck.setRing(root, row.items[ci - 1]);
  else if (key === "Right" && ci < row.items.length - 1) Deck.setRing(root, row.items[ci + 1]);
  else if (key === "Up" || key === "Down") {
    const nr = rows[ri + (key === "Down" ? 1 : -1)];
    if (!nr) return;
    const cx = cur.getBoundingClientRect().left + cur.getBoundingClientRect().width / 2;
    let best = nr.items[0], bd = Infinity;
    for (const it of nr.items) { const r = it.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - cx); if (d < bd) { bd = d; best = it; } }
    Deck.setRing(root, best);
  }
}

/* One Main tab, 300 by 454, the dock drawn the way `look` says.
   cfg.look: "today" | "A" | "B" | "C" | "D" (where the offer sits); cfg.own: null | "a" | "b" | "c" (what happens after
   bonsAI's own "Close menu & take screenshot"); cfg.fresh: a screenshot was just taken when the panel opens.
   hear(said) gets a plain line about what just happened. */
function b7t6Panel(cfg, hear) {
  const uid = ++B7T6_UID;
  const tell = (t) => hear && hear(t);
  const s = { offer: false, offerItem: B7T6_FRESH, att: null, menu: false, pick: false, game: false, startOnOffer: false, shots: [], pendingFresh: false, pendingOwn: false };
  const timers = [];
  const later = (ms, fn) => { timers.push(setTimeout(fn, ms)); };

  /* the chat, kept scrolled to its end as on the Deck */
  const sc = h("div", { class: "scroll k2-scroll" });
  const turn = h("div", { class: "turn" }, qBubble2(SAMPLE.q, { stop: false }), aBubble2(SAMPLE.a, { stopEach: false }));
  sc.append(turn);
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(pin).observe(sc);

  /* the row above the box: the two chips; B puts the offer under them, C in their place */
  const chips = B7T6_CHIPS.map((t) => h("button", { class: "b7t6-chip", type: "button", "data-stop": "", "data-row": "b7t6c" + uid, title: t }, t));
  const chipRow = h("div", { class: "b7t6-chips" }, ...chips);
  const offerChip = cfg.look === "B" || cfg.look === "C"
    ? h("button", { class: "b7t6-offer", type: "button", "data-stop": "", hidden: true }, b7t6Thumb(), h("span", {}, B7T6_OFFER)) : null;
  const host = h("div", { class: "b7t6-host" }, chipRow, offerChip);

  /* the question box and its strip */
  const field = h("button", { class: "k2-field", type: "button", "data-stop": "", "data-box": "" }, B7T6_PH);
  const dot = h("span", { class: "b7t6-dot", hidden: true });
  const badge = h("span", { class: "b7t6-badge", hidden: true }, "1");
  const strip = "b7t6s" + uid;
  const clip = h("button", { class: "k2-ic b7t6-clip", type: "button", "data-stop": "", "data-row": strip, "aria-label": "Attach screenshot to Ask" },
    h("span", { class: "b7t6-clipi", html: ICONS2.clip }), dot, badge);
  const mode = h("button", { class: "k2-mode", type: "button", "data-stop": "", "data-row": strip }, "Strategy");
  const mic = h("button", { class: "k2-ic k2-mic", type: "button", "data-stop": "", "data-row": strip, "aria-label": "Speak", html: ICONS2.mic });
  const ask = h("button", { class: "k2-ask", type: "button", "data-stop": "", "data-row": strip }, "Ask", h("span", { html: ICONS2.send }));
  const box = h("div", { class: "k2-box" }, h("span", { class: "k2-avatar" }), field,
    h("div", { class: "k2-strip" }, clip, h("span", { class: "k2-game" }, h("span", { html: ICONS2.game }), B7T6_GAME), mode, mic, ask));
  const status = h("div", { class: "b7t6-status", role: "status", hidden: true }, B7T6_CAPTURING);

  /* D: a row under the box, where the attached row goes */
  const oAttach = h("button", { type: "button", "data-stop": "", "data-row": "b7t6o" + uid }, "Attach");
  const oNo = h("button", { type: "button", "data-stop": "", "data-row": "b7t6o" + uid }, "No thanks");
  const offerRow = cfg.look === "D" ? h("div", { class: "b7t6-orow", hidden: true }, h("img", { class: "b7t6-big", src: b7t6Scene(0), alt: "" }),
    h("div", { class: "b7t6-orow-t" }, h("span", { class: "b7t6-orow-w" }, B7T6_OFFER), h("div", { class: "b7t6-orow-b" }, oAttach, oNo))) : null;

  /* the attached row */
  const attImg = h("img", { class: "b7t6-big", alt: "" });
  const attName = h("span", { class: "b7t6-att-n" }), attSize = h("span", { class: "b7t6-att-s" });
  const attPv = h("button", { class: "b7t6-att-pv", type: "button", "data-stop": "", "data-row": "b7t6a" + uid },
    h("span", { class: "b7t6-att-i", html: B7T6_ICON.image }), attImg, h("div", { class: "b7t6-att-tx" }, attName, attSize));
  const attX = h("button", { class: "b7t6-att-x", type: "button", "data-stop": "", "data-row": "b7t6a" + uid, "aria-label": "Remove attachment", html: B7T6_ICON.x });
  const attRow = h("div", { class: "b7t6-att", hidden: true }, attPv, attX);

  const dock = h("div", { class: "k2-dock" }, host, box, status, offerRow, attRow);
  const holder = h("div", { style: "display:contents" }, tabBar2(0), nameRow2("Hollow Knight help", 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dock);
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("b7t6");
  const qam = $(".qam", root);

  /* ---------- drawing the state ---------- */
  const offerTarget = () => (cfg.look === "D" ? oAttach : offerChip);
  const startEl = () => (s.startOnOffer && s.offer && offerTarget() ? offerTarget() : field);
  function paint() {
    if (offerChip) offerChip.hidden = !s.offer;
    if (cfg.look === "C") chipRow.hidden = s.offer;
    if (offerRow) offerRow.hidden = !s.offer;
    dot.hidden = !(cfg.look === "A" && s.offer);
    badge.hidden = !s.att;
    attRow.hidden = !s.att;
    if (s.att) { attImg.src = b7t6Scene(s.att.scene); attImg.alt = s.att.name; attName.textContent = s.att.name; attSize.textContent = s.att.size; }
    for (const el of $$("[data-start]", root)) el.removeAttribute("data-start");
    startEl().setAttribute("data-start", "");
  }

  let noteEl = null;
  function notice([title, body], ms = 2800) {
    if (noteEl) noteEl.remove();
    const el = h("div", { class: "b7t6-toast", role: "status" }, h("span", { class: "b7t6-toast-i", html: ICONS2.logo }), h("div", {}, h("b", {}, title), body ? h("span", {}, body) : null));
    noteEl = el;
    qam.append(el);
    later(ms, () => { el.remove(); if (noteEl === el) noteEl = null; });
  }
  function flash() {
    const f = h("div", { class: "b7t6-flashfx" });
    qam.append(f);
    later(650, () => f.remove());
  }

  function attach(item, { say = true } = {}) {
    closeMenu(false); closePicker(false);
    s.att = item; s.offer = false;
    paint();
    Deck.setRing(root, field, { scroll: false });
    notice(B7T6_ATTACHED, 2800);
    if (say) tell("Attached: the picture's row is under the question box, the paperclip shows “1”, and the ring is back on the question box.");
  }

  /* the paperclip's menu */
  let menuEl = null;
  function menuRows() {
    const rows = [];
    if (cfg.look === "A" && s.offer) rows.push(["offer", B7T6_OFFER]);
    rows.push(["take", B7T6_MENU[0]], ["browse", B7T6_MENU[1]]);
    return rows.map(([k, t]) => h("button", { class: "b7t6-mrow", type: "button", "data-stop": "", "data-m": k }, k === "offer" ? b7t6Thumb() : null, t));
  }
  function openMenu() {
    closeMenu(false);
    menuEl = h("div", { class: "b7t6-menu", role: "menu" }, ...menuRows());
    menuEl.addEventListener("click", (e) => {
      const b = e.target.closest(".b7t6-mrow");
      if (!b) return;
      const k = b.dataset.m;
      if (k === "offer") attach(s.offerItem);
      else if (k === "take") { closeMenu(false); capture(); }
      else { closeMenu(false); openPicker(); }
    });
    qam.append(menuEl);
    const z = b7t6Zoom(), q = qam.getBoundingClientRect(), c = clip.getBoundingClientRect();
    menuEl.style.left = Math.max(0, (c.left - q.left) / z) + "px";
    menuEl.style.bottom = Math.max(0, (q.bottom - c.top) / z + 6) + "px";
    s.menu = true;
    Deck.setRing(root, menuEl.firstChild, { scroll: false });
  }
  function closeMenu(ringBack) {
    if (menuEl) menuEl.remove();
    menuEl = null; s.menu = false;
    if (ringBack) Deck.setRing(root, clip, { scroll: false });
  }

  /* the picker, with its wait */
  let pickEl = null;
  function openPicker() {
    closePicker(false);
    const row = "b7t6p" + uid;
    const back = h("button", { class: "b7t6-pk-btn sq", type: "button", "data-stop": "", "data-row": row, "aria-label": "Back", html: B7T6_ICON.back });
    const paste = h("button", { class: "b7t6-pk-btn", type: "button", "data-stop": "", "data-row": row }, "Paste clipboard");
    const refresh = h("button", { class: "b7t6-pk-btn sq", type: "button", "data-stop": "", "data-row": row, "aria-label": "Refresh screenshots", html: B7T6_ICON.refresh });
    const grid = h("div", { class: "b7t6-pk-grid" });
    const el = h("div", { class: "b7t6-pick" }, h("div", { class: "b7t6-pk-top" }, back, paste, refresh), h("div", { class: "scroll b7t6-pk-list" }, grid));
    back.addEventListener("click", () => { closePicker(true); tell("Back: the picker closes and the ring is on the paperclip."); });
    paste.addEventListener("click", () => tell("Paste clipboard puts copied text in the question box. Not part of this drawing."));
    refresh.addEventListener("click", () => tell("Refresh loads the list again. Not part of this drawing."));
    pickEl = el;
    qam.append(el);
    s.pick = true;
    Deck.setRing(root, null);
    later(B7T6_LOAD_MS, () => {
      if (pickEl !== el) return;
      [...s.shots, ...B7T6_OLDER].forEach((it, i) => grid.append(h("button", { class: "b7t6-tile", type: "button", "data-stop": "", "data-row": `b7t6t${uid}-${Math.floor(i / 2)}`, onclick: () => attach(it) },
        h("img", { src: b7t6Scene(it.scene), alt: it.name }), h("span", { class: "n" }, it.name), h("span", { class: "t" }, it.time), h("span", { class: "s" }, "Size: " + it.size))));
      Deck.setRing(root, grid.firstChild, { scroll: false });
    });
  }
  function closePicker(ringBack) {
    if (pickEl) pickEl.remove();
    pickEl = null; s.pick = false;
    if (ringBack) Deck.setRing(root, clip, { scroll: false });
  }

  /* the panel closed: the game behind it, and a board button (not the plugin's) to open it again */
  let gameEl = null;
  function gameOn() {
    closeMenu(false); closePicker(false);
    if (gameEl) gameEl.remove();
    const again = h("button", { class: "b7t6-reopen", type: "button", "data-stop": "" }, "Press A to open bonsAI again");
    again.addEventListener("click", () => open());
    gameEl = h("div", { class: "b7t6-game" }, h("img", { src: b7t6Scene(0), alt: "The game, behind the closed panel" }), again);
    qam.append(gameEl);
    s.game = true;
    Deck.setRing(root, again, { scroll: false });
  }
  function open() {
    if (gameEl) gameEl.remove();
    gameEl = null; s.game = false;
    if (s.pendingFresh) { s.pendingFresh = false; s.offer = true; s.offerItem = B7T6_FRESH; s.shots = [B7T6_FRESH, ...s.shots.filter((x) => x !== B7T6_FRESH)]; }
    const own = s.pendingOwn ? cfg.own : null;
    s.pendingOwn = false;
    paint();
    if (own === "b") { s.offer = true; s.offerItem = B7T6_OWN; }
    paint();
    Deck.setRing(root, startEl(), { scroll: false });
    if (own === "c") attach(B7T6_OWN, { say: false });
  }
  /* bonsAI's own capture: the capture line, the panel closes, a second later the picture is saved */
  function capture() {
    status.hidden = false;
    Deck.setRing(root, null);
    later(B7T6_CLOSE_MS, () => {
      status.hidden = true;
      gameOn();
      later(B7T6_SHOT_MS, () => {
        flash();
        s.shots = [B7T6_OWN, ...s.shots.filter((x) => x !== B7T6_OWN)];
        s.pendingOwn = true;
        if (!cfg.own || cfg.own === "a") notice(B7T6_SAVED, 3200);
      });
    });
  }

  /* ---------- presses ---------- */
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    const arrow = key === "Up" || key === "Down" || key === "Left" || key === "Right";
    if (s.game) { e.preventDefault(); if (key === "A") open(); return; }
    if (s.menu && menuEl) {
      if (key === "B") { e.preventDefault(); closeMenu(true); return; }
      if (arrow) {
        e.preventDefault();
        if (key === "Up" && stop === menuEl.firstChild) { closeMenu(true); return; }
        if (stop && menuEl.contains(stop)) b7t6MoveWithin(root, menuEl, stop, key);
        else Deck.setRing(root, menuEl.firstChild);
      }
      return;
    }
    if (s.pick && pickEl) {
      if (key === "B") { e.preventDefault(); closePicker(true); return; }
      if (arrow) {
        e.preventDefault();
        if (stop && pickEl.contains(stop)) b7t6MoveWithin(root, pickEl, stop, key);
        else { const f = $("[data-stop]", pickEl); if (f) Deck.setRing(root, f); }
      }
      return;
    }
    if (stop === field && key === "Left") { e.preventDefault(); Deck.setRing(root, clip); return; }
    if (offerRow && !offerRow.hidden && key === "Down" && stop && stop.dataset.row === strip) { e.preventDefault(); Deck.setRing(root, oAttach); return; }
  });
  clip.addEventListener("click", () => { openMenu(); tell(cfg.look === "A" && s.offer ? "The menu opens. Its first line is the new offer, with the picture beside it." : "The menu opens with the ring on its first line."); });
  if (offerChip) offerChip.addEventListener("click", () => attach(s.offerItem));
  oAttach.addEventListener("click", () => attach(s.offerItem));
  oNo.addEventListener("click", () => { s.offer = false; paint(); Deck.setRing(root, field, { scroll: false }); tell("No thanks: the row goes away and nothing is attached. The picture is still in the picker."); });
  attX.addEventListener("click", () => { s.att = null; paint(); Deck.setRing(root, field, { scroll: false }); tell("Removed: the picture is no longer attached."); });
  attPv.addEventListener("click", () => { openPicker(); tell("The picture's row opens the picker again, to choose another."); });
  field.addEventListener("click", () => tell("On the Deck, A here opens the keyboard to type a question."));
  for (const c of chips) c.addEventListener("click", () => tell("A suggestion chip puts its question in the box. Not part of this drawing."));
  for (const b of [mode, mic, ask]) b.addEventListener("click", () => tell("Not part of this drawing."));

  /* ---------- for the card ---------- */
  const extraQs = [];
  const api = {
    root, s,
    reset() {
      while (timers.length) clearTimeout(timers.pop());
      closeMenu(false); closePicker(false);
      if (gameEl) gameEl.remove();
      gameEl = null; s.game = false;
      if (noteEl) noteEl.remove();
      noteEl = null;
      status.hidden = true;
      while (extraQs.length) extraQs.pop().remove();
      field.textContent = B7T6_PH; field.classList.remove("typed");
      Object.assign(s, { offer: !!cfg.fresh, offerItem: B7T6_FRESH, att: null, shots: cfg.fresh ? [B7T6_FRESH] : [], pendingFresh: false, pendingOwn: false });
      paint();
      pin();
      Deck.setRing(root, startEl(), { scroll: false });
    },
    setStart(on) { s.startOnOffer = on; api.reset(); },
    /* Run steps one after another. A step: { k: key to press, fn: what happens, wait: ms until the next step }. */
    run(steps, onStep, done) {
      api.reset();
      Deck.activate(root);
      let t = 0;
      steps.forEach((st, i) => {
        later(t, () => { if (st.fn) st.fn(); if (st.k) Deck.press(root, st.k); if (onStep) onStep(i, st); });
        t += st.wait || B7T6_STEP_MS;
      });
      later(t, () => { if (done) done(); });
    },
    /* the moments Show me strings together */
    inGame() { s.offer = false; paint(); gameOn(); flash(); s.pendingFresh = !!cfg.fresh; },
    open,
    typeQ() { field.textContent = B7T6_Q; field.classList.add("typed"); Deck.setRing(root, field, { scroll: false }); },
    sendQ() {
      const q = qBubble2(B7T6_Q, { stop: false });
      extraQs.push(q); sc.append(q); pin();
      field.textContent = B7T6_PH; field.classList.remove("typed");
      s.offer = false; paint();
      Deck.setRing(root, field, { scroll: false });
    },
    closePanel() { s.offer = false; gameOn(); },
    /* Read sizes from the drawing itself: the answer's height and the stops, with and without the offer, and with a
       picture attached. Only while no menu, picker or game is over the panel. */
    measure() {
      if (s.menu || s.pick || s.game || !sc.offsetHeight) return null;
      const keep = { offer: s.offer, att: s.att };
      const ring = Deck.current(root);
      const read = () => ({ chat: sc.offsetHeight, stops: Deck.stops(root).length });
      s.offer = false; s.att = null; paint(); const base = read();
      s.offer = true; paint(); const withOffer = read();
      s.offer = false; s.att = B7T6_FRESH; paint(); const withAtt = read();
      s.offer = keep.offer; s.att = keep.att; paint();
      if (ring) Deck.setRing(root, ring, { scroll: false });
      const menuH = (withLine) => {
        const keepOffer = s.offer; s.offer = withLine;
        const m = h("div", { class: "b7t6-menu measure" }, ...menuRows());
        s.offer = keepOffer;
        qam.append(m); const px = m.offsetHeight; m.remove();
        return px;
      };
      return { base, withOffer, withAtt, menu2: menuH(false), menu3: cfg.look === "A" ? menuH(true) : 0 };
    },
  };
  root.b7t6 = api;
  api.reset();
  return root;
}

/* ---------- the presses each option takes, as Show me plays them ---------- */
function b7t6Steps(kind, onOffer, api) {
  const P = (k, say, more = {}) => ({ k, say, cap: { Left: "◀", Right: "▶", Up: "▲", Down: "▼", A: "A" }[k], ...more });
  const shot = { pre: "Steam + R1", fn: () => api.inGame(), say: "In the game you press Steam + R1. Steam saves a screenshot (the flash).", wait: 1600 };
  const open = (say) => ({ pre: "Open bonsAI", fn: () => api.open(), say, wait: 1600 });
  const toPicture = (n, of) => [
    P("Left", `Press ${n} of ${of}: Left. The ring moves to the paperclip.`),
    P("A", `Press ${n + 1} of ${of}: A. The paperclip's menu opens.`),
    P("Down", `Press ${n + 2} of ${of}: Down, to “${B7T6_MENU[1]}”.`),
    P("A", `Press ${n + 3} of ${of}: A. The picker opens under the question box, and you wait while its pictures load…`, { wait: B7T6_LOAD_MS + 500 }),
    { cap: "wait", waitCap: true, say: "…the pictures are in. The ring is on the newest one." },
    P("A", `Press ${n + 4} of ${of}: A. Attached: the picture's row appears under the question box, and a notice says so.`, { wait: 2400 }),
  ];
  const own = (n) => [
    P("Left", `Press ${n}: Left, to the paperclip.`),
    P("A", `Press ${n + 1}: A. The menu opens, the ring on “${B7T6_MENU[0]}”.`),
    P("A", `Press ${n + 2}: A. The capture line shows, the panel closes, and a second later the picture is saved.`, { wait: B7T6_CLOSE_MS + B7T6_SHOT_MS + 2200 }),
  ];
  if (kind === "today") return [shot, open("You open bonsAI. Nothing tells you about the picture. The ring is on the question box."), ...toPicture(1, 5)];
  if (kind === "A") return [shot, open("You open bonsAI. A small dot sits on the paperclip; nothing else changes. The ring is on the question box."),
    P("Left", "Press 1 of 3: Left, to the paperclip with its dot."),
    P("A", "Press 2 of 3: A. The menu opens. Its new first line is the offer, with the picture beside it."),
    P("A", "Press 3 of 3: A. Attached: the picture's row appears under the question box and the dot goes away.", { wait: 2400 })];
  const where = { B: "as its own chip between the suggestion chips and the question box", C: "where the two suggestion chips were", D: "in a row under the question box" }[kind];
  if (kind === "B" || kind === "C" || kind === "D") {
    if (onOffer) return [shot, open(`You open bonsAI. The offer waits ${where}, and the ring starts on it.`),
      P("A", "Press 1 of 1: A. Attached. To type a question instead, the ring needs one press more to reach the box.", { wait: 2400 })];
    const presses = kind === "D"
      ? [P("Down", "Press 1 of 3: Down, to the strip under the box."), P("Down", "Press 2 of 3: Down, to Attach."),
        P("A", "Press 3 of 3: A. Attached: the offer row becomes the picture's row.", { wait: 2400 })]
      : [P("Up", "Press 1 of 2: Up. The ring moves to the offer."),
        P("A", kind === "C" ? "Press 2 of 2: A. Attached: the offer goes, the suggestion chips come back, and the picture's row appears under the box."
          : "Press 2 of 2: A. Attached: the offer chip goes and the picture's row appears under the box.", { wait: 2400 })];
    return [shot, open(`You open bonsAI. The offer waits ${where}. The ring is on the question box.`), ...presses];
  }
  if (kind === "own-a") return [...own(1), open("A notice said where to find it. You open bonsAI again: nothing is offered."), ...toPicture(4, 8)];
  if (kind === "own-b") return [...own(1), open("You open bonsAI again. The picture waits as an offer above the question box."),
    P("Up", "Press 4: Up, to the offer."), P("A", "Press 5: A. Attached.", { wait: 2400 })];
  if (kind === "own-c") return [...own(1), { ...open("You open bonsAI again. The picture is already attached, with its X to take it off, and a notice says so."), wait: 3000 }];
  return [];
}

/* ---------- the card under each panel ---------- */
const B7T6_TEXT = {
  today: { watch: "Watch the ring go left to the paperclip, through the menu, wait for the picker, then land on the picture.", cost: "nothing to build." },
  A: { watch: "Watch the small dot on the paperclip: it is the only sign a picture is waiting.", cost: "touches the paperclip's menu and the paperclip itself (the dot)." },
  B: { watch: "Watch the offer appear as its own chip above the box: the answer above gets shorter while it waits.", cost: "adds one place beside the AI's own suggestion chip, above the question box." },
  C: { watch: "Watch the two suggestion chips: the offer takes their place, so nothing else moves.", cost: "changes the most delicate row on the tab, the one the ring crosses most." },
  D: { watch: "Watch the row under the box: the answer above loses the most room here.", cost: "adds a row under the question box and two stops." },
  "own-a": { watch: "Watch the notice that sends you to find the picture yourself, then the same five presses.", cost: "nothing to build." },
  "own-b": { watch: "Watch the picture waiting as an offer when you come back: two presses.", cost: "the same offer as part 1 (drawn here as B), nothing more." },
  "own-c": { watch: "Watch the picture already attached when you come back, with its X to take it off.", cost: "attaches without a second press; only after bonsAI's own screenshot, which you asked for with that press." },
};
const B7T6_SWITCH_COST = " The switch changes where the ring starts when the panel opens; typing a question then takes one press more to reach the box.";

function b7t6Switch(label, onFlip) {
  const b = h("button", { type: "button", "aria-pressed": "false" }, h("span", { class: "b7t6-pill", "aria-hidden": "true" }), label);
  b.addEventListener("click", () => { const next = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(next)); onFlip(next); });
  return h("span", { class: "b7t6-sw" }, b);
}
function b7t6WhenSeen(el, fn) {
  const go = () => { if (el.getClientRects().length && el.offsetHeight) fn(); };
  if (typeof IntersectionObserver !== "undefined") new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) go(); }).observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
}

function b7t6Card(kind, { rec = false } = {}) {
  return () => {
    const said = h("span", { class: "b7t6-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const own = kind.startsWith("own-") ? kind.slice(4) : null;
    const look = own ? (own === "b" ? "B" : "today") : kind;
    const panel = b7t6Panel({ look, own, fresh: !own }, tell);
    const api = panel.b7t6;
    const hasSwitch = kind === "B" || kind === "C" || kind === "D";
    const hasOffer = !own && kind !== "today";
    let onOffer = false;

    /* the keys, lit one by one while Show me plays */
    const caps = h("div", { class: "b7t6-caps", "aria-label": "The presses" });
    let capEls = [];
    function drawCaps() {
      const steps = b7t6Steps(kind, onOffer, api);
      capEls = steps.map((st) => (st.pre ? h("span", { class: "b7t6-cap pre" }, st.pre) : st.waitCap ? h("span", { class: "b7t6-cap wait" }, "wait") : h("span", { class: "b7t6-cap" }, st.cap)));
      const n = steps.filter((st) => st.k).length, waits = steps.filter((st) => st.waitCap).length;
      caps.replaceChildren(h("span", {}, own ? "From the question box, then the panel closes and you open it again:" : "From the question box:"), ...capEls,
        h("span", { class: "b7t6-count" }, n === 0 ? "" : `${n} ${n === 1 ? "press" : "presses"}${waits ? " and a wait" : ""}`));
      return steps;
    }
    drawCaps();
    const light = (i) => capEls.forEach((c, j) => { c.classList.toggle("on", j === i); c.classList.toggle("done", j < i); });

    const ctl = h("div", { class: "b7t6-ctl" });
    const show = h("button", { type: "button", class: "b7t6-show" }, "▶ Show me");
    const again = h("button", { type: "button" }, "Start again");
    const startLine = () => (own ? "Back to the start: no screenshot taken yet, the ring on the question box."
      : kind === "today" ? "Back to the start: you have just taken a screenshot and opened bonsAI. The ring is on the question box."
      : onOffer ? "Back to the start: the picture is offered and the ring starts on the offer."
      : "Back to the start: the picture is offered and the ring is on the question box.");
    show.addEventListener("click", () => {
      const steps = drawCaps();
      api.run(steps, (i, st) => { light(i); tell(st.say); }, () => { light(capEls.length); });
    });
    again.addEventListener("click", () => { drawCaps(); api.reset(); tell(startLine()); });
    ctl.append(show, again);
    if (hasSwitch) {
      ctl.append(b7t6Switch("The ring starts on the offer when the panel opens", (on) => {
        onOffer = on; drawCaps(); api.setStart(on);
        tell(on ? "Switch on: the ring starts on the offer. One press, A, attaches it." : "Switch off: the ring starts on the question box, as today.");
      }));
    }
    if (hasOffer) {
      const sent = h("button", { type: "button" }, "Send a question instead");
      sent.addEventListener("click", () => {
        drawCaps();
        api.run([{ fn: () => api.typeQ(), say: "You type a question instead of attaching…", wait: 1400 },
          { fn: () => api.sendQ(), say: "…and send it. The offer goes away and nothing is attached. The picture is still in the picker." }]);
      });
      const closed = h("button", { type: "button" }, "Close the panel instead");
      closed.addEventListener("click", () => {
        drawCaps();
        api.run([{ fn: () => api.closePanel(), say: "You close the panel without attaching.", wait: 1600 },
          { fn: () => api.open(), say: "You open it again: the offer is gone. The picture is still in the picker." }]);
      });
      ctl.append(h("span", { class: "b7t6-gone" }, "How the offer goes away: after A (Show me), or", sent, closed));
    }
    ctl.append(said);
    tell(startLine());

    /* the sizes, read from the drawing */
    const meas = h("p", { class: "b7t6-meas" }, "Measuring…");
    const b = (x) => h("b", {}, String(Math.round(x)));
    b7t6WhenSeen(panel, () => {
      const m = api.measure();
      if (!m) return;
      const N = m.base.chat, att = N - m.withAtt.chat;
      const attLine = [" Once attached, the picture's row under the box takes ", b(att), " points from the answer, in every option, as today."];
      const lost = N - m.withOffer.chat, stopsMore = m.withOffer.stops - m.base.stops;
      const stopsTxt = (d) => (d === 0 ? "no new stop" : d > 0 ? `${d} more ${d === 1 ? "stop" : "stops"} for the ring` : `${-d} ${-d === 1 ? "stop" : "stops"} fewer for the ring`);
      let parts;
      if (kind === "today" || kind === "own-a") parts = ["Measured on this drawing: nothing waits, so the answer keeps all of its ", b(N), " points.", ...attLine];
      else if (kind === "A") parts = ["Measured on this drawing: while the offer waits it costs ", b(lost), " points (the answer stays ", b(m.withOffer.chat), "), and ", stopsTxt(stopsMore), " outside the menu. The menu grows from ", b(m.menu2), " to ", b(m.menu3), " points tall while it is open.", ...attLine];
      else if (kind === "own-c") parts = ["Measured on this drawing: it is attached when you come back, so the picture's row under the box takes ", b(att), " points from the answer (", b(m.withAtt.chat), " instead of ", b(N), ") until the question is sent or the picture removed."];
      else parts = ["Measured on this drawing: while the offer waits it costs ", b(lost), " points of the answer's height (", b(m.withOffer.chat), " instead of ", b(N), ")",
        kind === "C" ? "; the two suggestion chips are hidden instead" : "", ", and ", stopsTxt(stopsMore), " (", b(m.withOffer.stops), " instead of ", b(m.base.stops), ").", ...attLine];
      meas.replaceChildren(...parts);
    });

    const text = B7T6_TEXT[kind];
    const out = [];
    if (rec) out.push(h("p", { class: "b7t6-rec" }, "Recommended in the plan"));
    out.push(caps, panel, ctl, meas,
      h("p", { class: "b7t6-watch" }, text.watch),
      h("p", { class: "b7t6-cost" }, h("b", {}, "What it costs to build: "), text.cost + (hasSwitch ? B7T6_SWITCH_COST : "")));
    return out;
  };
}

/* f4, for the eye only: Steam's own notice and a bonsAI one, together in the corner of the game */
function b7t6NoticeCard() {
  return () => {
    const steamNote = h("div", { class: "b7t6-note in" }, h("img", { class: "b7t6-note-pic", src: b7t6Scene(0), alt: "" }), h("div", {}, h("b", {}, "Screenshot taken")));
    const ourNote = h("div", { class: "b7t6-note in" }, h("span", { class: "b7t6-note-logo", html: ICONS2.logo }), h("div", {}, h("small", {}, "bonsAI"), h("b", {}, "Ask bonsAI about this screenshot")));
    const fl = h("div", { class: "b7t6-scrflash" });
    const screen = h("div", { class: "b7t6-screen", role: "img", "aria-label": "The whole Deck screen with a game, and two notices in its corner" },
      h("img", { src: b7t6Scene(0), alt: "" }), fl, h("div", { class: "b7t6-notes" }, steamNote, ourNote));
    const said = h("span", { class: "b7t6-said", "aria-live": "polite" }, "Both notices are shown. Show me plays them as they would arrive.");
    const timers = [];
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const show = h("button", { type: "button", class: "b7t6-show" }, "▶ Show me");
    show.addEventListener("click", () => {
      while (timers.length) clearTimeout(timers.pop());
      steamNote.classList.remove("in"); ourNote.classList.remove("in"); fl.classList.remove("go");
      void fl.offsetWidth;
      fl.classList.add("go");
      said.textContent = "You press Steam + R1 in the game…";
      later(700, () => { steamNote.classList.add("in"); said.textContent = "…Steam's own notice arrives…"; });
      later(1700, () => { ourNote.classList.add("in"); said.textContent = "…and bonsAI's arrives under it. That is two notices for every screenshot."; });
      later(7000, () => { steamNote.classList.remove("in"); ourNote.classList.remove("in"); said.textContent = "They go away by themselves. Press Show me to watch again."; });
    });
    return [
      h("p", { class: "b7t6-rec" }, "Recommended in the plan: not built (a)"),
      h("p", { class: "b7t6-meas" }, "The whole Deck screen at its true size, 853 by 533 points (on a phone, scroll sideways to see the corner)."),
      h("div", { class: "b7t6-screen-wrap" }, screen),
      h("div", { class: "b7t6-ctl" }, show, said),
      h("p", { class: "b7t6-watch" }, "Watch the two notices arrive together in the corner of the game."),
      h("p", { class: "b7t6-cost" }, h("b", {}, "What it costs to build: "), "a new switch in Settings (about 18 files), and it waits on a signal from Steam that is not yet confirmed on this Deck. Steam already shows its own notice for every screenshot."),
    ];
  };
}

/* the story above the cards */
function b7t6Top() {
  return h("div", {},
    h("p", { class: "b7t6-story" }, "You take a screenshot in a game with Steam + R1, then open bonsAI. Today attaching it takes five presses and a wait. Which of these should it be?"),
    h("p", { class: "b7t6-recs" }, "Recommended in the plan: ", h("b", {}, "B"), " for where the offer sits; ", h("b", {}, "(c)"), " for what happens after bonsAI's own screenshot; and ", h("b", {}, "(a), not built"), " for a notice after every screenshot."));
}

TABS.push({
  id: "p108f", n: 6, name: "108f: the screenshot offer", stars: 3,
  title: "108f: where the “screenshot you just took” offer sits",
  controls: b7t6Top,
  today: [
    "A screenshot you just took is found only through the paperclip's menu and the picker: Left, A, Down, A, a wait while the pictures load, then A.",
    "After bonsAI's own “Close menu & take screenshot”, a notice says “Find it under Attach → Attach recent screenshot.” It is not attached.",
    "Nothing is ever attached unless you press. With “Read game & screenshot context” off, or with the Kids lock on, nothing is offered at all.",
  ],
  deciding: [
    "Part 1: where the offer sits (Today, A, B, C or D), and on B, C and D whether the ring starts on it when the panel opens. Each card has its own switch for that.",
    "Part 2: what happens after bonsAI's own “Close menu & take screenshot”.",
    "Part 3, for the eye only: a notice from bonsAI right after every Steam screenshot.",
  ],
  howto: "The easy way: press Show me under a panel and watch. The keys it presses light up above the panel one at a time, slowly, and the line under the panel says what each did. To try it yourself, tap a panel, then use the pad at the bottom of the page: the ring starts on the question box. Start again puts the picture back on offer. Every panel is the Deck's real size; the numbers under each are measured from the drawing.",
  options: [
    { id: "today", group: "f1", groupTitle: "Part 1: where the offer sits", label: "Today", today: true, title: "Today: nothing is offered",
      desc: "For comparison. The new picture is the first one in the picker, behind the paperclip's menu.", build: b7t6Card("today") },
    { id: "A", group: "f1", label: "A", title: "A first line in the paperclip's menu, and a dot",
      desc: "A small dot on the paperclip while a picture waits. The menu gets a first line with the picture beside it. Easy to miss unless you know the dot.", build: b7t6Card("A") },
    { id: "B", group: "f1", label: "B", title: "Its own chip above the question box · recommended",
      desc: "A full-width chip between the suggestion chips and the question box, where the AI's own suggestion chip sits. The suggestion chips stay.", build: b7t6Card("B", { rec: true }) },
    { id: "C", group: "f1", label: "C", title: "In the suggestion chips' place",
      desc: "The offer takes the suggestion chips' row, as the “How to use bonsAI” chip does. The chips are hidden while it waits.", build: b7t6Card("C") },
    { id: "D", group: "f1", label: "D", title: "A row under the question box",
      desc: "A row where the attached picture's row goes, with Attach and No thanks.", build: b7t6Card("D") },
    { id: "own-a", group: "f3", groupTitle: "Part 2: after bonsAI's own “Close menu & take screenshot”", label: "Today", today: true, title: "Today: a notice tells you where to find it",
      desc: "The picture is saved, a notice says where it is, and finding it takes the same five presses and a wait.", build: b7t6Card("own-a") },
    { id: "own-b", group: "f3", label: "b", title: "Offered, like any fresh screenshot",
      desc: "When you come back the picture waits as an offer (drawn here as B), and two presses attach it.", build: b7t6Card("own-b") },
    { id: "own-c", group: "f3", label: "c", title: "Attached by itself, with its Remove X · recommended",
      desc: "That press already asked bonsAI for the picture, so it is attached when you come back. The X takes it off.", build: b7t6Card("own-c", { rec: true }) },
    { id: "notice", group: "f4", groupTitle: "Part 3, for the eye only: a notice after every screenshot", label: "For the eye only", wild: true, title: "“Ask bonsAI about this screenshot”, beside Steam's own notice",
      desc: "Drawn to show the two notices together. Like or Not this only; the plan recommends not building it for now.", build: b7t6NoticeCard() },
  ],
});
