/* ============================================================
   Tab 1: change bonsAI's settings by asking. Store id b25-t1.
   The setting names and values are the Settings tab's own (settingsTabFolds.ts, SettingsTabChatTextSizeRow.tsx, SettingsTabSpoilerTierRow.tsx, SettingsTab.tsx,
   VoiceInputSettingsSection.tsx, AboutTab.tsx). The card's shape is "Keep this as a note?" (NoteOfferCard.tsx, userNotes.ts), its two even buttons are the
   permission card's (workshop:test-evidence/plan117-N-CARD-SMALL.png). The wait line is waitWords.ts. The AI's answers are examples: no real one is on file.
   Nothing is written into the chat: your words, the card and the line stand under the last answer until the next question (as the permission card does), then they go.
   ============================================================ */
const S1_WAIT = "<b>Reading your question</b> · about 9 s left";
const s1Pill = (n) => h("div", { class: "s1-pill" }, h("span", {}, `${n} earlier · by day`));
const s1Card = (...kids) => h("div", { class: "v-card s1-card" }, ...kids.filter(Boolean));
const s1Lead = (text) => h("small", { class: "s1-lead" }, text);
const s1Change = (name, now, then) => h("div", { class: "s1-set" }, h("b", {}, name), h("span", {}, h("i", {}, now), h("u", {}, "→"), h("em", {}, then)));
const s1Quiet = (fn) => h("button", { type: "button", class: "s1-quiet", onclick: fn }, "Ask the AI instead");
const s1Said = (text, undo) => h("div", { class: "v-card s1-said" }, h("p", { html: text }), undo ? vBtn("Undo", undo) : null);

/* The chat as it stood before you typed. */
const s1Old = () => [s1Pill(5), vQ(V_BOSS), vA("Hit him <b>from below while he makes orbs</b>. That is his open moment.", "When he throws one orb, stand right beside him and it will miss you."), vDet()];
/* One panel that stays the same drawing, so that its letters can grow in front of you.
   onScreen: under the last answer, not in the chat. sent: a real question, the ones before it are folded away. */
function s1Panel({ q, high = 372, game } = {}) {
  const chat = vChat(), dock = vDock({ hint: "Ask anything.", game });
  const fit = vPanel({ high }, ...vTop(V_FOUR), chat, dock), qam = fit.firstChild, box = dock.querySelector(".v-box"), field = dock.querySelector(".v-field");
  qam.classList.add("s1");
  return {
    fit,
    onScreen: (...kids) => { chat.classList.add("end"); chat.replaceChildren(...s1Old(), h("div", { class: "v-q" }, h("span", {}, q)), ...kids); },
    sent: (words, ...kids) => { chat.classList.remove("end"); chat.replaceChildren(s1Pill(6), vQ(words), ...kids); },
    before: () => { chat.classList.add("end"); chat.replaceChildren(...s1Old()); },
    size: (s) => qam.style.setProperty("--s", s),
    ring: (on) => box.classList.toggle("ring", on),
    type: (words) => { field.textContent = words || "Ask anything."; field.classList.toggle("typed", !!words); },
  };
}

