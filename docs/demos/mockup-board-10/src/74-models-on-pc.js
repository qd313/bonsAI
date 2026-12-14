/* ============================================================
   Board 10, tab 4 (plan 111): the AI models box when "where the AI runs" is set to a PC.
     i1  the box's top line reads "Installed 2 · 4.3 GB", the Deck's own two models; the PC's models sit in an
         "On the PC" group after the Deck's rows, out of sight until you scroll.
   Words copied from the code (experimental, f8bb8a102, 2026-12-14):
     "Installed N · X GB", "Queue N · X GB",   src/features/models/pull-box/PullModelsModal.tsx (the header line)
       "Offline sizes"
     "On the PC", the PC row (Pull reads "PC",  PullModelsTryOrder.tsx (pcGroup), PullModelsPcRow.tsx
       no star, no X, place and ▲ ▼)
     "These places are for the PC the AI runs   PullModelsTryOrder.tsx (bar: the saved line), and its hidden-count line
       on; Pull and Remove act on this Deck."
     "Other installed (not in curated          the table's section title (board 8, tab 9's copy of PullModelsModal.tsx)
       catalog)", the column names, the legend
     the switches, "Pick a word …", the words  PullModelsFiltersStrip.tsx, as the Deck showed them
     licence pills, Good for words, stars      pullModelLicencePill.ts, pullModelCatalog.ts (formatPullModelTagsPlain,
                                               formatGtaStars, formatSizeGb)
   From the Deck's picture (workshop test-evidence/screenshots/plan109-P109-P-AI-ON-PC-01-models-box.png, 2026-12-01):
   "Installed 2 · 4.3 GB", "Queue 0 · < 0.1 GB", "Offline sizes", "44 models", "3 models in the order are hidden by
   the filters…", gemma4:e2b-it-qat first with an empty star, the list's window of 52 points. The PC had 32 models.
   Examples, not from the code: which 14 catalog rows the Deck's table holds, the PC's 32 model names and sizes, and
   their places in the order. The rows are drawn so the counts add up to the picture's 44 (15 Deck rows, 29 PC rows,
   3 of the PC's hidden by "Open source only").
   New words, not in the code: option A's "Installed on this Deck" and "On the PC 32 · … GB"; option B's group title
   "On this Deck".
   Every name here starts with im / IM so it cannot clash with another tab's file.
   ============================================================ */

