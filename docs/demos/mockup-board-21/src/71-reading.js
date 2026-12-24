/* ============================================================
   Shared small pieces, then tab 1: Up from the line under the answer while you read in the middle. Store id b21-t1.
   Today: chatTranscriptNavHelpers.ts takeBottomOfTurns() goes to the lowest thing of the newest answer, wherever you read.
   Measured on the Deck on 23 December: the page jumps from 2900 to 5949, 10 of 10. The answer here is made up.
   A was changed after the pick, by the maintainer's comment: the step that gets the highlight comes to the middle of the screen, so that
   two steps above and two below show there is more.
   ============================================================ */
const t21Line = (text, sug) => h("p", { class: "t21-line" + (sug ? " t21-sug" : "") }, sug ? h("span", {}, "suggested") : null, text);
const t21Lead = (...texts) => h("div", {}, ...texts.map((t) => h("p", { class: "t21-lead" }, t)));

const T21_STEPS = ["Take the lift down.", "Pick up the first cube.", "Put it on the red button.", "Walk through the door.", "Turn the laser to the left.", "Stand on the ledge and wait for the bridge.",
  "Run across before it folds.", "Drop the second cube.", "Shoot the wall behind you.", "Fall through the floor.", "Ride the lift to the top.", "The exit is on the right."];
function t21Reading(jumps, line, sug) {
  return () => {
    const steps = T21_STEPS.map((t, i) => h("div", { class: "t21-step" }, h("b", {}, String(i + 1)), t));
    const end = h("div", { class: "t21-step end" }, "From the notes: 3");
    const read = h("div", { class: "t21-read" }, ...steps, end);
    const det = h("div", { class: "det" }, "Show details"), says = h("p", { class: "t21-says" });
    const go = h("button", { type: "button", class: "t21-go" }, "Press Up");
    const all = [...steps, end, det];
    const ring = (el) => { for (const x of all) x.classList.toggle("t21-ring", x === el); };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pressed = false;
    const put = (top, slow) => read.scrollTo({ top, behavior: slow && !still ? "smooth" : "auto" });
    /* step 7 is the last one wholly on screen */
    const middle = () => steps[6].offsetTop + steps[6].offsetHeight + 6 - read.clientHeight;
    const start = () => { pressed = false; ring(det); put(middle()); go.textContent = "Press Up"; go.classList.remove("again"); says.replaceChildren("You are reading step 6 and 7. The highlight is on “Show details”."); };
    go.addEventListener("click", () => {
      if (pressed) { start(); return; }
      pressed = true; go.textContent = "Start again"; go.classList.add("again");
      if (jumps) { ring(end); put(read.scrollHeight, true); says.replaceChildren(h("b", {}, "You are at the end."), " Step 6 and 7 are gone. You scroll back to find them."); }
      else {
        const s = steps[6]; ring(s); put(s.offsetTop + s.offsetHeight / 2 - read.clientHeight / 2, true);
        says.replaceChildren(h("b", { class: "good" }, "You are still at step 7."), " It moves to the middle, so you see that more comes below. The next Up goes to step 6.");
      }
    });
    /* the height is known only once the card is on screen */
    new ResizeObserver(() => { if (!pressed && read.clientHeight) put(middle()); }).observe(read);
    start();
    return [t21Line(line, sug), h("div", { class: "t21-cut" }, read, h("div", { class: "t21-dock" }, det, h("div", { class: "box" }, "Ask about your game"))), go, says];
  };
}
TABS.push({
  id: "b21-t1", n: 1, name: "Reading", stars: 1, title: "Up throws you to the end of the answer", today: [], deciding: [], howto: "",
  controls: () => t21Lead("You read in the middle of a long answer. Press Up once from the bottom row, and see where you land."),
  options: [
    { id: "a1-today", group: "a1", groupTitle: "Where should Up go?", today: true, label: "Today", title: "To the end of the answer", desc: "", build: t21Reading(true, "You lose your place.") },
    { id: "a1-A", group: "a1", label: "A", title: "To the words just above", desc: "", build: t21Reading(false, "And they come to the middle of the screen. Changed as you asked.", true) },
  ],
});
