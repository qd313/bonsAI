/* ============================================================
   Board 8, tab 2 (plan 109): the game chips on the Search tab.
   The row of game chips scrolls sideways (search-tab/SearchGameRow.tsx lines 27-48; styles in
   search-tab/searchTabStyles.ts lines 55-79: one row, no wrap, 4 px gap, 22 high, at most 130 wide), so
   the last chip in view is cut by the panel's right edge. The look check flags it ("touches the panel
   edge"); the night list treats it as cut on purpose. Cards: today (cut), A (soft fade at the right
   edge), B (the chips wrap onto a second line). Today and A scroll with Left and Right.
   Plugin words copied: "Search" (SearchTab.tsx line 320, drawn upper case), "All" (SearchGameRow.tsx),
   "Chats, settings, notes…" (SearchFindBox.tsx line 60), the hint (SearchTab.tsx lines 337-339).
   The game titles are the roadmap's; the word buttons and their counts are made up for the drawing.
   Store id p109-t2. Every name starts with b8t2 / B8T2.
   ============================================================ */

const B8T2_GAMES = ["Hollow Knight", "Hades", "Doom 64: Retribution", "God of War", "Cyberpunk 2077", "Left 4 Dead 2", "Stardew Valley"];
const B8T2_WORDS = [[["boss", 6], ["upgrade", 4], ["charm", 3], ["stutter", 2]], [["build", 3], ["ending", 2], ["fps", 2], ["map", 2]]];
const B8T2_HINT = "One box for your chats, the settings bonsAI can open, your own notes and its game notes. Pick a word, or a game first.";
const B8T2_TABS = [["Search", "search"], ...TABS2];

/* The plugin's tab bar with Search first and current (the kit's tabBar2 names the first tab bonsAI, so a copy) */
function b8t2TabBar() {
  const item = (t, k) => {
    const ic = t[1] === "i" ? h("span", { class: "k2-i" }, "i") : h("span", { class: "k2-ti", html: ICONS2[t[1]] });
    return h("span", { class: "k2-tb" + (k === 0 ? " on" : "") }, ic, k === 0 ? h("b", {}, "SEARCH") : "");
  };
  return h("div", { class: "k2-tabbar" }, h("span", { class: "k2-sh" }, "LB"), ...B8T2_TABS.map(item), h("span", { class: "k2-sh" }, "RB"));
}

const b8t2Zoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--zoom")) || 1;

/* Is this chip cut by the row's right or left edge? */
function b8t2Cut(chip, row) {
  const c = chip.getBoundingClientRect(), r = row.getBoundingClientRect();
  return c.right > r.right + 0.5 || c.left < r.left - 0.5;
}

