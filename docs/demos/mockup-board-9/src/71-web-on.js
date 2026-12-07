/* ============================================================
   Board 9, tab 1 (plan 110): searching the web, switching it on. Four calls, one row of cards each.
   Real words, copied from the code at tip cb88ba1ea:
     - the tab's four rows, its title, its intro line and the parental-controls banner: PermissionsTab.tsx (ROWS,
       INTERNET_DOWNLOADS_PERMISSION_WORDS, KIDS_LOCK_BANNER, the intro, the "Read game & screenshot context" row);
       every switch saves at once and none asks first (its onChange);
     - the box: TwoButtonConfirmModal.tsx (the action on the left, Cancel on the right, the ring starts on Cancel,
       B is Cancel), as downloadNotice.tsx opens it for "Turn on internet downloads?";
     - the address row: OllamaWhereAiRunsSection.tsx (the "PC address" label over Steam's text field, which opens
       Steam's keyboard).
   New words are the brief's (docs/planning/assets/110-mockup-briefs.md, tab 1). The key's last four characters
   (4f2a) and the server address are examples. Which of today's switches are drawn on is an example too.
   Every name here starts with b9t1 / B9T1.
   ============================================================ */
const B9T1_ROWS = [
  ["Read game & screenshot context", "Attaches screenshots and game logs to your questions for the AI.", true],
  ["Save files to Desktop", "Saves notes and logs to Desktop/bonsAI_logs.", false],
  ["Voice input (microphone)", "Speak your question. Audio stays on this Deck, never saved.", false],
  ["Internet downloads", "Lets bonsAI download Ollama, models and the knowledge library. Off: nothing downloads.", true],
];
const B9T1_INTRO = "Everything here starts off until you turn it on. AI questions to a PC on your home network are not blocked by these switches.";
const B9T1_LOCK = "Parental controls active: every switch here is off. Ask still works with your local AI. The switches come back when Steam unlocks. bonsAI does not filter what the AI says.";
// new words (the brief)
const B9T1_WEB = "Search the web";
const B9T1_OFF = "Off. Answers come from this Deck only.";
const B9T1_ON = "On. Questions about what is new are also searched on the web.";
const B9T1_NEWS = "On. Steam news only, until a search service is set up.";
const B9T1_UNSET = "On, but not set up yet. Add a search service below.";
const B9T1_BOX_T = "Turn on web search?";
const B9T1_BOX_1 = "When a question is about something new, like a patch or an event, bonsAI sends your question and the game's name to your search service. Nothing else leaves the Deck.";
const B9T1_BOX_2 = "Your search key stays on this Deck. Steam's parental controls switch this off. You can switch it off here at any time.";
const B9T1_END = "4f2a";
const B9T1_SAVED = `Key saved · ends in ${B9T1_END}`;
const B9T1_FILE_LINE = "Put your key in a file named web-search-key.txt in bonsAI's folder, from Desktop mode or a PC.";
const B9T1_FILE_DONE = `Key saved · ends in ${B9T1_END}. The file was deleted.`;
const B9T1_ADDR = "192.168.1.20:8888";
const B9T1_SERVICES = {
  ollama: "Ollama (free account, a key)",
  own: "My own search server (an address, no key)",
  tavily: "Tavily (1,000 free searches a month, a key)",
};

const b9t1Words = (s) => s.split(/\s+/).filter((x) => x && x !== "·").length;
const b9t1Note = (...t) => h("p", { class: "b9t1-note" }, ...t);
const b9t1Look = (t) => h("p", { class: "b9t1-look" }, h("b", {}, "What to look for: "), t);
const b9t1Sug = (why) => h("p", { class: "b9t1-sug" }, h("b", {}, "suggested"), why);

/* One of Steam's switch rows, as the tab draws them (ToggleField: title, small line, switch). */
function b9t1Tog(title, desc, on, { off = false, start = false } = {}) {
  const sw = h("span", { class: "t-sw" + (on ? " on" : "") });
  const d = h("div", { class: "t-desc" }, desc);
  const row = h("button", { type: "button", class: "t-tog b9t1-tog" + (off ? " b9t1-off" : ""), "data-stop": off ? null : "", "data-start": start ? "" : null },
    h("div", { class: "t-lab" }, h("span", {}, title), sw), d);
  row.b9t1On = () => sw.classList.contains("on");
  row.b9t1Set = (v, line) => { sw.classList.toggle("on", v); if (line) d.textContent = line; };
  return row;
}

