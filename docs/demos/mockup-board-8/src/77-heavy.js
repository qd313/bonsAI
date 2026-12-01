/* ============================================================
   Board 8, tab 7 (plan 109): "Ask anyway" beside a heavy game.
   On the Deck with God of War (2026-11-20) the press waited 180 seconds and ended with Ollama's time-out sentence.
   Real words, copied from the code at tip 35337a716:
     - the warning: ollama_memory_guard.py low_memory_message(), with the Deck's numbers (3,871 MB free, 5,872 MB
       needed, so "loading it would use more than is free"; limit 2,000 MB);
     - the button: ChatTranscriptHintRows.tsx ("Ask anyway", then "Asking…" with a small turning ring until the
       question has gone again; only the newest answer carries it, so it goes when the new question starts);
     - the wait: thinkingSummaryText.ts THINKING_BLURB_PLACEHOLDER "Thinking…";
     - the failure: ollama_stream_failures.py timed_out_reply(), with OLLAMA_TAB_WHERE_AI_RUNS "Ollama → AI & models".
   The ring starts on the question box and one Up reaches the button (useMainTabAskBarFocus.ts; CHANGELOG).
   The question is an example. Time runs 30 times faster than on the Deck. Every name here starts with b8t7 / B8T7.
   ============================================================ */
const B8T7_Q = "How do I beat the Valkyrie Queen?";
const B8T7_GAME = "God of War";
const B8T7_SPEED = 30;
const B8T7_ASKING_MS = 700; // drawn: how long "Asking…" shows before the question goes again
const B8T7_WARN = {
  today: "Not enough free memory to start the AI. The Deck has about 3,871 MB free and the AI needs about 5,872 MB, so loading it would use more than is free (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.",
  // new words (options A and C)
  A: "Not enough free memory to start the AI. The Deck has about 3,871 MB free and the AI needs about 5,872 MB. With this little memory an answer is unlikely: the AI may try for minutes and then give up. To get an answer, close the game, or ask from a PC. Asking anyway may freeze the Deck.",
};
const B8T7_FAIL = {
  today: "Ollama did not finish within 180 seconds for model 'gemma4:e2b-it-qat'. On Steam Deck this usually means inference is on CPU — configure Ollama to use the GPU, or pull a smaller model in Ollama → AI & models (e.g. qwen2.5:1.5b for Speed mode).",
  // new words (options B and C)
  B: "No answer after one minute. There is not enough free memory for the AI while this game runs. Close the game and ask again, or ask from a PC.",
};
const B8T7_START = "The ring is on the question box. Press Up once to reach Ask anyway, then A (or tap the button).";

const b8t7Clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* One panel: the warning with Ask anyway, then the press, the wait and how it ends. */
function b8t7Panel(v, log) {
  const newWarn = v === "A" || v === "C";
  const short = v === "B" || v === "C";
  const waitS = short ? 60 : 180;
  const say = (...t) => log.replaceChildren(...t);

  const warn = aBubble2([B8T7_WARN[newWarn ? "A" : "today"]], { stopEach: false });
  const btn = h("button", { class: "b8t7-any", "data-stop": "" }, "Ask anyway");
  const foot = h("div", { class: "b8t7-foot" }, btn);
  warn.insertBefore(foot, warn.querySelector(".k2-bspeak"));
  const turn = h("div", { class: "k2-turn" }, qBubble2(B8T7_Q, { stop: false }), warn);
  const dockEl = dock2({ game: B8T7_GAME });
  dockEl.field.setAttribute("data-start", "");
  const body = mainTab2({ transcript: [turn], chatName: "God of War help", dockEl });
  const root = deckFrame({ body, header: false });
  root.classList.add("b8t7");
  const toBottom = () => requestAnimationFrame(() => { body.scroller.scrollTop = body.scroller.scrollHeight; });
  toBottom();

  const timers = [];
  root.b8t7Stop = () => { while (timers.length) clearTimeout(timers.pop()); };

  /* one Up from the question box lands on the button while it shows, as on the Deck */
  root.addEventListener("deckkey", (e) => {
    if (e.detail.key === "Up" && e.detail.stop === dockEl.field && btn.isConnected) { e.preventDefault(); Deck.setRing(root, btn); }
  });

  let pressed = false;
  btn.addEventListener("click", () => {
    if (pressed) return; // a second press does nothing
    pressed = true;
    btn.replaceChildren(h("span", { class: "b8t7-spin" }), "Asking…");
    btn.classList.add("busy");
    say(h("b", {}, "Pressed: "), "the button reads Asking… at once.");
    timers.push(setTimeout(() => {
      const ringWasOn = btn.classList.contains("ring");
      foot.remove();
      const think = h("p", { class: "b8t7-think" }, "Thinking…");
      const ans = aBubble2([think], { stopEach: false });
      body.scroller.append(h("div", { class: "k2-turn" }, qBubble2(B8T7_Q, { stop: false }), ans));
      toBottom();
      if (ringWasOn) Deck.setRing(root, dockEl.field, { scroll: false });
      const start = Date.now(), total = (waitS * 1000) / B8T7_SPEED;
      const tick = () => {
        const gone = Date.now() - start;
        if (gone >= total) {
          think.replaceWith(h("p", { "data-stop": "" }, B8T7_FAIL[short ? "B" : "today"]));
          toBottom();
          say(h("b", {}, `After ${short ? "one minute" : "three minutes"}: `),
            short ? "the answer is a plain sentence saying why, and what to do next. No answer to the question."
              : "the answer is the time-out sentence. No answer to the question. On the Deck it did not freeze.");
          return;
        }
        say(h("b", {}, "Waiting: "), `${b8t7Clock((gone * B8T7_SPEED) / 1000)} of ${b8t7Clock(waitS)}. `,
          "The button went away and the question went again. The AI is trying to load beside the game; the answer shows Thinking… all this time.");
        timers.push(setTimeout(tick, 100));
      };
      tick();
    }, B8T7_ASKING_MS));
  });
  return root;
}

