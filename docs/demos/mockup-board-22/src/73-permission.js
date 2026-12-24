/* ============================================================
   Tab 3: ask for a permission in the chat. Store id b22-t3. Picked on board 14 (questions 4 and 5, both A). New here: the screenshot list
   and the "Save note" box, which board 14 did not draw. Today's words are the plugin's own (ChatTranscriptHintRows.tsx, permissionDeepLink.ts,
   MainTabScreenshotBrowser.tsx, useDesktopNoteSaveModal.tsx). The card copies the look of "Keep this as a note?" (NoteOfferCard.tsx).
   ============================================================ */
const P_CRASH = "Why did my game crash?", P_GAME = "Deep Rock Galact…";
const P_CHIPS = ["How do I fix stuttering?", "Which Proton is best?"];
const pDock = (o = {}) => vDock({ row: vChips(...P_CHIPS), game: P_GAME, ...o });
const pChat = (...k) => vPanel({ high: 286 }, vChat(...k), pDock());
const P_FOOT = "You can change this any time under Permissions.";
const pAsk = (title, text, yes, no, cls) => vCard(title, text, vBtns(vBtn("Allow", yes), vBtn("Not now", no, true)), P_FOOT, cls);
const pNo = "I cannot see this game’s log, so this is a guess. Try a different Proton version first.";
const pYes = "The log shows that the game closed while it loaded a graphics file. Check the game’s files in Steam first.";
const pAgain = (draw, put) => t22Go("Start again", () => draw(put));

function pCrash(put) {
  put(pChat(vQ(P_CRASH), pAsk("May bonsAI read this game’s log and screenshots?", "The log often says why a game closed.",
    () => { put(pChat(vQ(P_CRASH), vWait("Reading the log…"))); setTimeout(() => put(pChat(vQ(P_CRASH), vA(pYes), vHint("Read this game’s log. You allowed it just now.")), pAgain(pCrash, put)), 1300); },
    () => put(pChat(vQ(P_CRASH), vA(pNo), vHint("Answered without the log.")), pAgain(pCrash, put)))));
}
function pMic(put) {
  put(pChat(pAsk("May bonsAI use the microphone?", "You speak your question. The sound stays on this Deck and is never saved.",
    () => put(vPanel({ high: 286 }, vChat(vWait("Listening…")), pDock({ listening: true, hint: "Speak now." })), pAgain(pMic, put)),
    () => put(pChat(), pAgain(pMic, put)))));
}
const pBox = (...k) => vPanel({}, h("div", { class: "v-body", style: "padding:12px" }, ...k));
const pTools = () => h("div", { class: "v-tools" }, h("span", {}, "←"), h("span", {}, "Paste clipboard"), h("span", {}, "↻"));
function pShots(put) {
  put(pBox(pTools(), pAsk("May bonsAI see your screenshots and game logs?", "Then you can add a picture to your question.",
    () => put(pBox(pTools(), h("div", { class: "v-shots" }, h("i"), h("i"), h("i"), h("i"))), pAgain(pShots, put)),
    () => put(pBox(pTools(), h("p", { class: "v-txt" }, "No pictures. Paste clipboard still works.")), pAgain(pShots, put)), "full")));
}
function pSave(put) {
  put(pBox(pAsk("May bonsAI save files to the Desktop?", "This answer goes in the folder bonsAI_logs there.",
    () => put(pBox(h("h5", { style: "margin:0;font-size:13px;color:#fff" }, "Save this answer"), h("div", { class: "v-find", style: "margin:0" }, "bonsai-debug"), vBtns(vBtn("Save", () => {}, true), vBtn("Cancel", () => {}))), pAgain(pSave, put)),
    () => put(pBox(h("p", { class: "v-txt" }, "Nothing was saved. The box closes.")), pAgain(pSave, put)), "full")));
}
const pKids = () => pChat(vQ(P_CRASH), vA(pNo), vHint("Parental controls keep game logs off."));

function pToday(put) {
  const card = h("div", { class: "v-card" }, h("p", { html: "Troubleshooting Ask detected. Enable <b>Read game & screenshot context</b> in Permissions to auto-attach Proton logs and screenshots (never turned on automatically)." }),
    vBtns(vBtn("Open Permissions", () => put(vPanel({ high: 286 }, vTabs(4), h("div", { class: "v-pane cut" }, h("p", { class: "v-title", style: "padding:14px 16px 6px" }, "Permissions"),
      h("div", { class: "v-body" }, h("button", { type: "button", class: "v-sw lit" }, h("span", {}, "Read game & screenshot context"), h("u")), h("p", { class: "v-txt" }, "You switch it on here, go back with LB, and press Ask.")))), pAgain(pToday, put)), true), vBtn("Dismiss", () => put(vPanel({ high: 286 }, vChat(), pDock({ typed: P_CRASH })), pAgain(pToday, put)))));
  put(vPanel({ high: 286 }, vChat(card), pDock({ typed: P_CRASH })));
}
TABS.push({
  id: "b22-t3", n: 3, name: "Permission", stars: 2, title: "Ask in the chat, where it is needed", today: [], deciding: [], howto: "",
  controls: () => t22Lead("You picked this on 22 December. This is the final look. New are the screenshot list and the box that saves an answer."),
  settled: ["The highlight starts on “Not now”, so a press by habit allows nothing.", "After “Not now” it stays quiet about game logs. The microphone and saving ask each time, because you pressed the button.",
    "With no game running it does not ask. There is no log to read then.", "If you close bonsAI while the card waits, your words are back in the question box. Nothing was sent.", "Downloads keep the box they have."],
  options: [
    { id: "a3-today", group: "a3", groupTitle: "Shall I build it like this?", today: true, label: "Today", title: "You are sent to another tab", desc: "", build: () => [t22Line("You switch it on there, come back, and press Ask."), t22Live(pToday)] },
    { id: "a3-A", group: "a3", label: "A", sug: true, title: "One small card, the same everywhere", desc: "",
      build: () => [t22Line("Press Allow, and what you were doing goes on by itself.", true), ...t22Views([["A crash", () => t22Live(pCrash)], ["Microphone", () => t22Live(pMic)], ["Screenshots", () => t22Live(pShots)], ["Save", () => t22Live(pSave)], ["Kids lock", pKids]])] },
  ],
});
