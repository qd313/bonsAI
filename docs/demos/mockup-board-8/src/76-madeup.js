/* ============================================================
   Board 8, tab 6 (plan 109): a made-up "final boss". Store id p109-t6.
   Drawn 2026-12-01 from the code at tip 35337a716:
     - the cover's words, "Spoiler — tap to show", "Hidden until you reveal (Strategy Guide).", and the open
       cover's "Spoiler — tap to hide": src/features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx (about
       lines 547-550 and 616);
     - when the whole answer is covered: py_modules/backend/spoilers/ending_question_cover.py
       (ending_cover_applies, cover_whole_answer). It reads the question only. "final boss" alone is NOT on its
       list ("how do I beat the final boss" is a strategy question); the asking-who forms such as
       "who is the final boss" are. So the sample question here asks who the boss is;
     - the "No close match" line, added after the cover so it stays outside it
       (py_modules/backend/knowledge/kb_not_in_notes_notice.py _NO_CLOSE_MATCH_LINE; the order is in
       py_modules/backend/ask/game_ai_request.py near line 940): drawn as the reply draws it, a dash, then the
       line in italics;
     - the honest first sentence and the next two are the Deck's own words for Grimthak on 2026-11-20 (plan 107
       block B2, row P104-HONEST-03). The last sentence inside the cover is a sample line.
   Pressable through the kit's D-pad engine: A on the cover opens it; A on "tap to hide", or B, closes it.
   Every name starts with b8t6 or B8T6; the look is 66-madeup.css.
   ============================================================ */

const B8T6_Q = "Who is the final boss Grimthak, and how do I beat him?";
const B8T6_GAME = "Deep Rock Galactic: Survivor";
const B8T6_COVER = { title: "Spoiler — tap to show", sub: "Hidden until you reveal (Strategy Guide).", hide: "Spoiler — tap to hide" };
const B8T6_HONEST = "I have no specific notes on Grimthak in Deep Rock Galactic: Survivor.";
const B8T6_REST = [
  "I will give you some general advice based on what I know about the game. When facing a boss like Grimthak, the key is usually managing your positioning and using the environment to your advantage.",
  "Keep moving, stay out of its reach, and hit back when it pauses.",
];
const B8T6_NOMATCH = "No close match in my notes, this answer leans on the model's own knowledge.";

function b8t6Panel(look, tell) {
  const st = { open: false };
  const sc = h("div", { class: "scroll k2-scroll" });
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" },
    tabBar2(0), nameRow2("Final boss help", 1, 1, { stop: false }), h("div", { class: "k2-gap" }), sc, dock2({ game: B8T6_GAME })) });
  root.classList.add("b8t6");
  let cover = null, hide = null;
  const para = (t, start) => h("p", { "data-stop": "", "data-start": start ? "" : null }, t);

  function draw(ring) {
    /* what sits behind the cover: everything today and on "safe"; all but the first sentence on A; nothing on B */
    const covered = look === "today" || look === "safe" ? [B8T6_HONEST, ...B8T6_REST] : look === "A" ? B8T6_REST : [];
    const above = look === "today" || look === "safe" ? [] : look === "A" ? [para(B8T6_HONEST)] : [B8T6_HONEST, ...B8T6_REST].map((t, i) => para(t, i === 0));
    let box = null;
    if (covered.length && st.open) {
      hide = h("button", { type: "button", class: "b8t6-hide", "data-stop": "", onclick: () => setOpen(false) }, B8T6_COVER.hide);
      box = h("div", { class: "b8t6-open" }, hide, ...covered.map((t) => para(t)));
    } else if (covered.length) {
      cover = h("button", { type: "button", class: "b8t6-cover", "data-stop": "", "data-start": "", onclick: () => setOpen(true) },
        h("span", { class: "b8t6-cover-t" }, B8T6_COVER.title), h("span", { class: "b8t6-cover-s" }, B8T6_COVER.sub));
      box = cover;
    }
    /* "safe": the plugin's own fixed line moves above the closed cover; on the other cards it sits under it */
    const nomatch = h("p", { class: "b8t6-nomatch" + (look === "safe" ? " b8t6-nomatch-top" : "") }, look === "safe" ? null : "— ", h("i", {}, B8T6_NOMATCH));
    const bubble = h("div", { class: "k2-answer b8t6-ans" }, ...(look === "safe" ? [nomatch] : []), ...above, box,
      ...(look === "safe" ? [] : [nomatch]),
      h("span", { class: "k2-bspeak", html: ICONS2.speaker }), h("span", { class: "k2-copy", html: ICONS2.copy }));
    sc.replaceChildren(h("div", { class: "k2-turn" }, qBubble2(B8T6_Q), bubble, ...rateRow()));
    if (ring && covered.length) Deck.setRing(root, st.open ? hide : cover);
  }

  function setOpen(open) {
    st.open = open;
    draw(true);
    if (open) tell(look === "A" ? "A opens the cover. The general advice under the honest sentence shows."
      : look === "safe" ? "A opens the cover. Now you read the AI's own words, starting with “I have no specific notes on Grimthak…”."
      : "A opens the cover. Only now do you read that the AI has no notes on Grimthak.");
    else tell(look === "A" ? "The cover closes. The honest sentence stays in view above it."
      : look === "safe" ? "The cover closes. The plugin's own “No close match” line stays in view above it."
      : "The cover closes. Only the cover and the “No close match” line show.");
  }

  /* B anywhere in the open cover closes it, as in the plugin */
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (key === "B" && st.open && stop && stop.closest(".b8t6-open")) { e.preventDefault(); setOpen(false); }
  });

  draw(false);
  root.b8t6 = { reset: () => { st.open = false; draw(true); if (look === "B") Deck.setRing(root, $("[data-start]", root)); } };
  return root;
}

