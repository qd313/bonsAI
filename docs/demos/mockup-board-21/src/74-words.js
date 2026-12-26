/* ============================================================
   Tab 4: the connection line while the AI is being started. Store id b21-t4. OllamaConnectionLine.tsx, its colours and its words.
   The photo is from the Deck, 23 December (plan114-B3-CANCEL1118-PULL-EARLY-waiting.png). New words: "Starting the AI", "This takes a few seconds."
   ============================================================ */
const t21Conn = (dot, title, detail, line, sug) => () => [t21Line(line, sug), h("div", { class: "t21-cut t21-pad" }, h("p", {}, "While the AI is being started:"),
  h("div", { class: "t21-conn" }, h("i", { style: "background:" + dot }), h("span", {}, h("b", {}, title), h("small", {}, detail))))];
TABS.push({
  id: "b21-t4", n: 4, name: "Green light", stars: 1, title: "It says connected, but it is not", today: [], deciding: [], howto: "",
  controls: () => h("figure", { class: "t21-photo" }, h("figcaption", {}, "A photo from your Deck. The AI is still starting, and the line below is green."),
    h("img", { src: T21_PHOTO, alt: "The Ollama tab. A download card says Starting Ollama. Under it a line with a green dot says Connected to this Deck's AI." })),
  options: [
    { id: "a4-today", group: "a4", groupTitle: "What should the line say?", today: true, label: "Today", title: "Green, “Connected”", desc: "", build: t21Conn("#4ade80", "Connected to this Deck's AI", "2 models", "It shows the last test, not what is true now.") },
    { id: "a4-A", group: "a4", label: "A", title: "Amber, “Starting”", desc: "", build: t21Conn("#fbbf24", "Starting the AI", "This takes a few seconds.", "It turns green when the AI answers.", true) },
  ],
});

/* ============================================================
   Tab 5: "Tier 2" in the box that asks before a model with other terms (usePullModelTier2Confirm.tsx, usePullModelSubmitSelected.tsx).
   Store id b21-t5. The same plain names then take the place of "Tier 1, 2, 3" everywhere a player can read them.
   ============================================================ */
const t21Box = (title, body, btns, line, sug) => () => [t21Line(line, sug), h("div", { class: "t21-cut t21-box" }, h("h5", {}, title), ...body.map((b) => h("p", { html: b })),
  h("div", { class: "t21-btns" }, h("span", { class: btns[1] || null }, btns[0]), h("span", { class: "t21-ring" }, "Cancel")))];
TABS.push({
  id: "b21-t5", n: 5, name: "“Tier 2”", stars: 1, title: "What is “Tier 2”?", today: [], deciding: [], howto: "",
  controls: () => t21Lead("You pick a model whose maker has its own terms of use. bonsAI asks first."),
  options: [
    { id: "a5-today", group: "a5", groupTitle: "What should the box say?", today: true, label: "Today", title: "Tier 1 and Tier 2", desc: "",
      build: t21Box("Enable Tier 2 for this model?", ["<u>gemma3:4b</u> is open-weight, so <b>Tier 1 (open-source only)</b> will not use it for Ask. Enable <b>Tier 2</b> to allow it. Its license may limit use or sharing.", "Change this later in Ollama → AI models → License."], ["Enable Tier 2 and queue"], "You have to know what the numbers mean.") },
    { id: "a5-A", group: "a5", label: "A", title: "Plain words", desc: "",
      build: t21Box("Allow this model?", ["<u>gemma3:4b</u> is not open source. Its maker sets the terms, and they may limit use or sharing.", "This turns “Open source only” off. You can turn it on again in AI models."], ["Allow and add"], "The word “Tier” goes away everywhere.", true) },
  ],
});

/* ============================================================
   Tab 6: "Clear session cache?" in Settings (SettingsTabDataSection.tsx). Store id b21-t6.
   It also empties the chat's remembered subject and the ticked checklist steps on disk (main.py, forget_game_ai_carried_context).
   Saved chats stay: useSessionResetActions.tsx lets go of the chat, it does not delete it.
   ============================================================ */
TABS.push({
  id: "b21-t6", n: 6, name: "Clear", stars: 1, title: "What does “Clear” take away?", today: [], deciding: [], howto: "",
  controls: () => t21Lead("In Settings you press “Clear cache...”. This box asks if you are sure. It leaves out that your checklist ticks go too."),
  options: [
    { id: "a6-today", group: "a6", groupTitle: "What should the box say?", today: true, label: "Today", title: "A list for programmers", desc: "",
      build: t21Box("Clear session cache?", ["Clears this session from RAM: input, reply, thread, transparency, branches, attachments, timers. Does not change settings.json, Ollama, or image files on disk."], ["Clear", "red"], "And it leaves something out.") },
    { id: "a6-A", group: "a6", label: "A", title: "Short", desc: "",
      build: t21Box("Clear this session?", ["Empties the screen. bonsAI forgets what you were talking about and which steps you ticked.", "Your saved chats stay."], ["Clear", "red"], "What goes, and the one thing you may worry about.", true) },
    { id: "a6-B", group: "a6", label: "B", title: "Everything", desc: "",
      build: t21Box("Clear this session?", ["<b>Goes:</b> your typed question, the answer on screen, what bonsAI remembers of this talk, the steps you ticked.", "<b>Stays:</b> saved chats, settings, AI models, pictures."], ["Clear", "red"], "Longer, but nothing is left out.") },
  ],
});
