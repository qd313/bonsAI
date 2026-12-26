/* ============================================================
   Tab 7: achievement helper. Store id b22-t7. Liked on board 12. Names and descriptions are Hollow Knight's own; how many are missing, the shares and
   the progress are examples. Steam's call (SteamClient.Apps.GetMyAchievementsForApp) is in the typings and was never tried from this plugin.
   The Search tab is drawn from plan114-B1-LOOK-search.png.
   ============================================================ */
const G_LIST = [
  ["🐛", "Grubfriend", "Rescue half of the imprisoned grubs", "19 of 23", ["Grubs sit in glass jars all over the map. You hear them cry when one is near. Break the jar to free it.", "You need four more. Look behind walls that sound hollow."]],
  ["⚔", "Test of Resolve", "Defeat Hornet Protector", "71%", ["This is the Hornet fight in Greenpath. She stands still for about a second as she takes her stance. Hit her then.", "Heal while she throws her needle."]],
  ["◆", "Falsehood", "Defeat the False Knight", "68%", ["Jump over his wave. When he falls, hit the maggot’s head. Hitting the armour does nothing."]],
];
const G_HID = [["Hidden", "12% of players have it"], ["Hidden", "7% of players have it"]];
const gDock = (o = {}) => vDock({ row: vChips("Where do I go next?", "Best charms early on"), hint: "Ask anything.", ...o });
function gList(put, back) {
  const hid = h("div", { hidden: true }, ...G_HID.map(([, share]) => {
    const text = h("span", {}, "Hidden", h("small", {}, "Tap to uncover this one"));
    return h("button", { type: "button", class: "v-ach hid", onclick: () => text.replaceChildren("Its name", h("small", {}, "On the Deck: the real name and what to do")) }, h("i", {}, "?"), text, h("em", {}, share.split(" ")[0]));
  }));
  const more = h("button", { type: "button", class: "v-ach hid", onclick: () => { hid.hidden = !hid.hidden; } }, h("i", {}, "?"), h("span", {}, "5 hidden ones", h("small", {}, "Covered, so nothing is spoiled")), h("em", {}, "▸"));
  put(vPanel({ high: 352 }, vTabs(0, V_FOUR), h("div", { class: "v-pane cut" }, h("p", { class: "v-title", style: "padding:14px 8px 7px" }, "Hollow Knight · 22 missing"),
    ...G_LIST.map((a) => h("button", { type: "button", class: "v-ach", onclick: () => gAsk(put, back, a) }, h("i", {}, a[0]), h("span", {}, a[1], h("small", {}, a[2])), h("em", {}, a[3]))), more, hid)),
    h("p", { class: "t22-says" }, "Tap one to ask how to get it."), t22Go("Back", back));
}
function gAsk(put, back, a) {
  const q = `How do I get “${a[1]}”?`;
  put(vPanel({ high: 352 }, ...vTop(V_FOUR), vChat(vQ(q), vWait("Asking…")), gDock()));
  setTimeout(() => put(vPanel({ high: 352 }, ...vTop(V_FOUR), vChat(vQ(q), vA(...a[4]), vRate()), gDock()), t22Go("Start again", back)), 900);
}
function gSearch(put) {
  put(vPanel({ high: 352 }, vTabs(0, V_FOUR), h("div", { class: "v-pane cut" }, h("p", { class: "v-title", style: "padding:14px 8px 7px" }, "Search"),
    h("button", { type: "button", class: "v-link", onclick: () => gList(put, () => gSearch(put)) }, "Achievements", h("span", {}, "22 missing ▸")),
    h("div", { class: "v-games" }, h("span", { class: "on" }, "All"), h("span", {}, "Hollow Knight"), h("span", {}, "Portal 2")), h("div", { class: "v-find" }, "Chats, settings, notes…"),
    h("div", { class: "v-words" }, ...["hornet", "charm", "boss", "map", "grub", "nail", "dash", "heal"].map((w) => h("span", {}, w))), h("p", { class: "v-hint" }, "One box for your chats, the settings bonsAI can open, your own notes and its game notes."))),
    h("p", { class: "t22-says" }, "Tap “Achievements”."));
}
function gName(put) {
  put(vPanel({ high: 352 }, ...vTop(V_FOUR), vChat(vQ("Best charms early on?"), vA("Take Wayward Compass first, so the map shows where you are."), vRate(), vDet()), gDock({ onGame: () => gList(put, () => gName(put)) })),
    h("p", { class: "t22-says" }, "Tap “Hollow Knight” in the question box."));
}
TABS.push({
  id: "b22-t7", n: 7, name: "Achievements", stars: 3, title: "What am I still missing?", today: [], deciding: [], howto: "",
  controls: () => t22Lead("A list of the achievements you still miss in the game you play. Press one, and bonsAI tells you how to get it.", { soft: "<b>Worth knowing:</b> Steam seems to offer this list, but nobody has tried it from bonsAI. That test comes first. If Steam says no, this one waits." }),
  settled: ["Nearly finished ones come first, then the ones most players have.", "Hidden ones stay covered. You uncover one at a time.", "bonsAI sends Steam’s own description along, so the AI knows what it is about.",
    "Our notes know bosses and places, not achievements. For a game without notes the AI may guess, and the answer says so.", "A game without Steam achievements shows no line."],
  options: [
    { id: "a7-A", group: "a7", groupTitle: "Where do you find the list?", label: "A", sug: true, title: "At the top of Search", desc: "", build: () => [t22Line("One press on LB away. The chat stays as it is.", true), t22Live(gSearch)] },
    { id: "a7-B", group: "a7", label: "B", title: "Behind the game’s name", desc: "", build: () => [t22Line("Always in sight. But it is one more stop on the way to the microphone and Ask, every time."), t22Live(gName)] },
  ],
});
