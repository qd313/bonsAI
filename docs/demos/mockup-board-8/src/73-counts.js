/* ============================================================
   Board 8, tab 3 (plan 109): two counts that can mislead. Stills only.
   Call one, the "From the notes" block under an answer. Today's words and look are copied from
     src/features/knowledge-library/buildKbNotesBlockElement.tsx: the header (lines 118-122, 424, 490-520: the
     first note's name in bold, "(+N more)", the arrow, and the source phrase on its own line under it), the
     source phrase for a wiki (lines 47-76: "From the Cyberpunk wiki"), the block's colours (lines 459-520).
     The count is of the notes the answer used (kbNotesToShow, kbNoteUsedByAnswer.ts). The block sits under the
     reply row ("Helpful", "Not really", "Show details": buildReplyActionsElement tests; MainTabChatTranscript
     .tsx line ~1386). Show details' knowledge card titles each note "<game> — <note name>"
     (contextChipsFromSnapshot.ts line ~98); the panel itself is drawn simply here.
   Call two, the chat's name row. Words from src/features/chats/title/ChatTitleView.tsx lines 70-72
     ("chat N of M", "not saved yet") and useChatTitlePublisher.ts lines 64-89 (the count is every saved chat;
     "not saved yet" only for an empty chat still called "New chat"). The + makes a real chat at once
     (useStartNewChat.tsx, useChatSlots.ts createSlot); an empty "New chat" is removed when you move away from it
     (sweepIfNeverUsed). With a game running the new chat is named after the game (chat_slot_service.py
     heuristic_slot_label), so it is neither "not saved yet" nor removed.
   Every name here starts with b8t3 / B8T3 so it cannot clash with another tab's file; the look is 63-counts.css.
   ============================================================ */

const B8T3_Q = "how do i get past the netrunner in the warehouse";
const B8T3_A = [
  "Hit the turret with Short Circuit first, then use Overheat on the netrunner before she uploads.",
  "If you run out of RAM, a better cyberdeck lets you chain both.",
];
const B8T3_NEW = "dashed outline: new words";

/* the reply row under an answer */
function b8t3Reply() {
  return h("div", { class: "b8t3-reply" },
    h("span", { class: "b8t3-pill" }, h("span", { class: "b8t3-ico", html: ICONS.up }), "Helpful"),
    h("span", { class: "b8t3-pill" }, h("span", { class: "b8t3-ico", html: ICONS.down }), "Not really"),
    h("span", { class: "b8t3-det" }, "Show details"));
}

/* the gold "From the notes" block, closed: name (+N more) ▸, then the source on its own line */
function b8t3Block({ name = "Quickhacks", extra = 1, source = "From the Cyberpunk wiki", tail = null } = {}) {
  return h("div", { class: "b8t3-kb" },
    h("div", { class: "b8t3-kb-h" },
      h("div", { class: "b8t3-kb-r1" },
        h("span", { class: "b8t3-kb-nm" }, h("b", {}, name),
          extra > 0 ? h("span", { class: "b8t3-kb-ct" }, `(+${extra} more)`) : null,
          tail ? h("span", { class: "b8t3-kb-ct b8t3-new" }, tail) : null),
        h("span", { class: "b8t3-kb-chev" }, "▸")),
      h("div", { class: "b8t3-kb-src" }, source)));
}

/* Show details, open on the knowledge card: every note that was handed over (drawn simply) */
function b8t3Details() {
  return h("div", { class: "b8t3-details" },
    h("div", { class: "b8t3-det-h" }, "Show details · knowledge card"),
    h("ul", {}, ...["Quickhacks", "Cyberdeck", "Monowire"].map((n) => h("li", {}, "Cyberpunk 2077 — " + n))));
}

/* the foot of an answer: its last lines, the reply row, then whatever follows */
function b8t3AnswerFoot(after, height) {
  const sc = h("div", { class: "scroll k2-scroll b8t3-sc" },
    qBubble2(B8T3_Q, { stop: false }),
    aBubble2(B8T3_A, { stopEach: false }),
    b8t3Reply(),
    ...[].concat(after));
  return deckFrame({ body: sc, header: false, height });
}

function b8t3Note(text, cls = "") { return h("p", { class: "b8t3-note " + cls }, text); }

/* ---------- call two: the chat's name row ---------- */
/* the kit's nameRow2 with any small line under the name (its own always reads "chat N of M") */
function b8t3NameRow(name, sub) {
  const nm = h("span", { class: "k2-cname" },
    h("span", { class: "k2-nm" }, h("b", {}, name), h("i", { class: "k2-car", html: ICONS2.down })),
    h("span", { class: "k2-sub" }, h("span", { class: "k2-key" }, "LT"), sub, h("span", { class: "k2-key" }, "RT")));
  return h("div", { class: "k2-namerow" }, h("span", { class: "k2-back", html: ICONS2.back }), h("span", { class: "k2-plus", html: ICONS2.plus }),
    h("span", { class: "k2-cpill" }, nm), h("span", { class: "k2-trash", html: ICONS2.bin }));
}

