/* ============================================================
   Board 10, tab 5 (plan 111): a made-up "final boss". Store id p111-t5, call j1.
   Redrawn from board 8, tab 6 (docs/demos/mockup-board-8/src/76-madeup.js, b8t6Panel and b8t6Card), with the same
   words, under this tab's own prefix: copied, never called, so the tab checks alone (ONLY=5).
   Two cards: "Today" and "A, made safe" (board 8's t6-A-safe). The earlier pick, B (no cover at all when the AI
   says it has no notes), is not drawn again: it could not be built, and the tab says why in one plain line.
   Words, as board 8 took them from the code (tip 35337a716, checked again at f8bb8a102 on 2026-12-14):
     "Spoiler — tap to show", "Hidden until you reveal (Strategy Guide).", "Spoiler — tap to hide"
         src/features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx, lines 547, 550 and 615
     the "No close match" line
         py_modules/backend/knowledge/kb_not_in_notes_notice.py (_NO_CLOSE_MATCH_LINE), drawn as the reply
         draws it: a dash, then the line in italics; on "A, made safe" it moves above the closed cover
     when the whole answer is covered
         py_modules/backend/spoilers/ending_question_cover.py: the question alone decides, before the AI writes
     the honest first sentence and the next two
         the Deck's own words for Grimthak on 2026-11-20 (plan 107, row P104-HONEST-03); the last sentence inside
         the cover is board 8's sample line
   Pressable through the kit's D-pad engine: A on the cover opens it; A on "tap to hide", or B, closes it.
   Every name starts with jb or JB; the look is 65-made-up-boss.css.
   ============================================================ */

const JB_Q = "Who is the final boss Grimthak, and how do I beat him?";
const JB_GAME = "Deep Rock Galactic: Survivor";
const JB_COVER = { title: "Spoiler — tap to show", sub: "Hidden until you reveal (Strategy Guide).", hide: "Spoiler — tap to hide" };
const JB_HONEST = "I have no specific notes on Grimthak in Deep Rock Galactic: Survivor.";
const JB_REST = [
  "I will give you some general advice based on what I know about the game. When facing a boss like Grimthak, the key is usually managing your positioning and using the environment to your advantage.",
  "Keep moving, stay out of its reach, and hit back when it pauses.",
];
const JB_NOMATCH = "No close match in my notes, this answer leans on the model's own knowledge.";

/* One Main tab with the made-up boss's answer. look: "today" (the line under the cover) | "safe" (the line above it) */
function jbPanel(look, tell) {
  const st = { open: false };
  const sc = h("div", { class: "scroll k2-scroll" });
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" },
    tabBar2(0), nameRow2("Final boss help", 1, 1, { stop: false }), h("div", { class: "k2-gap" }), sc, dock2({ game: JB_GAME })) });
  root.classList.add("jb");
  let cover = null, hide = null;
  const para = (t) => h("p", { "data-stop": "" }, t);

  function draw(ring) {
    /* on both cards everything the AI wrote sits behind the cover, the honest first sentence too */
    const covered = [JB_HONEST, ...JB_REST];
    let box;
    if (st.open) {
      hide = h("button", { type: "button", class: "jb-hide", "data-stop": "", onclick: () => setOpen(false) }, JB_COVER.hide);
      box = h("div", { class: "jb-open" }, hide, ...covered.map((t) => para(t)));
    } else {
      cover = h("button", { type: "button", class: "jb-cover", "data-stop": "", "data-start": "", onclick: () => setOpen(true) },
        h("span", { class: "jb-cover-t" }, JB_COVER.title), h("span", { class: "jb-cover-s" }, JB_COVER.sub));
      box = cover;
    }
    /* "safe": the plugin's own fixed line moves above the cover; today it sits under it, after a dash */
    const nomatch = h("p", { class: "jb-nomatch" + (look === "safe" ? " jb-nomatch-top" : "") }, look === "safe" ? null : "— ", h("i", {}, JB_NOMATCH));
    const bubble = h("div", { class: "k2-answer jb-ans" }, ...(look === "safe" ? [nomatch, box] : [box, nomatch]),
      h("span", { class: "k2-bspeak", html: ICONS2.speaker }), h("span", { class: "k2-copy", html: ICONS2.copy }));
    sc.replaceChildren(h("div", { class: "k2-turn" }, qBubble2(JB_Q), bubble, ...rateRow()));
    if (ring) Deck.setRing(root, st.open ? hide : cover);
  }

  function setOpen(open) {
    st.open = open;
    draw(true);
    if (open) tell(look === "safe"
      ? "A opens the cover. Now you read the AI's own words, starting with “I have no specific notes on Grimthak…”."
      : "A opens the cover. Only now do you read that the AI has no notes on Grimthak.");
    else tell(look === "safe"
      ? "The cover closes. The plugin's own “No close match” line stays in view above it."
      : "The cover closes. Only the cover and the “No close match” line show.");
  }

  /* B anywhere in the open cover closes it, as in the plugin */
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (key === "B" && st.open && stop && stop.closest(".jb-open")) { e.preventDefault(); setOpen(false); }
  });

  draw(false);
  root.jb = { reset: () => { st.open = false; draw(true); } };
  return root;
}

