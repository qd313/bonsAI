/* ============================================================
   Board 7, tab 3 (plan 108e, end of round 2): what round 2 changed, as a person notices it.
   Drawn 2026-11-23. Nothing in the plugin changed: what changed is the night run's morning page, how a night starts
   and refuses, and the film command. Every report page and every sentence the commands print is copied, not retyped:
     the two report pages                        74-ba108e-a-text.js (copied from the workshop's test-evidence folder)
     the verdict of a night with nothing new     scripts/lib/deckNightlySet.mjs:490
     the "Known, not counted" lines              scripts/lib/deckNightReport.mjs:149 and :174, with the words the shipped
                                                  night list (scripts/deck_nightly_set.json) gives each known item
     the three refusals                          scripts/lib/deckOvernightRun.mjs:170-172, prefixed as deckNightlySet.mjs:464
     the "not finished" page                     scripts/lib/deckNightReport.mjs:418
     the still-screen sentence                   scripts/lib/deckFilm.mjs:68
   "Measured" marks a reading taken on the Deck on 23 November (workshop evidence plan108e-P108E-NIGHT-RUN.json,
   -NIGHT-PUTBACK.json, -NIGHT-REFUSES.json, -FILM-WALK.json, -FILM-WALK-film.json, -FILM-STILL.json, -WAKE-ROUTES.json).
   The pair, steps, note and "measured" looks are tab 2's (.b7b-*); every name here starts with b7e or B7E.
   ============================================================ */

const B7E_MEASURED = "measured on the Deck, 23 November";
const B7E_VERDICT_CLEAN = "Clean night: 6 tabs walked, nothing hidden, nothing moved.";
/* what each known item reads like on the page once the night list names it (deckNightReport.mjs:149, :174) */
const B7E_KNOWN_LOOK = (name) => `- Known, not counted: "${name}": it is pressed against the edge of the panel (a row of game buttons that scrolls sideways; the last one shown is cut at the edge on purpose; tracked by P108E-NIGHT-RUN).`;
const B7E_KNOWN_NAMELESS = (box) => `- Known, not counted: a control with no name the rig can read, about ${box} (two parts of the chat the rig cannot read a name for; filed as a one-star bug, 2026-11-24; tracked by P108E-NIGHT-RUN).`;
const B7E_REJUDGED = [
  "## The Search tab",
  "…",
  "The look check found nothing new.",
  B7E_KNOWN_LOOK("Doom 64: Retribution"),
  B7E_KNOWN_LOOK("God of War"),
  "",
  "## The bonsAI tab",
  "…",
  "The ring rested on 13 controls.",
  "Nothing was hidden, looped or left without a name.",
  B7E_KNOWN_NAMELESS("x 86, y 109, 245 wide and 29 high"),
  B7E_KNOWN_NAMELESS("x 63, y 127, 245 wide and 225 high"),
  "…",
];
const B7E_REFUSALS = [
  "Did not start: A game is running. The night run never starts over a game. Nothing was pressed.",
  "Did not start: Another session is driving the Deck. Nothing was pressed.",
  "Did not start: The safety stop is set. Only the maintainer re-arms it. Nothing was pressed.",
];
const B7E_STILL = "Nothing on the screen moved, so the Deck sent no frames. No film was made.";
const B7E_NOT_FINISHED = "Night started at …, not finished. The Deck may still hold the awake lock and changed settings.";

