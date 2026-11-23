/* ============================================================
   Board 7, tab 1, round 2 (plan 108b, call b6): how the "Free the AI's memory now" button looks and is pressed.
   Drawn 2026-11-23. Round 1's pick was B (A's help line plus a button under the slider), with the note "Show me some
   different styles of buttons. Include some outside-the-box types as well". So every panel here is round 1's A panel
   (b7kPanel("A"), the help line settled), with one style of button added on top; 2A is round 1's B panel itself.
   Every word that exists today comes from round 1's sources (see 71-keepalive.js). New words: the button's own
   words in each style, the strip texts of the new stops (R2_HELP and friends), the Y hint, and "Let go now".
   What bonsAI does with a second controller button today (checked 2026-11-23, src/):
     Y opens the Search tab, from the Main tab only           search-tab/useSearchShortcut.ts
     LT and RT switch chats, on the Main tab                  chats/title/useChatTriggerSwitch.ts
     LB and RB switch tabs                                    plugin-shell/tabBarNav.ts
     X: no longer used; plan 107 removed "X anywhere stops a long job" (downloads/xStopsNothing.test.tsx)
   No control sets onSecondaryButton, onOptionsButton, onMenuButton or an actionDescriptionMap, and no help strip
   names a button. So 2F would be the first extra button on the Ollama tab and the first button hint in a strip.
   Round 1's cards and ids stay exactly as they are; this file only adds options in front of them.
   Every name here starts with b7r or B7R so it cannot clash with another tab's file.
   ============================================================ */

const B7R_GB = 5.9;
const B7R_DECK_GB = 16; // the Deck's memory, for the bar's length
const B7R_HOLD_MS = 1000;
const B7R_LABEL = "Free the AI's memory now";
const B7R_HELP = "Lets go of the AI right away, so a game gets the memory back. The next answer takes longer to start.";
const B7R_MEM_HELP = "How much memory the AI is holding now. Press A to free it. The next answer then takes longer to start.";
const B7R_HOLD_HELP = "Hold A for one second to let go of the AI now. Letting go sooner does nothing.";

/* the parts of round 1's panel that round 2 builds on */
function b7rParts(panel) {
  const q = (sel) => panel.querySelector(sel);
  return { api: panel.b7k, s: panel.b7k.s, body: q(".b7k-body"), row: q(".b7k-row"), head: q(".b7k-head"), shell: q(".b7k-shell"),
    knob: q(".b7k-knob"), track: q(".b7k-track"), strip: q(".b7k-strip:not(.measure)"), measure: q(".b7k-strip.measure") };
}

/* how many points `els` add to `box`: its height with them, less its height without them */
function b7rAdds(box, els) {
  const a = box.offsetHeight;
  const keep = els.map((e) => [e, e.style.display, e.hidden]);
  for (const e of els) { e.hidden = false; }
  const withThem = box.offsetHeight;
  for (const e of els) e.style.display = "none";
  const without = box.offsetHeight;
  for (const [e, d, hid] of keep) { e.style.display = d; e.hidden = hid; }
  return a ? withThem - without : 0;
}

/* a stop with its own longer text, shown in the strip while the ring is on it */
const b7rStop = (tag, cls, k, label, help, ...kids) =>
  h(tag, { class: cls, type: "button", "data-stop": "", "data-k": k, "data-help": help, "data-help-label": label }, ...kids);

