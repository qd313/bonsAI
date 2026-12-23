/* ============================================================
   Board 17: what tabs 1 and 2 share. Every name starts with t7. Store ids b17-t1, b17-t2, b17-t3.
   ============================================================ */
const t7Sug = (why) => h("p", { class: "bd-sug" }, h("span", {}, "suggested"), why);
const t7Even = () => h("p", { class: "t7-even", "aria-hidden": "true" });   // the room of a "suggested" line, on a wide page only
const t7Btn = (label, fn, cls) => h("button", { type: "button", class: cls || null, onclick: fn }, label);
const t7Facts = (facts) => h("dl", { class: "bd-facts" }, ...facts.flatMap(([a, b]) => [h("dt", {}, a), h("dd", {}, b)]));
/* A row of buttons of which one is on. */
function t7Choice(label, names, fn) {
  const bs = names.map((n, i) => t7Btn(n, () => { bs.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); fn(i); }));
  bs.forEach((b, i) => b.setAttribute("aria-pressed", String(i === 0)));
  return h("div", { class: "dn-ctl", role: "group", "aria-label": label }, ...bs);
}
/* The question bubble; arrow: "drawn" (not a stop) or "stop" */
const t7Q = (text, arrow) => h("div", { class: "dn-q" + (arrow ? " t7-has" : ""), "data-stop": "", "data-is": "q" }, text,
  arrow ? h("button", { type: "button", class: "t7-redo", "aria-label": "Ask again", "data-stop": arrow === "stop" ? "" : null, "data-is": "redo", tabindex: "-1", html: ICONS2.redo }) : null);
const t7A = (paras, copy = true) => h("div", { class: "dn-a" + (copy ? "" : " t7-short") }, ...paras.map((t) => h("p", { html: t, "data-stop": "", "data-is": "ans" })), copy ? h("span", { class: "dn-copy", html: ICONS2.copy }) : null);
const t7More = () => h("button", { class: "dn-more", "data-stop": "", "data-is": "more" }, "Show details ↓");
/* One suggestion button. Words longer than the button slide, as on the Deck. */
function t7Chip(p, isNew) {
  const run = h("span", {}, p.text), w = h("span", { class: "t7-w" }, run);
  const el = h("button", { type: "button", class: "k2-chip" + (isNew ? " new" : ""), "data-stop": "", "data-row": "chips2", "data-is": "chip", "aria-label": p.text, tabindex: "-1" }, p.tip ? h("i") : null, w);
  bpShown(el, () => { const over = run.offsetWidth - w.clientWidth; if (over > 1) { w.classList.add("long"); w.style.setProperty("--go", -over + "px"); } });
  return el;
}
function t7Panel({ game, chat, turn, chips, typed = "", mode = "Speed" }) {
  const sc = h("div", { class: "scroll k2-scroll" }, turn);
  const dock = dock2({ game, mode, chips: [], typed, placeholder: "Ask a quick question about your game." });
  for (const b of [dock.mic, dock.ask]) b.removeAttribute("data-stop");
  dock.field.dataset.is = "box";
  const row = $(".k2-chips", dock);
  row.append(...chips.map((c) => t7Chip(c)));
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" }, bdBar(), nameRow2(chat, 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dock) });
  root.classList.add("dn", "t7");
  root.sc = sc; root.dock = dock; root.chips = row; root.modeEl = $(".k2-mode", dock);
  return root;
}
