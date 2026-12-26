/* Board 14, tab 2: asking for a permission in the chat. Store id b14-t2. Today's words are the plugin's own. */
const C_Q = "Why did my game crash?";
const cDeck = (o = {}) => { const r = bdDeck({ chat: "Crash help", chips: ["How do I fix stuttering?", "Which Proton should I use?"], ...o }); $(".k2-mode", r).dataset.m = "Auto"; return r; };
const cHint = (t) => h("p", { class: "n-xhint" }, t);
const cAnsNo = () => aBubble2(["I cannot see this game's log, so this is a guess. Try a different Proton version first.", "If that does not help, check the game's files in Steam."]);
const cAnsYes = () => aBubble2(["The log shows the game closed while loading a graphics file.", "Check the game's files in Steam first. Then try a different Proton version."]);
const cCard = (title, text, yes, no, foot = "You can change this any time in Permissions.") => h("div", { class: "n-card" }, h("h5", {}, title), text ? h("p", {}, text) : null, bdBtns(bdBtn("Allow", yes), bdBtn("Not now", no, { start: true })), h("small", {}, foot));
function cToday() {
  const r = cDeck({ typed: C_Q });
  return r.put(bdTurn(h("div", { class: "n-card" }, h("p", { html: "Troubleshooting Ask detected. Enable <b>Read game & screenshot context</b> in Permissions to auto-attach Proton logs and screenshots (never turned on automatically)." }),
    bdBtns(bdBtn("Open Permissions", () => { $(".n-card p", r).textContent = "On the Deck you are now in the Permissions tab. You turn on the switch, come back here and press Ask."; }, { start: true }), bdBtn("Dismiss", () => r.put())))));
}
function cAsk() {
  const r = cDeck();
  return r.put(bdTurn(qBubble2(C_Q), cCard("May bonsAI read this game's log and screenshots?", "The log often says why a game closed.",
    () => r.put(bdTurn(qBubble2(C_Q), cAnsYes(), cHint("Read this game's log. You allowed it just now."))), () => r.put(bdTurn(qBubble2(C_Q), cAnsNo(), cHint("Answered without the log."))))));
}
const cAskNo = () => cDeck().put(bdTurn(qBubble2(C_Q), cAnsNo(), cHint("Answered without the log. Turn it on in Permissions.")));
const cAskKids = () => cDeck().put(bdTurn(qBubble2(C_Q), cAnsNo(), cHint("Parental controls keep game logs off.")));
function cAfter() {
  const r = cDeck();
  return r.put(bdTurn(qBubble2(C_Q), cAnsNo(), cCard("Want a better answer?", "Let bonsAI read this game's log and screenshots, and it asks again.", () => r.put(bdTurn(qBubble2(C_Q), cAnsYes(), cHint("Read this game's log. You allowed it just now."))), () => r.put(bdTurn(qBubble2(C_Q), cAnsNo())))));
}
function cWhile() {
  const r = cDeck({ typed: C_Q });
  return r.put(bdTurn(cCard("May bonsAI read this game's log and screenshots?", "The log often says why a game closed.", () => { r.put(bdTurn(cHint("Allowed. Press Ask."))); Deck.setRing(r, r.dock.ask, { scroll: false }); }, () => { r.put(); Deck.setRing(r, r.dock.ask, { scroll: false }); })));
}
const cMic = () => { const r = cDeck({ chat: "New chat" }); return r.put(bdTurn(cCard("May bonsAI use the microphone?", "Speak your question. Audio stays on this Deck and is never saved.", () => r.put(bdTurn(bdWait("Listening…"))), () => r.put())), 0); };
const cSave = () => { const r = cDeck(); return r.put(bdTurn(cCard("May bonsAI save files to the Desktop?", "This chat goes in the bonsAI_logs folder there.", () => r.put(bdTurn(cHint("Saved to the Desktop."))), () => r.put()))); };
const cOld = (text) => () => { const r = cDeck({ chat: "New chat" }); return r.put(bdTurn(h("div", { class: "n-card" }, h("p", {}, text), bdBtns(bdBtn("Open Permissions", () => { $(".n-card p", r).textContent = "On the Deck you are now in the Permissions tab. You turn on the switch, come back and press the button again."; }, { start: true }))))); };
TABS.push({
  id: "b14-t2", n: 2, name: "Ask in the chat", stars: 2, title: "Ask for a permission where it is needed",
  today: ["You type a question about a crash. A note tells you to turn on a switch in another tab.", "You go there, find the switch, come back, and press Ask."],
  deciding: ["The chat asks you, right where you need it. bonsAI still never turns anything on by itself.", "It asks once. After “Not now” it stays quiet and only leaves a small line."],
  howto: "Press Allow and Not now on each card. Card A has two more buttons that show what happens later.",
  options: [
    { id: "b1-today", group: "b1", groupTitle: "4. When does it ask?", today: true, label: "Today", title: "A note while you type", desc: "It shows as soon as the question looks like a crash.", build: bdIdea({ states: [["", cToday]], facts: [["Presses", "Into the tab, onto the switch, back again, then Ask"]] }) },
    { id: "b1-A", group: "b1", label: "A", title: "Right after you press Ask", desc: "The question waits for your answer, then carries on by itself.",
      build: bdIdea({ sug: "you cannot miss it, and it comes up once.", states: [["The first time", cAsk], ["After “Not now”", cAskNo], ["Kids lock on", cAskKids]], facts: [["Presses", "2: Left, then A"], ["Safety", "The ring starts on Not now, so a press by habit allows nothing. bonsAI's download question already works this way."], ["The catch", "It stands between you and the answer, once."]] }) },
    { id: "b1-B", group: "b1", label: "B", title: "Answer first, then offer", desc: "You get an answer right away, with an offer of a better one under it.",
      build: bdIdea({ states: [["", cAfter]], facts: [["Presses", "2: Left, then A"], ["The catch", "You wait twice: once for the guess, and once for the real answer."]] }) },
    { id: "b1-C", group: "b1", label: "C", title: "While you type, but with Allow", desc: "The same place and moment as today, without the trip to the other tab.",
      build: bdIdea({ states: [["", cWhile]], facts: [["Presses", "2, then Ask"], ["The catch", "Easy to miss, because you are looking at the question box."]] }) },

    { id: "b2-today", group: "b2", groupTitle: "5. Which switches ask this way?", today: true, label: "Today", title: "All of them send you to Permissions", desc: "Two more examples: the microphone, and saving a chat.",
      build: bdIdea({ states: [["Microphone", cOld("Enable Voice input (microphone) in Permissions to use speech-to-text.")], ["Save to Desktop", cOld("Enable Save files to Desktop in Permissions to use this action.")]], facts: [["Downloads", "Already ask in a box of their own"]] }) },
    { id: "b2-A", group: "b2", label: "A", title: "All of them ask in place", desc: "The same small card for the microphone and for saving. Downloads keep the box they have.",
      build: bdIdea({ sug: "one way of asking is easier to learn than two.", states: [["Microphone", cMic], ["Save to Desktop", cSave]], facts: [["The catch", "More to build and to check on the Deck."]] }) },
    { id: "b2-B", group: "b2", label: "B", title: "Only game logs and screenshots", desc: "The microphone and saving stay as they are today.",
      build: bdIdea({ states: [["Logs and screenshots", cAsk], ["Microphone", cOld("Enable Voice input (microphone) in Permissions to use speech-to-text.")]], facts: [["The catch", "Two ways of asking in one app."]] }) },
  ],
});
