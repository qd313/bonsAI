/* ============================================================
   Board 13, shared: a folded tab (Settings, Developer) that slides as Steam slides it, and the card helpers.
   Steam keeps 80 points clear at the pane's foot (foldedTabs.ts), whatever the bottom bar covers.
   ============================================================ */
const PG_DEV_TABS = [...B11_TABS.slice(0, 5), ["Developer", "bug2"], B11_TABS[5]];
function pgBar(cur, dev) {
  if (!dev) return b11Bar(cur);
  return h("div", { class: "k2-tabbar" }, h("span", { class: "k2-sh" }, "LB"), ...PG_DEV_TABS.map((t, k) => h("span", { class: "k2-tb" + (k === cur ? " on" : "") },
    t[1] === "i" ? h("span", { class: "k2-i" }, "i") : h("span", { class: "k2-ti", html: ICONS2[t[1]] }), k === cur ? h("b", {}, t[0].toUpperCase()) : "")), h("span", { class: "k2-sh" }, "RB"));
}
const pgSec = (title, sum, height, ...kids) => h("div", { class: "pg-sec" }, h("div", { class: "pg-line" }, h("b", {}, title), h("span", {}, sum || ""), h("i", {}, kids.length ? "▾" : "▸")),
  kids.length ? h("div", { class: "pg-body", style: `min-height:${height}px` }, ...kids) : null);
const pgSwitch = (label, on, stop) => h("div", { class: "pg-sw" + (on ? " on" : ""), "data-stop": stop ? "" : null }, h("span", {}, label), h("u"));
function pgPage({ cur, dev, height, secs, all }) {
  const pane = h("div", { class: "pg-pane" }, h("div", { class: "pg-in" }, ...secs));
  const strip = h("div", { class: "pg-strip" }), dock = h("div", { class: "pg-dock" }, h("button", { type: "button", class: "pg-all", tabindex: "-1" }, all || "⊞ Open all"), strip);
  const root = deckFrame({ header: false, height, body: h("div", { style: "display:contents" }, pgBar(cur, dev), pane, dock) });
  root.classList.add("pg");
  const zoom = () => pane.getBoundingClientRect().height / pane.offsetHeight || 1;
  const box = (el) => { const r = el.getBoundingClientRect(), p = $(".qam", root).getBoundingClientRect(), z = zoom(); return { top: (r.top - p.top) / z, bottom: (r.bottom - p.top) / z }; };
  root.pg = { pane, dock, strip, box,
    help(label, text) { strip.replaceChildren(h("b", {}, label), text); },
    /* the row the ring lands on is slid into view; more: extra room to keep at the foot (0: Steam's own 80) */
    place(el, foot = 80) {
      const b = box(el), low = $(".qam", root).clientHeight - foot, top = 34;
      if (b.bottom > low) pane.scrollTop += b.bottom - low; else if (b.top < top) pane.scrollTop -= top - b.top;
    } };
  return root;
}
const pgChoice = (label, names, fn) => {
  const bs = names.map((n, i) => bpBtn(n, () => { bs.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); fn(i); }));
  bs.forEach((b, i) => b.setAttribute("aria-pressed", String(i === 0)));
  return h("div", { class: "bp-ctl" }, h("span", {}, label), ...bs);
};
const pgSaid = () => { const el = h("p", { class: "bp-said", "aria-live": "polite" }); return [el, (t) => { el.textContent = t; }]; };
