/* ============================================================
   Board 22: the pieces every tab shares. Page pieces start with t22, pieces of the plugin with v.
   A tab here has two fields of its own beside the kit's: `settled`, the small things decided for the maintainer, and
   options with sug: true, which the last tab's button can take in one go (79-page.js).
   ============================================================ */
const t22Lead = (...texts) => h("div", {}, ...texts.map((t) => h("p", { class: "t22-lead" + (t.soft ? " soft" : ""), html: t.soft || t })));
const t22Line = (text, sug) => h("p", { class: "t22-line" + (sug ? " t22-sug" : "") }, sug ? h("span", {}, "suggested") : null, text);
const t22Cap = (text) => h("p", { class: "t22-cap" }, text);
const t22Go = (label, fn) => h("button", { type: "button", class: "t22-go", onclick: fn }, label);
/* Buttons that change what the drawing shows. views: [[label, () => nodes]] */
function t22Views(views, first = 0) {
  const stage = h("div", { class: "t22-stage" });
  const btns = views.map(([label], i) => h("button", { type: "button", onclick: () => show(i) }, label));
  function show(i) { btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); stage.replaceChildren(...[].concat(views[i][1]()).filter(Boolean)); }
  show(first);
  return [h("div", { class: "t22-seg" + (views.length === 4 ? " four" : ""), role: "group", "aria-label": "What the drawing shows" }, ...btns), stage];
}
/* A drawing that redraws itself: draw(put) gets a function that replaces what is in the panel. */
function t22Live(make) {
  const hold = h("div", { class: "t22-stage" });
  make((...nodes) => hold.replaceChildren(...nodes.flat().filter(Boolean)));
  return hold;
}

/* ---------- pieces of the plugin, 300 points wide ---------- */
const vSize = new ResizeObserver((list) => { for (const e of list) if (e.contentRect.width) e.target.style.setProperty("--pz", Math.max(0.9, Math.min(1.4, e.contentRect.width / 302)).toFixed(3)); });
function vPanel({ high, large } = {}, ...kids) {
  const fit = h("div", { class: "v-fit" }, h("div", { class: "qam v", style: (high ? `height:${high}px;` : "") + (large ? "--s:1.15" : "") }, ...kids.flat().filter(Boolean)));
  vSize.observe(fit);
  return fit;
}
const vIcon = (svg, cls = "") => h("i", { class: cls, html: svg });
const vQ = (text) => h("div", { class: "v-q" }, vIcon(ICONS2.redo), h("span", {}, text));
const vA = (...parts) => h("div", { class: "v-a" }, ...parts.flat().filter(Boolean).map((p) => (typeof p === "string" ? h("p", { html: p }) : p)), vIcon(ICONS2.copy, "v-copy"));
const vHint = (text) => h("p", { class: "v-hint" }, text);
const vRate = () => h("div", { class: "v-rate" }, h("p", {}, "Was this helpful?"), h("div", {}, h("span", { html: ICONS.up + "Helpful" }), h("span", { html: ICONS.down + "Not really" })));
const vDet = () => h("div", { class: "v-det" }, "Show details ↓");
const vBtn = (label, fn, ring) => h("button", { type: "button", class: "v-btn" + (ring ? " v-ring" : ""), onclick: fn }, label);
const vCard = (title, text, btns, foot, cls = "") => h("div", { class: "v-card " + cls }, h("h5", {}, title), text ? h("p", {}, text) : null, btns, foot ? h("small", {}, foot) : null);
const vBtns = (...b) => h("div", { class: "v-btns" }, ...b);
const vWait = (html) => h("p", { class: "v-wait" }, h("i", { class: "v-turning" }), h("span", { html }));
const vChat = (...kids) => h("div", { class: "v-chat" }, ...kids.flat().filter(Boolean));
/* Steps that can be ticked. on: how many are ticked at first */
const vSteps = (title, steps, on = 0) => h("div", { class: "v-steps" }, h("h5", {}, title), h("ul", {}, ...steps.map((s, i) => h("li", { class: i < on ? "y" : "" }, s))));
const vChips = (...labels) => h("div", { class: "v-chips" }, ...labels.map((l) => (l instanceof Node ? l : h("span", { class: "v-chip" }, l))));
const V_TWO = ["Where do I go next?", "Best charms early on"];
/* The bottom of the chat: the row above the question box (row: null takes it away), and the box. */
function vDock({ row = vChips(...V_TWO), hint = "Ask anything. bonsAI picks the mode.", typed = "", game = "Hollow Knight", mode = "Auto", onMode, onGame, dot, listening, busy, ring } = {}) {
  const pill = h(onMode ? "button" : "span", { class: "v-mode", type: onMode ? "button" : null, "data-m": mode, onclick: onMode }, mode, dot ? h("u") : null);
  const tag = h(onGame ? "button" : "span", { class: "v-game", type: onGame ? "button" : null, onclick: onGame }, vIcon(ICONS2.game), game);
  return h("div", { class: "v-dock" }, row, h("div", { class: "v-box" + (ring ? " ring" : "") }, h("div", { class: "v-field" + (typed ? " typed" : "") }, typed || hint),
    h("div", { class: "v-strip" + (busy ? " busy" : "") }, vIcon(ICONS2.clip, "v-ic"), tag, pill, busy ? h("i", { class: "v-ic stop" }) : vIcon(listening ? ICONS.light : ICONS2.mic, "v-ic" + (listening ? " live" : "")), h("span", { class: "v-ask" }, "Ask", vIcon(ICONS2.send)))));
}
const V_SIX = [["Search", "search"], ["bonsAI", "logo"], ["Ollama", "llama"], ["Settings", "cog"], ["Permissions", "padlock"], ["About", "i"]];
const V_FOUR = [["Search", "search"], ["bonsAI", "logo"], ["AI", "llama"], ["Settings", "cog"]];
/* The kit's tab bar names its first tab "bonsAI"; here that is the second one. */
function vTabs(cur, tabs = V_SIX) {
  return h("div", { class: "k2-tabbar" }, h("span", { class: "k2-sh" }, "LB"), ...tabs.map(([name, icon], k) => h("span", { class: "k2-tb" + (k === cur ? " on" : "") },
    icon === "i" ? h("span", { class: "k2-i" }, "i") : h("span", { class: "k2-ti", html: ICONS2[icon] }), k === cur ? h("b", { class: name === "bonsAI" ? "sc" : "" }, name === "bonsAI" ? name : name.toUpperCase()) : "")), h("span", { class: "k2-sh" }, "RB"));
}

