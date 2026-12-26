/* ============================================================
   Board 9, tab 9 (plan 110): two calls left open by the Deck test of 2026-12-10 and the maintainer's answer that
   evening.
     e1  what a tap on the screenshot notice does. Measured on the Deck: Decky has no way to open one plugin's panel;
         a tap can only open Decky's tab of Quick Access (its list of plugins), as the "reply is ready" notice does
         today (src/features/answer/notices/bonsaiReplySurface.ts, Navigation.OpenQuickAccessMenu(QuickAccessTab.Decky)).
     e2  the room bar inside the low-memory warning, now that Auto's smaller AI is dropped: no "Switch to Auto", no
         sentence about a smaller AI.
   Drawn on request of the one running the session (tab 7's number was asked for, but tabs 7 and 8 already exist,
   so this is tab 9). Copied, not called, so the tab checks alone (ONLY=9):
     the notices, the offer, the attached row       tab 6 (76-shot-notice.js: b9t6OurNote, b9t6TapPanel)
     the warning with its foot button               tab 4 (74-auto-decides.js: b9t4MemPanel)
     the room bar and its one line                  tab 8 (78-warning-simpler.js: b9t8RoomBar), the look the
                                                    maintainer picked there on 2026-12-07
   Words copied from the code or the board (experimental, 53362ba51, 2026-12-11):
     the warning                       py_modules/backend/ollama/ollama_memory_guard.py:247-253 (low_memory_words),
                                       with tab 4's example numbers (6,601 MB free, 5,872 MB needed, 2,000 kept)
     "Ask anyway" / "Asking…"          src/features/answer/transcript/ChatTranscriptHintRows.tsx:273
     the question                      tab 4's example (B9T4_Q)
     "Ask about this screenshot"       tab 6's d1-B (B9T6_WORDS), the words the maintainer picked; the notice is not
                                       built yet, so these are the board's words, not the code's
     "Screenshot taken"                Steam's own notice, drawn from memory as on tab 6
     the offer, "Remove attachment",   tab 6's copies of FreshScreenshotChip.tsx:66 and MainTabUnifiedAskBar.tsx:1010;
       the two chips, the placeholder  presets.ts:217, :201; askModeHints.ts:22 (Strategy)
     "Too big by 1.3 GB: needs 5.9, room for 4.6."   tab 8's line under the room bar (picked); worked out here from
                                       the warning's own numbers
   New words, from the request: "Open bonsAI to ask about it" (e1-B's notice).
   Not from any code: Decky's list of plugins (its title row, its two icons, its rows) is drawn from memory; the other
   plugins in it are stand-ins; where Decky puts the ring when its tab opens is not known (drawn on the first row).
   Every name here starts with b9t9 / B9T9 so it cannot clash with another tab's file.
   ============================================================ */

const B9T9_STEAM = "Screenshot taken";
const B9T9_FROM = "bonsAI";
const B9T9_NOTICE = "Ask about this screenshot";
const B9T9_NOTICE_B = "Open bonsAI to ask about it";
const B9T9_OFFER = "Attach the screenshot you just took";
const B9T9_CHIPS = ["Which Ollama model fits my Deck setup?", "How do I fix Steam Input for this game?"];
const B9T9_PH = "Describe the level, boss, or puzzle you're stuck on.";
const B9T9_GAME = "Deep Rock Galactic: Survivor";
const B9T9_FRESH = { name: "20261210203512_1.jpg", size: "412 KB" };
const B9T9_Q = "How do I beat the Dreadnought?";
/* the warning's four numbers (tab 4's example) and its words, built the way the back end builds them */
const B9T9_MB = { available: 6601, needed: 5872, limit: 2000 };
const B9T9_WARN = (() => {
  const m = B9T9_MB, left = m.available - m.needed, f = (n) => n.toLocaleString("en-US");
  const outcome = left <= 0 ? "loading it would use more than is free" : `loading it would leave only about ${f(left)} MB`;
  return `Not enough free memory to start the AI. The Deck has about ${f(m.available)} MB free and the AI needs `
    + `about ${f(m.needed)} MB, so ${outcome} (bonsAI keeps at least ${f(m.limit)} MB back). `
    + "To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. "
    + "Asking anyway may freeze the Deck.";
})();
/* the room bar's numbers, from the same four: room = free − kept, the AI's need, and how far it runs over */
const B9T9_ROOM = (() => {
  const gb = (mb) => mb / 1000;
  const room = gb(B9T9_MB.available - B9T9_MB.limit), need = gb(B9T9_MB.needed);
  return { room, need, over: Math.max(0, need - room) };
})();
const b9t9Gb = (n) => (Math.round(n * 10) / 10).toFixed(1);
const b9t9Pc = (part, of) => ((part / of) * 100).toFixed(3) + "%";
const B9T9_ICON = {
  image: svg2('<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8 8"/>'),
  x: svg2('<path d="M6 6l12 12M18 6L6 18"/>'),
  store: svg2('<path d="M5 8h14l-1.2 11H6.2z"/><path d="M9 8a3 3 0 0 1 6 0"/>'),
  plug: svg2('<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>'),
};
const B9T9_STEP_MS = 1500;

