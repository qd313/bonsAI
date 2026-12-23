/* ============================================================
   Board 16: Down from the chat's name. Every name starts with dn. Store ids b16-t1 and b16-t2.
   The up-and-down walk is written out as a list, the way the plugin writes it (takeFirstChatStop.ts and the moves of
   buildTurnHeaderElement.tsx), and was read back from the real Main tab in the test harness on 2026-12-23:
   today Down from the name lands on the newest closed question (case 1) and on the question box (case 2).
   ============================================================ */
const DN_OLD = "How do I beat Soul Master?", DN_NEW = "Where do I go after Soul Master?", DN_STOP = "Best charms for Soul Master?";
const DN_ANS = [...BD_SM, "When he vanishes, a ring of four orbs is still coming. Keep moving until they are gone.", "The floor slam is the safest time to heal. Wait at the far side of the room, jump the wave, then heal once.", "He plays dead once. Then he comes back through the roof. He is faster and leaves less time to heal, so go in with full health."];
const dnMore = () => h("button", { class: "dn-more", "data-stop": "", "data-is": "more" }, "Show details ↓");

function dnPanel(kase, ways) {
  const sc = h("div", { class: "scroll k2-scroll" });
  if (kase === 1) sc.append(
    h("div", { class: "dn-turn" }, h("div", { class: "dn-q", "data-stop": "", "data-is": "q1" }, DN_OLD),
      h("div", { class: "dn-a" }, ...DN_ANS.map((t) => h("p", { html: t, "data-stop": "", "data-is": "ans" })), h("span", { class: "dn-copy", html: ICONS2.copy })), dnMore()),
    h("div", { class: "dn-turn" }, h("div", { class: "dn-q shut", "data-stop": "", "data-is": "q2" }, DN_NEW)));
  else sc.append(h("div", { class: "dn-turn" }, h("div", { class: "dn-q", "data-stop": "", "data-is": "q1" }, DN_STOP),
    h("div", { class: "dn-a" }, h("p", { "data-stop": "", "data-is": "ans" }, "Request cancelled."))));
  const dock = dock2({ game: "Hollow Knight", mode: "Speed", chips: ["Recommended TDP for this game?", "Where do your game tips come from?"], placeholder: "Ask a quick question about your game.", typed: kase === 2 && !ways.later ? DN_STOP : "" });
  for (const b of [dock.mic, dock.ask]) b.removeAttribute("data-stop");
  dock.field.dataset.is = "box";
  const chips = $(".k2-chips", dock), chipEls = [...chips.children];
  chipEls.forEach((c) => { c.dataset.is = "chips"; });
  const slotLine = dnMore(); slotLine.dataset.is = "slot";
  const row = nameRow2("Hollow Knight help", 1, 8), name = $("[data-name]", row);
  name.dataset.is = "name"; name.setAttribute("data-start", "");
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" }, bdBar(), row, h("div", { class: "k2-gap" }), sc, dock) });
  root.classList.add("dn");
  root.sc = sc; root.nameEl = name;
  /* The slot over the question box: the open answer's Show details line while its own is out of sight, else the chips. */
  const own = $(".dn-more", sc);
  const face = () => {
    if (!own || !sc.offsetHeight) return;
    const o = own.getBoundingClientRect(), s = sc.getBoundingClientRect(), line = o.bottom > s.bottom + 1 || o.top < s.top - 1;
    if (line === chips.contains(slotLine)) return;
    const held = chips.contains(Deck.current(root));
    chips.replaceChildren(...(line ? [slotLine] : chipEls));
    if (held) Deck.setRing(root, chips.firstChild, { scroll: false });
  };
  if (own) chips.replaceChildren(slotLine);
  sc.addEventListener("scroll", face);
  root.face = face;
  root.list = () => [name, ...$$("[data-stop]", sc), chips.firstChild, dock.field];
  root.addEventListener("deckkey", (e) => {
    const k = e.detail.key, cur = e.detail.stop;
    if (k !== "Up" && k !== "Down" && k !== "A") return;
    e.preventDefault();
    if (k === "A") { root.say("On the Deck, A does its usual job here. This drawing is only about Up and Down."); return; }
    if (!cur) { Deck.setRing(root, name); return; }
    const list = root.list(), at = list.indexOf(cur) < 0 ? list.length - 2 : list.indexOf(cur);
    let to = at + (k === "Down" ? 1 : -1);
    if (at === 0 && k === "Down" && ways.today) to = kase === 1 ? list.findIndex((x) => x.dataset.is === "q2") : list.length - 1;
    if (to < 0) { root.say("On the Deck, Up goes on to the tabs at the very top. The drawing ends here."); return; }
    if (to >= list.length) { root.say("On the Deck, Down goes on to the buttons under the question box. The drawing ends here."); return; }
    root.move = { from: at, to, key: k };
    Deck.setRing(root, list[to]);
    root.move = null;
  });
  return root;
}

