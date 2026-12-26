/* ============================================================
   Board 7, tab 1, round 3 (plan 108b follow-up): what the memory bar says when you press it.
   Drawn 2026-11-24, from the maintainer's note on tab 2's Ollama card (word for word): "Change the text to react to
   the button press and say something like "freeing memory". ALso I want the user to be told what just happened,
   what was freed, what it's going to cost them if they decide to ask a question of bonsAI. Keep it brief".
   The starting point is the bar as built (round 2's pick, 2C):
     its words                               src/features/ai-connection/useOllamaMemoryBar.ts:43-50
     how a press goes: the fill empties at
       once (700 ms) while the words still
       say "AI in memory: 5.9 GB"; about 2 s
       later "Freed about 5.9 GB" for 2.5 s;
       then "Nothing loaded"                 useOllamaMemoryBar.ts:110-150, OllamaMemoryBar.tsx:44, 79-92
     its colours and sizes                   OllamaMemoryBar.tsx:50-76 (drawn with round 2's .b7r-mem look)
     the strip's text for the bar            ollamaTabFolds.ts (OLLAMA_ROW_HELP.memoryBar), as tab 2 copies it
   New words: "Freeing memory…" and the result lines below. The cost, "about 8 seconds", is the Deck's own reading of
   23 November: with no game, first words about 9 s after a question when the AI had to load, about 1 s when it was
   already loaded (plan 108b § 10, evidence plan108b-P108B-S0-COLD-WARM.json). Nothing here promises more.
   Unchanged in all three, so not drawn again: "Nothing was loaded" for a press with nothing loaded, and the line
   while an answer is being written ("The AI is answering. It will be let go when it finishes.").
   Every name here starts with b7w or B7W so it cannot clash with another tab's file.
   ============================================================ */

const B7W = {
  gb: "5.9 GB",
  fill: 5.9 / 16,     // the bar's share of 16 GB, as built (useOllamaMemoryBar.ts, MEMORY_BAR_FULL_GB)
  freeMs: 2300,       // the Deck's 2 s look that the AI is idle, then the let-go (tab 2, B7B.freeReplyMs)
  noneMs: 300,        // nothing loaded: one quick look
  sayMs: 4000,        // the result stays 4 s (2.5 s today): it says more, so it needs a little longer to read
  noneSayMs: 2500,    // "Nothing was loaded" keeps today's 2.5 s
};
const B7W_BAR_HELP = "How much memory the AI is holding now. Press A to free it. The next answer then takes longer to start.";

/* the three wordings. Each gives the bar's lines for "freeing" and "freed"; `game` is the running game's name or "" */
const B7W_WORDINGS = {
  A: {
    freeing: () => [[h("b", { class: "b7w-go" }, "Freeing memory…")]],
    freed: () => [[h("b", { class: "b7w-ok" }, "Freed " + B7W.gb), " · next answer about 8 s slower"]],
  },
  B: {
    freeing: () => [[h("b", { class: "b7w-go" }, "Freeing memory…")]],
    freed: () => [[h("b", { class: "b7w-ok" }, "Freed " + B7W.gb + " of memory")], ["Your next answer starts about 8 s later."]],
  },
  /* the game's name only in the result: at the press it would take a second line for 2 seconds */
  C: {
    freeing: () => [[h("b", { class: "b7w-go" }, "Freeing memory…")]],
    freed: (game) => game
      ? [[h("b", { class: "b7w-ok" }, `Freed ${B7W.gb} for ${game}`)], ["Your next answer starts about 8 s later."]]
      : B7W_WORDINGS.A.freed(),
  },
};