/* ---------- the seven styles: each returns { show, extra(ctl), measure(meas) } on top of one panel ---------- */
const B7R_STYLES = {
  /* 2A: round 1's B, as it is */
  full(panel, tell) {
    const p = b7rParts(panel);
    const free = panel.querySelector(".b7k-free");
    return {
      show: [() => tell("The ring is on the slider's knob."), "Down", () => tell("Down from the knob lands on the button."), "A", null, null, null, null, null, "A"],
      stops: 1, adds: () => b7rAdds(p.body, [free]),
    };
  },

  /* 2B: a small "Free now" pill on the slider's own line */
  pill(panel, tell, own) {
    const p = b7rParts(panel);
    const pill = b7rStop("button", "b7r-pill", "r2", B7R_LABEL, B7R_HELP, "Free now");
    p.head.prepend(pill);
    const press = () => {
      if (p.s.saying) return;
      const freed = p.s.loaded;
      p.s.loaded = false; p.s.saying = true;
      pill.textContent = freed ? B7K_FREED : B7K_NONE; pill.dataset.said = freed ? "freed" : "none";
      p.api.fit();
      tell(freed ? "The AI let go of its memory. The pill says so, then goes back to “Free now”." : "Nothing was in memory, so nothing changed.");
      own.later(B7K_SAY_MS, () => { p.s.saying = false; pill.textContent = "Free now"; delete pill.dataset.said; p.api.fit(); });
      own.loaded();
    };
    own.onA = (k) => { if (k === "r2") { press(); return true; } };
    pill.addEventListener("click", (e) => { if (e.isTrusted) press(); });
    own.reset = () => { pill.textContent = "Free now"; delete pill.dataset.said; };
    return {
      show: [() => tell("The ring is on the slider's knob."), "Up", () => tell("Up from the knob lands on the small pill, on the value's own line."), "A", null, null, null, null, null, "A"],
      stops: 1, adds: () => b7rAdds(p.body, [pill]),
      /* the result words are longer than "Free now": the value drops to a second line while they show */
      blip: () => {
        const a = p.body.offsetHeight;
        pill.textContent = B7K_FREED;
        const b = p.body.offsetHeight;
        pill.textContent = "Free now";
        return b - a;
      },
    };
  },

  /* 2C: a thin memory bar under the slider; the bar is the stop, and A empties it */
  bar(panel, tell, own) {
    const p = b7rParts(panel);
    const val = h("b", {});
    const fill = h("span", { class: "b7r-mem-fill" });
    const label = h("span", {});
    const bar = b7rStop("button", "b7r-mem", "r2", "AI in memory", B7R_MEM_HELP, label, h("span", { class: "b7r-mem-rail" }, fill));
    p.row.append(bar);
    let anim = 0;
    const draw = (gb) => {
      if (gb > 0.05) label.replaceChildren("AI in memory: ", h("b", {}, gb.toFixed(1) + " GB"));
      else label.replaceChildren(h("b", {}, "Nothing loaded"));
      fill.style.width = (gb / B7R_DECK_GB) * 100 + "%";
    };
    const paint = () => { if (!anim && !p.s.saying) { delete bar.dataset.said; draw(p.s.loaded ? B7R_GB : 0); } };
    panel.addEventListener("b7kloaded", paint);
    const press = () => {
      if (anim || p.s.saying) return;
      if (!p.s.loaded) {
        p.s.saying = true; bar.dataset.said = "none"; label.replaceChildren(h("b", {}, B7K_NONE));
        tell("Nothing was in memory, so nothing changed.");
        own.later(B7K_SAY_MS, () => { p.s.saying = false; paint(); });
        return;
      }
      p.s.loaded = false;
      const t0 = performance.now(), ms = 700;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / ms);
        draw(B7R_GB * (1 - k));
        if (k < 1) anim = requestAnimationFrame(tick);
        else { anim = 0; paint(); own.loaded(); tell("The bar empties and reads “Nothing loaded”. Press A again to see what it says then."); }
      };
      anim = requestAnimationFrame(tick);
      tell("The AI lets go: the bar empties.");
    };
    own.onA = (k) => { if (k === "r2") { press(); return true; } };
    bar.addEventListener("click", (e) => { if (e.isTrusted) press(); });
    own.reset = () => { if (anim) cancelAnimationFrame(anim); anim = 0; paint(); };
    paint();
    return {
      show: [() => tell("The ring is on the slider's knob."), "Down", () => tell("Down lands on the memory bar."), "A", null, null, null, null, "A"],
      stops: 1, adds: () => b7rAdds(p.body, [bar]),
    };
  },

  /* 2D: a line that is there only while the AI is in memory; when it goes, the ring goes back to the knob */
  line(panel, tell, own) {
    const p = b7rParts(panel);
    const words = () => ["The AI is in memory (5.9 GB) · ", h("span", { class: "go" }, "Free it")];
    const line = b7rStop("button", "b7r-line", "r2", B7R_LABEL, B7R_HELP, ...words());
    p.row.append(line);
    let going = false;
    const paint = () => { if (going) return; line.hidden = !p.s.loaded; delete line.dataset.said; line.replaceChildren(...words()); };
    panel.addEventListener("b7kloaded", paint);
    const press = () => {
      if (going || !p.s.loaded) return;
      going = true;
      line.textContent = B7K_FREED; line.dataset.said = "freed";
      tell("The AI let go of its memory. The line says so for a moment…");
      own.later(1500, () => {
        const wasOn = Deck.current(panel) === line;
        going = false; p.s.loaded = false; paint();
        if (wasOn) Deck.setRing(panel, p.knob);
        p.api.fit();
        own.loaded();
        tell(wasOn ? "…then it goes away, and the ring moves back to the slider's knob." : "…then it goes away.");
      });
    };
    own.onA = (k) => { if (k === "r2") { press(); return true; } };
    line.addEventListener("click", (e) => { if (e.isTrusted) press(); });
    own.reset = () => { going = false; paint(); };
    paint();
    return {
      show: [() => tell("The ring is on the slider's knob."), "Down", () => tell("Down lands on the line, because the AI is in memory."), "A", null, null, null, null, "Down",
        () => tell("With the line gone, Down from the knob goes straight to Open all, as it does today.")],
      stops: 1, adds: () => b7rAdds(p.body, [line]),
    };
  },

  /* 2E: hold A for one second; the button fills left to right; letting go sooner does nothing */
  hold(panel, tell, own) {
    const p = b7rParts(panel);
    const fill = h("span", { class: "b7r-hold-fill" });
    const txt = h("span", { class: "b7r-hold-t" }, "Hold Ⓐ to free the AI's memory");
    const btn = b7rStop("button", "b7r-hold", "r2", "Hold to free", B7R_HOLD_HELP, fill, txt);
    p.row.append(btn);
    let timer = 0, lastEnd = 0;
    const snap = (w, ms) => { fill.style.transition = `width ${ms}ms linear`; void fill.offsetWidth; fill.style.width = w; };
    const start = () => {
      if (timer || p.s.saying) return;
      snap("100%", B7R_HOLD_MS);
      tell("Keep holding: it fills left to right.");
      timer = setTimeout(done, B7R_HOLD_MS);
    };
    const end = () => {
      lastEnd = performance.now();
      if (!timer) return;
      clearTimeout(timer); timer = 0;
      snap("0", 150);
      tell("Let go too soon: nothing happened. Hold A for a full second.");
    };
    function done() {
      timer = 0; lastEnd = performance.now();
      const freed = p.s.loaded;
      p.s.loaded = false; p.s.saying = true;
      snap("0", 0);
      txt.textContent = freed ? B7K_FREED : B7K_NONE; btn.dataset.said = freed ? "freed" : "none";
      tell(freed ? "Held for a second: the AI let go of its memory." : "Held for a second, but nothing was in memory, so nothing changed.");
      own.later(B7K_SAY_MS, () => { p.s.saying = false; txt.textContent = "Hold Ⓐ to free the AI's memory"; delete btn.dataset.said; });
      own.loaded();
    }
    const ringed = () => Deck.active === panel && Deck.current(panel) === btn;
    /* a quick A (a tap, or the pad's click after a hold) does nothing but say how */
    own.onA = (k) => {
      if (k !== "r2") return;
      if (timer || performance.now() - lastEnd < 700) return true;
      tell("A quick press does nothing here. Press and hold A for one second.");
      return true;
    };
    /* holding: on the drawing itself, on the pad's A, or on Enter */
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); start(); });
    for (const ev of ["pointerup", "pointerleave", "pointercancel"]) btn.addEventListener(ev, end);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    const padA = document.querySelector('.b6pad [data-b6pad="A"]');
    if (padA) {
      padA.addEventListener("pointerdown", () => { if (ringed()) start(); });
      for (const ev of ["pointerup", "pointerleave", "pointercancel"]) padA.addEventListener(ev, () => { if (timer || ringed()) end(); });
      padA.addEventListener("contextmenu", (e) => { if (ringed()) e.preventDefault(); });
    }
    document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat && ringed() && !(e.target.closest && e.target.closest("textarea, input, .review"))) start(); });
    document.addEventListener("keyup", (e) => { if ((e.key === "Enter" || e.key === " ") && timer) end(); });
    own.reset = () => { clearTimeout(timer); timer = 0; snap("0", 0); txt.textContent = "Hold Ⓐ to free the AI's memory"; delete btn.dataset.said; };
    return {
      show: [() => tell("The ring is on the slider's knob."), "Down", () => tell("Down lands on the hold button."),
        start, () => end(), null, () => tell("Now a full hold:"), start, null, null, null, () => end()],
      stops: 1, adds: () => b7rAdds(p.body, [btn]),
    };
  },

  /* 2F: no new stop; while the ring is on the slider, the strip names Y, and Y frees the memory */
  ykey(panel, tell, own) {
    const p = b7rParts(panel);
    const hintWords = () => [h("span", { class: "b7r-y", "aria-hidden": "true" }, "Y"), h("span", {}, B7R_LABEL)];
    const hint = h("span", { class: "b7r-yhint", hidden: true }, ...hintWords());
    p.strip.append(hint);
    let saying = false;
    const paint = () => { if (!saying) { hint.replaceChildren(...hintWords()); delete hint.dataset.said; } hint.hidden = Deck.current(panel) !== p.knob && !saying; };
    panel.addEventListener("ringmove", paint);
    const press = () => {
      if (saying) return;
      const freed = p.s.loaded;
      p.s.loaded = false; saying = true;
      hint.replaceChildren(h("span", { class: "b7r-y", "aria-hidden": "true" }, "Y"), h("span", {}, freed ? B7K_FREED : B7K_NONE));
      hint.dataset.said = freed ? "freed" : "none";
      tell(freed ? "Y pressed: the AI let go of its memory, and the hint says so for a moment." : "Y pressed, but nothing was in memory, so nothing changed.");
      own.later(B7K_SAY_MS, () => { saying = false; paint(); });
      own.loaded();
    };
    own.onKey = (key, stop) => {
      if (key !== "Y") return false;
      if (stop === p.knob) press();
      else tell("Y does nothing here: it frees the memory only while the ring is on the slider.");
      return true;
    };
    /* the pad's Y key, shown only while this panel is the one in use */
    const padY = h("button", { type: "button", "data-b6pad": "Y", "aria-label": "Y", hidden: true }, "Y");
    const pad = document.querySelector(".b6pad");
    if (pad) pad.append(padY);
    new MutationObserver(() => { padY.hidden = !panel.classList.contains("is-active"); }).observe(panel, { attributes: true, attributeFilter: ["class"] });
    own.reset = () => { saying = false; paint(); };
    own.measure = () => {
      const m = p.measure, extra = hint.cloneNode(true);
      m.lastChild.textContent = B7K_NEW_HELP;
      m.hidden = false;
      const before = m.offsetHeight;
      extra.hidden = false; m.append(extra);
      const after = m.offsetHeight;
      extra.remove(); m.hidden = true;
      return after - before;
    };
    paint();
    return {
      show: [() => tell("The ring is on the slider's knob. As on the Deck, the strip that names Y is below the screen at first…"), null, null, "Down", "Up",
        () => tell("…one Down and one Up scroll it into view: the strip under Open all names Y."), null, "Y", null, null, null, null, null, "Y", null, null, null, null, null, "Down",
        () => tell("Off the slider, the hint goes away and Y does nothing.")],
      stops: 0, adds: () => 0,
    };
  },

  /* 2G: no new stop; the slider's first stop, "0", frees the memory as the knob arrives there */
  zero(panel, tell, own) {
    const p = b7rParts(panel);
    const note = h("span", { class: "b7r-note" });
    p.head.append(note);
    let last = p.s.idx;
    const say = (text, kind) => { note.textContent = text ? " · " + text : ""; if (kind) note.dataset.said = kind; else delete note.dataset.said; p.api.fit(); };
    const check = () => {
      const now = p.s.idx, was = last;
      last = now;
      if (now !== 0 || was === 0) { if (now !== 0) { own.clear(); say(""); } return; }
      const freed = p.s.loaded;
      p.s.loaded = false;
      say("Let go now");
      tell("The knob reaches 0: “Let go now” shows for a moment…");
      own.later(1200, () => {
        say(freed ? B7K_FREED : B7K_NONE, freed ? "freed" : "none");
        tell(freed ? "…and the AI let go of its memory. The slider stays at 0: the AI is now let go after every answer, until you slide back." : "…but nothing was in memory, so nothing changed.");
        own.loaded();
      });
      own.later(1200 + B7K_SAY_MS, () => say(""));
    };
    own.afterKey = (key, stop) => { if (stop === p.knob && (key === "Left" || key === "Right")) check(); };
    p.track.addEventListener("pointermove", check);
    p.track.addEventListener("pointerup", check);
    own.reset = () => { last = p.s.idx; say(""); };
    return {
      show: [() => tell("The ring is on the slider's knob, at 15m."), "Left", "Left", "Left", "Left", "Left", "Left", "Left", null, null, null, null, null, null,
        "Right", "Right", "Right", "Right", "Right", "Right", "Right", () => tell("Back at 15m: the AI is kept again after each answer. It loads with the next question.")],
      /* measured as it shows: the value is "0" by then */
      stops: 0, adds: () => {
        const chip = p.head.querySelector("b"), keep = [...chip.childNodes];
        const plain = p.head.offsetHeight;
        chip.replaceChildren("0");
        say(B7K_FREED);
        const a = p.head.offsetHeight;
        say("");
        chip.replaceChildren(...keep);
        return a - plain;
      },
    };
  },
};

