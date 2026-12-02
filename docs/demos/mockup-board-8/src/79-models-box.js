/* ============================================================
   Board 8, tab 9 (plan 109): the AI models box (opened from the Ollama tab), before and after tonight's fix
   (commit 4af884764, "the model list has room for a whole row"). A before/after, drawn after the fact.
   Real words, copied from the code at that commit:
     PullModelsModal.tsx: the header line, the list, the group title "Other installed (not in curated catalog)",
       the legend ("Dimmed: ... Red edge: too big for this Deck."), and where it sits (under the list before,
       after the last model inside the list now); PullModelsTableHeader.tsx (Pull, Model, Size, Good for, Deck fit,
       Try, Del); PullModelsFiltersStrip.tsx (the two switches, "Pick a word to narrow the list");
       PullModelsCustomTagEntry.tsx ("Type a name", "Model tag, e.g. llama3.2:3b", Pull, x);
       PullModelsTryOrder.tsx ("Try order for", Text, Pictures, Reset order, the saved line, the place and its
       two arrows); the rows from pullModelCatalog.ts (tags, sizes, Good for words, Deck fit stars) and
       pullModelLicencePill.ts (FOSS, Research only, Open weight). "31 models", "Installed 2 · 4.3 GB" and the
       nine words are what the Deck showed (plan109-M-PULL-*.png); the drawing lists 11 of the 31 rows.
   The window's heights (42.8 and 20.8 before, 69.1 and 67.1 now), the column-header row (25.6) and a row (34.7)
   are the fix's own numbers (PullModelsModal.listRoom.test.tsx and the commit message).
   How the list scrolls when the ring lands on a row, as drawn:
     before: Steam scrolls the button into view, then the old pass (pullModelsListClearance.ts) pulls the row's
       top out from under the column names, so its bottom is cut (17.2 of room for a 34.7 row);
     now: the pass keeps the row clear of the column names and of the bottom edge, and Down from the last model
       to Done scrolls the list to its end, so the colour key shows.
   Every name here starts with b8t9 / B8T9.
   ============================================================ */

const B8T9_ROW_H = 34.7;
const B8T9_HEAD_H = 25.6;
const B8T9_WIN = { before: { shut: 42.8, open: 20.8 }, now: { shut: 69.1, open: 67.1 } };
const B8T9_ALL4 = "Chat · Pictures · Screen text · Strategy";
const B8T9_MODELS = [
  { tag: "qwen2.5vl:3b", size: "3.2 GB", good: B8T9_ALL4, stars: 6, pill: "Research only", dim: true },
  { tag: "qwen3.5:4b", size: "3.4 GB", good: B8T9_ALL4, stars: 6, pill: "FOSS" },
  { tag: "gemma4:e2b-it-qat", size: "4.3 GB", good: B8T9_ALL4, stars: 6, pill: "FOSS", installed: true, pinned: true, place: 1 },
  { tag: "qwen3:4b", size: "2.5 GB", good: "Strategy · Chat", stars: 5, pill: "FOSS" },
  { tag: "qwen2.5:7b", size: "4.7 GB", good: "Chat · Strategy", stars: 5, pill: "FOSS" },
  { tag: "llava:7b", size: "4.7 GB", good: "Pictures · Screen text", stars: 4, pill: "FOSS" },
  { tag: "gemma4:latest", size: "9.6 GB", good: "Chat · Pictures", stars: 4, pill: "FOSS" },
  { tag: "gemma3:4b", size: "3.3 GB", good: "Chat · Pictures", stars: 4, pill: "Open weight", dim: true },
  { tag: "qwen3:1.7b", size: "1.4 GB", good: "Strategy · Chat", stars: 5, pill: "FOSS" },
  { tag: "gemma3:1b", size: "0.8 GB", good: "Chat", stars: 4, pill: "Open weight", dim: true },
];
const B8T9_OTHER = { tag: "nomic-embed-text:latest", size: "0.3 GB" };
const B8T9_WORDS = ["chat", "pictures", "strategy", "coding", "qwen", "gemma", "llama", "deepseek", "llava"];

