/* ============================================================
   Board 10, tab 7 (plan 111): bonsAI's own screenshot, offered when the panel is opened again. Store id p111-t7,
   call m1 (where the ring is when the offer appears): m1-today, m1-A, m1-B.
   The bug (roadmap, Bugs; row P110D-OWN-01; workshop:test-evidence/plan110d-P110D-OWN-01-b11.json and its two
   pictures): after "Close menu & take screenshot", the panel was opened again with the ring on the first suggestion
   chip; the offer did not show for 20.7 seconds with no press, and showed at once after one Down.
   Words, sizes and order from the code (experimental, ec285b765, 2026-12-14):
     the offer's words, 26 tall, the picture 34 by 21 at its left, 7 apart, 11-point words
                                             src/features/preset-carousel/FreshScreenshotChip.tsx:66, :69-77, :215-221
     the offer takes the chips' place (one face of the row)    MainTabPresetRow.tsx:258-266
     the offer waits while the ring is anywhere in the row     FreshScreenshotChip.tsx:24-27, :106-112
     A on the offer: attached, the ring to the question box, the chips come back    FreshScreenshotChip.tsx:36-37
     "Screenshot attached" / "Recent screenshot ready for your next Ask."    media/useFreshScreenshotOffer.ts:165-167
     "Screenshot saved" / "Open bonsAI again: it is offered by the question box."
                                             media/useScreenshotBrowser.ts:191-194, media/freshScreenshot.ts:154
     the chips 26 tall, 6 apart, 8 side padding; the chip with the ring widens, its neighbour shrinks to its first
     word and "..."                          preset-carousel/presetRowLayout.ts:36-41, presetChipWiden.ts:1-24
     "What should I do if Ask times out?"    preset-carousel/presets.ts:211 (the Deck's first chip in the picture)
     the Speed placeholder and colour        ask/bar/askModeHints.ts:21, ask/bar/askMode.ts:54, :62
     where the ring lands on opening         askBarRingWatch.ts:72-80 (a ring already on any plugin control, a chip
                                             included, is left where it is); the A press on "Close menu & take
                                             screenshot" closes the menu without handing the ring on
                                             (ask/bar/MainTabAttachMenuPopover.tsx:205-209, unlike Up and B at :189-193
                                             and :211-213); the Deck showed the ring on the first chip
     when the picture arrives                plan 108f section 10: 222 and 453 thousandths of a second after the panel
                                             appeared (drawn as 0.45 s)
   From the Deck's pictures, not the code: the chat's name, "Tell me what Red Sugar does" and its answer, "64 earlier
   · by day", the rating rows, the game, the file name 20261214-161555.jpg (about 179 KB).
   Not from anywhere: the second chip's words (the Deck's picture shows only "What..."), and the game picture (a
   stand-in scene, no real game art).
   New, from the brief: m1-A (the ring on the question box after bonsAI's own capture) and m1-B (the offer takes the
   row at once and the ring is moved onto it).
   Every name here starts with mo / MO so it cannot clash with another tab's file.
   ============================================================ */

const MO_OFFER = "Attach the screenshot you just took";
const MO_SAVED = ["Screenshot saved", "Open bonsAI again: it is offered by the question box."];
const MO_ATTACHED = ["Screenshot attached", "Recent screenshot ready for your next Ask."];
const MO_CHIPS = ["What should I do if Ask times out?", "What settings should I use?"];
const MO_PH = "Ask a quick question about your game.";
const MO_GAME = "Deep Rock Galactic: Survivor";
const MO_CHAT = "Say hello in one short sentence.";
const MO_Q = "Tell me what Red Sugar does";
const MO_A = "Red Sugar is a glowing red crystal you can mine from the cave walls for an instant heal during a stage. It cannot be banked, so you should leave a node standing near where you fight and return once a wave has hurt you.";
const MO_SHOT = { name: "20261214-161555.jpg", size: "179 KB" };
const MO_ARRIVE_MS = 450;  // the picture is found this long after the panel opens (the Deck: 222 and 453)
const MO_STEP = 1700;      // Show me: one press every 1.7 seconds
const MO_SLOW = 3;         // Slow motion plays everything three times slower
let MO_UID = 0;

const MO_ICON = {
  image: svg2('<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8 8"/>'),
  x: svg2('<path d="M6 6l12 12M18 6L6 18"/>'),
  up: svg2('<path d="M7 11v9H4v-9zM7 11l4-7c1.4 0 2.3 1 2 2.4L12.4 10H18a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>'),
  down: svg2('<path d="M7 13V4H4v9zM7 13l4 7c1.4 0 2.3-1 2-2.4L12.4 14H18a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 16.8 4H7"/>'),
};

