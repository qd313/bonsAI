/* ============================================================
   Board 24, tabs 2 to 6: five small looks, today over the new one. Store ids b24-t2 to b24-t6, one pick each.
   Read in the code and on Deck pictures of 25 December 2026 (workshop:test-evidence/plan117-B4-TABS-JUMP-8.png, plan117-B4-TUNING-3.png,
   plan117-C4-NAMES-LOOK.png, -4.png and -6.png).
   ============================================================ */
const wSec = (t, sum, rows, high, large) => vPanel({ high, large }, h("div", { class: "v-pane cut" }, vSection({ t, sum, open: true, rows })));
const wPick = (names, on, cls = "", ring = -1) => h("div", { class: "w-pick " + cls }, ...names.map((n, i) => h("span", { class: (i === on ? "on" : "") + (i === ring ? " w-lit" : "") }, n)));
const wLab = (text) => h("p", { class: "v-lab" }, text);
const wBig = (...kids) => h("div", { class: "t24-big" }, h("div", { class: "v-big" }, ...kids));
const wOne = (n, name, title, lead, settled, cardTitle, build) => TABS.push({ id: "b24-t" + n, n, name, stars: 1, title, today: [], deciding: [], howto: "", controls: () => t22Lead(lead), settled,
  options: [{ id: `a${n}-A`, group: "a" + n, groupTitle: "Shall I build it like this?", label: "A", sug: true, title: cardTitle, desc: "", build }] });

/* 2. The white button (PermissionDenyAction.tsx has no colours of its own, so Steam's white shows) */
const wVoice = (isNew, lit) => wSec("Voice input", "more accurate", [
  h("p", { class: "w-need" }, "Enable Microphone in Settings, under Permissions, to use speech-to-text."),
  h("span", { class: (isNew ? "w-glass fit" : "w-white") + (lit ? " w-lit" : "") }, "Open Permissions"),
  h("div", {}, wLab("Speech model"), wPick(["Faster", "More accurate"], 1, "blue"))], 190);
wOne(2, "White button", "A button that always looks picked", "“Open Permissions” is bright white, even when the highlight is somewhere else.",
  ["It gets the same gray as “Reinstall voice engine”, a few lines below it.", "When highlighted it stays gray and gets the white frame, as bonsAI's other gray buttons do.",
    "The same button also shows when a screenshot, the microphone or saving a note needs a permission. It turns gray there too.", "On the Developer tab this button is already gray, and white only when highlighted. Nothing changes there."],
  "Gray like the others", () => [t22Line("You can see at a glance whether the highlight is on it.", true),
    ...t22Views([["Highlight elsewhere", () => [wTag(false), wVoice(false, false), wTag(true), wVoice(true, false)]], ["Highlight on it", () => [wTag(false), wVoice(false, true), wTag(true), wVoice(true, true)]]])]);

/* 3. Where the highlight lands after the box about thinking (developerRowsTuning.tsx hands it to the row's first button) */
const W_LEVELS = ["Auto", "Off", "Brief", "Balanced", "Deep"];
const wTuning = (ring) => wSec("Answer tuning", "changed", [h("p", { class: "w-name" }, "Length"), wPick(["Auto", "Terse", "Balanced", "Detailed"], 0, "dev four"),
  h("p", { class: "w-name" }, "Thinking"), wPick(W_LEVELS, 4, "dev", ring)], 180);
wOne(3, "Highlight", "The highlight lands on the wrong button", "On the Developer tab you pick Deep for Thinking. A box opens first. You press “Show thinking”, and the highlight comes back on Auto.",
  ["If you close the box with “Keep it off” or B, the highlight comes back on the level that is still set.", "Only the place of the highlight changes. Your choice was saved correctly all along."],
  "It lands on what you chose", () => [t22Line("Today one more press of A turns your choice back to Auto. With the fix it does not.", true), t22Cap("Right after “Show thinking”. The white frame is the highlight."),
    wTag(false), wTuning(0), wTag(true), wTuning(4)]);