function b8t9Legend() {
  return h("div", { class: "b8t9-legend" }, "Dimmed: your licence setting would not use it. ",
    h("i", {}, "Orange edge: slow on a Deck. Red edge: too big for this Deck."));
}

function b8t9Row(m, i) {
  const r = "b8t9-r" + i;
  const pill = h("span", { class: "b8t9-pill" + (m.pill === "FOSS" ? "" : " amber") }, m.pill);
  const tryCell = m.installed
    ? [h("span", { class: "b8t9-place" }, String(m.place)),
       h("button", { class: "b8t9-pbtn end", type: "button", "data-stop": "", "data-row": r, "aria-label": `Move ${m.tag} up` }, "▲"),
       h("button", { class: "b8t9-pbtn end", type: "button", "data-stop": "", "data-row": r, "aria-label": `Move ${m.tag} down` }, "▼")]
    : [];
  return h("div", { class: "b8t9-row data" + (m.installed ? " installed" : "") + (m.dim ? " dim" : ""), "data-tag": m.tag },
    h("div", { class: "b8t9-c pull" }, h("button", { class: "b8t9-slot" + (m.pinned ? " pinned" : ""), type: "button", "data-stop": "", "data-row": r, "data-start": i === 0 ? "" : null }, m.installed ? (m.pinned ? "★" : "☆") : "")),
    h("div", { class: "b8t9-c" }, h("span", { class: "b8t9-mline" }, h("span", { class: "b8t9-tag" }, m.tag), pill)),
    h("div", { class: "b8t9-c size" }, m.size),
    h("div", { class: "b8t9-c modes" }, m.good),
    h("div", { class: "b8t9-c stars" }, "★".repeat(m.stars)),
    h("div", { class: "b8t9-c try" }, ...tryCell),
    h("div", { class: "b8t9-c del" }, m.installed ? h("button", { class: "b8t9-x", type: "button", "data-stop": "", "data-row": r, "aria-label": "Remove from Deck" }, "X") : null));
}

function b8t9OtherRow(i) {
  const r = "b8t9-r" + i, m = B8T9_OTHER;
  return h("div", { class: "b8t9-row data installed", "data-tag": m.tag },
    h("div", { class: "b8t9-c pull" }, h("button", { class: "b8t9-slot", type: "button", "data-stop": "", "data-row": r }, "—")),
    h("div", { class: "b8t9-c" }, h("span", { class: "b8t9-mline" }, h("span", { class: "b8t9-tag" }, m.tag), h("span", {}))),
    h("div", { class: "b8t9-c size" }, m.size),
    h("div", { class: "b8t9-c modes" }, "Other"),
    h("div", { class: "b8t9-c stars" }, "—"),
    h("div", { class: "b8t9-c try" }, h("span", { class: "b8t9-place none" }, "—")),
    h("div", { class: "b8t9-c del" }, h("button", { class: "b8t9-x", type: "button", "data-stop": "", "data-row": r, "aria-label": "Remove from Deck" }, "X")));
}

