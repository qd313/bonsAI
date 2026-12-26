/* ============================================================
   The kit on a phone (2026-12-24), with 18-phone.css. Load after the boot file.
   Adds, for narrow screens (the CSS hides them on wide ones): the tab's number for the slim tab row, the row of card
   names over each question, and a D-pad under each drawing. Every name starts with ph.
   ============================================================ */
function phStart() {
  $$("#tablist .tabbtn .tab-n").forEach((n, i) => { n.dataset.n = String(i + 1); });

  /* the card names: a tap brings that card in, at the same height of the page */
  const nameOf = (card) => {
    const tag = (card.querySelector(".opt-tag") || card).textContent.trim();
    const m = /option\s+(\S+)/i.exec(tag);
    return m ? m[1] : (/today/i.test(tag) ? "Today" : tag.slice(0, 8));
  };
  const marks = [];
  for (const row of $$(".opts")) {
    const cards = [...row.children].filter((c) => c.classList.contains("opt"));
    if (cards.length < 2) continue;
    const btns = cards.map((card) => {
      const b = h("button", { type: "button", "aria-pressed": "false" }, nameOf(card));
      b.addEventListener("click", () => row.scrollTo({ left: row.scrollLeft + card.getBoundingClientRect().left - row.getBoundingClientRect().left - 12, behavior: "smooth" }));
      return b;
    });
    row.before(h("div", { class: "ph-cards", role: "group", "aria-label": "Cards of this question" }, ...btns));
    const mark = () => {
      if (!row.clientWidth) return; /* the tab is hidden: every card would read as the last one */
      const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
      let at = 0;
      cards.forEach((c, i) => { if (c.getBoundingClientRect().left <= mid) at = i; });
      btns.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(i === at));
        b.classList.toggle("sug", [...cards[i].querySelectorAll("p[class$=\"-sug\"] > span:first-child")].some((x) => x.textContent === "suggested"));
        b.classList.toggle("like", cards[i].dataset.verdict === "like");
      });
    };
    row.addEventListener("scroll", mark, { passive: true });
    new ResizeObserver(mark).observe(row); /* the tab is shown */
    new MutationObserver(mark).observe(row, { subtree: true, attributes: true, attributeFilter: ["data-verdict"] });
    marks.push(mark);
  }
  marks.forEach((f) => f());

  /* the pad under a drawing: presses go to the drawing of its own card */
  const KEYS = [["◀", "Left"], ["▲", "Up"], ["▼", "Down"], ["▶", "Right"], null, ["A", "A"], ["B", "B"], ["X", "X"]];
  for (const card of $$(".opt")) {
    const deck = card.querySelector(".deck");
    if (!deck) continue;
    const pad = h("div", { class: "ph-pad", role: "group", "aria-label": "D-pad for this drawing" },
      ...KEYS.map((k) => (k ? h("button", { type: "button", "data-ph": k[1], "aria-label": k[1] }, k[0]) : h("i", {}))));
    pad.addEventListener("pointerdown", (e) => e.stopPropagation());
    pad.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ph]");
      const root = b && [...card.querySelectorAll(".deck")].find((d) => d.getClientRects().length);
      if (!root) return;
      if (Deck.active !== root) Deck.activate(root);
      Deck.press(root, b.dataset.ph);
    });
    /* outside the box that shrinks the drawing, so the pad keeps its size */
    (deck.closest(".deck-wrap") || deck.closest(".deck-swap") || deck).after(pad);
  }
}
/* the boot file draws the page when the document is ready, so this comes after it */
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(phStart, 0)); else setTimeout(phStart, 0);