/* the bar, on round 1's A panel, with one wording */
function b7wBar(panel, wording, tell) {
  const p = b7rParts(panel);
  const words = h("span", { class: "b7w-words" });
  const fill = h("span", { class: "b7r-mem-fill" });
  const bar = b7rStop("button", "b7r-mem", "mem", "AI in memory", B7W_BAR_HELP, words, h("span", { class: "b7r-mem-rail", "aria-hidden": "true" }, fill));
  p.row.append(bar);
  const W = B7W_WORDINGS[wording];
  const st = { loaded: true, game: "", busy: false, view: "loaded" };
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  const lines = (view) => {
    if (view === "loaded") return [["AI in memory: ", h("b", {}, B7W.gb)]];
    if (view === "freeing") return W.freeing(st.game);
    if (view === "freed") return W.freed(st.game);
    if (view === "nothingWas") return [[h("b", { class: "b7w-none" }, "Nothing was loaded")]];
    return [[h("b", {}, "Nothing loaded")]];
  };
  function draw(view = st.view) {
    words.replaceChildren(...lines(view).map((l, i) => h("span", { class: "b7w-l" + (i ? " b7w-sub" : "") }, ...l)));
    bar.dataset.said = view;
  }
  function show(view) {
    st.view = view; draw();
    fill.style.width = (view === "loaded" ? B7W.fill * 100 : 0) + "%";
    p.api.fit();
  }

  function press() {
    if (st.busy) return;
    st.busy = true;
    if (!st.loaded) {
      later(B7W.noneMs, () => {
        show("nothingWas");
        tell("Nothing was in memory: “Nothing was loaded” shows for 2.5 seconds, as today, then “Nothing loaded”.");
        later(B7W.noneSayMs, () => { st.busy = false; show("none"); });
      });
      return;
    }
    show("freeing");
    tell("A on the bar: at once the words change and the fill empties, while the Deck checks the AI is idle (about 2 seconds)…");
    later(B7W.freeMs, () => {
      st.loaded = false; show("freed");
      panel.dispatchEvent(new CustomEvent("b7kloaded"));
      tell("…then it says what was freed and what the next question costs. This stays 4 seconds, then the bar reads “Nothing loaded”.");
      later(B7W.sayMs, () => { st.busy = false; show("none"); tell("Back to “Nothing loaded”. Press A again to see what it says when nothing was in memory."); });
    });
  }
  panel.addEventListener("deckkey", (e) => { if (e.detail.key === "A" && e.detail.stop === bar) { e.preventDefault(); press(); } });
  bar.addEventListener("click", (e) => { if (e.isTrusted) press(); });

  return {
    st, bar,
    setLoaded(on) { if (st.busy) return; st.loaded = on; show(on ? "loaded" : "none"); },
    setGame(name) { st.game = name; if (st.view === "freeing" || st.view === "freed") draw(); p.api.fit(); },
    reset() { while (timers.length) clearTimeout(timers.pop()); st.loaded = true; st.busy = false; show("loaded"); },
    /* the bar's height with a view's words, against its height at rest, in the panel's own points */
    adds(view, game) {
      const keepGame = st.game;
      st.game = "";
      draw("loaded");
      const rest = bar.offsetHeight;
      st.game = game;
      draw(view);
      const with_ = bar.offsetHeight;
      st.game = keepGame;
      draw();
      return with_ - rest;
    },
  };
}

