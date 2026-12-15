/* ============================================================
   Board 11, shared: the AI models box (tabs 1 to 4) and the small things every card uses.
   Words and order from the code at 63fdec0af (2026-12-15): OllamaModelsHubModal.tsx, ModelsHubTitleTools.tsx,
   pull-box/PullModelsFiltersStrip.tsx, PullModelsTryOrder.tsx, PullModelsModal.tsx, PullModelsStarterSetChip.tsx,
   useTryOrderPlaces.ts, pullModelCatalog.ts. Rows, sizes and places as in the Deck's pictures plan111-D2-*.png; the
   list is shorter here (19 of the Deck's 31 rows, 8 of the PC's 20), the counts on the title line are the Deck's own.
   ============================================================ */
const BX_ALL = "Chat · Pictures · Screen text · Strategy";
const BX_MODELS = [
  ["gemma4:e2b-it-qat", 4.0, BX_ALL, 6, "F", "star"], ["qwen3.5:4b", 3.1, BX_ALL, 6, "F"], ["qwen2.5vl:3b", 3.0, BX_ALL, 6, "R"], ["gemma4:latest", 6.1, "Chat · Pictures", 4, "F"],
  ["qwen3.5:0.8b", 1.2, "Chat · Pictures · Strategy", 0, "F"], ["qwen3.5:2b", 2.6, "Chat · Pictures · Strategy", 0, "F"], ["qwen3-vl:2b", 1.8, "Chat · Pictures · Strategy", 0, "F"],
  ["qwen3-vl:4b", 3.1, "Chat · Pictures · Strategy", 0, "F"], ["gemma3:270m", 0.3, "Chat", 0, "O"], ["qwen3:0.6b", 0.5, "Strategy · Chat", 0, "F"], ["qwen3:1.7b", 1.3, "Strategy · Chat", 5, "F"],
  ["qwen3:4b", 2.3, "Strategy · Chat", 5, "F"], ["gemma3:1b !", 0.8, "Chat", 4, "O"], ["gemma3:4b !", 3.1, "Chat · Pictures", 4, "O"], ["deepseek-r1:7b", 4.7, "Strategy", 0, "F"],
  ["qwen2.5-coder:3b", 1.8, "Coding", 3, "R"], ["qwen2.5-coder:7b", 4.7, "Coding", 0, "F"], ["llava-phi3", 2.7, "Pictures", 4, "F"],
];
const BX_PC = [["gpt-oss:20b", 13, null, 0, 1], ["llama3.1:8b", 4.6, "Chat", 0, 9], ["qwen2.5-coder:14b", 8.4, null, 0, 20], ["qwen2.5:14b", 8.4, "Strategy · Chat", 4, 18],
  ["qwen3.5:2b", 2.6, "Chat · Pictures · Strategy", 0, 8], ["qwen3.5:4b", 3.2, BX_ALL, 6, 3], ["qwen3.5:9b", 6.1, BX_ALL, 4, 5], ["qwen3:14b", 8.6, null, 0, 2]];
const BX_WORDS = ["chat", "pictures", "strategy", "coding", "qwen", "gemma", "llama", "deepseek", "llava"];
const BX_SAVED = "A place change is saved at once; Cancel does not undo it.";
const BX_PCSAVED = "These places are for the PC the AI runs on. " + BX_SAVED;
const bxPill = (k) => (k === "F" ? h("span", { class: "bx-pill" }, "FOSS") : k ? h("span", { class: "bx-pill amber" }, k === "R" ? "Research only" : "Open weight") : h("span"));
const bxVars = (el, large, rowH, lineH) => {
  el.style.setProperty("--bxs", large ? 1.15 : 1);
  el.style.setProperty("--bxr", ((large && rowH) || 34.7) + "px");
  el.style.setProperty("--bxl", large ? (lineH || 12) + "px" : "10.9px");
};
let BX_ID = 0;

/* o: where "deck" | "pc" | "fresh"; large; rowH, lineH (Large only); open (the words start open); starter "row"
   (the starter button outside the fold); b "fold" (B folds the words first); note (other words beside "Try order
   for"); say(text): told after every press. */