/* kind: "before" (what the Deck showed) or "now" (landed tonight). ui: { read, nameBtn } under the drawing. */
function b8t9Panel(kind, ui) {
  const win = B8T9_WIN[kind];
  let open = false, last = null;
  const root = h("div", { class: "deck b8t9-deck b8t9-" + kind, tabindex: "0", role: "application",
    "aria-label": "Interactive mock-up of the AI models box. Arrow keys are the D-pad, Enter is A, Escape is B." });

  // the strip
  const sw = (t) => h("button", { class: "b8t9-sw", type: "button", "data-stop": "", "data-row": "b8t9-sw" }, t, h("span", { class: "b8t9-knob" }));
  const chipName = h("button", { class: "b8t9-chip", type: "button", "data-stop": "" }, "Type a name");
  const field = h("button", { class: "b8t9-field", type: "button", "data-stop": "", "data-row": "b8t9-f" }, "Model tag, e.g. llama3.2:3b");
  const closeX = h("button", { class: "b8t9-chip", type: "button", "data-stop": "", "data-row": "b8t9-f", "aria-label": "Close typing a model name by hand" }, "×");
  const frow = h("div", { class: "b8t9-frow" }, field,
    h("button", { class: "b8t9-chip", type: "button", "data-stop": "", "data-row": "b8t9-f" }, "Pull"), closeX);
  const find = h("div", { class: "b8t9-find" },
    h("div", { class: "b8t9-flabel" }, "Pick a word to narrow the list"),
    h("div", { class: "b8t9-words" }, ...B8T9_WORDS.map((w) => h("button", { class: "b8t9-word", type: "button", "data-stop": "", "data-row": "b8t9-w" }, w)),
      h("button", { class: "b8t9-word more", type: "button", "data-stop": "", "data-row": "b8t9-w" }, "4 more words ▾")),
    chipName);
  const strip = h("div", { class: "b8t9-strip" },
    h("div", { class: "b8t9-sws" }, sw("Fits this Deck"), sw("Open source only"), h("span", { class: "b8t9-count" }, "31 models")), find);
  const tryRow = h("div", { class: "b8t9-try" }, h("span", { class: "b8t9-trylabel" }, "Try order for"),
    h("button", { class: "b8t9-chip on", type: "button", "data-stop": "", "data-row": "b8t9-t" }, "Text"),
    h("button", { class: "b8t9-chip", type: "button", "data-stop": "", "data-row": "b8t9-t" }, "Pictures"),
    h("button", { class: "b8t9-chip", type: "button", "data-stop": "", "data-row": "b8t9-t" }, "Reset order"),
    h("span", { class: "b8t9-saved" }, "A place change is saved at once; Cancel does not undo it."));

  // the list
  const rows = B8T9_MODELS.map(b8t9Row);
  const other = b8t9OtherRow(rows.length);
  const allRows = [...rows, other];
  const head = h("div", { class: "b8t9-row head" }, h("div", { class: "b8t9-c" }, "Pull"), h("div", { class: "b8t9-c" }, "Model"), h("div", { class: "b8t9-c" }, "Size"),
    h("div", { class: "b8t9-c md" }, "Good for"), h("div", { class: "b8t9-c ft" }, "Deck fit"), h("div", { class: "b8t9-c" }, "Try"), h("div", { class: "b8t9-c" }, "Del"));
  const table = h("div", { class: "b8t9-table" }, head, h("div", {}, ...rows), h("div", {}, h("div", { class: "b8t9-group" }, "Other installed (not in curated catalog)"), other));
  const list = h("div", { class: "b8t9-list" }, table);
  const legend = b8t9Legend();
  const main = h("div", { class: "b8t9-main" }, strip, tryRow, list);
  const shell = h("div", { class: "b8t9-shell" },
    h("div", { class: "b8t9-head-line" }, h("span", {}, "Installed 2 · 4.3 GB"), h("span", {}, "Queue 0 · < 0.1 GB"), h("span", {}, "Live sizes")), main);
  if (kind === "now") list.append(legend); else shell.append(legend);
  const done = h("button", { class: "b8t9-fbtn", type: "button", "data-stop": "", "data-row": "b8t9-foot", "data-foot": "" }, "Done");
  const cancel = h("button", { class: "b8t9-fbtn", type: "button", "data-stop": "", "data-row": "b8t9-foot", "data-foot": "" }, "Cancel");
  const modal = h("div", { class: "b8t9-modal", role: "dialog" },
    h("div", { class: "b8t9-title" }, "AI models"),
    h("div", { class: "b8t9-adv-row" }, h("span", { class: "b8t9-adv" }, "Advanced ›")),
    shell, h("div", { class: "b8t9-footer" }, done, cancel));
  root.append(h("div", { class: "b8t9-screen" },
    h("div", { class: "b8t9-top" }, h("span", {}, "89%"), h("span", {}, "5:21 PM")),
    modal,
    h("div", { class: "b8t9-foot-bar" }, h("span", {}, "MENU"), h("span", {}, h("b", { class: "a" }, "A"), "SELECT", h("b", { class: "b" }, "B"), "BACK"))));

  const winH = () => (open ? win.open : win.shut);
  const setWin = () => { list.style.height = winH() + "px"; };
  setWin();

  /* Where the list scrolls when the ring lands on a row (see the file's header). */
  const maxScroll = () => Math.max(0, list.scrollHeight - list.clientHeight);
  function placeRow(row) {
    const top = row.offsetTop, bottom = top + B8T9_ROW_H, H = winH();
    let st = list.scrollTop;
    if (kind === "before") st = top - B8T9_HEAD_H;
    else if (top < st + B8T9_HEAD_H) st = Math.floor(top - B8T9_HEAD_H);
    else if (bottom > st + H) st = Math.ceil(bottom - H);
    list.scrollTop = Math.max(0, Math.min(maxScroll(), st));
  }
  function hiddenOf(row) {
    const st = list.scrollTop, H = winH();
    const top = row.offsetTop, bottom = top + B8T9_ROW_H;
    const visTop = st + Math.min(B8T9_HEAD_H, H), visBottom = st + H;
    const shown = Math.max(0, Math.min(bottom, visBottom) - Math.max(top, visTop));
    return B8T9_ROW_H - shown;
  }
  function keyLine() {
    if (kind === "before") return ["Colour key: ", h("b", {}, "under the list, always on screen"), "."];
    const st = list.scrollTop, top = legend.offsetTop, bottom = top + legend.offsetHeight;
    const seen = top < st + winH() - 2 && bottom > st + B8T9_HEAD_H + 2;
    return ["Colour key: ", h("b", {}, seen ? "in sight, after the last model" : "out of sight until the end of the list"), "."];
  }
  function report(el) {
    if (!ui.read) return;
    const row = el && el.closest(".b8t9-row");
    const what = [];
    if (row) {
      const i = allRows.indexOf(row), cut = hiddenOf(row);
      what.push("Ring on ", h("b", {}, row.dataset.tag), ` (row ${i + 1} of ${allRows.length}): `);
      if (cut < 1) what.push(h("span", { class: "whole" }, "the whole row shows."));
      else if (cut > B8T9_ROW_H - 1) what.push(h("span", { class: "cut" }, "none of the row shows."));
      else what.push(h("span", { class: "cut" }, `${Math.round(cut)} of its 35 points are cut off.`));
    } else if (el) what.push("Ring on ", h("b", {}, el.getAttribute("aria-label") || el.textContent.trim()), ". ");
    what.push(" The list's window is ", h("b", {}, `${winH()} points`), " tall. ", ...keyLine());
    ui.read.replaceChildren(...what);
  }
  root.addEventListener("ringmove", (e) => {
    const el = e.detail.el;
    const row = el.closest(".b8t9-row");
    if (row && list.contains(row)) placeRow(row);
    else if (kind === "now" && el.hasAttribute("data-foot") && last && other.contains(last)) list.scrollTop = maxScroll();
    last = el;
    report(el);
  });

  /* "Type a name": A opens the field row with the ring on the x; A on the x closes it, ring back on the chip. */
  const setOpen = (v) => {
    open = v;
    if (v) chipName.replaceWith(frow); else frow.replaceWith(chipName);
    setWin();
    if (ui.nameBtn) ui.nameBtn.textContent = v ? "Close “Type a name”" : "Open “Type a name”";
    const cur = Deck.current(root);
    const row = cur && cur.closest(".b8t9-row");
    if (row) { placeRow(row); report(cur); }
  };
  chipName.addEventListener("click", () => { setOpen(true); Deck.setRing(root, closeX, { scroll: false }); });
  closeX.addEventListener("click", () => { setOpen(false); Deck.setRing(root, chipName, { scroll: false }); });
  root.addEventListener("deckkey", (e) => {
    if (e.detail.key === "B" && open && frow.contains(e.detail.stop)) { e.preventDefault(); closeX.click(); }
  });

  root.b8t9 = {
    toggleName() {
      const cur = Deck.current(root);
      setOpen(!open);
      if (cur && !document.body.contains(cur)) Deck.setRing(root, open ? closeX : chipName, { scroll: false });
    },
    first: () => $(".b8t9-slot", root),
    report,
  };
  return root;
}

