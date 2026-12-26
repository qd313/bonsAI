/* ============================================================
   Board 7, tab 8 (plan 108c, calls c1 to c8): a spoiler-chance rating on the chat's summary card.
   Drawn 2026-11-30 on refactor/p108c-m, cut from experimental at d5041f50a. The plan is
   docs/planning/108c-spoiler-chance-for-the-chat-summary.md (sections 1 and 4), the brief section M of
   docs/planning/assets/108c-lane-briefs.md. Every word on a panel is the plugin's own, read that day, except the
   rating's own words, which the plan and the brief propose:
     "What the AI remembers", the head        features/chats/sum-up/SessionSumUpSection.tsx:392-395
     "16 turns · just now"                     sum-up/chatSumUpModel.ts:96-100 (summaryCardMeta)
     the foot                                  chatSumUpModel.ts:125-136 (summaryCardFooter)
     "▾ More below (press Down)", 96-point step SessionSumUpSection.tsx:160-163, the row at :407-409
     "Sum up again" (a summary exists)         chatSumUpModel.ts:193 (the brief's "Sum up this chat" is the label
                                               before the first summary)
     a turn row's words (the question, 48 at most)  features/answer/details/SessionContextStrip.tsx:98-104
     "Spoiler — tap to show", the cover        features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx:547
     "Spoilers: high"                          py_modules/backend/answer/chip_short_labels.py:66-71
   Presses, as the code has them today (SessionSumUpSection.tsx header, :18-39): Down from Sum up reaches the card;
   on the card Down and Up move its text 96 points and the ring stays, and leave from the text's end or top; A does
   nothing on the card. Drawn, not read: A opening a covered card and A covering it again (lane C builds what is
   picked here), and the Session box's place in the chat column (6 points in from each side).
   Every name here starts with b7t8 or B7T8 so it cannot clash with another tab's file.
   ============================================================ */

const B7T8_HEAD = "What the AI remembers";
const B7T8_META = "16 turns · just now";
const B7T8_SUMUP = "Sum up again";
const B7T8_MORE = "▾ More below (press Down)";
const B7T8_FOOT = "Plus the newest 2 turns, word for word · 1 hidden note left out";
const B7T8_COVERS = ["Spoiler — tap to show", "This summary may hold spoilers. Press A to read."];
const B7T8_ROWS = ["how do i beat the mantis lords", "which charms help on a steel soul run", "where do i find the mantis claw"];
const B7T8_STEP = 96;          // the card's own text step (SessionSumUpSection.tsx CARD_TEXT_STEP_PX)
const B7T8_STEP_MS = 1300;     // Show me: one press about every second and a bit
const B7T8_LARGE = 1.15;       // Large text (chatTextSize.ts)
const B7T8_ROOM = 299;         // the Deck's own screen: the pane's top to the dock's top (cardFit test)
const B7T8_LINE = 281;         // the brief's line: today's card at its tallest, with 8 kept above and below
const B7T8_REVEAL = 8;         // what the reveal keeps above and below the card

const B7T8_REASONS = {
  ending: "An ending was answered in the open.",
  boss: "It names a boss you did not ask about.",
  consent: "Some answers were given with spoilers on.",
  uncovered: "Some risky answers had nothing covered.",
};
const B7T8_REASON_KEYS = ["ending", "boss", "consent", "uncovered"];
const B7T8_REASON_SHORT = { ending: "An ending", boss: "A boss you did not ask about", consent: "Spoilers were on", uncovered: "Nothing was covered" };
/* The one line of the summary that goes with each reason, so the drawn card reads as one story. */
const B7T8_RISKY_LINE = {
  ending: "Asked how the story ends, with spoilers okay; answered in full.",
  boss: "Asked about the next area; the answer named the boss waiting there.",
  consent: "Two answers were given with spoilers okay.",
  uncovered: "Asked about a late boss; nothing in that answer was covered.",
};
function b7t8Lines(level, reason, long) {
  const lines = [
    "Playing Hollow Knight, a first run on Steel Soul.",
    "Stuck on the Mantis Lords; learning their three moves first.",
    "Charms in use: Quick Slash and Unbreakable Strength.",
    level === "low" ? "Wants short answers without item lists." : B7T8_RISKY_LINE[reason],
    "Found the Mantis Claw after asking where it was.",
    "Next, wants a safe route to the next area.",
  ];
  if (long) lines.push(...B7T8_LONG);
  return lines;
}
/* Only for the "at its tallest" reading: a long chat's summary, so the text scrolls and the More below row shows. */
const B7T8_LONG = [
  "Asked which mask shards are easy to reach early.", "Bought the map and quill from the shop in town.",
  "Prefers to explore before fighting optional bosses.", "Lost a run of Geo twice in the same spot.",
  "Asked whether Steel Soul can be paused safely.", "Plays in short sessions on the Deck.",
  "Wants to know when to buy the lantern.", "Asked how to heal faster in a fight.",
  "Finds the platforming harder than the bosses.", "Uses the dash a lot and asked for a charm to help.",
  "Asked how many charm notches are in the game.", "Plans to come back for the hidden areas later.",
];

