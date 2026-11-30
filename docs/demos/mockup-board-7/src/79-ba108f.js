/* ============================================================
   Board 7, tab 7 (plan 108f, end of the round): what the screenshot offer changed, as a person notices it.
   Drawn 2026-11-29, the night it landed on the Deck. Nothing to pick; a comment box on each card (store id ba108f).

   The maintainer picked tab 6's card C (the offer in the suggestion chips' place) and own-b (after bonsAI's own
   screenshot it is offered the same way). Card 1 reuses, without copying:
     - tab 6's panel as it is: b7t6Panel({ look: "today" }) and b7t6Panel({ look: "C" }), with the presses tab 6's
       Show me plays (b7t6Steps("today"), b7t6Steps("C")) and its player (the panel's own run());
     - tab 5's dark stage that keeps the two panels side by side on a phone (b7t5Stage, b7t5Cell, b7t5Fit), and its
       Before / Now tags and lines (b7t5Tag, b7t5Line).
   Two small pieces are this file's own, because tab 6 keeps them inside its card and cannot hand them out:
     - the row of keys that light up as they are pressed (tab 6 draws it inside b7t6Card; here it is b7t7Keys, in
       tab 6's look);
     - the paperclip's menu is placed again after it opens (b7t7MenuPlace): tab 6 places it with the page's Panel
       size only, and tab 5's stage shrinks the panels further on a narrow screen, which would put the menu over the
       paperclip. This only moves the menu; tab 6's panel is untouched.

   The three pictures are the Deck's own, taken that night, placed by the session in media/ beside the page
   (b7t7-*.png, each 450 by 680 pixels = the panel at 300 by 453 points). The words of the new notice after
   bonsAI's own screenshot are the plugin's (src/features/media/freshScreenshot.ts, ownCaptureNoticeBody). The
   numbers on card 3 are the Deck's readings of 29 November.
   Every name here starts with b7t7 or B7T7 so it cannot clash with another tab's file; the look is 69-ba108f.css.
   ============================================================ */

const B7T7_MEDIA = {
  picker: "media/b7t7-before-picker.png",
  offer: "media/b7t7-offer.png",
  attached: "media/b7t7-attached.png",
};
const B7T7_CHECKED = "checked on your Deck, 29 November";
const B7T7_OWN_NOTICE = "Open bonsAI again: it is offered by the question box.";
const B7T7_START = {
  today: "You have just taken a screenshot and opened bonsAI. Nothing tells you about the picture. The ring is on the question box.",
  C: "You have just taken a screenshot and opened bonsAI. The offer waits where the suggestion chips were. The ring is on the question box.",
};

const b7t7Checked = () => h("span", { class: "b7t5-meas" }, B7T7_CHECKED);
const b7t7Fig = (src, alt, ...caption) => h("figure", { class: "b7t7-fig" },
  h("img", { src, alt, width: "300", height: "453", loading: "lazy" }), h("figcaption", {}, ...caption));

/* tab 6 places the paperclip's menu by the page's Panel size; inside tab 5's stage the panel may be drawn smaller
   still, so put it back 6 points above the paperclip using the size the panel is really drawn at */
function b7t7MenuPlace(panel) {
  const qam = $(".qam", panel), clip = $(".b7t6-clip", panel);
  if (!qam || !clip) return;
  clip.addEventListener("click", () => {
    const menu = $(".b7t6-menu", qam);
    if (!menu || !qam.offsetWidth) return;
    const q = qam.getBoundingClientRect(), c = clip.getBoundingClientRect();
    const t = q.width / qam.offsetWidth || 1;
    menu.style.left = Math.max(0, (c.left - q.left) / t) + "px";
    menu.style.bottom = Math.max(0, (q.bottom - c.top) / t + 6) + "px";
  });
}

/* the keys a walk presses, lit one by one while it plays (tab 6's look) */
function b7t7Keys(name, steps) {
  const caps = steps.map((st) => (st.pre ? h("span", { class: "b7t6-cap pre" }, st.pre)
    : st.waitCap ? h("span", { class: "b7t6-cap wait" }, "wait") : h("span", { class: "b7t6-cap" }, st.cap)));
  const n = steps.filter((st) => st.k).length, waits = steps.filter((st) => st.waitCap).length;
  const row = h("div", { class: "b7t6-caps", "aria-label": `${name}: the presses` }, h("span", {}, name), ...caps,
    h("span", { class: "b7t6-count" }, `${n} ${n === 1 ? "press" : "presses"}${waits ? " and a wait" : ""}`));
  return { row, light: (i) => caps.forEach((c, j) => { c.classList.toggle("on", j === i); c.classList.toggle("done", j < i); }) };
}

