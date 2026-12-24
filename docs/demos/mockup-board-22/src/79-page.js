/* ============================================================
   Board 22: what this page adds after the kit has drawn it. "Like" reads "Build this". The comment box opens on a press. Each tab ends with
   the small things decided, a "Next" button, and the last one with a button that takes the star wherever nothing is picked yet.
   ============================================================ */
function t22Page() {
  for (const b of $$(".pick--like")) b.lastChild.textContent = "Build this";
  for (const form of $$(".comment-form")) {
    form.hidden = true;
    const open = h("button", { type: "button", class: "t22-note", onclick: () => { form.hidden = false; open.remove(); form.querySelector("textarea").focus(); } }, "Write a note");
    const bar = form.parentElement.querySelector(".pickbar");
    if (bar) bar.append(open); else form.before(open);
  }
  TABS.forEach((t, i) => {
    const panel = $("#tab-" + t.id), end = $(".overall", panel), next = TABS[i + 1];
    end.before(h("section", { class: "t22-set" }, h("h3", {}, "What I decided for you"), h("ul", {}, ...t.settled.map((s) => h("li", { html: s })))));
    $("h3", end).textContent = "Something off?";
    if (next) panel.append(h("button", { type: "button", class: "t22-go t22-next", onclick: () => { showTab(next.id); scrollTo({ top: Math.max(0, $("#panels").offsetTop - 60) }); } }, `Next: ${next.name}`));
    else panel.append(t22End());
  });
}
function t22End() {
  const says = h("p", {}, "That was the last one. The ninth item, two small tidy-ups in how bonsAI is built, has nothing to look at.");
  const done = h("p", { role: "status" });
  const all = h("button", { type: "button", class: "t22-go t22-all", onclick: async () => {
    let n = 0;
    for (const t of TABS) for (const o of t.options) {
      const others = t.options.filter((x) => x.group === o.group).some((x) => (Store.picks[t.id + "-" + x.id] || {}).verdict === "like");
      if (o.sug && !others) { await Store.setPick(t.id + "-" + o.id, "like"); n++; }
    }
    done.textContent = n ? `Done. I took the star on ${n} ${n === 1 ? "question" : "questions"}. You can still change any of them.` : "You had picked them all already.";
  } }, "Take the star wherever I picked nothing");
  return h("section", { class: "t22-end" }, says, all, done);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(t22Page, 0)); else setTimeout(t22Page, 0);
