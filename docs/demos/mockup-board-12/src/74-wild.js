/* Board 12, tab 4: outside the box. Store id b12-t4. Names, dates and numbers on the panels are examples. */
function wCatch() {
  const r = bdDeck();
  const card = h("div", { class: "n-card", "data-stop": "" }, h("h5", {}, "Welcome back. You last played 9 days ago."),
    h("p", {}, "You were stuck on Soul Master."),
    h("ul", { class: "n-ticks" }, h("li", { class: "y" }, "Learn his dodges in round one"), h("li", {}, "Buy Quick Focus to heal faster"), h("li", {}, "Beat round two")),
    h("p", {}, "Your own note: “No spoilers for later areas.”"),
    bdBtns(bdBtn("Carry on", () => r.put(bdTurn(h("p", { class: "n-wait" }, "Next on your list: buy Quick Focus."), aBubble2(["Salubra sells Quick Focus in the Forgotten Crossroads. It makes healing a third faster.", "Then go back to Soul Master."]))), { start: true }), bdBtn("Not now", () => r.put(h("p", { class: "n-page-hint" }, "The card goes away until your next long break.")))));
  card.removeAttribute("data-stop");
  return r.put(bdTurn(card));
}
function wWorked() {
  const r = bdDeck();
  const first = () => r.put(bdTurn(h("div", { class: "n-card" }, h("h5", {}, "Last time: Soul Master. Did the advice work?"),
    bdBtns(bdBtn("Beat him", () => r.put(bdTurn(h("div", { class: "n-card note" }, h("h5", {}, "Well done."), h("p", {}, "This answer is marked as one that worked. Your checklist for him is closed."), bdBtns(bdBtn("What's next?", first))))), { start: true }), bdBtn("Still stuck", stuck), bdBtn("Skip", () => r.put(h("p", { class: "n-page-hint" }, "It will not ask about this one again.")))))));
  const stuck = () => r.put(bdTurn(h("div", { class: "n-card" }, h("h5", {}, "What gets you?"), bdCol(...["The ring of orbs", "The floor slam", "I run out of health", "The second round"].map((t, i) => bdBtn(t, () => r.put(bdTurn(qBubble2("Soul Master. What gets me: " + t.toLowerCase()), h("p", { class: "n-wait" }, "Leaving out what you already tried."), aBubble2(i === 1 ? ["Do not dodge the first slam at once. It may be a fake.", "Watch where he lands, then dash away from the waves."] : i === 0 ? ["He glides across with the four orbs. After he vanishes they come back, so do not relax once they pass."] : i === 2 ? ["Quick Focus makes healing a third faster. Salubra sells it."] : ["It uses the same moves, only faster. Learn every dodge in round one, where you have time to heal."])))))))));
  return first();
}
const W_ACH = [["★", "Grubfriend", "Rescue half of the imprisoned grubs"], ["⚔", "Test of Resolve", "Defeat Hornet Protector"], ["◆", "Falsehood", "Defeat the False Knight"]];
function wAch() {
  const r = bdDeck({ chips: ["What is quick to get?", "Where do I go next?"] });
  const ans = { Grubfriend: ["Grubs sit in glass jars all over the map. You hear them crying when one is near.", "Break the jar to free it. There are 46, so you need 23."], "Test of Resolve": ["This is the Hornet fight in Greenpath. She stands still for about a second as she takes her stance, so open with upward slashes.", "Heal while she throws her needle."], Falsehood: ["Jump his shockwave. When he topples, hit the maggot's head. Hitting the armour earns you nothing."] };
  const top = () => r.put(h("div", { class: "n-turn" }, h("p", { class: "n-xhint", style: "font-size:12px;color:#fff" }, "Achievements you are missing"),
    ...W_ACH.map(([i, t, d], k) => h("button", { class: "n-ach", "data-stop": "", "data-start": k ? null : "", onclick: () => r.put(bdTurn(qBubble2("How do I get “" + t + "”?"), aBubble2(ans[t]), h("div", { style: "margin:0 8px" }, bdBtns(bdBtn("Back to the list", top))))) }, h("i", {}, i), h("span", {}, t, h("small", {}, d)))),
    h("button", { class: "n-ach", "data-stop": "", onclick: (e) => { $("small", e.currentTarget).textContent = "On the Deck this asks once more, then shows their names."; } }, h("i", {}, "?"), h("span", {}, "Hidden ones", h("small", {}, "Covered, so nothing is spoiled")))));
  return top();
}
const W_CARDS = [["He slams at the floor. What do you do?", "Dash away and watch for shockwaves both ways. The first slam may be a fake."], ["One homing orb is coming at you.", "Stand right beside him. It will not hit you there."], ["He starts conjuring orbs.", "Get under him and hit him from below. This is your open window."], ["He falls and looks dead.", "He is not. He comes back through the roof, faster than before."]];
function wCards() {
  const r = bdDeck({ chat: "Soul Master practice" });
  let i = 0;
  const show = (back) => r.put(bdTurn(h("p", { class: "n-xhint" }, `Soul Master · card ${i + 1} of ${W_CARDS.length}`),
    h("div", { class: "n-flash" + (back ? " back" : "") }, W_CARDS[i][back ? 1 : 0], back ? h("small", {}, W_CARDS[i][0]) : null),
    h("div", { style: "margin:0 8px" }, back ? bdBtns(bdBtn("I knew it", next, { start: true }), bdBtn("Show it again later", next)) : bdBtns(bdBtn("Turn the card", () => show(true), { start: true })))));
  const next = () => { i = (i + 1) % W_CARDS.length; show(false); };
  show(false);
  return r;
}
const wC = () => bdDeck({ chat: "Celeste help", game: "Celeste", chips: ["What can you help with?", "How do I fix stuttering?"] });
const W_LQ = "How do I get past the moving blocks?";
const wOffer = () => { const r = wC(); return r.put(bdTurn(qBubble2(W_LQ), h("div", { class: "n-card" }, h("h5", {}, "I have no notes for Celeste yet."), h("p", {}, "Your PC can read its wiki tonight and make some. The Deck does no work."), bdBtns(bdBtn("Make notes", () => r.put(wWorking()), { start: true }), bdBtn("Just answer", () => r.put(bdTurn(qBubble2(W_LQ), bdWait("Answering without notes…"))))), h("small", {}, "Only from wikis that allow it.")))); };
const wWorking = () => bdTurn(h("div", { class: "n-card", "data-stop": "" }, h("h5", {}, "Your PC is making notes for Celeste"), h("div", { class: "n-prog" }, h("i", { style: "width:55%" })), h("p", {}, "22 of 40 pages read. 17 notes so far."), h("small", {}, "You can close this. It carries on without you.")));
const wReady = () => wC().put(bdTurn(h("div", { class: "n-card note", "data-stop": "" }, h("h5", {}, "Celeste is ready: 31 new notes"), h("p", {}, "Your PC's AI wrote these and no person has checked them. Answers will say so."), h("small", {}, "To remove them: Settings, Game notes."))));
const W_FACT = S_FACT;
TABS.push({
  id: "b12-t4", n: 4, name: "Outside the box", stars: 3, title: "Things a chat app on a phone cannot do",
  today: ["bonsAI waits for you to ask. It does not notice that you came back, that you won, or that you lost again."],
  deciding: ["Use what only bonsAI has: your game, your notes and your saved steps, right beside the game you are playing."],
  howto: "Every button in these panels works. The names, dates and numbers are examples.",
  options: [
    { id: "catch-up", group: "n", wild: true, label: "Wild 1", title: "“Welcome back”: a catch-up after a break", desc: "Open bonsAI after days away and it tells you where you were and what came next. I found no other game helper that does this.",
      build: bdIdea({ sug: "it is quick, it needs no AI, and most of what it says is already saved. Idea 2 fits right beside it.", states: [["", wCatch]],
        facts: W_FACT("Small to medium", "You pick a game back up in seconds.", "It only knows what you asked or saved, not what happened in the game. Reading “last played” from Steam needs a Deck check.") }) },
    { id: "did-it-work", group: "n", wild: true, label: "Wild 2", title: "“Did it work?”", desc: "It asks once, the next time you open it. Press Still stuck to see how it tries another way.",
      build: bdIdea({ states: [["", wWorked]],
        facts: W_FACT("Medium", "The second answer does not repeat the first. Good advice rises over time.", "A question nobody asked for can annoy. Once per boss, never while an answer is being written.") }) },
    { id: "achievements", group: "n", wild: true, label: "Wild 3", title: "Achievement helper", desc: "It lists what you are missing and tells you how to get each one.",
      build: bdIdea({ states: [["", wAch]],
        facts: W_FACT("Medium", "A reason to open bonsAI even when you are not stuck.", "Steam seems to offer the list to plugins, but nobody has tried it on a Deck. The notes cover bosses better than achievements, so some answers would be weak.") }) },
    { id: "practice-cards", group: "n", wild: true, label: "Wild 4", title: "Practice cards for a boss", desc: "Made from the boss's own note. ChatGPT added flash cards for school. This is the same thing for a fight.",
      build: bdIdea({ states: [["", wCards]],
        facts: W_FACT("Medium. The PC writes the cards with each library update.", "Learn the dodges while you wait for a train. Works with no AI and no internet.", "Only good for bosses with a clear pattern. A wrong card teaches the wrong move, so each needs a check.") }) },
    { id: "learn-game", group: "n", wild: true, label: "Wild 5", title: "“Learn this game for me”", desc: "The library knows 38 games. For any other game, your own PC makes notes overnight. Use the three buttons to see each step.",
      build: bdIdea({ states: [["1. The offer", wOffer], ["2. At work", () => wC().put(wWorking())], ["3. Ready", wReady]],
        facts: W_FACT("Big, and only for people with a PC running the AI", "Notes for the game you own, without waiting for a library update.", "Unchecked notes can be wrong. It must respect each wiki's licence and not hammer its site. A small test on one game should come first.") }) },
  ],
});