const IM_ALL4 = "Chat · Pictures · Screen text · Strategy";
/* the Deck's table, as the box draws it with the AI on a PC: no places, the star and X only on installed rows */
const IM_DECK = [
  { tag: "gemma4:e2b-it-qat", gb: 4.3, good: IM_ALL4, stars: 6, pill: "FOSS", installed: true },
  { tag: "qwen2.5vl:3b", gb: 3.2, good: IM_ALL4, stars: 6, pill: "Research only", dim: true },
  { tag: "qwen3.5:4b", gb: 3.4, good: IM_ALL4, stars: 6, pill: "FOSS" },
  { tag: "qwen3:4b", gb: 2.5, good: "Strategy · Chat", stars: 5, pill: "FOSS" },
  { tag: "qwen2.5:7b", gb: 4.7, good: "Chat · Strategy", stars: 5, pill: "FOSS" },
  { tag: "llava:7b", gb: 4.7, good: "Pictures · Screen text", stars: 4, pill: "FOSS" },
  { tag: "gemma4:latest", gb: 9.6, good: "Chat · Pictures", stars: 4, pill: "FOSS" },
  { tag: "gemma3:4b", gb: 3.3, good: "Chat · Pictures", stars: 4, pill: "Open weight", dim: true },
  { tag: "qwen3:1.7b", gb: 1.4, good: "Strategy · Chat", stars: 5, pill: "FOSS" },
  { tag: "gemma3:1b", gb: 0.8, good: "Chat", stars: 4, pill: "Open weight", dim: true },
  { tag: "qwen2.5:3b", gb: 1.9, good: "Chat", stars: 5, pill: "Research only", dim: true },
  { tag: "qwen2.5:1.5b", gb: 1.0, good: "Chat", stars: 3, pill: "FOSS" },
  { tag: "llama3.2:3b", gb: 2.0, good: "Chat", stars: 5, pill: "Open weight", dim: true },
  { tag: "llama3.2:1b", gb: 1.3, good: "Chat", stars: 5, pill: "Open weight", dim: true },
];
const IM_OTHER = { tag: "nomic-embed-text:latest", gb: 0.3 };
/* the PC's 32 models (an example): catalog ones carry the catalog's words; `hide` = outside "Open source only" */
const IM_PC = [
  ["gemma4:e2b-it-qat", 4.3, IM_ALL4, 6], ["gemma4:e4b-it-qat", 6.1, IM_ALL4, 4], ["gemma4:12b-it-qat", 7.2, IM_ALL4, 3],
  ["gemma4:latest", 9.6, "Chat · Pictures", 4], ["qwen3.5:4b", 3.4, IM_ALL4, 6], ["qwen3.5:9b", 6.6, IM_ALL4, 4],
  ["qwen3:4b", 2.5, "Strategy · Chat", 5], ["qwen2.5:7b", 4.7, "Chat · Strategy", 5], ["qwen2.5:14b", 9.0, "Strategy · Chat", 4],
  ["llava:7b", 4.7, "Pictures · Screen text", 4], ["granite4.2:8b", 5.3, "Chat · Strategy", 4], ["deepseek-r1:1.5b", 1.1, "Strategy", 4],
  ["moondream", 1.7, "Pictures · Screen text", 4], ["llava-phi3", 2.9, "Pictures", 4],
  ["gemma3:4b", 3.3, "Chat · Pictures", 4, "hide"], ["llama3.2:3b", 2.0, "Chat", 5, "hide"], ["qwen2.5vl:3b", 3.2, IM_ALL4, 6, "hide"],
  ["qwen3:32b", 20.2], ["qwen3:14b", 9.3], ["qwen3:8b", 5.2], ["qwen3-coder:30b", 18.6], ["gpt-oss:20b", 13.8], ["deepseek-r1:14b", 9.0],
  ["deepseek-r1:32b", 19.9], ["mistral-small3.2:24b", 15.1], ["llama3.1:8b", 4.9], ["phi4:14b", 9.1], ["devstral:24b", 14.3],
  ["qwen2.5-coder:14b", 9.0], ["magistral:24b", 14.1], ["gemma3n:e4b", 7.5], ["granite3.3:8b", 4.9],
].map(([tag, gb, good, stars, hide]) => ({ tag, gb, good: good || null, stars: stars || 0, hide: hide === "hide" }));
/* the text try order on the PC, first choice first (an example) */
const IM_ORDER = ["qwen3.5:9b", "gemma4:12b-it-qat", "qwen3:14b", "gpt-oss:20b", "gemma3:4b", "qwen3:8b", "gemma4:e4b-it-qat", "qwen2.5:14b",
  "mistral-small3.2:24b", "phi4:14b", "qwen3:32b", "llama3.2:3b", "deepseek-r1:14b", "qwen3.5:4b", "gemma4:e2b-it-qat", "gemma4:latest",
  "granite4.2:8b", "llama3.1:8b", "qwen2.5:7b", "qwen2.5vl:3b", "qwen3:4b", "magistral:24b", "devstral:24b", "qwen3-coder:30b",
  "qwen2.5-coder:14b", "deepseek-r1:32b", "gemma3n:e4b", "granite3.3:8b", "llava:7b", "moondream", "llava-phi3", "deepseek-r1:1.5b"];