/* ---------- a report page, drawn as the clean document it is ---------- */
/* inline marks in the files: **bold** and `code`. Everything else is text as it is. */
function b7eInline(text) {
  const out = [];
  const re = /\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(m[1] != null ? h("b", {}, m[1]) : h("code", {}, m[2]));
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
/* lines in, nodes out: "# " is the title, "## " a heading, "- " a list item, "…" a gap line, anything else a paragraph.
   With fold (a pattern) set, a heading it matches turns its block into a tappable section, open if listed in open. */
function b7eRender(lines, { fold = null, open = [] } = {}) {
  const root = h("div", { class: "b7e-page" });
  let target = root, list = null;
  const closeList = () => { list = null; };
  for (const line of lines) {
    if (line.startsWith("## ") && fold && fold.test(line.slice(3))) {
      closeList();
      const body = h("div", {});
      const det = h("details", {}, h("summary", {}, line.slice(3)), body);
      if (open.includes(line.slice(3))) det.open = true;
      root.append(det);
      target = body;
      continue;
    }
    if (line.startsWith("## ")) { closeList(); target = root; target.append(h("h2", {}, line.slice(3))); continue; }
    if (line.startsWith("# ")) { closeList(); target = root; target.append(h("h1", {}, line.slice(2))); continue; }
    if (line.startsWith("- ")) {
      if (!list) { list = h("ul", {}); target.append(list); }
      list.append(h("li", {}, ...b7eInline(line.slice(2))));
      continue;
    }
    closeList();
    if (line === "") continue;
    target.append(line === "…" ? h("p", { class: "b7e-gap" }, "…") : h("p", {}, ...b7eInline(line)));
  }
  return root;
}
const b7eTerm = (...parts) => h("pre", { class: "b7e-term" }, ...parts);
const b7eSpan = (cls, text) => h("span", { class: cls }, text);
const b7eMeas = () => h("span", { class: "b7b-meas" }, B7E_MEASURED);

/* ---------- card 1: the morning page ---------- */
function b7eMorningCard() {
  return () => {
    const before = b7eRender(B7E_OLD_PAGE);
    before.append(h("p", { class: "b7e-gap" }, `… ${B7E_OLD_TOTAL - B7E_OLD_SHOWN} more like this`));

    const tonight = b7eRender(B7E_NEW_PAGE.slice(2), { fold: /^The (Search|bonsAI|Ollama|Settings|Permissions|About) tab$/, open: ["The Search tab", "The bonsAI tab"] });
    /* the first line of the file, as a banner, then the rest as the document */
    tonight.prepend(h("p", { class: "b7e-verdict" }, B7E_NEW_PAGE[0]));
    const after = h("div", {}, tonight, h("p", { class: "b7e-tapnote" }, "Tap a tab's name to open or close it. The Search and bonsAI tabs are the two with something to look at."));

    const rejudged = h("div", { class: "b7e-rejudge" },
      h("p", { class: "b7e-cap" }, h("b", {}, "The same night, judged again"), " with the list of things already known. The page now opens with this line instead:"),
      (() => { const r = b7eRender(B7E_REJUDGED); r.prepend(h("p", { class: "b7e-verdict clean" }, B7E_VERDICT_CLEAN)); return r; })(),
      h("p", { class: "b7e-cap" }, "Four things are named as ", h("b", {}, "Known, not counted"), ": two game buttons on the Search tab, and two parts of the chat on the bonsAI tab. Anything not on the list still turns the night red."));

    return [
      h("div", { class: "b7b-pair" },
        h("div", { class: "b7b-side" }, b7bTag(false),
          before,
          h("p", { class: "b7b-note" }, "The first night, 26 September: the top of the page and its first five lines. Every one of the 30 says it “showed differences”, in the rig's words, and the page never says whether the night was good.")),
        h("div", { class: "b7b-side" }, b7bTag(true),
          after,
          h("p", { class: "b7b-note" }, "Tonight's run, 23 November, the whole page. It opens with a verdict, then one block per tab: what was reached, how many controls the ring rested on, a picture, what the look check found. The words are the page's own."))),
      rejudged,
    ];
  };
}

/* ---------- card 2: starting a night ---------- */
function b7eStartCard() {
  return () => [
    h("div", { class: "b7b-pair" },
      h("div", { class: "b7b-side" }, b7bTag(false), h("ol", { class: "b7b-steps" },
        b7bStep("bad", h("b", {}, "It held the Deck awake for two hours,"), " and never let go. A hold left over an idle Deck is what left Steam's sleep message stuck on 3 November, until a hand cleared it."),
        b7bStep("bad", h("b", {}, "It saved no settings"), " before it started, so there was nothing to put back."),
        b7bStep("bad", h("b", {}, "It did not look for a running game or another session."), " It just started pressing."))),
      h("div", { class: "b7b-side" }, b7bTag(true),
        h("p", { class: "b7b-note" }, h("b", {}, "It checks first. "), "If it may not start, it says so in one plain sentence and presses nothing:"),
        b7eTerm(...B7E_REFUSALS.flatMap((l, i) => [i ? "\n" : "", b7eSpan("bad", l)])),
        h("ol", { class: "b7b-steps" },
          b7bStep("good", h("b", {}, "When it runs,"), " it holds the Deck awake only for its time limit plus ten minutes (45 + 10 = 55 minutes tonight), saves the settings first, and puts them back at the end."),
          b7bStep("good", h("b", {}, "Until it ends,"), " the morning page says:", b7eTerm(b7eSpan("dim", B7E_NOT_FINISHED)))))),
    h("div", { class: "b7b-side" },
      h("p", { class: "b7b-note" }, h("b", {}, "What the Deck showed. "), b7eMeas()),
      h("ul", { class: "b7e-list" },
        h("li", {}, h("b", {}, "The night took 4 minutes"), " (the limit was 45), from 19:21 to 19:25, and ended by itself."),
        h("li", {}, h("b", {}, "Afterwards the settings and the chats matched exactly."), " The settings folder, the list of chats and every chat's words were compared before and after the night, and again after the film tests: all the same. No game was left running and the awake hold was gone."),
        h("li", {}, h("b", {}, "Two refusals were staged, and both pressed nothing:"), " one with a game running, one with another session driving the Deck."),
        h("li", {}, h("b", {}, "Two refusals were not tried on the Deck:"), " the safety stop, which was not staged, and a board port that would not open, which could not be: there was no safe way to hold the port."),
        h("li", {}, h("b", {}, "One half is unread:"), " whether test chips were left pinned on the Main screen. Their words were hidden by an animation when it looked."))),
  ];
}

/* ---------- card 3: films of a check ---------- */
function b7eFilmCard() {
  return () => [
    h("div", { class: "b7b-pair" },
      h("div", { class: "b7b-side" }, b7bTag(false), h("ol", { class: "b7b-steps" },
        b7bStep("bad", h("b", {}, "A hand recipe, rebuilt in every runbook:"), " start a script in the background, wait for the recorder, then press."),
        b7bStep("bad", h("b", {}, "The wait was a guess."), " Press too early and a press could fall outside the film."),
        b7bStep("bad", h("b", {}, "A screen where nothing moved counted as a plain failure."), " Nothing told you it was only a still screen."))),
      h("div", { class: "b7b-side" }, b7bTag(true),
        h("p", { class: "b7b-note" }, h("b", {}, "One command. "), "It prints ", h("b", {}, "READY"), " the moment the recorder runs. You press from that line on."),
        b7eTerm(b7eSpan("cmd", "node scripts/deck_film_check.mjs --plan 108e --row P108E-FILM-WALK --seconds 60"), b7eSpan("out", "READY 2026-11-24T00:28:15.999Z")),
        h("ol", { class: "b7b-steps" },
          b7bStep("good", h("b", {}, "It files the film"), " under the check's own name, with a small note beside it giving each press's time."),
          b7bStep("good", h("b", {}, "On a still screen it says so,"), " and it is an answer, not a failure:", b7eTerm(b7eSpan("bad", B7E_STILL))),
          b7bStep("good", h("b", {}, "A take that makes no film"), " (stopped by hand, a still screen, a failure) is cleaned up: the unfinished recording and its two small notes files are removed from the Deck's memory disk.")))),
    h("div", { class: "b7b-side" },
      h("p", { class: "b7b-note" }, h("b", {}, "What the Deck showed. "), b7eMeas()),
      h("ul", { class: "b7e-list" },
        h("li", {}, h("b", {}, "A ten-press walk was filmed with every press inside the film's window."), " The window ran 68.7 seconds, from READY to the end; the first press came 2.4 seconds in and the last 21.3 seconds in. The film is 60 seconds long (about 2.2 MB)."),
        h("li", {}, h("b", {}, "The still About tab gave that sentence,"), " no film was made, and the Deck's memory disk was cleaned."))),
  ];
}

/* ---------- card 4: what the night may do on the Deck ---------- */
function b7eMayCard() {
  return () => [
    h("div", { class: "b7e-trio" },
      h("div", { class: "b7b-side" }, h("span", { class: "b7e-tag2 today" }, "Today"),
        h("ul", { class: "b7e-list" },
          h("li", {}, h("b", {}, "Walk the six tabs.")),
          h("li", {}, h("b", {}, "Take a picture"), " of each."),
          h("li", {}, h("b", {}, "Run the look check.")),
          h("li", {}, h("b", {}, "Replay only walks named as safe.")))),
      h("div", { class: "b7b-side" }, h("span", { class: "b7e-tag2 later" }, "Allowed for later"),
        h("p", { class: "b7b-note" }, "You said yes to each of these. Each one needs a backup first and a checked put-back."),
        h("ul", { class: "b7e-list" },
          h("li", {}, h("b", {}, "Start or close a game.")),
          h("li", {}, h("b", {}, "Touch chats.")),
          h("li", {}, h("b", {}, "Clear data.")),
          h("li", {}, h("b", {}, "Change models.")),
          h("li", {}, h("b", {}, "Run first-time setup.")))),
      h("div", { class: "b7b-side" }, h("span", { class: "b7e-tag2 not" }, "Not yet"),
        h("ul", { class: "b7e-list" },
          h("li", {}, h("b", {}, "Waking a sleeping Deck.")),
          h("li", {}, "The timer wake works: the Deck came back by itself after about 2 minutes, with the ring where it was.", b7eMeas()),
          h("li", {}, "A network wake needs a cable. The Deck's wired socket reads down, so it has nowhere to send the wake."),
          h("li", {}, "A small board program is the next way to try.")))),
  ];
}

TABS.push({
  id: "ba108e", n: 3, name: "108e: before and after", stars: 1, wide: true,
  title: "108e, round 2: before and after",
  today: [
    "Round 2 of plan 108e finished the controller test rig. Nothing in the plugin changed. What changed is the night run's morning page, how a night starts and when it refuses, and the film command.",
    "Every report page and every sentence on these cards is copied from the real files. Numbers marked “measured” come from the Deck on 23 November.",
  ],
  deciding: [
    "Nothing to pick on this tab: it shows what changed. If something looks wrong or should change, leave a comment on that card.",
  ],
  howto: "Everything works by tap. On card 1, tap a tab's name on the new page to open or close it. The other cards are pictures.",
  options: [
    { id: "page", label: "1", title: "1. The morning page",
      desc: "What you notice: the page opens with a verdict and shows tab by tab what the night saw. Before, it listed 30 “differences” and never said whether the night was good.",
      build: b7eMorningCard() },
    { id: "start", label: "2", title: "2. Starting a night",
      desc: "What you notice: a night will not start over a game or another session, and it says why in one sentence. It no longer holds the Deck awake for two hours, and it puts your settings back.",
      build: b7eStartCard() },
    { id: "film", label: "3", title: "3. Films of a check",
      desc: "What you notice: one command makes the film, tells you when to start pressing, and files it. A still screen gets a plain answer, not a failure.",
      build: b7eFilmCard() },
    { id: "may", label: "4", title: "4. What the night may do on the Deck, and what comes later",
      desc: "What you notice: the night only looks today. Starting games, touching chats and the rest are allowed later, with a backup first. Waking a sleeping Deck is not there yet.",
      build: b7eMayCard() },
  ],
});