function bxBox(o) {
  const uid = "bx" + ++BX_ID, pc = o.where === "pc", fresh = o.where === "fresh", outside = fresh && o.starter === "row";
  const root = h("div", { class: "deck bx", tabindex: "0", role: "application", "aria-label": "Interactive mock-up of the AI models box. Arrow keys are the D-pad, Enter is A, Escape is B." });
  const size = (large) => bxVars(root, large, o.rowH, o.lineH);
  size(!!o.large);
  const stop = (cls, label, row, extra = {}) => h("button", { type: "button", class: cls, "data-stop": "", "data-row": row ? uid + row : null, ...extra }, label);
  const adv = stop("bx-adv", "Advanced ›", "a", { "data-start": "" });
  const sw1 = stop("bx-sw", "Fits this Deck", "s"), sw2 = stop("bx-sw", "Open source only", "s");
  sw1.append(h("i")); sw2.append(h("i"));
  const fold = stop("bx-fold", "", "s");
  const words = BX_WORDS.map((w) => stop("bx-word", w, "w"));
  const starter = fresh ? stop("bx-chip", "Install the starter set", outside ? "t" : "n") : null;
  const find = h("div", { class: "bx-find" }, h("div", { class: "bx-flabel" }, "Pick a word to narrow the list"), ...words, stop("bx-word more", "4 more words ▾", "w"),
    stop("bx-chip", "Type a name", "n"), outside ? null : starter,
    ...(fresh ? [h("span", { class: "bx-sugg" }, "Suggested"), stop("bx-chip", "qwen2.5vl:3b", "n")] : []));
  const note = h("span", { class: "bx-note" }, o.note || (pc ? BX_PCSAVED : BX_SAVED));
  const text = stop("bx-chip on", "Text", "t");
  const tryRow = outside ? h("div", { class: "bx-try" }, starter, note)
    : h("div", { class: "bx-try" }, h("span", { class: "bx-tl" }, "Try order for"), text, stop("bx-chip", "Pictures", "t"), stop("bx-chip", "Reset order", "t"), note);

  const gb = (n) => (n >= 10 ? n.toFixed(0) : n.toFixed(1)) + " GB";
  const rows = [];
  function row(tag, first, d) {
    const r = h("div", { class: "bx-row data" + (d.inst ? " inst" : "") + (d.dim ? " dim" : "") }, h("div", { class: "bx-c p" }, d.pull || first),
      h("div", { class: "bx-c" }, h("span", { class: "bx-ml" }, h("span", { class: "bx-tag" }, tag), bxPill(d.pill))), h("div", { class: "bx-c z" }, gb(d.gb)),
      h("div", { class: "bx-c m" }, d.good), h("div", { class: "bx-c s" }, d.stars ? "★".repeat(d.stars) : "—"), h("div", { class: "bx-c t" }, ...(d.tryc || [])), h("div", { class: "bx-c d" }, d.del || null));
    r.first = first; r.last2 = d.last2 || null;
    rows.push(r);
    return r;
  }
  const rid = () => "r" + rows.length;
  const parts = BX_MODELS.map(([tag, g, good, stars, p, on]) => {
    const inst = on && !fresh, id = rid();
    const slot = stop("bx-slot" + (inst ? " star" : ""), inst ? "★" : "", id, { "aria-label": tag });
    return row(tag, slot, { inst, dim: p !== "F", pill: p, gb: g, good, stars, del: inst ? stop("bx-x", "X", id, { "aria-label": "Remove " + tag }) : null,
      tryc: inst && !pc ? [h("span", { class: "bx-pl" }, "1"), stop("bx-pb", "▲", id, { "aria-disabled": "true" }), stop("bx-pb", "▼", id, { "aria-disabled": "true" })] : null });
  });
  if (!fresh) {
    const id = rid();
    parts.push(h("div", { class: "bx-group" }, "Other installed (not in curated catalog)"),
      row("nomic-embed-text:latest", stop("bx-slot dash", "—", id, { "aria-label": "nomic-embed-text:latest" }), { inst: true, gb: 0.3, good: "Other", del: stop("bx-x", "X", id, { "aria-label": "Remove nomic-embed-text" }) }));
  }
  if (pc) {
    parts.push(h("div", { class: "bx-group" }, "On the PC"));
    for (const [tag, g, good, stars, at] of BX_PC) {
      const id = rid(), up = stop("bx-pb", "▲", id, { "aria-label": tag, "aria-disabled": at === 1 ? "true" : "false" }), dn = stop("bx-pb", "▼", id, { "aria-label": "the ▼ of " + tag });
      parts.push(row(tag, up, { inst: true, pull: h("span", { style: "color:#6b7c90" }, "PC"), pill: good ? "F" : null, gb: g, good: good || "Other", stars, last2: dn, tryc: [h("span", { class: "bx-pl" }, String(at)), up, dn] }));
    }
    parts.push(h("div", { class: "bx-end" }, "3 models in the order are hidden by the filters. They keep their place; the numbers skip them." + (o.note ? "" : " Pull and Remove act on this Deck.")));
  }
  parts.push(h("div", { class: "bx-end amber" }, "18 bigger models are off: turn off Fits this Deck."),
    h("div", { class: "bx-legend" }, "Dimmed: your licence setting would not use it. ", h("i", {}, "Orange edge: slow on a Deck. Red edge: too big for this Deck.")));
  const head = h("div", { class: "bx-row head" }, ...[["p", "Pull"], ["", "Model"], ["", "Size"], ["m", "Good for"], ["s", "Deck fit"], ["t", "Try"], ["d", "Del"]].map(([c, t]) => h("div", { class: "bx-c " + c }, t)));
  const list = h("div", { class: "bx-list" }, head, ...parts);
  const done = stop("", "Done", "f"), cancel = stop("", "Cancel", "f");
  const gone = h("div", { class: "bx-gone", hidden: true }, h("b", {}, "The box has closed"), h("span", {}, "You are back on the Ollama tab, with the ring on “AI models”. Models you had ticked but not pulled are forgotten."));
  const counts = fresh ? [h("span", {}, "Installed ", h("b", {}, "(0) · < 0.1 GB"))]
    : pc ? [h("span", {}, "Installed on this Deck ", h("b", {}, "(2) · 4.3 GB")), h("span", {}, "On the PC ", h("b", {}, "(34) · 155 GB"))] : [h("span", {}, "Installed ", h("b", {}, "(2) · 4.3 GB"))];
  root.append(h("div", { class: "bx-modal", role: "dialog", "aria-label": "AI models" }, h("div", { class: "bx-title" }, "AI models"),
    h("div", { class: "bx-count2" }, h("div", {}, ...counts), h("div", {}, h("span", {}, "Queue 0 · < 0.1 GB"), h("span", {}, "Live sizes"))), adv,
    h("div", { class: "bx-body" }, h("div", { class: "bx-tools" }, sw1, sw2, fold, h("span", { class: "bx-n" }, (pc ? 51 : fresh ? 30 : 31) + " models")), find, tryRow, list),
    h("div", { class: "bx-foot" }, done, cancel), gone));

  const say = (t) => o.say && o.say(t);
  const setFold = (open) => { find.hidden = !open; fold.textContent = "Pick a word or type a name " + (open ? "▴" : "▾"); };
  const ring = (el) => Deck.setRing(root, el, { scroll: false });
  const name = (el) => (el ? (el.getAttribute("aria-label") || el.textContent).replace(/[▴▾›]/g, "").trim() : "nothing");
  for (const b of $$("button", root)) b.addEventListener("click", () => {
    if (b === fold) { const open = find.hidden; setFold(open); if (open) ring(words[0]); say(open ? "The words open, and the ring goes to the first one." : "The words fold away again."); }
    else if (b === done || b === cancel) { gone.hidden = false; say(b.textContent + " closes the box."); }
    else if (b === starter) say("On the Deck this asks first, with the sizes, and then downloads the starter set.");
    else say("On the Deck this button does its usual job. In this drawing it does nothing.");
  });

  /* As read on the Deck (plan111-P111-MR-OWN-DECK.json: 23, 146, 162, 285): a row partly in view is moved just enough
     to show whole; a row out of view is put in the middle of the list; the first row sits at the top. */
  function place(r) {
    const win = list.clientHeight, at = list.scrollTop, names = head.offsetHeight, top = r.offsetTop, bot = top + r.offsetHeight;
    if (r === rows[0]) list.scrollTop = 0;
    else if (top >= at + win || bot <= at + names) list.scrollTop = (top + bot) / 2 - win / 2;
    else if (top < at + names) list.scrollTop = top - names;
    else if (bot > at + win) list.scrollTop = bot - win;
    /* the last model never sits higher than the window's foot while the ring is on a model (pullModelsListClearance.ts) */
    const l = rows[rows.length - 1], end = l.offsetTop + l.offsetHeight - win;
    if (list.scrollTop > end) list.scrollTop = end;
  }
  root.addEventListener("ringmove", (e) => {
    const r = e.detail.el.closest(".bx-row.data");
    if (r) place(r);
    say("The ring is on " + name(e.detail.el) + ".");
  });
  root.addEventListener("deckkey", (e) => {
    const { key, stop: cur } = e.detail;
    if (!gone.hidden) { e.preventDefault(); return; }
    const r = cur && cur.closest(".bx-row.data");
    if (key === "B") {
      e.preventDefault();
      if (o.b === "fold" && !find.hidden) {
        const inWords = cur && find.contains(cur);
        setFold(false);
        if (inWords) ring(fold); else if (r) place(r);
        say("B folds the words away. The box stays open, and the list has its room back.");
      } else { gone.hidden = false; say("B closes the whole box."); }
      return;
    }
    if (key !== "Up" && key !== "Down") return;
    if (cur === adv && key === "Down") { e.preventDefault(); ring(sw1); return; }
    if (!r) {
      if (key === "Up" && (cur === done || cur === cancel)) { e.preventDefault(); const l = rows[rows.length - 1]; ring(l.last2 || l.first); }
      if (key === "Down" && cur && tryRow.contains(cur)) { e.preventDefault(); ring(rows[0].first); }
      return;
    }
    const k = rows.indexOf(r);
    e.preventDefault();
    if (key === "Down") {
      if (k + 1 < rows.length) ring(rows[k + 1].first);
      else if (r.last2 && cur !== r.last2) ring(r.last2);
      else { ring(done); if (!r.last2) list.scrollTop = list.scrollHeight; }
      /* With PC rows the plugin's own "show the list's end" never runs on the way to Done: it looks for the ring
         leaving the last row's star or X, and a PC row's last stop is its ▼ (PullModelsModal.tsx, the list's onBlur;
         the Deck's picture plan111-D2-B-on-done.png shows no words under the last model). */
    } else if (k > 0) ring(rows[k - 1].first);
    else ring(outside ? starter : text);
  });
  setFold(!!o.open);

  root.bx = {
    rows, list, adv, words, fold, done, note, size, starter,
    start(at) { gone.hidden = true; setFold(!!o.open); list.scrollTop = 0; ring(at || adv); },
    /* a model is in view when its whole row shows */
    whole() {
      const b = list.getBoundingClientRect().bottom + 0.8, t = head.getBoundingClientRect().bottom - 0.8;
      return rows.filter((r) => { const q = r.getBoundingClientRect(); return q.top >= t && q.bottom <= b; }).length;
    },
    /* [at the top of the list, the fewest at any step of a walk down it] */
    inView() {
      const keep = list.scrollTop;
      list.scrollTop = 0;
      const top = root.bx.whole();
      let low = top;
      for (const r of rows) { place(r); low = Math.min(low, root.bx.whole()); }
      list.scrollTop = keep;
      return [top, low];
    },
    noteLines() {
      const g = document.createRange(); g.selectNodeContents(note);
      return new Set(Array.from(g.getClientRects()).map((r) => Math.round(r.top))).size;
    },
  };
  return root;
}