/* ---------- small shared pieces ---------- */
function moTimers() {
  const list = [];
  return {
    at(ms, fn) { list.push(setTimeout(fn, ms)); },
    stop() { while (list.length) clearTimeout(list.pop()); },
  };
}
/* A stand-in game picture, 1280 by 800 like a Deck screenshot: a cave, a crystal, a few bugs. No real game art. */
let MO_SCENE = null;
function moScene() {
  if (MO_SCENE) return MO_SCENE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800">`
    + `<defs><radialGradient id="g" cx=".45" cy=".55" r=".75"><stop offset="0" stop-color="#2f6f86"/><stop offset="1" stop-color="#07131c"/></radialGradient></defs>`
    + `<rect width="1280" height="800" fill="url(#g)"/>`
    + `<path d="M0 0h1280v120C1100 200 900 90 700 150S300 90 0 180z" fill="#04090e" opacity=".8"/>`
    + `<path d="M0 800V640c200-60 420 30 640-20s420 10 640-40v220z" fill="#05101a"/>`
    + `<g transform="translate(560 470)"><path d="M0-120L70-30 40 90-50 100-80-10z" fill="#ffcf6a"/><path d="M0-120L40 0-50 100z" fill="#f0a63a" opacity=".8"/></g>`
    + `<g fill="#9c2f3f"><ellipse cx="220" cy="330" rx="60" ry="34"/><ellipse cx="1040" cy="260" rx="70" ry="38"/><ellipse cx="930" cy="610" rx="56" ry="30"/></g>`
    + `<g fill="#ffd36b"><circle cx="200" cy="322" r="7"/><circle cx="238" cy="322" r="7"/><circle cx="1020" cy="252" r="8"/><circle cx="1062" cy="252" r="8"/></g>`
    + `<text x="640" y="250" font-family="sans-serif" font-size="96" font-weight="900" fill="#e9f1f5" text-anchor="middle" opacity=".9">SURVIVOR</text></svg>`;
  return (MO_SCENE = "data:image/svg+xml," + encodeURIComponent(svg));
}
const moThumb = () => h("img", { class: "mo-thumb", src: moScene(), alt: "" });

/* ============================================================
   One Main tab, 300 by 454, in Speed mode, the chat and the dock as the Deck's pictures show them.
   look: "today" | "A" | "B" (where the ring is when the offer appears).
   tell(line) gets a plain line about what just happened; changed() is called whenever the state changes.
   ============================================================ */