/* ---------- small pieces ---------- */
let B9T9_SCENE = null;
/* a placeholder game picture, 1280 by 800 like a Deck screenshot; no real game art */
function b9t9Scene() {
  if (B9T9_SCENE) return B9T9_SCENE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800">`
    + `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2140"/><stop offset="1" stop-color="#b8643a"/></linearGradient></defs>`
    + `<rect width="1280" height="800" fill="url(#g)"/><circle cx="880" cy="260" r="80" fill="#ffd08a" opacity=".85"/>`
    + `<path d="M0 540 L200 400 L360 480 L560 330 L740 470 L900 380 L1100 490 L1280 360 L1280 800 L0 800Z" fill="#3a2c4a"/>`
    + `<path d="M0 620 C220 560 420 640 640 600 S1020 560 1280 620 L1280 800 L0 800Z" fill="#241a2e"/>`
    + `<g transform="translate(470 580)"><rect x="-20" y="0" width="40" height="70" rx="12" fill="#f2c94c"/><circle cx="0" cy="-16" r="22" fill="#f2c94c"/></g>`
    + `<g transform="translate(860 600)"><ellipse cx="0" cy="20" rx="110" ry="70" fill="#7a2a3a"/><circle cx="-34" cy="0" r="14" fill="#ffe08a"/><circle cx="34" cy="0" r="14" fill="#ffe08a"/></g></svg>`;
  return (B9T9_SCENE = "data:image/svg+xml," + encodeURIComponent(svg));
}
const b9t9Zoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;
function b9t9Timers() {
  const list = [];
  return {
    at(ms, fn) { list.push(setTimeout(fn, ms)); },
    stop() { while (list.length) clearTimeout(list.pop()); },
  };
}
const b9t9Sug = (why) => h("p", { class: "b9t9-sug" }, h("span", { class: "b9t9-sug-mark" }, "suggested"), why);
const b9t9Note = (...t) => h("p", { class: "b9t9-note-p" }, ...t);
const b9t9Watch = (t) => h("p", { class: "b9t9-watch" }, t);
const b9t9SteamNote = () => h("div", { class: "b9t9-note" }, h("img", { class: "b9t9-note-pic", src: b9t9Scene(), alt: "" }), h("div", {}, h("b", {}, B9T9_STEAM)));
function b9t9OurNote(words) {
  return h("button", { class: "b9t9-note ours", type: "button", "data-stop": "", "aria-label": "bonsAI's notice: " + words },
    h("span", { class: "b9t9-note-logo", html: ICONS2.logo }), h("div", {}, h("small", {}, B9T9_FROM), h("b", {}, words)));
}

/* ---------- call e1: one panel that plays the notice, Decky's list and bonsAI's Main tab ----------
   kind "e1-A" (the tap opens Decky's list; bonsAI opens with the picture attached) | "e1-B" (the notice says to open
   bonsAI; a tap only closes it; the picture is attached the next time bonsAI opens) | "e1-C" (no tap action; the
   picture is not held: today's offer for two minutes) */
