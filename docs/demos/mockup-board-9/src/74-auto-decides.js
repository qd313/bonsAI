/* ============================================================
   Board 9, tab 4 (plan 110): Auto mode, what you see when it decides. Five calls (b3 to b7).
   Real words and looks, copied from the code at tip cb88ba1ea:
     - the modes, their colours and the grey sentence in the empty question box: src/features/ask/bar/askMode.ts,
       askModeHints.ts; the mode menu: MainTabAskModeMenuPopover.tsx;
     - the low-memory warning: py_modules/backend/ollama/ollama_memory_guard.py low_memory_message(), with the numbers
       6,601 MB free and 5,872 MB needed (so "leave only about 729 MB"; the limit is 2,000 MB);
     - its button: src/features/answer/transcript/ChatTranscriptHintRows.tsx ("Ask anyway", then "Asking…" beside a
       small turning ring); one Up from the question box reaches it (useMainTabAskBarFocus.ts);
     - under an answer: buildReplyActionsElement.tsx ("Was this helpful?", "Helpful", "Not really",
       "Show details ↓" / "Hide details ↑");
     - the Show details chips' short names: py_modules/backend/answer/chip_short_labels.py ("KB search", "Balanced",
       "Spoilers: low", the model as "gemma4:e2b"); "Session · 1": buildDetailsPanelElement.tsx; the model chip's box
       ("Model source policy", "Routed <model>"): transparency_service.py;
     - the small tag at the end of a question: buildTurnHeaderElement.tsx (today only on older questions);
     - "Thinking…": src/features/ask/flow/thinkingSummaryText.ts.
   New words are the brief's (docs/planning/assets/110-mockup-briefs.md, "Tab 4"). The small model's name (qwen3:1.7b)
   and its 1.4 GB are the candidate from the plugin's own model list (src/features/models/pullModelCatalog.ts); the
   real one is picked by a test on the Deck. The game, the question and the answers are examples. The words inside
   the seven sketches of call b7 are placeholders, except "Show the full answer" and "A better answer is ready".
   Every name here starts with b9t4 / B9T4.
   ============================================================ */
const B9T4_GAME = "Deep Rock Galactic: Survivor";
const B9T4_Q = "How do I beat the Dreadnought?";
const B9T4_A = ["Keep moving and circle behind it: the glowing sacs on its back are the weak point.", "Clear the small bugs first so they cannot box you in."];
const B9T4_A_SMALL = ["Stay behind it and shoot the glowing sacs on its back.", "Kill the small bugs first."];
const B9T4_LOOK = {
  speed: { label: "Speed", acc: "#4ade80", fill: "rgba(74, 222, 128, 0.06)", hint: "Ask a quick question about your game." },
  strategy: { label: "Strategy", acc: "#facc15", fill: "rgba(250, 204, 21, 0.05)", hint: "Describe the level, boss, or puzzle you're stuck on." },
  expert: { label: "Expert", acc: "#f87171", fill: "rgba(248, 113, 113, 0.06)", hint: "Ask for the full detail: builds, numbers, every step." },
  auto: { label: "Auto", acc: "#9ce7ff", fill: "rgba(156, 231, 255, 0.06)", hint: "Ask anything. bonsAI picks the mode." },
};
const B9T4_WARN = "Not enough free memory to start the AI. The Deck has about 6,601 MB free and the AI needs about 5,872 MB, so loading it would leave only about 729 MB (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
const B9T4_WARN_SHORT = "Not enough free memory to start the AI beside this game. Auto can answer with a smaller model. Asking anyway may freeze the Deck.";
const B9T4_SMALL_LINE = "Answered with the small model. The game is using most of the memory.";
const B9T4_SMALL = "qwen3:1.7b";
const B9T4_BIG = "gemma4:e2b";
const b9t4Words = (s) => s.split(/\s+/).filter(Boolean).length;