/* the words switch, shared by every card on the tab */
const B7T8 = { wording: "chance", onWording: [] };
const B7T8_WORDINGS = [
  { id: "chance", label: "“Spoiler chance: high”" },
  { id: "spoilers", label: "“Spoilers: high”" },
  { id: "may", label: "“May hold spoilers”" },
];
function b7t8Words(level) {
  if (B7T8.wording === "chance") return `Spoiler chance: ${level}`;
  if (B7T8.wording === "spoilers") return `Spoilers: ${level}`;
  return level === "low" ? "Spoilers unlikely" : "May hold spoilers";
}

/* What each look shows at a level. tag: in the head; footLine: the rating in the foot ("loud" coloured, "quiet" not);
   reasonFirst: the reason as the foot's first line; cover: the lines covered until A. */
function b7t8Parts(look, level) {
  if (look === "A") return { footLine: "loud" };
  if (look === "B") return { tag: true, reasonFirst: level !== "low" };
  if (look === "C") return { tag: true, reasonFirst: level !== "low", cover: level === "high" };
  if (look === "D") return level === "low" ? {} : level === "medium" ? { footLine: "quiet" } : { tag: true, reasonFirst: true, cover: true };
  return {};
}

/* One summary card. st: { level, reason, open, cover (0 or 1) }. */
function b7t8Card(look, st, { scale = 1, long = false, stop = true } = {}) {
  const p = b7t8Parts(look, st.level);
  const words = typeof st.words === "function" ? st.words(st.level) : b7t8Words(st.level);
  const reason = B7T8_REASONS[st.reason];
  const covered = !!p.cover && !st.open;
  const head = h("div", { class: "b7t8-head" }, h("span", {}, B7T8_HEAD),
    h("span", { class: "b7t8-head-r" }, p.tag ? h("span", { class: "b7t8-tag " + st.level }, words) : null, h("span", {}, B7T8_META)));
  const foot = h("div", { class: "b7t8-foot" });
  if (p.footLine) {
    foot.append(h("span", { class: "b7t8-foot-r" + (p.footLine === "quiet" ? " quiet" : "") },
      h("b", { class: p.footLine === "quiet" ? null : "b7t8-lv " + st.level }, words), st.level === "low" ? "" : " · " + reason));
  }
  if (p.reasonFirst && !covered) foot.append(h("span", { class: "b7t8-foot-r" }, reason));
  foot.append(B7T8_FOOT);
  const body = covered
    ? h("div", { class: "b7t8-cover" }, h("div", { class: "b7t8-cover-t" }, B7T8_COVERS[st.cover || 0]), h("div", { class: "b7t8-cover-s" }, reason))
    : h("ul", { class: "b7t8-lines" }, ...b7t8Lines(st.level, st.reason, long).map((l) => h("li", {}, l)));
  const text = h("div", { class: "b7t8-text" }, body, foot);
  const more = h("div", { class: "b7t8-more", hidden: true });
  const card = h("div", { class: "b7t8-card", "data-stop": stop ? "" : null, role: stop ? "button" : null, "aria-label": B7T8_HEAD,
    style: scale !== 1 ? `--b7t8-ts:${scale}` : null }, head, text, more);
  card.b7t8 = { text, more, covered };
  return card;
}
/* The More below row, as the plugin reads it: none while the text fits; the sign while more is below; empty at the end. */
function b7t8ReadMore(card) {
  const { text, more } = card.b7t8;
  const room = text.scrollHeight - text.clientHeight;
  if (room <= 1) { more.hidden = true; more.textContent = ""; return "fits"; }
  more.hidden = false;
  const below = text.scrollTop < room - 1;
  more.textContent = below ? B7T8_MORE : "";
  return below ? "below" : "end";
}
const b7t8Zoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;

/* One Main tab, 300 by 454, with Show details open on the Session box. st is the card's state, shared with the
   controls under the panel; hear(said) gets a plain line about what just happened. */