const IM_WORDS = ["chat", "pictures", "strategy", "coding", "qwen", "gemma", "llama", "deepseek", "llava"];
const IM_SAVED = "These places are for the PC the AI runs on; Pull and Remove act on this Deck. A place change is saved at once; Cancel does not undo it.";
const IM_HIDDEN = "3 models in the order are hidden by the filters. They keep their place; the numbers skip them.";
const IM_ROW_H = 34.7;
const IM_HEAD_H = 25.6;
const IM_STEP_MS = 450;

/* formatSizeGb (pullModelCatalog.ts) */
const imGb = (gb) => (gb < 0.1 ? "< 0.1 GB" : `${gb.toFixed(gb >= 10 ? 0 : 1)} GB`);
const IM_PC_SHOWN = IM_PC.filter((m) => !m.hide).sort((a, b) => a.tag.localeCompare(b.tag));
const IM_PC_TOTAL = IM_PC.reduce((n, m) => n + m.gb, 0);
const imNote = (...t) => h("p", { class: "im-note-p" }, ...t);
const imWatch = (t) => h("p", { class: "im-watch" }, t);

/* ---------- the rows ---------- */
function imDeckRow(m, uid, i) {
  const r = uid + "r" + i;
  const slot = h("button", { class: "im-slot", type: "button", "data-stop": "", "data-row": r, "aria-label": m.installed ? `Use ${m.tag} for Ask` : `Queue ${m.tag}` }, m.installed ? "☆" : "");
  const x = m.installed ? h("button", { class: "im-x", type: "button", "data-stop": "", "data-row": r, "aria-label": "Remove from Deck" }, "X") : null;
  const row = h("div", { class: "im-row data" + (m.installed ? " installed" : "") + (m.dim ? " dim" : ""), "data-tag": m.tag, "data-where": "deck" },
    h("div", { class: "im-c pull" }, slot),
    h("div", { class: "im-c" }, h("span", { class: "im-mline" }, h("span", { class: "im-tag" }, m.tag), h("span", { class: "im-pill" + (m.pill === "FOSS" ? "" : " amber") }, m.pill))),
    h("div", { class: "im-c size" }, imGb(m.gb)),
    h("div", { class: "im-c modes" }, m.good),
    h("div", { class: "im-c stars" }, "★".repeat(m.stars)),
    h("div", { class: "im-c try" }),
    h("div", { class: "im-c del" }, x));
  row.first = slot;
  return row;
}
function imOtherRow(uid, i) {
  const r = uid + "r" + i, m = IM_OTHER;
  const slot = h("button", { class: "im-slot", type: "button", "data-stop": "", "data-row": r }, "—");
  const row = h("div", { class: "im-row data installed", "data-tag": m.tag, "data-where": "deck" },
    h("div", { class: "im-c pull" }, slot),
    h("div", { class: "im-c" }, h("span", { class: "im-mline" }, h("span", { class: "im-tag" }, m.tag), h("span", {}))),
    h("div", { class: "im-c size" }, imGb(m.gb)),
    h("div", { class: "im-c modes" }, "Other"),
    h("div", { class: "im-c stars" }, "—"),
    h("div", { class: "im-c try" }),
    h("div", { class: "im-c del" }, h("button", { class: "im-x", type: "button", "data-stop": "", "data-row": r, "aria-label": "Remove from Deck" }, "X")));
  row.first = slot;
  return row;
}
function imPcRow(m, uid, i) {
  const r = uid + "r" + i, place = IM_ORDER.indexOf(m.tag) + 1, last = IM_ORDER.length;
  const btn = (dir) => h("button", { class: "im-pbtn", type: "button", "data-stop": "", "data-row": r, "aria-label": `Move ${m.tag} ${dir}`,
    "aria-disabled": (dir === "up" ? place === 1 : place === last) ? "true" : "false" }, dir === "up" ? "▲" : "▼");
  const up = btn("up");
  const pill = m.good ? h("span", { class: "im-pill" }, "FOSS") : h("span", {});
  const row = h("div", { class: "im-row data installed pc", "data-tag": m.tag, "data-where": "pc" },
    h("div", { class: "im-c pull" }, h("span", { class: "im-none", title: "Installed on the PC the AI runs on" }, "PC")),
    h("div", { class: "im-c" }, h("span", { class: "im-mline" }, h("span", { class: "im-tag" }, m.tag), pill)),
    h("div", { class: "im-c size" }, imGb(m.gb)),
    h("div", { class: "im-c modes" }, m.good || "Other"),
    h("div", { class: "im-c stars" }, m.stars ? "★".repeat(m.stars) : "—"),
    h("div", { class: "im-c try" }, h("span", { class: "im-place" }, String(place)), up, btn("down")),
    h("div", { class: "im-c del" }));
  row.first = up;
  return row;
}