/* The Settings tab with one line opened and one row lit. which: "voice", "language" or "spoilers" */
function s1Page(which, high = 372) {
  const sw = (s, on, help) => ({ s, on, help });
  const secs = [
    { t: "Chat", sum: "Normal text", rows: [{ c: "Text size", o: ["Tiny", "Small", "Normal", "Large"], v: 2 }] },
    { t: "Spoilers", open: which === "spoilers", show: which === "spoilers", sum: (r) => (r[0].on ? "hidden until you tap" : "shown"),
      rows: [{ ...sw("Hide spoilers until I tap", true, "Answers cover the story until you open it."), lit: which === "spoilers" }, { c: "How much to hide", o: ["Hide more", "Default", "Hide less"], v: 1 }] },
    { t: "Characters", sum: "off", rows: [sw("Answer as a character", false, "Answers sound like a game character you pick. Caveman lives here now.")] },
    { t: "Screenshots", sum: "save memory", rows: [{ c: "Picture quality", o: ["Save memory", "Balanced", "Best detail"], v: 0 }] },
    { t: "Voice input", open: which === "voice", show: which === "voice", sum: (r) => r[0].o[r[0].v].toLowerCase(),
      rows: [{ c: "Speech model", o: ["Faster", "More accurate"], v: 1 }, { p: "Engine: whisper-cli ready" }, { p: "Model: base.en ready" }, { b: ["Reinstall voice engine"] }] },
    { t: "Permissions", sum: "4 of 4 on", rows: [{ p: "Everything here starts off until you turn it on." }] },
    { t: "Reset and developer", sum: "", rows: [sw("Show Developer tab", false)] },
    { t: "About", open: which === "language", show: which === "language", sum: "Version 0.7.0",
      rows: [{ p: "An AI helper inside the Quick Access Menu. Ask about your game, your Deck and its settings." }, { p: "bonsAI is in beta. Check what the AI tells you before you rely on it.", beta: true },
        h("div", {}, h("p", { class: "v-lab" }, "Answer language"), h("div", { class: "v-drop s1-lit" }, "Same as Steam", h("span", {}, "▾"))), h("div", { style: "height:120px" })] },
  ];
  const page = vTabPage({ tabs: V_FOUR, cur: 3, secs, high });
  if (which === "voice") {
    page.querySelectorAll(".v-sec")[4].querySelector(".v-pick button.on").classList.add("s1-lit");
    const strip = page.querySelector(".v-strip2");
    strip.hidden = false;
    strip.replaceChildren(h("b", {}, "Speech model"), "Local speech-to-text for the Ask bar mic button. Enable Microphone in Settings, under Permissions, first. Audio is processed on-device and never saved.");
  }
  return page;
}

/* A drawing you can use: the panel, and once something was pressed, a button that asks the next question and one that starts again. */
function s1Live(cfg) {
  const again = h("button", { type: "button", class: "t22-go again", onclick: () => start() }, "Start again");
  const next = h("button", { type: "button", class: "t22-go again", onclick: () => { const mine = p; p.sent(S1_NEXT[0], vWait(S1_WAIT)); next.remove(); setTimeout(() => { if (mine === p) p.sent(S1_NEXT[0], vA(S1_NEXT[1])); }, 1500); } }, "Ask the next question");
  const hold = h("div", { class: "t22-stage" });
  let p;
  const moved = (line) => { again.style.visibility = ""; p.ring(true); if (line) again.before(next); else next.remove(); };
  const goTo = (which) => { hold.replaceChildren(s1Page(which), again); again.style.visibility = ""; };
  const ask = () => { p.sent(cfg.q, vWait(S1_WAIT)); moved(); const mine = p; setTimeout(() => { if (mine === p) p.sent(cfg.q, vA(...cfg.ai)); }, 1500); };
  const change = (c) => {
    if (c.size) p.size(1.15);
    p.onScreen(s1Said(`<b>${c.name}</b> is now <b>${c.then}</b>.${c.later ? " It counts from your next question." : ""}`, () => { if (c.size) p.size(1); p.onScreen(s1Said(`<b>${c.name}</b> is <b>${c.now}</b> again.`)); }));
    moved(true);
  };
  const leave = () => { p.onScreen(s1Said("Nothing was changed.")); moved(true); };
  function start() {
    p = s1Panel({ q: cfg.q });
    p.onScreen(cfg.card({ change, leave, ask, goTo }));
    again.style.visibility = "hidden";
    hold.replaceChildren(p.fit, again);
  }
  start();
  return hold;
}

