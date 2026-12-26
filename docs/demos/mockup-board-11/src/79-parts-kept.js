/* ============================================================
   Board 11, tab 8: a long answer whose later part fails. Store id b11-t8. One call, h1.
   A long answer is fetched in up to three parts (ollama_service.py, the soft-continue loop). When a later part fails the
   loop returns that part's error alone, so the finished parts are dropped and the error's words become the answer, in
   the ordinary answer bubble. Found by reading the code; not seen on the Deck.
   The errors are the plugin's own words (ollama_stream_failures.py: timed_out_reply, url_error_reply, http_error_reply)
   with the usual 180 seconds (DEFAULT_REQUEST_TIMEOUT_SECONDS); the model's name is an example.
   "Continuing…" is the plugin's own line while the next part is fetched (SOFT_CONTINUE_CUE).
   The question, the game and the answer are examples. New words: PK_FAIL[..].line.
   ============================================================ */
const PK_M = "qwen3:4b";
const PK_FAIL = {
  slow: { btn: "It took too long", line: "The rest did not arrive: the AI took too long. Press the round arrow to ask again.",
    err: `Ollama did not finish within 180 seconds for model '${PK_M}'. On Steam Deck this usually means inference is on CPU — configure Ollama to use the GPU, or pull a smaller model in Ollama → AI & models (e.g. qwen2.5:1.5b for Speed mode).` },
  gone: { btn: "The connection dropped", line: "The rest did not arrive: the connection to the AI was lost. Press the round arrow to ask again.",
    err: `Could not reach Ollama at the configured host for model '${PK_M}'. Verify PC IP, firewall, and that Ollama is listening.` },
  error: { btn: "The AI gave an error", line: "The rest did not arrive: the AI reported an error. Press the round arrow to ask again.",
    err: `Ollama returned HTTP 500 for model '${PK_M}'. Check the host Ollama log; the full error body is not copied into the chat UI.` },
};
const PK_PART = ["The Soul Master fight has two halves. Keep moving, and strike only just after he misses.",
  "<b>Orbs:</b> he appears, then sends a glowing orb that follows you. Jump or dash past it, then hit him once or twice.",
  "<b>Ground slam:</b> he appears above you and drops. Dash to the side, and jump over the waves that run along the floor.",
  "<b>Healing:</b> wait until he is at the far side of the room. One heal at a time is safe. Two is a gamble.",
  "When he falls, do not relax. The floor breaks, and the second half starts in the room below."];