/* The Permissions tab around a scrolling list: the tab bar (Permissions lit), then the list. */
function b9t1Shell(sc) {
  const body = h("div", { style: "display:contents" }, tabBar2(3), h("div", { class: "k2-gap" }), sc);
  const root = deckFrame({ body, header: false });
  root.classList.add("dt", "b9t1-deck");
  return root;
}
function b9t1List() {
  return h("div", { class: "dt-scroll scroll" }, h("div", { class: "t-sec first" }, "Permissions"), h("div", { class: "b9t1-intro" }, B9T1_INTRO));
}
function b9t1TodayRows(sc, say) {
  const rows = B9T1_ROWS.map(([t, d, on]) => b9t1Tog(t, d, on));
  for (const r of rows) r.addEventListener("click", () => {
    r.b9t1Set(!r.b9t1On());
    say(h("b", {}, "Saved at once. "), "No box asks first; the switch is now ", r.b9t1On() ? "on." : "off.");
  });
  sc.append(...rows);
  return rows;
}
/* Scroll a rebuilt panel so its starting row is in sight (the kit does this only on a tab's first showing). */
function b9t1ShowStart(root) {
  const s = $("[data-start]", root), sc = s && s.closest(".scroll");
  if (sc && s.offsetTop) sc.scrollTop = Math.max(0, s.offsetTop - 10);
}

/* Something drawn over the panel (the box, the keyboard stand-in): only its buttons take the ring; B closes it. */
function b9t1Over(root, sc) {
  let cur = null, back = null, onB = null;
  root.addEventListener("deckkey", (e) => { if (cur && e.detail.key === "B") { e.preventDefault(); if (onB) onB(); } });
  return {
    open(node, ringOn, from, whenB) {
      cur = node; back = from; onB = whenB;
      sc.classList.add("is-gone");
      $(".qam", root).append(node);
      Deck.setRing(root, ringOn, { scroll: false });
    },
    close() {
      if (!cur) return;
      cur.remove(); cur = null;
      sc.classList.remove("is-gone");
      if (back && back.isConnected) Deck.setRing(root, back);
    },
  };
}

/* The two-button box. real: the still at its width on the Deck, with no presses. */
function b9t1Box(full, { real = false, onYes, onNo } = {}) {
  const btn = (cls, t) => h(real ? "span" : "button", { class: cls, type: real ? null : "button", "data-stop": real ? null : "", "data-row": real ? null : "b9t1box" }, t);
  const yes = btn("b9t1-bact", "Turn on"), no = btn("b9t1-bsafe", "Cancel");
  if (!real) { yes.addEventListener("click", onYes); no.addEventListener("click", onNo); }
  const box = h("div", { class: real ? "b9t1-pop" : "b9t1-box", role: real ? null : "dialog" },
    h("div", { class: "b9t1-bt" }, B9T1_BOX_T),
    h("div", { class: "b9t1-bw" }, h("p", {}, B9T1_BOX_1), full ? h("p", {}, B9T1_BOX_2) : null),
    h("div", { class: "b9t1-brow" }, yes, no));
  return { box, yes, no };
}