/* ---------- the box ----------
   kind: "i1-today" | "i1-A" | "i1-B". ui: { tell(text), read(...nodes) } */
function imPanel(kind, ui) {
  const uid = "im" + Math.random().toString(36).slice(2, 7);
  const root = h("div", { class: "deck im", tabindex: "0", role: "application",
    "aria-label": "Interactive mock-up of the AI models box. Arrow keys are the D-pad, Enter is A, Escape is B." });
  const stop = (cls, label, row, extra = {}) => h("button", { class: cls, type: "button", "data-stop": "", "data-row": row || null, ...extra }, label);

  /* the top line */
  const queue = h("span", {}, "Queue 0 · < 0.1 GB"), src = h("span", {}, "Offline sizes");
  const head = kind === "i1-A"
    ? h("div", { class: "im-head" }, h("span", { class: "new" }, "Installed on this Deck 2 · 4.3 GB"), h("span", { class: "new" }, `On the PC ${IM_PC.length} · ${imGb(IM_PC_TOTAL)}`), queue, src)
    : h("div", { class: "im-head" }, h("span", {}, "Installed 2 · 4.3 GB"), queue, src);

  /* the rows, in the order this card draws them */
  let i = 0;
  const deckRows = IM_DECK.map((m) => imDeckRow(m, uid, i++));
  const other = imOtherRow(uid, i++);
  const pcRows = IM_PC_SHOWN.map((m) => imPcRow(m, uid, i++));
  const deckPart = [h("div", {}, ...deckRows), h("div", {}, h("div", { class: "im-group" }, "Other installed (not in curated catalog)"), other)];
  const pcPart = h("div", {}, h("div", { class: "im-group" }, "On the PC"), ...pcRows);
  let groups, rows;
  if (kind === "i1-B") {
    groups = [pcPart, h("div", {}, h("div", { class: "im-group new" }, "On this Deck"), ...deckRows), deckPart[1]];
    rows = [...pcRows, ...deckRows, other];
  } else {
    groups = [...deckPart, pcPart];
    rows = [...deckRows, other, ...pcRows];
  }
  const colHead = h("div", { class: "im-row head" }, h("div", { class: "im-c" }, "Pull"), h("div", { class: "im-c" }, "Model"), h("div", { class: "im-c" }, "Size"),
    h("div", { class: "im-c md" }, "Good for"), h("div", { class: "im-c ft" }, "Deck fit"), h("div", { class: "im-c" }, "Try"), h("div", { class: "im-c" }, "Del"));
  const legend = h("div", { class: "im-legend" }, "Dimmed: your licence setting would not use it. ", h("i", {}, "Orange edge: slow on a Deck. Red edge: too big for this Deck."));
  const list = h("div", { class: "im-list" }, h("div", { role: "table" }, colHead, h("div", { role: "rowgroup" }, ...groups)), legend);

  const adv = stop("im-adv", "Advanced ›", null, { "data-start": "" });
  const sw1 = stop("im-sw", "Fits this Deck", uid + "sw"); sw1.append(h("span", { class: "im-knob" }));
  const sw2 = stop("im-sw", "Open source only", uid + "sw"); sw2.append(h("span", { class: "im-knob" }));
  const words = h("div", { class: "im-words" }, ...IM_WORDS.map((w) => stop("im-word", w, uid + "w")), stop("im-word more", "4 more words ▾", uid + "w"));
  const done = stop("im-fbtn", "Done", uid + "f", { "data-foot": "" });
  const cancel = stop("im-fbtn", "Cancel", uid + "f", { "data-foot": "" });
  const modal = h("div", { class: "im-modal", role: "dialog", "aria-label": "AI models" },
    h("div", { class: "im-title" }, "AI models"),
    h("div", { class: "im-adv-row" }, adv),
    head,
    h("div", { class: "im-sws" }, sw1, sw2, h("span", { class: "im-count" }, `${rows.length} models`)),
    h("div", { class: "im-flabel" }, "Pick a word to narrow the list"),
    words,
    h("div", { class: "im-namerow" }, stop("im-chip", "Type a name")),
    h("div", { class: "im-try" }, h("span", { class: "im-trylabel" }, "Try order for"), stop("im-chip on", "Text", uid + "t"), stop("im-chip", "Pictures", uid + "t"),
      stop("im-chip", "Reset order", uid + "t"), h("span", { class: "im-saved" }, IM_SAVED)),
    h("div", { class: "im-hidden" }, IM_HIDDEN),
    list,
    h("div", { class: "im-footer" }, done, cancel));
  root.append(modal);

  for (const b of $$("button", modal)) {
    if (b === done || b === cancel) b.addEventListener("click", () => ui.tell(`${b.textContent} closes the box. Not part of this drawing: press Start again.`));
    else b.addEventListener("click", () => ui.tell("Not part of this drawing. Walk the list with Up and Down."));
  }

  /* where the list scrolls when the ring lands on a row: Steam brings the button into view, then the box's own pass
     (pullModelsListClearance.ts) keeps the row clear of the column names; the first row always sits at the top */
  function placeRow(row, btn) {
    const win = list.clientHeight, top = row.offsetTop, bTop = top + (btn.offsetTop || 5), bH = btn.offsetHeight || 24;
    let st = list.scrollTop;
    if (row === rows[0]) { list.scrollTop = 0; return; }
    if (bTop + bH > st + win) st = bTop + bH - win;
    else if (bTop < st) st = bTop;
    const hidden = st + IM_HEAD_H - top;
    if (hidden > 0) st = Math.max(0, st - hidden);
    else {
      const below = Math.min(top + IM_ROW_H - (st + win), -hidden);
      if (below > 0.5) st += below;
    }
    list.scrollTop = st;
  }
  const where = (row) => (row.dataset.where === "pc" ? "on the PC" : "on this Deck");
  function report(el) {
    const row = el && el.closest(".im-row.data");
    if (!row) { ui.read("Ring on ", h("b", {}, el.getAttribute("aria-label") || el.textContent.trim()), "."); return; }
    const n = rows.indexOf(row) + 1;
    const groupEls = $$(".im-group", list), lr = list.getBoundingClientRect(), under = colHead.getBoundingClientRect().bottom;
    const seen = groupEls.filter((g) => { const r = g.getBoundingClientRect(); return r.bottom > under + 1 && r.top < lr.bottom - 1; }).map((g) => "“" + g.textContent + "”");
    ui.read("Ring on ", h("b", {}, row.dataset.tag), ` (row ${n} of ${rows.length}, ${where(row)}).`,
      seen.length ? [" In the window: the title ", h("b", {}, seen.join(" and ")), "."] : " No group title is in the window.");
  }
  root.addEventListener("ringmove", (e) => {
    const el = e.detail.el, row = el.closest(".im-row.data");
    if (row && list.contains(row)) placeRow(row, el);
    else if (el.hasAttribute("data-foot")) list.scrollTop = list.scrollHeight; // Down off the last model shows the list's end
    report(el);
  });
  /* Up and Down go row to row from each row's first stop (the star, or a PC row's ▲), never onto the X */
  root.addEventListener("deckkey", (e) => {
    const { key, stop: cur } = e.detail;
    if (key !== "Up" && key !== "Down") return;
    const row = cur && cur.closest(".im-row.data");
    if (!row || !list.contains(row)) return;
    const k = rows.indexOf(row);
    if (key === "Down") { e.preventDefault(); Deck.setRing(root, k + 1 < rows.length ? rows[k + 1].first : done, { scroll: false }); }
    else if (k > 0) { e.preventDefault(); Deck.setRing(root, rows[k - 1].first, { scroll: false }); }
  });

  root.im = {
    rows,
    firstOther: kind === "i1-B" ? deckRows[0] : pcRows[0],
    list,
    head,
    start() { list.scrollTop = 0; Deck.setRing(root, adv, { scroll: false }); },
  };
  return root;
}

