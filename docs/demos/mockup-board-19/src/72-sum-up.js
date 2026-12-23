/* ============================================================
   Tab 2: "Sum up this chat" works without a word. Store id b19-t2.
   useChatSumUpJob.ts holds the seconds, and the Session page's button and the chats menu's own entry show them: "Summing up ·
   12 s" (chatSumUpModel.ts, sumUpButtonView). Started from the menu, the menu closes and Show details is shut, so neither is in
   sight. When the chat sums ITSELF up before an answer, the chat does have a line, "Summing up the chat so far · 12 s"
   (bonsai_stream_tags.py), and a note after it (buildChatSummaryNoteElement.tsx). That line is only sent with a question.
   A failure and too little memory already have a pop-up. Seen on the Deck: plan114-B46-CHATS-MENU-summing.png, 4.9 s.
   New words: A's note when done, B's "Summed up", all of C.
   ============================================================ */
const T9S_SQUEEZE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/></svg>';
const T9S_Q = "Portal 2: how does the propulsion gel speed me up?";
const T9S_A = ["It makes a surface slippery, so you pick up speed on it. Use it on long, straight stretches before a big jump."];
const T9S_LONG = [...T9S_A, "Start your run at the far end of the gel, not in the middle. You need the whole length to reach full speed.", "It works together with the blue gel. Run on the orange one, then land on the blue one to keep your speed upward.", "Do not crouch on it. Crouching slows you down.", "You can also let cubes slide along it. That is handy when a button is across a gap.", "If you fall short, look for a white surface where you can paint a longer strip."];
let t9sLong = false, t9sPhase = 1;
const t9sCards = [];
const t9sLine = (s) => h("div", { class: "t9-wait" }, h("i", { class: "t9-spin" }), `Summing up the chat so far · ${s} s`);
const t9sNote = (stop) => h(stop ? "button" : "div", { class: "t9-note", type: stop ? "button" : null, "data-stop": stop ? "" : null, "data-is": "note", html: T9S_SQUEEZE + "<span>The chat is summed up. Press to read what it kept.</span>" });
const t9sSub = (phase, s) => (phase === 1 ? h("span", { class: "t9-sub" }, h("i", { class: "t9-spin" }), `Summing up · ${s} s`) : h("span", { class: "t9-sub done" }, "✓ Summed up"));
const t9sPop = (phase) => popUpT9("Sum up this chat", phase === 1 ? "Summing up. This can take a minute." : "Done. Read it under Show details.");
const popUpT9 = (a, b) => h("div", { class: "pop", role: "status" }, h("b", {}, a), h("span", {}, b));
function t9sCard(way, why, facts) {
  return () => {
    const [said, say] = pgSaid(), hold = h("div", { class: "deck-swap" }), glass = h("div", { class: "t9-glass t9" });
    let root, sub0, timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const busy = (on) => { const s = $(".k2-strip", root); root.dock.ask.classList.toggle("off", on); const m = $(".k2-mic, .t9-stopsq", s); m.replaceWith(on ? h("span", { class: "t9-stopsq" }) : root.dock.mic); };
    /* phase 0 before, 1 working, 2 done, 3 done and the words have gone */
    const paint = (phase, s = 3, pop = true) => {
      busy(phase === 1);
      const turn = $(".dn-turn", root);
      $$(".t9-wait, .t9-note", turn).forEach((e) => e.remove()); $$(".pop", root).forEach((e) => e.remove());
      const sub = $(".k2-sub", root); sub.replaceChildren(...sub0);
      const strip = h("div", { class: "t9-strip" });
      const show = (el) => strip.append(el);
      if (way === "A" && (phase === 1 || phase >= 2)) { turn.append(phase === 1 ? t9sLine(s) : t9sNote(true)); show(phase === 1 ? t9sLine(s) : t9sNote(false)); }
      if (way === "B" && (phase === 1 || phase === 2)) { sub.replaceChildren(t9sSub(phase, s)); const n = $(".k2-cname", root).cloneNode(true); n.removeAttribute("data-stop"); n.classList.remove("ring"); show(n); }
      if (way === "C" && (phase === 1 || phase === 2)) { if (pop) { $(".qam", root).append(t9sPop(phase)); show(t9sPop(phase)); } else show(h("p", { class: "t9-none" }, "Nothing. The first pop-up has gone.")); }
      if (!strip.children.length) show(h("p", { class: "t9-none" }, phase === 1 ? "No words. Only these two change:" : phase === 0 ? "You have not pressed it yet." : way === "today" ? "No words. The two just change back." : "Nothing more. It is done."));
      if (way === "today" && phase === 1) { const k = root.dock.ask.cloneNode(true); k.removeAttribute("data-stop"); show(h("div", { class: "t9-two2" }, h("span", { class: "t9-stopsq" }), k)); }
      glass.replaceChildren(strip);
    };
    const T = { today: ["Ask is grey and the microphone has turned into a stop square. No words say why.", "Ask and the microphone are back. No words say that it is done."],
      A: ["The line stands at the end of the chat, with the seconds counting.", "The line turns into a note. Press A on it to read the summary."],
      B: ["The seconds count under the chat's name, where the highlight already is.", "It says “Summed up” for ten seconds. Then “chat 1 of 8” is back."],
      C: ["A pop-up comes up at the press. It goes away after five seconds.", "A second pop-up comes up when it is done."] }[way];
    const make = () => {
      root = t7Panel({ game: "No game", chat: "Portal 2 help", chips: [{ text: "How do I fix stuttering?" }, { text: "What can you do?" }], turn: h("div", { class: "dn-turn" }, t7Q(T9S_Q, "drawn"), t7A(t9sLong ? T9S_LONG : T9S_A), t7More()) });
      root.classList.add("t9");
      const name = $(".k2-cname", root); name.setAttribute("data-stop", ""); name.setAttribute("data-start", ""); sub0 = [...$(".k2-sub", root).childNodes];
      root.addEventListener("click", (e) => { if (e.target.closest(".t9-note")) say("Show details opens on the summary, as it does today for a chat that summed itself up."); else if (e.target.closest("[data-stop]")) say("On the Deck this does its usual job. This drawing is about the words while it sums up."); });
      hold.replaceChildren(root); Deck.setRing(root, name, { scroll: false });
    };
    const hidden = () => way === "A" && t9sLong ? " The answer is long, so the line is below what you see. Go down to reach it." : "";
    const start = () => { stop(); make(); paint(t9sPhase); say(t9sPhase ? T[t9sPhase - 1] + hidden() : "The highlight is on the chat's name. A opens the menu with “Sum up this chat”."); };
    const play = () => {
      stop(); make(); Deck.activate(root); paint(0);
      say("You open the menu at the chat's name and press “Sum up this chat”. The menu closes at once.");
      later(1800, () => { say(T[0] + hidden()); for (let s = 0; s <= 7; s++) later(s * 1000, () => paint(1, s, s < 5)); later(8000, () => { paint(2); say(T[1] + hidden()); }); if (way === "B" || way === "C") later(13500, () => paint(3)); });
    };
    t9sCards.push({ start, stop }); start();
    hold.addEventListener("pointerdown", stop);
    return [why ? t7Sug(why) : t7Even(), h("figure", { class: "t9-big" }, h("figcaption", {}, "What tells you, larger"), glass), hold,
      h("div", { class: "dn-ctl" }, t7Btn("▶ Show me: sum it up", play, "go"), t7Btn("Start again", start)), said, t7Facts(facts)];
  };
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-b6pad]")) t9sCards.forEach((c) => c.stop()); }, true);
TABS.push({
  id: "b19-t2", n: 2, name: "Summing up in silence", stars: 2, title: "“Sum up this chat” works for a while and says nothing",
  today: ["You press “Sum up this chat” in the menu at the chat's name. The menu closes. For 5 to 60 seconds only two small things change. Ask goes grey, and the microphone turns into a stop square.", "Nothing says that it is summing up. Nothing says when it is done."],
  deciding: ["Where the chat tells you, and what it says when it is done.", "The plugin already has words for it, but you do not see them from here. The button under Show details counts “Summing up · 12 s”, and so does the menu if you open it again. When a chat sums itself up before an answer, a line in the chat counts too."],
  howto: "Press “Show me” on a card. The buttons below change all cards together. If it goes wrong, or the Deck has too little memory, a pop-up already says so. That stays.",
  controls: () => h("div", { class: "t7-top" },
    t7Choice("Moment", ["While it works", "When it is done", "Before you press"], (i) => { t9sPhase = [1, 2, 0][i]; t9sCards.forEach((c) => c.start()); }),
    t7Choice("Last answer", ["The last answer is short", "The last answer is long"], (i) => { t9sLong = !!i; t9sCards.forEach((c) => c.start()); })),
  options: [
    { id: "b1-today", group: "b1", groupTitle: "How does the chat tell you that it is summing up?", today: true, label: "Today", title: "No words", desc: "Pick this card if it can stay as it is.",
      build: t9sCard("today", null, [["Good for", "Nothing extra on screen."], ["The catch", "It looks as if the press did nothing, or as if Ask is broken."]]) },
    { id: "b1-A", group: "b1", label: "A", title: "A line at the end of the chat", desc: "The same line the chat shows when it sums itself up. It turns into a note you can press.",
      build: t9sCard("A", null, [["Good for", "The note leads you to the summary."], ["The catch", "After a long answer it is below what you see. Try “The last answer is long”."], ["Room", "One line in the chat."]]) },
    { id: "b1-B", group: "b1", label: "B", title: "Under the chat's name", desc: "It takes the place of “chat 1 of 8” for a while.",
      build: t9sCard("B", "the highlight is already there after your press, and it stays in view however long the chat is.", [["Good for", "Always in view, and it takes no room."], ["The catch", "The words are small, the same size as “chat 1 of 8”."], ["To read it", "Under Show details, as today."]]) },
    { id: "b1-C", group: "b1", label: "C", title: "Two pop-ups", desc: "One at the press, one when it is done. The kind the plugin already uses when it goes wrong.",
      build: t9sCard("C", null, [["Good for", "It reaches you on any tab, and in the game."], ["The catch", "It covers the question box for five seconds. In between, a long wait is silent again."]]) },
  ],
});
