/* ============================================================
   Board 8, tab 8 (plan 109): first-time setup, four small things, one row of cards each.
   Real words, copied from the code at tip 35337a716:
     (a) the popup's checklist: firstRunChecklist.tsx (rows, header, total) with downloadSizes.ts line 28
         ("about 1.5 GB"); title FirstRunWhereAiRunsModal.tsx FIRST_RUN_POPUP_WORDS.
     (b) the popup's three buttons (same file; the ring starts on Not now) and the setup card on the Main tab's empty
         chat (FirstRunSetupCard.tsx: title, "Checking…", the bar, setupSitesLine() in firstRunSetupProgress.ts, Stop).
     (c) the card's changing line: localSetupStageLine.ts STAGE_WORDS and its "Pull n/m — tag · progress" form; while
         the speech models download and the voice engine builds, the back end leaves current_tag empty and puts the
         speech or build words in progress_text (starter_set_extras.py, starter_speech_models.py,
         starter_voice_engine.py), so the line keeps "Pull 2/2". The bar's percent is setupProgressPercent().
     (d) the starter box with Internet downloads off: useLocalOllamaSetupFlow.tsx calls
         confirmDownload(starterSetNotices({ withOllama: true }), starterSetBox(true, downloadsOff)); the words are
         downloadNotice.tsx (closingWords, shortNoticeLine, title and button), downloadSites.ts and
         localOllamaStarterSet.tsx (starterSetSizeLine, starterSetBoxWords). Nothing left out on the checklist.
   Every name here starts with b8t8 / B8T8.
   ============================================================ */
const B8T8_TITLE = "Welcome to bonsAI. Where should the AI run?";
const B8T8_SITES = "Stop works at any moment. Downloads come from ollama.com, github.com, githubusercontent.com, registry.ollama.ai, cloudflarestorage.com, huggingface.co, ghcr.io, archive.ubuntu.com and security.ubuntu.com, and the sites they hand off to.";
const B8T8_TICK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#6f8aa5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M7.5 12.5l3.2 3.2 6-7"/></svg>';
const b8t8Note = (...t) => h("p", { class: "b8t8-note" }, ...t);
const b8t8Words = (s) => s.split(/\s+/).filter((x) => x && x !== "·").length;

/* ---------- (a) how big is Ollama ---------- */
function b8t8Row(name, small, sites, stacked) {
  return h("div", { class: "b8t8-row" }, h("span", { class: "b8t8-tick", html: B8T8_TICK }),
    h("div", { class: "b8t8-nm" }, name, h("small", {}, ...small)),
    h("span", { class: "b8t8-tag" + (stacked ? " stack" : "") }, ...sites.map((s, i) => h("span", {}, i < sites.length - 1 ? s + ", " : s))));
}
function b8t8SizeCard(size) {
  return () => [
    h("div", { class: "deck-swap" }, h("div", { class: "b8t8-pop" },
      h("div", { class: "b8t8-ptitle" }, B8T8_TITLE),
      h("div", { class: "b8t8-list" },
        h("div", { class: "b8t8-head" }, h("span", {}, "What OK downloads. Untick what you do not want"), h("b", {}, "about 6.9 GB in all")),
        b8t8Row("AI engine (Ollama)", [h("mark", { class: "b8t8-mark" }, size), " · needed"], ["ollama.com", "github.com", "githubusercontent.com"], false),
        b8t8Row("Answer model gemma4:e2b-it-qat", ["about 4.3 GB · needed"], ["registry.ollama.ai", "cloudflarestorage.com"], true)),
      h("div", { class: "b8t8-cut" }, "Three more rows, the Internet downloads switch and the buttons follow, as today."))),
    b8t8Note("The top of the first-time popup, at its size on the Deck. The marked words are the ones that differ."),
  ];
}

/* ---------- (b) after OK ---------- */
const B8T8_FOLDS = [["Screenshot quality", ""], ["Text size", ""], ["Remember what I typed", ""], ["Story spoilers (Strategy mode)", ""],
  ["Suggestion chips", ""], ["Voice input", ""], ["AI voice & personality", ""], ["Data", ""]];