/* one moment: what happened, then the top of the panel at that moment */
function b8t3Moment(step, said, name, sub, { warn = false, newWords = false } = {}) {
  const row = b8t3NameRow(name, sub);
  if (warn) row.classList.add("b8t3-warn");
  if (newWords) $(".k2-sub", row).classList.add("b8t3-new");
  return h("div", { class: "b8t3-moment" },
    h("p", { class: "b8t3-cap" }, h("b", {}, step), " ", said),
    h("div", { class: "qam b8t3-strip" }, tabBar2(0), row));
}

function b8t3Moments(list) {
  return h("div", { class: "deck b8t3-moments" }, ...list.map((m) => b8t3Moment(...m)));
}

TABS.push({
  id: "p109-t3", n: 3, name: "Two counts", stars: 2,
  title: "Two counts that can mislead",
  today: [
    "Under an answer, the gold notes block reads “Quickhacks (+1 more)” even when three notes were handed to the AI. It counts the notes the answer used, not the ones it was given. That was your rule (24 September).",
    "After you press + for a new chat, the chats are counted with the empty new one in them. Move back to your last chat and it reads “chat 2 of 7” for a moment, then “chat 1 of 6” once the empty chat is cleared away.",
  ],
  deciding: [
    "Both counts are working as built, but each can read wrong to someone who does not know the rule. Should either say more, or count differently?",
    "Call one: the notes block (three cards). Call two: the chat count by the chat's name (two cards).",
  ],
  howto: "Nothing to press on this tab: each card is a still drawing at true size. Words with a dashed outline are new; everything else is the plugin's own.",
  options: [
    { id: "t3-today", label: "Today", today: true, group: "notes",
      groupTitle: "Call one: the notes block under an answer (three notes were handed over, the answer used two)",
      title: "Counts the notes the answer used",
      desc: "What the plugin does now. Three notes were handed to the AI: Quickhacks, Cyberdeck and Monowire. The answer used two, so the block reads “Quickhacks (+1 more)”.",
      build: () => [b8t3AnswerFoot(b8t3Block(), 214),
        b8t3Note("Open the block and it shows the two notes the answer used. Show details still lists all three.")] },
    { id: "t3-A", label: "A", group: "notes",
      title: "Also say how many were handed over",
      desc: "The same line, with “· 2 of 3 used” after the count, so it says plainly that one note went unused. The line is longer: on a long note name, the name is cut short sooner.",
      build: () => [b8t3AnswerFoot(b8t3Block({ tail: "· 2 of 3 used" }), 214),
        b8t3Note(B8T3_NEW, "b8t3-key")] },
    { id: "t3-B", label: "B", group: "notes",
      title: "Leave the line; all three are in Show details",
      desc: "No change to the block. Someone who wants to see every note handed over opens Show details, which already lists all three, as today. Costs nothing; only someone who opens Show details learns of the third note.",
      build: () => [b8t3AnswerFoot([b8t3Block(), b8t3Details()], 270),
        b8t3Note("Show details is drawn simply here: it is the plugin's own panel, unchanged.")] },

    { id: "t3-c-today", label: "Today", today: true, group: "chat",
      groupTitle: "Call two: the chat count by the chat's name, before and after +",
      title: "The empty new chat is counted",
      desc: "What the plugin does now. The new chat itself reads “not saved yet”, but it is in the count. Go back to your last chat and the count is one too many until the empty chat is cleared away.",
      build: () => [b8t3Moments([
        ["1.", "Before: your last chat, the newest of six.", "Hollow Knight help", "chat 1 of 6"],
        ["2.", "Press +. A new, empty chat opens.", "New chat", "not saved yet"],
        ["3.", "Move back to your last chat. For a moment it counts the empty one (we drew the yellow box):", "Hollow Knight help", "chat 2 of 7", { warn: true }],
        ["4.", "Then the empty chat is cleared away:", "Hollow Knight help", "chat 1 of 6"],
      ]), b8t3Note("With a game running, + names the new chat after the game. Then step 2 already reads “chat 1 of 7”, and the empty chat is kept, not cleared away, until you delete it.")] },
    { id: "t3-c-A", label: "A", group: "chat",
      title: "Count only chats that hold a question",
      desc: "A new empty chat reads “not saved yet” with no number, as now, and it is never in the count. The count never jumps. The same goes for an empty chat named after a game.",
      build: () => [b8t3Moments([
        ["1.", "Before: your last chat, the newest of six.", "Hollow Knight help", "chat 1 of 6"],
        ["2.", "Press +. A new, empty chat opens.", "New chat", "not saved yet"],
        ["3.", "Move back to your last chat:", "Hollow Knight help", "chat 1 of 6"],
        ["4.", "With a game running, + names the new chat after the game. It too reads:", "Hollow Knight", "not saved yet", { newWords: true }],
      ]), b8t3Note(B8T3_NEW, "b8t3-key")] },
  ],
});