/* ---------- the page around a drawing ---------- */
const bpSug = (why) => h("p", { class: "bp-sug" }, h("span", {}, "suggested"), why);
const bpP = (...t) => h("p", { class: "bp-p" }, ...t);
const bpCost = (...t) => h("p", { class: "bp-cost" }, h("b", {}, "What it costs: "), ...t);
/* once el has a size (its tab is showing) */
function bpShown(el, fn) { const t = setInterval(() => { if (el.offsetHeight) { clearInterval(t); fn(); } }, 150); }
/* Plays presses one by one. steps: [key or function, words]. slow() gives the stretch. */
function bpPlayer(panel, say, slow = () => 1) {
  let t = null;
  const stop = () => { clearTimeout(t); t = null; };
  return { stop, play(start, steps) {
    stop(); Deck.activate(panel); start();
    let i = 0;
    const go = () => {
      if (i >= steps.length) return;
      const [k, words] = steps[i++];
      if (typeof k === "function") k(); else Deck.press(panel, k);
      if (words) say(words);
      t = setTimeout(go, 1800 * slow());
    };
    t = setTimeout(go, 1500 * slow());
  } };
}
/* The box on the page: shrunk to a narrow screen, with a tick to see it at true size. */
function bpFit(panel, w = 659) {
  const box = h("input", { type: "checkbox" });
  let touched = false;
  const fit = () => {
    const wrap = panel.closest(".deck-wrap");
    if (!wrap || !wrap.clientWidth) return;
    const gz = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;
    const z = Math.min(1, (wrap.clientWidth - 12) / (w * gz));
    if (!touched) box.checked = z < 1;
    panel.style.zoom = box.checked && z < 1 ? z : "";
  };
  box.addEventListener("change", () => { touched = true; fit(); });
  addEventListener("resize", fit);
  bpShown(panel, fit);
  return h("label", {}, box, "Shrink to fit my screen");
}
function bpSlow() {
  const b = h("input", { type: "checkbox" });
  return { el: h("label", {}, b, "Slow motion"), k: () => (b.checked ? 2.5 : 1) };
}
const bpBtn = (label, fn, cls = "") => h("button", { type: "button", class: cls, onclick: fn }, label);
/* Put something above a call's cards. */
function bpAbove(el) {
  let n = 0;
  const t = setInterval(() => {
    const g = el.closest(".opts");
    if (g) { g.parentNode.insertBefore(el, g); clearInterval(t); } else if (++n > 100) clearInterval(t);
  }, 30);
  return el;
}
/* A magnified cut-out: node drawn z times bigger. */
const bpFig = (cap, node, z) => h("figure", { class: "bp-fig" }, h("figcaption", {}, cap), h("div", { class: "bp-glass" }, h("div", { style: `zoom:${z}` }, node)));