function pkCard(k, why) {
  return () => {
    const said = h("p", { class: "bp-said", "aria-live": "polite" }), say = (t) => { said.textContent = t; };
    const turn = h("div", { class: "k2-turn" });
    const panel = b11Main({ turn, chat: "Soul Master help", game: "Hollow Knight" });
    panel.classList.add("pk");
    let fail = "slow";
    const paras = () => $$(".k2-answer p", panel);
    function draw(state) {
      const q = qBubble2("walk me through the Soul Master fight"), redo = $(".k2-redo", q), qt = $(".k2-qt", q);
      q.removeAttribute("data-stop");
      qt.setAttribute("data-stop", ""); qt.setAttribute("data-row", "q");
      if (state === "failed") {
        redo.setAttribute("data-stop", ""); redo.setAttribute("data-row", "q"); redo.setAttribute("aria-label", "the round arrow");
        redo.addEventListener("click", () => say("On the Deck this asks the same question again, from the beginning."));
      } else redo.remove();   // no round arrow while an answer is being written
      const f = PK_FAIL[fail];
      const parts = state === "reading" ? [aBubble2([...PK_PART, "Continuing…"])]
        : k === "today" ? [aBubble2([f.err]), ...rateRow()]
        : k === "A" ? [aBubble2(PK_PART), h("div", { class: "pk-line", role: "status" }, f.line), ...rateRow()]
        : [aBubble2(PK_PART), aBubble2([f.err]), ...rateRow()];
      turn.replaceChildren(q, ...parts);
    }
    const reading = () => {
      draw("reading"); panel.sc.scrollTop = 0; Deck.setRing(panel, paras()[0], { scroll: false });
      say("The first part is here, and you are reading it. The AI is still writing the rest.");
    };
    /* the failure arrives: the ring stays on the words being read, if they are still there */
    const failNow = () => {
      const at = paras().indexOf(Deck.current(panel)), top = panel.sc.scrollTop;
      draw("failed");
      panel.sc.scrollTop = k === "today" ? 0 : top;
      Deck.setRing(panel, paras()[k === "today" ? 0 : Math.max(0, at)], { scroll: false });
    };
    const after = () => {
      draw("failed");
      Deck.setRing(panel, paras()[k === "today" ? 0 : PK_PART.length - 1], { scroll: false });
      panel.sc.scrollTop = k === "today" ? 0 : panel.sc.scrollHeight;
      say(k === "today" ? "After the failure: only the error is left." : "After the failure, at the end of the answer. Press Up to read back through the part that stayed.");
    };
    panel.addEventListener("ringmove", (e) => {
      const el = e.detail.el, t = (el.getAttribute("aria-label") || el.textContent).trim();
      say("The ring is on: " + t.slice(0, 60) + (t.length > 60 ? "…" : ""));
    });
    const P = bpPlayer(panel, say);
    const toEnd = () => panel.sc.scrollTo({ top: panel.sc.scrollHeight, behavior: "smooth" });
    const steps = [["Down", "Down: you read on."], ["Down", "Down: and on. The AI is now writing the second part."],
      [failNow, k === "today" ? "The second part fails. Everything you were reading is gone, and the error stands in its place." : "The second part fails. Nothing you were reading moves."],
      ...(k === "today" ? [] : [["Down", "Down: you finish reading."], ["Down", "Down: the last of it."],
        [toEnd, k === "A" ? "Under the answer, one line says what happened and what to do." : "Under the answer, the error stands in a box of its own."]])];
    const ids = Object.keys(PK_FAIL);
    const kinds = ids.map((id) => bpBtn(PK_FAIL[id].btn, () => { P.stop(); fail = id; mark(); after(); }));
    const mark = () => kinds.forEach((b, i) => b.setAttribute("aria-pressed", String(ids[i] === fail)));
    mark(); after(); bpShown(panel, after);
    return [why ? bpSug(why) : null, panel,
      h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: the second part fails", () => P.play(reading, steps), "go"), bpBtn("Show the end", () => { P.stop(); after(); })), said,
      h("div", { class: "bp-ctl" }, h("span", {}, "What went wrong:"), ...kinds)];
  };
}
TABS.push({
  id: "b11-t8", n: 8, name: "The rest did not arrive", stars: 2,
  title: "A long answer breaks off halfway. What happens to the part you were reading?",
  today: ["A long answer comes in two or three parts. You read the first while the AI writes the next. If a later part fails, the plugin throws away everything that had arrived and shows only the error.",
    "Nobody has seen this on the Deck yet; it was found by reading the code."],
  deciding: ["Whether the part that arrived stays, and how the plugin tells you that the rest is missing."],
  howto: "Press “Show me” on each card: you read the first part, then the second one fails. The buttons under each panel change what went wrong. Tap a panel and use the pad at the bottom to walk it yourself.",
  options: [
    { id: "h1-today", group: "h1", today: true, label: "Today", title: "The answer vanishes, only the error is left", desc: "This looks broken, and the drawing is right: the words you were reading are gone.", build: pkCard("today") },
    { id: "h1-A", group: "h1", label: "A", title: "The answer stays, with one quiet line under it", desc: "The same small blue-grey words as “Stopped — partial answer kept.”, which you see after pressing Stop.", build: pkCard("A", "you keep what you were reading, and the line says in plain words what happened and which button helps.") },
    { id: "h1-B", group: "h1", label: "B", title: "The answer stays, with the error in its own box", desc: "The error keeps today's words and today's look. It takes more room, and it looks like a second answer.", build: pkCard("B") },
  ],
});