function moPanel(look, tell, changed) {
  const uid = ++MO_UID;
  const T = moTimers();
  const s = { closed: false, ready: false, shown: false, att: false, presses: 0, openedAt: 0, attachedIn: 0 };
  const say = (t) => tell && tell(t);
  const ping = () => changed && changed();

  /* the chat, kept scrolled to its end */
  const earlier = earlierLine2("64 earlier · by day");
  earlier.removeAttribute("data-stop");
  const ans = h("div", { class: "k2-answer mo-ans" }, h("p", {}, MO_A), h("span", { class: "k2-copy", html: ICONS2.copy }));
  const rate = h("div", { class: "mo-rate" },
    h("p", { class: "mo-rate-q" }, "Was this helpful?"),
    h("div", { class: "mo-rate-row" },
      h("span", { class: "mo-rbtn" }, h("span", { class: "mo-rbtn-i", html: MO_ICON.up }), "Helpful"),
      h("span", { class: "mo-rbtn" }, h("span", { class: "mo-rbtn-i", html: MO_ICON.down }), "Not really")),
    h("span", { class: "mo-rbtn" }, "Suggest as a tip"));
  const sc = h("div", { class: "scroll k2-scroll mo-chat" }, earlier, h("div", { class: "k2-turn" }, qBubble2(MO_Q, { stop: false }), ans, rate));
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(pin).observe(sc);

  /* the row above the question box: two chips, or the offer in their place */
  const chips = MO_CHIPS.map((t) => h("button", { class: "mo-chip", type: "button", "data-stop": "", "data-row": "moc" + uid, "data-full": t }, t));
  const chipRow = h("div", { class: "mo-chips" }, ...chips);
  const offer = h("button", { class: "mo-offer", type: "button", "data-stop": "", hidden: true, "aria-label": MO_OFFER }, moThumb(), h("span", {}, MO_OFFER));
  const host = h("div", { class: "mo-host" }, chipRow, offer);

  /* the question box and its strip */
  const field = h("button", { class: "k2-field", type: "button", "data-stop": "", "data-box": "" }, MO_PH);
  const badge = h("span", { class: "mo-badge", hidden: true }, "1");
  const strip = "mos" + uid;
  const clip = h("button", { class: "k2-ic mo-clip", type: "button", "data-stop": "", "data-row": strip, "aria-label": "Attach screenshot to Ask" },
    h("span", { class: "mo-clipi", html: ICONS2.clip }), badge);
  const mode = h("button", { class: "k2-mode mo-speed", type: "button", "data-stop": "", "data-row": strip }, "Speed");
  const mic = h("button", { class: "k2-ic k2-mic", type: "button", "data-stop": "", "data-row": strip, "aria-label": "Speak", html: ICONS2.mic });
  const ask = h("button", { class: "k2-ask", type: "button", "data-stop": "", "data-row": strip }, "Ask", h("span", { html: ICONS2.send }));
  const box = h("div", { class: "k2-box" }, h("span", { class: "k2-avatar" }), field,
    h("div", { class: "k2-strip" }, clip, h("span", { class: "k2-game" }, h("span", { html: ICONS2.game }), h("span", { class: "mo-gname" }, MO_GAME)), mode, mic, ask));

  /* the attached picture's row, under the box */
  const attPv = h("button", { class: "mo-att-pv", type: "button", "data-stop": "", "data-row": "moa" + uid },
    h("span", { class: "mo-att-i", html: MO_ICON.image }), h("img", { class: "mo-big", src: moScene(), alt: MO_SHOT.name }),
    h("span", { class: "mo-att-tx" }, h("span", { class: "mo-att-n" }, MO_SHOT.name), h("span", { class: "mo-att-s" }, MO_SHOT.size)));
  const attX = h("button", { class: "mo-att-x", type: "button", "data-stop": "", "data-row": "moa" + uid, "aria-label": "Remove attachment", html: MO_ICON.x });
  const attRow = h("div", { class: "mo-att", hidden: true }, attPv, attX);

  const dock = h("div", { class: "k2-dock" }, host, box, attRow);
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" },
    tabBar2(0), nameRow2(MO_CHAT, 1, 9, { stop: false }), h("div", { class: "k2-gap" }), sc, dock) });
  root.classList.add("mo");
  const qam = $(".qam", root);

  /* the panel closed: the game behind it, and a board button (not the plugin's) to open it again */
  const reopen = h("button", { class: "mo-reopen", type: "button", "data-stop": "" }, "Open bonsAI again");
  const game = h("div", { class: "mo-game", hidden: true }, h("img", { src: moScene(), alt: "The game, behind the closed panel" }), reopen);
  qam.append(game);

  /* ---------- drawing the state ---------- */
  const ringInRow = () => { const r = Deck.current(root); return !!r && host.contains(r); };
  /* the chip with the ring widens to show all its words; its neighbour shrinks to its first word and "..." */
  function widen() {
    const r = Deck.current(root);
    const i = chips.indexOf(r);
    chipRow.classList.toggle("w0", i === 0);
    chipRow.classList.toggle("w1", i === 1);
    chips.forEach((c, j) => { c.textContent = i >= 0 && j !== i ? c.dataset.full.split(" ")[0] + "..." : c.dataset.full; });
  }
  function paint() {
    offer.hidden = !s.shown;
    chipRow.hidden = s.shown;
    attRow.hidden = !s.att;
    badge.hidden = !s.att;
    game.hidden = !s.closed;
    widen();
    ping();
  }

  let noteEl = null;
  function notice([title, body], ms) {
    if (noteEl) noteEl.remove();
    const el = h("div", { class: "mo-toast", role: "status" }, h("span", { class: "mo-toast-i", html: ICONS2.logo }), h("div", {}, h("b", {}, title), h("span", {}, body)));
    noteEl = el;
    qam.append(el);
    T.at(ms, () => { el.remove(); if (noteEl === el) noteEl = null; });
  }

  /* The picture is found, a moment after the panel opened. What each option does with it. */
  function arrive() {
    if (s.closed || s.att) return;
    s.ready = true;
    if (look === "today" && ringInRow()) { paint(); return; } // it waits for the ring to leave the row
    s.shown = true;
    paint();
    if (look === "B" && chips.includes(Deck.current(root))) Deck.setRing(root, offer, { scroll: false });
  }
  function attach() {
    s.att = true; s.shown = false; s.attachedIn = s.presses;
    paint();
    Deck.setRing(root, field, { scroll: false });
    notice(MO_ATTACHED, 2800);
    say(`Attached, in ${s.attachedIn} ${s.attachedIn === 1 ? "press" : "presses"}: the picture's row is under the box, the paperclip shows “1”, the chips are back and the ring is on the question box.`);
  }

  root.addEventListener("ringmove", () => {
    /* today's rule: the offer that waited shows as soon as the ring has left the row */
    if (look === "today" && s.ready && !s.shown && !s.att && !s.closed && !ringInRow()) { s.shown = true; paint(); return; }
    widen();
  });

  /* ---------- presses ---------- */
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (s.closed) { e.preventDefault(); if (key === "A") openByHand(); return; }
    if (!s.att) { s.presses += 1; ping(); }
    if (key === "B") { e.preventDefault(); say("B would close the Quick Access menu. Not part of this drawing."); return; }
    if (key === "Up" && stop && host.contains(stop)) { e.preventDefault(); say("Up from this row goes into the chat. Not part of this drawing."); return; }
    if (key === "Down" && stop && attRow.contains(stop)) e.preventDefault(); // nothing below
    if (key === "Left" && stop === field) { e.preventDefault(); Deck.setRing(root, clip, { scroll: false }); } // the box's Left reaches the paperclip
  });
  offer.addEventListener("click", attach);
  for (const c of chips) c.addEventListener("click", () => say("A on a suggestion chip puts its question in the box. Not part of this drawing."));
  field.addEventListener("click", () => say("On the Deck, A here opens the keyboard to type a question."));
  for (const b of [clip, mode, mic, ask]) b.addEventListener("click", () => say("Not part of this drawing."));
  attPv.addEventListener("click", () => say("The picture's row opens the picker, to choose another. Not part of this drawing."));
  attX.addEventListener("click", () => { s.att = false; paint(); Deck.setRing(root, field, { scroll: false }); say("Removed: the picture is no longer attached."); });
  function openByHand() {
    api.open();
    say(look === "A"
      ? "bonsAI is open again, with the ring on the question box. Watch the row above it, then press."
      : "bonsAI is open again, with the ring on the first chip. Watch the chip row, then press.");
  }
  reopen.addEventListener("click", openByHand);

  /* ---------- for the card ---------- */
  const api = {
    s,
    /* the panel closed right after bonsAI's own capture, with its notice over the game */
    close() {
      T.stop();
      if (noteEl) noteEl.remove();
      noteEl = null;
      Object.assign(s, { closed: true, ready: false, shown: false, att: false, presses: 0, openedAt: 0, attachedIn: 0 });
      paint();
      Deck.setRing(root, reopen, { scroll: false });
      notice(MO_SAVED, 3200);
    },
    /* open bonsAI again: the ring lands, and the picture is found a moment later (k slows it down) */
    open(k = api.k()) {
      T.stop();
      if (noteEl) noteEl.remove();
      noteEl = null;
      Object.assign(s, { closed: false, ready: false, shown: false, att: false, presses: 0, openedAt: Date.now(), attachedIn: 0 });
      paint();
      pin();
      Deck.setRing(root, look === "A" ? field : chips[0], { scroll: false });
      T.at(MO_ARRIVE_MS * k, arrive);
    },
    /* the moment after opening, with the picture already found: how the card looks at rest */
    settle() { api.open(1); T.stop(); arrive(); s.openedAt = 0; ping(); },
    k: () => 1,
  };
  root.mo = api;
  api.settle();
  return root;
}