const S1_TEXT = { name: "Text size", now: "Normal", then: "Large", size: true };
const S1_MORE = { name: "How much to hide", now: "Default", then: "Hide more", later: true };
const S1_NEXT = ["Where do I go next?", "Tell me which place you are in now. Then I can point you on from there."];
const S1_AI_TEXT = ["Bigger text is easier to read on a small screen. Look for a text size or display option in the settings menu, and raise it a step at a time."];
const S1_AI_STORY = ["I will keep story details out of my answers. Tell me which game you mean and where you are in it."];
const s1Ask = (c) => (act) => s1Card(s1Lead("Change this setting?"), s1Change(c.name, c.now, c.then), vBtns(vBtn("Change it", () => act.change(c)), vBtn("Leave it", act.leave, true)), s1Quiet(act.ask));
const s1Show = (act) => s1Card(h("h5", {}, "You show spoilers yourself, on the Settings tab."), vBtns(vBtn("Take me there", () => act.goTo("spoilers")), vBtn("Leave it", act.leave, true)), s1Quiet(act.ask));
const s1Where = (words, which) => (act) => s1Card(h("h5", {}, words), vBtns(vBtn("Take me there", () => act.goTo(which), true)), s1Quiet(act.ask));

/* Today: the AI's words, and the letters stay as they are. */
function s1Today(q, ...ai) {
  const p = s1Panel({ q });
  p.sent(q, vA(...ai), vRate());
  return p.fit;
}

/* A sentence about a game: no card, it goes to the AI. */
function s1NoCard() {
  const q = "turn off the lights in the reactor", p = s1Panel({ q, game: "No game" });
  p.sent(q, vA("Which game are you playing, and which room are you in? Then I can look for the switch with you."), vRate());
  return [p.fit, t22Cap("No card comes. This is about a game, so it goes to the AI. The answer is an example.")];
}

/* Way B: it changes at once. It stands there done, and "Show me" plays it from the typed words. */
function s1AtOnce() {
  const p = s1Panel({ q: "make the text bigger" });
  let ids = [];
  const done = () => p.onScreen(s1Said("<b>Text size</b> is now <b>Large</b>.", () => { p.size(1); p.onScreen(s1Said("<b>Text size</b> is <b>Normal</b> again.")); }));
  const later = (fn, ms) => ids.push(setTimeout(fn, ms));
  p.size(1.15); p.ring(true); done();
  return [p.fit, t22Go("Show me", () => {
    ids.forEach(clearTimeout); ids = [];
    p.size(1); p.type("make the text bigger"); p.before();
    later(() => { p.type(""); p.onScreen(); }, 1500);
    later(() => { p.size(1.15); done(); }, 2000);
  })];
}

/* Round two, after the pick "It changes at once": bonsAI got you wrong and you press "Undo". ask: "Ask the AI instead" stands there then. */
function s1Wrong(ask) {
  const q = "best picture quality", hold = h("div", { class: "t22-stage" });
  const again = h("button", { type: "button", class: "t22-go again", onclick: () => start() }, "Start again");
  let p;
  const back = "<b>Picture quality</b> is <b>Save memory</b> again.";
  const send = () => { const mine = p; p.sent(q, vWait(S1_WAIT)); setTimeout(() => { if (mine === p) p.sent(q, vA("That depends on your game. Look in its own settings, under Graphics. Tell me which game you mean, and I can say more.")); }, 1500); };
  function start() {
    p = s1Panel({ q });
    p.onScreen(s1Said("<b>Picture quality</b> is now <b>Best detail</b>. It counts from your next question.", () => p.onScreen(ask ? s1Card(h("p", { html: back }), s1Quiet(send)) : s1Said(back))));
    hold.replaceChildren(p.fit, again);
  }
  start();
  return hold;
}

