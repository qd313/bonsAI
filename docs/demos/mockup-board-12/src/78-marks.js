/* Board 12: which ideas have no answer yet. Like or Not this both count, because every card is its own idea.
   Hooks the kit's redraw, which runs on every pick. */
const bdKitRender = renderReviews;
renderReviews = function () {
  bdKitRender();
  for (const t of TABS) {
    const left = t.options.filter((o) => !Store.picks[t.id + "-" + o.id]).length;
    const btn = document.getElementById("tabbtn-" + t.id);
    let pill = btn.querySelector(".tab-wait");
    if (!pill) { pill = h("span", { class: "tab-wait" }); btn.append(pill); }
    btn.dataset.wait = left ? "yes" : "no";
    pill.textContent = left ? (left === 1 ? "1 idea to mark" : left + " ideas to mark") : "✓ All marked";
  }
  for (const tag of $$(".opt-tag")) if (!tag.querySelector(".bd-new")) tag.append(h("span", { class: "bd-new" }, "Your call"));
};
