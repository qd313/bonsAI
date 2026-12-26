/* ============================================================
   Board 8, tab 5 (plan 109): a covered ending and its follow-up choice. Store id p109-t5.
   Drawn 2026-12-01 from the code at tip 35337a716:
     - the cover's words, "Spoiler — tap to show", "Hidden until you reveal (Strategy Guide).", and the open
       cover's "Spoiler — tap to hide": src/features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx (about
       lines 547-550 and 616);
     - the follow-up choice: renderStrategyBranchPicker, src/features/answer/transcript/MainTabChatTranscript.tsx
       lines 962-1060. Its question and button words come from the AI each time (strategyGuideBranches.question,
       each button "A. <label>", "B. <label>"); the ones drawn here are what the Deck showed on 2026-11-20
       (plan 107 block A2, row P106-ENDING-COVER-01, try 1: "How does Hollow Knight end?");
     - the whole-answer cover itself: py_modules/backend/spoilers/ending_question_cover.py.
   The words inside the cover are sample words: no real ending is on this page.
   Pressable through the kit's D-pad engine: A on the cover opens it; A on "tap to hide", or B, closes it
   (the plugin moves the ring onto "tap to hide" when the cover opens, and back onto the cover when it closes).
   Every name starts with b8t5 or B8T5; the look is 65-ending.css.
   ============================================================ */

const B8T5_Q = "How does Hollow Knight end?";
const B8T5_COVER = { title: "Spoiler — tap to show", sub: "Hidden until you reveal (Strategy Guide).", hide: "Spoiler — tap to hide" };
const B8T5_PICK = {
  q: "What is your current focus in Hollow Knight?",
  opts: ["Exploring the kingdom and finding abilities", "Preparing for the final confrontation"],
};
const B8T5_INSIDE = [
  "Sample words for this drawing. On the Deck, the whole answer about the ending sits here, its first sentence too.",
  "Nothing on this page tells a real ending.",
];

/* the choice under the answer: today always; A only while the cover is open; B never */
const b8t5ShowsPick = (look, open) => look === "today" || (look === "A" && open);

function b8t5Picker(tell) {
  return h("div", { class: "b8t5-pick" },
    h("div", { class: "b8t5-pick-q" }, B8T5_PICK.q),
    ...B8T5_PICK.opts.map((o, i) => h("button", { type: "button", "data-stop": "",
      onclick: () => tell(`A on “${String.fromCharCode(65 + i)}”: in the plugin this sends that choice as your next question. Not drawn here.`) },
    `${String.fromCharCode(65 + i)}. ${o}`)));
}

function b8t5Panel(look, tell) {
  const st = { open: false };
  const sc = h("div", { class: "scroll k2-scroll" });
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" },
    tabBar2(0), nameRow2("Hollow Knight help", 2, 2, { stop: false }), h("div", { class: "k2-gap" }), sc, dock2({ game: "Hollow Knight" })) });
  root.classList.add("b8t5");
  let cover = null, hide = null;

  function draw(ring) {
    let inner;
    if (st.open) {
      hide = h("button", { type: "button", class: "b8t5-hide", "data-stop": "", onclick: () => setOpen(false) }, B8T5_COVER.hide);
      inner = h("div", { class: "b8t5-open" }, hide, ...B8T5_INSIDE.map((t) => h("p", { class: "b8t5-sample", "data-stop": "" }, t)));
    } else {
      cover = h("button", { type: "button", class: "b8t5-cover", "data-stop": "", "data-start": "", onclick: () => setOpen(true) },
        h("span", { class: "b8t5-cover-t" }, B8T5_COVER.title), h("span", { class: "b8t5-cover-s" }, B8T5_COVER.sub));
      inner = cover;
    }
    const bubble = h("div", { class: "k2-answer b8t5-ans" }, inner,
      h("span", { class: "k2-bspeak", html: ICONS2.speaker }), h("span", { class: "k2-copy", html: ICONS2.copy }));
    sc.replaceChildren(h("div", { class: "k2-turn" }, qBubble2(B8T5_Q), bubble,
      b8t5ShowsPick(look, st.open) ? b8t5Picker(tell) : null, ...rateRow()));
    if (ring) Deck.setRing(root, st.open ? hide : cover);
  }

  function setOpen(open) {
    st.open = open;
    draw(true);
    const pick = b8t5ShowsPick(look, open);
    if (open) {
      tell(look === "A" ? "A opens the cover. The answer shows, and now the follow-up question and its two buttons appear under it."
        : look === "B" ? "A opens the cover. The answer shows. There is no follow-up choice under it: you type your next question in the box."
        : "A opens the cover. The answer shows. The follow-up choice under it was there all along.");
    } else {
      tell(look === "A" ? "The cover closes, and the follow-up choice goes with it." : pick
        ? "The cover closes. The follow-up choice stays in plain view under it." : "The cover closes. Only the cover shows.");
    }
  }

  /* B anywhere in the open cover closes it, as in the plugin */
  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (key === "B" && st.open && stop && stop.closest(".b8t5-open")) { e.preventDefault(); setOpen(false); }
  });

  draw(false);
  root.b8t5 = { reset: () => { st.open = false; draw(true); } };
  return root;
}