/* ---------- the card under each round 2 panel ---------- */
function b7rCard(style, { risk, note }) {
  return () => {
    const said = h("span", { class: "b7k-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const panel = b7kPanel(style === "full" ? "B" : "A", tell);
    const api = panel.b7k;

    /* what the style hooks into: its own timers, A on its stop, other keys, and its reset */
    const timers = [];
    const own = {
      later(ms, fn) { timers.push(setTimeout(fn, ms)); },
      clear() { while (timers.length) clearTimeout(timers.pop()); },
      loaded() { panel.dispatchEvent(new CustomEvent("b7kloaded")); },
      onA: null, onKey: null, afterKey: null, reset: null, measure: null,
    };
    const built = B7R_STYLES[style](panel, tell, own);

    /* round 1's panel hears every key first (it is listening already); these listeners come after it */
    panel.addEventListener("deckkey", (e) => {
      const { key, stop } = e.detail;
      if (own.onKey && own.onKey(key, stop)) { e.preventDefault(); return; }
      if (key === "A" && stop && own.onA && own.onA(stop.dataset.k)) { e.preventDefault(); return; }
      if (own.afterKey) own.afterKey(key, stop);
    });
    const baseReset = api.reset;
    api.reset = () => { own.clear(); baseReset(); if (own.reset) own.reset(); api.fit(); };
    /* a control that comes, goes or changes size moves the row: keep the ringed box whole again */
    panel.addEventListener("b7kloaded", () => api.fit());

    const ctl = h("div", { class: "b7k-ctl" });
    const show = h("button", { type: "button", class: "b7k-show" }, "▶ Show me");
    const again = h("button", { type: "button" }, "Start again");
    const loaded = b7kSwitch("The AI is in memory", true, (on) => { api.setLoaded(on); tell(on ? "The AI is in memory again." : "Nothing is in memory now: the next press says so."); });
    panel.addEventListener("b7kloaded", () => b7kSet(loaded, api.s.loaded));
    again.addEventListener("click", () => { api.reset(); tell("Back to the start: the AI is in memory, and the ring is on the slider's knob."); });
    show.addEventListener("click", () => api.run(built.show, () => {}));
    ctl.append(show, again, loaded, said);

    const cost = h("p", { class: "b7k-cost" }, h("b", {}, "What it costs: "), "measuring…");
    b7kWhenSeen(panel, () => {
      api.fit();
      const pts = built.adds();
      const stops = built.stops === 0 ? "no new D-pad stop" : built.stops === 1 ? "one new D-pad stop" : `${built.stops} new D-pad stops`;
      let tail;
      if (style === "ykey") tail = `; the section grows by 0 points, and the strip under Open all grows by ${own.measure()} points while the ring is on the slider.`;
      else if (style === "zero") tail = pts > 0 ? `; 0 points, except that the value's line grows by ${pts} points for a few seconds while it says what happened.` : "; 0 points.";
      else if (style === "line") tail = `, there only while the AI is in memory; it adds ${pts} points then, and 0 when nothing is loaded.`;
      else tail = `; it adds ${pts} points to the section.`;
      const blip = built.blip ? built.blip() : 0;
      if (blip > 0) tail = tail.replace(/\.$/, `, and ${blip} more for a few seconds after a press, while it says what happened.`);
      cost.replaceChildren(h("b", {}, "What it costs: "), stops[0].toUpperCase() + stops.slice(1) + tail);
    });

    const out = [panel, ctl];
    if (note) out.push(h("p", { class: "b7k-meas" }, note));
    out.push(cost);
    if (risk) out.push(h("p", { class: "b7r-risk" }, h("b", {}, "The risk: "), risk));
    return out;
  };
}

/* ---------- round 2 goes in front of round 1, under its own heading ---------- */
(function b7rAddRound2() {
  const tab = TABS.find((t) => t.id === "p108b");
  if (!tab) return;
  const R2 = "Round 2: the button's style. This answers your note on B: “Show me some different styles of buttons. Include some outside-the-box types as well”";
  const R1 = "Round 1: what the row says. You liked B, so the words are settled: A's help line, plus a button";
  for (const o of tab.options) { o.group = "r1"; }
  tab.options[0].groupTitle = R1;
  const r2 = [
    { id: "2A", label: "2A", title: "Round 1's B: a full-width button under the slider",
      desc: "The one you liked, for comparison. Down from the knob reaches it; A frees the memory and the button says so for a moment.",
      build: b7rCard("full", { risk: "It is the biggest of the lot for something most people never need, and a stray A frees the memory: the next answer then starts slower." }) },
    { id: "2B", label: "2B", title: "Small: a “Free now” pill on the value's own line",
      desc: "A small pill at the right of “Keep models loaded: 15m”. Up from the knob reaches it.",
      build: b7rCard("pill", { risk: "A small target with short words: “Free now” alone does not say what it frees, so the strip under Open all has to, and on the Deck that strip is below the screen when the ring first reaches the slider." }) },
    { id: "2C", label: "2C", title: "Outside the box: the memory bar is the button",
      desc: "A thin bar under the slider shows how much memory the AI holds. The bar is the stop: A empties it, and it then reads “Nothing loaded”.",
      build: b7rCard("bar", { risk: "It does not look like a button, so people may not find out that A frees it; the strip under Open all has to say so, and on the Deck that strip is below the screen when the ring first reaches the slider." }) },
    { id: "2D", label: "2D", title: "Only there while something is loaded",
      desc: "A line under the slider, there only while the AI is in memory. After A it says what it did, then goes away, and the ring moves back to the knob.",
      build: b7rCard("line", { note: "This stop comes and goes: it is on the panel only while the AI is in memory. Flip “The AI is in memory” to see it come back.",
        risk: "The panel shifts when the line comes and goes, and when it vanishes under the ring, the ring has to jump back to the knob." }) },
    { id: "2E", label: "2E", title: "Outside the box: hold A for one second",
      desc: "Press and hold A on the button: it fills left to right and frees the memory after one second. Letting go sooner does nothing. On a tablet or phone, press and hold the pad's A, or the button itself.",
      build: b7rCard("hold", { risk: "Nothing else in bonsAI or in Steam's menu asks you to hold a button, so people may tap it and think it is broken." }) },
    { id: "2F", label: "2F", title: "Outside the box: no new stop, the Y button frees it",
      desc: "While the ring is on the slider, the strip under Open all shows “Ⓨ Free the AI's memory now”, and Y does it. Tap the panel first: a Y key then appears on the pad at the bottom of the page.",
      build: b7rCard("ykey", { note: "Not the first extra button in bonsAI: on the Main tab, Y already opens Search, and the triggers switch chats. It would be the first on this tab, and the first time the strip under Open all names a button. In plan 107 you turned down “X anywhere stops a long job”; this one is narrower: Y works only while the ring is on the slider.",
        risk: "Hidden: on the Deck the strip is below the screen when the ring first reaches the slider, so the hint shows only after you move off and back; and Y already means “open Search” on the Main tab." }) },
    { id: "2G", label: "2G", title: "Outside the box: the slider's first stop frees it at once",
      desc: "No button at all. Moving the knob to its leftmost stop, “0”, shows “Let go now” for a moment and frees the memory.",
      build: b7rCard("zero", { note: "What changes: today 0 only means “let go after each answer”. Here, reaching 0 also lets go right away.",
        risk: "Freeing costs you your setting: afterwards the AI is let go after every answer, until you slide back to 15m." }) },
  ];
  r2.forEach((o, i) => { o.group = "r2"; if (i === 0) o.groupTitle = R2; });
  tab.options.unshift(...r2);
  tab.deciding = tab.deciding.map((d) => "Round 1, answered (you liked B). " + d);
  tab.deciding.unshift("Now, round 2: how the “Free the AI's memory now” button looks and is pressed. Seven styles, from a plain button to no button at all. Round 1 is kept below as it was.");
  tab.howto = "Round 2: press Show me under a panel and watch, or tap the panel and use the pad. Start again puts the AI back in memory. On 2E, press and hold the pad's A. On 2F, a Y key appears on the pad once you tap that panel. Round 1: " + tab.howto;
})();