/* ---------- (a1) the new row and its box ---------- */
function b9t1A1Panel(v, log) {
  const say = (...t) => log.replaceChildren(...t);
  const sc = b9t1List();
  const root = b9t1Shell(sc);
  const rows = b9t1TodayRows(sc, say);
  if (v === "today") {
    rows[rows.length - 1].setAttribute("data-start", "");
    say("Today: four rows. Every switch saves the moment you press it, and none asks first.");
    return root;
  }
  const web = b9t1Tog(B9T1_WEB, B9T1_OFF, false, { start: true });
  sc.append(web);
  const over = b9t1Over(root, sc);
  web.addEventListener("click", () => {
    if (web.b9t1On()) { web.b9t1Set(false, B9T1_OFF); say(h("b", {}, "Switched off: "), "no box. It is off at once, and its small line says so."); return; }
    const done = (yes) => {
      over.close();
      if (yes) { web.b9t1Set(true, B9T1_ON); say(h("b", {}, "Turn on: "), "the box closed, the switch is on and its small line changed. Press A again to switch it off: that needs no box."); }
      else say(h("b", {}, "Cancel: "), "the box closed and the switch stayed off. Nothing was saved.");
    };
    const b = b9t1Box(v === "B", { onYes: () => done(true), onNo: () => done(false) });
    over.open(h("div", { class: "b9t1-scrim" }, b.box), b.no, web, () => done(false));
    say(h("b", {}, "The box opened. "), "The ring starts on Cancel, so an A pressed by habit changes nothing. Press Left, then A, to turn it on. B or Cancel keeps it off.");
  });
  say("The new row is last, under Internet downloads, and the ring starts on it. Press A, or tap it.");
  return root;
}
function b9t1A1Card(v) {
  return () => {
    const holder = h("div", { class: "deck-swap" });
    const log = h("p", { class: "b9t1-log", "aria-live": "polite" });
    const put = () => { const root = b9t1A1Panel(v, log); holder.replaceChildren(root); requestAnimationFrame(() => b9t1ShowStart(root)); };
    put();
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", put);
    const out = [];
    if (v === "A") out.push(b9t1Sug("Two sentences say what leaves the Deck and when. The box stays short enough to read at a glance."));
    out.push(holder, log, h("div", { class: "b9t1-ctl" }, again));
    if (v !== "today") {
      const n = b9t1Words(B9T1_BOX_1) + (v === "B" ? b9t1Words(B9T1_BOX_2) : 0);
      out.push(
        b9t1Note("Over the panel the box is drawn narrower. On the Deck it opens in the middle of the screen, at this size:"),
        h("div", { class: "deck-swap" }, b9t1Box(v === "B", { real: true }).box),
        h("p", { class: "b9t1-count" }, `${n} words`),
        b9t1Note(`Counted between the title and the buttons. The longest sentence is ${b9t1Words(B9T1_BOX_1.split(". ")[0])} words.`));
    }
    out.push(b9t1Look(v === "today" ? "the last row, Internet downloads: the new row would go under it."
      : v === "A" ? "whether two sentences say enough before anything leaves the Deck."
        : "whether the three extra sentences are worth a taller box."));
    return out;
  };
}

/* The row under Steam's Kids lock: greyed, off, under the tab's real banner (a state, not a pick). */
function b9t1LockStrip() {
  const col = h("div", { class: "qam b9t1-col" },
    h("div", { class: "t-sec first" }, "Permissions"),
    h("div", { class: "b9t1-lock" }, B9T1_LOCK),
    h("div", { class: "b9t1-intro" }, B9T1_INTRO),
    h("div", { class: "b9t1-cut" }, "Today's four rows follow, all off and greyed."),
    b9t1Tog(B9T1_WEB, B9T1_OFF, false, { off: true }));
  return h("div", { class: "deck-wrap" }, h("div", { class: "deck-scale" }, col));
}

