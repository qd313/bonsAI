/* ============================================================
   Board 13, tab 1: the Accent intensity menu runs under the bottom bar. Store id b13-t1.
   Today it hangs below its button (top: 100%). With the Data section shut the page is at its end, so Steam cannot slide
   it further and "Wild" stays behind the bar (the Deck: plan112-B0c2-MENU-ACCENT.json, monitor 855 by 766).
   The Deck's own screen (454 points) and A and B are worked out from the code, not seen. Words from
   aiCharacterAccentIntensity.ts and settingsTabFolds.ts.
   ============================================================ */
const M1_ITEMS = [["Light", "Occasional personality. Answers stay plain."], ["Default", "Balanced voice without burying facts."], ["Strong", "Strong dialect. Brief tangents OK, then a clear answer."], ["Wild", "Most expressive. Ends with a short plain recap."]];
function m1Card(k, why, cost) {
  return () => {
    const [said, say] = pgSaid(), slot = h("div", { class: "deck-swap" }), big = h("p", { class: "bp-big" }, "…");
    const st = { deck: 0, open: 0, large: 0, pick: 1 };
    let root, row, btn, menu, items, hidden = [], start0 = 0;
    const ring = (el) => Deck.setRing(root, el, { scroll: false });
    const seen = (el) => { const b = root.pg.box(el), d = root.pg.box(root.pg.dock); return b.top >= 23 && b.bottom <= d.top + 1; };
    function close(back = true) { if (menu) { menu.remove(); menu = null; } if (back) ring(btn); }
    function open() {
      items = M1_ITEMS.map(([n, d], i) => h("div", { class: "m1-it" + (i === st.pick ? " sel" : ""), "data-stop": "", role: "menuitem" }, h("span", {}, n), h("small", {}, d)));
      menu = h("div", { class: "m1-menu dn", role: "menu" }, ...items);
      row.append(menu);
      items.forEach((it, i) => it.addEventListener("click", () => { st.pick = i; btn.textContent = M1_ITEMS[i][0] + " ▾"; close(); say(`${M1_ITEMS[i][0]} is picked, and the menu closes.`); }));
      const below = root.pg.box(root.pg.dock).top - root.pg.box(btn).bottom - 6;
      if (k === "A" || (k === "B" && below < menu.offsetHeight)) { menu.classList.remove("dn"); menu.classList.add("up"); }
      ring(items[0]);
    }
    function tell(el) {
      const i = items ? items.indexOf(el) : -1;
      if (menu && i >= 0) say(seen(el) ? `The ring is on ${M1_ITEMS[i][0]}, and you can read it.` : `The ring is on ${M1_ITEMS[i][0]}, but the bar at the bottom covers it. A would still pick it.`);
      else say("The ring is on the Accent intensity button. Press A to open the menu.");
    }
    function draw() {
      menu = null;
      btn = h("button", { type: "button", class: "m1-btn", "data-stop": "", "data-start": "" }, M1_ITEMS[st.pick][0] + " ▾");
      row = h("div", { class: "m1-row" }, h("span", {}, "Accent intensity"), btn);
      root = pgPage({ cur: 3, height: st.deck ? 454 : 766, secs: [
        pgSec("Screenshot quality", "Save memory · Offer to ask", 134, h("div", { class: "pg-btns" }, ...["Save memory", "Balanced", "Best detail"].map((t, i) => h("button", { type: "button", tabindex: "-1", class: i ? "" : "on", style: "min-height:42px" }, t))), pgSwitch("Offer to ask about new screenshots")),
        pgSec("Text size", st.large ? "Large" : "Normal"), pgSec("Remember what I typed", "off"), pgSec("Story spoilers (Strategy mode)"), pgSec("Suggestion chips", "Show one chip instead of two"), pgSec("Voice input", "STT model: base.en"),
        pgSec("AI voice & personality", "on", 144, pgSwitch("AI voice & personality", true), h("button", { type: "button", tabindex: "-1", class: "pg-char" }, "Character: Random"), row),
        st.open ? pgSec("Data", "Show Developer tab off", 107, pgSwitch("Show Developer tab"), h("div", { class: "pg-btns" }, h("button", { type: "button", tabindex: "-1" }, "Clear cache..."), h("button", { type: "button", tabindex: "-1" }, "Clear all data..."))) : pgSec("Data", "Show Developer tab off")] });
      root.style.setProperty("--s", st.large ? 1.15 : 1);
      root.pg.help("Accent intensity", `${M1_ITEMS[st.pick][0]} — use the menu for full descriptions.`);
      btn.addEventListener("click", () => (menu ? close() : open()));
      root.addEventListener("ringmove", (e) => { root.pg.place(e.detail.el); tell(e.detail.el); });
      root.addEventListener("deckkey", (e) => {
        if (!menu) { if (e.detail.key !== "A") e.preventDefault(); return; }
        const i = items.indexOf(e.detail.stop), key = e.detail.key;
        if (key === "A") return;
        e.preventDefault();
        if (key === "B" || (key === "Up" && i === 0)) close();
        else if (key === "Up") ring(items[i - 1]);
        else if (key === "Down" && i < 3) ring(items[i + 1]);
      });
      slot.replaceChildren(root);
    }
    function begin() { close(false); root.pg.pane.scrollTop = 1e5; ring(btn); }
    /* walk all four without showing it, and count what can be read */
    function count() {
      begin(); start0 = root.pg.pane.scrollTop; open();
      const slid = Math.round(Math.abs(root.pg.pane.scrollTop - start0));
      hidden = items.filter((it) => { ring(it); return !seen(it); }).map((it) => $("span", it).textContent);
      const up = menu.classList.contains("up");
      begin();
      big.replaceChildren(h("b", {}, `${4 - hidden.length} of 4`), ` choices can be read as you walk down. ${hidden.length ? hidden.join(" and ") + " cannot." : ""} The menu opens ${up ? "upward" : "downward"}. The page ${slid > 2 ? `slides ${slid} points as it opens` : "stays still as it opens"}.`);
      root.m1 = { hidden, up, slid };
    }
    draw(); bpShown(slot, () => { count(); });
    const again = () => { P.stop(); draw(); count(); };
    const P = { stop() { clearTimeout(P.t); }, play() {
      P.stop(); Deck.activate(root); begin();
      const seq = ["A", "Down", "Down", "Down"]; let i = 0;
      const go = () => { if (i < seq.length) { Deck.press(root, seq[i++]); P.t = setTimeout(go, 1500); } };
      P.t = setTimeout(go, 1000);
    } };
    slot.addEventListener("pointerdown", () => P.stop());
    return [why ? bpSug(why) : null, slot, big, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: open it and walk to Wild", () => P.play(), "go"), bpBtn("Start again", again)), said,
      pgChoice("Screen:", ["Monitor", "The Deck's own"], (i) => { st.deck = i; again(); }), pgChoice("Data section:", ["Shut", "Open"], (i) => { st.open = i; again(); }), pgChoice("Text:", ["Normal", "Large"], (i) => { st.large = i; again(); }), bpCost(cost)];
  };
}
TABS.push({
  id: "b13-t1", n: 1, name: "Accent menu cut off", stars: 1,
  title: "The Accent intensity menu runs under the bar at the bottom",
  today: ["In Settings you open Accent intensity and walk down. The last choice, Wild, sits behind the bar with Open all. You cannot see it, but A still picks it.", "It happens while the Data section under it is shut. The page is then at its end and cannot slide any further."],
  deciding: ["Which way the menu opens."],
  howto: "Press “Show me” on each card. The buttons under each panel switch the screen, the Data section and the text size, and the line under the panel counts the choices you can read. The monitor is as seen on the Deck. The Deck's own screen is worked out, not seen yet.",
  options: [
    { id: "a1-today", group: "a1", today: true, label: "Today", title: "It always opens downward", desc: "Wild is behind the bar. This looks like a mistake in the drawing, and it is right.", build: m1Card("today", null, "you pick Wild without seeing it.") },
    { id: "a1-A", group: "a1", label: "A", title: "It always opens upward", desc: "The mode menu and the paperclip menu already open this way.", build: m1Card("A", "all four choices can be read in every case here, and all three menus then open the same way.", "the menu covers the settings above it. When the button is high on the screen, the page has to slide down first. That is the one case to check on the Deck.") },
    { id: "a1-B", group: "a1", label: "B", title: "It opens to the side with room", desc: "Downward when all four fit there. Otherwise upward.", build: m1Card("B", null, "the same menu opens one way today and the other way tomorrow, depending on what is open below it.") },
  ],
});
