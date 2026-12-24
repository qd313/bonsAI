/* ============================================================
   Tab 2: the hint beside "Test connection" (Ollama tab, the AI on a PC). Store id b20-t2.
   Sizes and colours from OllamaWhereAiRunsSection.tsx and scopeBase.ts (.bonsai-prose: 12 points, 1.4 lines), checked against
   the Deck's pictures plan114-B7-KEYBOARD-OTHER-address.png and plan114-B7-TEST-WORDS.png. The two addresses are examples.
   The number beside a drawing is measured on the page, from the address box down to the end of the hint and the buttons.
   ============================================================ */
const T10_HINT = "Just the PC's address, for example 192.168.1.20. bonsAI adds Ollama's usual port (11434) when you leave it out.";
const T10_SHORT = "For example 192.168.1.20. No port needed.";
const t10Hint = (t) => h("div", { class: "t10-hint" }, t);
const t10Btns = () => [h("div", { class: "t10-b test" }, "Test connection"), h("div", { class: "t10-b lan" }, "Find LAN")];
const T10_WAYS = {
  today: () => h("div", { class: "t10-side" }, t10Hint(T10_HINT), ...t10Btns()),
  A: () => [t10Hint(T10_HINT), h("div", { class: "t10-row" }, ...t10Btns())],
  B: () => [h("div", { class: "t10-row half" }, ...t10Btns()), t10Hint(T10_HINT)],
  C: () => [t10Hint(T10_SHORT), h("div", { class: "t10-row half" }, ...t10Btns())],
};
function t10Cut(way, s, name) {
  const room = h("div", { class: "t10-in" }, T10_WAYS[way]()), num = h("b", {}, "");
  new ResizeObserver(() => { if (room.offsetHeight) num.textContent = String(Math.round(room.getBoundingClientRect().height)); }).observe(room);
  return h("figure", { class: "t10-fig" }, h("figcaption", {}, name), h("div", { class: "t10-cut", style: `--s:${s}` },
    h("div", { class: "t10-lab" }, "PC address"), h("div", { class: "t10-field" }, "192.168.1.20"),
    h("div", { class: "t10-room" }, room, h("div", { class: "t10-tall" }, num)),
    h("div", { class: "t10-ip" }, "This Deck's IP: ", h("span", {}, "192.168.1.35")),
    h("div", { class: "t10-models" }, "AI models", h("span", {}, "Open source only (recommended)"), "›")));
}
const t10Hints = (way, line, sug) => () => [t10Line(line, sug), h("div", { class: "t10-pair" }, t10Cut(way, 1, "Normal text"), t10Cut(way, 1.15, "Large text"))];
TABS.push({
  id: "b20-t2", n: 2, name: "The address hint", stars: 1, title: "A short hint takes a lot of room", today: [], deciding: [], howto: "",
  controls: () => h("div", {},
    h("p", { class: "t10-lead" }, "This is the Ollama tab, with the AI on a PC. The grey hint is squeezed in beside two buttons, so it gets very tall."),
    h("p", { class: "t10-lead" }, "The orange number is the height. The whole panel is 454 high.")),
  options: [
    { id: "a2-today", group: "a2", groupTitle: "Where should the hint go?", today: true, label: "Today", title: "Beside the buttons", desc: "", build: t10Hints("today", "The hint has less than half the width.") },
    { id: "a2-A", group: "a2", label: "A", title: "Above the buttons", desc: "", build: t10Hints("A", "The buttons stay as they are.") },
    { id: "a2-B", group: "a2", label: "B", title: "Under two wide buttons", desc: "", build: t10Hints("B", "“Test connection” fits on one line.") },
    { id: "a2-C", group: "a2", label: "C", title: "A shorter hint, above two wide buttons", desc: "", build: t10Hints("C", "Half the room, but no port number.", true) },
  ],
});
