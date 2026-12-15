/* ============================================================
   Board 10 only: which tabs and which calls still wait for a pick (the maintainer's ask, 2026-12-14).
   A "call" is one group of cards on a tab (the options that share a `group`). A call is answered when one of
   its cards has Like; "Not this" alone is not an answer. This file adds, and keeps up to date as picks change:
     - on every tab button: an amber "Needs your pick" / "2 picks needed", or a green "Picked";
     - above the tab strip: one line saying what is left, with a button that jumps to each waiting call;
     - on every call's heading inside a tab: "Needs your pick", or "Your pick: A".
   It hooks the kit's own redraw (renderReviews), which runs on every pick and every comment, and changes
   nothing else in the kit. Every name here starts with wt.
   ============================================================ */
let wtSettled = false;   // false until the saved picks have had time to arrive, so nothing flashes "needs your pick"
let wtTimer = null;

function wtCalls(t) {
  const calls = new Map();
  for (const o of t.options) {
    const g = o.group || "";
    if (!calls.has(g)) calls.set(g, []);
    calls.get(g).push(o);
  }
  return calls;
}
function wtLiked(t, opts) {
  return opts.filter((o) => (Store.picks[t.id + "-" + o.id] || {}).verdict === "like");
}
function wtHeading(t, g) {
  const panel = document.getElementById("tab-" + t.id);
  const card = panel && [...panel.querySelectorAll(".opt")].find((c) => (c.dataset.group || "") === g);
  const head = card && card.parentElement && card.parentElement.previousElementSibling;
  return head && head.classList.contains("group-title") ? head : null;
}
function wtGo(t, g) {
  showTab(t.id);
  t.onShow && t.onShow();
  const btn = document.getElementById("tabbtn-" + t.id);
  btn && btn.scrollIntoView({ inline: "center", block: "nearest" });
  setTimeout(() => {
    const target = wtHeading(t, g) || document.getElementById("tab-" + t.id);
    target && target.scrollIntoView({ block: "start", behavior: "smooth" });
  }, 80);
}
function wtReady() {
  if (wtSettled || Store.mode === "local" || Object.keys(Store.picks).length) return true;
  if (Store.mode === "cloud" && !wtTimer) wtTimer = setTimeout(() => { wtSettled = true; wtRender(); }, 1500);
  return false;
}
function wtRender() {
  const bar = document.querySelector(".tabbar");
  if (!bar) return;
  let line = document.getElementById("wait-line");
  if (!line) {
    line = h("div", { id: "wait-line", role: "status" });
    bar.parentElement.insertBefore(line, bar);
  }
  const ready = wtReady();
  line.hidden = !ready;
  const left = [];
  for (const t of TABS) {
    const calls = wtCalls(t);
    let waiting = 0, firstWaiting = null;
    for (const [g, opts] of calls) {
      const liked = wtLiked(t, opts);
      if (!liked.length) { waiting++; if (firstWaiting === null) firstWaiting = g; }
      const head = wtHeading(t, g);
      if (head) {
        let tag = head.querySelector(".call-state");
        if (!tag) { tag = h("span", { class: "call-state" }); head.append(tag); }
        tag.hidden = !ready;
        tag.dataset.wait = liked.length ? "no" : "yes";
        tag.textContent = liked.length ? "Your pick: " + liked.map((o) => o.label).join(", ") : "Needs your pick";
      }
    }
    const btn = document.getElementById("tabbtn-" + t.id);
    if (!btn) continue;
    let pill = btn.querySelector(".tab-wait");
    if (!pill) { pill = h("span", { class: "tab-wait" }); btn.append(pill); }
    pill.hidden = !ready;
    if (!ready) { delete btn.dataset.wait; continue; }
    btn.dataset.wait = waiting ? "yes" : "no";
    pill.textContent = !waiting ? (calls.size > 1 ? "✓ All picked" : "✓ Picked")
      : calls.size === 1 ? "Needs your pick"
      : waiting === 1 ? "1 pick needed" : waiting + " picks needed";
    if (waiting) left.push({ t, waiting, g: firstWaiting });
  }
  if (!ready) return;
  line.dataset.wait = left.length ? "yes" : "no";
  line.replaceChildren();
  if (!left.length) {
    line.append(h("span", { class: "wt-lead" }, "✓ Every call has a pick. Nothing is waiting for you."));
    return;
  }
  const total = left.reduce((n, x) => n + x.waiting, 0);
  line.append(h("span", { class: "wt-lead" }, total === 1 ? "1 pick still needed:" : total + " picks still needed:"));
  for (const x of left) {
    line.append(h("button", { type: "button", onclick: () => wtGo(x.t, x.g) },
      `Tab ${x.t.n}: ${x.t.name}` + (x.waiting > 1 ? ` (${x.waiting})` : "")));
  }
}

/* Hook the kit's redraw. boot() (90-boot.js, after this file) hands renderReviews to the store, so it gets this one. */
const wtKitRender = renderReviews;
renderReviews = function () {
  wtKitRender();
  try { wtRender(); } catch (err) { console.error(err); }
};