function b8t9Card(kind) {
  return () => {
    const holder = h("div", { class: "deck-swap" });
    const read = h("p", { class: "b8t9-read", "aria-live": "polite" });
    const nameBtn = h("button", { type: "button" }, "Open “Type a name”");
    const show = h("button", { type: "button", class: "go" }, "Show me: walk the ring down the list");
    const again = h("button", { type: "button" }, "Start again");
    let root = null, timer = null;
    const stopWalk = () => { if (timer) { clearInterval(timer); timer = null; } };
    const put = () => {
      stopWalk();
      root = b8t9Panel(kind, { read, nameBtn });
      nameBtn.textContent = "Open “Type a name”";
      holder.replaceChildren(root);
      setTimeout(() => { Deck.setRing(root, root.b8t9.first(), { scroll: false }); }, 0);
    };
    show.addEventListener("click", () => {
      stopWalk();
      Deck.activate(root);
      Deck.setRing(root, root.b8t9.first(), { scroll: false });
      let n = 0;
      timer = setInterval(() => {
        const cur = Deck.current(root);
        if (!cur || cur.hasAttribute("data-foot") || ++n > 20) { stopWalk(); return; }
        Deck.press(root, "Down");
      }, 900);
    });
    nameBtn.addEventListener("click", () => root && root.b8t9.toggleName());
    again.addEventListener("click", put);
    put();
    // The card's small tag says which pick a Like on this card means (this card only).
    setTimeout(() => {
      const tag = holder.closest(".opt") && holder.closest(".opt").querySelector(".opt-tag");
      if (tag) tag.textContent = kind === "now" ? "Like = Keep it as now" : "Like = Put it back";
    }, 0);
    const note = kind === "now"
      ? b8t9Note(h("b", {}, "Watch: "), "every row the ring lands on shows whole, with “Type a name” open too. The colour key comes into sight only at the end of the list, or when the ring goes down to Done.")
      : b8t9Note(h("b", {}, "Watch: "), "every row the ring lands on is cut, about half of it. Open “Type a name” and the window is smaller than the column names, so no row shows at all. The colour key under the list is always on screen.");
    return [holder, read, h("div", { class: "b8t9-ctl" }, show, nameBtn, again), note];
  };
}
const b8t9Note = (...t) => h("p", { class: "b8t9-note" }, ...t);