/* ---------- (a2) (a3) (a4): the set-up part under the row, once it is on ---------- */
function b9t1SetupPanel(cfg, log) {
  const say = (...t) => log.replaceChildren(...t);
  const sc = b9t1List();
  const root = b9t1Shell(sc);
  b9t1TodayRows(sc, say);
  const over = b9t1Over(root, sc);
  const st = { service: cfg.services[0], keys: { ollama: false, tavily: false }, addr: "", fromFile: false };
  const ready = () => (st.service === "own" ? !!st.addr : st.keys[st.service]);
  const line = () => (ready() ? B9T1_ON : (cfg.unset || B9T1_NEWS));
  const web = b9t1Tog(B9T1_WEB, line(), true, { start: true });
  const setup = h("div", { class: "b9t1-setup" });
  sc.append(web, setup);

  const render = (ringId) => {
    setup.replaceChildren(...parts());
    if (web.b9t1On()) web.b9t1Set(true, line());
    const el = ringId && $(`[data-b9="${ringId}"]`, setup);
    if (el) Deck.setRing(root, el);
  };
  const stop = (tag, cls, id, ...kids) => h(tag, { type: "button", class: cls, "data-stop": "", "data-b9": id }, ...kids);

  const keyboard = (isKey, from) => {
    const type = h("button", { type: "button", class: "b9t1-bact", "data-stop": "", "data-row": "b9t1kbd" }, isKey ? "Type the example key" : "Type the example address");
    const close = h("button", { type: "button", class: "b9t1-bsafe", "data-stop": "", "data-row": "b9t1kbd" }, "Close");
    const node = h("div", { class: "b9t1-kbd", role: "dialog", "aria-label": "Stand-in for Steam's keyboard" },
      h("div", { class: "b9t1-kbd-tag" }, "Stand-in: Steam's keyboard"),
      h("div", { class: "b9t1-kbd-say" }, isKey
        ? "Steam's own keyboard opens here, over the screen. You type your search key: about 40 characters, once."
        : `Steam's own keyboard opens here, as it does for the PC's address on the Ollama tab. You type the server's address, for example ${B9T1_ADDR}.`),
      h("div", { class: "b9t1-kbd-keys" }, ...Array.from({ length: 30 }, () => h("i"))),
      h("div", { class: "b9t1-brow" }, type, close));
    type.addEventListener("click", () => {
      over.close();
      if (isKey) { st.keys[st.service] = true; st.fromFile = false; } else st.addr = B9T1_ADDR;
      render(isKey ? "remove" : "addr");
      say(h("b", {}, isKey ? "Key saved. " : "Address typed. "), isKey ? `Only its last four characters show, never the whole key. The row's small line changed.` : "No key and no account. The row's small line changed.");
    });
    close.addEventListener("click", () => { over.close(); say(h("b", {}, "Closed: "), "nothing was typed, nothing changed."); });
    over.open(node, type, from, () => close.click());
    say(h("b", {}, "Steam's keyboard would open now. "), "Here a stand-in box opens instead: press A to type an example, or Close.");
  };

  const keyPart = (svc) => {
    if (st.keys[svc]) {
      const rm = stop("button", "b9t1-sbtn", "remove", "Remove");
      rm.addEventListener("click", () => { st.keys[svc] = false; st.fromFile = false; render(cfg.key === "file" ? "file" : "key"); say(h("b", {}, "Removed: "), "the key is gone from the Deck."); });
      return [h("div", { class: "b9t1-saved" }, h("span", {}, st.fromFile ? B9T1_FILE_DONE : B9T1_SAVED), rm)];
    }
    const out = [];
    const kids = [h("span", { class: "b9t1-kl" }, "Search key"), h("span", { class: "b9t1-kv" }, "Not set")];
    if (cfg.key === "file") out.push(h("div", { class: "b9t1-krow static" }, ...kids));
    else { const k = stop("button", "b9t1-krow", "key", ...kids); k.addEventListener("click", () => keyboard(true, k)); out.push(k); }
    if (cfg.key !== "typed") {
      const fb = stop("button", "b9t1-sbtn " + (cfg.key === "file" ? "wide" : "small"), "file", "Read key from file");
      fb.addEventListener("click", () => { st.keys[svc] = true; st.fromFile = true; render("remove"); say(h("b", {}, "Read: "), "the key was read from the file and the file deleted. Only its last four characters show."); });
      out.push(fb, h("div", { class: "b9t1-help" }, B9T1_FILE_LINE));
    }
    return out;
  };

  const parts = () => {
    const out = [];
    if (cfg.services.length > 1) {
      out.push(h("div", { class: "t-title" }, "Search with"), h("div", { class: "t-stack" }, ...cfg.services.map((s) => {
        const b = stop("button", "t-opt" + (st.service === s ? " on" : ""), "svc-" + s, B9T1_SERVICES[s]);
        b.addEventListener("click", () => {
          st.service = s; render("svc-" + s);
          say(h("b", {}, "Search with: "), s === "own" ? "your own server. The key row became an address row." : s === "tavily" ? "Tavily. It needs a key of its own." : "Ollama. It needs a key from a free Ollama account.");
        });
        return b;
      })));
    }
    if (st.service === "own") {
      const f = stop("button", "b9t1-field" + (st.addr ? "" : " empty"), "addr", st.addr);
      f.addEventListener("click", () => keyboard(false, f));
      out.push(h("div", { class: "b9t1-flab" }, "Server address"), f, h("div", { class: "b9t1-help" }, "For people who run SearXNG on a PC at home."));
    } else {
      out.push(...keyPart(st.service));
      if (st.service === "ollama") out.push(h("div", { class: "b9t1-help" }, "Free with an Ollama account."));
    }
    return out;
  };

  web.addEventListener("click", () => {
    const on = !web.b9t1On();
    web.b9t1Set(on, on ? line() : B9T1_OFF);
    setup.hidden = !on;
    say(h("b", {}, on ? "On again. " : "Off: "), on ? "(The box from the first call is left out on this card.)" : "the set-up part folds away.");
  });
  render(null);
  say(cfg.start);
  return root;
}
function b9t1SetupCard(cfg) {
  return () => {
    const holder = h("div", { class: "deck-swap" });
    const log = h("p", { class: "b9t1-log", "aria-live": "polite" });
    const put = () => { const root = b9t1SetupPanel(cfg, log); holder.replaceChildren(root); requestAnimationFrame(() => b9t1ShowStart(root)); };
    put();
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", put);
    return [cfg.why ? b9t1Sug(cfg.why) : null, holder, log, h("div", { class: "b9t1-ctl" }, again), cfg.note ? b9t1Note(cfg.note) : null, b9t1Look(cfg.look)];
  };
}

