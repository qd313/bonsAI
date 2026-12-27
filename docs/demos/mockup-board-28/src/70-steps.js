/* ============================================================
   Board 28: a drawing with its steps over it. Every name of this board starts with x28.
   steps: [id, button, words over the drawing, (go) => what is drawn]. go("id") jumps to a step, so a button in the drawing does what it would do.
   ============================================================ */
const x28Says = (html = "") => h("p", { class: "t22-says", role: "status", html });
const x28Seg = (...btns) => h("div", { class: "t22-seg x28-steps", role: "group", "aria-label": "Step by step" }, ...btns);
function x28Flow(first, steps) {
  const says = x28Says(), hold = h("div", { class: "x28-hold" });
  const btns = steps.map(([id, label]) => h("button", { type: "button", onclick: () => go(id) }, label));
  let timer = null;
  function go(id, after) { // after: [ms, the next step], for a step that goes on by itself
    clearTimeout(timer);
    const i = steps.findIndex((s) => s[0] === id);
    btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    says.innerHTML = steps[i][2];
    hold.replaceChildren(...[].concat(steps[i][3](go)).filter(Boolean));
    if (after) timer = setTimeout(() => go(after[1]), after[0]);
  }
  go(first);
  return h("div", { class: "t22-stage x28" }, x28Seg(...btns), says, hold);
}