/* The fade (option A) goes once the row is scrolled to its end */
function b8t2Ends(row) {
  row.classList.toggle("at-end", row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
}

/* look: "cut" (today), "fade" (A) or "wrap" (B) */
function b8t2Panel(look, said) {
  const chips = [null, ...B8T2_GAMES].map((g) => h("button", { type: "button", class: "b8t2-game" + (g === null ? " on" : ""),
    "data-stop": "", "data-row": "b8t2games", "data-start": g === null ? "" : null, "aria-label": g === null ? "All games" : g },
  h("span", {}, g === null ? "All" : g)));
  const row = h("div", { class: "b8t2-games" }, ...chips);
  for (const c of chips) c.addEventListener("click", () => {
    for (const o of chips) o.classList.toggle("on", o === c);
    said(h("b", {}, "A: "), c === chips[0] ? "All games are shown again." : `only ${c.textContent} is shown. Its chip turns gold.`);
  });
  row.addEventListener("scroll", () => b8t2Ends(row), { passive: true });

  const find = h("div", { class: "b8t2-find" },
    h("button", { type: "button", class: "b8t2-box", "data-stop": "" }, h("span", { class: "b8t2-mag", html: ICONS2.search }), "Chats, settings, notes…"),
    ...B8T2_WORDS.map((ws, r) => h("div", { class: "b8t2-words" },
      ...ws.map(([w, n]) => h("button", { type: "button", class: "b8t2-word", "data-stop": "", "data-row": "b8t2w" + r }, h("span", {}, w), h("small", {}, String(n)))))));

  const tab = h("div", { class: "b8t2-tab b8t2-" + look },
    h("div", { class: "b8t2-title" }, "Search"), row, find, h("p", { class: "b8t2-hint" }, B8T2_HINT));
  const pane = h("div", { class: "scroll b8t2-pane" }, tab);
  const body = h("div", { class: "k2", style: "display:contents" }, b8t2TabBar(), h("div", { class: "k2-gap" }), pane);
  const root = deckFrame({ body, header: false, height: 236 });
  root.classList.add("b8t2");

  /* Steam scrolls a focused chip into view; here the row slides until the ringed chip is whole */
  root.addEventListener("ringmove", (e) => {
    const el = e.detail.el;
    if (!el.classList.contains("b8t2-game")) { said("The ring is off the game chips. Press Up to go back to them."); return; }
    if (look !== "wrap") {
      const c = el.getBoundingClientRect(), r = row.getBoundingClientRect(), z = b8t2Zoom();
      let dx = 0;
      if (c.right > r.right) dx = c.right - r.right;
      else if (c.left < r.left) dx = c.left - r.left;
      if (dx) row.scrollBy({ left: dx / z, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    setTimeout(() => {
      const name = el.textContent;
      const cut = chips.filter((o) => b8t2Cut(o, row) && o.getBoundingClientRect().left < row.getBoundingClientRect().right - 1 && o.getBoundingClientRect().right > row.getBoundingClientRect().left + 1);
      const edge = cut.length ? `Cut at the edge now: ${cut.map((o) => o.textContent).join(" and ")}.` : "No chip is cut now.";
      said(h("b", {}, "Ring on: "), `${name}. `, look === "wrap" ? "Every chip is in view." : edge);
    }, 420);
  });
  root.b8t2row = row;
  return root;
}

function b8t2Card(look, start, cost, isNew) {
  return () => {
    const line = h("p", { class: "b8t2-said", "aria-live": "polite" }, start);
    const say = (...kids) => line.replaceChildren(...kids);
    const root = b8t2Panel(look, say);
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => {
      root.b8t2row.scrollLeft = 0;
      b8t2Ends(root.b8t2row);
      for (const r of $$(".ring", root)) r.classList.remove("ring");
      for (const o of $$(".b8t2-game", root)) o.classList.toggle("on", o.getAttribute("aria-label") === "All games");
      say(start);
    });
    return [root, line, h("p", { class: "b8t2-cost" }, ...cost, isNew ? h("span", { class: "b8t2-new" }, "new") : null), again];
  };
}

/* The fade needs the row's real width, known only once the tab shows */
function b8t2Show() {
  for (const row of $$("#tab-p109-t2 .b8t2-games")) b8t2Ends(row);
  /* option B: count the lines the chips really take here (one line is 22 high, each more adds 4 + 22) */
  for (const out of $$("#tab-p109-t2 .b8t2-lines")) {
    const row = $(".b8t2-games", out.closest(".opt"));
    const hpx = row ? row.getBoundingClientRect().height / b8t2Zoom() : 0;
    if (!hpx) continue;
    const n = Math.max(1, Math.round((hpx + 3) / 26));
    out.textContent = n === 1 ? "Here all the chips fit on one line." : `Here the chips take ${n} lines: ${26 * (n - 1)} points more than one row.`;
  }
}

const B8T2_START = "Tap the panel, then press Right to walk along the game chips.";

TABS.push({
  id: "p109-t2", n: 2, name: "Game chips on Search", stars: 1, wide: true,
  title: "The game chips on the Search tab, cut at the right edge",
  onShow: () => { b8t2Show(); setTimeout(b8t2Show, 120); },
  today: [
    "At the top of the Search tab there is one row of chips: All, then one chip for each game your chats mention. Pick one to see only that game.",
    "With many games, the row is wider than the panel. It slides sideways as you move along it, so the last chip in view is cut off by the panel's right edge.",
  ],
  deciding: [
    "A check of the plugin's look flags the cut chip as touching the edge. The cut is on purpose: it hints that there are more chips. Keep it, soften it with a fade, or let the chips wrap onto a second line?",
  ],
  howto: "Tap a panel, then press Right and Left to walk along the game chips (Enter is A and picks a game). Watch the right edge. No keyboard? Use the pad at the bottom of the page. Start again puts the row back. The game titles are real ones from your list; the word buttons and their numbers are made up for the drawing.",
  options: [
    { id: "t2-today", label: "Today", today: true, title: "Cut at the edge",
      desc: "What the plugin does now. The last chip in view is cut off by the right edge; as you press Right the row slides and the next one is cut.",
      build: b8t2Card("cut", B8T2_START, [h("b", {}, "Height: "), "one row of chips."]) },
    { id: "t2-A", label: "A", title: "A soft fade at the right edge",
      desc: "The same row, but it fades out at the right edge, so it reads as \"more this way\". At the end of the row the fade goes. The last chip is still partly hidden, only softly.",
      build: b8t2Card("fade", B8T2_START, [h("b", {}, "Height: "), "the same as today. Nothing else moves."], true) },
    { id: "t2-B", label: "B", title: "Chips wrap onto a second line",
      desc: "No chip is ever cut and the row never slides. Each extra line costs about 26 points of height: everything under the chips moves down, so less of the tab fits.",
      build: b8t2Card("wrap", "Tap the panel, then press Right to walk the chips. Left and Right go along every line in turn.",
        [h("b", {}, "Height: "), "about 26 points more for each extra line. ", h("span", { class: "b8t2-lines" }), " The find box and the hint under it move down by the same amount."], true) },
  ],
});