let B7T8_UID = 0;
function b7t8Panel(look, st, hear) {
  ++B7T8_UID;
  const tell = (t) => hear && hear(t);
  const sc = h("div", { class: "scroll k2-scroll" });
  const schip = h("button", { class: "b7t8-schip", type: "button", "data-stop": "" }, "Session · 3");
  const sumup = h("button", { class: "b7t8-sumup", type: "button", "data-stop": "", "data-start": "" }, B7T8_SUMUP);
  const rows = B7T8_ROWS.map((q, i) => h("button", { class: "b7t8-row" + (i === B7T8_ROWS.length - 1 ? " on" : ""), type: "button", "data-stop": "" }, q));
  const mhost = h("div", { class: "b7t8-mhost", "aria-hidden": "true" });
  const box = h("div", { class: "b7t8-box" }, sumup, ...rows, mhost);
  /* Part 4 only: the newest answer's own spoiler chip, beside the Session chip, as on the Deck (block M's picture). */
  const achip = st.chip ? h("button", { class: "b7t8-achip", type: "button", "data-stop": "" }, st.chip) : null;
  sc.append(h("div", { class: "b7t8-chiprow" + (achip ? " two" : "") }, achip, schip), box);
  const holder = h("div", { style: "display:contents" }, tabBar2(0), nameRow2("Hollow Knight help", 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc,
    dock2({ game: "Hollow Knight" }));
  const root = deckFrame({ body: holder, header: false });
  root.classList.add("b7t8");

  let card = null;
  function draw() {
    const hadRing = !!card && card.classList.contains("ring");
    const next = b7t8Card(look, st);
    next.addEventListener("click", () => pressA());
    next.b7t8.text.addEventListener("scroll", () => b7t8ReadMore(next));
    if (card) card.replaceWith(next); else sumup.after(next);
    card = next;
    if (hadRing) Deck.setRing(root, card, { scroll: false });
    b7t8ReadMore(card);
  }
  const coverable = () => !!b7t8Parts(look, st.level).cover;
  function pressA() {
    if (coverable()) {
      st.open = !st.open;
      draw();
      Deck.setRing(root, card);
      tell(st.open ? "A opens the card: the summary's lines show, and the ring stays on the card. Down and Up now move its text. A again covers it."
        : "A covers the card again.");
    } else tell("A does nothing on the card, as today. With this look there is nothing to open.");
  }

  root.addEventListener("deckkey", (e) => {
    const { key, stop } = e.detail;
    if (!card || stop !== card) return;
    if (key === "A") { e.preventDefault(); pressA(); return; }
    if (key !== "Down" && key !== "Up") return;
    if (card.b7t8.covered) return; // nothing to scroll while covered: the press leaves the card at once
    const t = card.b7t8.text, from = t.scrollTop, max = t.scrollHeight - t.clientHeight;
    t.scrollTop = Math.max(0, Math.min(max, from + (key === "Down" ? 1 : -1) * B7T8_STEP));
    b7t8ReadMore(card);
    if (Math.abs(t.scrollTop - from) >= 1) {
      e.preventDefault();
      tell(key === "Down" ? "Down moves the card's text a step; the ring stays on the card." : "Up moves the card's text back a step; the ring stays on the card.");
    }
  });
  sumup.addEventListener("click", () => tell("Sum up again writes a new summary. Not part of this drawing."));
  schip.addEventListener("click", () => tell("The Session chip opens and closes this box. Not part of this drawing."));
  for (const r of rows) r.addEventListener("click", () => tell("A on a turn row shows what that turn sent with it. Not part of this drawing."));

  const api = {
    root,
    reset() {
      st.open = false;
      draw();
      card.b7t8.text.scrollTop = 0;
      b7t8ReadMore(card);
      sc.scrollTop = 0;
      Deck.setRing(root, sumup, { scroll: false });
    },
    redraw() { draw(); },
    /* One press, and a plain line about what it did. */
    press(key) {
      const before = Deck.current(root);
      const t0 = card.b7t8.text.scrollTop;
      Deck.press(root, key);
      const after = Deck.current(root);
      if (key === "A" && after === card) {
        if (!coverable()) return "A: nothing happens. A does nothing on the card, as today.";
        return st.open ? "A: the cover opens and the summary's lines show. The ring stays on the card." : "A: the card is covered again.";
      }
      if (after === card && before === card) return Math.abs(card.b7t8.text.scrollTop - t0) >= 1 ? `${key}: the card's text moves a step; the ring stays on the card.` : `${key}: nothing moves.`;
      if (after === card) return card.b7t8.covered ? `${key}: the ring moves to the card. It is covered: none of the summary shows yet.`
        : `${key}: the ring moves to the card, shown whole above the question box.`;
      if (after === sumup) return `${key}: the ring is on Sum up again.`;
      if (after === schip) return `${key}: the ring is on the Session chip, above the box.`;
      if (after === rows[0]) return before === card && card.b7t8.covered ? "Down: a covered card has nothing to scroll, so the ring leaves it for the first turn row."
        : "Down: the card's text is at its end, so the ring leaves it for the first turn row.";
      return `${key}: the ring moves on.`;
    },
    onFirstRow: () => Deck.current(root) === rows[0],
    /* The card's own height, read from a copy of it drawn out of sight in the same column: as drawn (Normal text),
       and at its tallest (a long summary, so the text scrolls and the More below row shows, at Large text). */
    measure() {
      if (!card || !card.offsetWidth) return null;
      const z = b7t8Zoom();
      const read = (s, opts) => {
        const c = b7t8Card(look, s, { ...opts, stop: false });
        mhost.append(c);
        b7t8ReadMore(c);
        const px = c.getBoundingClientRect().height / z;
        const headPx = c.firstChild.getBoundingClientRect().height / z;
        c.remove();
        return { px, headPx };
      };
      const states = look === "today" ? [{ label: "No rating", level: "low" }]
        : [{ label: "Low", level: "low" }, { label: "Medium", level: "medium" }].concat(b7t8CoverableAt(look, "high")
          ? [{ label: "High, covered", level: "high", open: false }, { label: "High, opened", level: "high", open: true }]
          : [{ label: "High", level: "high" }]);
      return states.map((x) => {
        const s = { ...st, level: x.level, open: !!x.open };
        const drawn = read(s, {}), large = read(s, { scale: B7T8_LARGE, long: true });
        return { label: x.label, drawn: drawn.px, tallest: large.px, headLarge: large.headPx };
      });
    },
  };
  root.b7t8 = api;
  api.reset();
  return root;
}
const b7t8CoverableAt = (look, level) => !!b7t8Parts(look, level).cover;

function b7t8WhenSeen(el, fn) {
  const go = () => { if (el.getClientRects().length && el.offsetHeight) { try { fn(); } catch (err) { console.error(err); } } };
  if (typeof IntersectionObserver !== "undefined") new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) go(); }).observe(el);
  /* the tab is hidden when the page opens: read again once the panel has a size */
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(go).observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
}
/* A row of buttons where one is picked. */
function b7t8Seg(label, items, cur, onPick) {
  const btns = items.map(([id, text]) => {
    const b = h("button", { type: "button", "aria-pressed": String(id === cur) }, text);
    b.addEventListener("click", () => { for (const x of btns) x.setAttribute("aria-pressed", String(x === b)); onPick(id); });
    return b;
  });
  const row = h("div", { class: "b7t8-seg", role: "group", "aria-label": label }, h("span", {}, label), ...btns);
  row.btns = btns;
  return row;
}