function b9t9TapPanel(kind, tell) {
  const uid = "b9t9-" + Math.random().toString(36).slice(2, 7);
  const T = b9t9Timers();
  const s = { view: "game", offer: false, att: false };

  /* bonsAI's Main tab (tab 6's, copied) */
  const sc = h("div", { class: "scroll k2-scroll" }, h("div", { class: "turn" }, qBubble2(SAMPLE.q, { stop: false }), aBubble2(SAMPLE.a, { stopEach: false })));
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  const chips = B9T9_CHIPS.map((t) => h("button", { class: "b9t9-chip", type: "button", "data-stop": "", "data-row": uid + "c", title: t }, t));
  const chipRow = h("div", { class: "b9t9-chips" }, ...chips);
  const offer = h("button", { class: "b9t9-offer", type: "button", "data-stop": "", hidden: true },
    h("img", { class: "b9t9-thumb", src: b9t9Scene(), alt: "" }), h("span", {}, B9T9_OFFER));
  const field = h("button", { class: "k2-field", type: "button", "data-stop": "", "data-box": "" }, B9T9_PH);
  const badge = h("span", { class: "b9t9-badge", hidden: true }, "1");
  const clip = h("button", { class: "k2-ic b9t9-clip", type: "button", "data-stop": "", "data-row": uid + "s", "aria-label": "Attach screenshot to Ask" },
    h("span", { html: ICONS2.clip }), badge);
  const mode = h("button", { class: "k2-mode", type: "button", "data-stop": "", "data-row": uid + "s" }, "Strategy");
  const mic = h("button", { class: "k2-ic k2-mic", type: "button", "data-stop": "", "data-row": uid + "s", "aria-label": "Speak", html: ICONS2.mic });
  const ask = h("button", { class: "k2-ask", type: "button", "data-stop": "", "data-row": uid + "s" }, "Ask", h("span", { html: ICONS2.send }));
  const box = h("div", { class: "k2-box" }, h("span", { class: "k2-avatar" }), field,
    h("div", { class: "k2-strip" }, clip, h("span", { class: "k2-game" }, h("span", { html: ICONS2.game }), B9T9_GAME), mode, mic, ask));
  const attPv = h("button", { class: "b9t9-att-pv", type: "button", "data-stop": "", "data-row": uid + "a" },
    h("span", { html: B9T9_ICON.image, style: "width:17px;height:17px;display:inline-flex" }), h("img", { class: "b9t9-big", src: b9t9Scene(), alt: B9T9_FRESH.name }),
    h("div", { class: "b9t9-att-tx" }, h("span", { class: "b9t9-att-n" }, B9T9_FRESH.name), h("span", { class: "b9t9-att-s" }, B9T9_FRESH.size)));
  const attX = h("button", { class: "b9t9-att-x", type: "button", "data-stop": "", "data-row": uid + "a", "aria-label": "Remove attachment", html: B9T9_ICON.x });
  const attRow = h("div", { class: "b9t9-att", hidden: true }, attPv, attX);
  const dock = h("div", { class: "k2-dock" }, h("div", { class: "b9t9-host" }, chipRow, offer), box, attRow);
  const holder = h("div", { style: "display:contents" }, tabBar2(0), nameRow2(B9T9_GAME + " help", 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dock);
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("b9t9");
  const qam = $(".qam", root);

  function paintMain(arrive) {
    offer.hidden = !s.offer; chipRow.hidden = s.offer;
    attRow.hidden = !s.att; badge.hidden = !s.att;
    offer.classList.toggle("b9t9-arrive", !!arrive && s.offer);
    attRow.classList.toggle("b9t9-arrive", !!arrive && s.att);
  }
  function tapFx(el) {
    const z = b9t9Zoom(), q = qam.getBoundingClientRect(), r = el.getBoundingClientRect();
    const fx = h("span", { class: "b9t9-tapfx" });
    fx.style.left = ((r.left + r.width / 2 - q.left) / z) + "px";
    fx.style.top = ((r.top + r.height / 2 - q.top) / z) + "px";
    qam.append(fx);
    T.at(750, () => fx.remove());
  }

  /* the layers over the Main tab: the game (Quick Access closed) and Decky's list */
  let layer = null, ourNote = null, openBtn = null, dkRows = [];
  const clearLayer = () => { if (layer) layer.remove(); layer = null; ourNote = null; openBtn = null; dkRows = []; };
  function showGame({ notice = true, open = false } = {}) {
    clearLayer();
    const kids = [h("img", { src: b9t9Scene(), alt: "The game, with Quick Access closed" }), h("span", { class: "b9t9-game-l" }, "The game (the screen cut to the panel's width)")];
    const notes = h("div", { class: "b9t9-notes" });
    if (notice) {
      notes.append(b9t9SteamNote());
      ourNote = b9t9OurNote(kind === "e1-B" ? B9T9_NOTICE_B : B9T9_NOTICE);
      ourNote.addEventListener("click", () => api.tap());
      notes.append(ourNote);
    }
    kids.push(notes);
    if (open) {
      openBtn = h("button", { class: "b9t9-open", type: "button", "data-stop": "" }, "Open bonsAI yourself (a board button)");
      openBtn.addEventListener("click", () => api.openYourself());
      kids.push(openBtn);
    }
    layer = h("div", { class: "b9t9-game" }, ...kids);
    qam.append(layer);
    s.view = "game";
    const ring = ourNote || openBtn;
    if (ring) Deck.setRing(root, ring, { scroll: false });
  }
  function showDecky() {
    clearLayer();
    const row = (name, ours) => {
      const b = h("button", { class: "b9t9-dk-row" + (ours ? " ours" : " other"), type: "button", "data-stop": "" },
        h("span", { class: "b9t9-dk-ic", html: ours ? ICONS2.logo : B9T9_ICON.plug }), name);
      b.addEventListener("click", () => (ours ? api.pickBonsai() : tell("Another plugin would open. Not part of this drawing.")));
      return b;
    };
    dkRows = [row("(another plugin)", false), row("bonsAI", true), row("(another plugin)", false)];
    layer = h("div", { class: "b9t9-decky" },
      h("div", { class: "b9t9-dk-head" }, h("b", {}, "DECKY"), h("span", { class: "b9t9-dk-i", html: B9T9_ICON.store }), h("span", { class: "b9t9-dk-i", html: ICONS2.cog })),
      h("div", { class: "b9t9-dk-list" }, ...dkRows),
      h("p", { class: "b9t9-dk-label" }, "Decky's tab of Quick Access, drawn from memory. The other rows stand in for the person's own plugins; bonsAI's place in the list is theirs."));
    qam.append(layer);
    s.view = "decky";
    Deck.setRing(root, dkRows[0], { scroll: false });
  }
  function showMain(arrive) {
    clearLayer();
    s.view = "main";
    paintMain(arrive);
    pin();
    Deck.setRing(root, field, { scroll: false });
  }

  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (s.view === "game" && key !== "A") e.preventDefault(); // the game has the controls; only the ringed notice or button takes A
    if (s.view === "decky" && (key === "Up" || key === "Down")) { // the ring walks Decky's rows only, never the tab underneath
      e.preventDefault();
      const i = dkRows.indexOf(stop), j = i + (key === "Down" ? 1 : -1);
      if (i >= 0 && j >= 0 && j < dkRows.length) Deck.setRing(root, dkRows[j], { scroll: false });
    }
  });
  offer.addEventListener("click", () => {
    s.offer = false; s.att = true; paintMain(true);
    Deck.setRing(root, field, { scroll: false });
    tell("Attached: the picture's row is under the question box and the suggestion chips are back, as the offer works today.");
  });
  attX.addEventListener("click", () => { s.att = false; paintMain(); Deck.setRing(root, field, { scroll: false }); tell("Removed: the picture is no longer attached. Nothing was sent."); });
  attPv.addEventListener("click", () => tell("The picture's row opens the picker, to choose another. Not part of this drawing."));
  field.addEventListener("click", () => tell("On the Deck, A here opens the keyboard to type a question."));
  for (const c of chips) c.addEventListener("click", () => tell("A suggestion chip puts its question in the box. Not part of this drawing."));
  for (const b of [clip, mode, mic, ask]) b.addEventListener("click", () => tell("Not part of this drawing."));

  const api = {
    /* step 1: just after the screenshot, the notices in the corner */
    reset() {
      T.stop();
      for (const fx of $$(".b9t9-tapfx", qam)) fx.remove();
      Object.assign(s, { offer: false, att: false });
      paintMain();
      showGame();
    },
    tap() {
      if (s.view !== "game" || !ourNote || ourNote.dataset.tapped) return;
      ourNote.dataset.tapped = "1";
      tapFx(ourNote);
      if (kind === "e1-A") {
        T.at(380, () => { showDecky(); tell("The tap opened Quick Access on Decky's tab: its list of plugins. That is as far as a tap can go. bonsAI is holding the picture."); });
      } else if (kind === "e1-B") {
        const n = ourNote;
        T.at(300, () => {
          n.classList.add("gone");
          T.at(400, () => { showGame({ notice: false, open: true }); tell("The tap closed the notice. Nothing opens; the game goes on. bonsAI is holding the picture for when you next open it."); });
        });
      } else {
        tell("Nothing happens: the notice is only there to read. It goes by itself after a few seconds. bonsAI is not holding the picture.");
        const n = ourNote;
        T.at(1600, () => {
          n.classList.add("gone");
          T.at(400, () => showGame({ notice: false, open: true }));
        });
      }
    },
    pickBonsai() {
      if (s.view !== "decky") return;
      s.att = true;
      showMain(true);
      tell("bonsAI opens on its Main tab with the picture already attached: its row is under the question box, with the X to take it off. The ring is on the question box, ready to type.");
    },
    openYourself() {
      if (s.view !== "game") return;
      if (kind === "e1-B") {
        s.att = true;
        showMain(true);
        tell("You opened Quick Access and bonsAI yourself. The picture is already attached, held since the notice; the ring is on the question box.");
      } else {
        s.offer = true;
        showMain(true);
        tell("You opened bonsAI yourself, within two minutes. Nothing was held: today's offer waits in the suggestion chips' place. Up, then A, attaches it. After two minutes it is gone.");
      }
    },
    jump(step) {
      api.reset();
      if (step === 0) return;
      if (kind === "e1-A") {
        if (step >= 1) showDecky();
        if (step >= 2) { s.att = true; showMain(false); }
      } else {
        if (step >= 1) showGame({ notice: false, open: true });
        if (step >= 2) api.openYourself();
      }
    },
    stop: () => T.stop(),
  };
  root.b9t9 = api;
  api.reset();
  return root;
}