/* ---------- pieces ---------- */
/* the kit's dock, with the mode label swapped for the plugin's chip */
function b9t4Dock(mode, typed) {
  const d = dock2({ game: B9T4_GAME, typed: typed || "" });
  const text = h("span", {});
  const chip = h("button", { class: "b9t4-chip", type: "button", "data-stop": "", "data-row": "strip" }, text);
  const anchor = h("span", { class: "b9t4-anchor" }, chip);
  $(".k2-mode", d).replaceWith(anchor);
  d.chip = chip; d.anchor = anchor;
  d.setMode = (id) => {
    const m = B9T4_LOOK[id];
    text.textContent = m.label;
    d.style.setProperty("--b9t4-acc", m.acc);
    d.style.setProperty("--b9t4-fill", m.fill);
    if (!d.field.classList.contains("typed")) d.field.textContent = m.hint;
  };
  d.setMode(mode);
  return d;
}
/* under an answer: "Was this helpful?", the two buttons, the Show details line */
function b9t4Reply(say) {
  const line = h("button", { class: "b9t4-dline", type: "button", "data-stop": "", "aria-expanded": "false" }, h("i"), h("b", {}, "Show details ↓"), h("i"));
  const thumb = (icon, t) => {
    const b = h("button", { class: "b9t4-btn", type: "button", "data-stop": "", "data-row": "b9t4-thumbs" }, h("span", { html: ICONS[icon] }), t);
    b.addEventListener("click", () => say && say("Helpful and Not really work as today. They are not part of this card."));
    return b;
  };
  const el = h("div", { class: "b9t4-reply" }, h("span", { class: "b9t4-rl" }, "Was this helpful?"), h("div", { class: "b9t4-thumbs" }, thumb("up", "Helpful"), thumb("down", "Not really")), line);
  return { el, line };
}
/* Show details, open: the chips, and the box of the chip the ring is on */
function b9t4Ladder(root, chips) {
  const body = h("div", { class: "b9t4-dbody" });
  const els = chips.map((c) => h("button", { class: "b9t4-dchip" + (c.session ? " session" : ""), type: "button", "data-stop": "", "data-row": "b9t4-chips" }, c.s));
  const open = (i) => {
    els.forEach((el, j) => el.classList.toggle("on", j === i));
    const c = chips[i];
    body.replaceChildren(
      h("div", { class: "t" }, c.title || c.s, c.full ? h("span", { class: "f" }, c.full) : null),
      c.bullets ? h("ul", {}, ...c.bullets.map((b) => h("li", {}, b))) : h("div", { class: "same" }, "This box is as today. It is not drawn here."));
  };
  els.forEach((el, i) => el.addEventListener("click", () => open(i)));
  root.addEventListener("ringmove", (e) => { const i = els.indexOf(e.detail.el); if (i >= 0) open(i); });
  return { el: h("div", { class: "b9t4-ladder" }, h("div", { class: "b9t4-grid" }, ...els), body), open };
}
/* wire a Show details line to its chips */
function b9t4Details(root, reply, chips, first, sc, onToggle) {
  const ladder = b9t4Ladder(root, chips);
  let open = false;
  const set = (v) => {
    if (open === v) return;
    open = v;
    $("b", reply.line).textContent = open ? "Hide details ↑" : "Show details ↓";
    reply.line.setAttribute("aria-expanded", String(open));
    if (open) { reply.el.append(ladder.el); ladder.open(first); requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; }); }
    else ladder.el.remove();
    onToggle(open);
  };
  reply.line.addEventListener("click", () => set(!open));
  root.addEventListener("deckkey", (e) => {
    if (e.detail.key === "B" && open && reply.el.contains(e.detail.stop)) { e.preventDefault(); set(false); Deck.setRing(root, reply.line); }
  });
  return { open: () => set(true) };
}

