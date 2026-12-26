/* ============================================================
   Tab 3: three small things in the AI models box. Store id b25-t3.
   Words: PullModelsModal.tsx, PullModelsPcRow.tsx, PullModelsTryOrder.tsx, communityCopy.ts. Sizes: pullModelsStylesheet.ts (row 24 and 5 above and below, name 10,
   Large is 1.15 times). Column widths and what is cut: Deck pictures workshop:test-evidence/plan114-B7F-NB-SILENT-qmark.png and -large-noanswer.png (a TV),
   plan117-N-AI-MODELS-BOX*.png (the Deck's own screen) and plan114-B46-COMMUNITY-COPY-list.png (how a Deck row shows a community copy: tag, dimmed, place number kept).
   The box is about twice as wide as a drawing here, so each drawing is a part of it. The pop-up is at its real size: Steam gives its line 274 points.
   ============================================================ */
const S3_FOSS = "FOSS";
function s3Row(r, kind) {
  const tag = r.tag === "" ? h("span", { class: "s3-slot" }) : h("span", { class: "s3-slot" }, h("i", { class: r.tag === S3_FOSS ? "" : "amber" }, r.tag));
  const model = h("div", { class: "s3-model" }, h("b", { class: "s3-name" }, r.name), tag);
  const size = h("div", { class: "s3-size" }, r.size);
  const place = h("div", { class: "s3-try" }, h("b", {}, r.place), h("i", {}, "▲"), h("i", {}, "▼"));
  return h("div", { class: `s3-row ${kind}` + (r.dim ? " dim" : "") + (r.here ? " here" : "") }, h("div", { class: "s3-pull" }, r.pull), model, ...(kind === "pc" ? [place] : [size, h("div", { class: "s3-good" }, r.good)]));
}
const s3Head = (kind, ...names) => h("div", { class: `s3-row s3-head ${kind}` }, ...names.map((n) => h("div", {}, n)));
const s3Box = (cls, large, ...kids) => { const p = vPanel({ large }, ...kids); p.firstChild.classList.add("s3", ...cls.split(" ").filter(Boolean)); return p; };
const s3Check = () => h("span", { class: "s3-check" });

/* a: the pop-up. Press any "?" and it comes again, with that model's name. */
const S3_SILENT = [["gemma4:e2b-it-qat", S3_FOSS, "4.3 GB", "Chat · Pictures"], ["qwen3.5:4b", S3_FOSS, "3.4 GB", "Chat · Pictures"], ["qwen2.5vl:3b", "Research only", "3.2 GB", "Chat · Pictures", true]];
function s3Popup(words) {
  const title = h("b", {}, S3_SILENT[0][0]), pop = h("div", { class: "s3-pop" }, title, h("span", {}, words));
  const marks = [];
  const press = (i) => { marks.forEach((m, k) => m.classList.toggle("v-ring", k === i)); title.textContent = S3_SILENT[i][0]; pop.classList.remove("in"); void pop.offsetWidth; pop.classList.add("in"); };
  const rows = S3_SILENT.map(([name, tag, size, good, dim], i) => { const q = h("button", { type: "button", class: "s3-q" + (i ? "" : " v-ring"), "aria-label": "Not known", onclick: () => press(i) }, "?"); marks.push(q); return s3Row({ pull: q, name, tag, size, good, dim }, "tv"); });
  return [t22Cap("The left part of the box. Press a “?”."), s3Box("fade", false, h("div", { class: "s3-title" }, h("b", {}, "AI models"), h("span", {}, "Installed: ", h("em", {}, "no answer"), h("br"), "Queue 0 · < 0.1 GB")),
    h("div", { class: "s3-again" }, h("span", {}, "Try again"), "The AI on this Deck did not answer. It may be off."), s3Head("tv", "Pull", "Model", "Size", "Good for"), ...rows), t22Cap("The pop-up, in the corner of the screen"), s3Box("bare", false, pop)];
}

/* b: the PC's list, with "Open source only" on */
const S3_NOTE = "bonsAI does not check a community copy, and its licence may differ from the original model's. “Open source only” passes it over. “Also try open-weight models” and “Any installed model” use it.";
function s3Pc(isNew) {
  return [s3Box("", false, h("div", { class: "s3-switch" }, h("span", {}, "Open source only"), h("u")), s3Head("pc", "Pull", "Model", "Try"), h("p", { class: "s3-group" }, "On the PC"),
    s3Row({ pull: "PC", name: "mistral:7b", tag: S3_FOSS, place: 3, here: true }, "pc"), s3Row({ pull: "PC", name: "qwen3:4b", tag: S3_FOSS, place: 1, here: true }, "pc"),
    s3Row({ pull: "PC", name: "someone/qwen3:1.7b", tag: isNew ? "Community copy" : "", place: 2, here: true, dim: isNew }, "pc"), isNew ? h("p", { class: "s3-note" }, S3_NOTE) : null),
  t22Cap("Three columns are left out here, so that you can read it.")];
}