/* ---------- Part 1: the looks ---------- */
const B7T8_TEXT = {
  today: { watch: "Watch the ring go from Sum up again to the card, then on to the first turn row.", cost: "nothing to build." },
  A: { watch: "Watch the foot: the rating is the first thing in it, at every level. On a long summary it sits at the end of the text, so it shows only once you have scrolled down to it.",
    cost: "adds no D-pad stop and no press. The head is untouched." },
  B: { watch: "Watch the head: the tag sits beside the turn count, coloured by level. Try the words switch at the top of the tab: longer words push the head onto two lines.",
    cost: "adds no D-pad stop and no press. The card's head may wrap onto two lines at Large text (the heights below show when)." },
  C: { watch: "Set it to High and press Show me: the ring lands on a covered card, A opens it, and Down then reads on, as today.",
    cost: "adds no D-pad stop; one more press to read at high. A on the card, which does nothing today, opens it, and A again covers it (drawn this way; say if it should stay open)." },
  D: { watch: "Flip between Low, Medium and High: at low the card is today's; at medium one quiet line joins the foot; at high come the tag and the cover.",
    cost: "adds no D-pad stop; one more press to read at high, as in C. At high the head may wrap at Large text, as in B." },
};

function b7t8LookCard(look, { rec = false } = {}) {
  return () => {
    const said = h("span", { class: "b7t8-said", "aria-live": "polite" });
    const tell = (t) => { said.textContent = t || ""; };
    const st = { level: look === "today" ? "low" : "high", reason: "ending", open: false, cover: 0 };
    const panel = b7t8Panel(look, st, tell);
    const api = panel.b7t8;
    const startLine = () => (b7t8CoverableAt(look, st.level) ? "Back to the start: the ring is on Sum up again, and the card below it is covered."
      : "Back to the start: the ring is on Sum up again, with the card below it.");

    /* Show me: the keys light up as they are pressed */
    const caps = h("div", { class: "b7t8-caps", "aria-label": "The presses" });
    let capEls = [];
    const plan = () => ["Down"].concat(b7t8CoverableAt(look, st.level) ? ["A"] : [], ["Down"]);
    const capOf = (k) => h("span", { class: "b7t8-cap" }, { Down: "▼", Up: "▲", A: "A" }[k]);
    const count = h("span", {});
    function drawCaps(keys) {
      capEls = keys.map(capOf);
      count.textContent = `${keys.length} ${keys.length === 1 ? "press" : "presses"}`;
      caps.replaceChildren(h("span", {}, "From Sum up again:"), ...capEls, count);
    }
    drawCaps(plan());
    const light = (i) => capEls.forEach((c, j) => { c.classList.toggle("on", j === i); c.classList.toggle("done", j < i); });
    const timers = [];
    const stopRun = () => { while (timers.length) clearTimeout(timers.pop()); };
    function run() {
      stopRun();
      api.reset();
      Deck.activate(panel);
      const keys = plan();
      drawCaps(keys);
      tell(startLine());
      let i = 0;
      const tick = () => {
        if (i >= keys.length) {
          if (!api.onFirstRow() && keys.length < 8) { keys.push("Down"); capEls.push(capOf("Down")); count.before(capEls[capEls.length - 1]); count.textContent = `${keys.length} presses`; }
          else { light(capEls.length); tell(said.textContent + " That is the whole walk."); return; }
        }
        light(i);
        tell(api.press(keys[i]));
        i += 1;
        timers.push(setTimeout(tick, B7T8_STEP_MS));
      };
      timers.push(setTimeout(tick, 900));
    }
    const show = h("button", { type: "button", class: "b7t8-show" }, "▶ Show me");
    const again = h("button", { type: "button" }, "Start again");
    show.addEventListener("click", run);
    again.addEventListener("click", () => { stopRun(); drawCaps(plan()); api.reset(); tell(startLine()); });

    /* the sizes, read from the drawing */
    const meas = h("div", { class: "b7t8-meas" }, "Measuring…");
    const n1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, "");
    function measure() {
      const m = api.measure();
      if (!m) return;
      const cell = (x) => {
        const withRoom = x.tallest + 2 * B7T8_REVEAL;
        const over = withRoom > B7T8_LINE + 0.4;
        return h("td", { class: over ? "over" : "" }, h("b", {}, n1(x.tallest)), ` + ${2 * B7T8_REVEAL} = `, h("b", {}, n1(withRoom)),
          over ? (withRoom > B7T8_ROOM ? " — does not fit in 299" : ` — over ${B7T8_LINE} by ${n1(withRoom - B7T8_LINE)}`) : " ✓");
      };
      const rowsEl = m.map((x) => h("tr", {}, h("td", {}, x.label), h("td", {}, h("b", {}, n1(x.drawn))), cell(x)));
      const worst = m.reduce((a, x) => (x.tallest > a.tallest ? x : a), m[0]);
      const worstRoom = worst.tallest + 2 * B7T8_REVEAL;
      const verdict = worstRoom > B7T8_ROOM ? `It does not fit: ${worst.label.toLowerCase()} at its tallest needs ${n1(worstRoom)} of the 299 points.`
        : worstRoom > B7T8_LINE + 0.4 ? `Over the ${B7T8_LINE}-point line: ${worst.label.toLowerCase()} at its tallest takes ${n1(worstRoom)} (its head wraps at Large text). It still fits in the 299 the Deck leaves.`
          : `Every state fits within ${B7T8_LINE} points.`;
      meas.replaceChildren(
        h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Level"), h("th", {}, "As drawn"), h("th", {}, "At its tallest, plus 8 above and below"))), h("tbody", {}, ...rowsEl)),
        h("span", {}, verdict),
        h("small", {}, "The card's own height in points, measured on this drawing. “At its tallest” is a long summary at Large text, so the text scrolls and the More below row shows. The Deck's own screen leaves 299 points above the question box; the brief's line is 281, today's card at its tallest. Measured in this page's font: on claude.ai that is Steam's own."));
    }
    b7t8WhenSeen(panel, measure);

    /* the switches under the panel */
    const ctlKids = [show, again];
    let reasonSeg = null;
    const changed = (line) => { stopRun(); drawCaps(plan()); api.reset(); measure(); tell(line); };
    const out = [];
    if (rec) out.push(h("p", { class: "b7t8-rec" }, "Recommended in the plan"));
    out.push(caps, panel);
    if (look !== "today") {
      const levelSeg = b7t8Seg("Level", [["low", "Low"], ["medium", "Medium"], ["high", "High"]], st.level, (lv) => {
        st.level = lv;
        for (const b of reasonSeg.btns) b.disabled = lv === "low";
        changed(lv === "low" ? "Low: no reason is shown at low." : `${lv[0].toUpperCase() + lv.slice(1)}. ${startLine()}`);
      });
      reasonSeg = b7t8Seg("Reason", B7T8_REASON_KEYS.map((k) => [k, B7T8_REASON_SHORT[k]]), st.reason, (k) => {
        st.reason = k;
        changed(`The reason now reads: “${B7T8_REASONS[k]}”`);
      });
      out.push(levelSeg, reasonSeg);
      if (look === "C" || look === "D") {
        out.push(b7t8Seg("Cover", B7T8_COVERS.map((t, i) => [i, `“${t}”`]), 0, (i) => { st.cover = i; changed("The cover's words changed. Set the level to High to see them."); }));
      }
    }
    B7T8.onWording.push(() => { api.redraw(); measure(); });
    out.push(h("div", { class: "b7t8-ctl" }, ...ctlKids, said), meas,
      h("p", { class: "b7t8-watch" }, B7T8_TEXT[look].watch),
      h("p", { class: "b7t8-cost" }, h("b", {}, "What it costs to build: "), B7T8_TEXT[look].cost));
    tell(startLine());
    return out;
  };
}

