/* Board 12, tab 3: a simpler app. Store id b12-t3. The words on the Today panels are the plugin's own. */
function pOne() {
  const r = bdDeck({ mode: "Auto" });
  r.put(bdTurn(qBubble2(S_Q), aBubble2(BD_SM)));
  const pill = $(".k2-mode", r);
  pill.setAttribute("data-stop", ""); pill.dataset.row = "strip";
  const opts = [["Auto", "bonsAI picks. Best for most questions."], ["Quick", "A few short lines, as soon as possible."], ["Deep", "Takes its time and says more."]];
  const menu = h("div", { class: "n-menu" });
  const btns = opts.map(([t, d], i) => {
    const b = bdBtn(t, () => { btns.forEach((x) => x.classList.toggle("on", x === b)); pill.textContent = t; toggle(false); }, { small: d });
    delete b.dataset.row; if (!i) b.classList.add("on");
    return b;
  });
  menu.append(...btns);
  const toggle = (open) => { menu.hidden = !open; Deck.setRing(r, open ? btns.find((b) => b.classList.contains("on")) : pill, { scroll: false }); };
  pill.addEventListener("click", () => toggle(menu.hidden));
  $(".k2-dock", r).append(menu);
  r.addEventListener("deckkey", (e) => {
    if (menu.hidden || !menu.contains(e.detail.stop)) return;
    const i = btns.indexOf(e.detail.stop), k = e.detail.key;
    if (k === "B") { e.preventDefault(); toggle(false); }
    if (k === "Up" || k === "Down") { e.preventDefault(); const n = btns[i + (k === "Up" ? -1 : 1)]; if (n) Deck.setRing(r, n, { scroll: false }); }
    if (k === "Left" || k === "Right") e.preventDefault();
  });
  Deck.setRing(r, btns[0], { scroll: false });
  return r;
}
function pOneToday() {
  const grp = (t, where, opts, on) => h("div", { class: "n-group" }, h("b", {}, t, h("span", {}, " · " + where)), h("div", { class: "n-btns" }, ...opts.map((o, i) => { const b = bdBtn(o, () => { $$(".n-btn", b.parentNode).forEach((x) => x.classList.toggle("on", x === b)); }, { row: t }); if (i === on) b.classList.add("on"); return b; })));
  return bdDeck().put(h("p", { class: "n-xhint", style: "margin-bottom:8px" }, "The three controls, brought together here so you can compare."),
    grp("Mode", "in the question box", ["Auto", "Speed", "Strategy", "Expert"], 0), h("div", { style: "height:10px" }),
    grp("Reply style", "in the Ollama tab", ["Terse", "Caveman", "Balanced", "Detailed"], 2), h("div", { style: "height:10px" }),
    grp("Thinking", "in the Ollama tab", ["Off", "Brief", "Balanced", "Deep"], 0),
    h("p", { class: "n-page-hint" }, "4 × 4 × 4 makes 64 ways to set up one answer."));
}
const P_Q = "Why did my game crash?";
const pCrash = () => bdDeck({ chat: "Crash help", chips: ["How do I fix stuttering?", "Which Proton should I use?"] });
function pAsk() {
  const r = pCrash();
  return r.put(bdTurn(qBubble2(P_Q), h("div", { class: "n-card" }, h("h5", {}, "May bonsAI read this game's log and screenshots?"), h("p", {}, "The log often says why a game closed."),
    bdBtns(bdBtn("Allow", () => r.put(bdTurn(qBubble2(P_Q), bdWait("Reading the log, then answering…"), h("p", { class: "n-xhint" }, "Allowed. You can switch it off in Permissions."))), { start: true }),
      bdBtn("Not now", () => r.put(bdTurn(qBubble2(P_Q), bdWait("Answering without the log…"))))),
    h("small", {}, "You can change this later in Permissions."))));
}
/* The real row (ChatTranscriptHintRows.tsx): it shows while the question is still in the box. */
function pAskToday() {
  const r = bdDeck({ chat: "Crash help", chips: ["How do I fix stuttering?", "Which Proton should I use?"], typed: P_Q });
  return r.put(bdTurn(h("div", { class: "n-card" }, h("p", { html: "Troubleshooting Ask detected. Enable <b>Read game & screenshot context</b> in Permissions to auto-attach Proton logs and screenshots (never turned on automatically)." }),
    bdBtns(bdBtn("Open Permissions", () => { $(".n-card p", r).textContent = "On the Deck you are now in the Permissions tab. You find the switch, turn it on, come back here and press Ask."; }, { start: true }), bdBtn("Dismiss", () => r.put())))));
}
const P_ROWS = [
  ["AI model", "On this Deck, ready", ["Pick a model", "Use a PC instead", "Test it"]],
  ["Game notes", "38 games, up to date", ["Update", "Notes you wrote", "Remove"]],
  ["Answers", "Auto", ["Auto, Quick or Deep", "Suggestion chips", "Character"]],
  ["Spoilers", "Covered", ["Covered", "Only big ones", "Show everything"]],
  ["Text size", "Normal", ["Normal", "Large"]],
  ["Voice", "Off", ["Speak your questions", "Speech download"]],
  ["Permissions", "2 of 4 allowed", ["Game logs and screenshots", "Save files to Desktop", "Microphone", "Internet downloads"]],
  ["Help and about", "Version 0.6.0", ["Something is wrong", "Send feedback", "Licences"]],
];
function pList() {
  const r = bdPage(2, BD_FEW);
  const row = (a, b, fn, start) => h("button", { class: "n-row", "data-stop": "", "data-start": start ? "" : null, onclick: fn }, a, h("span", {}, b));
  let at = 0;
  const top = () => r.put(h("div", { class: "n-list" }, ...P_ROWS.map(([a, b, kids], i) => row(a, b, () => { at = i; r.put(h("p", { class: "n-page-title" }, a), ...kids.map((k) => row(k, "›")), h("p", { class: "n-page-hint" }, "Press B to go back to the list."), h("div", { style: "padding:0 16px" }, bdBtns(bdBtn("Back", top)))); r.sub = true; }, i === at))), (r.sub = false, null));
  r.addEventListener("deckkey", (e) => { if (e.detail.key === "B" && r.sub) { e.preventDefault(); top(); } });
  top();
  return r;
}
function pListToday() {
  const r = bdPage(2, BD_TABS);
  return r.put(h("div", { class: "n-list" }, ...["AI & models", "Knowledge base (offline)", "Reply style", "Connection tuning"].map((t) => h("button", { class: "n-row", "data-stop": "" }, t, h("span", {}, "▸")))),
    h("p", { class: "n-page-hint" }, "This is the Ollama tab with its sections folded. Settings, Permissions and About are three more tabs, each with its own list."));
}
TABS.push({
  id: "b12-t3", n: 3, name: "A simpler app", stars: 3, title: "Fewer choices, plainer words",
  today: ["Three separate controls shape one answer, in two different places.", "A question that needs a permission sends you to another tab and back.", "Settings are spread over the Ollama, Settings, Permissions and About tabs."],
  deciding: ["Make the app feel like the big chat apps, where you type and it works. You said on 24 November that this is where it should go if Auto works well."],
  howto: "Press The idea and Today on each card and count the choices. In the last card, press a row to open it and Back to return.",
  options: [
    { id: "one-control", group: "n", label: "1", title: "One control for answers: Auto, Quick or Deep", desc: "It replaces Mode, Reply style and Thinking. The old controls could stay in the hidden Developer tab.",
      build: bdIdea({ sug: "it removes the most choices, and Auto already exists.", states: [["The idea", pOne], ["Today", pOneToday]],
        facts: S_FACT("Medium", "3 choices, not 64.", "Someone who loves Strategy or Caveman loses a favourite. Auto has to prove itself first.") }) },
    { id: "ask-in-place", group: "n", label: "2", title: "Ask for a permission right where it is needed", desc: "bonsAI asks in the chat. One press allows it, and your question carries on. It still never turns anything on by itself.",
      build: bdIdea({ states: [["The idea", pAsk], ["Today", pAskToday]],
        facts: S_FACT("Small to medium", "No trip to another tab and back.", "With the Kids lock on it must not offer Allow. It should never ask twice after “Not now”.") }) },
    { id: "one-list", group: "n", label: "3", title: "Three tabs and one settings list", desc: "Search, Chat and Settings. Every row says how it is set now, so you often need not open it. “Ollama” and “Knowledge base” become plain words.",
      build: bdIdea({ states: [["The idea", pList], ["Today", pListToday]],
        facts: S_FACT("Big. Nearly every setting moves.", "Eight plain rows, all on one screen.", "People who know where things are must learn it again. Do it after the one answer control, because that removes several rows.") }) },
  ],
});