const B8T5_SEEN = {
  today: "the cover, and under it, in plain view, the AI's follow-up question and its two buttons.",
  A: "only the cover. The follow-up question and its buttons are not there yet.",
  B: "only the cover. There is no follow-up choice, open or closed.",
};

function b8t5Card(look) {
  return () => {
    const said = h("span", { class: "b8t5-said", "aria-live": "polite" }, "The ring is on the cover. Press A to open it.");
    const tell = (t) => { said.textContent = t; };
    const deck = b8t5Panel(look, tell);
    const again = h("button", { type: "button", onclick: () => { deck.b8t5.reset(); tell("Back to the start: the cover is closed."); } }, "Start again");
    return [
      h("p", { class: "b8t5-seen" }, h("b", {}, "Before you open the cover, you see "), B8T5_SEEN[look]),
      deck,
      h("div", { class: "b8t5-ctl" }, again, said),
    ];
  };
}

TABS.push({
  id: "p109-t5", n: 5, name: "Covered ending", stars: 2,
  title: "An ending answer is covered: should its follow-up choice be covered too?",
  today: [
    "You ask how a game ends. The whole answer sits behind one closed cover that reads “Spoiler — tap to show”.",
    "Under the closed cover, in plain view, the AI's follow-up question and its two buttons still show. On your Deck on 20 November it was “What is your current focus in Hollow Knight?”, with “A. Exploring the kingdom and finding abilities” and “B. Preparing for the final confrontation”. It happened on both tries.",
    "The AI writes that question and its buttons fresh each time, after it has written the answer.",
  ],
  deciding: [
    "Does the follow-up choice count as part of the answer, and so belong behind the cover?",
    "It is asked because the choice is written from the same answer, so its words can hint at what the cover hides, and it shows before you choose to look.",
  ],
  howto: "Tap a panel, or use the pad at the bottom of the page. The ring starts on the cover. Press A (Enter) to open it. Press A on “Spoiler — tap to hide”, or B (Esc), to close it. Watch what shows under the answer before and after. The words inside the cover are sample words, not a real ending.",
  options: [
    { id: "t5-today", label: "Today", today: true, title: "The choice shows under the closed cover",
      desc: "What the plugin does now. Before opening, you see the cover and, under it, the follow-up question with its two buttons. Their words can hint at the ending.",
      build: b8t5Card("today") },
    { id: "t5-A", label: "A", title: "The choice waits until the cover is opened",
      desc: "Before opening, you see only the cover. Open it and the question and its two buttons appear under the answer; close it and they go. Two fewer D-pad stops while closed. No new words.",
      build: b8t5Card("A") },
    { id: "t5-B", label: "B", title: "No follow-up choice on an ending question",
      desc: "Before opening, you see only the cover. The choice is simply not offered for these questions, open or closed; you type your next question in the box. Two fewer D-pad stops. No new words.",
      build: b8t5Card("B") },
  ],
});