const DN_ROWS = {
  1: [["name", "The chat's name"], ["q1", "The older question, open"], ["ans", "Its answer"], ["more", "Show details"], ["q2", "The newer question, closed"], ["slot", "The row above the question box"], ["box", "The question box"]],
  2: [["name", "The chat's name"], ["q1", "The stopped question"], ["ans", "“Request cancelled.”"], ["slot", "The row above the question box"], ["box", "The question box"]],
};
const DN_ON = { name: "the chat's name", q2: "the newer question", more: "Show details, under the older answer", slot: "the row above the question box", chips: "a suggestion above the question box", box: "the question box" };
const dnRows = [];   // every live card, for the "both" buttons

function dnCard(kase, today, why, facts) {
  return () => {
    const said = h("p", { class: "dn-said", "aria-live": "polite" }), map = h("ol", { class: "dn-map" }), hold = h("div", { class: "deck-swap" });
    const ways = { today, later: false };
    let root, seen, skipped, downs, timer = null;
    const rowOf = (el) => (el.dataset.is === "chips" ? "slot" : el.dataset.is);
    const nameOf = (el) => el.dataset.is === "q1" ? (kase === 1 ? "the older question" : "the stopped question")
      : el.dataset.is === "ans" ? (kase === 1 ? `part ${$$("[data-is=ans]", root).indexOf(el) + 1} of the older answer` : "“Request cancelled.”") : DN_ON[el.dataset.is];
    const draw = (here) => map.replaceChildren(...DN_ROWS[kase].map(([id, words]) => {
      const cls = (id === here ? "here " : "") + (skipped.has(id) ? "skip" : seen[id] ? "met" : "");
      return h("li", { class: cls.trim() || null }, h("span", {}, words), h("span", {}, skipped.has(id) ? "Passed over" : seen[id] || ""));
    }));
    const start = () => {
      seen = { name: "Start" }; skipped = new Set(); downs = 0; root.move = null;
      root.sc.scrollTop = 0; root.face();
      Deck.setRing(root, root.nameEl, { scroll: false });
      said.textContent = "The highlight is on the chat's name."; draw("name");
    };
    const build = () => {
      root = dnPanel(kase, ways);
      root.say = (t) => { said.textContent = t; };
      root.addEventListener("ringmove", (e) => {
        const el = e.detail.el, m = root.move, id = rowOf(el);
        if (!m) { if (id !== "name") { said.textContent = `The highlight is on ${nameOf(el)}.`; draw(id); } return; }
        const list = root.list(), jumped = Math.abs(m.to - m.from) > 1;
        if (m.key === "Down") downs += 1;
        if (jumped) for (const x of list.slice(m.from + 1, m.to)) skipped.add(rowOf(x));
        skipped.delete(id);
        if (!seen[id]) seen[id] = m.key === "Down" ? `Down, press ${downs}` : "On the way up";
        said.textContent = `${m.key}: the highlight is on ${nameOf(el)}.` + (!jumped ? "" : kase === 1 ? " It went past the older question and its answer." : " It went past the question, “Request cancelled.” and the suggestions.");
        draw(id);
      });
      hold.replaceChildren(root);
      start();
    };
    const stop = () => { clearTimeout(timer); timer = null; };
    const play = (keys) => {
      stop(); start(); Deck.activate(root);
      let n = 0;
      const next = () => { if (n >= keys.length || !root.isConnected) return; Deck.press(root, keys[n++]); timer = setTimeout(next, 1900); };
      timer = setTimeout(next, 1100);
    };
    const btn = (label, fn, cls) => h("button", { type: "button", class: cls || null, onclick: fn }, label);
    const down = kase === 1 ? ["Down", "Down", "Down"] : today ? ["Down"] : ["Down", "Down", "Down", "Down"];
    build();
    hold.addEventListener("pointerdown", stop);
    dnRows.push({ kase, play, stop });
    let when = null;
    if (kase === 2) {
      const set = (later) => { stop(); ways.later = later; bs.forEach((b, i) => b.setAttribute("aria-pressed", String(!!i === later))); build(); };
      const bs = [btn("Right after Stop", () => set(false)), btn("Opened again later", () => set(true))];
      bs[0].setAttribute("aria-pressed", "true"); bs[1].setAttribute("aria-pressed", "false");
      when = h("div", { class: "dn-ctl", role: "group", "aria-label": "When you look at the chat" }, ...bs);
    }
    return [why ? h("p", { class: "bd-sug" }, h("span", {}, "suggested"), why) : null, when, hold,
      h("div", { class: "dn-ctl" }, btn(down.length === 1 ? "▶ Show me: Down" : `▶ Show me: Down ${down.length} times`, () => play(down), "go"), btn("▶ Show me: Down, then Up", () => play(["Down", "Up"]), "go"), btn("Start again", () => { stop(); start(); })),
      said, h("p", { class: "dn-cap" }, "What is on the screen, top to bottom, and where your presses went:"), map,
      h("dl", { class: "bd-facts" }, ...facts.flatMap(([a, b]) => [h("dt", {}, a), h("dd", {}, b)]))];
  };
}
/* a press on the on-screen pad or the keyboard ends a running "Show me" */
document.addEventListener("click", (e) => { if (e.target.closest("[data-b6pad]")) dnRows.forEach((r) => r.stop()); }, true);
document.addEventListener("keydown", (e) => { if (e.key.startsWith("Arrow")) dnRows.forEach((r) => r.stop()); }, true);
const dnBoth = (kase, odd) => () => {
  const go = () => dnRows.filter((r) => r.kase === kase).forEach((r) => r.play(["Down"]));
  return h("div", { class: "dn-both" }, odd ? h("p", { class: "dn-odd" }, h("b", {}, "This looks odd, and it is how the plugin draws it today. "), odd) : null,
    h("div", { class: "dn-ctl" }, h("button", { type: "button", class: "go", onclick: go }, "▶ Press Down once on both drawings")));
};