const vTop = (tabs = V_SIX) => [vTabs(1, tabs), nameRow2("Hollow Knight help", 1, 8, { stop: false })];

/* ---------- folded lines of Settings, live. A row is { s: label, on } a switch, { c: label, o: [names], v: index } a choice, { b: [names] }
   buttons, { p: words } text, or a node. help fills the strip at the foot, as on the Deck. ---------- */
function vSection(sec, strip) {
  const sum = h("span", {}), mark = h("i", {}, sec.open ? "▾" : "▸");
  const tell = () => { sum.textContent = typeof sec.sum === "function" ? sec.sum(sec.rows) : sec.sum || ""; };
  const lit = (el, r, label) => { if (!strip) return; for (const x of strip.parentElement.querySelectorAll(".lit")) x.classList.remove("lit"); if (el) el.classList.add("lit"); strip.hidden = !r.help; if (r.help) strip.replaceChildren(h("b", {}, label), r.help); };
  const row = (r) => {
    if (r instanceof Node) return r;
    if (r.p) return h("p", { class: "v-txt" + (r.beta ? " beta" : "") }, r.p);
    if (r.s) {
      const b = h("button", { type: "button", class: "v-sw" + (r.on ? " on" : "") + (r.lit ? " lit" : ""), disabled: r.grey }, h("span", {}, r.s), h("u"));
      b.addEventListener("click", () => { r.on = !r.on; b.classList.toggle("on", r.on); lit(b, r, r.s); tell(); r.then && r.then(r.on); });
      return b;
    }
    const names = r.o || r.b, bs = names.map((n, i) => h("button", { type: "button", class: r.o && i === r.v ? "on" : "" }, n));
    bs.forEach((b, i) => b.addEventListener("click", () => { if (r.o) { r.v = i; bs.forEach((x, k) => x.classList.toggle("on", k === i)); } lit(null, r, r.c || names[i]); tell(); r.then && r.then(i); }));
    return h("div", {}, r.c ? h("p", { class: "v-lab" }, r.c) : null, h("div", { class: "v-pick" + (names.length > 4 ? " five" : "") }, ...bs));
  };
  const body = h("div", { class: "v-body", hidden: !sec.open }, ...sec.rows.map(row));
  const line = h("button", { type: "button", class: "v-fold" }, h("b", {}, sec.t), sum, mark);
  line.addEventListener("click", () => { body.hidden = !body.hidden; mark.textContent = body.hidden ? "▸" : "▾"; });
  tell();
  return h("div", { class: "v-sec" }, line, body);
}
/* A whole tab of folded lines, 454 points high as on the Deck's own screen. */
function vTabPage({ tabs, cur, secs, high = 454, large }) {
  const strip = h("div", { class: "v-strip2", hidden: true }), pane = h("div", { class: "v-pane" });
  const page = vPanel({ high, large }, vTabs(cur, tabs), pane, strip);
  pane.append(...secs.map((s) => vSection(s, strip)));
  const open = secs.findIndex((s) => s.show);
  if (open >= 0) setTimeout(() => { pane.scrollTop = pane.children[open].offsetTop - 26; }, 60);
  const lit = secs.flatMap((s) => (s.open ? s.rows : [])).find((r) => r.lit);
  if (lit) { strip.hidden = false; strip.replaceChildren(h("b", {}, lit.s), lit.help); }
  return page;
}

/* The boss all examples use. Facts are the plugin's own note about Soul Master. */
const V_BOSS = "How do I beat Soul Master?";
const V_STEPS = ["Learn his moves in round one, where you have time to heal.", "One orb coming at you? Stand right beside him.", "Hit him from below while he makes orbs.", "When he looks dead, get ready. Round two is faster."];