/* ---------- call b3: an answered question, and what says which mode Auto picked ---------- */
function b9t4AnsweredPanel(v, log) {
  const say = (...t) => log.replaceChildren(...t);
  const dockEl = b9t4Dock(v.auto ? "auto" : "strategy");
  const q = qBubble2(B9T4_Q, { stop: false });
  if (v.tag) q.append(h("span", { class: "b9t4-tag" }, "Auto · Strategy"));
  const reply = b9t4Reply(say);
  reply.line.setAttribute("data-start", "");
  const body = mainTab2({ transcript: [h("div", { class: "k2-turn" }, q, aBubble2(B9T4_A, { stopEach: false }), reply.el)], chatName: B9T4_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t4");
  const chips = [{ s: "KB search" }, { s: "Balanced" }, { s: "Spoilers: low" }, { s: B9T4_BIG }, { s: "Session · 1", session: true }];
  if (v.auto) chips.unshift({ s: "Auto · Strategy", title: "Auto picked Strategy", bullets: ["This reads like a boss question."] });
  b9t4Details(root, reply, chips, 0, body.scroller, (open) => say(...(!open ? [h("b", {}, "Closed. "), "The answer is as it was."]
    : v.auto ? [h("b", {}, "Show details is open. "), "The first chip is new: “Auto · Strategy”. Its box says which mode Auto picked, and why. Down, then Left and Right, walk the other chips."]
    : [h("b", {}, "Show details is open. "), "It names the note search, the reply style, the spoiler guess and the model. Nothing names the mode."])));
  dockEl.chip.addEventListener("click", () => say("The chip's menu is drawn on the tab before this one."));
  Deck.setRing(root, reply.line, { scroll: false });
  return root;
}

/* ---------- calls b4 and b5: memory is short ----------
   v: auto (Auto is on), stage ("warn": the warning is on screen; "typed": the question is typed, nothing asked yet;
   "answered": the small model has answered), buttons ("one" | "side" | "stack"), short (the trimmed warning). */
function b9t4MemPanel(v, log) {
  const say = (...t) => log.replaceChildren(...t);
  const dockEl = b9t4Dock(v.auto ? "auto" : "strategy", v.stage === "typed" ? B9T4_Q : "");
  const body = mainTab2({ transcript: [], chatName: B9T4_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t4");
  const sc = body.scroller, timers = [];
  root.b9t4Stop = () => { while (timers.length) clearTimeout(timers.pop()); };
  const toBottom = () => requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; });
  let foot = null, firstBtn = null, lastBtn = null, busy = false, asked = false, details = null;

  /* the same question, answered by the small model: its words, one line at the bubble's foot, Show details */
  const smallAnswer = (atOnce, then) => {
    const think = h("p", { class: "b9t4-think" }, "Thinking…");
    const ans = aBubble2([think], { stopEach: false });
    const turn = h("div", { class: "k2-turn" }, qBubble2(B9T4_Q, { stop: false }), ans);
    sc.append(turn);
    toBottom();
    const land = () => {
      think.replaceWith(...B9T4_A_SMALL.map((p) => h("p", {}, p)));
      ans.insertBefore(h("div", { class: "b9t4-foot" }, h("span", { class: "b9t4-footline" }, B9T4_SMALL_LINE)), ans.querySelector(".k2-bspeak"));
      const reply = b9t4Reply(say);
      turn.append(reply.el);
      details = b9t4Details(root, reply, [{ s: "KB search" }, { s: "Balanced" }, { s: "Spoilers: low" },
        { s: B9T4_SMALL, title: "Model source policy", full: "Routed " + B9T4_SMALL, bullets: ["Routed " + B9T4_SMALL] }, { s: "Session · 1", session: true }], 3, sc,
        (open) => say(...(open ? [h("b", {}, "Show details is open. "), `The model chip reads ${B9T4_SMALL}, the small model, where it reads ${B9T4_BIG} on other answers.`] : [h("b", {}, "Closed.")])));
      busy = false;
      toBottom();
      if (then) then(reply);
    };
    if (atOnce) land(); else timers.push(setTimeout(land, 1800));
  };

  /* the warning, with its button or buttons at the bubble's foot */
  const warnTurn = () => {
    const warn = aBubble2([v.short ? B9T4_WARN_SHORT : B9T4_WARN], { stopEach: false });
    const mk = (t) => h("button", { class: "b9t4-any", type: "button", "data-stop": "", "data-row": v.buttons === "side" ? "b9t4-foot" : null }, t);
    const any = mk("Ask anyway"), sw = v.buttons === "one" ? null : mk("Switch to Auto");
    foot = h("div", { class: "b9t4-foot" + (v.buttons === "stack" ? " stack" : "") }, sw, any);
    firstBtn = sw || any; lastBtn = any;
    warn.insertBefore(foot, warn.querySelector(".k2-bspeak"));
    sc.append(h("div", { class: "k2-turn" }, qBubble2(B9T4_Q, { stop: false }), warn));
    toBottom();
    const leave = () => {
      const ringOn = !!$(".ring", foot);
      foot.remove(); foot = null;
      if (ringOn) Deck.setRing(root, dockEl.field, { scroll: false });
    };
    any.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      any.replaceChildren(h("span", { class: "b9t4-spin" }), "Asking…");
      any.classList.add("busy");
      say(h("b", {}, "Ask anyway: "), "the button reads Asking… at once.");
      timers.push(setTimeout(() => {
        leave();
        sc.append(h("div", { class: "k2-turn" }, qBubble2(B9T4_Q, { stop: false }), aBubble2([h("p", { class: "b9t4-think" }, "Thinking…")], { stopEach: false })));
        toBottom();
        say(h("b", {}, "The question went again, with the usual model. "), "What comes next depends on the game: an answer, minutes of waiting, or a frozen Deck. That story is on board 8.");
      }, 700));
    });
    if (sw) sw.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      leave();
      dockEl.setMode("auto");
      say(h("b", {}, "Switch to Auto: "), "the chip in the question box now reads Auto, and the same question goes again by itself.");
      smallAnswer(false, () => say(h("b", {}, "Answered by the small model. "), "No warning. One line at the foot of the answer says why it is the small model. Auto stays on for the next question."));
    });
  };

  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (!foot || !foot.isConnected) return;
    if (key === "Up" && stop === dockEl.field) { e.preventDefault(); Deck.setRing(root, firstBtn); }
    else if (key === "Down" && stop === lastBtn) { e.preventDefault(); Deck.setRing(root, dockEl.field, { scroll: false }); }
    else if (key === "Down" && v.buttons === "side" && stop === firstBtn) { e.preventDefault(); Deck.setRing(root, dockEl.field, { scroll: false }); }
    else if (key === "Up" && (stop === firstBtn || (v.buttons === "side" && stop === lastBtn))) e.preventDefault(); // the warning's words are above: the ring holds
  });
  dockEl.chip.addEventListener("click", () => say("The chip's menu is drawn on the tab before this one."));
  dockEl.ask.addEventListener("click", () => {
    if (v.stage !== "typed" || asked) { say("Asking again is not part of this card. Press Start again, or Show me."); return; }
    asked = true; busy = true;
    dockEl.field.classList.remove("typed");
    dockEl.setMode("auto");
    Deck.setRing(root, dockEl.field, { scroll: false });
    say(h("b", {}, "Asked, with Auto on and memory short. "), "No warning: Auto sends the question to the small model.");
    smallAnswer(false, () => say(h("b", {}, "Answered by the small model. "), "One line at the foot of the answer says so. Show details names the model."));
  });

  if (v.stage === "warn") { warnTurn(); Deck.setRing(root, dockEl.field, { scroll: false }); }
  else if (v.stage === "typed") Deck.setRing(root, dockEl.ask, { scroll: false });
  else smallAnswer(true, (reply) => Deck.setRing(root, reply.line, { scroll: false }));
  root.b9t4Open = () => details && details.open();
  return root;
}