function imCard(kind) {
  return () => {
    const said = h("span", { class: "im-said", "aria-live": "polite" });
    const read = h("p", { class: "im-read", "aria-live": "polite" });
    const facts = h("p", { class: "im-note-p" }, "The box's room is measured when the drawing comes into view.");
    const tell = (t) => { said.textContent = t || ""; };
    const panel = imPanel(kind, { tell, read: (...x) => read.replaceChildren(...x.flat()) });
    const api = panel.im;
    let timer = null;
    const stopWalk = () => { if (timer) clearInterval(timer); timer = null; };
    const startLine = "The box has just opened; the ring is on Advanced, as on the Deck. Tap the box and use the pad, or press Show me.";
    const others = kind === "i1-B" ? "this Deck's" : "the PC's";
    const steps = api.rows.indexOf(api.firstOther);
    const show = h("button", { type: "button", class: "im-show" }, kind === "i1-B" ? "▶ Show me: walk down to this Deck's models" : "▶ Show me: walk down to the PC's models");
    show.addEventListener("click", () => {
      stopWalk();
      Deck.activate(panel);
      Deck.setRing(panel, api.rows[0].first, { scroll: false });
      tell("The ring is on the first model. Down, one row at a time…");
      let n = 0;
      timer = setInterval(() => {
        Deck.press(panel, "Down");
        n += 1;
        if (Deck.current(panel) === api.firstOther.first || n > 60) {
          stopWalk();
          tell(`${n} presses of Down to reach ${others} first model.`);
        } else tell(`Down ${n} of ${steps}…`);
      }, IM_STEP_MS);
    });
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => { stopWalk(); api.start(); tell(startLine); read.replaceChildren(""); });
    const fitBox = h("input", { type: "checkbox" });
    fitBox.addEventListener("change", () => {
      const wrap = panel.closest(".deck-wrap");
      const z = fitBox.checked && wrap ? Math.min(1, (wrap.clientWidth - 8) / panel.offsetWidth) : 1;
      panel.style.zoom = z < 1 ? String(z) : "";
    });
    const fit = h("label", {}, fitBox, "Shrink the box to fit this screen (not true size)");
    api.start();
    tell(startLine);

    /* measure the drawing once it is on screen: the list's window, and whether the top line stays on one line */
    const measure = () => {
      const win = api.list.clientHeight;
      if (!win) return false;
      const spans = $$("span", api.head), lines = new Set(spans.map((s) => Math.round(s.offsetTop))).size;
      const rowsBefore = steps;
      facts.replaceChildren(...[].concat("Measured from this drawing: the list's window is ", h("b", {}, `${Math.round(win * 10) / 10} points`),
        " tall (the column names and one row, cut at the bottom). The top line takes ", h("b", {}, lines === 1 ? "one line" : `${lines} lines`), ". ",
        kind === "i1-B" ? ["This Deck's rows start after ", h("b", {}, `${rowsBefore} rows`), " of the PC's."]
          : ["The PC's rows start after ", h("b", {}, `${rowsBefore} rows`), " of this Deck's."]).flat());
      return true;
    };
    /* once the drawing has a size (its tab shown), every second until then; cheap, and it stops at once */
    const poll = setInterval(() => { if (measure()) clearInterval(poll); }, 1000);
    panel.addEventListener("ringmove", () => { if (measure()) clearInterval(poll); });

    const out = [panel, h("div", { class: "im-ctl" }, show, again, fit, said), read, facts];
    if (kind === "i1-today") {
      out.push(imNote("The top line counts this Deck's two models only. The PC's 32 are in the “On the PC” group under this Deck's table, and the window shows one row at a time, so nothing in sight says the PC has any."),
        imWatch("Watch the top line, then how far down the PC's models are."));
    } else if (kind === "i1-A") {
      out.push(imNote("The top line names both places, in the same style as today's. Everything else is as today: the PC's models are still at the end of the list."),
        imNote("The PC's size is all its models added up, as the PC reports them. The count is all 32, the same number the Ollama tab's connection line shows."),
        imWatch("Read the top line: does it make plain where the models are?"));
    } else {
      out.push(imNote("With the AI on a PC, the “On the PC” group comes first, so the first row in the window is a model that answers. This Deck's rows follow under a new title, “On this Deck”, where Pull and Remove still work."),
        imNote("The top line is today's. The note beside “Try order for” still says Pull and Remove act on this Deck."),
        imWatch("Look at the first row in the window, then walk down to this Deck's models."));
    }
    return out;
  };
}