/* A card's drawing: the panel, the line under it, the line about time, and Start again. */
function b8t7Card(v) {
  return () => {
    const holder = h("div", { class: "deck-swap" });
    const log = h("p", { class: "b8t7-log", "aria-live": "polite" });
    let root = null;
    const put = () => {
      if (root) root.b8t7Stop();
      root = b8t7Panel(v, log);
      holder.replaceChildren(root);
      log.replaceChildren(B8T7_START);
    };
    put();
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", put);
    const short = v === "B" || v === "C";
    const newWords = [];
    if (v === "A" || v === "C") newWords.push("the warning's middle sentences");
    if (short) newWords.push("the sentence it ends with");
    return [
      holder, log,
      h("p", { class: "b8t7-speed" }, short
        ? "Time is sped up on this page: the one-minute wait takes 2 seconds here."
        : "Time is sped up on this page: the three-minute wait takes 6 seconds here."),
      h("div", { class: "b8t7-ctl" }, again),
      newWords.length ? h("p", { class: "b8t7-newwords" }, h("b", {}, "New words: "), newWords.join(" and "), ". Drafts; everything else is the plugin's own.") : null,
    ];
  };
}

TABS.push({
  id: "p109-t7", n: 7, name: "Ask anyway, heavy game", stars: 1,
  title: "“Ask anyway” beside a heavy game: is a three-minute wait that ends in a failure acceptable?",
  today: [
    "With a heavy game running there is not enough free memory for the AI. bonsAI answers with a warning instead, and the warning has an Ask anyway button.",
    "On your Deck with God of War (20 November), Ask anyway waited three minutes and ended with “Ollama did not finish within 180 seconds…”. No answer. The Deck did not freeze.",
  ],
  deciding: [
    "Is that wait, ending in a failure, acceptable (Today)?",
    "Or should the warning say up front that an answer is unlikely (A), should the wait end after one minute with a plain sentence (B), or both (C)?",
  ],
  howto: "Tap a panel, then press Up once: the ring moves from the question box to Ask anyway. Press A (Enter), or tap the button. Read the line under the panel while it waits. Time is sped up: three minutes take 6 seconds. Start again resets a panel. No keyboard? Tap a panel and use the pad at the bottom of the page. The question is an example; the memory numbers are the ones your Deck showed.",
  options: [
    { id: "t7-today", label: "Today", today: true, title: "Today: warn, wait three minutes, then a technical failure",
      desc: "What the plugin does now. Ask anyway reads Asking…, then the AI shows Thinking… for three minutes and gives up with a sentence about the processor and model names. No answer, and nothing on screen says why.",
      build: b8t7Card("today") },
    { id: "t7-A", label: "A", title: "The warning says an answer is unlikely",
      desc: "The warning says plainly that an answer is unlikely with this little memory, and how to get one: close the game, or ask from a PC. Ask anyway still waits three minutes. Costs nothing on screen; the warning stays about as long.",
      build: b8t7Card("A") },
    { id: "t7-B", label: "B", title: "The wait ends after one minute, in plain words",
      desc: "Same warning as today. After Ask anyway the AI gives up after one minute, not three, and says why and what to do next. Costs: an answer that would have come between one and three minutes is lost. Whether one ever comes that late beside a heavy game is not known.",
      build: b8t7Card("B") },
    { id: "t7-C", label: "C", title: "A and B together",
      desc: "The warning says an answer is unlikely, and Ask anyway gives up after one minute with a plain sentence. The shortest wait and the clearest words; the same cost as B.",
      build: b8t7Card("C") },
  ],
});
