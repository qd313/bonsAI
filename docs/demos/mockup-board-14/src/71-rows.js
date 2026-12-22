/* ============================================================
   Board 14: the folded rows that the tabs of Settings use, live. Every name starts with sf.
   A section is { t: name, rows: [...], open } ; a heading is { h: words }.
   A row is { s: label, on } a switch, { c: label, o: [names], v: index } a choice, { b: [names] } buttons, { p: words } text; help fills the strip.
   ============================================================ */
function sfSum(sec) {
  if (sec.sum) return typeof sec.sum === "function" ? sec.sum(sec.rows) : sec.sum;
  const own = (l) => l.toLowerCase() === sec.t.toLowerCase(), out = [];
  for (const r of sec.rows) if (r.c) out.push(own(r.c) ? r.o[r.v] : r.c + ": " + r.o[r.v]);
  const sw = sec.rows.filter((r) => r.s);
  if (sw.length >= 2) out.push(sw.filter((r) => r.on).length + " of " + sw.length + " on");
  else for (const r of sw) out.push(own(r.s) ? (r.on ? "on" : "off") : r.s + (r.on ? " on" : " off"));
  return out.join(" · ");
}
function sfRow(r, redo) {
  const help = r.help || null;
  if (r.p) return h("p", { class: "pg-txt" }, r.p);
  if (r.s) {
    const b = h("button", { class: "pg-sw" + (r.on ? " on" : ""), "data-stop": "", "data-help": help, "data-lab": r.s }, h("span", {}, r.s), h("u"));
    b.addEventListener("click", () => { r.on = !r.on; b.classList.toggle("on", r.on); redo(); });
    return b;
  }
  const id = "r" + Math.random().toString(36).slice(2, 7), names = r.o || r.b;
  const bs = names.map((n, i) => h("button", { class: r.o && i === r.v ? "on" : "", "data-stop": "", "data-row": id, "data-help": help, "data-lab": r.c || n }, n));
  if (r.o) bs.forEach((b, i) => b.addEventListener("click", () => { r.v = i; bs.forEach((x, k) => x.classList.toggle("on", k === i)); redo(); }));
  return h("div", {}, r.c ? h("div", { class: "pg-lab" }, r.c) : null, h("div", { class: "pg-btns" }, ...bs));
}
function sfSec(sec) {
  const sum = h("span", {}, sfSum(sec)), mark = h("i", {}, sec.open ? "▾" : "▸");
  const body = h("div", { class: "pg-body", hidden: !sec.open }, ...sec.rows.map((r) => sfRow(r, () => { sum.textContent = sfSum(sec); })));
  body.style.display = sec.open ? "" : "none";
  const line = h("button", { class: "pg-line", "data-stop": "", "data-start": sec.start ? "" : null }, h("b", {}, sec.t, sec.isNew ? h("span", { class: "sf-new" }, sec.isNew) : null), sum, mark);
  line.addEventListener("click", () => { const open = body.hidden; body.hidden = !open; body.style.display = open ? "" : "none"; mark.textContent = open ? "▾" : "▸"; });
  return h("div", { class: "pg-sec" }, line, body);
}
/* A whole tab of folded rows. tabs, cur: the tab bar. more: rows that stay behind one "More settings" button. */
function sfPage({ tabs, cur, secs, more, plain }) {
  const root = bdPage(cur, tabs), strip = h("div", { class: "sf-strip", hidden: true });
  root.sc.after(strip);
  root.addEventListener("ringmove", (e) => { const d = e.detail.el.dataset; strip.hidden = !d.help; if (d.help) strip.replaceChildren(h("b", {}, d.lab), d.help); });
  const draw = (x) => (x.h ? h("p", { class: "sf-head" }, x.h) : sfSec(x));
  const list = h("div", { class: "sf" }, ...(plain ? plain.map((r) => sfRow(r, () => {})) : secs.map(draw)));
  if (plain) list.style.paddingLeft = list.style.paddingRight = "16px";
  if (more) {
    const rest = h("div", { hidden: true }, ...more.map(draw));
    const b = h("button", { class: "sf-more", "data-stop": "" }, "More settings ▸");
    b.addEventListener("click", () => { rest.hidden = !rest.hidden; b.textContent = rest.hidden ? "More settings ▸" : "Fewer settings ▾"; });
    list.append(b, rest);
  }
  return root.put(list);
}
const SF_P = (label, on, help) => ({ s: label, on, help });
/* The plugin's own rows and words, 22 December (settingsTabFolds.ts, ollamaTabFolds.ts, PermissionsTab.tsx, DeveloperTab). */
const sfNow = {
  ollama: () => [
    { t: "AI & models", rows: [SF_P("Run AI on this Deck", true, "Off: use a PC on your home network. On: AI runs on this device."), SF_P("Start the AI with the Deck", true, "Starts the local AI when the Deck starts."), { b: ["AI models", "Update AI & models"] }] },
    { t: "Knowledge base (offline)", rows: [SF_P("Use local knowledge base", true, "Ground Strategy and troubleshooting Asks with downloaded offline cards (keyword or Keyword + meaning search)."), { b: ["Update", "Remove"] }] },
    { t: "Reply style", rows: [{ c: "Reply style", o: ["Terse", "Caveman", "Balanced", "Detailed"], v: 2, help: "Caveman is blunt and brief, Balanced is the default, Detailed explains more." }, { c: "Thinking", o: ["Off", "Brief", "Balanced", "Deep"], v: 0, help: "Answer straight away. Fastest." }] },
    { t: "Connection tuning", rows: [SF_P("Custom timeouts", false, "Warning = slow-reply nudge. Timeout = abort if still busy."), { c: "Keep models loaded", o: ["1m", "5m", "15m", "30m"], v: 1, help: "How long the AI stays in memory after an answer. Longer means the next answer starts sooner." }] },
  ],
  settings: () => [
    { t: "Screenshot quality", rows: [{ c: "Screenshot quality", o: ["Save memory", "Balanced", "Best detail"], v: 0, help: "For vision questions — lower quality uses less memory." }, SF_P("Offer to ask about new screenshots", false, "A notice after each Steam screenshot. Needs 'Read game & screenshot context'.")] },
    { t: "Text size", rows: [{ c: "Text size", o: ["Tiny", "Small", "Normal", "Large"], v: 2 }] },
    { t: "Remember what I typed", rows: [SF_P("Remember what I typed", false, "On puts back what you typed in the question box when you reopen the plugin.")] },
    { t: "Story spoilers (Strategy mode)", rows: [SF_P("Hide spoilers until I tap", true, "Strategy mode masks spoiler sections until you choose to reveal them."), { c: "How much to hide", o: ["Hide more", "Default", "Hide less"], v: 1 }] },
    { t: "Suggestion chips", rows: [SF_P("Show one chip instead of two", false, "The suggestion row above the question box shows one chip with the whole column.")] },
    { t: "Voice input", rows: [{ c: "STT model", o: ["tiny.en · faster", "base.en · better"], v: 1, help: "Local speech-to-text for the Ask bar mic button." }, { b: ["Reinstall voice engine"] }] },
    { t: "AI voice & personality", rows: [SF_P("AI voice & personality", false, "Preset, random, or custom character tone in replies.")] },
    { t: "Data", rows: [SF_P("Show Developer tab", false, "Adds a Developer tab with logs, exports, and advanced tuning. Default off."), { b: ["Clear cache...", "Clear all data..."] }] },
  ],
  perms: () => [
    { p: "Everything here starts off until you turn it on. AI questions to a PC on your home network are not blocked by these switches." },
    SF_P("Read game & screenshot context", true, "Attaches screenshots and game logs to your questions for the AI."), SF_P("Save files to Desktop", false, "Saves notes and logs to Desktop/bonsAI_logs."),
    SF_P("Voice input (microphone)", false, "Speak your question. Audio stays on this Deck, never saved."), SF_P("Internet downloads", true, "Lets bonsAI download Ollama, models and the knowledge library. Off: nothing downloads."),
  ],
  about: () => [{ p: "Backend Ollama Node for Steam (A.I.) - An AI assistant embedded in the Steam Deck Quick Access Menu." }, { p: "This plugin is in beta." }, { c: "Answer language", o: ["Same as Steam", "English"], v: 0 }, { b: ["GitHub", "Built on Ollama!"] }, { b: ["Bugs & Feature Requests"] }],
};
/* The same rows with plain names, sorted into fewer sections. */
const sfNew = {
  ai: () => ({ t: "AI and models", sum: (r) => (r[0].on ? "on this Deck" : "on a PC"), rows: [SF_P("Run the AI on this Deck", true, "Off: use a PC on your home network. On: the AI runs on this device."), SF_P("Start the AI with the Deck", true, "Answers come a little sooner after the Deck starts."), { b: ["AI models", "Update the AI"] }] }),
  notes: () => ({ t: "Game notes", sum: (r) => (r[0].on ? "on" : "off"), rows: [SF_P("Use the game notes", true, "Answers about 38 games lean on notes saved on this Deck. No internet needed."), { b: ["Update", "Remove"] }] }),
  wait: () => ({ t: "Waiting and memory", sum: (r) => "ready for " + r[1].o[r[1].v], rows: [SF_P("Set my own wait limits", false, "When to warn you about a slow answer, and when to give up."), { c: "Keep the AI ready", o: ["1 min", "5 min", "15 min", "30 min"], v: 1, help: "How long the AI stays in memory after an answer. Longer means the next answer starts sooner." }] }),
  chat: () => ({ t: "Chat", sum: (r) => r[0].o[r[0].v] + " text", rows: [{ c: "Text size", o: ["Tiny", "Small", "Normal", "Large"], v: 2 }, SF_P("Remember what I typed", false, "Puts back what you typed when you reopen bonsAI."), SF_P("Show one chip instead of two", false, "One suggestion above the question box, with more of its words showing.")] }),
  spoil: () => ({ t: "Spoilers", sum: (r) => (r[0].on ? "hidden until you tap" : "shown"), rows: [SF_P("Hide spoilers until I tap", true, "Step-by-step answers cover the story until you open it."), { c: "How much to hide", o: ["Hide more", "Default", "Hide less"], v: 1 }] }),
  shots: () => ({ t: "Screenshots", sum: (r) => r[0].o[r[0].v].toLowerCase(), rows: [{ c: "Picture quality", o: ["Save memory", "Balanced", "Best detail"], v: 0, help: "Lower quality uses less memory." }, SF_P("Offer to ask about new screenshots", false, "A notice after each Steam screenshot.")] }),
  voice: () => ({ t: "Voice input", sum: (r) => r[0].o[r[0].v].toLowerCase(), rows: [{ c: "Speech model", o: ["Faster", "More accurate"], v: 1, help: "What the microphone button uses to turn your words into text, on this Deck." }, { b: ["Reinstall voice input"] }] }),
  chars: () => ({ t: "Characters", sum: (r) => (r[0].on ? "on" : "off"), rows: [SF_P("Answer as a character", false, "Answers take on the voice of a game character you pick. Caveman lives here now."), { b: ["Pick a character"] }] }),
  perms: (open) => ({ t: "Permissions", open, rows: [SF_P("Screenshots and game logs", true, "Lets bonsAI attach them to your questions for the AI."), SF_P("Save files to Desktop", false, "Saves notes and logs in the bonsAI_logs folder."), SF_P("Microphone", false, "Speak your question. Audio stays on this Deck, never saved."), SF_P("Internet downloads", true, "Lets bonsAI download the AI, its models and the game notes. Off: nothing downloads.")] }),
  reset: () => ({ t: "Reset and developer", sum: " ", rows: [SF_P("Show Developer tab", false, "Logs, exports and advanced tuning."), { b: ["Clear cache...", "Clear all data..."] }] }),
  about: () => ({ t: "About", sum: "Version 0.6.0", rows: [{ p: "bonsAI is in beta. Check what the AI tells you before you rely on it." }, { c: "Answer language", o: ["Same as Steam", "English"], v: 0 }, { b: ["GitHub", "Built on Ollama!"] }, { b: ["Bugs and feature requests"] }] }),
};
const SF_FOUR = [["Search", "search"], ["bonsAI", "logo"], ["AI", "llama"], ["Settings", "cog"]];