/* The panel's tab bar with the tabs a person has: Search first, no Developer (the Deck's pictures of 14 December). */
const B11_TABS = [["Search", "search"], ["bonsAI", "logo"], ["Ollama", "llama"], ["Settings", "cog"], ["Permissions", "padlock"], ["About", "i"]];
function b11Bar(cur) {
  return h("div", { class: "k2-tabbar" }, h("span", { class: "k2-sh" }, "LB"), ...B11_TABS.map((t, k) => h("span", { class: "k2-tb" + (k === cur ? " on" : "") },
    t[1] === "i" ? h("span", { class: "k2-i" }, "i") : h("span", { class: "k2-ti", html: ICONS2[t[1]] }), k === cur ? h("b", { class: k === 1 ? "sc" : "" }, k === 1 ? "bonsAI" : t[0].toUpperCase()) : "")), h("span", { class: "k2-sh" }, "RB"));
}
/* A Main tab: the chat, the dock, and what sits at the foot (the download bar). */
function b11Main({ turn, chat, game = "No game", mode = "Strategy", foot = null }) {
  const sc = h("div", { class: "scroll k2-scroll" }, turn);
  const body = h("div", { style: "display:contents" }, b11Bar(1), nameRow2(chat, 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dock2({ game, mode }), foot || "");
  const root = deckFrame({ header: false, body });
  root.sc = sc;
  return root;
}