/* ---------- Part 2: what the rating means ---------- */
/* A small card at true size, not pressable: today's card with the rating in its foot, so it always shows. */
function b7t8MiniCard(lines, foot, ratings) {
  const f = h("div", { class: "b7t8-foot" },
    ...ratings.map(([words, level, reason]) => h("span", { class: "b7t8-foot-r" }, h("b", { class: "b7t8-lv " + level }, words), reason ? " · " + reason : "")), foot);
  const card = h("div", { class: "b7t8-card" },
    h("div", { class: "b7t8-head" }, h("span", {}, B7T8_HEAD), h("span", { class: "b7t8-head-r" }, h("span", {}, "12 turns · just now"))),
    h("div", { class: "b7t8-text" }, h("ul", { class: "b7t8-lines" }, ...lines.map((l) => h("li", {}, l))), f));
  return h("div", { class: "b7t8-mini-wrap" }, h("div", { class: "b7t8-mini b7t8" }, card));
}
/* The reason drawn for (b) in example 2: none of the plan's four sentences says it. */
const B7T8_B_COVERED = "An answer in this chat had a spoiler covered.";
const B7T8_EXAMPLES = [
  { title: "Example 1: you asked how it ends, with spoilers okay",
    story: ["You ask: “How does the story end? Spoilers are okay.”", "bonsAI answers in full. Nothing is covered, because you said spoilers are okay.",
      "Later the chat sums itself up, and the summary keeps that answer."],
    lines: ["Playing Hollow Knight, close to the end.", "Asked how the story ends, with spoilers okay; answered in full.", "Wants short answers."],
    foot: "Plus the newest 2 turns, word for word",
    a: ["high", "ending"], b: ["high", "ending"],
    aSays: "Both read high: the ending is in what the AI remembers, and the chat leans that way too." },
  { title: "Example 2: a boss tip that was covered",
    story: ["You ask how to get through the next area.", "The answer names a boss you did not ask about, so that part is covered (“Spoiler — tap to show”).",
      "Later the chat sums itself up. The covered part is left out of the summary, and the card already says “1 hidden note left out”."],
    lines: ["Playing Hollow Knight, a first run.", "Asked how to get through the next area; got a safe route.", "Wants short answers."],
    foot: "Plus the newest 2 turns, word for word · 1 hidden note left out",
    a: ["low", null], b: ["medium", "covered"] },
];
function b7t8MeanCard(which) {
  return () => {
    const box = h("div", { style: "display:grid;gap:12px" });
    const draw = () => {
      box.replaceChildren(...B7T8_EXAMPLES.map((ex) => {
        const reasonText = (r) => (r === "covered" ? B7T8_B_COVERED : r ? B7T8_REASONS[r] : "");
        const rA = [b7t8Words(ex.a[0]), ex.a[0], reasonText(ex.a[1])], rB = [b7t8Words(ex.b[0]), ex.b[0], reasonText(ex.b[1])];
        const ratings = which === "a" ? [rA] : which === "b" ? [rB]
          : [[`What it remembers: ${ex.a[0]}`, ex.a[0], ""], [`The whole chat: ${ex.b[0]}`, ex.b[0], ""]];
        const other = which === "a" ? `Under (b), the same chat reads ${ex.b[0]}.` : which === "b" ? `Under (a), the same chat reads ${ex.a[0]}.` : "";
        const reads = which === "c" ? `Two lines: what it remembers reads ${ex.a[0]}, the whole chat ${ex.b[0]}.`
          : `${which === "a" ? "(a)" : "(b)"} reads ${which === "a" ? ex.a[0] : ex.b[0]}.`;
        const why = ex.a[0] === "low" && which === "a" ? " The covered tip was left out of the summary, and the card already says so." : "";
        return h("div", { class: "b7t8-ex" }, h("h5", {}, ex.title), h("ol", {}, ...ex.story.map((s) => h("li", {}, s))),
          b7t8MiniCard(ex.lines, ex.foot, ratings),
          h("p", { class: "b7t8-reads" }, h("b", {}, reads), why),
          other ? h("p", { class: "b7t8-other" }, other) : null);
      }));
    };
    draw();
    B7T8.onWording.push(draw);
    const out = [];
    if (which === "a") out.push(h("p", { class: "b7t8-rec" }, "Recommended in the plan"));
    out.push(box);
    if (which === "b") out.push(h("p", { class: "b7t8-other" }, `Example 2's reason here, “${B7T8_B_COVERED}”, is drawn for this card only: the plan has no sentence for it yet.`));
    out.push(h("p", { class: "b7t8-cost" }, h("b", {}, "What it costs to build: "),
      which === "a" ? "the count looks only at what reached the summary. Something you can act on: read the card or not."
        : which === "b" ? "the same count with one switch changed, so it also counts covered parts and risky topics. This is the wording on file from September."
          : "both counts, and one more line on the card at every level."));
    return out;
  };
}