TABS.push({
  id: "b16-t1", n: 1, name: "The older question is open", stars: 2, title: "Two questions, and the older one is open",
  today: ["You opened the older question to read its answer again. The highlight is on the chat's name, and you press Down.", "The highlight goes past that question and its whole answer. It lands on the newer question, which is closed. The chat slides to its end."],
  deciding: ["Should Down stop on the open question first?", "This only comes up after you open the older question yourself. A chat always opens on its newest question.", "Not part of this pick: with the newer question open, Down also passes the older one, a single closed line. One press Up reaches it."],
  howto: "Press the green button to watch both drawings at once. Or tap a panel and press Down on the pad at the bottom of the page. The list under each panel shows what was passed over, in amber. The answer is an example.",
  controls: dnBoth(1),
  options: [
    { id: "a1-A", group: "a1", groupTitle: "Where does Down go first?", today: true, label: "A", title: "A. It stays as it is", desc: "Down goes to the newer question, at the end of the chat.",
      build: dnCard(1, true, null, [["Next, Down", "The suggestions, then the question box."], ["Next, Up", "Show details, at the end of the older answer. You do not get back to the chat's name in one press."], ["Good for", "Reaching the newer question fast."]]) },
    { id: "a1-B", group: "a1", label: "B", title: "It stops on the open question first", desc: "Down goes to the question right under the name. The chat does not move.",
      build: dnCard(1, false, "the answer you opened is the one you want to read, and Up takes you straight back.", [["Next, Down", "The older answer, part by part."], ["Next, Up", "Back to the chat's name."], ["The catch", "The newer question is more presses away. From the question box it is two presses Up."]]) },
  ],
});
TABS.push({
  id: "b16-t2", n: 2, name: "A question you stopped", stars: 1, title: "One question, stopped before any words came",
  today: ["You asked one question and pressed Stop before the answer began. The highlight is on the chat's name, and you press Down.", "The highlight goes past the question and lands in the question box. Right after Stop, your words are back in that box."],
  deciding: ["Should Down stop on the stopped question first?", "With an ordinary answer, Down already stops on the question."],
  howto: "Press the green button to watch both drawings at once. The two buttons over each panel show the chat right after Stop, and the same chat opened again later, when the box is empty.",
  controls: dnBoth(2, "The words “Request cancelled.” sit in an answer bubble, as if the AI had said them. The question also has no round arrow to ask it again. Neither is part of this pick. Leave a comment if you want them changed."),
  options: [
    { id: "a2-A", group: "a2", groupTitle: "Where does Down go first?", today: true, label: "A", title: "A. It stays as it is", desc: "Down goes straight to the question box.",
      build: dnCard(2, true, "there is no answer to read, and the box is where you ask again.", [["Next, Down", "The buttons under the question box."], ["Next, Up", "The suggestions, then “Request cancelled.”, then the question, then the chat's name."], ["The catch", "It does not match other chats, where Down stops on the question."]]) },
    { id: "a2-B", group: "a2", label: "B", title: "It stops on the question first", desc: "Down goes to the question right under the name, as in every other chat with one question.",
      build: dnCard(2, false, null, [["Next, Down", "“Request cancelled.”, then the suggestions, then the question box."], ["Next, Up", "Back to the chat's name."], ["The catch", "The question box is four presses away instead of one. There is little to do on the way."]]) },
  ],
});