/* the card under each round 3 panel */
function b7wCard(wording) {
  return () => {
    const said = h("span", { class: "b7k-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const panel = b7kPanel("A", tell);
    panel.classList.add("b7w");
    const api = panel.b7k;
    const bar = b7wBar(panel, wording, tell);
    const baseReset = api.reset;
    api.reset = () => { bar.reset(); baseReset(); api.fit(); };
    b7kWhenSeen(panel, () => api.fit());

    const loaded = b7kSwitch("The AI is in memory", true, (on) => { bar.setLoaded(on); tell(on ? "The AI is in memory: the bar reads “AI in memory: 5.9 GB”." : "Nothing is in memory: the bar reads “Nothing loaded”."); });
    panel.addEventListener("b7kloaded", () => b7kSet(loaded, bar.st.loaded));
    const game = wording === "C"
      ? b7kSwitch("A game is running", true, (on) => { bar.setGame(on ? B7K_GAME : ""); tell(on ? `${B7K_GAME} is running: a press names it.` : "No game: the words are A's."); })
      : null;
    if (game) bar.setGame(B7K_GAME);

    const show = h("button", { type: "button", class: "b7k-show" }, "▶ Show me");
    const again = h("button", { type: "button" }, "Start again");
    const wait = (n) => Array(n).fill(null);
    show.addEventListener("click", () => {
      api.run([() => { if (game) { b7kSet(game, true); bar.setGame(B7K_GAME); } tell("The ring is on the slider's knob, with the AI in memory."); },
        "Down", () => tell("Down from the knob lands on the bar: “AI in memory: 5.9 GB”."), null,
        "A", ...wait(14), "A", ...wait(6)], () => tell("That is the whole press. Tap the panel and try it with the pad, or flip the switches."));
    });
    again.addEventListener("click", () => { api.reset(); if (game) { b7kSet(game, true); bar.setGame(B7K_GAME); } tell("Back to the start: the AI is in memory, and the ring is on the slider's knob."); });

    const ctl = h("div", { class: "b7k-ctl" }, show, again, loaded, game, said);
    const cost = h("p", { class: "b7k-cost" }, h("b", {}, "What it adds: "), "measuring…");
    b7kWhenSeen(panel, () => {
      api.fit();
      const going = bar.adds("freeing", ""), freed = bar.adds("freed", "");
      const pts = (n) => (n > 0 ? `${n} points` : "nothing");
      let text = `No new stop, and nothing at rest. For the 2 seconds of “Freeing memory…” the bar grows by ${pts(going)}; for the 4 seconds the result shows, by ${pts(freed)}.`;
      if (wording === "C") {
        const gFreed = bar.adds("freed", B7K_GAME);
        text = `No new stop, and nothing at rest. With no game it is A. With ${B7K_GAME} running, the bar grows by ${pts(gFreed)} for the 4 seconds the result shows. A longer game name can take one more line.`;
      }
      cost.replaceChildren(h("b", {}, "What it adds: "), text);
    });
    return [panel, ctl, cost];
  };
}

/* ---------- round 3 goes in front of round 2, under its own heading ---------- */
(function b7wAddRound3() {
  const tab = TABS.find((t) => t.id === "p108b");
  if (!tab) return;
  const R3 = "Round 3: what the bar says when you press it. This answers your note on tab 2: “Change the text to react to the button press and say something like “freeing memory”… Keep it brief”";
  const r2First = tab.options.find((o) => o.id === "2A");
  if (r2First) r2First.groupTitle = "Round 2: the button's style. You picked 2C, the memory bar, and it is built";
  const r3 = [
    { id: "3A", label: "3A", title: "One line: what was freed, and the cost, together",
      desc: "At the press: “Freeing memory…”. Then one line: “Freed 5.9 GB · next answer about 8 s slower”. Today it says only “Freed about 5.9 GB”, and not until about 2 seconds after the press.",
      build: b7wCard("A") },
    { id: "3B", label: "3B", title: "Two short lines: what was freed, then the cost",
      desc: "At the press: “Freeing memory…”. Then “Freed 5.9 GB of memory”, and under it, “Your next answer starts about 8 s later.”",
      build: b7wCard("B") },
    { id: "3C", label: "3C", title: "Names the game it freed the memory for",
      desc: "Like 3A with no game. While a game runs (the AI stays about a minute after each answer then), the result names it: “Freed 5.9 GB for Deep Rock Galactic: Survivor”, then the cost on its own line.",
      build: b7wCard("C") },
  ];
  r3.forEach((o, i) => { o.group = "r3"; if (i === 0) o.groupTitle = R3; });
  tab.options.unshift(...r3);
  tab.deciding = tab.deciding.map((d) => d.replace(/^Now, round 2: /, "Round 2, answered (you picked 2C, the memory bar; it is built): "));
  tab.deciding.unshift("Now, round 3: what the memory bar says when you press it. Three short wordings. All three say “Freeing memory…” at the press, then what was freed and that the next answer starts about 8 seconds later (the Deck's own measure: about 9 seconds when the AI has to load, about 1 when it is already loaded).");
  tab.howto = "Round 3: press Show me under a panel, or tap the panel and use the pad: Down from the slider's knob reaches the bar, A presses it. Press A again to see what it says with nothing in memory. " + tab.howto;
})();