/* ---------- Part 3: the other questions ---------- */
function b7t8RestCard() {
  return () => [
    h("p", { class: "b7t8-rec" }, "Recommended in the plan: yes to all six"),
    h("ol", { class: "b7t8-rest" },
      h("li", {}, h("b", {}, "Should the AI be warned about a risky summary? "), h("em", {}, "Only if the test shows it repeating spoilers"), " from a summary (2 or more times in 18 tries). Then one sentence tells it not to repeat story details unless you ask."),
      h("li", {}, h("b", {}, "Keep answers you saw with spoilers okay out of the summary? "), h("em", {}, "Not for now."), " The summary may keep them, and the rating says so."),
      h("li", {}, h("b", {}, "Should the AI rate its own summary? "), h("em", {}, "No: the plugin counts it,"), " from things it already saves. No extra wait, and nothing new for Stop to stop."),
      h("li", {}, h("b", {}, "A setting for it? "), h("em", {}, "No new setting.")),
      h("li", {}, h("b", {}, "Chats summed up before this is built? "), h("em", {}, "No rating"), " until the chat is summed up again."),
      h("li", {}, h("b", {}, "Can a chat's rating go down? "), h("em", {}, "Never by itself."), " It stays at the highest it reached; a new chat starts clean.")),
    h("p", { class: "b7t8-other" }, "Not this? Say which one in the comment box, and what you would rather have."),
  ];
}