TABS.push({
  id: "p109-t9", n: 9, name: "The AI models box", stars: 1, wide: true,
  title: "Keep the colour key at the end of the list, or put it back under the list (rows cut again)?",
  today: [
    "Open the AI models box from the Ollama tab and move down the list. Before tonight's fix, the list's window was so short that the model row holding the ring was always half cut off. With “Type a name” open, no whole row showed at all.",
    "The fix gave the list more room, so the row with the ring now always shows whole. To make that room, the colour key (“Dimmed…, Orange edge…, Red edge…”) moved from under the list to after the last model, and a few small gaps got smaller.",
  ],
  deciding: [
    "The fix already landed, but it changed what you see, so it is drawn here for you to keep or undo.",
    "Putting only the colour key back under the list would leave a 52.8-point window: the row with the ring would be cut again, by about 8 points.",
    "Press Like on the card you want. Like on “Now” keeps it as now; Like on “Before” puts it back.",
  ],
  howto: "Both boxes are at the Deck's real size. The ring starts on the first model. Tap a box, then press Down (the arrow key, or ▼ on the pad at the bottom of the page) to walk the ring down the list; the line under the box says how much of that row shows. “Show me” walks it for you. “Open “Type a name”” opens the name row, as A on that button does.",
  options: [
    { id: "t9-before", label: "Before",
      title: "Before (what was on the Deck)",
      desc: "The list's window was 42.8 points tall, and the column names take 25.6 of that, so a 35-point row never fit. With “Type a name” open the window was 20.8 points. The colour key sat under the list.",
      build: b8t9Card("before") },
    { id: "t9-now", label: "Now",
      title: "Now (landed tonight)",
      desc: "The window is 69.1 points (67.1 with “Type a name” open), room for a whole row. The colour key is the last line inside the list. Gaps went from 6 to 4 points, and the open name field is 26 points tall instead of 46.",
      build: b8t9Card("now") },
  ],
});