TABS.push({
  id: "b25-t1", n: 1, name: "Settings", stars: 3, title: "Change settings by asking", today: [], deciding: [], howto: "",
  controls: () => t22Lead("You type “make the text bigger”, and bonsAI can do it. It knows the common sentences by itself, without the AI."),
  settled: ["It changes at once, as you picked. “Undo” stays until your next question. Nothing is written into the chat.",
    "You can change these by asking: Text size, Suggestion chips, both spoiler settings, Auto or Quick, Answer as a character, Picture quality and Answer language.",
    "Spoilers can only be hidden more this way, never shown. One press would open every cover in the chat, and what you have read cannot be undone.",
    "Permissions, downloads, clearing, the Kids lock and the PC’s address are never changed this way. A card only takes you there.", "Under the Kids lock nothing changes that the lock forbids.",
    "It changes something only when your whole sentence is the request. “Turn off the lights in the reactor” still goes to the AI.", "If your words could mean two settings, your question goes to the AI as today.",
    "“No spoilers please” switches the covers on, or sets “Hide more” if they are on already. Today it gets the card that offers to keep a note.", "It understands only English at first.", "It works while the AI is off."],
  options: [
    { id: "a1-today", group: "a1", groupTitle: "You ask for a change. What do you see?", today: true, label: "Today", title: "The AI answers, and nothing changes", desc: "",
      build: () => [t22Line("You read an answer. The text stays as small as it was."), s1Today("make the text bigger", ...S1_AI_TEXT), t22Cap("The answer is an example.")] },
    { id: "a1-A", group: "a1", label: "A", sug: true, title: "A small card asks first", desc: "",
      build: () => [t22Line("Nothing changes before you press. “Undo” takes it back.", true), ...t22Views([["Text", () => s1Live({ q: "make the text bigger", ai: S1_AI_TEXT, card: s1Ask(S1_TEXT) })], ["Spoilers", () => s1Live({ q: "hide more spoilers", ai: S1_AI_STORY, card: s1Ask(S1_MORE) })],
        ["Show more", () => s1Live({ q: "show me the spoilers", ai: ["Which part do you want to know about? Name it, and I will tell you what happens there."], card: s1Show })], ["No card", s1NoCard]])] },
    { id: "a1-B", group: "a1", label: "B", title: "It changes at once", desc: "", build: () => [t22Line("One press less. But when bonsAI gets you wrong, something has already changed."), ...s1AtOnce()] },
    { id: "b1-today", group: "b1", groupTitle: "You ask where something is. What do you see?", today: true, label: "Today", title: "The way to Steam’s settings", desc: "",
      build: () => [t22Line("The AI does not know bonsAI’s own pages, so it sends you to Steam’s."), s1Today("where is the microphone?", "Press the <b>Steam button</b> and open <b>Settings</b>. Under <b>Audio</b> you can see which microphone is in use."), t22Cap("The answer is an example.")] },
    { id: "b1-A", group: "b1", label: "A", sug: true, title: "A card that takes you there", desc: "",
      build: () => [t22Line("One press opens the right place, with the highlight on it.", true), ...t22Views([["Microphone", () => s1Live({ q: "where is the microphone?", ai: ["Press the <b>Steam button</b> and open <b>Settings</b>. Under <b>Audio</b> you can see which microphone is in use."], card: s1Where("Voice input is on the Settings tab.", "voice") })],
        ["Language", () => s1Live({ q: "how do I change the language?", ai: ["Press the <b>Steam button</b> and open <b>Settings</b>. Steam’s own language is in that list."], card: s1Where("Answer language is on the Settings tab, under About.", "language") })]])] },
    { id: "c1-A", group: "c1", groupTitle: "New: bonsAI got you wrong, and you press “Undo”. What then?", label: "A", sug: true, title: "“Ask the AI instead” stands there", desc: "",
      build: () => [t22Line("You meant your game’s graphics. One more press sends your words to the AI.", true), t22Cap("Press “Undo”."), s1Wrong(true), t22Cap("The answer is an example.")] },
    { id: "c1-B", group: "c1", label: "B", title: "Only the line", desc: "", build: () => [t22Line("Shorter. To ask the AI you type your words again."), t22Cap("Press “Undo”."), s1Wrong(false)] },
  ],
});
