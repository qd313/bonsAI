/* ============================================================
   Board 13, tab 4: "The picture was too big". Store id b13-t4.
   ollama_chat_stream.py, lines 453 to 460: shown when a question with a picture gets nothing back. What helps, by the code:
   Balanced (1080 dots on the long side) and Best detail (full size) can go down to Save memory (800). On Save memory every
   picture is already cut to 800, so a smaller screenshot changes nothing. The graphics chip ran out of memory, so freeing
   memory should help (not tried on the Deck), and a question without the picture skips the step that failed.
   New words: M4_A, M4_B.
   ============================================================ */
const M4_TODAY = "The picture was too big for the AI to read. Try the Low screenshot quality in Settings, or a smaller screenshot.";
const M4_A = ["The picture was too big for the AI to read. Close your game to free memory and ask again, or ask without the picture.", "The picture was too big for the AI to read. In Settings, set Screenshot quality to Save memory. Then ask again."];
const M4_B = "The picture was too big for the AI to read. Close your game, or set Screenshot quality to Save memory in Settings. Then ask again.";
function m4Card(k, why, cost) {
  return () => {
    const [said, say] = pgSaid(), turn = h("div", { class: "k2-turn" }), panel = b11Main({ turn, chat: "Hollow Knight help", game: "Hollow Knight" });
    panel.classList.add("m4");
    let q = 0;
    const T = { today: ["It names a choice called Low. Settings has no choice with that name.", "It names a choice called Low. You have to guess that Save memory is meant."],
      A: ["Save memory is already on, so the message does not mention it. It says what is left to try.", "A higher quality is set, so the message names the one that uses less."],
      B: ["Save memory is already on, so half of the advice is no use here.", "Both halves of the advice can help here."] }[k];
    function draw() {
      const b = qBubble2("what is this place and where do I go"); b.removeAttribute("data-stop"); $(".k2-qt", b).setAttribute("data-stop", "");
      turn.replaceChildren(b, aBubble2([k === "today" ? M4_TODAY : k === "B" ? M4_B : M4_A[q]]));
      Deck.setRing(panel, $(".k2-answer p", panel), { scroll: false }); say(T[q]);
    }
    draw();
    const [c0, c1] = [0, 1]; let t = null;
    const ch = pgChoice("Screenshot quality:", ["Save memory (the default)", "Balanced or Best detail"], (i) => { clearTimeout(t); q = i; draw(); }), bs = $$("button", ch);
    return [why ? bpSug(why) : null, panel, h("div", { class: "bp-ctl" }, bpBtn("▶ Show me: both cases", () => { bs[c0].click(); t = setTimeout(() => bs[c1].click(), 3500); }, "go")), ch, said, bpCost(cost)];
  };
}
TABS.push({
  id: "b13-t4", n: 4, name: "“Picture too big”", stars: 1,
  title: "The message about a picture that is too big gives advice that does not fit",
  today: ["You ask about a screenshot and the AI gives up on the picture. The message says to try “the Low screenshot quality”. That choice is now called Save memory.", "Save memory is also what you start with. So for most people the advice is already done. A smaller screenshot does not help either, because every picture is shrunk to the same size first."],
  deciding: ["What the message says."],
  howto: "The buttons under each panel switch between the two settings. Press “Show me” to see one after the other.",
  options: [
    { id: "d1-today", group: "d1", today: true, label: "Today", title: "It names “Low”", desc: "The words are the same whatever you have set.", build: m4Card("today", null, "you look for a choice that is not there.") },
    { id: "d1-A", group: "d1", label: "A", title: "The advice fits your setting", desc: "Save memory is named only when a higher quality is set.", build: m4Card("A", "every line of advice is something you have not done yet.", "two messages to keep right. That closing the game helps is worked out, not tried on the Deck.") },
    { id: "d1-B", group: "d1", label: "B", title: "One message for both", desc: "It names both things you can do.", build: m4Card("B", null, "with Save memory already on, half of it is no use.") },
  ],
});