/* ---------- the card around each panel ---------- */
const MO_TEXT = {
  today: {
    land: "You open bonsAI again. The ring lands on the first suggestion chip.",
    arrive: "Half a second later the picture is found. The ring is on the chip row, so the offer waits: nothing in that row may change under the ring. Waiting changes nothing (on the Deck: nothing for 20 seconds).",
    steps: [
      ["Down", "Press 1 of 3: Down, to the question box. The ring has left the row, so now the offer shows above the box."],
      ["Up", "Press 2 of 3: Up, onto the offer."],
      ["A", "Press 3 of 3: A. The picture is attached: its row shows under the box, the paperclip shows “1”, the chips come back and the ring is on the question box."],
    ],
    rest: "As it looks a moment after opening: the ring is on the first chip and the picture is not offered. Press Down, or Show me.",
  },
  A: {
    land: "You open bonsAI again. The ring lands on the question box, as on any other opening.",
    arrive: "Half a second later the picture is found and the offer shows at once in the chips' place, above the box. The ring stays on the box.",
    steps: [
      ["Up", "Press 1 of 2: Up, onto the offer."],
      ["A", "Press 2 of 2: A. The picture is attached: its row shows under the box, the paperclip shows “1”, the chips come back and the ring is back on the question box."],
    ],
    rest: "As it looks a moment after opening: the ring is on the question box and the offer shows above it. Press Up, or Show me.",
  },
  B: {
    land: "You open bonsAI again. The ring lands on the first suggestion chip, as today.",
    arrive: "Half a second later the picture is found. The offer takes the chip row's place at once, and the ring is moved onto it.",
    steps: [
      ["A", "Press 1 of 1: A. The picture is attached: its row shows under the box, the paperclip shows “1”, the chips come back and the ring is on the question box."],
    ],
    rest: "As it looks a moment after opening: the offer has taken the chips' place and the ring is on it. Press A, or Show me.",
  },
};