/* A plain block between two rows of cards (a state strip or a note): placed once the page is built. */
function b9t1After(group, ...nodes) {
  const run = () => {
    const card = $(`#tab-p110-t1 .opt[data-group="${group}"]`);
    if (card && card.parentElement) card.parentElement.after(h("div", { class: "b9t1-between" }, ...nodes));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(run, 0));
  else setTimeout(run, 0);
}
b9t1After("a1", h("h4", {}, "Under Steam's parental controls (a state, not a pick)"),
  h("p", {}, "With either box, the new row is greyed and off under the tab's own banner, like the other four. It cannot be switched on."),
  b9t1LockStrip());
b9t1After("a2", h("p", {}, "Brave's search is left out: it now needs a payment card."));

const B9T1_TWO = ["ollama", "own"];
TABS.push({
  /* shelved by the maintainer on 2026-12-06: the tab stays as drawn, for a later version, and says it needs no pick */
  id: "p110-t1", n: 1, name: "Shelved · Web search: switching it on", stars: 2,
  title: "Shelved, no pick needed · Searching the web: the switch, the box, the search service and the key",
  today: [
    "There is no web search. Every answer comes from the AI and the notes on this Deck (or on your PC).",
    "The Permissions tab has four switches. Each one saves the moment you press it; none of them asks first.",
  ],
  deciding: [
    "Nothing now. You shelved searching the web on 6 December, so this tab needs no pick. The drawings are kept for a later version.",
    "(a1) The new switch, and the box that asks before it turns on: short words, or fuller words?",
    "(a2) Which search services to offer, and where the key or the address goes.",
    "(a3) How a search key gets onto the Deck: typed, read from a file, or both.",
    "(a4) With the switch on and no search service yet: read Steam's own news anyway, or nothing?",
  ],
  howto: "Tap a panel to drive it, or use the pad at the bottom of the page. A (Enter) presses what the white ring is on; B (Esc) is Back. In (a1), press A on “Search the web” to open the box: the ring starts on Cancel, and Left goes to Turn on. Where Steam's keyboard would open, a stand-in box opens instead, with a Close button. Start again resets a panel. The key's last four characters and the server address are examples. Calls a2 to a4 have no Today card: today there is no web search at all, so there is nothing to set up.",
  options: [
    { id: "a1-today", label: "Today", today: true, group: "a1", groupTitle: "(a1) The new row and its box",
      title: "Today: four switches, no web row",
      desc: "What the plugin shows now. Each switch saves at once; nothing asks first.",
      build: b9t1A1Card("today") },
    { id: "a1-A", label: "A", group: "a1",
      title: "A new last row, and a short box",
      desc: "“Search the web” sits under Internet downloads, in the same style. Its small line says whether it is on. Switching it on opens the plugin's own two-button box, with two sentences. Switching it off needs no box.",
      build: b9t1A1Card("A") },
    { id: "a1-B", label: "B", group: "a1",
      title: "The same row, with a fuller box",
      desc: "The same row. The box adds three short sentences: the key stays on the Deck, Steam's parental controls switch it off, and you can switch it off at any time.",
      build: b9t1A1Card("B") },

    { id: "a2-A", label: "A", group: "a2", groupTitle: "(a2) Which search services, and where the key goes",
      title: "Ollama's search only",
      desc: "Under the switch, one row: “Search key”. Pressing it opens Steam's keyboard. Afterwards the row shows only the key's last four characters, with Remove.",
      build: b9t1SetupCard({ services: ["ollama"], key: "typed",
        start: "The switch is on and the set-up part shows under it. Press A on “Search key”.",
        look: "one row and nothing to choose; but someone with no Ollama account cannot search." }) },
    { id: "a2-B", label: "B", group: "a2",
      title: "Ollama's search, or your own search server",
      desc: "A “Search with” choice of two. Ollama needs a free account and a key. Your own server needs only its address, typed the way the PC's address is typed on the Ollama tab.",
      build: b9t1SetupCard({ services: B9T1_TWO, key: "typed",
        why: "One service most people can use for free, and one that needs no account at all and that the test rig can check from start to finish.",
        start: "The switch is on. Press Down twice to “My own search server”, then A: the key row turns into an address row.",
        look: "how the row under the choice changes between a key and an address." }) },
    { id: "a2-C", label: "C", group: "a2",
      title: "The same, plus Tavily",
      desc: "A third choice: Tavily, 1,000 free searches a month, with a key of its own.",
      build: b9t1SetupCard({ services: ["ollama", "own", "tavily"], key: "typed",
        start: "The switch is on, with three services to choose from.",
        look: "three choices make the list longer, on a tab that is short today." }) },

    { id: "a3-A", label: "A", group: "a3", groupTitle: "(a3) How a search key gets onto the Deck",
      title: "Typed with Steam's keyboard",
      desc: "Press “Search key” and type it: about 40 characters, once.",
      build: b9t1SetupCard({ services: B9T1_TWO, key: "typed",
        start: "Press A on “Search key”: Steam's keyboard would open.",
        note: "Once saved, only the key's last four characters show, here and everywhere else.",
        look: "40 characters on the Deck's keyboard is slow, but it needs nothing else." }) },
    { id: "a3-B", label: "B", group: "a3",
      title: "Read from a file",
      desc: "A button, “Read key from file”. You put the key in a file from Desktop mode or a PC; bonsAI reads it, then deletes the file.",
      build: b9t1SetupCard({ services: B9T1_TWO, key: "file",
        start: "Press A on “Read key from file”.",
        note: "Once saved, only the key's last four characters show, here and everywhere else.",
        look: "no typing on the Deck, but you need Desktop mode or a PC to make the file." }) },
    { id: "a3-C", label: "C", group: "a3",
      title: "Both",
      desc: "The typed row, with “Read key from file” as a smaller second button under it.",
      build: b9t1SetupCard({ services: B9T1_TWO, key: "both",
        why: "Typing works for everyone; the file spares a long key from the Deck's keyboard.",
        start: "Two ways in: “Search key” to type it, or the small button to read it from a file.",
        note: "Once saved, only the key's last four characters show, here and everywhere else.",
        look: "two ways in; the second button costs one more line." }) },

    { id: "a4-A", label: "A", group: "a4", groupTitle: "(a4) The switch is on, but no search service is set up yet",
      title: "Read Steam's own news anyway",
      desc: "With the switch on and no key yet, bonsAI still reads Steam's own news page for the running game: patch notes and announcements. Steam's news needs no key.",
      build: b9t1SetupCard({ services: B9T1_TWO, key: "typed", unset: B9T1_NEWS,
        why: "It works for everyone the moment the switch is on, and only the game's number leaves the Deck.",
        start: "Read the row's small line. Add a key or an address and it changes.",
        look: "it works for everyone the moment the switch is on, and only the game's number leaves the Deck." }) },
    { id: "a4-B", label: "B", group: "a4",
      title: "Nothing until a search service is set up",
      desc: "No key, no web. The row's small line says so and points to the set-up part under it.",
      build: b9t1SetupCard({ services: B9T1_TWO, key: "typed", unset: B9T1_UNSET,
        start: "Read the row's small line. Add a key or an address and it changes.",
        look: "nothing leaves the Deck until you add a search service, and the switch alone does nothing." }) },
  ],
});