/* ---------- Part 4: next to the answer's own chip (added 2026-12-01, after the pick) ---------- */
/* Block M's picture of the Deck (2026-11-30) shows a chip the parts above left out: the row the Session chip sits in
   also holds the newest answer's own spoiler chip ("Spoilers: low", chip_short_labels.spoiler_short_label). It rates
   the newest answer only; the card's new line rates the summary. Drawn here so the two can be seen together. */
const B7T8_PAIR_WORDS = { a: (lv) => `Spoiler chance: ${lv}`, b: (lv) => `Summary's spoiler chance: ${lv}` };
function b7t8PairCard(which) {
  return () => {
    const said = h("span", { class: "b7t8-said", "aria-live": "polite" });
    const st = { level: "high", reason: "ending", open: false, cover: 0, chip: "Spoilers: low", words: B7T8_PAIR_WORDS[which] };
    const panel = b7t8Panel("A", st, (t) => { said.textContent = t || ""; });
    const reads = h("p", { class: "b7t8-reads" });
    const sayReads = () => {
      reads.replaceChildren(h("b", {}, "On screen together: "), `the chip “${st.chip}” above the box, and “${st.words(st.level)}` +
        (st.level === "low" ? "”" : ` · ${B7T8_REASONS[st.reason]}”`) + " in the card's foot.");
    };
    sayReads();
    /* As on the Deck once the card's text is scrolled to its end: Down onto the card, then Down until the text stops.
       The Session chip's row stays in view (measured on this drawing: the chips at the pane's top, the line above the dock). */
    const toLine = () => {
      const a = panel.b7t8;
      a.reset();
      a.press("Down");
      for (let i = 0; i < 4; i++) {
        const t = panel.querySelector(".b7t8-card .b7t8-text");
        if (!t || t.scrollTop >= t.scrollHeight - t.clientHeight - 1) break;
        a.press("Down");
      }
      /* This frame is about 30 points shorter here than the Deck (block M's picture shows the chips, Sum up and the
         whole card at once), so bring the chips' row back to the pane's top: the line stays above the question box. */
      const chipsBack = () => {
        const sc = panel.querySelector(".scroll"), row = panel.querySelector(".b7t8-chiprow");
        const off = (row.getBoundingClientRect().top - sc.getBoundingClientRect().top) / b7t8Zoom();
        if (off < 0) sc.scrollTop = Math.max(0, sc.scrollTop + off - 2);
      };
      /* after the reveal that bringing the card whole has started */
      setTimeout(chipsBack, 450);
    };
    let seen = false;
    b7t8WhenSeen(panel, () => { if (!seen) { seen = true; toLine(); } });
    const levelSeg = b7t8Seg("Card", [["low", "Low"], ["medium", "Medium"], ["high", "High"]], st.level, (lv) => { st.level = lv; toLine(); sayReads(); });
    const chipSeg = b7t8Seg("Chip", [["Spoilers: low", "“Spoilers: low”"], ["Spoilers: high", "“Spoilers: high”"]], st.chip, (c) => {
      st.chip = c; panel.querySelector(".b7t8-achip").textContent = c; sayReads();
    });
    const out = [];
    if (which === "b") out.push(h("p", { class: "b7t8-rec" }, "Recommended"));
    out.push(h("p", { class: "b7t8-story" }, which === "a"
      ? "On the Deck, the row above the Session box also holds the newest answer's own spoiler chip, “Spoilers: low” in the picture the Deck took on 30 November. That chip rates only the last answer. The new line rates what the AI remembers. They can disagree: an ending answered early in the chat makes the summary high, while the newest answer, a tip about battery life, reads low."
      : "The same line, with one word saying it is about the summary and not the newest answer. The reason after it does not change."));
    if (which === "a") {
      out.push(h("figure", { class: "b7t8-fig" },
        h("img", { src: "media/b7t8-deck-chip-above-card.png", alt: "The Deck on 30 November: the chip Spoilers: low, then Session · 32, above Sum up again and the summary card", width: "300", height: "415", loading: "lazy" }),
        h("figcaption", {}, h("b", {}, "Your Deck today"), " (30 November, the test chat): the newest answer's chip “Spoilers: low” sits right above the card.")));
    }
    out.push(h("p", { class: "b7t8-watch" }, "Drawn after Down twice, the way the Deck shows it once the card's text is scrolled to its end: the line in view under the chips. The bottom edge of the card tucks under the question box here; on the Deck there is room for it."),
      panel, levelSeg, chipSeg, reads,
      h("p", { class: "b7t8-cost" }, h("b", {}, "What it costs to build: "), which === "a"
        ? "nothing more: this is what is being built now."
        : "one word more in the line, nothing else. The line already wraps onto two lines at medium and high, so the card grows by nothing more than it does today."));
    return out;
  };
}

