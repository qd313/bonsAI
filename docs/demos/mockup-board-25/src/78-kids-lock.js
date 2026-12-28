/* ============================================================
   Tab 8: should the Kids lock cover two model switches? Store id b25-t8. Read in the code: src/features/models/ModelRoutingAdvancedPanel.tsx,
   pull-box/PullModelsFiltersStrip.tsx, OllamaModelsHubModal.tsx (the switch for unknown models turns "Open source only" off, and back on),
   src/features/permissions/useKidsLock.ts (the lock turns five permissions off, downloads among them), settings/sections/PermissionsSection.tsx (the amber banner).
   Deck pictures: workshop:test-evidence/plan117-N-AI-MODELS-BOX.png and plan114-B7F-NB-UNKNOWN-advanced-on.png. The box is 660 points wide on the Deck. Here a
   piece of it is drawn, 300 points wide, so its words break into more lines.
   ============================================================ */
const S8_ROWS = [["gemma4:e2b-it-qat", "FOSS", "4.3 GB"], ["qwen3.5:4b", "FOSS", "3.4 GB"], ["qwen2.5vl:3b", "Research only", "3.2 GB"]];
/* the two pages share one state, as in the plugin */
function s8Box(locked, page, state) {
  const hold = h("div", { class: "t22-stage" }), says = h("p", { class: "t22-says" }, locked ? "Tap the gray switch." : "Tap the switch.");
  let gone = null;
  const stopped = () => {
    const note = h("div", { class: "s8-pop" }, h("b", {}, "AI models"), "Parental controls keep this switch as it is.");
    hold.querySelector(".s8-pop")?.remove(); hold.querySelector(".s8-box").append(note);
    clearTimeout(gone); gone = setTimeout(() => note.remove(), 3200);
  };
  const pill = (label, on, press, grey) => h("button", { type: "button", class: "s8-pill" + (on ? " on" : "") + (grey ? " grey" : ""), onclick: press }, label, h("u"));
  const row = (label, help, on, press, grey) => h("button", { type: "button", class: "s8-row" + (grey ? " grey" : ""), onclick: press }, h("span", {}, label, h("small", {}, help)), h("u", { class: on ? "on" : "" }));
  const other = (label) => h("button", { type: "button", onclick: () => hold.closest(".opt").querySelectorAll(".t22-seg button")[page === "list" ? 1 : 0].click() }, label);
  let fits = true, big = false;
  const draw = () => hold.replaceChildren(vPanel({}, h("div", { class: "s8-box" }, ...(page === "list" ? [
    h("div", { class: "s8-head" }, h("h5", {}, "AI models"), h("span", {}, "Installed ", h("b", {}, "(2) · 4.3 GB")), other("Advanced ›")),
    h("div", { class: "s8-pills" }, pill("Fits this Deck", fits, () => { fits = !fits; draw(); }), pill("Open source only", state.open, () => {
      if (locked) return stopped();
      state.open = !state.open; if (state.open) state.any = false; draw();
      says.textContent = state.open ? "bonsAI passes the gray model over again." : "bonsAI now also tries models with their maker’s own license.";
    }, locked)),
    h("div", { class: "s8-list" }, ...S8_ROWS.map(([name, tag, size]) => h("div", { class: tag !== "FOSS" && state.open ? "dim" : "" }, h("b", {}, name), h("i", { class: tag === "FOSS" ? "" : "own" }, tag), h("span", {}, size)))),
  ] : [
    h("div", { class: "s8-head" }, h("h5", {}, "AI models"), other("‹ Browse & pull")),
    locked ? h("p", { class: "s8-lock" }, "Parental controls active: “Open source only” and “Use models bonsAI does not know” stay as they are. They come back when Steam unlocks.") : null,
    row("Use models bonsAI does not know", "bonsAI cannot check what such a model is, how well it answers or what its licence allows. This also turns off “Open source only”.", state.any, () => {
      if (locked) return stopped();
      state.any = !state.any; state.open = !state.any; draw();
      says.textContent = state.any ? "bonsAI now also tries models it knows nothing about." : "“Open source only” is on again.";
    }, locked),
    row("Allow high-VRAM models in routing", "When on, newly pulled large models are added to the top of your try-order lists.", big, () => { big = !big; draw(); }),
  ]))));
  draw();
  return [hold, says];
}
const s8Views = (locked) => { const state = { open: true, any: false }; return t22Views([["Open source only", () => s8Box(locked, "list", state)], ["Unknown models", () => s8Box(locked, "more", state)]]); };
TABS.push({
  id: "b25-t8", n: 8, name: "Kids lock", stars: 1, title: "Should the Kids lock cover two model switches?", today: [], deciding: [], howto: "",
  controls: () => t22Lead("Steam’s parental controls turn all of bonsAI’s permissions off. Two switches in the AI models box still work. They decide which AI models bonsAI tries."),
  settled: ["A model chosen before the lock keeps working.", "The switches stay as you left them. They do not jump to off, because “Open source only” off would allow more, not less.",
    "“Fits this Deck” and “Allow high-VRAM models in routing” stay usable.", "bonsAI does not filter what the AI says, with the lock or without it. That stays."],
  options: [
    { id: "a8-today", group: "a8", groupTitle: "Steam’s parental controls are on", today: true, label: "Today", title: "Both can be switched", desc: "",
      build: () => [t22Line("Whoever plays under the lock can still change them. Try it."), ...s8Views(false), t22Cap("Downloads are off under the lock already. So this is only about models that are there.")] },
    { id: "a8-A", group: "a8", label: "A", sug: true, title: "Both are gray, and a line says why", desc: "",
      build: () => [t22Line("They look like the switches under Permissions do while the lock is on.", true), ...s8Views(true), t22Cap("In the list a press shows the reason for a moment. A line there would take room from the models.")] },
  ],
});