function b8t8SetupCard(line, bar, { stops = false, isNew = false } = {}) {
  return h("div", { class: "b8t8-card" },
    h("div", { class: "b8t8-ct" }, "Setting up the AI on this Deck"),
    h("div", { class: "b8t8-cl" + (isNew ? " new" : "") }, line),
    h("div", { class: "b8t8-cbar" }, h("i", { style: `width:${bar}%` })),
    h("div", { class: "b8t8-cn" }, B8T8_SITES),
    h("button", { class: "b8t8-stop", "data-stop": stops ? "" : null, type: "button" }, "Stop"));
}

function b8t8OkPanel(jump, log, toMainBtn) {
  const say = (...t) => log.replaceChildren(...t);
  const holder = h("div", { style: "display:contents" });
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("dt", "b8t8-deck");
  const timers = [];
  root.b8t8Stop = () => { while (timers.length) clearTimeout(timers.pop()); };
  let popOpen = true;

  const settings = () => {
    const sc = h("div", { class: "dt-scroll scroll" }, ...B8T8_FOLDS.map(([t, s]) =>
      h("button", { class: "k-fold", "data-stop": "" }, h("span", { class: "k-ft" }, t), h("span", { class: "k-fs" }, s), h("span", { class: "k-fc" }, "▸"))));
    return [tabBar2(2), h("div", { class: "k2-gap" }), sc];
  };
  const showMain = (how) => {
    root.b8t8Stop();
    const line = h("span", {}, "Checking…");
    const card = b8t8SetupCard(line, 0, { stops: true });
    const dockEl = dock2({});
    const body = mainTab2({ transcript: [card], chatName: "New chat", chatNo: 1, chatCount: 1, dockEl });
    holder.replaceChildren(body);
    Deck.setRing(root, dockEl.field, { scroll: false });
    timers.push(setTimeout(() => { line.textContent = "Installing Ollama…"; }, 1500));
    say(h("b", {}, how), "The setup's card is right there, with Stop. The ring is on the question box; Up reaches Stop.");
    if (toMainBtn) toMainBtn.hidden = true;
  };
  const popup = () => {
    const mk = (t, cls) => h("button", { class: "b8t8-pb" + (cls ? " " + cls : ""), "data-stop": "", "data-row": "pop", type: "button" }, t);
    const ok = mk("OK, install on this Deck", "ok"), pc = mk("Use the AI on my PC"), no = mk("Not now");
    const close = () => { popOpen = false; scrim.remove(); for (const el of $$(".is-gone", root)) el.classList.remove("is-gone"); };
    ok.addEventListener("click", () => {
      close();
      if (jump) { showMain("OK: the popup closed and Quick Access jumped to the Main tab. "); return; }
      Deck.setRing(root, $(".k-fold", root), { scroll: false });
      say(h("b", {}, "OK: the popup closed and the setup started. "), "You are still on Settings, and nothing here says so: the setup's card is on the Main tab.");
      if (toMainBtn) toMainBtn.hidden = false;
    });
    no.addEventListener("click", () => { close(); Deck.setRing(root, $(".k-fold", root), { scroll: false }); say(h("b", {}, "Not now: "), "the popup closed and nothing downloads."); });
    pc.addEventListener("click", () => say(h("b", {}, "Use the AI on my PC "), "opens the popup's second screen. It is not drawn here; try OK."));
    const scrim = h("div", { class: "b8t8-scrim" }, h("div", { class: "b8t8-pbox", role: "dialog" },
      h("div", { class: "b8t8-ptitle" }, B8T8_TITLE),
      h("div", { class: "b8t8-pmid" }, "The checklist of downloads and the Internet downloads switch (on) sit here. On the Deck the popup fills the screen."),
      h("div", { class: "b8t8-prow" }, ok, pc, no)));
    no.setAttribute("data-start", "");
    return { scrim, no };
  };

  holder.replaceChildren(...settings());
  for (const el of holder.children) el.classList.add("is-gone");
  const p = popup();
  $(".qam", root).append(p.scrim);
  Deck.setRing(root, p.no, { scroll: false });
  root.addEventListener("deckkey", (e) => {
    if (popOpen && e.detail.key === "B") { e.preventDefault(); p.no.click(); }
  });
  root.b8t8Main = () => { if (!popOpen) showMain("LB to the Main tab: "); };
  return root;
}
function b8t8OkCard(jump) {
  return () => {
    const holder = h("div", { class: "deck-swap" });
    const log = h("p", { class: "b8t8-log", "aria-live": "polite" });
    const toMain = h("button", { type: "button", hidden: true }, "Go to the Main tab, as LB would");
    let root = null;
    const put = () => {
      if (root) root.b8t8Stop();
      toMain.hidden = true;
      root = b8t8OkPanel(jump, log, toMain);
      holder.replaceChildren(root);
      log.replaceChildren("You were on the Settings tab when the first-time popup came up. The ring is on Not now: press Left twice, then A on OK.");
    };
    toMain.addEventListener("click", () => root && root.b8t8Main());
    put();
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", put);
    return [holder, log, h("div", { class: "b8t8-ctl" }, again, toMain)];
  };
}

