/* ============================================================
   Board 8, tab 4 (plan 109): the notes sheet opened from an answer. Pressable.
   Today's words are copied from the plugin:
     src/features/user-notes/NotesReadLine.tsx lines 73-78 and 175-177 ("Read 1 of your notes", a pin, "▸"); the
       line sits between the question and the answer (header, lines 4-11); A on it opens the sheet (141-144).
     src/features/user-notes/UserNotesSheet.tsx: the heading "Your notes" with a pin (194-197), the line under it
       (SHEET_SAY, line 35), one row per note, newest first, with its words, its game or "Every game", and a
       switch (202-231), a bin to remove it (232-249), the message line ("Removing…", "Removed. Ask won't read it
       again.", "You have no notes.", lines 36-38 and 253-255) and Close (256-271). A on a row flips its switch,
       A on the bin removes the note, B or Close closes and the ring goes back to the line.
     The switch's sizes and colours are the component's own (lines 40-69: 34 by 18, on #1a9fff, off #3b4552).
   New words (options A and B, marked with a dashed outline): "Read for this answer", "Your other notes",
   "Show all notes".
   The panel around it is the kit's (mainTab2's pieces: tabBar2, nameRow2, qBubble2, aBubble2, dock2).
   Every name here starts with b8t4 / B8T4 so it cannot clash with another tab's file; the look is 64-notes-sheet.css.
   ============================================================ */

const B8T4_SAY = "Ask reads the ones that are on, every time you ask about that game.";
const B8T4_EMPTY = "You have no notes.";
const B8T4_REMOVED = "Removed. Ask won't read it again.";
const B8T4_Q = "where do i go after the mantis lords";
const B8T4_A = [
  "Head on to the City of Tears through the door the lords open.",
  "Rest at the bench by the lift first. Leave the Soul Sanctum for later.",
];
/* newest first, as the sheet lists them; only the Hollow Knight note was read for this answer */
const B8T4_NOTES = [
  { id: "h1", text: "First run. Don't name bosses I haven't met.", game: "Hades", on: true },
  { id: "k1", text: "No spoilers past the City of Tears.", game: "Hollow Knight", on: true, read: true },
  { id: "h2", text: "I like sword builds.", game: "Hades", on: true },
];

/* the line above the answer */
function b8t4Line() {
  return h("button", { class: "b8t4-line", "data-stop": "", "data-start": "" },
    h("span", { class: "b8t4-pin", html: ICONS.pin }), h("span", {}, "Read 1 of your notes"), h("span", { class: "b8t4-chev" }, "▸"));
}

function b8t4Switch(on) { return h("span", { class: "b8t4-sw" + (on ? " on" : ""), "aria-hidden": "true" }); }

/* kind: "today" every note; "A" this answer's first, under two headings; "B" this answer's only, then Show all notes */
function b8t4Sheet(root, panel, kind, notes, line) {
  const behind = $$("[data-stop]", panel);
  for (const el of behind) { el.removeAttribute("data-stop"); el.setAttribute("data-b8t4-was", ""); }
  const list = h("div", { class: "b8t4-list" });
  const msg = h("div", { class: "b8t4-msg", "aria-live": "polite" }, "");
  const close = h("button", { class: "b8t4-btn b8t4-close", "data-stop": "" }, "Close");
  const sheet = h("div", { class: "q-sheet b8t4-sheet" },
    h("div", { class: "b8t4-head" }, h("span", { class: "b8t4-pin", html: ICONS.pin }), "Your notes"),
    h("div", { class: "b8t4-say" }, B8T4_SAY), list, msg, close);
  const modal = h("div", { class: "q-modal b8t4-modal" }, sheet);
  panel.append(modal);
  let all = kind !== "B";

  const shut = () => {
    modal.remove();
    root.removeEventListener("deckkey", onKey);
    for (const el of $$("[data-b8t4-was]", panel)) { el.removeAttribute("data-b8t4-was"); el.setAttribute("data-stop", ""); }
    Deck.setRing(root, line);
  };
  const onKey = (e) => { if (e.detail.key === "B") { e.preventDefault(); shut(); } };
  root.addEventListener("deckkey", onKey);
  close.addEventListener("click", shut);

  let shown = [];
  const row = (n) => {
    shown.push(n);
    const flip = h("button", { class: "b8t4-btn b8t4-row" + (n.on ? "" : " off"), "data-stop": "", "data-row": "b8t4-" + n.id },
      h("span", { class: "b8t4-words" }, h("span", {}, n.text), h("small", {}, n.game || "Every game")), b8t4Switch(n.on));
    const bin = h("button", { class: "b8t4-btn b8t4-bin", "data-stop": "", "data-row": "b8t4-" + n.id, "aria-label": "Remove note: " + n.text, html: ICONS2.trash });
    flip.addEventListener("click", () => { n.on = !n.on; msg.textContent = ""; draw(n.id); });
    /* the bin that held the ring is gone: land on the row now in its place, else the one before, else Close */
    bin.addEventListener("click", () => {
      const at = shown.indexOf(n);
      const rest = shown.filter((x) => x !== n);
      notes.splice(notes.indexOf(n), 1);
      msg.textContent = B8T4_REMOVED;
      const next = rest[Math.min(at, rest.length - 1)];
      draw(next ? next.id : "none");
    });
    return h("div", { class: "b8t4-pair" }, flip, bin);
  };
  const head = (t) => h("div", { class: "b8t4-sub b8t4-new" }, t);

  function draw(ringId) {
    shown = [];
    const kids = [];
    if (!notes.length) kids.push(h("div", { class: "b8t4-say" }, B8T4_EMPTY));
    else if (kind === "today") kids.push(...notes.map(row));
    else {
      const read = notes.filter((n) => n.read), rest = notes.filter((n) => !n.read);
      if (kind === "A") {
        if (read.length) kids.push(head("Read for this answer"), ...read.map(row));
        if (rest.length) kids.push(head("Your other notes"), ...rest.map(row));
      } else {
        kids.push(...read.map(row));
        if (all) kids.push(...rest.map(row));
        else if (rest.length) {
          const more = h("button", { class: "b8t4-btn b8t4-more b8t4-new", "data-stop": "" }, "Show all notes", h("span", { class: "b8t4-chev" }, "▸"));
          more.addEventListener("click", () => { all = true; msg.textContent = ""; draw(rest[0].id); });
          kids.push(more);
        }
      }
    }
    list.replaceChildren(...kids);
    const flipEl = ringId && $(`[data-row="b8t4-${ringId}"]`, list);
    const target = flipEl || (ringId === "none" ? close : ($("[data-stop]", list) || close));
    Deck.setRing(root, target);
  }
  draw(null);
}