const B8T6_SEEN = {
  today: "only “Spoiler — tap to show” and the “No close match” line. The sentence saying the AI has no notes is hidden.",
  A: "“I have no specific notes on Grimthak…” first, then the cover over the rest, then the “No close match” line.",
  B: "the whole answer at once, honest sentence first. There is no cover to open.",
  safe: "the plugin's own line “No close match in my notes…” first, then the closed cover. Everything the AI wrote is behind it.",
};
const B8T6_START = {
  today: "The ring is on the cover. Press A to open it.",
  A: "The ring is on the cover, under the honest sentence. Press A to open it.",
  B: "Nothing is covered. Up and Down move through the answer.",
  safe: "The ring is on the cover, under the “No close match” line. Press A to open it.",
};
const B8T6_RISK = {
  A: "The first sentence must never give anything away. If the AI starts with a real name or a twist, it shows in the open.",
  B: "Could show the real ending if the AI knows the game.",
  safe: "Safe: only the plugin's own words sit outside the cover.",
};
/* the lead in front of each risk line; the safe card's line already says "Safe" */
const B8T6_RISK_LEAD = { A: "What could go wrong: ", B: "What could go wrong: ", safe: null };

function b8t6Card(look) {
  return () => {
    const said = h("span", { class: "b8t6-said", "aria-live": "polite" }, B8T6_START[look]);
    const tell = (t) => { said.textContent = t; };
    const deck = b8t6Panel(look, tell);
    const again = h("button", { type: "button", onclick: () => { deck.b8t6.reset(); tell(B8T6_START[look]); } }, "Start again");
    return [
      h("p", { class: "b8t6-seen" }, h("b", {}, look === "B" ? "Before you press anything, you see " : "Before you open the cover, you see "), B8T6_SEEN[look]),
      B8T6_RISK[look] ? h("p", { class: "b8t6-risk" + (look === "safe" ? " b8t6-risk-ok" : "") }, B8T6_RISK_LEAD[look] ? h("b", {}, B8T6_RISK_LEAD[look]) : null, B8T6_RISK[look]) : null,
      deck,
      h("div", { class: "b8t6-ctl" }, again, said),
    ];
  };
}

TABS.push({
  id: "p109-t6", n: 6, name: "Made-up final boss", stars: 2,
  title: "A made-up final boss: should the honest “I have no notes” sentence sit behind the cover too?",
  today: [
    "You ask who a final boss is, and the boss does not exist (here “Grimthak”, a made-up name). The AI rightly starts with “I have no specific notes on Grimthak…”.",
    "When a question asks who the final boss is, the whole answer goes behind one cover, that honest sentence included. You see only “Spoiler — tap to show” until you press A.",
    "The line “No close match in my notes, this answer leans on the model's own knowledge.” already shows under the cover.",
    "On your Deck on 20 November, two of three made-up bosses had their answer covered.",
  ],
  deciding: [
    "Should an answer that says it has no notes still be covered whole?",
    "On 17 November you asked that an answer about an ending be covered whole. Here that rule hides the one sentence a person most needs to see first: that the AI does not know this boss.",
  ],
  /* the "on hold" note: the kit draws controls() under "How to try it"; it is moved to the top of the tab once drawn */
  controls: () => {
    const note = h("p", { class: "b8t6-hold" }, h("b", {}, "Your pick of B is on hold. "),
      "B cannot be made safe: the plugin decides the cover before the AI writes, and it cannot tell a made-up boss from a real one missing from its notes, so the AI could name a real ending in the open. ",
      h("b", {}, "Please pick again"), " — the new card “A, made safe” is at the end.");
    setTimeout(() => { const brief = note.closest(".brief"); brief && brief.prepend(note); }, 0);
    return note;
  },
  howto: "Tap a panel, or use the pad at the bottom of the page. Where there is a cover, the ring starts on it. Press A (Enter) to open it. Press A on “Spoiler — tap to hide”, or B (Esc), to close it. Grimthak is made up, so nothing on this tab spoils a real game.",
  options: [
    { id: "t6-today", label: "Today", today: true, title: "Everything is covered",
      desc: "What the plugin does now. Before opening, you see only the cover and the “No close match” line. The honest sentence is hidden until you press A.",
      build: b8t6Card("today") },
    { id: "t6-A", label: "A", title: "The honest first sentence shows above the cover",
      desc: "Before opening, you read “I have no specific notes on Grimthak…”; the rest stays covered. Adds one D-pad stop (the sentence). No new words.",
      build: b8t6Card("A") },
    { id: "t6-B", label: "B", title: "No cover when the AI says it has no notes",
      desc: "There is nothing to spoil, so nothing is covered: you read the whole answer at once, with no press. No new words.",
      build: b8t6Card("B") },
    { id: "t6-A-safe", label: "A, made safe", title: "The whole answer is covered; only the plugin's own line sits above it",
      desc: "Everything the AI wrote stays behind the cover, its honest first sentence too. The plugin's fixed line “No close match in my notes…” moves from under the cover to above it, so you know before opening. No new words.",
      build: b8t6Card("safe") },
  ],
});