/* ---------- (c) the card while the speech models download and the voice engine builds ---------- */
const B8T8_MOMENTS = [
  ["1. The answer model downloads", "Pull 1/2 — gemma4:e2b-it-qat · Downloading 6e4c…: 43% 1.9 GB/4.3 GB", 49, null],
  ["2. The speech models download", "Pull 2/2 · Downloading speech model tiny.en: 40%", 91, "Downloading the speech models…"],
  ["3. The voice engine builds", "Pull 2/2 · Building the voice engine (this can take several minutes)…", 93, "Building the voice engine…"],
];
function b8t8StageCard(isNew) {
  return () => [
    h("div", { class: "deck-swap" }, h("div", { class: "b8t8-col" }, ...B8T8_MOMENTS.flatMap(([when, line, bar, newLine]) => [
      h("p", { class: "b8t8-when" }, when),
      b8t8SetupCard(isNew && newLine ? newLine : line, bar, { isNew: isNew && !!newLine }),
    ]))),
    isNew
      ? b8t8Note("Moments 2 and 3 get a line of their own, in the same style as the card's other steps (“Installing Ollama…”). The dashed box marks the new words. Step 1 is unchanged. The bar moves as today.")
      : b8t8Note("Three moments of the card on the Main tab, as the plugin builds its line. In moments 2 and 3 the line still begins “Pull 2/2”, the AI models' count, and the speech or build words follow it. Between the two, it can read just “Pull 2/2”."),
  ];
}

/* ---------- (d) the box before the first downloads, with Internet downloads off ---------- */
const B8T8_BOX = {
  today: [
    ["Internet downloads are off. Turning them on lets bonsAI download only when you press a download button. You can turn them off in Permissions.", "bright gap"],
    ["Ollama and the starter set are about 6.9 GB:", "lead"],
    ["ollama.com, github.com, githubusercontent.com · Ollama · about 1.5 GB", "site"],
    ["registry.ollama.ai, cloudflarestorage.com · the models · about 4.6 GB", "site"],
    ["huggingface.co · the speech models · about 230 MB", "site"],
    ["ghcr.io, archive.ubuntu.com, security.ubuntu.com and the sites they hand off to · the voice engine, plus the compilers it builds with · about 500 MB", "site last"],
    ["The voice engine downloads even with the microphone permission off.", "bright gap"],
    ["It can take a while. Keep the Deck awake and online. Cancel or B installs nothing.", ""],
  ],
  // new words: a trim that keeps every fact and every site
  A: [
    ["Internet downloads are off. Once on, they start only from a download button. Turn them off in Permissions.", "bright gap"],
    ["About 6.9 GB in all:", "lead"],
    ["ollama.com, github.com, githubusercontent.com · Ollama · about 1.5 GB", "site"],
    ["registry.ollama.ai, cloudflarestorage.com · the models · about 4.6 GB", "site"],
    ["huggingface.co · speech models · about 230 MB", "site"],
    ["ghcr.io, archive.ubuntu.com, security.ubuntu.com and sites they hand off to · voice engine and compilers · about 500 MB", "site last"],
    ["The voice engine downloads even with microphone permission off.", "bright gap"],
    ["Keep the Deck awake and online; it takes a while. Cancel or B installs nothing.", ""],
  ],
};
function b8t8BoxCard(v) {
  return () => {
    const parts = B8T8_BOX[v];
    const n = parts.reduce((sum, [t]) => sum + b8t8Words(t), 0);
    return [
      h("div", { class: "deck-swap" }, h("div", { class: "b8t8-pop" },
        h("div", { class: "b8t8-ptitle" }, "Turn on internet downloads?"),
        h("div", { class: "b8t8-bwords" }, ...parts.map(([t, cls]) => h("div", { class: cls }, t))),
        h("div", { class: "b8t8-brow" }, h("span", { class: "b8t8-bact" }, "Turn on and download"), h("span", { class: "b8t8-bsafe" }, "Cancel")))),
      h("p", { class: "b8t8-count" }, `${n} words`),
      b8t8Note(v === "A"
        ? "Counted the same way: the words between the title and the buttons. Every size and every site is still there; the sentences are shorter. These are new words, a draft."
        : "Counted between the title and the buttons. It was meant to be about 80."),
    ];
  };
}