/* ---------- call b6: the small model is not on the Deck yet ---------- */
function b9t4EarlierTurn() { return h("div", { class: "k2-turn" }, qBubble2(B9T4_Q, { stop: false }), aBubble2(B9T4_A, { stopEach: false })); }

/* b6-A: a box, at the moment Auto is picked */
function b9t4BoxPanel(log) {
  const say = (...t) => log.replaceChildren(...t);
  const dockEl = b9t4Dock("auto");
  const body = mainTab2({ transcript: [b9t4EarlierTurn()], chatName: B9T4_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t4");
  const mk = (t, cls) => h("button", { class: "b9t4-pb" + (cls ? " " + cls : ""), type: "button", "data-stop": "", "data-row": "b9t4-pop" }, t);
  const dl = mk("Download"), no = mk("Not now", "safe");
  const scrim = h("div", { class: "b9t4-scrim" }, h("div", { class: "b9t4-pbox", role: "dialog", "aria-label": "Auto needs a small model" },
    h("div", { class: "b9t4-ptitle" }, "Auto needs a small model (1.4 GB)."),
    h("div", { class: "b9t4-pwords" }, "Download it now?"),
    h("div", { class: "b9t4-prow" }, dl, no)));
  $(".qam", root).append(scrim);
  let open = true;
  const close = () => { open = false; scrim.remove(); Deck.setRing(root, dockEl.chip, { scroll: false }); };
  dl.addEventListener("click", () => { close(); say(h("b", {}, "Download: "), "the box closes and the small model starts to download (1.4 GB). Auto is on. Until the model is there, the low-memory warning shows as today."); });
  no.addEventListener("click", () => { close(); say(h("b", {}, "Not now: "), "the box closes and nothing downloads. Auto stays on: it still picks the mode, and the low-memory warning shows as today until the model is there."); });
  root.addEventListener("deckkey", (e) => {
    if (!open) return;
    e.preventDefault();
    const { key, stop } = e.detail;
    if (key === "B") no.click();
    else if (key === "A") (stop === dl ? dl : no).click();
    else if (key === "Left") Deck.setRing(root, dl, { scroll: false });
    else if (key === "Right") Deck.setRing(root, no, { scroll: false });
  });
  dockEl.chip.addEventListener("click", () => say("The chip's menu is drawn on the tab before this one."));
  Deck.setRing(root, no, { scroll: false });
  return root;
}

/* b6-B and b6-today: the mode menu, open; with b6-B a line under its own lines says the small model is missing */
function b9t4MenuPanel(v, log) {
  const say = (...t) => log.replaceChildren(...t);
  const dockEl = b9t4Dock(v.miss ? "auto" : "speed");
  const body = mainTab2({ transcript: [b9t4EarlierTurn()], chatName: B9T4_GAME, chatNo: 1, chatCount: 8, dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b9t4");
  const ids = v.miss ? ["auto", "speed", "strategy", "expert"] : ["speed", "strategy", "expert"];
  let menu = null, got = false;
  const closeMenu = () => { if (menu) menu.remove(); menu = null; Deck.setRing(root, dockEl.chip, { scroll: false }); };
  const openMenu = () => {
    const rows = ids.map((id, i) => {
      const b = h("button", { class: "b9t4-mi" + (i === 0 ? " sel" : ""), type: "button", role: "menuitem", "data-stop": "" }, B9T4_LOOK[id].label.toLowerCase());
      b.addEventListener("click", () => say("Picking a mode is drawn on the tab before this one."));
      return b;
    });
    let miss = null;
    if (v.miss && !got) {
      const dl = h("button", { class: "b9t4-any", type: "button", "data-stop": "" }, "Download");
      miss = h("div", { class: "b9t4-mmiss" }, "Small model missing (1.4 GB)", dl);
      dl.addEventListener("click", () => {
        if (got) return;
        got = true;
        dl.replaceChildren(h("span", { class: "b9t4-spin" }), "Downloading…");
        dl.classList.add("busy");
        say(h("b", {}, "Download: "), "the small model starts to download. When it is on the Deck, this line goes away. “Downloading…” is a placeholder.");
      });
    }
    menu = h("div", { class: "b9t4-menu", role: "menu", "aria-label": "Mode" }, ...rows, miss);
    dockEl.anchor.append(menu);
    Deck.setRing(root, rows[0], { scroll: false });
  };
  dockEl.chip.addEventListener("click", () => { if (menu) { closeMenu(); say(h("b", {}, "Menu closed.")); } else { openMenu(); say(h("b", {}, "Menu open.")); } });
  root.addEventListener("deckkey", (e) => {
    if (!menu) return;
    const items = $$("[data-stop]", menu), i = items.indexOf(e.detail.stop), k = e.detail.key;
    if (i < 0) { menu.remove(); menu = null; return; }
    e.preventDefault();
    if (k === "A") items[i].click();
    else if (k === "B" || (k === "Up" && i === 0)) { closeMenu(); say(h("b", {}, "Menu closed.")); }
    else if (k === "Up") Deck.setRing(root, items[i - 1], { scroll: false });
    else if (k === "Down" && i < items.length - 1) Deck.setRing(root, items[i + 1], { scroll: false });
  });
  openMenu();
  return root;
}

/* ---------- a card: the suggested mark, the panel, the line under it, the buttons, what to look for ---------- */
function b9t4Card(make, { start, steps, lookFor, sug = null, replay = false, after = [] }) {
  return () => {
    const holder = h("div", { class: "deck-swap" });
    const log = h("p", { class: "b9t4-log", "aria-live": "polite" });
    let root = null, run = 0;
    const put = (playing) => {
      run += 1;
      if (root && root.b9t4Stop) root.b9t4Stop();
      root = make(log, playing && replay);
      holder.replaceChildren(root);
      log.replaceChildren(playing ? "Playing the presses…" : start);
    };
    put(false);
    const show = h("button", { type: "button", class: "go" }, "Show me");
    show.addEventListener("click", async () => {
      put(true);
      const my = run;
      Deck.activate(root);
      for (const step of steps) {
        await sleep(1100);
        if (my !== run) return;
        step(root);
      }
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => put(false));
    return [
      sug ? h("p", { class: "b9t4-sug" }, h("b", {}, "suggested"), sug) : null,
      holder, log,
      h("div", { class: "b9t4-ctl" }, show, again),
      ...after.map((a) => a()),
      h("p", { class: "b9t4-note" }, h("b", {}, "Look for: "), lookFor),
    ];
  };
}
const b9t4Press = (k) => (root) => Deck.press(root, k);
const b9t4Wait = () => {};
const b9t4Count = (text) => () => h("p", { class: "b9t4-count" }, text);
const b9t4Small = (text) => () => h("p", { class: "b9t4-note small" }, text);
const B9T4_FULL_N = b9t4Words(B9T4_WARN), B9T4_SHORT_N = b9t4Words(B9T4_WARN_SHORT);
const B9T4_WARN_START = "Memory is short, so the question got this warning. The ring is on the question box. Press Up once, then A, or tap a button in the panel.";
const B9T4_SIZE_NOTE = "1.4 GB is the download size of the small model we expect to use. The real one is chosen by a test on the Deck.";

/* ---------- call b7: seven ideas for later ---------- */
const b9t4Mini = (...kids) => h("div", { class: "deck-swap" }, h("div", { class: "qam b9t4-mini" }, ...kids));
const b9t4Bubble = (lines, footEl) => {
  const b = aBubble2(lines, { stopEach: false });
  if (footEl) b.insertBefore(h("div", { class: "b9t4-foot" }, footEl), b.querySelector(".k2-bspeak"));
  return b;
};
const b9t4FootLine = (t) => h("span", { class: "b9t4-footline" }, t);
const b9t4StillChip = (id, text) => { const m = B9T4_LOOK[id]; return h("span", { class: "b9t4-chip wide", style: `--b9t4-acc:${m.acc};--b9t4-fill:${m.fill}` }, h("span", {}, text || m.label)); };
const B9T4_BATT = '<svg viewBox="0 0 22 14" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="1" y="2" width="17" height="10" rx="2"/><path d="M20 5.5v3"/><rect x="3.4" y="4.4" width="6" height="5.2" fill="currentColor" stroke="none"/></svg>';
const B9T4_PLUG = '<svg viewBox="0 0 22 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 1v3M14 1v3M6 4h10v2.5a5 5 0 0 1-10 0zM11 11.5V13"/></svg>';
const B9T4_IDEAS = [
  { title: "“Not really” answers again, one step up",
    desc: "After “Not really”, Auto asks again with the next mode up, and says so.",
    needs: "bonsAI to read those presses, which nothing does today.",
    pic: () => b9t4Mini(
      h("div", { class: "b9t4-reply" }, h("div", { class: "b9t4-thumbs" },
        h("span", { class: "b9t4-btn dim" }, h("span", { html: ICONS.up }), "Helpful"), h("span", { class: "b9t4-btn dim" }, h("span", { html: ICONS.down }), "Not really"))),
      b9t4Bubble([h("p", { class: "b9t4-think" }, "Asking again in Strategy…")])) },
  { title: "Use the PC's AI when the Deck is short of memory",
    desc: "With a PC set up, a question the Deck cannot fit goes to the PC instead of a warning.",
    needs: "a quiet check that the PC still answers.",
    pic: () => b9t4Mini(b9t4Bubble([B9T4_A[0]], b9t4FootLine("Answered by the AI on your PC."))) },
  { title: "Shorter answers while a game runs",
    desc: "A short answer first, with “Show the full answer” one press away.",
    needs: "nothing named yet.",
    pic: () => b9t4Mini(b9t4Bubble([B9T4_A_SMALL[0]], h("span", { class: "b9t4-any" }, "Show the full answer"))) },
  { title: "Hold the question until the game closes",
    desc: "The question waits. When the game closes, bonsAI answers and shows a notice.",
    needs: "a way to keep a question waiting.",
    pic: () => b9t4Mini(b9t4Bubble([h("p", { class: "b9t4-think" }, "Waiting for the game to close…")]), h("div", { class: "b9t4-toast" }, "bonsAI: your answer is ready")) },
  { title: "A quick answer now, a better one later",
    desc: "The small model answers at once. When memory frees up, a notice offers the better answer.",
    needs: "the same waiting list as idea 4.",
    pic: () => b9t4Mini(b9t4Bubble([B9T4_A_SMALL[0]], b9t4FootLine(B9T4_SMALL_LINE)), h("div", { class: "b9t4-toast" }, "A better answer is ready")) },
  { title: "Learn per game",
    desc: "If your questions for a game keep needing Strategy, Auto starts there for that game.",
    needs: "nothing named yet.",
    pic: () => b9t4Mini(h("div", { class: "b9t4-strip" },
      h("span", { class: "k2-game" }, h("span", { html: ICONS2.game }), B9T4_GAME), b9t4StillChip("strategy", "Auto · Strategy"))) },
  { title: "Small model on battery, the big one when plugged in",
    desc: "Auto saves the battery by itself, and uses the usual model on the charger.",
    needs: "a read of the battery, which nothing does today.",
    pic: () => b9t4Mini(h("div", { class: "b9t4-pair" },
      h("span", { html: B9T4_BATT }), h("span", {}, "On battery: the small model"),
      h("span", { html: B9T4_PLUG }), h("span", {}, "Plugged in: the usual model"))) },
];
/* Build now / Later / Never: one of three, saved as a pick (p110-t4-b7-N-now, -later, -never). Later shows as the
   starting point until one is pressed. */
function b9t4Tri(n) {
  const keys = ["now", "later", "never"].map((k) => `p110-t4-b7-${n}-${k}`);
  const liked = (k) => (Store.picks[k] || {}).verdict === "like";
  const btns = ["Build now", "Later", "Never"].map((t) => h("button", { type: "button", "aria-pressed": "false" }, t));
  const paint = () => {
    let on = keys.findIndex(liked);
    const none = on < 0;
    if (none) on = 1;
    btns.forEach((b, i) => { b.setAttribute("aria-pressed", String(i === on)); b.classList.toggle("start", none && i === on); });
  };
  btns.forEach((b, i) => b.addEventListener("click", async () => {
    for (let j = 0; j < keys.length; j += 1) {
      const had = Store.picks[keys[j]];
      if (j !== i && had) await Store.setPick(keys[j], had.verdict); // pressing the same verdict again clears it
    }
    if (!liked(keys[i])) await Store.setPick(keys[i], "like");
  }));
  Store.onChange(paint);
  paint();
  return h("div", { class: "b9t4-tri", role: "group", "aria-label": "Your pick for this idea" }, ...btns);
}
const b9t4IdeaOptions = () => B9T4_IDEAS.map((idea, i) => ({
  id: `b7-${i + 1}`, label: String(i + 1), group: "b9t4-b7",
  groupTitle: i === 0 ? "Call b7: seven ideas for later. Sketches only; each starts on Later. Version one is calls b1 to b6" : null,
  title: idea.title, desc: idea.desc,
  build: () => [idea.pic(), h("p", { class: "b9t4-note" }, h("b", {}, "Needs first: "), idea.needs), b9t4Tri(i + 1)],
}));

TABS.push({
  id: "p110-t4", n: 4, name: "Auto: when it decides", stars: 3,
  title: "Auto mode: what you see when it decides",
  today: [
    "An answer does not say which mode it was asked in. Show details names the model, not the mode.",
    "Beside a heavy game there is not enough free memory for the AI. bonsAI answers with a long warning and one button, “Ask anyway”.",
    "The Deck has one answering model. A smaller one has to be downloaded by hand on the Ollama tab.",
  ],
  deciding: [
    "b3: how an answer says which mode Auto picked.",
    "b4: memory is short and Auto is on: warn as today, or answer with a small model.",
    "b5: memory is short and Auto is off: does the warning offer Auto, and how.",
    "b6: the small model is not on the Deck yet: ask in a box, or one line in the menu.",
    "b7: seven ideas for later. For each: Build now, Later or Never.",
  ],
  howto: "The panels under b3 to b6 are the plugin at true size and can be pressed: tap a button in a panel, or press <b>Show me</b> under it and watch the presses play. With the pad at the bottom of the page, ▲ and ▼ move the ring and A presses. <b>Start again</b> resets a panel; the line under it says what the last press did. Waiting is shortened to about two seconds. The cards under b7 are small sketches with three buttons of their own.",
  options: [
    { id: "b3-today", label: "Today", today: true, group: "b3", groupTitle: "Call b3: how an answer says what Auto picked",
      title: "Today: nothing names the mode",
      desc: "What the plugin does now. You picked the mode yourself, so the answer does not repeat it. Show details names the model only.",
      build: b9t4Card((log) => b9t4AnsweredPanel({ auto: false, tag: false }, log), {
        start: "One answered question. The ring is on Show details: press A, or tap the line.",
        steps: [b9t4Press("A"), b9t4Press("Down"), b9t4Press("Right"), b9t4Press("Right")],
        lookFor: "the chips under Show details. None of them is the mode.",
      }) },
    { id: "b3-A", label: "A", group: "b3",
      title: "Only in Show details: a chip, “Auto · Strategy”",
      desc: "The answer looks as today. Show details gains one chip that opens to “Auto picked Strategy: this reads like a boss question.”",
      build: b9t4Card((log) => b9t4AnsweredPanel({ auto: true, tag: false }, log), {
        start: "Auto is on and one question is answered. The ring is on Show details: press A, or tap the line.",
        steps: [b9t4Press("A"), b9t4Press("Down"), b9t4Press("Right"), b9t4Press("Left")],
        lookFor: "you learn the pick only if you open Show details. The chip is drawn first in the row; its place is not decided.",
      }) },
    { id: "b3-B", label: "B", group: "b3",
      title: "The same chip, and a small mark by the question",
      desc: "As A, and the question itself carries a small mark, “Auto · Strategy”, so the pick shows without opening anything.",
      build: b9t4Card((log) => b9t4AnsweredPanel({ auto: true, tag: true }, log), {
        sug: "You see what Auto picked at a glance, and the reason is one press away.",
        start: "Auto is on and one question is answered. Look at the end of the question; then press A on Show details.",
        steps: [b9t4Press("A"), b9t4Press("Down"), b9t4Press("Right"), b9t4Press("Left")],
        lookFor: "the small grey mark at the end of the question. It is the tag older questions already carry for their game or day, so it is nothing new on this screen. A long question has less room.",
      }) },

    { id: "b4-today", label: "Today", today: true, group: "b4", groupTitle: "Call b4: memory is short, and Auto is on",
      title: "Auto is on. Today: the warning, with “Ask anyway”",
      desc: "What the plugin does now, with 6,601 MB free and 5,872 MB needed. You get the warning in place of an answer.",
      build: b9t4Card((log) => b9t4MemPanel({ auto: false, stage: "warn", buttons: "one" }, log), {
        start: B9T4_WARN_START,
        steps: [b9t4Press("Up"), b9t4Press("A")],
        after: [b9t4Count(`The warning: ${B9T4_FULL_N} words`)],
        lookFor: "no answer. To get one you close the game, or press Ask anyway and risk a freeze.",
      }) },
    { id: "b4-A", label: "A", group: "b4",
      title: "No warning: the small model answers, and says so",
      desc: "With Auto on, the question goes to a small model that fits beside the game. One line at the foot of the answer says so, and Show details names the model.",
      build: b9t4Card((log, replay) => b9t4MemPanel({ auto: true, stage: replay ? "typed" : "answered" }, log), {
        replay: true,
        sug: "You get an answer where today you get a warning, and it tells you why it is a plainer one.",
        start: "This is the answer, from the small model. Read the line at its foot, then press A on Show details. Show me asks the question again from the start.",
        steps: [b9t4Press("A"), b9t4Wait, b9t4Wait, (root) => root.b9t4Open()],
        after: [b9t4Small(`The model's name (${B9T4_SMALL}) is the one we expect to use. The real one is chosen by a test on the Deck. A small model's answers are shorter and plainer.`)],
        lookFor: "the one line at the foot of the answer. A line of words there is new: today the foot only ever holds a button.",
      }) },

    { id: "b5-today", label: "Today", today: true, group: "b5", groupTitle: "Call b5: memory is short, and Auto is off. Does the warning offer Auto?",
      title: "Auto is off. Today: one button, “Ask anyway”",
      desc: "What the plugin does now. The warning lists three ways to make room. None of them is one press.",
      build: b9t4Card((log) => b9t4MemPanel({ auto: false, stage: "warn", buttons: "one" }, log), {
        start: B9T4_WARN_START,
        steps: [b9t4Press("Up"), b9t4Press("A")],
        after: [b9t4Count(`The warning: ${B9T4_FULL_N} words`)],
        lookFor: "one Up from the question box reaches the button.",
      }) },
    { id: "b5-A", label: "A", group: "b5",
      title: "Two buttons side by side: “Switch to Auto”, then “Ask anyway”",
      desc: "The same warning. “Switch to Auto” comes first and the ring lands on it. Pressing it turns the chip to Auto, and the same question is answered by the small model.",
      build: b9t4Card((log) => b9t4MemPanel({ auto: false, stage: "warn", buttons: "side" }, log), {
        start: B9T4_WARN_START,
        steps: [b9t4Press("Up"), b9t4Press("Right"), b9t4Press("Left"), b9t4Press("A")],
        after: [b9t4Count(`The warning: ${B9T4_FULL_N} words`)],
        lookFor: "the two buttons only just fit on one line of the answer. Larger text would push the second one under the first.",
      }) },
    { id: "b5-B", label: "B", group: "b5",
      title: "The two buttons stacked, “Switch to Auto” on top",
      desc: "As A, one button over the other. The warning is one button taller.",
      build: b9t4Card((log) => b9t4MemPanel({ auto: false, stage: "warn", buttons: "stack" }, log), {
        start: B9T4_WARN_START,
        steps: [b9t4Press("Up"), b9t4Press("Down"), b9t4Press("Up"), b9t4Press("A")],
        after: [b9t4Count(`The warning: ${B9T4_FULL_N} words`)],
        lookFor: "Up from the question box lands on “Switch to Auto”, the upper button; Down from it reaches “Ask anyway”.",
      }) },
    { id: "b5-C", label: "C", group: "b5",
      title: "B, with the warning trimmed to three short sentences",
      desc: "The buttons as in B. The warning drops the numbers and the list of ways to make room, because Auto is now the way.",
      build: b9t4Card((log) => b9t4MemPanel({ auto: false, stage: "warn", buttons: "stack", short: true }, log), {
        sug: "The safe way out comes first, and the warning is short enough to read at a glance.",
        start: B9T4_WARN_START,
        steps: [b9t4Press("Up"), b9t4Press("A")],
        after: [b9t4Count(`The warning: ${B9T4_SHORT_N} words, down from ${B9T4_FULL_N}`)],
        lookFor: "what is gone: how much memory is free, and the other ways to make room (close the game, a smaller model on the Ollama tab, a PC).",
      }) },

    { id: "b6-today", label: "Today", today: true, group: "b6", groupTitle: "Call b6: the small model is not on the Deck yet",
      title: "Today: no Auto, and nothing asks",
      desc: "What the plugin does now. The menu has three lines and the Deck has one answering model. A smaller one is downloaded by hand on the Ollama tab.",
      build: b9t4Card((log) => b9t4MenuPanel({ miss: false }, log), {
        start: "The mode menu, open, as today.",
        steps: [b9t4Press("Down"), b9t4Press("Down"), b9t4Press("B")],
        lookFor: "nothing here mentions a model.",
      }) },
    { id: "b6-A", label: "A", group: "b6",
      title: "A box asks when you turn Auto on",
      desc: "Picking Auto, or pressing “Switch to Auto”, opens a box with “Download” and “Not now”. “Not now” keeps Auto on: it still picks the mode, and the low-memory warning shows as today until the model is there.",
      build: b9t4Card((log) => b9t4BoxPanel(log), {
        sug: "It asks before a 1.4 GB download, at the moment you turn Auto on, and never again in the middle of a game.",
        start: "You just picked Auto. The box is open and the ring is on Not now, the safe button, as in today's download boxes. Press Left for Download, or A.",
        steps: [b9t4Press("Left"), b9t4Press("Right"), b9t4Press("A")],
        after: [b9t4Small(B9T4_SIZE_NOTE + " On the Deck this box sits in the middle of the screen, as the download boxes do today.")],
        lookFor: "one more box to answer before Auto works in full.",
      }) },
    { id: "b6-B", label: "B", group: "b6",
      title: "No box: one line in the menu, with “Download”",
      desc: "Auto starts at once. Until the small model is on the Deck, the mode menu carries one more line, “Small model missing (1.4 GB)”, with a “Download” button.",
      build: b9t4Card((log) => b9t4MenuPanel({ miss: true }, log), {
        start: "Auto is on and its menu is open. The new line is under the four modes. Press Down four times to reach Download, then A.",
        steps: [b9t4Press("Down"), b9t4Press("Down"), b9t4Press("Down"), b9t4Press("Down"), b9t4Press("A")],
        after: [b9t4Small(B9T4_SIZE_NOTE)],
        lookFor: "you only see the line if you open the menu again. Until then, Auto beside a heavy game still gives the warning. A button inside this menu is new.",
      }) },

    ...b9t4IdeaOptions(),
  ],
});