/* 4. The chosen Speech model (VoiceInputSettingsSection.tsx has its own colours) */
const wSpeech = (blue) => vPanel({ high: 232 }, h("div", { class: "v-pane cut" },
  vSection({ t: "Screenshots", sum: "save memory", open: true, rows: [h("div", {}, wLab("Picture quality"), wPick(["Save memory", "Balanced", "Best detail"], 0))] }),
  vSection({ t: "Voice input", sum: "more accurate", open: true, rows: [h("div", {}, wLab("Speech model"), wPick(["Faster", "More accurate"], 1, blue ? "blue" : ""))] })));
wOne(4, "Blue choice", "One chosen button is blue", "On the Settings tab every chosen button is gray. Only the Speech model is blue-green.",
  ["It copies the gray of the other rows exactly, also for the button that is not chosen.", "<b>The Developer tab has blue-green chosen buttons too,</b> on all its rows. They stay as they are. If you want them gray as well, write it in a note."],
  "Gray like the rest", () => [t22Line("All of Settings then looks the same.", true), wTag(false), wSpeech(true), wTag(true), wSpeech(false),
    t22Cap("Larger, today and then new"), wBig(wPick(["Faster", "More accurate"], 1, "blue")), wBig(wPick(["Faster", "More accurate"], 1))]);

/* 5. The words on the AI models button (OllamaModelsButton.tsx, MODEL_POLICY_TIER_LABELS_PLAIN) */
const W_LIC = "Recommended. Uses only models with an open-source license.";
function wModels(isNew, large, words, help = W_LIC) {
  const btn = h("div", { class: "w-models" + (isNew ? " w-lit" : "") }, h("span", {}, "AI models"), h("em", {}, words || (isNew ? "Open source only" : "Open source only (recommended)")), h("i", {}, "›"));
  if (!isNew) btn.classList.add("w-lit");
  return vPanel({ high: isNew ? (large ? 196 : 190) : 144, large }, h("div", { class: "v-pane cut" }, vSection({ t: "AI and models", sum: "on this Deck", open: true, rows: [h("div", { class: "w-teal" }, "Update the AI"), btn] })),
    isNew ? h("div", { class: "v-strip2" }, h("b", {}, "AI models"), help) : null);
}
const wModelsBoth = (large) => [wTag(false), wModels(false, large), wTag(true), wModels(true, large)];
wOne(5, "Cut words", "Words that do not fit", "On the AI tab, “Open source only (recommended)” is cut off with three dots.",
  ["The word “Recommended” moves to the help line at the bottom. That line shows while the highlight is on the button.", "This button has no help line yet, so it gets one. The other help lines do not change.",
    "<b>One more is cut at Large text:</b> “Also try open-weight models”. It becomes “Also open-weight models”, which fits. “Any installed model” fits as it is.", "The help line says “Recommended” only for “Open source only”."],
  "Shorter, and nothing is lost", () => [t22Line("It fits at every text size, also at Large.", true), ...t22Views([["Normal text", () => wModelsBoth(false)], ["Large text", () => wModelsBoth(true)]], 1)]);

/* 6. The value that is not drawn (foldedTabs.ts leaves it out when it cannot have 56 points) */
const wLine = (name, value, two) => h("div", { class: "w-line" + (two ? " two" : "") }, h("b", {}, name), h("span", {}, h("u", {}, value)), h("i", {}, "▸"));
const wLines = (isNew, large) => vPanel({ high: isNew && large ? 146 : 132, large }, h("div", { class: "v-pane cut" }, wLine("AI and models", "on this Deck"), wLine("Game notes", "on"), wLine("Waiting and memory", "ready 5 min", isNew && large)));
const wLinesBoth = (large) => [wTag(false), wLines(false, large), wTag(true), wLines(true, large)];
wOne(6, "Missing value", "A value disappears with Large text", "With Large text, the line “Waiting and memory” no longer says “ready 5 min”.",
  ["The second line comes only when the value has no room. At the other text sizes nothing changes.", "I looked for a simpler way. Writing only “5 min” would fit, but then nobody knows what the 5 minutes are.",
    "The name “Game notes” in these drawings follows what you pick on tab 1."],
  "It goes on a second line", () => [t22Line("Nothing is left out. The one line gets a little taller.", true), ...t22Views([["Normal text", () => wLinesBoth(false)], ["Large text", () => wLinesBoth(true)]], 1)]);
