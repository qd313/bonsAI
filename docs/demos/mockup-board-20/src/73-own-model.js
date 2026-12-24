/* ============================================================
   Tab 3: a model bonsAI does not know. Store id b20-t3.
   Today: ModelRoutingAdvancedPanel.tsx saves the switch, but the level stays as it was, and reconcileModelPolicySettings
   (bonsaiSettingsNormalizers.ts, model_policy.py) then puts the switch back to off. The model's line is the "Other installed"
   row of PullModelsModal.tsx: an open star, its name and size, no reason. New words: everything on A and B.
   ============================================================ */
const T10_OWN = {
  today: { label: "Allow non-FOSS and unclassified Ollama tags (Tier 3)", desc: "Required for Tier 3 / Any installed model. Turn off to fall back from Tier 3 to open-weight.", on: "", off: "" },
  A: { label: "Use models bonsAI does not know", desc: "bonsAI cannot check what such a model is, how well it answers or what its licence allows. This also turns off “Open source only”.",
    on: "Allowed. bonsAI does not know it.", off: "Not used. Allow it under Advanced." },
  B: { off: "Not used. bonsAI does not know it." },
};
function t10Own(way, line, sug) {
  return () => {
    const w = T10_OWN[way], sw = h("button", { type: "button", class: "t10-sw", role: "switch", "aria-label": w.label || "" }, h("i"));
    const why = h("em", {}), row = h("li", {}, h("i", { class: "open" }, "☆"), h("span", {}, "my-model:latest", why), h("small", {}, "4.1 GB"));
    const set = (on) => {
      sw.setAttribute("aria-checked", String(on)); why.textContent = on ? w.on : w.off; why.hidden = !why.textContent;
      row.classList.toggle("dim", !on && way !== "today");
    };
    sw.addEventListener("click", () => set(sw.getAttribute("aria-checked") !== "true"));
    set(way !== "B");
    const part = (name, ...kids) => h("figure", { class: "t10-part" }, h("figcaption", {}, name), ...kids);
    return [t10Line(line, sug),
      part("The Advanced page", w.label ? h("div", { class: "t10-box whole" }, h("div", { class: "t10-swrow" }, h("b", {}, w.label), sw), h("p", {}, w.desc)) : h("div", { class: "t10-gone" }, "The switch is gone.")),
      part("Your model in the list", h("div", { class: "t10-box whole" }, h("ul", { class: "t10-mods" }, row)))];
  };
}
TABS.push({
  id: "b20-t3", n: 3, name: "Your own model", stars: 1, title: "Your own model is never used", today: [], deciding: [], howto: "",
  controls: () => h("ol", { class: "t10-story" },
    h("li", {}, h("span", { class: "t10-pic" }, h("i", {}, "+")), "You put a model of your own on the Deck."),
    h("li", {}, h("span", { class: "t10-pic" }, h("b", {}, "?")), "bonsAI does not know it, so it never uses it."),
    h("li", {}, h("span", { class: "t10-pic" }, h("span", { class: "t10-sw", "aria-checked": "true" }, h("i"))), "The switch to allow it does nothing.")),
  options: [
    { id: "a3-today", group: "a3", groupTitle: "How do you allow it?", today: true, label: "Today", title: "A switch that does nothing", desc: "", build: t10Own("today", "It is off again the next time you look.") },
    { id: "a3-A", group: "a3", label: "A", title: "The switch works", desc: "", build: t10Own("A", "You put it there, so you decide.", true) },
    { id: "a3-B", group: "a3", label: "B", title: "You cannot", desc: "", build: t10Own("B", "bonsAI only uses models it knows.") },
  ],
});
