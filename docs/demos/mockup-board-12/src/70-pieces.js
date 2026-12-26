/* ============================================================
   Board 12: the pieces its ideas share. Every name starts with bd.
   ============================================================ */
const BD_TABS = [["Search", "search"], ["bonsAI", "logo"], ["Ollama", "llama"], ["Settings", "cog"], ["Permissions", "padlock"], ["About", "i"]];
const BD_FEW = [["Search", "search"], ["bonsAI", "logo"], ["Settings", "cog"]];
function bdBar(cur = 1, tabs = BD_TABS) {
  return h("div", { class: "k2-tabbar" }, h("span", { class: "k2-sh" }, "LB"), ...tabs.map((t, k) => h("span", { class: "k2-tb" + (k === cur ? " on" : "") },
    t[1] === "i" ? h("span", { class: "k2-i" }, "i") : h("span", { class: "k2-ti", html: ICONS2[t[1]] }), k === cur ? h("b", { class: t[0] === "bonsAI" ? "sc" : "" }, t[0] === "bonsAI" ? "bonsAI" : t[0].toUpperCase()) : "")), h("span", { class: "k2-sh" }, "RB"));
}
/* A Main tab whose chat can be redrawn: root.put(...nodes) */
function bdDeck({ chat = "Hollow Knight help", game = "Hollow Knight", mode = "Auto", chips = ["Where do I go next?", "Best charms early on"], typed = "" } = {}) {
  const sc = h("div", { class: "scroll k2-scroll" });
  const dock = dock2({ game, mode, chips, typed, placeholder: "Ask about your game." });
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" }, bdBar(), nameRow2(chat, 1, 8, { stop: false }), h("div", { class: "k2-gap" }), sc, dock) });
  bdPutOn(root, sc); root.dock = dock;
  return root;
}
/* A tab that is one long list, with no question box */
function bdPage(cur, tabs) {
  const sc = h("div", { class: "scroll k2-scroll" });
  const root = deckFrame({ header: false, body: h("div", { style: "display:contents" }, bdBar(cur, tabs), h("div", { class: "k2-gap" }), sc) });
  return bdPutOn(root, sc);
}
function bdPutOn(root, sc) {
  root.sc = sc;
  root.put = (...nodes) => {
    sc.replaceChildren(...nodes.flat().filter(Boolean));
    sc.scrollTop = 0;
    const at = $("[data-start]", sc) || $("[data-stop]", sc);
    if (at) { Deck.setRing(root, at, { scroll: false }); if (root.offsetHeight) Deck.reveal(at); }
    return root;
  };
  return root;
}
const bdTurn = (...k) => h("div", { class: "n-turn" }, ...k);
const bdBtn = (label, fn, { small, row = "b", start } = {}) => h("button", { class: "n-btn", "data-stop": "", "data-row": row, "data-start": start ? "" : null, onclick: fn }, label, small ? h("small", {}, small) : null);
const bdBtns = (...b) => h("div", { class: "n-btns" }, ...b);
const bdCol = (...b) => { b.forEach((x) => delete x.dataset.row); return h("div", { class: "n-btns col" }, ...b); };
const bdWait = (text) => h("p", { class: "n-wait" }, h("i", { class: "n-dot" }), h("span", {}, text));
/* The closed notes line. With words, A opens it. */
const bdLine = (text, words) => {
  const more = h("p", { style: "margin:5px 0 0", hidden: true }, words || ""), mark = h("b", {}, "▸ ");
  return h("button", { class: "n-line", "data-stop": "", onclick: () => { if (!words) return; more.hidden = !more.hidden; mark.textContent = more.hidden ? "▸ " : "▾ "; } }, mark, text, more);
};

/* One idea's card: why it is suggested, the panel, the buttons that change it, and three plain facts.
   states: [[label, build]]; the first is what the card rests on. */
function bdIdea({ sug, states, facts }) {
  return () => {
    const hold = h("div", { class: "deck-swap" }), clock = h("p", { class: "bd-clock", hidden: true });
    const say = (t) => { clock.hidden = !t; clock.textContent = t || ""; };
    let stop = null;
    const show = (k) => {
      if (stop) stop();
      stop = null; say("");
      btns.forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
      const root = states[k][1](say);
      hold.replaceChildren(root);
      bar.replaceChildren(...(states.length > 1 ? btns : []), ...(root.play ? [h("button", { type: "button", class: "go", onclick: () => { if (stop) stop(); stop = root.play(); } }, "▶ Play the wait")] : []));
      bar.hidden = !bar.children.length;
    };
    const btns = states.map(([label], i) => h("button", { type: "button", onclick: () => show(i) }, label));
    const bar = h("div", { class: "bd-ctl", role: "group", "aria-label": "What the panel shows" });
    show(0);
    return [sug ? h("p", { class: "bd-sug" }, h("span", {}, "start here"), sug) : null, bar, hold, clock,
      h("dl", { class: "bd-facts" }, ...facts.flatMap(([a, b]) => [h("dt", {}, a), h("dd", {}, b)]))];
  };
}
/* A wait played three times faster than on the Deck. marks: [[second, fn]] */
function bdPlay(say, end, marks) {
  let t = 0, k = 0;
  const id = setInterval(() => {
    t = Math.min(end, t + 0.3);
    while (k < marks.length && marks[k][0] <= t) marks[k++][1]();
    say(t >= end ? `${end.toFixed(1)} seconds: the answer starts.` : `${t.toFixed(1)} seconds since you pressed Ask (played 3 times faster)`);
    if (t >= end) clearInterval(id);
  }, 100);
  return () => clearInterval(id);
}
const BD_SM = ["Hit him <b>from below while he is conjuring orbs</b>. That is his open window.", "He teleports between every attack. When he throws one homing orb, stand right beside him and it will miss you.", "When he slams the floor, shockwaves run both ways. He sometimes fakes the first slam."];
const BD_NOTE = "He teleports between every attack. A homing orb will not hit you if you stand right beside him. Hit him from below while he is conjuring orbs.";