function moCard(look) {
  return () => {
    const X = MO_TEXT[look];
    const T = moTimers();
    let k = 1;
    let panel;
    const said = h("span", { class: "mo-said", "aria-live": "polite" }, X.rest);
    const tell = (t) => { said.textContent = t || ""; };
    /* a line under the panel that says, in words, where things stand */
    const where = h("p", { class: "mo-where", "aria-live": "off" });
    let clock = 0;
    function status() {
      const s = panel && panel.mo.s;
      if (!s) return;
      let pic;
      if (s.closed) pic = "Panel closed. Open bonsAI again with A, or tap the button.";
      else if (s.att) pic = `Picture attached, in ${s.attachedIn} ${s.attachedIn === 1 ? "press" : "presses"}.`;
      else if (s.shown) pic = "Picture offered above the question box.";
      else if (s.ready) pic = "Picture found, but not offered: it waits for the ring to leave the chips.";
      else pic = "Looking for the picture…";
      const secs = s.openedAt && !s.closed && !s.att ? ` Open for ${Math.floor((Date.now() - s.openedAt) / 1000)} s.` : "";
      const presses = s.closed ? "" : ` Presses since opening: ${s.att ? s.attachedIn : s.presses}.`;
      where.textContent = pic + presses + secs;
      clearTimeout(clock);
      if (s.openedAt && !s.closed && !s.att && Date.now() - s.openedAt < 60000) clock = setTimeout(status, 500);
    }
    panel = moPanel(look, tell, status);
    panel.mo.k = () => k;

    const show = h("button", { type: "button", class: "mo-show" }, "▶ Show me");
    const again = h("button", { type: "button" }, "Start again");
    const slow = h("button", { type: "button", class: "mo-pgsw", "aria-pressed": "false" }, h("span", { class: "mo-pill", "aria-hidden": "true" }), "Slow motion");
    slow.addEventListener("click", () => { const on = slow.getAttribute("aria-pressed") !== "true"; slow.setAttribute("aria-pressed", String(on)); k = on ? MO_SLOW : 1; });
    again.addEventListener("click", () => {
      T.stop();
      Deck.activate(panel);
      panel.mo.close();
      tell("The panel is closed, right after bonsAI's own screenshot. Press A on the pad, or tap “Open bonsAI again”, then try the presses yourself.");
    });
    show.addEventListener("click", () => {
      T.stop();
      Deck.activate(panel);
      panel.mo.close();
      tell("You pressed “Close menu & take screenshot”: the panel closed, Steam saved the picture, and bonsAI's notice says to open it again.");
      const open = 2600 * k;
      T.at(open, () => { panel.mo.open(k); tell(X.land); });
      T.at(open + (MO_ARRIVE_MS + 250) * k, () => tell(X.arrive));
      let t = open + (MO_ARRIVE_MS + (look === "today" ? 4200 : 2600)) * k;
      X.steps.forEach(([key, line]) => { T.at(t, () => { Deck.press(panel, key); tell(line); }); t += MO_STEP * k; });
      T.at(t + 600 * k, () => tell(`Done: ${X.steps.length} ${X.steps.length === 1 ? "press" : "presses"} from opening bonsAI to the picture attached.`));
    });

    const out = [];
    out.push(panel, h("div", { class: "mo-ctl" }, show, again, slow, said), where);
    const presses = { today: "3 presses: Down, Up, A.", A: "2 presses: Up, A.", B: "1 press: A." }[look];
    out.push(h("p", { class: "mo-count" }, "To attach the picture after opening: ", h("b", {}, presses)));
    if (look === "B") {
      out.push(h("p", { class: "mo-rule bent" }, h("b", {}, "Bends the rule"), " “no row changes under the ring”: the chips change while the ring is on them, and the ring is moved onto the offer without a press."),
        h("p", { class: "mo-note" }, "The plugin never moves the ring by itself when an offer arrives. A press made in that first half second, meant for a chip, could land on the offer instead. When the ring is not on the chips (after a Steam screenshot the panel opens on the question box), the offer just shows above the box, as today."),
        h("p", { class: "mo-watch" }, "Watch the chip row half a second after opening: the chips turn into the offer, with the ring on it."));
    } else if (look === "A") {
      out.push(h("p", { class: "mo-rule kept" }, h("b", {}, "Keeps the rule whole"), " “no row changes under the ring”: the ring is on the question box when the picture arrives, so the row is free to change."),
        h("p", { class: "mo-note" }, "This is how the plugin opens every other time: the ring on the question box. Only after bonsAI's own screenshot does it end up on the chips today, because the menu closes with the ring still in it and Steam puts it on the first chip. A would put the ring back on the question box."),
        h("p", { class: "mo-watch" }, "Watch the row above the box half a second after opening: the offer shows, and the ring stays put."));
    } else {
      out.push(h("p", { class: "mo-rule kept" }, h("b", {}, "Keeps the rule whole"), " “no row changes under the ring”. That rule is why the picture waits: the ring is on the chips."),
        h("p", { class: "mo-note" }, "Seen twice on the Deck (12 and 14 December): opened again with the ring on the first chip, the offer did not show in 20 seconds with no press, and showed as soon as one Down moved the ring to the question box."),
        h("p", { class: "mo-watch" }, "Watch the chip row after opening: nothing changes until you press Down."));
    }
    status();
    return out;
  };
}

