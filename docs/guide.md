# How to use bonsAI

This guide walks through everything bonsAI does, tab by tab. If you haven't installed it yet, start
with the [install steps in the README](../README.md#install).

**Moving around:** bonsAI is used with the D-pad and **A**, like the rest of the Quick Access Menu.
The shoulder buttons switch tabs, as they do elsewhere in Steam. **B** steps back out.

- [The tabs](#the-tabs)
- [Asking questions](#asking-questions)
- [The knowledge library](#the-knowledge-library)
- [Spoilers](#spoilers)
- [Saved chats](#saved-chats)
- [Voice input](#voice-input)
- [Characters](#characters)
- [Where the AI runs](#where-the-ai-runs)
- [Running the AI on a PC](#running-the-ai-on-a-pc)
- [AI models and licences](#ai-models-and-licences)
- [Permissions](#permissions)
- [The parental lock](#the-parental-lock)
- [Starting fresh](#starting-fresh)
- [Known problems](#known-problems)
- [Words used here](#words-used-here)

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [The tabs](#the-tabs)
- [Asking questions](#asking-questions)
  - [How it answers](#how-it-answers)
  - [Suggestions, text size and typed words](#suggestions-text-size-and-typed-words)
  - [Screenshots](#screenshots)
  - [While you wait](#while-you-wait)
  - [Long answers](#long-answers)
  - [Did it work?](#did-it-work)
  - [What am I missing?](#what-am-i-missing)
  - [Under each answer](#under-each-answer)
  - [Answer language](#answer-language)
  - [Extra answer controls](#extra-answer-controls)
- [The knowledge library](#the-knowledge-library)
- [Spoilers](#spoilers)
- [Saved chats](#saved-chats)
- [Voice input](#voice-input)
- [Characters](#characters)
- [Where the AI runs](#where-the-ai-runs)
- [Running the AI on a PC](#running-the-ai-on-a-pc)
- [AI models and licences](#ai-models-and-licences)
- [Permissions](#permissions)
- [The parental lock](#the-parental-lock)
- [Starting fresh](#starting-fresh)
- [Known problems](#known-problems)
- [Words used here](#words-used-here)
<!-- /toc -->

## The tabs

| Tab | What's on it |
|---|---|
| **Search** | One find box for your chats, your own notes, bonsAI's settings, Steam's settings and the game notes. It sits to the left of the bonsAI tab. The list of achievements you are missing opens here too |
| **bonsAI** | Your chats, suggestion chips, answers and the question box |
| **AI** | Where the AI runs, the AI models, the game notes, how long bonsAI waits and how much memory the AI holds |
| **Settings** | Text size, spoilers, characters, screenshots, voice, permissions, clearing data, and About |
| **Developer** | Logs, exports and extra controls. It stays hidden until you switch on **Show Developer tab** (in Settings, under **Reset and developer**). You can ignore it |

**AI, Settings and Developer are folded into sections.** Each section is one line with a short
summary of its values. Press **A** on a line to open it, and again to close it. The **Open all**
button in the bottom corner opens every section, and then reads **Close all**. A strip at the bottom
explains the setting you are on.

Settings has these sections: **Chat**, **Spoilers**, **Characters**, **Screenshots**, **Voice input**,
**Permissions**, **Reset and developer** and **About**. The AI tab has **AI and models**, **Game notes**
and **Waiting and memory**.

Older versions had a Permissions tab and an About tab. Both are sections in Settings now.

## Asking questions

Type in the question box on the **bonsAI** tab, or pick a suggestion chip, then press **Ask**.

**Which game:** while a game runs, bonsAI knows which one and includes it in your question. With no
game running, name the game in your question.

### How it answers

The button beside the microphone on the question box says how bonsAI answers. Press it to pick.

**Auto** is the starting choice. bonsAI picks what fits your question. It goes by your words, not by
asking the AI. Ask about a boss, a place or being stuck, and the answer ends by asking where you are
in the game. Press a choice and you get steps you can tick off, saved for each game. The steps can end
with an **If you want to cheat…** part for single-player games. A crash, a game log or "every detail"
gets a fuller answer. Anything else gets an ordinary one. **Show details** says which way it picked and
why.

**Quick** gives two or three short sentences, with the thing to do first. It gives no list of steps and
no choices. It still warns you when something would delete your files.

<!-- DEEP -->
**Deep** thinks first and says more. It is slower. The first time you pick it, a box warns you that the
thinking shows on screen and is not checked for spoilers. Press **Show thinking** to agree. Press
**Keep it off** to get the longer answer without the thinking.
<!-- /DEEP -->

A suggestion chip that needs steps is asked on Auto that one time, whatever you picked.

If you used an older version, your old choice carries over: the old **Terse** reply style is now
**Quick**.
<!-- DEEP -->
An old choice of **Expert**, **Detailed** or thinking switched on is now **Deep**.
<!-- /DEEP -->

The older controls (answer style, length and thinking) are on the Developer tab now. See
[Extra answer controls](#extra-answer-controls).

### Suggestions, text size and typed words

**Suggestion chips** sit above the question box. Pick one to start a question. A game that has notes
gets chips of its own, while **Use the game notes** is on. In Settings, under **Chat**, **Suggestion
chips** is **Two**, **One** or **Off**. Off takes the suggestions away, but not the help button, the
screenshot offer or the **Did it work?** buttons.

**Remember what I typed**, in the same section, keeps an unsent question when you close the menu.

**Text size**, also there, has four buttons: **Tiny**, **Small**, **Normal** (the starting size) and
**Large**. It changes the size of the words everywhere in bonsAI. Rows keep their height, so a long
line is cut off sooner on Large. Steam's own controls may not follow it.

### Screenshots

<img src="../assets/readme/attach-menu.png" alt="The paperclip menu: Close menu and take screenshot, or Attach recent screenshot" width="300">

Press the paperclip on the question box, then pick **Close menu & take screenshot** or **Attach recent
screenshot**, and ask about it. This needs the **Screenshots and game logs** permission and a model
that can see pictures (the starter model can). If the permission is off, the list of screenshots asks
you for it there and then. In Settings, under **Screenshots**, **Picture quality** trades memory for
detail: **Save memory** (the default), **Balanced** or **Best detail**.

Asking a question again, with the round arrow beside it or with **Ask anyway**, sends its picture
along again. What is in the question box now stays there.

**New screenshots:** under those buttons, **Offer to ask about new screenshots** is off to start.
Switch it on and each Steam screenshot brings a small notice for five seconds that reads **Ask about
this screenshot**. Tap it and open bonsAI from the list, and the picture is already attached. This
switch needs **Screenshots and game logs**. While that is off, the switch is greyed and says so.
Steam's parental controls keep it off too.

Even without that switch, bonsAI offers the picture you just took. For two minutes after a Steam
screenshot, a chip that reads **Attach the screenshot you just took** takes the place of the
suggestion chips. Press **A** on it to attach the picture. It also needs **Screenshots and game logs**.

**Performance and battery:** ask about frame rate or battery life and the answer gives numbers you
can set yourself in the Deck's Performance menu — a power limit in watts, a frame cap, a refresh
rate. bonsAI never changes these for you.

**Search:** the **Search** tab has one find box for your chats, the game notes, your own notes,
bonsAI's own settings and Steam's own settings. Type a few words, like "brightness", and pick a
setting to jump straight to it. The game row at the top narrows everything to one game. Before you
pick a word, the tab lists the notes you kept, each with an on and off switch. No AI is needed for
this.

### While you wait

Before the first words arrive, one line says what bonsAI is doing: **Looking in your game notes**,
**Reading the log**, **Waking the AI**, **Reading the notes** or **Reading your question**. Where it can,
it adds how long is left, such as "about 17 s left", from how long your earlier questions took. When it
takes longer than that, it says "longer than usual". The very first time there is nothing to go by, and
it says waking the AI takes a minute or two. The time is only for the wait before the first words, not
for the whole answer.

Then the words appear as they're written. You can stop an answer partway. If you close the menu, the
answer keeps going, and a **Reply ready** popup shows its first lines when it's done.

### Long answers

A long finished answer folds to its start and a **Show the rest** button. Press it for the rest, and
**Show less** to fold it again. A new answer stays whole until you press something and then pause, so
it does not fold while you are reading it. Warnings are never folded. Folding only hides words on screen. It does
not make the answer shorter, and **Copy** still takes all of it.

### Did it work?

After an answer about a boss you named, bonsAI asks once how it went. The next time you open bonsAI, at least
five minutes after the answer, two buttons take the place of the suggestions: **I beat** (with the
boss's name) and **Still stuck**.

- **I beat …** marks the answer **Worked for you**, counts it as **Helpful** and closes its list of steps.
- **Still stuck** asks which step goes wrong, if the answer had steps, and then asks the AI for another
  way past it.

It only asks when the answer used a boss note from the game notes. Without the notes it never asks.

### What am I missing?

While a game runs and you still have achievements to get, the game's name in the question box is a
button. Press it and the **Search** tab lists what you are missing, with Steam's own words for each,
and, where Steam says, how far along you are or how many players have it. Hidden ones sit under one line and stay covered
until you press each one (they show openly if **Hide spoilers until I tap** is off). Press an
achievement and bonsAI asks the AI how to get it. **B** goes back.

It lists only what is still missing, not the ones you have. The pictures load only while **Internet
downloads** is on. Otherwise you see a small trophy.

### Under each answer

- **Helpful** / **Not really** — saved in a small file on your Deck and never sent anywhere.
  **Not really** also asks **What went wrong?** with five choices: **Bad info**, **Wrong game or
  topic**, **Spoiled it**, **Too long** and **Too short**. Pick one and bonsAI asks again with that
  fix. If the answer used a library note, three more choices follow: **Wrong tip**, **Outdated**
  and **Wrong edition**. They make that note rank lower for similar questions later. **Undo** takes
  it back.
- **Suggest as a tip** — turns a good answer into a proposed library note. It saves a small file in
  the `bonsAI_logs` folder on your Desktop and shows a link for sending it in. It needs the **Save
  files to Desktop** permission. Nothing is sent from the Deck.
- **Copy** (in the answer's bottom-right corner), and **retry** on your question to ask it again.
- **Show details** — which model answered, which notes it used and where they came from, and the
  rest of the chat's history.

**Underlined words:** some games have words the game never explains, such as "kiting". In an
answer, the first time one of them shows up, it is underlined. Press **A** on it for what it means.
Press **A** again and bonsAI sends a new question asking the AI to explain it further. **B** closes
it. On a touch screen, a tap shows a short meaning and a second tap shows the full one. The words
come from the knowledge library, so you need it installed, and a game it covers.

**Your own notes:** say something like "no spoilers for later biomes", or start with "remember",
and a card under the answer asks **Keep this as a note?** with **Keep**, **Edit** and **Not now**.
The **For** line under it switches the note between this game and every game. Later answers that
used your notes say **Read 1 of your notes**. Press that line to see them and to switch one off or
remove it.

### Answer language

**Answer language**, in Settings under **About**, sets the language answers are written in. It follows
Steam's language unless you change it.

### Extra answer controls

On the Developer tab, **Answer tuning** has three rows: **Answer style**, **Length** and **Thinking**.
Each starts on **Auto**, which leaves it to the button beside the microphone. Set one and it wins over
that button. Turning the Developer tab off puts all three back to **Auto**. Thinking still asks for your
yes first. You do not need these for everyday use.

## The knowledge library

AI models know a little about a lot of games, and often get details wrong. The knowledge library is a
set of notes from community wikis — bosses, areas, items, enemies — for 38 games so far, plus Deck
tips for common problems. When a question matches a note, the answer uses it and says where it came
from.

<img src="../assets/readme/knowledge-library.png" alt="The Knowledge base (offline) section of the Ollama tab" width="300">

On screen this library is called **Game notes**.

**To set it up:** switch on **Internet downloads** (in Settings, under **Permissions**). Then open the
**AI** tab, open **Game notes** and press the download button. **Use the game notes** switches itself on.
It's a small download, and after that it works offline. Press **Update** now and then to get new games.

After it installs, bonsAI offers a second, optional download (about 270 MB) that helps it find the
right note when your question uses different words from the note.

A quick everyday question uses one note at most and finds it by matching words only. A question about a
boss or a place uses up to three notes, and a crash or a detailed question up to five. Those two also
search by meaning, which is what the optional download helps with.

## Spoilers

When bonsAI coaches you through a game, anything that would give the story away — a boss's name, a
twist, an ending — is covered. Press **A** on a cover to open it. The settings are in Settings, under
**Spoilers**:

- **Hide spoilers until I tap** is on to start. Off, nothing is covered.
- **How much to hide** has three buttons. **Hide more** also covers bosses, endings and chapters, in
  every game. **Default** covers story twists and endings. **Hide less** covers nothing. Naming a
  boss in your question always shows that one.

At **Default**, a few games with almost no story to give away, such as Deep Rock Galactic or Left 4
Dead 2, open their covers by themselves. **Hide more** covers them too.

Covers stay closed in **Show details**, in the thinking steps, and in the "where are you at?" choices.
Copying an answer leaves covered parts out.

**Hide spoilers until I tap** also covers the hidden achievements in [What am I missing?](#what-am-i-missing).

Spoiler hiding does its best and will sometimes miss.

## Saved chats

The open chat's name sits at the top of the **bonsAI** tab, with "chat 2 of 5" under it. bonsAI keeps up to ten
chats for you automatically. Press **LT** or **RT** on that tab to step through them, or press the
name to see them all. At ten, **New chat** asks which chat to delete, and nothing is deleted until you
confirm in the **Delete chat** box. Cancel, or B, keeps all ten.

- The **+** beside the name starts a new chat.
- Chats name themselves after your first question. You can rename one.
- The **save** icon copies a chat to a file on your Desktop. It needs the **Save files to Desktop**
  permission.
- The **bin** deletes a chat. It asks first.

**Sum up this chat** is at the top of the **Session** tab inside **Show details**. It writes a short
card of what the AI remembers from the chat, and may suggest a better name. A long chat also sums
itself up on its own, so older parts aren't forgotten. While it works, a line at the end of the chat says
"Summing up the chat so far", then "The chat is summed up. Press to read what it kept." After a long answer
that line may stand below what you see.

## Voice input

Talk instead of typing.

1. Press the mic button on the question box. If the microphone is off, a card asks **May bonsAI use the
   microphone?** Press **Allow**. The install below also needs **Internet downloads**.
2. In Settings, under **Voice input**, pick a **Speech model** — **base.en** (the default) is more accurate;
   **tiny.en** is lighter and quicker but makes more mistakes — then press **Install voice engine**. It
   builds the speech engine on the Deck, which takes a few minutes.
3. Press the mic button and speak. Words appear as you talk, as a quick rough preview.
4. Press the mic button again to stop, or press **Ask**. The button turns amber and reads **Finishing voice input**
   for a moment while bonsAI reads the whole recording once more, then the text in the box is replaced with that
   tidier version (no repeated phrases, no lost words). With no game running this takes about two seconds. With a
   game running it takes a few seconds longer, about four or five, and a longer recording takes longer still.
   If you press **Ask** while still talking, bonsAI waits for the tidier text and asks with it, so your last words
   are never cut off. A recording stops by itself after two minutes.

Your speech is turned into text on the Deck. The recording is deleted as soon as that's done.

## Characters

In Settings, under **Characters**, you can give written answers the tone of a character — the Spy, GLaDOS
and about thirty more, or one you describe yourself. **Accent intensity** sets how strong the tone
is. It changes the words only; there are no character voices.

**Caveman** is one of the characters, under **Other** in the picker. It used to be a reply style. If you
had that style, the character is switched on for you. **Random** never picks Caveman.

At the strongest settings some characters may give wrong advice on purpose, as a joke. **Show
details** says when that's switched on.

## Where the AI runs

bonsAI doesn't contain an AI itself. It talks to **Ollama**, a free program that runs AI models.
Ollama can run on the Deck or on a PC.

The first time you open bonsAI, one screen asks which one you want. It lists what setting up on the Deck
downloads, each with its size and site; the note-search model, and the speech models with the voice engine, can be
unticked. Switch on **Internet downloads** and press **OK, install on this Deck**, or press **Use the AI on my PC**.
**Not now** leaves everything as it is. You can change your mind later on the **AI** tab.

| Where | Good for |
|---|---|
| **On the Deck** | Works anywhere, no PC needed. But the AI and your game share the same chip, so both slow down while it answers |
| **On a PC on your home network** | Much faster, especially with a graphics card. The PC has to be on |

**On the Deck:** on the **AI** tab, under **AI and models**, make sure **Run the AI on this Deck** is on (it
starts on) and press **Install Ollama**. Say yes when it offers the starter set. **Start the AI with the
Deck** starts it each time the Deck turns on, so the first answer comes sooner. Later, the same button
reads **Update the AI**.

**On a PC:** see the next section.

**Waiting and memory** on the AI tab holds two things. **Set my own wait limits** lets you change how
long bonsAI waits before warning you that an answer is slow and before giving up. Off, it warns
after 60 seconds and gives up after 3 minutes.

**Keep the AI ready** sets how long the AI stays in memory after an answer. It starts at 5 minutes.
Longer means the next answer starts sooner. While a game runs, the Deck's own AI is let go about a
minute after each answer, and at once when a game starts.

**The memory bar:** with the AI on the Deck, a bar under that slider shows what the AI is holding,
such as **AI in memory: 5.9 GB**, or **Nothing loaded**. It also shows the Deck's whole memory in three
parts: bonsAI's AI, everything else, and free. Press **A** on the bar to let the AI go and free the
memory. The next answer then starts about 8 seconds slower. While an answer is being written, **A**
lets nothing go, and the AI is let go when the answer finishes. With the AI on a PC, the bar is not
drawn.

## Running the AI on a PC

1. Install [Ollama](https://ollama.com/download) on the PC.
2. Download a model on the PC. In a terminal: `ollama pull gemma4:e2b-it-qat` (the same starter model the
   Deck uses), or pick a bigger one if your graphics card has room.
3. Let Ollama accept connections from your network. Set the setting `OLLAMA_HOST` to `0.0.0.0`
   and restart Ollama, then allow port **11434** through the PC's firewall.
   [Troubleshooting](troubleshooting.md#2-network--communication-the-bridge) has the steps for each
   system.
4. Find the PC's address on your network, such as `192.168.1.20`.
5. On the Deck, on the **AI** tab: make sure **Run the AI on this Deck** is off, type
   `192.168.1.20` (with your PC's address, no `http://` and no port) into **PC address**, and press **Test
   connection**.

**Save current PC address as quick host** keeps up to four addresses, so you can switch between PCs
with one press.

bonsAI doesn't run on the Steam Frame headset. To use it alongside one, run bonsAI on a Steam Deck on
the same network and point it at the PC that streams your Frame games.

## AI models and licences

![The AI models window: filters, license labels, sizes and how well each model fits the Deck](../assets/readme/ai-models.png)

**AI models**, on the AI tab under **AI and models**, shows models you can download. **Fits this Deck** (on to start)
leaves out models that are slow or too big for a Deck. **Open source only** dims models whose licence
is not open source, and never hides one. **Pick a word or type a name** narrows the list by a word
such as "chat" or "pictures". **Install
the starter set** gets the recommended set in one press: the answer model gemma4:e2b-it-qat, the note-search model nomic-embed-text and the speech models tiny.en and base.en.
You can also type a model's name by hand, including one from hf.co (Hugging Face), such as `hf.co/someone/model:Q4_K_M`.
bonsAI shows where the model comes from and asks first.

The same box has **Try order for** Text and Pictures. It sets which installed model bonsAI tries
first, and **Reset order** puts it back to automatic.

The model policy decides which licenses are allowed:

| Policy | What it allows |
|---|---|
| **Open source only** | Models under open source licenses (Apache 2.0 or MIT), such as Qwen 3, Gemma 4, Granite and gpt-oss. The default, and the recommended one |
| **Also try open-weight models** | Also models whose weights are public but whose license is the maker's own, such as Llama, Gemma 3 and older |
| **Any installed model** | Every model you have installed, also ones bonsAI does not know. Turn on **Use models bonsAI does not know** under **Advanced**. That turns **Open source only** off. |

The middle level also uses **community copies**: models someone put on Ollama's site or on hf.co under their own name, such as
`hf.co/someone/qwen3-4b-gguf`. bonsAI goes by the name only. It cannot check who made a copy, what is inside it, or what
licence it has, and that licence may differ from the original model's. **Open source only** never uses a community copy.
A copy whose name does not start like a model bonsAI knows is used only at **Any installed model**.

The starter model, Gemma 4 (gemma4:e2b-it-qat), is open source (Apache 2.0). Two small Qwen models are not: Qwen 2.5 VL 3B and Qwen 2.5 3B carry the Qwen Research license (research use only), so neither is open source and **Open source only** neither lists nor tries them; they show up once you allow open-weight models. These labels were checked on
2026-09-29; they're a guide, not legal advice. The full list is in
[troubleshooting](troubleshooting.md#model-licenses-and-the-levels).

## Permissions

<img src="../assets/readme/permissions.png" alt="The Permissions tab, top half" width="300"> <img src="../assets/readme/permissions-2.png" alt="The Permissions tab, bottom half" width="300">

Everything that reaches outside the chat is off until you switch it on. The switches are in Settings,
under **Permissions**. Questions to an AI on a PC on your home network are not blocked by them.

| Permission | What it allows |
|---|---|
| **Screenshots and game logs** | One switch for two things: attaching screenshots, and adding bits of the game's logs to troubleshooting questions |
| **Save files to Desktop** | Saving chats, notes and logs to a `bonsAI_logs` folder on the Desktop |
| **Microphone** | Using the mic button |
| **Internet downloads** | Installing Ollama, AI models, the game notes and the voice engine. bonsAI tells you where each download comes from before it starts |

**The card that asks on the spot:** you do not have to go looking for a switch. When something needs one,
a small card asks there and then. **Allow** turns the switch on and carries on with what you were doing.

- A crash question with a game running: **May bonsAI read this game's log and screenshots?** **Allow**
  sends your question with the log. **Not now** sends it without the log, and bonsAI stops asking about
  logs. **B** puts your words back in the box.
- The mic button: it asks for the microphone, then listens.
- The list of screenshots: it asks, then loads your pictures.
- Saving a note to the Desktop: it asks, then opens the save box.
- A download: the download box offers to turn **Internet downloads** on.

The card never turns a switch on by itself, and it does not appear under Steam's parental controls.

## The parental lock

When Steam reports that parental controls are on, bonsAI switches off its higher-impact permissions —
saving files, screenshots and game logs, the microphone and downloads — and grays them out.

Be clear about what that doesn't do:

- **It doesn't filter what the AI says.**
- It's a guard rail, not a security barrier. It knows only what Steam tells it; if that signal fails,
  your permissions stay as you set them.
- It isn't a playtime limit or a game blocker, it has no PIN of its own, and it covers bonsAI only.

## Starting fresh

Both of these are in Settings, under **Reset and developer**, next to the **Show Developer tab** switch.

**Clear cache...** clears what's on screen right now — the question box, the current
answer and the open chat — so your next question starts fresh. It doesn't touch your settings,
models or files.

**Clear all data...** puts bonsAI back to how it was when first installed: chats,
settings and permissions. **If the AI runs on the Deck, it also deletes the models you downloaded and
Ollama itself**, which can be several GB. Both ask first.

Removing bonsAI from Decky doesn't erase its saved data, and that includes the notes it remembers
about what you have already seen, such as the first-run popups. To start completely fresh, use
**Clear all data...** first, then remove bonsAI from Decky. [More on this](troubleshooting.md#1b-uninstall-vs-clear-all-data-settings).

## Known problems

- Rarely, the D-pad may stop moving in the panel. Close and reopen the Quick Access Menu. If that does
  not help, reload the plugin from Decky's settings. Restarting the Deck always clears it.
- On the Settings tab, after opening several sections and walking with the D-pad, the ring can skip a
  control. Closing and reopening the menu puts it right.
- Rarely, after you touch the screen, a faded second copy of the tab bar shows over the suggestion
  chips for a moment. The plugin hides it again by itself.
- The kids lock (Steam's parental controls turning bonsAI's high-impact permissions off) has not yet
  been checked on a child account.
- The first answer after installing the AI on the Deck takes a minute or two while the model loads. The
  panel says so.
- With a game running, the panel can update more slowly while an answer arrives, and very long answers
  can dip further. With the AI on a PC it stays smooth in our tests.
- Answers come from a small AI model on your Deck or PC. They can be wrong, can repeat wording from an
  earlier answer, and questions that aren't about a game can pick up game notes.
- Once, with a game running and the AI on the Deck itself, Steam's screen stopped responding a few
  minutes after an answer; restarting the Deck cleared it.

Found something else? [Open an issue on GitHub](https://github.com/qd313/bonsAI/issues).

## Words used here

| Word | What it means |
|---|---|
| **Quick Access Menu** | The panel the `...` button opens. Decky and bonsAI live here |
| **Decky Loader** | A free add-on that puts plugins like bonsAI into the Quick Access Menu |
| **Ollama** | A free program that runs AI models, on the Deck or a PC |
| **Model** | The AI that actually writes the answers. Bigger models are smarter but slower |
| **Home network** | The Wi-Fi or wired network your Deck and PC share |
| **PC address** | Where bonsAI finds Ollama on a PC, such as `192.168.1.20` (just the address; bonsAI adds Ollama's port, 11434) |
