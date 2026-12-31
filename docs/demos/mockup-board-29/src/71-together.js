/* ============================================================
   One question: the AI's answer and bonsAI's offer to change a setting do not fit together (the maintainer, 28 December). Store id b29-t1.
   The panel, the line with two buttons and the first sentence with its answer are board 27's (71-how-far.js), the card is board 25's (71-settings.js).
   Every answer here is the Deck's small AI's own, asked on the PC, not one word changed. Long ones are cut at the end, never inside.
   ============================================================ */
const G29_TV = { ...F27_TV, setting: "Text size", told: ["I can adjust the text size for you by pressing “Change it” below."] };
const G29_PIC = {
  q: "max picture quality is overkill and slow, anything in between for screenshots will do?", chat: "Outer Wilds help", game: "Outer Wilds", now: "Normal", setting: "Picture quality", was: "Best detail", then: "Balanced",
  told: ["You can change the picture quality settings within the game itself. Press the “Change it” button below to adjust the picture quality."],
};
const G29_WRONG = {
  q: "picture is tiny with black borders all round when docked", chat: "Hades help", game: "Hades", now: "Normal", setting: "Picture quality", was: "Save memory", then: "Best detail",
  told: ["If the picture is tiny with black borders all round when docked, you need to change the picture quality setting. Press “Change it” below."],
  answer: () => ["The picture being tiny with black borders when docked usually points to an issue with how the game or the Steam Deck is handling the display aspect ratio when running in a non-native mode (like docked).",
    "Try these steps:",
    f27List("<b>Check in-Game Settings:</b> Open the Hades settings menu within the game and look for any display or resolution options. Ensure they are set to the correct aspect ratio for your TV or monitor when docked.")],
};
const g29Was = (s) => s.was || s.now;
const g29Size = (s, then) => (s.setting === "Text size" ? (then ? s.then : s.now) : "Normal");
const g29Words = (s) => h("div", { class: "v-q" }, h("span", {}, s.q));
const g29Now = (s, go, ring) => f27Line(`<b>${s.setting}</b> is now <b>${s.then}</b>.${s.was ? " It counts from your next question." : ""}`, vBtn("Undo", () => go("undo"), ring));
const g29Again = (s) => f27Line(`<b>${s.setting}</b> is <b>${g29Was(s)}</b> again.`);
const g29Before = (s) => ["before", "Before", "You typed it. Now you press “Ask”.", (p) => p.put({ nodes: [], size: s.now, typed: s.q })];

/* Way A: the card stands in the place of an answer. The question has no round arrow, because it was not sent to the AI. */
function g29Card(s, says) {
  const card = (go) => h("div", { class: "v-card s1-card g29-card" }, h("h5", {}, `Change ${s.setting} to ${s.then}?`),
    vBtns(vBtn("Change it", () => go("yes"), true), vBtn("Leave it", () => go("no"))), s1Quiet(() => go("ai")));
  const end = (size, line, ring = true) => (p, go) => { const l = line(go); p.put({ nodes: [g29Words(s), l], size, at: l, ring }); };
  return f27Flow(s, "card", [
    g29Before(s),
    ["card", "The offer", says.card, end(s.now, card, false)],
    ["yes", "Change it", says.yes, end(g29Size(s, true), (go) => g29Now(s, go, true), false)],
    ["undo", "Undo", `Back to ${g29Was(s)}. Only the line stays.`, end(s.now, () => g29Again(s))],
    ["no", "Leave it", "Nothing was changed, and the AI was not asked.", end(s.now, () => f27Line("Nothing was changed."))],
    ["ai", "Ask the AI", says.ai, (p) => { const q = vQ(s.q); p.put({ nodes: [q, vA(...s.answer()), vRate()], size: s.now, at: null }); }],
  ]);
}

/* Way B: the AI is told what the line below will offer, and writes its answer with that in mind. */
function g29Told(s, says) {
  const show = (size, line, ring = true) => (p, go) => { const l = line && line(go), a = vA(...s.told); p.put({ nodes: [vQ(s.q), a, l, vRate()].filter(Boolean), size, at: null, ring }); };
  return f27Flow(s, "offer", [
    g29Before(s),
    ["offer", "The answer", says.offer, show(s.now, (go) => f27Line(`Change <b>${s.setting}</b> to <b>${s.then}</b>?`, vBtn("Change it", () => go("yes")), vBtn("No", () => go("no"))))],
    ["yes", "Change it", says.yes, show(g29Size(s, true), (go) => g29Now(s, go, true), false)],
    ["undo", "Undo", `Back to ${g29Was(s)}. Only the line stays.`, show(s.now, () => g29Again(s))],
    ["no", "No", "The line is gone, but the answer still speaks of a button.", show(s.now)],
  ]);
}