const JB_SEEN = {
  today: "only “Spoiler — tap to show” and, under it, the “No close match” line. The sentence saying the AI has no notes is hidden.",
  safe: "the plugin's own line “No close match in my notes…” first, then the closed cover. Everything the AI wrote is behind it.",
};
const JB_START = {
  today: "The ring is on the cover. Press A to open it.",
  safe: "The ring is on the cover, under the “No close match” line. Press A to open it.",
};

function jbCard(look) {
  return () => {
    const said = h("span", { class: "jb-said", "aria-live": "polite" }, JB_START[look]);
    const tell = (t) => { said.textContent = t; };
    const deck = jbPanel(look, tell);
    const R = [];
    const stopShow = () => { while (R.length) clearTimeout(R.pop()); };
    const show = h("button", { type: "button", class: "jb-show" }, "▶ Show me");
    show.addEventListener("click", () => {
      stopShow();
      Deck.activate(deck);
      deck.jb.reset();
      tell(JB_START[look]);
      R.push(setTimeout(() => Deck.press(deck, "A"), 1500));
      R.push(setTimeout(() => Deck.press(deck, "B"), 5500));
    });
    const again = h("button", { type: "button", onclick: () => { stopShow(); deck.jb.reset(); tell(JB_START[look]); } }, "Start again");
    return [
      h("p", { class: "jb-seen" }, h("b", {}, "Before you open the cover, you see "), JB_SEEN[look]),
      look === "safe" ? h("p", { class: "jb-risk jb-risk-ok" }, "Safe: only the plugin's own words sit outside the cover.") : null,
      deck,
      h("div", { class: "jb-ctl" }, show, again, said),
      h("p", { class: "jb-watch" }, look === "safe"
        ? "Look at the top of the answer: the plugin's own line now tells you, before you open anything, that the answer is not from its notes."
        : "Look at the answer: a closed cover, and the line under it. Nothing says the AI does not know this boss until you open it."),
    ];
  };
}

/* the story above the cards: why "no cover" (board 8's B) is not on this tab */
function jbTop() {
  return h("div", { class: "jb-top" },
    h("p", { class: "jb-story" }, "Grimthak is made up, so nothing here spoils a real game. When you ask who a final boss is, bonsAI covers the whole answer, the AI's honest “I have no specific notes on Grimthak…” included."),
    h("p", { class: "jb-why" }, h("b", {}, "Why your earlier pick (no cover at all when the AI says it has no notes) is not here: "),
      "the plugin decides the cover from your question, before the AI writes a word, so it cannot wait to see what the AI says. A real ending could then show uncovered."));
}

TABS.push({
  id: "p111-t5", n: 5, name: "Made-up final boss", stars: 2,
  title: "A made-up final boss: what shows outside the cover",
  controls: jbTop,
  today: [
    "You ask who a final boss is, and the boss does not exist (here “Grimthak”, a made-up name). The AI rightly starts with “I have no specific notes on Grimthak…”.",
    "When a question asks who the final boss is, the whole answer goes behind one cover, that honest sentence included. You see only “Spoiler — tap to show” until you press A.",
    "The line “No close match in my notes, this answer leans on the model's own knowledge.” already shows, under the cover.",
  ],
  deciding: [
    "Keep it as it is, or move the plugin's own “No close match” line above the cover so you know before you open it.",
  ],
  howto: "Tap a panel, or use the pad at the bottom of the page. The ring starts on the cover. Press A (Enter) to open it. Press A on “Spoiler — tap to hide”, or B (Esc), to close it. Show me opens it and closes it again for you.",
  options: [
    { id: "j1-today", group: "j1", label: "Today", today: true, title: "Everything is covered; the line sits under the cover",
      desc: "What the plugin does now. Before opening, you see only the cover and, under it, the “No close match” line. The honest sentence is hidden until you press A.",
      build: jbCard("today") },
    { id: "j1-A", group: "j1", label: "A, made safe", title: "The whole answer is covered; only the plugin's own line sits above it",
      desc: "Everything the AI wrote stays behind the cover, its honest first sentence too. The plugin's fixed line “No close match in my notes…” moves from under the cover to above it, so you know before opening. No new words.",
      build: jbCard("safe") },
  ],
});