function b8t4Panel(kind) {
  const holder = h("div", { style: "display:contents" });
  const root = deckFrame({ body: holder, header: false });
  const notes = B8T4_NOTES.map((n) => ({ ...n }));
  const sc = h("div", { class: "scroll k2-scroll b8t4-sc" });
  const line = b8t4Line();
  sc.append(qBubble2(B8T4_Q), line, aBubble2(B8T4_A));
  holder.append(tabBar2(0), nameRow2("Hollow Knight help", 1, 5), h("div", { class: "k2-gap" }), sc,
    dock2({ game: "Hollow Knight", chips: ["Charms for this fight", "Recommended controls"] }));
  const panel = $(".qam", root);
  line.addEventListener("click", () => { if (!$(".b8t4-modal", panel)) b8t4Sheet(root, panel, kind, notes, line); });
  const again = h("button", { type: "button", class: "b8t4-again" }, "Start again");
  again.addEventListener("click", () => {
    const m = $(".b8t4-modal", panel);
    if (m) Deck.press(root, "B");
    notes.splice(0, notes.length, ...B8T4_NOTES.map((n) => ({ ...n })));
    Deck.setRing(root, line);
  });
  return [root, h("div", { class: "b8t4-ctl" }, again,
    kind === "today" ? null : h("span", { class: "b8t4-key" }, "dashed outline: new words"))];
}

TABS.push({
  id: "p109-t4", n: 4, name: "Notes sheet", stars: 2,
  title: "The notes sheet opened from an answer",
  today: [
    "An answer that read one of your notes says so above it: “Read 1 of your notes ▸”.",
    "A on that line opens “Your notes”: every note you have kept, newest first, each with its switch and a bin to remove it. The note this answer read is not marked, so you look for it among the rest.",
  ],
  deciding: [
    "Should the sheet you open from an answer show every note, or start with the notes that answer read? It is asked because the line says “1”, then the sheet shows three.",
    "Each card is the same chat: you kept three notes, two for Hades and one for Hollow Knight, and this Hollow Knight answer read only the Hollow Knight one.",
  ],
  howto: "Tap a panel, then use the arrow keys as the D-pad: Enter is A, Escape is B. The ring starts on “Read 1 of your notes”: press A to open the sheet. In the sheet, A on a note flips its switch, A on the bin removes it, and B or Close closes it. Or use the pad at the bottom of the page. “Start again” puts the notes back.",
  options: [
    { id: "t4-today", label: "Today", today: true,
      title: "Every note, newest first",
      desc: "What the plugin does now. All three notes, the read one in the middle and not marked. Costs nothing new, but the note the line counted is hard to pick out.",
      build: () => b8t4Panel("today") },
    { id: "t4-A", label: "A",
      title: "Every note, the ones it read first",
      desc: "The same notes, with this answer's note at the top under a small heading, “Read for this answer”, then “Your other notes”. Two small headings take about 40 points of the sheet's height; no new stops.",
      build: () => b8t4Panel("A") },
    { id: "t4-B", label: "B",
      title: "Only the notes it read, then Show all notes",
      desc: "The sheet opens on the one note this answer read, with a last row, “Show all notes”, that adds the rest. The shortest sheet, but a note for another game takes one more press to reach. Adds one stop. B always closes the whole sheet.",
      build: () => b8t4Panel("B") },
  ],
});