/* the lines above the cards */
function moTop() {
  return h("div", { class: "mo-top" },
    h("p", { class: "mo-story" }, "In the paperclip's menu, “Close menu & take screenshot” closes bonsAI and saves a picture of the game. When you open bonsAI again, the picture should be offered in the row above the question box. Today the ring lands on that row instead, and a rule says nothing in the row may change while the ring is on it, so the offer waits until you press Down."),
    h("p", { class: "mo-top-n" }, "No suggestion. Each card says how many presses it takes to attach the picture, and whether it keeps that rule whole or bends it."));
}

TABS.push({
  id: "p111-t7", n: 7, name: "Your own screenshot, offered again", stars: 1,
  title: "bonsAI's own screenshot: where the ring is when the offer appears",
  controls: moTop,
  today: [
    "After “Close menu & take screenshot”, you open bonsAI again and the ring is on the first suggestion chip.",
    "The picture is not offered until you press Down: nothing in the chip row may change while the ring is on it.",
  ],
  deciding: [
    "Where the ring is when the offer appears: on the chips (today), on the question box (A), or moved onto the offer (B).",
  ],
  howto: "Show me closes the panel and opens it again, then plays the presses that attach the picture. Slow motion plays it three times slower. Start again closes the panel so you can open it and press yourself: tap a panel, then use the pad at the bottom of the page (or the arrow keys, Enter for A).",
  options: [
    { id: "m1-today", group: "m1", groupTitle: "Where the ring is when the offer appears", label: "Today", today: true, title: "The offer waits until you press Down",
      desc: "The ring lands on the first chip. The picture arrives half a second later but is not offered until the ring leaves the chips. Down, Up, then A attaches it.",
      build: moCard("today") },
    { id: "m1-A", group: "m1", label: "A", title: "The ring on the question box, the offer above it at once",
      desc: "After bonsAI's own screenshot the panel opens with the ring on the question box, as it does every other time. The offer shows above it as soon as the picture arrives. Up, then A attaches it.",
      build: moCard("A") },
    { id: "m1-B", group: "m1", label: "B", title: "The offer takes the chips' place and the ring moves onto it",
      desc: "The ring lands on the first chip as today. When the picture arrives, the offer replaces the chips at once and the ring is moved onto it. One A attaches it.",
      build: moCard("B") },
  ],
});
