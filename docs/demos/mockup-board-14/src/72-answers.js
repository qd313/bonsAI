/* Board 14, tab 1: one control for answers. Store id b14-t1. */
const A_Q = "How do I beat Soul Master?";
const A_STEPS = ["Learn his dodges in round one, where you have time to heal.", "Stand right beside him when he throws one orb. It will miss you.", "Hit him from below while he conjures orbs.", "When he seems dead, get ready. Round two is faster."];
const aSteps = () => h("div", { class: "n-card" }, h("h5", {}, "Your steps"), h("ul", { class: "n-ticks" }, ...A_STEPS.map((t) => { const li = h("li", { "data-stop": "" }, t); li.addEventListener("click", () => li.classList.toggle("y")); return li; })));
const A_ANS = {
  Auto: () => [aBubble2([BD_SM[0], BD_SM[1]]), aSteps()],
  Quick: () => [aBubble2(["Hit him from below while he makes orbs. Stand right beside him when he throws one."])],
  Deep: () => [aBubble2(["<b>The short version:</b> hit him from below while he is conjuring orbs.", "<b>His attacks.</b> He teleports between every one: a dash across the room, one homing orb, a ring of four orbs, and a slam that sends shockwaves both ways.", "<b>The ring.</b> After he vanishes the orbs come back, so do not relax once they pass.", "<b>Round two.</b> He plays dead once, then comes back through the roof. He is faster and leaves less time to heal."]), aSteps()],
};
function aDeck(first, opts, hints, { small } = {}) {
  const r = bdDeck({ mode: first }), pill = $(".k2-mode", r);
  const draw = (m) => { pill.textContent = m; pill.dataset.m = m; r.put(bdTurn(qBubble2(A_Q), ...(A_ANS[{ Speed: "Quick", Strategy: "Auto", Expert: "Deep" }[m] || m])())); };
  pill.setAttribute("data-stop", ""); pill.dataset.row = "strip";
  const menu = h("div", { class: "n-menu" + (small ? " small" : "") });
  const btns = opts.map((t, i) => { const b = bdBtn(t, () => { btns.forEach((x) => x.classList.toggle("on", x === b)); draw(t); toggle(false); }, { small: hints && hints[i] }); delete b.dataset.row; if (t === first) b.classList.add("on"); return b; });
  menu.append(...btns);
  const toggle = (open) => { menu.hidden = !open; menu.style.display = open ? "" : "none"; Deck.setRing(r, open ? btns.find((b) => b.classList.contains("on")) : pill, { scroll: false }); };
  pill.addEventListener("click", () => toggle(menu.hidden));
  $(".k2-dock", r).append(menu);
  r.addEventListener("deckkey", (e) => {
    if (menu.hidden || !menu.contains(e.detail.stop)) return;
    const i = btns.indexOf(e.detail.stop), k = e.detail.key;
    if (k === "A") return;
    e.preventDefault();
    if (k === "B") toggle(false);
    const n = btns[i + (k === "Up" ? -1 : k === "Down" ? 1 : 0)];
    if (n && k !== "B") Deck.setRing(r, n, { scroll: false });
  });
  draw(first);
  toggle(true);
  return r;
}
const aToday = () => aDeck("Speed", ["Auto", "Speed", "Strategy", "Expert"], null, { small: true });
const aTodayOllama = () => { const s = sfNow.ollama(); s[2].open = true; s[2].start = true; return sfPage({ tabs: BD_TABS, cur: 2, secs: s }); };
const aThree = () => aDeck("Auto", ["Auto", "Quick", "Deep"], ["bonsAI picks what fits your question.", "As short as it can be.", "Thinks first and says more. Slower."]);
const aFour = () => aDeck("Auto", ["Auto", "Speed", "Strategy", "Expert"], ["bonsAI picks one of these for you.", "A short answer, fast.", "Steps to get past something.", "A longer answer. Slower."]);
function aSwitch() {
  const r = bdDeck({ mode: "Deep" }), pill = $(".k2-mode", r);
  let on = false;
  pill.setAttribute("data-stop", ""); pill.dataset.row = "strip";
  const draw = () => { pill.textContent = on ? "Deep: on" : "Deep: off"; pill.className = "k2-mode " + (on ? "lit" : "off"); r.put(bdTurn(qBubble2(A_Q), ...A_ANS[on ? "Deep" : "Auto"]())); Deck.setRing(r, pill, { scroll: false }); };
  pill.addEventListener("click", () => { on = !on; draw(); });
  draw();
  return r;
}
const A_MQ = "Soul Master tips";
const aMissAns = () => aBubble2(["Hit him from below while he makes orbs. Stand right beside him when he throws one."]);
function aMiss(kind) {
  return () => {
    const r = bdDeck({ mode: kind === "today" ? "Auto" : "Auto", chips: kind === "B" ? ["Give me steps", "Best charms early on"] : undefined });
    $(".k2-mode", r).dataset.m = "Auto";
    const steps = () => r.put(bdTurn(qBubble2(A_MQ), aMissAns(), aSteps(), ...rateRow()));
    const give = h("div", { style: "margin:0 8px" }, bdBtns(bdBtn("Give me steps", steps, { start: true })));
    r.put(bdTurn(qBubble2(A_MQ), aMissAns(), kind === "A" ? give : null, ...rateRow()));
    if (kind === "B") { const c = $(".k2-chip", r); c.addEventListener("click", steps); Deck.setRing(r, c, { scroll: false }); }
    return r;
  };
}
const A_DEVTABS = [...BD_TABS.slice(0, 5), ["Developer", "bug2"], BD_TABS[5]];
const aTuneRows = () => [{ c: "Answer style", o: ["Auto", "Speed", "Strategy", "Expert"], v: 0, help: "Overrides the control in the question box." }, { c: "Length", o: ["Auto", "Terse", "Balanced", "Detailed"], v: 0, help: "Auto follows the control in the question box." }, { c: "Thinking", o: ["Auto", "Off", "Brief", "Balanced", "Deep"], v: 0, help: "Auto follows the control in the question box." }];
const aDev = () => sfPage({ tabs: A_DEVTABS, cur: 5, secs: [{ t: "Answer tuning", isNew: "new", open: true, start: true, rows: aTuneRows() }, ...["Knowledge base", "Diagnostics", "Navigation", "Logging & exports"].map((t) => ({ t, rows: [{ p: "As it is today." }] }))] });
const aInAi = () => sfPage({ tabs: BD_TABS, cur: 2, secs: [...sfNow.ollama().filter((s) => s.t !== "Reply style"), { t: "Answer tuning", isNew: "new", open: true, start: true, rows: aTuneRows() }] });
const aGone = () => sfPage({ tabs: BD_TABS, cur: 2, secs: sfNow.ollama().filter((s) => s.t !== "Reply style") });
TABS.push({
  id: "b14-t1", n: 1, name: "One control for answers", stars: 3, title: "One control in place of three",
  today: ["Mode sits in the question box. Reply style and Thinking sit in the Ollama tab. Together they make 64 combinations.", "Auto exists, but it is not the starting choice."],
  deciding: ["Ask you only how much you want to read. What kind of answer it is, such as steps for a boss, is always bonsAI's job.", "Auto would become the starting choice."],
  howto: "In the first question, pick something in each menu and watch the answer change. The answers are examples.",
  options: [
    { id: "a1-today", group: "a1", groupTitle: "1. What do you pick from?", today: true, label: "Today", title: "Four modes, plus two controls in another tab", desc: "Use the two buttons to see both places.", build: bdIdea({ states: [["The question box", aToday], ["The Ollama tab", aTodayOllama]], facts: [["Choices", "4 modes, 4 styles, 4 thinking levels"]] }) },
    { id: "a1-A", group: "a1", label: "A", title: "Auto, Quick or Deep", desc: "Quick is the same help in fewer words. Deep thinks first and says more. A boss still gets steps in Auto and Deep.",
      build: bdIdea({ sug: "every choice says what you get, and nothing you use today is lost.", states: [["", aThree]], facts: [["Choices", "3"], ["The catch", "Strategy is no longer a button. Question 2 is about that."]] }) },
    { id: "a1-B", group: "a1", label: "B", title: "Just one switch: Deep", desc: "Auto is always on. One press asks for more, the way the big chat apps do it.",
      build: bdIdea({ states: [["", aSwitch]], facts: [["Choices", "On or off"], ["The catch", "No way to ask for less. A short answer is worth a lot while a heavy game runs."]] }) },
    { id: "a1-C", group: "a1", label: "C", title: "Keep the four modes, with a line each", desc: "Only Reply style and Thinking go away. Each mode says what it does.",
      build: bdIdea({ states: [["", aFour]], facts: [["Choices", "4"], ["The catch", "The smallest change, but you still need to know which mode fits."]] }) },

    { id: "a2-today", group: "a2", groupTitle: "2. When Auto misses that you are stuck", today: true, label: "Today", title: "A short answer, and no steps", desc: "I ran today's Auto on this. “How do I beat Soul Master?” gets steps. “Soul Master tips” and “any help with Soul Master” do not.",
      build: bdIdea({ states: [["", aMiss("today")]], facts: [["To get steps", "Switch to Strategy and ask again"]] }) },
    { id: "a2-A", group: "a2", label: "A", title: "“Give me steps” under the answer", desc: "It shows only when a question about a boss or a place got no steps. Press it here.",
      build: bdIdea({ sug: "it sits where your eyes are, and you do not ask again.", states: [["", aMiss("A")]], facts: [["The catch", "One more row under some answers. The AI has to write again, so there is a second wait."]] }) },
    { id: "a2-B", group: "a2", label: "B", title: "“Give me steps” as a suggestion chip", desc: "It takes the first chip's place until your next question.",
      build: bdIdea({ states: [["", aMiss("B")]], facts: [["The catch", "Takes no room, but is easier to miss. It does not work if you turn chips off."]] }) },

    { id: "a3-A", group: "a3", groupTitle: "3. Where do the old controls go?", label: "A", title: "Into the hidden Developer tab", desc: "Most people never see them. If you like fine control, they are still there. Corrected after your pick: each row now starts on Auto, or it would fight the control in the question box.",
      build: bdIdea({ sug: "the app gets simpler for everyone, and you keep your tools.", states: [["", aDev]], facts: [["Caveman", "Becomes one of the characters, because it is a way of talking."], ["The catch", "Fans of these controls must find the Developer switch."]] }) },
    { id: "a3-B", group: "a3", label: "B", title: "One folded line in the Ollama tab", desc: "Out of the way, but in plain sight for anyone who looks.",
      build: bdIdea({ states: [["", aInAi]], facts: [["Caveman", "Becomes one of the characters."], ["The catch", "Two places can now disagree about how an answer is written."]] }) },
    { id: "a3-C", group: "a3", label: "C", title: "Gone for good", desc: "Reply style and Thinking are removed. The Ollama tab gets one line shorter.",
      build: bdIdea({ states: [["", aGone]], facts: [["Caveman", "Becomes one of the characters."], ["The catch", "No way back without a new version."]] }) },
  ],
});