function imTop() {
  return h("div", {},
    h("p", { class: "im-story" }, "With the AI on a PC, the AI models box's top line says “Installed 2 · 4.3 GB”: the Deck's own two models. The PC's 32 models are in the box too, in an “On the PC” group after the Deck's rows, but the list shows one row at a time, so you only find them by walking down past 15 rows."),
    h("p", { class: "im-note-p" }, "The box is drawn at the Deck's real size, which is wider than a phone: slide it sideways, or tick “Shrink the box to fit this screen”. No suggestion on this call."));
}

TABS.push({
  id: "p111-t4", n: 4, name: "AI models on a PC", stars: 1, wide: true,
  title: "The AI models box when the AI runs on a PC",
  controls: imTop,
  today: [
    "With “where the AI runs” set to a PC, the AI models box's top line counts only the Deck's own models (“Installed 2 · 4.3 GB”).",
    "The PC's models are listed in an “On the PC” group after the Deck's rows. The list's window shows one row, so they are out of sight until you walk down.",
  ],
  deciding: [
    "Whether the top line names both places, or the PC's models come first, or it stays as it is.",
    "On every card, the note beside “Try order for” still says Pull and Remove act on this Deck.",
  ],
  howto: "Each box is at the Deck's real size. Tap a box, then use the pad at the bottom of the page: Down walks the ring down the list, one row at a time, and the line under the box says where the ring is and which group titles are in sight. Show me walks it for you. Start again puts the ring back on Advanced.",
  options: [
    { id: "i1-today", group: "i1", groupTitle: "The AI models box with the AI on a PC", today: true, label: "Today",
      title: "The top line counts this Deck only; the PC's models are at the end",
      desc: "“Installed 2 · 4.3 GB”. The “On the PC” group sits after this Deck's 15 rows.",
      build: imCard("i1-today") },
    { id: "i1-A", group: "i1", label: "A", title: "The top line names both places",
      desc: "“Installed on this Deck 2 · 4.3 GB” and “On the PC 32 · " + imGb(IM_PC_TOTAL) + "”. The list is as today.",
      build: imCard("i1-A") },
    { id: "i1-B", group: "i1", label: "B", title: "The PC's models come first",
      desc: "The “On the PC” group is at the top of the list; this Deck's models follow under “On this Deck”.",
      build: imCard("i1-B") },
  ],
});