/* the story above the cards, and the words switch */
function b7t8Top() {
  const note = h("p", {}, "");
  const sayNote = () => { note.textContent = B7T8.wording === "may" ? "With these words, medium and high both read “May hold spoilers”: only the colour tells them apart. Low reads “Spoilers unlikely”." : "Applied to every card on this tab."; };
  sayNote();
  const seg = b7t8Seg("Words", B7T8_WORDINGS.map((w) => [w.id, w.label]), B7T8.wording, (id) => {
    B7T8.wording = id; sayNote();
    for (const fn of B7T8.onWording) fn();
  });
  return h("div", {},
    h("p", { class: "b7t8-story" }, "When a chat gets long, bonsAI sums it up, and the card under Show details → Session shows what the AI remembers. This plan adds how likely that summary is to hold a spoiler: low, medium or high, with one short reason that never names the spoiler. How should it look, and what should it mean?"),
    h("p", { class: "b7t8-recs" }, "Recommended in the plan: ", h("b", {}, "D, the mix"), " for the look; ", h("b", {}, "(a)"), " for what the rating means; and ", h("b", {}, "yes"), " to the other six questions."),
    h("div", { class: "b7t8-wording" }, seg, note));
}

TABS.push({
  id: "p108c", n: 8, name: "108c: spoiler chance", stars: 3,
  title: "108c: how likely the chat's summary is to hold a spoiler",
  controls: b7t8Top,
  today: [
    "The card under Sum up again shows what the AI remembers: how many turns it covers, five or six short lines, and a foot such as “Plus the newest 2 turns, word for word · 1 hidden note left out”.",
    "Nothing says how likely the summary is to hold a spoiler. The card is a stop for the ring; A does nothing on it; Down and Up move its text, then leave it.",
  ],
  deciding: [
    "Part 1: how the rating looks (a line in the foot, a tag in the head, covered at high, or the mix), and which words.",
    "Part 2: what the rating means. This one needs your own word.",
    "Part 3: the other six questions, each with a recommendation.",
    "Part 4 (added 1 December, after your picks): the line next to the newest answer's own spoiler chip.",
  ],
  howto: "Under each panel, pick Low, Medium or High and a reason, then press Show me: the keys light up as they are pressed, slowly, and the line under the panel says what each did. To try it yourself, tap a panel, then use the pad at the bottom of the page: the ring starts on Sum up again. The words switch above changes every card at once. Every panel is the Deck's real size; the heights under each are measured from the drawing.",
  options: [
    { id: "today", group: "c2", groupTitle: "Part 1: how the rating looks, and what high does", label: "Today", today: true, title: "Today: no rating",
      desc: "For comparison: the card as it is now.", build: b7t8LookCard("today") },
    { id: "A", group: "c2", label: "A", title: "A line in the card's foot",
      desc: "The rating and its reason as the foot's first line, at every level. The head stays as it is.", build: b7t8LookCard("A") },
    { id: "B", group: "c2", label: "B", title: "A small tag in the head",
      desc: "A tag beside the turn count, coloured by level. The reason is the foot's first line.", build: b7t8LookCard("B") },
    { id: "C", group: "c2", label: "C", title: "Covered at high",
      desc: "The tag as in B. At high the summary's lines are covered, like a spoiler in an answer, until you press A.", build: b7t8LookCard("C") },
    { id: "D", group: "c2", label: "D", title: "The mix · recommended",
      desc: "Nothing at low. A quiet line in the foot at medium. At high, the tag and the cover.", build: b7t8LookCard("D", { rec: true }) },
    { id: "mean-a", group: "c1", groupTitle: "Part 2: what the rating means (question 1, needs your own word)", label: "(a)",
      title: "“What the AI remembers of this chat may hold a spoiler” · recommended",
      desc: "It rates the summary: only what reached it in the open. Covered parts do not raise it, because they were left out.", build: b7t8MeanCard("a") },
    { id: "mean-b", group: "c1", label: "(b)", title: "“This chat leans toward spoilers”",
      desc: "September's look-back: it also counts covered parts and risky topics, even when they were kept out of the summary.", build: b7t8MeanCard("b") },
    { id: "mean-c", group: "c1", label: "(c)", title: "Both, as two lines",
      desc: "One line for what the AI remembers, one for the whole chat.", build: b7t8MeanCard("c") },
    { id: "rest", group: "c3-c8", groupTitle: "Part 3: the other six questions: go with the recommendations?", label: "“yes to the rest”",
      title: "The other questions: go with the recommendations?", desc: "One line each, with what the plan recommends.", build: b7t8RestCard() },
    { id: "pair-a", group: "c2-pair", groupTitle: "Part 4: next to the answer's own spoiler chip (added 1 December)", label: "As picked",
      title: "As you picked: “Spoiler chance: high”",
      desc: "The chip above the box rates the newest answer; the line in the card rates the summary. Both say spoiler.", build: b7t8PairCard("a") },
    { id: "pair-b", group: "c2-pair", label: "Name the summary", title: "“Summary's spoiler chance: high” · recommended",
      desc: "One word more, so the line cannot be read as the newest answer's rating.", build: b7t8PairCard("b") },
  ],
});