const g29Tv = () => g29Card(G29_TV, { card: "Only the offer. No answer that misses the point.", yes: "The letters grow. “Undo” takes it back.", ai: "Your words go to the AI after all. This is its answer today." });
const g29Miss = () => g29Card(G29_WRONG, { card: "A wrong guess: you meant the TV’s picture, not bonsAI’s setting.", yes: "Pressed by mistake? “Undo” stands there.", ai: "Down, then A. Now you get the normal answer." });
const g29Good = () => g29Told(G29_TV, { offer: "Here it works: the answer and the button fit.", yes: "The letters grow. The answer stays as it was." });
const g29Bad = () => g29Told(G29_PIC, { offer: "Here it fails: it sends you into the game’s menus, where this setting is not.", yes: "It is changed. The answer above is still wrong." });
const g29Lost = () => g29Told(G29_WRONG, { offer: "A wrong guess, and the AI believes it. There is no real answer about the black borders.", yes: "It is changed, and the borders are still there." });

function g29Count() {
  const row = (what, n) => h("tr", {}, h("td", {}, what), h("td", { html: n }));
  return h("div", { class: "f27-top" },
    t22Lead("You are right: the AI does not know about the offers. It writes its answer first, and bonsAI looks for a setting only afterwards.",
      "In every way below except the last, bonsAI looks <b>before</b> the AI answers. On your Deck that takes about a quarter of a second, and only about 1 in 10 questions need the look."),
    h("div", {}, h("table", { class: "f27-count" },
      h("thead", {}, h("tr", {}, h("th", {}, "I told the small AI about the offer (way B)"), h("th", {}))),
      h("tbody", {}, row("Wishes about a setting where its answer fits the button", "<b>33</b> of 48"),
        row("Wishes where it misses the point, or sends you into the game’s menus", "<b>15</b> of 48"),
        row("Wrong guesses where the question about the game then gets no answer", "<b>21</b> of 35"))),
    h("p", { class: "f27-foot" }, "Counted by me on 31 December, on the PC, with the AI your Deck uses, one try each, with the better of two ways to tell it. Wrong guesses are rare: 1 of 813 ordinary questions gets an offer it should not. The 35 are mostly sentences written to trick it.")));
}

TABS.push({
  id: "b29-t1", n: 1, name: "Together", stars: 0, title: "The AI and the offer should fit together", today: [], deciding: [], howto: "",
  controls: g29Count,
  settled: ["Short plain orders like “make the text bigger” stay as you picked: done at once, with “Undo”.",
    "“Where is the microphone?” already gets a card like the one in A, with “Take me there” and “Ask the AI instead”.",
    "In A your words are never lost. B puts them back into the question box, and “Ask the AI instead” sends them.",
    "In A, after “Leave it” or “Ask the AI instead”, the same offer does not come again in that chat.",
    "Nothing changes before you press. Spoilers can only be hidden more this way, never shown.",
    "Some wishes are still not noticed, about 1 in 4 in my test. They get an ordinary answer, in every way below."],
  options: [
    { id: "a1-A", group: "a1", groupTitle: "You ask for a setting in your own words. What do you see?", label: "A", sug: true, title: "The offer is the answer", desc: "",
      build: () => [t22Line("Nothing can contradict it, and you do not wait for an answer you do not need. A wrong guess costs you two presses.", true), ...t22Views([["It helps", g29Tv], ["Wrong guess", g29Miss]])] },
    { id: "a1-B", group: "a1", label: "B", title: "The AI knows about the offer", desc: "",
      build: () => [t22Line("Sounds more like a talk. But the small AI gets it wrong about 1 time in 3."), ...t22Views([["It works", g29Good], ["It fails", g29Bad], ["Wrong guess", g29Lost]])] },
    { id: "a1-C", group: "a1", label: "C", title: "As it is now", desc: "",
      build: () => [t22Line("The AI answers without knowing, and the offer comes a moment later."), f27Helps()] },
  ],
});