TABS.push({
  id: "p109-t8", n: 8, name: "First-time setup", stars: 1, wide: true,
  title: "First-time setup: four small things, one row each",
  today: [
    "(a) The first-time popup says Ollama is “about 1.5 GB”. That is the download; unpacked on the Deck it takes more room.",
    "(b) OK starts the setup, and its card is on the Main tab. If you were on another tab, Quick Access stays there and nothing shows the setup started.",
    "(c) The setup card's line names each step for the AI. While the speech models download and the voice engine builds, the line has no words of its own for those steps.",
    "(d) The box before the first downloads, with Internet downloads off, was meant to be about 80 words. It is 102.",
  ],
  deciding: [
    "(a) Say both sizes: the download and the room on the Deck?",
    "(b) After OK, jump to the Main tab, where the card is?",
    "(c) Give the speech and voice steps two plain lines of their own?",
    "(d) Use the trim to about 80 words?",
  ],
  howto: "Rows a, c and d are still drawings. The two popups are drawn at their size on the Deck. Row b is pressable: tap a panel; the ring starts on Not now, as on the Deck. Press Left twice to reach OK, then A (Enter), or tap OK. Esc is B. Start again resets a panel. No keyboard? Tap a panel and use the pad at the bottom of the page.",
  options: [
    { id: "t8-a-today", label: "Today", today: true, group: "a", groupTitle: "(a) How big is Ollama?",
      title: "Today: “about 1.5 GB”",
      desc: "What the plugin does now. The size is the download. Unpacked on the Deck, Ollama takes about 2.5 GB, and the popup does not say so.",
      build: b8t8SizeCard("about 1.5 GB") },
    { id: "t8-a-A", label: "A", group: "a",
      title: "Both sizes: the download, and the room on the Deck",
      desc: "New words. The row says what you download and what it takes on the Deck. The row's small line gets longer and may not fit on one line; the total at the top stays the download total.",
      build: b8t8SizeCard("about 1.5 GB to download, 2.5 GB on the Deck") },
    { id: "t8-b-today", label: "Today", today: true, group: "b", groupTitle: "(b) After OK",
      title: "Today: Quick Access stays on the tab you were on",
      desc: "What the plugin does now. The popup closes and the setup runs, but the tab you are on shows nothing about it. You find the card only by going to the Main tab.",
      build: b8t8OkCard(false) },
    { id: "t8-b-A", label: "A", group: "b",
      title: "OK jumps to the Main tab, where the setup card is",
      desc: "The popup closes and Quick Access switches to the Main tab, so the card and its Stop are in sight at once. Costs: you leave the tab you were on. Where the ring lands (drawn on the question box) is new.",
      build: b8t8OkCard(true) },
    { id: "t8-c-today", label: "Today", today: true, group: "c", groupTitle: "(c) The setup card while the speech models download",
      title: "Today: no line of their own for those steps",
      desc: "What the plugin builds now. The card names each step for the AI. For the speech models and the voice engine it keeps the AI's “Pull 2/2” and tacks the progress on after it.",
      build: b8t8StageCard(false) },
    { id: "t8-c-A", label: "A", group: "c",
      title: "Two new lines in the same style",
      desc: "New words: “Downloading the speech models…” and “Building the voice engine…”, as the other steps read. The card's height and the bar do not change.",
      build: b8t8StageCard(true) },
    { id: "t8-d-today", label: "Today", today: true, group: "d", groupTitle: "(d) The box before the first downloads, with Internet downloads off",
      title: "Today: 102 words",
      desc: "What the plugin shows now: the plugin's own words, exactly. It was meant to be about 80.",
      build: b8t8BoxCard("today") },
    { id: "t8-d-A", label: "A", group: "d",
      title: "Trimmed to about 80 words",
      desc: "New words. Every fact and every site name is kept; the sentences are shorter. The box gets a little shorter on the screen.",
      build: b8t8BoxCard("A") },
  ],
});
