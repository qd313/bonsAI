/* ============================================================
   Board 7, tab 3 (plan 108e, end of round 2): what round 2 did, for someone who has never read a test report.
   Redrawn 2026-11-23 after "I have no idea what you are trying to show me there".
   Round 2 changed nothing in the plugin. It finished the test robot for the Deck: a small controller board in the Deck's
   dock, driven by this PC, that presses the Deck's buttons. The new part is the night run and its short morning page,
   and one command that films a check.
   The real words are in 74-ba108e-a-text.js (copied from the workshop's test-evidence folder), and so is the picture.
   "Checked on your Deck, 23 November" marks readings taken on the Deck that day (workshop evidence
   plan108e-P108E-NIGHT-RUN.json, -NIGHT-PUTBACK.json, -NIGHT-REFUSES.json, -FILM-WALK.json, -FILM-STILL.json).
   Every name here starts with b7e or B7E; the look is 64-ba108e.css.
   ============================================================ */

const B7E_CHECKED = "checked on your Deck, 23 November";
const B7E_CLEAN = "Clean night: 6 tabs walked, nothing hidden, nothing moved.";
const B7E_COMMAND = "node scripts/deck_overnight_run.mjs";

const b7eTag = (after) => h("span", { class: "b7e-tag" + (after ? " after" : "") }, after ? "After" : "Before");
const b7eChecked = () => h("span", { class: "b7e-meas" }, B7E_CHECKED);
const b7eLine = (cls, ...kids) => h("li", { class: "b7e-line" + (cls ? " " + cls : "") }, ...kids);

/* lines in, nodes out, for the report pages: "## " a heading, "- " a list item, "…" a gap, anything else a paragraph */
function b7eRender(lines) {
  const root = h("div", { class: "b7e-page" });
  let list = null;
  for (const line of lines) {
    if (line.startsWith("## ")) { list = null; root.append(h("h2", {}, line.slice(3))); continue; }
    if (line.startsWith("- ")) {
      if (!list) { list = h("ul", {}); root.append(list); }
      const m = /^\*\*([^*]+)\*\*(.*)$/.exec(line.slice(2));
      list.append(m ? h("li", {}, h("b", {}, m[1]), m[2]) : h("li", {}, line.slice(2)));
      continue;
    }
    list = null;
    if (line === "") continue;
    root.append(line === "…" ? h("p", { class: "b7e-gap" }, "…") : h("p", {}, line));
  }
  return root;
}

/* ---------- card 1: what this is ---------- */
function b7eWhatCard() {
  return () => [
    h("p", { class: "b7e-note", style: "margin-bottom:12px" }, "The test robot is a small controller board plugged into your Deck's dock. This PC drives it, and it presses the Deck's buttons for you. Round 2 gave it a night run."),
    h("div", { class: "b7e-strip" },
      h("div", { class: "b7e-stepbox" }, h("span", { class: "b7e-when" }, "Before bed"), h("span", { class: "b7e-big" }, "One command"), h("p", {}, "You type it on the PC. Then you go to bed.")),
      h("span", { class: "b7e-arrow", "aria-hidden": "true" }, "→"),
      h("div", { class: "b7e-stepbox" }, h("span", { class: "b7e-when" }, "Overnight"), h("span", { class: "b7e-big" }, "The robot works alone"),
        h("p", {}, "It walks every tab on your Deck, takes a picture of each, checks nothing is hidden, and puts your settings back.")),
      h("span", { class: "b7e-arrow", "aria-hidden": "true" }, "→"),
      h("div", { class: "b7e-stepbox" }, h("span", { class: "b7e-when" }, "Morning"), h("span", { class: "b7e-big" }, "One page"), h("p", {}, "Its first line tells you if anything needs a look."))),
  ];
}

