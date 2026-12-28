/* ============================================================
   Tab 9: where you are after "Sum up this chat". Store id b25-t9. Words from the code: src/features/chats/sum-up/chatSumUpModel.ts and ChatSumUpEnd.tsx, the menu
   from src/features/chats/title/ChatsMenu.tsx and chatsMenuModel.ts. On the Deck (workshop:test-evidence/plan114-B7E-SU-LINE.json and its pictures) the menu closes
   at the press, the ring goes back to the chat's name, only the microphone turns into Stop and Ask goes gray, and after a long answer the line stands far below.
   The answer is the plugin's own note on Soul Master.
   ============================================================ */
const S9_LINE = "Summing up the chat so far", S9_NOTE = "The chat is summed up. Press to read what it kept.";
const S9_TEXT = ["Hit him <b>from below while he makes orbs</b>. That is his open moment.", "He teleports between every attack. When he throws one orb, stand right beside him and it will miss you.",
  "When he slams the floor, waves run both ways. The first slam is sometimes fake, so do not jump at once.", "Later he glides across with four orbs around him. After he vanishes they come back, so do not relax once they pass.",
  "When he gasps, he is staggered. There is a moment to hit him without ending it.", "He looks dead once. Then he comes back through the roof, faster than before, with less time for you to heal. So learn to dodge in round one."];
const S9_SQUEEZE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/></svg>';
/* kind: today, A or B */
function s9Scene(kind) {
  const says = h("p", { class: "t22-says s9-says" }), stage = h("div", { class: "t22-stage" }), play = t22Go("Show me", () => run());
  const end = h("div", { class: "s9-end" }), chat = vChat(vQ("Tell me everything about Soul Master"), vA(...S9_TEXT), vRate(), vDet(), end);
  chat.classList.add("roll");
  const name = nameRow2("Tell me everything a…", 1, 3, { stop: false }), pill = name.querySelector(".k2-cname"), place = h("div", { class: "s9-dock" });
  const sum = h("span", {}, "Sum up this chat");
  const menu = h("div", { class: "s9-menu" }, h("p", {}, "Your chats"), ...[["Tell me everything about Soul Ma…", "now", 1], ["Best charms early on?", "2 h"], ["How do I save battery?", "Dec 22"]].map(([t, w, on]) => h("div", { class: "s9-chat" + (on ? " on" : "") }, t, h("em", {}, w))),
    h("div", { class: "s9-acts" }, ...[["plus", "New chat"], ["pencil", "Rename chat"], ["sum", sum], ["save", "Save to Desktop"], ["trash", "Delete chat"]].map(([ic, t]) => h("div", { class: "s9-act" + (ic === "trash" ? " red" : "") }, vIcon(ICONS2[ic]), t))));
  const act = sum.parentElement;
  const busy = (on) => place.replaceChildren(vDock({ busy: on, hint: "Ask anything." }));
  const panel = vPanel({ high: 352 }, vTabs(1, V_FOUR), name, chat, place, menu);
  const line = (sec) => end.replaceChildren(vWait(sec ? `${S9_LINE} · ${sec} s` : S9_LINE)), note = () => end.replaceChildren(h("p", { class: "s9-note" }, vIcon(S9_SQUEEZE), S9_NOTE));
  const open = (on) => { menu.hidden = !on; pill.classList.toggle("s9-ring", !on); act.classList.toggle("s9-ring", on); };
  const down = (how) => chat.scrollTo({ top: chat.scrollHeight, behavior: how });
  let turn = 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  /* What you see while it works, as a still picture. */
  function rest() {
    turn++; busy(true); line(3); chat.scrollTop = 0; sum.textContent = kind === "B" ? "Summing up · 3 s" : "Sum up this chat"; act.classList.toggle("off", kind === "B"); open(kind === "B");
    says.textContent = "This is what you see while it works.";
    if (kind === "A") new IntersectionObserver((seen, me) => { if (seen.some((s) => s.isIntersecting)) { if (turn === 1) down("instant"); me.disconnect(); } }).observe(panel);
  }
  function run() {
    const mine = ++turn, at = (ms, fn) => setTimeout(() => { if (mine === turn) fn(); }, ms);
    end.replaceChildren(); busy(false); chat.scrollTop = 0; sum.textContent = "Sum up this chat"; act.classList.remove("off", "hit"); open(true);
    says.textContent = "You open your chats and press “Sum up this chat”.";
    at(1500, () => act.classList.add("hit"));
    at(1900, () => {
      act.classList.remove("hit"); busy(true); line(0);
      if (kind === "B") { sum.textContent = "Summing up"; act.classList.add("off"); says.textContent = "The menu stays open, and the button says it."; } else open(false);
      if (kind === "today") says.textContent = "It works now. Nothing up here says so. Only the microphone turned into Stop.";
      if (kind === "A") { at(350, () => down(still)); says.textContent = "The chat moves down to the line, once."; }
    });
    for (let s = 1; s <= 6; s++) at(1900 + s * 750, () => { line(s); if (kind === "B") sum.textContent = `Summing up · ${s} s`; });
    at(7200, () => {
      busy(false); note();
      if (kind === "B") sum.textContent = "Summed up";
      says.textContent = kind === "today" ? "Done. The line that says so is far below. Slide the chat up to find it." : kind === "A" ? "Done. The line changes in the same place." : "Done. B closes the menu, and you are where you were reading.";
      play.textContent = "Show me again";
    });
    if (kind === "B") at(10200, () => { open(false); says.textContent = "The menu is closed. The answer has not moved."; });
  }
  rest();
  stage.replaceChildren(play, says, panel);
  return stage;
}
TABS.push({
  id: "b25-t9", n: 9, name: "Sum up", stars: 1, title: "Where are you after the press?", today: [], deciding: [], howto: "",
  controls: () => t22Lead("You press “Sum up this chat” after a long answer. You once picked a line at the end of the chat that says it is working. After a long answer you do not see that line."),
  settled: ["If the line is in sight already, nothing moves.", "The highlight stays on the chat’s name. Only the text moves.", "The button inside “Show details” already says “Summing up · 3 s”. That stays.", "If you press Stop, the line goes away, as it does today."],
  options: [
    { id: "a9-today", group: "a9", groupTitle: "What happens after the press?", today: true, label: "Today", title: "It seems that nothing happens", desc: "", build: () => [t22Line("The line stands far below what you see."), s9Scene("today")] },
    { id: "a9-A", group: "a9", label: "A", sug: true, title: "The chat moves down to the line", desc: "", build: () => [t22Line("Once, and it stays there. You go back up to read on.", true), s9Scene("A")] },
    { id: "a9-B", group: "a9", label: "B", title: "The button says it", desc: "", build: () => [t22Line("The chat stays where it is. The menu stays open until you close it."), s9Scene("B")] },
  ],
});