/* the steps each card plays; every step can also be jumped to by its button */
const B9T9_STEPS = {
  "e1-A": [
    { cap: "1. The notice", say: "You took a screenshot (Steam + R1). Steam's notice shows, and bonsAI's under it: “Ask about this screenshot”." },
    { cap: "2. Decky's list", say: "A tap on bonsAI's notice opens Quick Access on Decky's list of plugins. bonsAI's row is in it, where the person put it." },
    { cap: "3. bonsAI open", say: "Pick bonsAI: it opens with the picture already attached and the ring on the question box." },
  ],
  "e1-B": [
    { cap: "1. The notice", say: "You took a screenshot. bonsAI's notice says “Open bonsAI to ask about it”." },
    { cap: "2. Tap closes it", say: "A tap only closes the notice. Nothing opens; bonsAI holds the picture." },
    { cap: "3. Next time bonsAI opens", say: "When you next open bonsAI yourself, the picture is already attached." },
  ],
  "e1-C": [
    { cap: "1. The notice", say: "You took a screenshot. bonsAI's notice says “Ask about this screenshot”, but it is only there to read." },
    { cap: "2. Tap does nothing", say: "A tap does nothing. The notice goes by itself. Nothing is held." },
    { cap: "3. You open bonsAI", say: "Open bonsAI within two minutes and today's offer is in the chips' place: Up, then A, attaches it." },
  ],
};
function b9t9TapCard(kind, { why } = {}) {
  return () => {
    const said = h("span", { class: "b9t9-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const panel = b9t9TapPanel(kind, tell);
    const api = panel.b9t9;
    const R = b9t9Timers();
    const steps = B9T9_STEPS[kind];
    const caps = steps.map((st, i) => {
      const b = h("button", { type: "button", class: "b9t9-cap", title: "Jump to this step" }, st.cap);
      b.addEventListener("click", () => { R.stop(); api.jump(i); light(i); tell(st.say); });
      return b;
    });
    const light = (i) => caps.forEach((c, j) => { c.classList.toggle("on", j === i); c.classList.toggle("done", j < i); });
    const capRow = h("div", { class: "b9t9-caps" }, h("span", {}, "The three steps (tap one to jump to it):"), ...caps);
    const show = h("button", { type: "button", class: "b9t9-show" }, "▶ Show me");
    show.addEventListener("click", () => {
      R.stop();
      Deck.activate(panel);
      api.reset(); light(0); tell(steps[0].say);
      let t = 2400;
      if (kind === "e1-A") {
        R.at(t, () => { api.tap(); light(1); tell(steps[1].say); }); t += 2400;
        R.at(t, () => { Deck.press(panel, "Down"); tell("Press 1 of 2: Down, to bonsAI's row."); }); t += B9T9_STEP_MS;
        R.at(t, () => { Deck.press(panel, "A"); light(2); tell("Press 2 of 2: A. " + steps[2].say); }); t += B9T9_STEP_MS;
      } else if (kind === "e1-B") {
        R.at(t, () => { api.tap(); light(1); }); t += 2600;
        R.at(t, () => { api.openYourself(); light(2); }); t += B9T9_STEP_MS;
      } else {
        R.at(t, () => { api.tap(); light(1); }); t += 3000;
        R.at(t, () => { api.openYourself(); light(2); }); t += 2600;
        R.at(t, () => { Deck.press(panel, "Up"); tell("Press 1 of 2: Up, to the offer."); }); t += B9T9_STEP_MS;
        R.at(t, () => { Deck.press(panel, "A"); tell("Press 2 of 2: A. Attached, as the offer works today."); }); t += B9T9_STEP_MS;
      }
      R.at(t, () => light(steps.length));
    });
    const again = h("button", { type: "button" }, "Start again");
    const startLine = "You have just taken a screenshot: bonsAI's notice is in the corner. Tap it, or press Show me.";
    again.addEventListener("click", () => { R.stop(); light(-1); api.reset(); tell(startLine); });
    tell(startLine);
    const out = [];
    if (why) out.push(b9t9Sug(why));
    out.push(capRow, panel, h("div", { class: "b9t9-ctl" }, show, again, said));
    if (kind === "e1-A") {
      out.push(b9t9Note("This is what the “reply is ready” notice already does today: its tap opens the same list."),
        b9t9Note("How long bonsAI holds the picture if the person never picks bonsAI is not decided here."),
        b9t9Watch("Watch: one tap, then Decky's list, then one press on bonsAI, and the picture is already attached."));
    } else if (kind === "e1-B") {
      out.push(b9t9Note("“Open bonsAI yourself” is the board's own button, standing in for the Quick Access button, Decky's tab, then bonsAI."),
        b9t9Watch("Watch: the tap only closes the notice. The picture waits until you open bonsAI your own way."));
    } else {
      out.push(b9t9Note("“Open bonsAI yourself” is the board's own button. The offer in the chips' place is today's, and lasts two minutes after the screenshot."),
        b9t9Watch("Watch: the tap does nothing. Opening bonsAI later shows today's offer, not an attached picture."));
    }
    return out;
  };
}

/* ---------- call e2: the low-memory warning, with or without the room bar ---------- */
/* the room bar: one outlined trough whose whole length is the room beside this game; the AI's need runs past its end
   in red. So the overflow fits inside the bubble, the trough is room / need of the line (tab 8's way). */
function b9t9RoomBar() {
  const N = B9T9_ROOM, pc = (gb) => b9t9Pc(gb, N.need);
  const bar = h("div", { class: "b9t9-room", role: "img",
    "aria-label": `The room beside this game, ${b9t9Gb(N.room)} GB. The AI needs ${b9t9Gb(N.need)} GB and runs ${b9t9Gb(N.over)} GB past its end.` },
    h("span", { class: "b9t9-track", style: `width:${pc(N.room)}` }),
    h("span", { class: "b9t9-fill", style: `right:${pc(N.over)}` }),
    h("span", { class: "b9t9-red", style: `left:${pc(N.room)};width:${pc(N.over)}` }));
  const line = h("span", { class: "b9t9-line" }, h("b", { class: "b9t9-too" }, `Too big by ${b9t9Gb(N.over)} GB:`), ` needs ${b9t9Gb(N.need)}, room for ${b9t9Gb(N.room)}.`);
  return h("div", { class: "b9t9-pic" }, bar, line);
}
/* the Main tab with the warning. kind "e2-A" (today's words, the room bar under them) | "e2-B" (today's warning) */
function b9t9WarnPanel(kind, tell, onHeight) {
  const dockEl = dock2({ chips: B9T9_CHIPS, game: B9T9_GAME, mode: "Strategy" });
  const body = mainTab2({ transcript: [], chatName: B9T9_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t9");
  const sc = body.scroller, T = b9t9Timers();
  const pin = () => { sc.scrollTop = sc.scrollHeight; };
  let warn, foot, any, busy;
  function build() {
    T.stop();
    sc.replaceChildren();
    busy = false;
    const paras = [h("p", {}, B9T9_WARN)];
    if (kind === "e2-A") paras.push(b9t9RoomBar());
    warn = aBubble2(paras, { stopEach: false });
    any = h("button", { class: "b9t9-any", type: "button", "data-stop": "" }, "Ask anyway");
    foot = h("div", { class: "b9t9-foot" }, any);
    warn.insertBefore(foot, warn.querySelector(".k2-bspeak"));
    sc.append(h("div", { class: "k2-turn" }, qBubble2(B9T9_Q, { stop: false }), warn));
    any.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      any.replaceChildren(h("span", { class: "b9t9-spin" }), "Asking…");
      any.classList.add("busy");
      tell("Ask anyway: the button reads “Asking…” at once.");
      T.at(700, () => {
        const ringOn = any.classList.contains("ring");
        foot.remove();
        if (ringOn) Deck.setRing(root, dockEl.field, { scroll: false });
        sc.append(h("div", { class: "k2-turn" }, qBubble2(B9T9_Q, { stop: false }), aBubble2([h("p", { class: "b9t9-think" }, "Thinking…")], { stopEach: false })));
        pin();
        tell("The question went again, with the usual AI. What comes next depends on the game: an answer, minutes of waiting, or a frozen Deck.");
      });
    });
    pin();
    Deck.setRing(root, dockEl.field, { scroll: false });
  }
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (!foot || !foot.isConnected) return;
    if (key === "Up" && stop === dockEl.field) { e.preventDefault(); Deck.setRing(root, any); }
    else if (key === "Down" && stop === any) { e.preventDefault(); Deck.setRing(root, dockEl.field, { scroll: false }); }
    else if (key === "Up" && stop === any) e.preventDefault(); // the warning's words are above: the ring holds
  });
  dockEl.field.addEventListener("click", () => tell("On the Deck, A here opens the keyboard to type a question."));
  dockEl.ask.addEventListener("click", () => tell("Asking again is not part of this card. Press Start again."));
  build();
  /* measure the warning's bubble once it is on screen (true only on the live page, in Steam's font) */
  if (onHeight) {
    const measure = () => { const r = warn.getBoundingClientRect(); if (r.height) onHeight(Math.round(r.height / b9t9Zoom())); return !!r.height; };
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting) && measure()) io.disconnect(); });
      io.observe(root);
    } else setTimeout(measure, 300);
  }
  root.b9t9 = { reset: build, up: () => Deck.press(root, "Up") };
  return root;
}
function b9t9WarnCard(kind, { why } = {}) {
  return () => {
    const said = h("span", { class: "b9t9-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const tall = h("p", { class: "b9t9-note-p" }, "The warning's height is measured when the drawing comes into view.");
    const panel = b9t9WarnPanel(kind, tell, (pts) => tall.replaceChildren("The warning's bubble here: ", h("b", {}, `${pts} points tall`), " (true only on the live page, in Steam's font)."));
    const startLine = "Memory is short, so the question got this warning. The ring is on the question box. Press Show me, or tap the panel and use Up.";
    const show = h("button", { type: "button", class: "b9t9-show" }, "▶ Show me");
    const R = b9t9Timers();
    show.addEventListener("click", () => {
      R.stop();
      Deck.activate(panel);
      panel.b9t9.reset();
      tell(startLine);
      R.at(1400, () => { panel.b9t9.up(); tell("Press 1 of 2: Up. One Up from the question box lands on “Ask anyway”, inside the warning."); });
      R.at(1400 + B9T9_STEP_MS, () => Deck.press(panel, "A"));
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { R.stop(); panel.b9t9.reset(); tell(startLine); });
    tell(startLine);
    const out = [];
    if (why) out.push(b9t9Sug(why));
    out.push(panel, h("div", { class: "b9t9-ctl" }, show, again, said), tall);
    if (kind === "e2-A") {
      out.push(b9t9Note("The words are today's, unchanged, with no word about Auto. Under them, the bar you picked on tab 8: the room beside this game, with the AI breaking out of its end in red, and its one line. Only “Ask anyway” at the foot."),
        b9t9Note("The bar needs only the numbers the warning already has: free memory, what the AI needs, and the 2 GB bonsAI keeps back. The sizes are an example."),
        b9t9Watch("Look at the bottom of the warning: does the bar make “how far over” plain at a glance?"));
    } else {
      out.push(b9t9Note("The plugin's warning today, word for word, with its one button. The memory picture lives only in the Ollama tab's memory bar."),
        b9t9Watch("Look at the warning: the numbers are all there, in words only."));
    }
    return out;
  };
}

/* the story above the cards */
function b9t9Top() {
  return h("div", {},
    h("p", { class: "b9t9-story" }, "Two things changed on 10 December. On the Deck, a tap on one of bonsAI's notices can only open Decky's list of plugins, not bonsAI itself. And Auto's smaller AI is dropped for now, so the low-memory warning can no longer offer it. Two calls: what a tap on the screenshot notice does, and whether the warning keeps the room bar without Auto."),
    h("p", { class: "b9t9-note-p" }, "Suggested: ", h("b", {}, "A"), " for the tap (Decky's list, then bonsAI opens with the picture attached), ", h("b", {}, "A"), " for the warning (today's words with the room bar)."));
}

TABS.push({
  id: "p110-t9", n: 9, name: "Notice tap, room bar", stars: 2, wide: true,
  title: "What a tap on the notice does, and the room bar without Auto",
  controls: b9t9Top,
  today: [
    "The screenshot notice is not built yet. Open bonsAI within two minutes of a screenshot and the picture is offered in the suggestion chips' place.",
    "A tap on bonsAI's “reply is ready” notice opens Quick Access on Decky's list of plugins; the person then picks bonsAI.",
    "When memory is short, the question gets a warning in words, with “Ask anyway” at its foot. No bar.",
  ],
  deciding: [
    "1. What a tap on the screenshot notice does, now that it cannot open bonsAI directly.",
    "2. Whether the low-memory warning gets the room bar you picked on tab 8, now with no Auto words.",
  ],
  howto: "Press Show me under a drawing and watch. The three step buttons above a panel jump straight to each step. The panels are the plugin's real size: tap one, then use the pad at the bottom of the page. Start again puts a drawing back.",
  options: [
    { id: "e1-A", group: "e1", groupTitle: "1. What a tap on the screenshot notice does", label: "A", title: "The tap opens Decky's list; bonsAI opens with the picture attached",
      desc: "Notice, then Decky's list with bonsAI's row, then bonsAI open with the picture already attached and the question box ready. bonsAI holds the picture until it opens.",
      build: b9t9TapCard("e1-A", { why: "It is the most a tap can do on the Deck, the same way the reply-ready notice works, and the picture is waiting when bonsAI opens." }) },
    { id: "e1-B", group: "e1", label: "B", title: "The notice says to open bonsAI; a tap only closes it",
      desc: "“Open bonsAI to ask about it”. A tap closes the notice. The picture is attached the next time bonsAI opens.",
      build: b9t9TapCard("e1-B") },
    { id: "e1-C", group: "e1", label: "C", title: "No tap action: the notice is only to read",
      desc: "A tap does nothing and the picture is not held. Opening bonsAI later shows today's offer for two minutes.",
      build: b9t9TapCard("e1-C") },

    { id: "e2-A", group: "e2", groupTitle: "2. The room bar inside the low-memory warning, without Auto", label: "A", title: "Today's warning plus the room bar",
      desc: "Today's words and “Ask anyway”, with the room bar from tab 8 at the bottom: the room beside this game, the AI running past it in red, one line.",
      build: b9t9WarnCard("e2-A", { why: "You picked this bar on tab 8 and asked for it now; it needs only the warning's own numbers, so it works without Auto." }) },
    { id: "e2-B", group: "e2", label: "B", title: "Today's warning, unchanged, no bar",
      desc: "The warning as the plugin shows it today. The memory picture stays in the Ollama tab's memory bar only.",
      build: b9t9WarnCard("e2-B") },
  ],
});