/* ---------- card 2: the morning page ---------- */
function b7eMorningCard() {
  return () => {
    const before = b7eRender(B7E_OLD_LINES);
    before.append(h("p", { class: "b7e-gap" }, `…and ${B7E_OLD_MORE} more lines like this, with no answer`));

    const first = h("p", { class: "b7e-verdict" }, B7E_NEW_FIRST);
    const tabs = b7eRender(B7E_NEW_LINES);
    const clean = h("p", { class: "b7e-verdict clean" }, B7E_CLEAN);

    return [
      h("div", { class: "b7e-grid" },
        h("div", { class: "b7e-side" }, b7eTag(false),
          before,
          h("p", { class: "b7e-note" }, h("b", {}, "September's page. "), "It was 30 lines like these. Every one says “showed differences”. It never said if the night was good.")),
        h("div", { class: "b7e-side" }, b7eTag(true),
          first,
          tabs,
          h("p", { class: "b7e-note" }, h("b", {}, "Tonight's page, 23 November. "), "It starts with the answer, then gives one short block for each of the six tabs. (“The ring” is the outline that shows which button the D-pad is on.)"),
          h("p", { class: "b7e-note" }, "Three of those items are known and already tracked. Once they are marked as known, the first line reads:"),
          clean),
        h("figure", { class: "b7e-fig" }, b7eTag(true),
          h("img", { src: B7E_PICTURE, alt: "The Settings tab of bonsAI on the Deck, as the robot photographed it", width: "400", height: "250" }),
          h("figcaption", {}, "One of the six pictures the robot took that night"))),
    ];
  };
}

/* ---------- card 3: it never gets in your way ---------- */
function b7eWayCard() {
  return () => [
    h("p", { class: "b7e-note", style: "margin-bottom:10px" }, b7eChecked()),
    h("ul", { class: "b7e-lines" },
      b7eLine("", h("b", {}, "It will not start while you are playing a game, or while someone else is using the Deck."), " It says so in one sentence and presses nothing."),
      b7eLine("", h("b", {}, "It puts your settings and chats back exactly."), " They were compared before and after the night, and matched."),
      b7eLine("", h("b", {}, "It lets the Deck sleep again afterwards."), " It only keeps the Deck awake while it works.")),
  ];
}

/* ---------- card 4: films of a check ---------- */
function b7eFilmCard() {
  return () => [
    h("div", { class: "b7e-pair" },
      h("div", { class: "b7e-side" }, b7eTag(false),
        h("ul", { class: "b7e-lines" },
          b7eLine("bad", h("b", {}, "A recipe rebuilt by hand each time."), " It was easy to start pressing too early, and the press missed the film."))),
      h("div", { class: "b7e-side" }, b7eTag(true),
        h("ul", { class: "b7e-lines" },
          b7eLine("", h("b", {}, "One command."), " The film arrives with the time of each press."),
          b7eLine("", h("b", {}, "On a screen where nothing moves, it says so"), " instead of failing.")))),
  ];
}

/* ---------- card 5: what you can do with it ---------- */
function b7eUseCard() {
  return () => [
    h("ul", { class: "b7e-lines count" },
      b7eLine("plain", h("b", {}, "Run it any evening with one command."), " Type it in the bonsAI folder on the PC:",
        h("pre", { class: "b7e-term", style: "margin-top:8px" }, B7E_COMMAND)),
      b7eLine("plain", h("b", {}, "In the morning, read the first line."), " “Clean night” means there is nothing to do."),
      b7eLine("plain", h("b", {}, "If you ever want the robot to do nothing, set its safety stop."), " It stays stopped until you switch it back on.")),
  ];
}

TABS.push({
  id: "ba108e", n: 3, name: "108e: before and after", stars: 1, wide: true,
  title: "108e, round 2: before and after",
  today: [
    "Round 2 changed nothing in the plugin. It finished the test robot for the Deck: a small controller board in the dock that presses the Deck's buttons.",
    "The new part is a night run. You start it before bed. In the morning there is one short page, and its first line says if anything needs a look.",
  ],
  deciding: [
    "Nothing to pick on this tab: it only shows what changed. If something is unclear, leave a comment on that card.",
  ],
  howto: "Everything works by tap. The cards are pictures. Leave a comment on any card with the box under it.",
  options: [
    { id: "what", label: "1", title: "1. What this is",
      desc: "A robot presses your Deck's buttons while you sleep, and leaves you one page.",
      build: b7eWhatCard() },
    { id: "page", label: "2", title: "2. The morning page",
      desc: "Before, a page of 30 lines that never said if the night was good. Now, the first line says it.",
      build: b7eMorningCard() },
    { id: "way", label: "3", title: "3. It never gets in your way",
      desc: "It will not start over a game, and it puts everything back.",
      build: b7eWayCard() },
    { id: "film", label: "4", title: "4. Films of a check",
      desc: "One command films a check while the robot presses, for the checks page.",
      build: b7eFilmCard() },
    { id: "use", label: "5", title: "5. What you can do with it",
      desc: "One command in the evening, one line to read in the morning.",
      build: b7eUseCard() },
  ],
});