/* ---------- card 1: what you'll notice ---------- */
function b7t7NoticeCard() {
  return () => {
    /* the real pictures */
    const pics = h("div", { class: "b7t7-pics" },
      h("div", { class: "b7t7-side" },
        b7t5Tag(false),
        b7t7Fig(B7T7_MEDIA.picker, "Before: the screenshot picker open under the question box, two columns of pictures",
          h("b", {}, "Before: "), "the paperclip, its menu, “Attach recent screenshot”, then a wait while the pictures load under the question box. Then you pick yours."),
        h("p", { class: "b7t7-count" }, "Five presses and a wait")),
      h("div", { class: "b7t7-side now" },
        b7t5Tag(true),
        h("div", { class: "b7t7-two" },
          b7t7Fig(B7T7_MEDIA.offer, "Now: “Attach the screenshot you just took” with a small picture, just above the question box",
            h("b", {}, "Now: "), "open bonsAI and the offer is already there, just above the question box, with a small picture."),
          b7t7Fig(B7T7_MEDIA.attached, "Now, after Up then A: the picture's row under the question box, a 1 on the paperclip, the suggestion chips back",
            h("b", {}, "After Up, then A: "), "the picture sits under the question box, the paperclip shows “1”, and the suggestion chips are back.")),
        h("p", { class: "b7t7-count now" }, "Two presses")));

    /* the two drawn panels, tab 6's own */
    const lines = {};
    const hear = (side) => (t) => { if (lines[side] && t) lines[side].textContent = t; };
    const before = b7t6Panel({ look: "today", own: null, fresh: true }, hear("today"));
    const now = b7t6Panel({ look: "C", own: null, fresh: true }, hear("C"));
    b7t7MenuPlace(before);
    b7t7MenuPlace(now);
    const walks = { today: before.b7t6, C: now.b7t6 };
    const stepsOf = (side) => b7t6Steps(side, false, walks[side]);
    const keys = { today: b7t7Keys("Before", stepsOf("today")), C: b7t7Keys("Now", stepsOf("C")) };

    const cellB = b7t5Cell(false, before, B7T7_START.today);
    const cellN = b7t5Cell(true, now, B7T7_START.C);
    lines.today = $(".b7t5-watch", cellB);
    lines.C = $(".b7t5-watch", cellN);
    for (const l of [lines.today, lines.C]) l.setAttribute("aria-live", "polite");
    const stage = b7t5Stage([cellB, cellN]);
    stage.classList.add("b7t7-stage");

    const said = h("span", { class: "b7t6-said", "aria-live": "polite" }, "Both panels start just after the screenshot, with bonsAI open.");
    const done = {};
    function walk(side, after) {
      keys[side].light(-1);
      walks[side].run(stepsOf(side), (i, st) => { keys[side].light(i); hear(side)(st.say); },
        () => { keys[side].light(Infinity); done[side] = true; if (after) after(); });
    }
    const showBoth = h("button", { type: "button", class: "b7t6-show" }, "▶ Show me both, at the same time");
    showBoth.addEventListener("click", () => {
      done.today = done.C = false;
      said.textContent = "Both start together. Watch the Now side finish while the Before side is still in the paperclip's menu.";
      walk("C", () => { if (!done.today) said.textContent = "Now: attached in two presses. Before is still on its way…"; });
      walk("today", () => { said.textContent = "Before: attached at last, after five presses and a wait. Press Start again to see it again."; });
    });
    const showOne = (side, label) => {
      const b = h("button", { type: "button" }, label);
      b.addEventListener("click", () => { said.textContent = ""; walk(side); });
      return b;
    };
    const again = h("button", { type: "button" }, "Start again");
    again.addEventListener("click", () => {
      walks.today.reset(); walks.C.reset();
      keys.today.light(-1); keys.C.light(-1);
      lines.today.textContent = B7T7_START.today; lines.C.textContent = B7T7_START.C;
      said.textContent = "Back to the start: you have just taken a screenshot and opened bonsAI.";
    });

    return [
      h("p", { class: "b7t6-story" }, "You take a screenshot in a game, then open bonsAI."),
      pics,
      h("p", { class: "b7t7-h" }, "Try it on two drawn panels"),
      h("p", { class: "b7t5-note" }, "The same walk on two panels, Before and Now. Press “Show me both” and watch the keys light up as they are pressed. Or tap a panel and use the pad at the bottom of the page."),
      h("div", { class: "b7t7-keys" }, keys.today.row, keys.C.row),
      stage,
      h("div", { class: "b7t6-ctl" }, showBoth, showOne("today", "▶ Before only"), showOne("C", "▶ Now only"), again, said),
    ];
  };
}

