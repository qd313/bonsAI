/* ============================================================
   Board 11, tab 9: "Was this helpful?" under half an answer. Store id b11-t9. One call, j1.
   Stopped and broken-off answers take the same path (MainTabChatTranscript.tsx): askStopped is set, so ratingUnavailable is
   true, and buildReplyActionsElement.tsx passes disabled to both buttons and takes them out of the ring's walk. The row
   is meant to be greyed (section-6.ts: opacity 0.45 on :disabled), but on the Deck it is drawn at full strength
   (plan111-P111-LATE-FAILURE-KEEPS-TEXT-p11b.json: marked Disabled, opacity 1).
   Opened again later: no such row, because askStopped and lastExchange are not kept with the chat. A whole answer opened
   again has none either. "Stopped — partial answer kept." goes as well; the broke-off line is saved with the answer.
   The answer is tab 8's (PK_PART). The five reasons are the plugin's own (C, after "Not really").
   ============================================================ */
const TK_ROW = () => rateRow().map((el) => { const s = $(".spk", el); if (s) s.remove(); return el; });
const TK_LINE = { broke: PK_FAIL.gone.line, stop: "Stopped — partial answer kept." };
const TK_WHY = [["Bad info", "Wrong game or topic"], ["Spoiled it", "Too long", "Too short"]];
function tkRow(k) {
  const row = TK_ROW();
  if (k === "C") return row;
  for (const b of $$("button", row[1])) { b.removeAttribute("data-stop"); b.setAttribute("aria-disabled", "true"); }
  if (k === "B") row[1].classList.add("grey");
  return row;
}
function tkCard(k, why, cost) {
  return () => {
    const said = h("p", { class: "bp-said", "aria-live": "polite" }), say = (t) => { said.textContent = t; };
    const turn = h("div", { class: "k2-turn" });
    const panel = b11Main({ turn, chat: "Soul Master help", game: "Hollow Knight" });
    panel.classList.add("tk", "pk");
    let kind = "broke", rated = null;
    const paras = () => $$(".k2-answer p", panel);
    function thumbs() {
      if (kind === "later" || k === "A") return [];
      if (rated === "up") return [h("div", { class: "tk-saved" }, "Saved on this Deck")];
      const row = tkRow(k);
      const [up, down] = $$("button", row[1]);
      if (k !== "C") {
        for (const b of [up, down]) b.addEventListener("click", () => say("Nothing happens. " + (k === "B" ? "It is greyed, so you can see that it is off." : "It looks like a working button, but it is off.")));
        return row;
      }
      up.addEventListener("click", () => { rated = "up"; draw(); ring($(".detailsline", panel)); say("Your thumb is saved on this Deck. It counts for the part that arrived."); });
      down.addEventListener("click", () => { rated = "down"; draw(); ring($(".why button", panel)); say("Your thumb is saved, and the plugin asks what went wrong, as it does under a whole answer."); });
      if (rated !== "down") return row;
      row[1].classList.add("grey");
      for (const b of [up, down]) b.removeAttribute("data-stop");
      return [...row, h("div", { class: "helpful" }, "What went wrong?"), ...TK_WHY.map((r, i) => h("div", { class: "rate why" }, ...r.map((t) => h("button", { type: "button", "data-stop": "", "data-row": "why" + i,
        onclick: () => say("On the Deck this puts a better question in the box for you to send.") }, t))))];
    }
    const ring = (el) => { Deck.setRing(panel, el, { scroll: false }); panel.sc.scrollTop = panel.sc.scrollHeight; };
    function draw() {
      const q = qBubble2("walk me through the Soul Master fight");
      q.removeAttribute("data-stop");
      $(".k2-qt", q).setAttribute("data-stop", "");
      const det = detailsLine();
      det.addEventListener("click", () => say("On the Deck this opens the details of the answer."));
      const line = kind === "later" ? TK_LINE.broke : TK_LINE[kind];
      turn.replaceChildren(q, aBubble2(PK_PART), h("div", { class: "pk-line", role: "status" }, line), ...thumbs(), ...(kind === "later" ? [] : [det]));
    }
    const start = () => {
      rated = null; draw(); ring(paras()[PK_PART.length - 2]);
      say("You are reading the last part that arrived.");
    };
    panel.addEventListener("ringmove", (e) => {
      const t = e.detail.el.textContent.trim();
      say("The ring is on: " + t.slice(0, 60) + (t.length > 60 ? "…" : ""));
    });
    /* as in the plugin: Down from the answer's last words lands on Helpful, not on the nearest button */
    panel.addEventListener("deckkey", (e) => {
      const up = $(".rate button[data-stop]", panel);
      if (k === "C" && e.detail.key === "Down" && up && !rated && e.detail.stop === paras()[PK_PART.length - 1]) { e.preventDefault(); Deck.setRing(panel, up); }
    });
    const P = bpPlayer(panel, say);
    const bottom = () => { panel.sc.scrollTop = panel.sc.scrollHeight; };
    const last = ["Down", "Down: the last words of the answer."];
    const steps = {
      today: [last, ["Down", "Down: the ring jumps over Helpful and Not really, and lands on Show details."], ["Up", "Up: it jumps over them again. No press ever reaches them."]],
      A: [last, ["Down", "Down: straight to Show details. Nothing is skipped, because nothing else is there."], ["Up", "Up: back to the answer."]],
      B: [last, ["Down", "Down: the ring jumps over the two grey buttons and lands on Show details."], ["Up", "Up: it jumps over them again."]],
      C: [last, ["Down", "Down: the ring lands on Helpful."], ["Right", "Right: Not really."], ["Left", "Left: Helpful again."], ["A", "A: your thumb is saved on this Deck. It counts for the part that arrived."]],
    }[k];
    const kinds = [["broke", "It broke off"], ["stop", "You pressed Stop"], ["later", "Opened again later"]];
    const btns = kinds.map(([id, label]) => bpBtn(label, () => {
      P.stop(); kind = id; mark(); start();
      say(id === "later" ? "You left this chat and came back. The row is gone today too, also under a whole answer, so all four cards look the same here."
        : id === "stop" ? "You pressed Stop. Only the quiet line has other words." : "The connection dropped halfway.");
    }));
    const mark = () => btns.forEach((b, i) => b.setAttribute("aria-pressed", String(kinds[i][0] === kind)));
    mark(); start(); bpShown(panel, () => { start(); bottom(); });
    return [why ? bpSug(why) : null, panel,
      h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: walk Down past the row", () => { if (kind === "later") { kind = "broke"; mark(); } P.play(start, steps); }, "go"),
        bpBtn("Start again", () => { P.stop(); start(); })), said,
      h("div", { class: "bp-ctl" }, h("span", {}, "The answer:"), ...btns), bpCost(cost), k === "today" ? tkCloser() : null];
  };
}
/* the four looks side by side, magnified, above the cards */
function tkCloser() {
  const bit = (k) => {
    const el = h("div", { class: "tk tk-bit" }, ...(k === "A" ? [] : tkRow(k)), detailsLine());
    for (const b of $$("button", el)) { b.tabIndex = -1; b.removeAttribute("data-stop"); }
    if (k === "C") $(".rate button", el).classList.add("ring");
    return el;
  };
  return bpAbove(h("section", { class: "bp-zoom", "aria-label": "Look closer: the four looks side by side" },
    h("p", {}, h("b", {}, "Look closer. "), "The spot just under the quiet line, made bigger."),
    h("div", { class: "bp-pair tk-four" }, bpFig("Today: looks ready, but it is off", bit("today"), 1.35), bpFig("A: no row at all", bit("A"), 1.35),
      bpFig("B: the row is grey", bit("B"), 1.35), bpFig("C: the ring lands on it, and it works", bit("C"), 1.35))));
}
TABS.push({
  id: "b11-t9", n: 9, name: "Thumbs under half an answer", stars: 1,
  title: "“Was this helpful?” under half an answer: two buttons that do nothing",
  today: ["When you press Stop, or an answer breaks off, the plugin turns Helpful and Not really off, because half an answer is hard to judge.",
    "They were meant to turn grey. On the Deck they do not. They look ready to press, but the ring jumps over them and a press does nothing."],
  deciding: ["What stands under half an answer: nothing, a grey row, or buttons that work."],
  howto: "Press “Show me” on each card to walk Down past the row. The buttons under each panel switch between an answer that broke off, one you stopped, and the same chat opened again later.",
  options: [
    { id: "j1-today", group: "j1", today: true, label: "Today", title: "The buttons look ready, but they are off", desc: "This looks like a mistake in the drawing, and it is right. Try to reach Helpful with the pad.", build: tkCard("today", null, "you may try to press a button that can never answer.") },
    { id: "j1-A", group: "j1", label: "A", title: "No row at all", desc: "The quiet line stands alone under the answer, and Show details stays.", build: tkCard("A", "nothing looks broken, and a chat you open again later already looks this way.", "you cannot rate half an answer. You cannot today either.") },
    { id: "j1-B", group: "j1", label: "B", title: "The row stays, plainly grey", desc: "The ring jumps over it, as it does today.", build: tkCard("B", null, "the row takes up room for two buttons you cannot press, and nothing says why they are grey.") },
    { id: "j1-C", group: "j1", label: "C", title: "The buttons work", desc: "Your thumb counts for the part that arrived. Not really asks what went wrong, as usual.", build: tkCard("C", null, "thumbs for half answers get mixed in with thumbs for whole ones, so the saved ratings say less.") },
  ],
});