/* c: long names with Large text. way: today, A or B. place: a TV or the Deck's own screen, whose box is wider. */
const S3_TOP = [["★", "gemma4:e2b-it-qat", S3_FOSS, "4.3 GB", "Chat · Pictures"], ["", "qwen3.5:4b", S3_FOSS, "3.4 GB", "Chat · Pictures"], ["", "qwen2.5vl:3b", "Research only", "3.2 GB", "Chat · Pictures", true], ["", "gemma4:latest", S3_FOSS, "9.6 GB", "Chat · Pictures"], ["", "qwen3.5:0.8b", S3_FOSS, "1.3 GB", "Chat · Pictures"]];
const S3_END = [["", "deepseek-r1:7b", S3_FOSS, "4.7 GB", "Strategy"], ["", "qwen2.5-coder:7b", S3_FOSS, "4.7 GB", "Coding"], ["", "llava-phi3", S3_FOSS, "2.9 GB", "Pictures"], "Other installed (not in curated catalog)", ["—", "nomic-embed-text:latest", "", "?", "Other"]];
const s3Long = (way) => (place) => {
  const rows = (place === "tv" ? S3_TOP : S3_END).map((r) => (typeof r === "string" ? h("p", { class: "s3-group" }, r) : s3Row({ pull: r[0] ? h("span", { class: r[0] === "★" ? "s3-star" : "s3-none" }, r[0]) : s3Check(), name: r[1], tag: r[2], size: r[3], good: r[4], dim: r[5], here: !!r[0] }, place)));
  return s3Box(`fade list ${way}`, true, s3Head(place, "Pull", "Model", "Size", "Good for"), ...rows, place === "tv" ? s3Row({ pull: s3Check(), name: "qwen3.5:2b", tag: S3_FOSS, size: "2.7 GB", good: "Chat · Pictures" }, place) : null);
};
const s3LongBoth = (way) => t22Views([["On a TV", () => s3Long(way)("tv")], ["On the Deck", () => s3Long(way)("own")]]);

TABS.push({
  id: "b25-t3", n: 3, name: "Models", stars: 1, title: "Three small things in the AI models box", today: [], deciding: [], howto: "",
  controls: () => t22Lead("Words that are cut off, and a model that looks usable but is not."),
  settled: ["The row in the box still says “The AI on this Deck did not answer. It may be off.” Only the pop-up gets shorter.", "A community copy on the PC keeps its place number, as one on the Deck does.", "Two lines for a long name come only when one line is too short. No row gets taller."],
  options: [
    { id: "a3-today", group: "a3", groupTitle: "You press a “?”. What does the pop-up say?", today: true, label: "Today", title: "It is cut off", desc: "", build: () => [t22Line("The part you need is behind the dots."), ...s3Popup("The AI on this Deck did not answer, so bonsAI cannot tell if this model is installed.")] },
    { id: "a3-A", group: "a3", label: "A", sug: true, title: "Short enough to fit", desc: "", build: () => [t22Line("The same meaning in half the words.", true), ...s3Popup("The AI did not answer. Not known if installed.")] },
    { id: "b3-today", group: "b3", groupTitle: "A copy that somebody else uploaded, on your PC", today: true, label: "Today", title: "It looks usable", desc: "", build: () => [t22Line("bonsAI never uses the last one while “Open source only” is on. Nothing says so."), ...s3Pc(false)] },
    { id: "b3-A", group: "b3", label: "A", sug: true, title: "The same mark as on the Deck", desc: "", build: () => [t22Line("Its name is gray, it has the yellow tag, and the reason stands under the list.", true), ...s3Pc(true)] },
    { id: "c3-today", group: "c3", groupTitle: "A long model name with Large text", today: true, label: "Today", title: "The end is cut off", desc: "", build: () => [t22Line("On a TV the box is narrower, so more names are cut there."), ...s3LongBoth("today")] },
    { id: "c3-A", group: "c3", label: "A", sug: true, title: "Two lines", desc: "", build: () => [t22Line("Every name is whole. The rows stay as tall as they are, and five still fit.", true), ...s3LongBoth("two")] },
    { id: "c3-B", group: "c3", label: "B", title: "Smaller letters", desc: "", build: () => [t22Line("Five rows fit too. But the names get smaller than with Normal text."), ...s3LongBoth("tiny")] },
  ],
});