/* ---------- card 2: where it shows, and where it doesn't ---------- */
function b7t7WhereCard() {
  return () => [
    h("ul", { class: "b7t5-lines" },
      b7t5Line("", h("b", {}, "Only for two minutes after a screenshot."), " After that the picture is still behind the paperclip, as before."),
      b7t5Line("", h("b", {}, "Only with “Read game & screenshot context” on,"), " and never with the Kids lock on."),
      b7t5Line("", h("b", {}, "Once only."), " A picture you attached, or passed over by asking a question without it, is never offered again."),
      b7t5Line("", h("b", {}, "It never vanishes under your ring."), " If the ring is resting on the offer when the two minutes end, it stays until you move off."),
      b7t5Line("", h("b", {}, "It takes the suggestion chips' place,"), " so the answer above keeps all its room. The chips come back once it is gone."),
      b7t5Line("", h("b", {}, "After bonsAI's own “Close menu & take screenshot”,"), " the notice now says ",
        h("q", { class: "b7t7-quote" }, B7T7_OWN_NOTICE), " When you come back, the picture is offered the same way.")),
    h("p", { class: "b7t5-note" }, h("b", {}, "Nothing is attached unless you press."), " Ignore the offer and everything works as before."),
  ];
}

/* ---------- card 3: checked on the Deck tonight ---------- */
function b7t7CheckedCard() {
  return () => [
    h("p", { class: "b7t5-note" }, b7t7Checked()),
    h("ul", { class: "b7t5-lines" },
      b7t5Line("", h("b", {}, "The offer shows almost at once:"), " about a fifth to half a second after the panel opens."),
      b7t5Line("", h("b", {}, "Up, then A, attached it."), " The ring went back to the question box, and nothing on the panel jumped."),
      b7t5Line("", h("b", {}, "It was not offered again"), " after it was attached, or after a question was asked without it."),
      b7t5Line("", h("b", {}, "With “Read game & screenshot context” off, it did not show."))),
    h("p", { class: "b7t5-h" }, "Not needed after all"),
    h("ul", { class: "b7t5-lines" },
      b7t5Line("same", h("b", {}, "The pictures behind the paperclip already open in about half a second."), " So the plan's change to make them load faster was not needed. It is kept aside, not built.")),
  ];
}

/* ---------- card 4: still to check ---------- */
function b7t7LeftCard() {
  return () => [
    h("p", { class: "b7t5-note" }, h("b", {}, "Two checks with a game running could not run tonight."),
      " Steam said your account was already playing on another computer, and starting a game would have disconnected it. They run another time."),
    h("p", { class: "b7t5-h" }, "Yours to check"),
    h("ul", { class: "b7t5-lines" },
      b7t5Line("num", h("b", {}, "In a game, take a real screenshot with Steam + R1."), " Open bonsAI within two minutes, attach it and ask about it."),
      b7t5Line("num", h("b", {}, "Turn on Steam's Kids lock"), " and take a screenshot: no offer should show.")),
    h("p", { class: "b7t5-note" }, h("b", {}, "The notice right after a Steam screenshot"), " (the idea you liked) waits on that real screenshot: it shows whether Steam tells plugins when one is taken."),
    h("p", { class: "b7t5-left" }, "These checks are what is left before this is finished."),
  ];
}

TABS.push({
  id: "ba108f", n: 7, name: "108f: before and after", stars: 1, wide: true,
  title: "108f: before and after",
  onShow: () => setTimeout(b7t5FitAll, 0),
  today: [
    "The screenshot offer you picked is on the Deck. Take a screenshot in a game, open bonsAI within two minutes, and “Attach the screenshot you just took” waits where the suggestion chips were. Up, then A, attaches it.",
    "After bonsAI's own “Close menu & take screenshot”, the picture is offered the same way when you come back.",
    "Nothing is attached unless you press.",
  ],
  deciding: [
    "Nothing to pick on this tab: it shows what changed. If something looks wrong or should change, leave a comment on that card.",
    "Two checks need a game running and are yours to do (card 4).",
  ],
  howto: "Card 1 starts with three real pictures from the Deck. Under them are two drawn panels: press “Show me both” and watch the two walks side by side; the keys light up above them as they are pressed. Or tap a panel and use the pad at the bottom of the page. On a phone, turn it sideways for bigger panels.",
  options: [
    { id: "notice", label: "1", title: "1. What you'll notice",
      desc: "Before: five presses and a wait to attach the screenshot you just took. Now: two.",
      build: b7t7NoticeCard() },
    { id: "where", label: "2", title: "2. Where it shows, and where it doesn't",
      desc: "Only for two minutes after a screenshot, only once, and only when bonsAI may read your screenshots.",
      build: b7t7WhereCard() },
    { id: "checked", label: "3", title: "3. Checked on the Deck tonight",
      desc: "It shows almost at once, attaches in two presses, and never comes back once used.",
      build: b7t7CheckedCard() },
    { id: "left", label: "4", title: "4. Still to check",
      desc: "Two checks need a game running.",
      build: b7t7LeftCard() },
  ],
});
