# bonsAI Troubleshooting

Fixes for problems you may meet while using bonsAI. It is written for players first. Notes for people who build the plugin are in the last section.

- First time? Start with the [README](../README.md).
- How to use bonsAI: [guide.md](guide.md).
- Building and deploying the plugin: [development.md](development.md).
- What is planned: [roadmap.md](roadmap.md).

Words in **bold** are labels you see on screen. The tabs are Search, bonsAI, AI and Settings. A Developer tab appears when you turn it on (**Show Developer tab**, in Settings under **Reset and developer**).

---

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [The AI is slow or will not start](#the-ai-is-slow-or-will-not-start)
  - [AI answers are slow (the AI runs on the processor)](#ai-answers-are-slow-the-ai-runs-on-the-processor)
  - [The first question after a game starts takes a few seconds longer](#the-first-question-after-a-game-starts-takes-a-few-seconds-longer)
  - ["Not enough free memory to start the AI, and asking anyway may freeze the Deck."](#not-enough-free-memory-to-start-the-ai-and-asking-anyway-may-freeze-the-deck)
  - [Free the AI's memory by hand](#free-the-ais-memory-by-hand)
- [2. Network & Communication (The Bridge)](#2-network--communication-the-bridge)
  - ["Connection refused" or a timeout](#connection-refused-or-a-timeout)
  - [Find Ollama on LAN (mDNS — optional)](#find-ollama-on-lan-mdns--optional)
  - [On-device Ollama (localhost): Test connection fails after a restart](#on-device-ollama-localhost-test-connection-fails-after-a-restart)
- [Models](#models)
  - [Starter set: Install the starter set](#starter-set-install-the-starter-set)
  - [The AI models box and the order models are tried in](#the-ai-models-box-and-the-order-models-are-tried-in)
  - [Model licenses and the levels](#model-licenses-and-the-levels)
  - [Ollama HTTP 404 with Gemma or another model](#ollama-http-404-with-gemma-or-another-model)
- [Permissions](#permissions)
  - [A card asks for a permission](#a-card-asks-for-a-permission)
  - [A download will not start](#a-download-will-not-start)
  - [Permissions grayed out (parental lock)](#permissions-grayed-out-parental-lock)
  - [Game logs on troubleshooting questions](#game-logs-on-troubleshooting-questions)
- [Knowledge base](#knowledge-base)
  - [Download, update and remove](#download-update-and-remove)
  - [Better search: Keyword + meaning](#better-search-keyword--meaning)
  - [A troubleshooting question attaches no tips](#a-troubleshooting-question-attaches-no-tips)
  - [The download fails](#the-download-fails)
- [Voice input (speech to text)](#voice-input-speech-to-text)
  - [Set it up](#set-it-up)
  - [Problems](#problems)
- [Screenshots](#screenshots)
  - [Common failures](#common-failures)
- [While an answer is being written](#while-an-answer-is-being-written)
- [Settings that change how answers look](#settings-that-change-how-answers-look)
  - [How long answers are](#how-long-answers-are)
  - [Only the start of an answer shows](#only-the-start-of-an-answer-shows)
  - [Answer language](#answer-language)
  - [Slow-reply warning and timeout](#slow-reply-warning-and-timeout)
  - [Characters (character tone)](#characters-character-tone)
- [Something new is missing](#something-new-is-missing)
  - [The game's name is not a button](#the-games-name-is-not-a-button)
  - [bonsAI never asks "Did it work?"](#bonsai-never-asks-did-it-work)
  - [No suggestions above the question box](#no-suggestions-above-the-question-box)
  - [No time left on the waiting line](#no-time-left-on-the-waiting-line)
- [Notes and logs on your Desktop](#notes-and-logs-on-your-desktop)
  - [Save a chat answer as a note](#save-a-chat-answer-as-a-note)
  - [Optional logs (Developer tab)](#optional-logs-developer-tab)
  - [The folder was renamed](#the-folder-was-renamed)
  - [Save failed, or a permission error](#save-failed-or-a-permission-error)
- [Typing special words in the question box](#typing-special-words-in-the-question-box)
  - ["Sanitizer blocked my prompt"](#sanitizer-blocked-my-prompt)
  - [Turn input cleaning off or on again](#turn-input-cleaning-off-or-on-again)
- [Performance numbers are suggestions only](#performance-numbers-are-suggestions-only)
- [1b. Uninstall vs “Clear all data” (Settings)](#1b-uninstall-vs-clear-all-data-settings)
- [5. bonsai shortcut setup](#5-bonsai-shortcut-setup)
  - [Pro tip: global quick-launch (Steam Input macro)](#pro-tip-global-quick-launch-steam-input-macro)
- [For builders](#for-builders)
  - [3. Build & Deploy (`scripts/build.ps1` / `scripts/setup-dev.ps1`)](#3-build--deploy-scriptsbuildps1--scriptssetup-devps1)
  - [`TypeError: Failed to fetch` in the plugin](#typeerror-failed-to-fetch-in-the-plugin)
  - [The knowledge base: test one you built](#the-knowledge-base-test-one-you-built)
  - [Voice: raising the pinned image](#voice-raising-the-pinned-image)
  - [Steam Input jump (Developer tab)](#steam-input-jump-developer-tab)
  - [Search packs (extra words for the Search tab)](#search-packs-extra-words-for-the-search-tab)
  - [Decky Plugin Studio (dev tooling)](#decky-plugin-studio-dev-tooling)
  - [GitHub Actions: `validate-mcp` fails](#github-actions-validate-mcp-fails)
<!-- /toc -->

## The AI is slow or will not start

### AI answers are slow (the AI runs on the processor)
This is for a PC that runs Ollama for your Deck.

**What you see:** An answer takes 15 to 60 seconds. Task Manager on the PC shows high CPU use and 0% GPU use.
**Why:** Ollama could not use the graphics card. It fell back to the processor and system memory.

#### Fix A: Windows first, Bazzite second
Pick the path for your PC.

1. **Windows (try this first):**
   - Set `HSA_OVERRIDE_GFX_VERSION` if your GPU needs it. For an RX 9070 XT, `12.0.1` is a known-good example.
   - Restart Ollama hard: quit the tray app, end `ollama.exe`, start it again.
   - Check that it answers:
     ```bash
     curl -sS -m 5 http://127.0.0.1:11434/api/tags
     ```

2. **Bazzite (a container with ROCm):**
   - Run:
     ```bash
     podman run -d \
       --restart always \
       --device /dev/kfd \
       --device /dev/dri \
       --security-opt label=disable \
       --group-add keep-groups \
       -e HSA_OVERRIDE_GFX_VERSION="12.0.1" \
       -e GPU_MAX_HW_QUEUES=1 \
       -v ollama:/root/.ollama \
       -p 11434:11434 \
       --name ollama \
       docker.io/ollama/ollama:rocm
     ```
   - Check the container and the API:
     ```bash
     podman ps
     curl -sS -m 5 http://127.0.0.1:11434/api/tags
     ```

Notes:
- `HSA_OVERRIDE_GFX_VERSION` depends on your card and driver. `12.0.1` is one card's value, not a rule.
- `GPU_MAX_HW_QUEUES=1` is optional. It can make things steadier.
- `/dev/kfd` and `/dev/dri` are needed to pass an AMD card through to the container.

#### Fix B: The graphics memory is full
If setup is right and answers are still slow, a game or another program may be using the graphics memory. That can push Ollama back onto the processor.
- Try a smaller model first (for example `ollama run phi3:latest`), then work up.

#### Fix C: Windows Vulkan fallback
If Windows still uses the processor after Fix A:
1. Open Windows **Environment Variables**.
2. Add a new user variable: `OLLAMA_VULKAN=1`.
3. Remove old or conflicting ROCm override values.
4. Restart Ollama hard and test again.

### The first question after a game starts takes a few seconds longer
**What you see:** The first question you ask after starting a game is slower to begin.
**Why:** The AI is let go when a game starts, so the game gets its memory. The next question after that takes a few seconds longer to start, because the AI has to load again. This applies to the Deck's own AI only. An AI on a PC is left alone.

### "Not enough free memory to start the AI, and asking anyway may freeze the Deck."
**What you see:** This sentence instead of an answer. Under it is a bar that shows how much too big the AI is for the room left, with a line such as "Too big by 1.2 GB: needs 5.7, room for 4.5." There is also an **Ask anyway** button.
**Why:** Loading the AI would leave the Deck too little free memory, so bonsAI loaded nothing.
- **Fix:** Close the game, pick a smaller model (**AI models**, on the **AI** tab), or use the AI on a PC. **Ask anyway** loads the AI once regardless, and the Deck may freeze. It asks the same question, with its picture if it had one.

### Free the AI's memory by hand
**Where:** on the **AI** tab, under **Waiting and memory**.
- **Keep the AI ready** sets how long the AI stays in memory after an answer. It has 13 stops, from 0 up to 4 hours. The default is 5 minutes. A longer time means the next answer starts sooner.
- While a game runs, the Deck's own AI is let go about a minute after each answer, and at once when a game starts.
- **AI in memory** is a bar under the slider. It shows how much memory the AI holds now, or "Nothing loaded". It is drawn only while **Run the AI on this Deck** is on. Press A on it to let the AI go. The next answer then takes longer to start.
- While an answer is being written, A on the bar lets nothing go. The line says "The AI is answering. It will be let go when it finishes."

## 2. Network & Communication (The Bridge)

This section is for an AI that runs on a PC (**Run the AI on this Deck** is off).

### "Connection refused" or a timeout
**What you see:** **Test connection** says the PC cannot be reached, or the plugin log shows a failure to reach the PC's address.

**Fixes, in order:**
1. **The PC must listen on the network.** On the PC that runs Ollama, set `OLLAMA_HOST=0.0.0.0`. Or use the Ollama app's option to expose it on the network, if your platform has one. The Deck then reaches TCP port **11434**. Restart Ollama after the change.
2. **Open the firewall.** In Windows Defender Firewall: Inbound Rules → New Rule → Port → **TCP 11434** → Allow.
3. **Check from the Deck.** In a terminal on the Deck (Konsole, or over SSH), run this:
   ```bash
   curl -sS -m 5 http://[PC_IP]:11434/api/tags
   ```
4. **Install the models on the PC.** On the PC, run `ollama pull <model>` for each model you want, for example `ollama pull gemma4:e2b-it-qat` (the starter model, which reads text and pictures). The Deck only talks to Ollama. It does not put models on the PC.

**PC address:** Type only the address, such as `192.168.1.20`. bonsAI adds Ollama's usual port, 11434, if you leave it out.

### Find Ollama on LAN (mDNS — optional)

With the AI on a PC, the **AI** tab has a **Find LAN** button, under **AI and models**, beside **Test connection**. It looks for **`_ollama._tcp`** services on your home network. It uses **mDNS only** (Bonjour or Avahi). It does not scan IP addresses or other ports. A PC it finds is listed under **Found on LAN (mDNS)** with **Use** and **Save** buttons.

Stock Ollama on Linux and Windows often does not announce itself until you set that up. Example for a Fedora or Bazzite PC (change the paths for yours):

```ini
# /etc/avahi/services/ollama.service
<?xml version="1.0" standalone='no'?>
<!DOCTYPE service-group SYSTEM "avahi-service.dtd">
<service-group>
  <name replace-wildcards="yes">Ollama on %h</name>
  <service>
    <type>_ollama._tcp</type>
    <port>11434</port>
  </service>
</service-group>
```

Then run `sudo systemctl restart avahi-daemon`, and make sure `OLLAMA_HOST=0.0.0.0` and the firewall rule for **TCP 11434** are set as above. Typing the **PC address** by hand always works if mDNS finds nothing.

### On-device Ollama (localhost): Test connection fails after a restart

**What you see:** Right after a full reboot, **Test connection** fails for **127.0.0.1:11434**, even though models were installed before.

**Why:** After a boot the `ollama` service can sit idle until it is first used. Nothing listens on port 11434 until it starts.

**What bonsAI does:** When the test points at the Deck itself (**Run the AI on this Deck** is on, or you typed `127.0.0.1` as the address), a failed first check makes bonsAI try to wake Ollama (`systemctl --user try-restart`, then `start`, then `ollama serve` if needed). Then it tests once more. Wait a minute after a boot before you decide Ollama is broken.

**Fix for good:** Turn on **Start the AI with the Deck** (on the **AI** tab, under **AI and models**). It starts the AI when the Deck starts.

**The connection line:** With **Run the AI on this Deck** on, opening the **AI** tab quietly checks the local AI. The line reads "Connected to this Deck's AI" with the version and the model count, or "Not reachable: Test again". Press A on it to check again.

**Keeping Ollama and models up to date:**
- **Update the AI** (**Install Ollama** on a Deck with no AI yet, **Repair the AI** while the installed one does not answer: it is stopped and started again, and your models stay) runs Ollama's official installer again, then pulls each model you already have. A model is downloaded only if its files changed upstream.
- While it runs, the buttons give way to one card. It says what is downloading, how far it has got and from which sites. **Cancel** is at its top right. A Cancel in the first half second after the press is ignored, so a double press cannot start the job and stop it.
- If you fold the section shut, scroll away or open another tab, a bar at the bottom of the panel shows the same job with its own **Cancel**. Press **Down** to the bottom of any tab to reach it, then A. Only A on a **Cancel** stops a job. X does not.
- The raw installer lines are not shown on the tab. They are in the plugin's log.

**Symptom:** `ollama pull` fails with `open /home/deck/.ollama/id_ed25519: no such file or directory`. This often follows **Clear all data**.
**Fix:** Tap **Install Ollama** on the **AI** tab (it sets up `~/.ollama` again), or run `ollama serve` once in Konsole before you pull again.

**When bonsAI goes online:** It reaches `registry.ollama.ai` only when you ask for something that needs it, such as checking a model name you typed or reading model sizes. There is no background sync. bonsAI does not download a model list from GitHub.

**Your saved PC address:** While **Run the AI on this Deck** is on, Ask uses `127.0.0.1:11434` and leaves the **PC address** you saved alone. Turn the switch off and your PC address is back.

## Models

### Starter set: Install the starter set
**What it is:** The AI models bonsAI suggests for a Deck. You get them from the box that opens after the first **Install Ollama** on a Deck with no models (the **Starter models** tick, on to begin with; **Cancel** there downloads nothing), or any time from the **AI** tab: under **AI and models**, press **AI models**, then **Install the starter set**.
- The answer model `gemma4:e2b-it-qat`. It reads text and pictures and is under Apache 2.0, so it counts as open source.
- The note-search model `nomic-embed-text`.
- The speech models `tiny.en` and `base.en`, and the voice engine.

A box lists where each download comes from and its size before anything starts. It says "About 5.3 GB in all". With Ollama itself it is about 6.9 GB. Anything you left out on the first-time setup stays out. The voice engine downloads even with the microphone permission off. **Internet downloads** must be on (in Settings, under **Permissions**).

`qwen2.5vl:3b` and `qwen2.5:3b` are not open source (Qwen's research-only licence). See [Model licenses and the levels](#model-licenses-and-the-levels).

### The AI models box and the order models are tried in
**Open it:** on the **AI** tab, under **AI and models**, press **AI models**. The button shows your licence level beside its name.

**What is in the box:**
- A line of filters: **Fits this Deck**, **Open source only** and **Pick a word or type a name**. A on the last one opens the rest. **Type a name** lets you pull any model by its exact name.
- An **Advanced ›** link on the title line.
- A **Text / Pictures** switch. It picks which order you are looking at. Each installed model's row shows its place with small up and down buttons.

**Rules:**
- A change to the order is saved at once. **Cancel does not undo it.** **Reset order** asks first, then goes back to the automatic order. The licence filter and the **Advanced** switches wait for **Done**.
- The order holds up to 16 models. With no saved order, bonsAI starts from its own list (the starter model first) and adds what is installed.
- A model hidden by a filter keeps its place. One quiet line says how many are hidden.
- With the AI on a PC, the places belong to the PC's installed models. They are listed in an **On the PC** group below the Deck's rows. **Pull** and **Remove** still act on this Deck only. The filters apply to that group too.
- With the AI on the Deck and no model that can answer, **Install the starter set** stands in the row where the order would be.
- If a pull finishes, the model is added to the order (at the bottom, or at the top for a big model when big models are allowed). If you remove a model in bonsAI, it leaves the saved order.
- When every model in your order fails, bonsAI may try up to five other installed models, the ones your licence level allows, with the least safe last.

**Big models:** **Allow high-VRAM models in routing** is under **Advanced**. Off: a big model keeps its place but is marked **Skipped: too big**, because Ask passes over it. On: big models you pull from now on go to the top of the order. Models already installed keep the place they had.

### Model licenses and the levels

bonsAI sorts models by family name. Where the licence depends on size, it also reads the size in the tag. It goes by the name only. This is a guide, not legal advice. Families were checked on 2026-09-29 against each model's Ollama page and its maker's model card on Hugging Face. The exact tags in the table's last notes were checked on 2026-11-17.

The three levels:
- **Open source only**. It is the default, and the recommended one.
- **Also open-weight models**.
- **Any installed model**: every model you have installed, also ones bonsAI does not know. Turn on **Use models bonsAI does not know** under **Advanced**. That turns **Open source only** off.

In the AI models box, the **Open source only** switch moves between the first two levels. A model outside your level is dimmed, never hidden. **Advanced** has a **Read model policy (README)…** button that opens the guide's [AI models and licences](guide.md#ai-models-and-licences) section.

| Model | License | Level |
|---|---|---|
| Qwen 3, Qwen 3.5, Qwen 3-VL, Qwen 2.5 (0.5b, 1.5b, 7b, 14b, 32b), Qwen 2.5 coder (all but 3b), Qwen 2.5 VL 7b and 32b, Qwen 2 (all but 72b) | Apache 2.0 | Open source |
| Qwen 2.5 VL 3b, Qwen 2.5 3b | Qwen Research on Qwen's cards (Ollama's qwen2.5vl page lists Apache 2.0) | Open-weight (not open source) |
| Qwen 2.5 72b, Qwen 2.5 VL 72b, Qwen 2.5 coder 3b, Qwen 2 72b | Qwen's own licenses | Open-weight |
| Qwen 1.5 (`qwen`) | Tongyi Qianwen licenses | Open-weight |
| Gemma 4 | Apache 2.0 | Open source |
| Gemma, Gemma 2, Gemma 3 | Gemma Terms of Use | Open-weight |
| Granite | Apache 2.0 | Open source |
| gpt-oss | Apache 2.0 | Open source |
| Phi, Phi 3, TinyLlama, OpenChat | MIT or Apache 2.0 | Open source |
| llava 7b, 34b | Apache 2.0 (Mistral or Yi based) | Open source |
| llava 13b, llava-llama3 | Llama 2 / Llama 3 license | Open-weight |
| llava-phi3 | No license stated on Ollama or the maker's card. Its base, Phi 3, is MIT | Open source, unconfirmed |
| Vicuna, orca-mini | Llama 1 / Llama 2 license, or CC BY-NC-SA | Open-weight |
| Llama 2, 3, 3.2 (and vision) | Meta's Llama licenses | Open-weight |
| `mistral:7b`, `deepseek-r1:1.5b`, `deepseek-r1:7b`, `smollm2:1.7b`, `moondream` (the three tags `moondream`, `moondream:latest`, `moondream:1.8b`) | Apache 2.0 (Mistral, SmolLM2, Moondream) or MIT (DeepSeek R1), read on each tag's own Ollama page. Only Ollama's own library names count, not a copy | Open source |
| Every other size of Mistral, Mixtral, Yi, InternVL, InternLM | Apache 2.0 for the versions checked, but these families have other licenses at other sizes | Open-weight (kept cautious) |
| Every other size of DeepSeek | MIT for R1. The 8b and 70b distills are built on Llama. DeepSeek Coder has its own license | Open-weight (kept cautious) |
| LFM (Liquid) | LFM Open License v1.0 | Open-weight |
| Nous Hermes, Dolphin | Follow the base model: Apache 2.0 or a Llama license | Open-weight |
| SOLAR | CC BY-NC 4.0 (non-commercial) | Open-weight |
| MiniCPM and any other name bonsAI does not know | The maker's own license | Any installed (needs the switch under Advanced) |
| A community copy: a name with an owner or `hf.co` in front, such as `someone/mistral:7b` or `hf.co/someone/qwen3-4b-gguf` | The copier's own license. bonsAI goes by the name only and does not check it. It may differ from the original model's | Open-weight if the name starts like a family above, otherwise Any installed. Never Open source |

### Ollama HTTP 404 with Gemma or another model
**What you see:** Ask fails with **HTTP 404** for a model you thought you had installed.

**Why:** Ollama needs the **exact tag**. A tag such as `gemma4:4b` is not in Ollama's public library. These tags are: `gemma4:e2b-it-qat` (the starter model), `gemma4:e2b` (used when the QAT tag is missing from the registry), `gemma4:e4b-it-qat`, `gemma4:12b-it-qat` and `gemma4:latest` (the same as `gemma4:e4b`, and bigger).

**Fix:** Pull the model from the AI models box. Pick it from the list, or use **Type a name** and give the exact tag. Gemma 4 tags work at **Open source only**. Gemma 3 and older need **Also open-weight models**.

**Checks:**
1. List what is installed: `curl -s http://127.0.0.1:11434/api/tags` (or your PC's address).
2. Make sure the tag you use is in the list, for example `gemma4:e2b-it-qat`.
3. Open source only allows models with an open-source licence (Apache 2.0 or MIT). Gemma 4 counts. Gemma 3 and older do not.

## Permissions

The switches are in Settings, under **Permissions**. That section opens with: "Everything here starts off until you turn it on." AI questions to a PC on your home network are not blocked by these switches. It has four switches:

| Switch | What it allows |
|---|---|
| **Screenshots and game logs** | "Lets bonsAI attach them to your questions for the AI." |
| **Save files to Desktop** | "Saves notes and logs in the folder bonsAI_logs." |
| **Microphone** | "You speak your question. The sound stays on this Deck and is never saved." |
| **Internet downloads** | "Lets bonsAI download the AI, its models and the knowledge base. Off: nothing downloads." |

Opening a link or a Steam settings page needs no permission.

### A card asks for a permission
**What you see:** A small card with **Allow** and **Not now** when you ask about a crash, press the mic button, open the list of screenshots or save a note to the Desktop.
**What it does:** **Allow** turns the switch on and carries on with what you were doing. **Not now** leaves it off. On the crash question, **Not now** sends your question without the log, and bonsAI stops asking about logs. You can change any switch later in Settings, under **Permissions**.
**If no card shows:** The permission may be on already. Under Steam's parental controls there is no card. The crash card only comes for a question you type while a game is running.

**After an upgrade:** If your `settings.json` is from before the switches existed, bonsAI treats **Screenshots and game logs** and **Save files to Desktop** as on until you save from the Permissions section. **Microphone** and **Internet downloads** stay off until you turn them on yourself.

### A download will not start
**What you see:** A message that internet downloads are off.
**Fix:** In Settings, under **Permissions**, turn on **Internet downloads**. This covers Ollama, models, the knowledge base and the voice engine. The first download box can also offer to turn it on for you. A Steam parental lock turns it off too (next entry).

### Permissions grayed out (parental lock)
**What you see:** Every switch is off and grayed out. A banner reads "Parental controls active: every switch here is off. Ask still works with your local AI. The switches come back when Steam unlocks. bonsAI does not filter what the AI says."

**Why:** Steam reports that parental controls are locked on the signed-in account. bonsAI then keeps every permission off for that session, including file saves, screenshots and game logs, the microphone and downloads. Ask with a local or home-network Ollama and the offline knowledge base still work.

**Fix:** Unlock parental controls in **Steam**. bonsAI has no PIN of its own. When Steam reports unlocked, the switches go back to your saved settings by themselves.

**What it cannot do:** bonsAI does not filter what the AI says. This is a guardrail, not a security wall. If Steam does not report a lock (or the check fails), permissions stay as you set them.

### Game logs on troubleshooting questions
With **Screenshots and game logs** on, a troubleshooting question about a game attaches a short piece of that game's Steam and Proton logs (the error lines, under 4 KB). There is no separate switch for it. Only the standard Steam log places for that one game are read.

## Knowledge base

Notes and tips kept on the Deck for game help and troubleshooting. It is small, a few megabytes. How it is built and searched: [knowledge-base.md](knowledge-base.md).

### Download, update and remove
1. On the **AI** tab, under **Knowledge base**, press the download button. A box lists where the download comes from first. Then a **Choose download location** box offers **Not now**, **Internal storage** and, with a microSD card in, **SD card**. No Ask text is uploaded.
2. While it downloads, one card shows the progress and **Cancel**. Stay on Wi‑Fi. When it ends, the section reads "Installed — version …" with the place on disk.
3. **Use the knowledge base** turns on by itself after an install. Turning it on by hand does not start a download.
4. Once installed, the same button reads **Update**. It checks for a newer version ("Checking for a newer version…") and says "Already up to date" or that a newer version is downloading.
5. **Remove** asks first. Then it deletes the knowledge base and turns the switch off.

A game that has notes in the knowledge base gets suggestion chips of its own, mixed in with the usual ones. With **Use the knowledge base** off, none of them come from the notes.

**Lowered notes:** If you tap a thumbs-down on notes, a **Lowered notes: N** row appears under the buttons. **Clear** asks first, then takes every mark back.

**What you see:** A notice that the knowledge base is unavailable (once per session) when the switch is on but nothing is installed. No notes are used until you download the knowledge base or turn the switch off.

**Clear all data** also removes the installed knowledge base.

### Better search: Keyword + meaning
The optional model `nomic-embed-text` lets bonsAI search the notes by meaning as well as by keyword. Without it, **Keyword search** still works. bonsAI offers the model and asks first. It never pulls it by itself and never blocks an Ask.

Press **Show details** under an answer to see which search ran. The line says **Keyword + meaning**, **Keyword search**, **Keyword search (embed unavailable)** or **Keyword search (hybrid disabled)**. With troubleshooting tips it also says **Source: shared troubleshooting tips**.

#### Show details says "Keyword search (embed unavailable)" and `nomic-embed-text` is installed
**Why:** Either the knowledge base you downloaded was built in an older format than this plugin searches, or the AI that answers could not turn the question into a meaning search (the model is not on that computer). bonsAI will not mix an old knowledge base with new questions, because the answers would look right and be wrong. It falls back to keyword search.
**Fix:** Press **Update** under **Knowledge base** to get the newest version. Make sure `nomic-embed-text` is installed on the computer that answers, the Deck or the PC. There is no way to convert an old one. You download it again. Keyword search keeps working in the meantime.

#### Show details says "Keyword search (hybrid disabled)"
**Why:** That is a setting, not a fault. The Developer tab switch **Hybrid retrieval (meaning search)** is off. The words are different from "embed unavailable" on purpose, so you do not hunt for a broken Ollama.
**Fix:** Turn on **Show Developer tab** (in Settings, under **Reset and developer**). Then on the **Developer** tab, under **Knowledge base**, turn **Hybrid retrieval (meaning search)** on. Notes still attach while it is off. Only the meaning half of the ranking stops.

### A troubleshooting question attaches no tips
A troubleshooting question reaches the shared tips when your question names a topic the knowledge base covers, in any wording. Meaning search covers the tips too. Questions about a boss or a place go by the running game instead.
If nothing attaches, no tip scored high enough. Name the thing instead of the symptom, for example "SD card", "controller layout" or "remote play".

### The download fails
bonsAI reads the knowledge base's list file from Hugging Face first and from a GitHub release second. If neither answers, the download stops with an error. Check your Wi‑Fi and that **Internet downloads** is on. Then try again.

## Voice input (speech to text)

### Set it up
1. Turn on **Microphone** (in Settings, under **Permissions**), or press the mic button and then **Allow** on the card. **Internet downloads** must be on for the install.
2. In Settings, under **Voice input**, pick a **Speech model**: **base.en** (more accurate, the default) or **tiny.en** (lighter and faster, less accurate).
3. Press **Install voice engine**. The label reads **Reinstall voice engine** once it is ready. On SteamOS it builds the engine with podman, then downloads the speech model. A card shows the progress and **Cancel**.
4. If the install fails, check that **podman** is there (`which podman`) and press it again. A program you put in the plugin's `bin` folder by hand is not used. The engine is always built on the Deck, into the settings folder's `voice_bin`. See [`bin/README.md`](../bin/README.md).

If the install stops with a half-built `voice_bin`, delete `~/homebrew/settings/bonsAI/voice_bin/` (or use **Clear all data**) and install again.

### Problems
**The mic button asks for permission:** press **Allow** on the card. Or turn on **Microphone** in Settings, under **Permissions**.

**"No audio capture tool found":** On SteamOS, install the PipeWire or Pulse capture tools (`pw-record` or `parecord`). bonsAI also tries `arecord`.

**The mic records (red stop icon) but no words appear:** Press **Reinstall voice engine**. Before it trusts the engine, bonsAI test-decodes a silent file, so a build that crashes on this Deck's processor is caught. Speak closer to the microphone too. A very quiet recording counts as silence.

**After Stop the mic button turns amber and the words change a little.** This is on purpose. While you talk, bonsAI shows a quick rough preview. When you press Stop (or Ask), it reads the whole recording once more and swaps in the tidier text. With no game running the wait is a couple of seconds. With a game running it is longer, and a longer recording takes longer. A recording also stops by itself after two minutes.
Nothing to fix. Wait for the amber to clear. The mic button does nothing during the wait. If you type in the box or press the X during the wait, the tidier text is dropped so it never overwrites you.

**The preview is slow or stalls:**
- The preview is lighter on purpose while a game runs. The text after Stop is the one to trust.
- Close heavy games while you talk.
- Switch to **tiny.en**. It is lighter on the Deck but less accurate. It can repeat words.
- Check that `~/homebrew/settings/bonsAI/voice_bin/whisper-server` exists (reinstall the voice engine if not). Mic sessions use a local `whisper-server` on `127.0.0.1:18765`, so the model loads once per recording. If it fails its health check, voice falls back to one `whisper-cli` run per read.

**A leftover `whisper-server` after a crash (rare):** Restart the plugin, or delete `voice_bin/whisper-server.pid` and stop the old process. **Clear all data** also stops it.

Audio is handled in memory only. Nothing is uploaded or saved.

**If voice breaks again:** (1) Settings, under **Permissions**: **Microphone** on. (2) Settings, under **Voice input**: install ready. (3) Red mic and no text: reinstall the engine, then speak closer. (4) Install fails: podman, then the voice engine build.

## Screenshots

**What it needs:** A model that can read pictures. The starter model can. With a model that cannot, an Ask still runs, but the picture may be ignored or the model may return an attachment error. Switch to a vision-capable model.

**Picture quality**, in Settings under **Screenshots**, has three buttons: **Save memory** (the default), **Balanced** and **Best detail**. Every picture is made smaller before it is sent, even a small file. A Deck screenshot is 1920 by 1080 pixels whatever its size in kilobytes, and sending it as it is can crash the AI's picture reader. bonsAI shrinks with Pillow if it is there, and with `ffmpeg` (already on the Deck) if not. Lower quality sends less and uses less memory. Old `settings.json` values from earlier versions are converted when it loads.

**Offer to ask about new screenshots** (same section): after each Steam screenshot a notice offers to ask about it. It needs **Screenshots and game logs**. While that is off, the switch is greyed and says what to turn on. Under a parental lock it says "Parental controls keep screenshot notices off."

**Attaching:** Press the paperclip on the question box, then **Close menu & take screenshot** or **Attach recent screenshot**. **Attach recent screenshot** opens a full-screen browser of thumbnails. It finds recent Steam screenshot files on the Deck. It lists the running game's pictures first when it knows the game, then the newest of any game. Steam gives plugins no way to pick a screenshot, so reading the files is the only route. With **Screenshots and game logs** off, a card there asks you for it.

**The question box does not offer the screenshot I just took:** A screenshot taken in the last two minutes is offered by the question box, and only while **Screenshots and game logs** is on. With the permission off, or under a parental lock, bonsAI does not look for one. Up, then A, attaches the offer.

### Common failures
- **"The picture was too big for the AI to read":** the AI ended its answer with nothing while reading your picture. The message says the picture was too big for the AI to read, and to close your game or choose **Save memory** for **Picture quality**. **Save memory** is the default. If you are already on it, close your game and ask again.
- **"This picture is too big to send and could not be made smaller.":** neither Pillow nor `ffmpeg` could shrink it. Attach a smaller screenshot. A file over 40 MB is refused before anything else.
- **The model refuses pictures:** switch to a model that can read them.

## While an answer is being written

The words appear as the AI writes them. There is no switch for it. A spoiler section stays hidden and shows "Spoiler hidden until complete…" until it is whole. A code block shows "Code block incoming…" until it is closed.

## Settings that change how answers look

### How long answers are
**Where:** the button beside the microphone on the question box.
- **Auto** (the starting choice) picks what fits your question.
- **Quick** gives two or three short sentences. It gives no list of steps and no choices. If you want more, press **Tell me more** under the answer. It asks the same question again on **Auto**, this once. The button is only under your newest answer. It is not there when the answer is long enough to have **Show the rest**, or was stopped.
- **Deep** stands there in gray and cannot be chosen yet. It is still being worked on.

For finer control, turn on the Developer tab. Under **Answer tuning** there are **Answer style**, **Length** (**Auto**, **Terse**, **Balanced** or **Detailed**) and **Thinking**. Each one that is not on **Auto** wins over the button. Turning the Developer tab off puts them back to **Auto**.

**Looking for Caveman?** It is a character now, under Characters in Settings.

### Only the start of an answer shows
**What you see:** A long answer ends with **Show the rest**.
**Why:** Long finished answers fold to their start. Press **Show the rest** for the rest, and **Show less** to fold it again. **Copy** takes the whole answer. There is no switch to turn folding off.

### Answer language
**What you see:** Replies are in the wrong language, or mix English with your Steam language.

**Default:** With **Answer language** on **Same as Steam**, bonsAI reads the language Steam's client is set to (the `Language` key in `config/config.vdf`).

**Fix:**
1. In Settings, under **About**, open **Answer language** and pick **Always English** or one language. While the ring is on the dropdown, a hint says which language is in effect now.
2. Retry the Ask. bonsAI does not rewrite a reply that already came back in the wrong language.
3. Expect English in most of the plugin's own labels. The setting changes the AI's replies and a few short status messages and toasts.

Answers with choices or lists of steps keep their code-fence names and `id` keys in English. Only the words a player reads (`label`, `question`, `title`) change language.

### Slow-reply warning and timeout
**Defaults:** a "this is taking a while" warning at **60 seconds**, and the question given up at **3 minutes** (180 seconds).

**Where:** on the **AI** tab, under **Waiting and memory**, **Set my own wait limits**. Turn it on to get a **Timeouts** slider with two handles. The amber handle is the **Soft warning** (5 to 300 seconds, in steps of 5). The blue handle is the **Hard timeout** (10 to 600 seconds, in steps of 10). The two cannot cross: the warning always comes before the timeout. Press A on a handle first. Then Left and Right nudge it one step. Without A, Right on the warning handle and Left on the timeout handle jump the ring across to the other handle.

**If the values look wrong after you edited `settings.json` by hand:** Save settings again from the plugin, or delete the file to make the defaults again. The plugin puts out-of-order pairs right when it loads.

### Characters (character tone)
**Where:** in Settings, under **Characters**. The switch turns it on. Then the character button opens a picker: a preset, **Random** (one character per question), or your own description. **Caveman** is in the picker, under **Other**. **Accent intensity** is a menu with four levels: **Light**, **Default**, **Strong** and **Wild**. The question box shows a small avatar. Tap it to open the picker again.

**What you see:** The switch is on and a character is picked, but replies sound like plain bonsAI.
**Checks:**
1. Make sure a preset, **Random** or custom text is chosen, not only that the picker was opened. If **Random** is off and both are empty, no character instructions are sent.
2. **Light** is meant to be gentle. Pick **Strong** or **Wild** for an obvious voice.
3. Ask again after settings are saved.

## Something new is missing

### The game's name is not a button
**Why:** The name turns into a button only while a game is running that still has achievements to get, and only when Steam answers with its list.
**Note:** The achievement pictures load only while **Internet downloads** is on. Without it you see a small trophy.

### bonsAI never asks "Did it work?"
**Why:** It asks only after an answer about a boss you named that used a boss note from the knowledge base. At least five minutes must pass, and you must close bonsAI and open it again. It asks once per boss in a chat.

### No suggestions above the question box
**Why:** **Suggestion chips** may be set to **One** or **Off** (in Settings, under **Chat**).

### No time left on the waiting line
**Why:** The time comes from how long your earlier questions took. With none to go by, the line shows only what bonsAI is doing.

## Notes and logs on your Desktop

All Desktop writes need **Save files to Desktop** (in Settings, under **Permissions**) and land in `~/Desktop/bonsAI_logs/` on the Deck user's Desktop (never on the PC that runs Ollama).

### Save a chat answer as a note
Tap the chat's name at the top to open the **Your chats** menu, then **Save to Desktop note**. A box asks for a note name ("Note name (saved as name.md)"). Each save adds a timestamped **Question** and **Response** block to `~/Desktop/bonsAI_logs/<name>.md`. Existing files are never replaced.

### Optional logs (Developer tab)
Turn on the Developer tab first (**Show Developer tab**, in Settings under **Reset and developer**). Then on the **Developer** tab, under **Logging & exports**:
- **Auto-save chat to Desktop notes** (default off) adds each Ask and each AI reply to `bonsai-chat-YYYY-MM-DD.md` (UTC day). Ask lines name any screenshot you attached.
- **App activity logging to Desktop** has **Off** (the default), **Default** and **Verbose**. **Default** writes one-line summaries (plugin load and unload, connection tests, Asks, settings changes without secret values) to `bonsai-app-YYYY-MM-DD.log`. **Verbose** adds RPC summaries, local Ollama setup lines, model fallbacks and frontend errors. It still hides API keys and full prompts.
- **Verbose Ask logging to Desktop notes** adds a large block for each Ask to `bonsai-ask-trace-YYYY-MM-DD.md` (UTC day): the full system and user prompts, the model name and the replies.

**Take care:** Verbose logs and Ask traces can include error text and full prompts. They grow quickly. Turn the switches off, or delete the files, on a Deck other people use.

### The folder was renamed
Desktop writes now go to **`~/Desktop/bonsAI_logs/`**. They used to go to `BonsAI_notes`. The plugin does not move your old folder. Rename `~/Desktop/BonsAI_notes/` to `bonsAI_logs` in Desktop Mode, or copy the files you want to keep.

### Save failed, or a permission error
1. Switch to **Desktop Mode** at least once so the Desktop folder exists. SteamOS makes `~/Desktop` when needed.
2. Make sure the Deck's home volume is not full and can be written to.
3. If your home folder uses links or an unusual layout, check that `~/Desktop/bonsAI_logs` resolves under the Deck user's home.

## Typing special words in the question box

### "Sanitizer blocked my prompt"
**What you see:** Ask comes back at once with a message, and nothing goes to Ollama. The messages are "That message is empty after cleanup. Try a short question about your game or the Deck.", "That message is too long (max 16000 characters after cleanup)." or "That input looks like random characters rather than a question."

**Why:** With input cleaning on (the default), bonsAI strips control characters and extra spaces and refuses text that is empty, too long or looks like keyboard mashing.

**Fix:** Type a real question. If you pasted from a source that adds odd control characters, retype the first line or paste through a plain editor first.

### Turn input cleaning off or on again
Send exactly `bonsai:disable-sanitize` to turn it off. Send exactly `bonsai:enable-sanitize` to turn it back on. Capitals and spaces around the phrase do not matter. Nothing else may be in the message. You get a confirmation, and `input_sanitizer_user_disabled` goes back to `false` in the plugin's `settings.json`.

**Take care:** The choice is stored on the Deck. Anyone who can use the plugin while the Deck is unlocked can turn it off. Turn it back on when you are done testing on a shared Deck.

## Performance numbers are suggestions only
When you ask about frame rate or battery life, bonsAI may suggest a power limit, a GPU clock, a frame cap or a refresh rate. It never sets them for you. Set them yourself in Steam's Performance menu. bonsAI has no way to move Steam's Performance sliders.

## 1b. Uninstall vs “Clear all data” (Settings)

**Uninstalling** the plugin from Decky removes only the plugin itself, under `~/homebrew/plugins/bonsAI/`. Decky **keeps** each plugin's data folders on purpose ([decky-loader#382](https://github.com/SteamDeckHomebrew/decky-loader/issues/382)). If you reinstall from a release `.zip` without clearing first, your old settings and permissions come back.

| Place | What is there |
|---|---|
| `~/homebrew/settings/bonsAI/` | `settings.json` (settings, permissions, Ollama address), your chats (`chat_slots/`), search packs (`intent_packs.json`), the voice engine and speech models (`voice_bin/` and friends), the feedback log |
| `~/homebrew/data/bonsAI/` | Runtime cache (for example screenshot captures) |
| `~/homebrew/logs/bonsAI/` | The plugin's log files |
| `~/.bonsai/rag/` (or `.bonsai/rag` on an SD card) | The knowledge base |
| `~/.ollama`, and Ollama under `~/.local/bin` and `~/.local/lib` | The AI models and the engine, when bonsAI installed them on the Deck |
| Browser keys that start with `bonsai` | The PC address you typed, first-run popup answers, "already warned" flags |
| `~/Desktop/bonsAI_logs/` | Notes and logs you saved. **Not** removed by Clear all data |
| `~/.bonsai/cache/` | Left over from older versions (a downloaded model list). Safe to delete |
| `~/.bonsai/proton_experiment_journal.json` | Left over from a removed feature. Safe to delete |

In Settings, under **Reset and developer**, there are two buttons:
- **Clear session...** asks "Clear this session?". It clears the **current session** from memory (your input, the reply, the thread, branches, attachments, timers). It does not touch `settings.json`, Ollama or picture files on disk.
- **Clear all data...** asks "Clear all plugin data?" and puts bonsAI back to a **fresh install**. Its action button is **Clear all data**, and it reads "Clearing…" while it works. This can take minutes, because it deletes models. The box stays up and ignores Cancel until it is done. It:
  - wipes everything in `~/homebrew/settings/bonsAI/` (settings, permissions, chats, notes, voice files, feedback log, search packs, checklist session) and writes the defaults again,
  - clears `~/homebrew/data/bonsAI/` and the log files in `~/homebrew/logs/bonsAI/`,
  - removes the installed knowledge base,
  - clears the browser keys that start with `bonsai`,
  - removes `~/.bonsai/cache/` and `~/.bonsai/proton_experiment_journal.json`,
  - when **Run the AI on this Deck** was on, or a local Ollama is found on the Deck: stops it, removes its models (`~/.ollama`), the Ollama program under `~/.local`, and any old copy a failed update kept. An Ollama on another PC is never touched. A system-wide Ollama under `/usr` is never removed,
  - and shows the first-time setup screen and the permission prompts again.

It does **not** delete anything under `~/Desktop/bonsAI_logs/`.

**Old chat folders (harmless):** If you used an older build with named chats, `~/homebrew/settings/bonsAI/chat_threads/` and `~/Desktop/bonsAI_chats/` may still be on disk. Nothing in the plugin uses them. Delete them if you want the space.

**Full removal:**
1. In bonsAI: **Clear all data...**, in Settings under **Reset and developer** (or skip this and delete the folders by hand).
2. In Decky: uninstall bonsAI.
3. If you want, delete `~/homebrew/settings/bonsAI`, `~/homebrew/data/bonsAI` and `~/homebrew/logs/bonsAI`.
4. In Desktop Mode, `scripts/wipe-bonsai-data.sh` removes those three folders and `~/.bonsai/cache` in one go. It does not remove the knowledge base or Ollama's files, so use **Clear all data** in the plugin first for those.

**If Clear all data still leaves old settings:** Make sure you pressed the in-plugin button, not a Decky plugin reload. Reopen the Quick Access Menu and check that the permissions are off.

## 5. bonsai shortcut setup

### Pro tip: global quick-launch (Steam Input macro)

bonsAI cannot add its own tile to the Quick Access Menu. On standard SteamOS or a Bazzite Gamescope session you can build a **Steam Input** chord that opens bonsAI from almost anywhere, in a game or on the Home screen, with one button combination. A separate Decky plugin, Quick Tab, can also pin a plugin as its own menu icon. The maintainer has not tried that with bonsAI on a Deck yet.

This section is the full recipe for **power users**. Steam's own menu names are quoted below. They can differ on your version.

**In-app help (no Ollama):** In the question box, send exactly `bonsai:shortcut-setup-deck` or `bonsai:shortcut-setup-stadia`. You can put one `/` in front, and capitals and spaces around it do not matter. You get a fixed reply, with no AI involved. It has an **Open Controller settings** button when that is allowed. It gives the short steps itself. bonsAI **cannot** build the chord for you. You make it in **Controller → Guide Button Chord Layout**.

#### What changes between devices
- **The order of the Quick Access Menu's left rail.** The list depends on your tabs. You need enough **D-pad down** presses (or the direction your rail uses) to reach the **Decky** row.
- **Where Decky sits in that list.** If you add or reorder items, the number of presses changes.
- **Where bonsAI sits in Decky's plugin list.** That sets how many **D-pad** moves and one **A** press you need after Decky opens.

There is no one step count for everyone. Treat every number below as a **starting point** and tune it in **Controller** settings.

#### The shape of the macro
1. **Open the Quick Access Menu** (one bound command, for example *System* → *Quick Access Menu*).
2. ***n* moves along the rail** (usually *D-pad down*) until **Decky** is selected.
3. **Confirm** to enter Decky (usually **A**).
4. ***m* moves in the plugin list** until **bonsAI** is highlighted.
5. **Confirm** to open the plugin (usually **A**).

Each step is usually a **separate** command in the chord, with its own **Fire Start Delay**, so the next input runs after the screen has finished the last change.

#### Set up the chord (Steam / Deck)
1. Press the **Steam** button → **Settings** → **Controller** → **Guide Button Chord Layout** → **Edit** → **Edit Layout**.
2. **Pick a trigger** that does not clash with the game, for example hold **Steam** + **R4**. On the **Buttons** tab (or the back grips), choose the button you want.
3. **Add the commands in order.** Use **Add Extra Command** from the gear menu of the previous command.
   - **Open the menu:** *System* → *Quick Access Menu*. This is always the first command.
   - **Reach Decky:** For each *D-pad* move toward the Decky row, add a command and set the **D-pad** direction. Give the first move after the menu opens a **Fire Start Delay** of about **100–150 ms**, so the menu is fully open.
   - **Open Decky:** Add **A** (or *Confirm*) once the Decky row is selected. Give it a delay a bit higher than the last rail step (about 50 ms more).
   - **Reach bonsAI:** Add *D-pad* moves and a last **A**, each with a higher delay than the one before.

**Fire Start Delay** (starting points, not rules): Steam waits that long **before** the command's action. After the first move, add about **50 ms** per step so focus and animations can keep up. If the screen lags (heat, many plugins), raise the step that fails by **25–50 ms** at a time.

#### If the macro misbehaves
- **A step is skipped (focus never reaches the right row):** raise **Fire Start Delay** on the first command that runs after the slow change. That is often the command right after the menu opens, or right after **A** opens Decky.
- **The selection goes too far:** lower **Fire Start Delay** on the *D-pad* command that moved one row too late, or remove a spare *D-pad* command.
- **Test from the Home screen and from inside a game** after every change. Timing can differ.

*Reverse* pad directions work only if your Guide Button Chord command stack supports them for your layout.

#### Test your macro
Hold **Steam** and press your chord button (for example **R4**). The menu should open and the chain should end in the bonsAI panel with no help from you. If a step fails, adjust **Fire Start Delay** on that step or on the one right after the missed change, then test again.

## For builders

Everything below is for people who build or test the plugin. Players can stop here. Parts of this section belong in [development.md](development.md) and will move there.

### 3. Build & Deploy (`scripts/build.ps1` / `scripts/setup-dev.ps1`)

#### ERROR: `sudo: a password is required`, or the build hangs at "Overwriting system files"
**What you see:** `scripts/build.ps1` stops or hangs at the `ssh` deploy step. `scripts/build.ps1` also prints "Passwordless sudo is not set up on the Deck".

**Fix first:** Run `.\scripts\setup-dev.ps1`, then run `.\scripts\build.ps1` again. A SteamOS update wipes `/etc/sudoers.d/decky_restart`, because it lives outside the part of the disk SteamOS keeps. Your SSH keys survive, so the Deck still connects and then fails at the sudo step.

If the script shows no output or progress for about 60 seconds, stop it (Ctrl+C) and run it again. A second run usually works.

**What the setup writes, and why:**
1. **The sudoers file must be owned by root.** `setup-dev.ps1` installs it with `sudo install -o root -g root -m 0440`. Sudo silently ignores an include file that root does not own, even though `sudo -l` lists its rules. Never write it with plain `mv` or `tee`.
2. **A broad dev rule.** Rules for single commands did not work over a non-interactive SSH session on SteamOS (no TTY). The setup uses `Defaults:<user> !authenticate` and `NOPASSWD: ALL` during development. `scripts/revert-dev.ps1` removes it.
3. **`chown` takes `user:group`.** `chown -R deck deck /path` gives it two paths. The right form is `chown -R deck:deck /path`.

**Before you change the sudoers setup:**
- Check ownership with `ls -l /etc/sudoers.d/decky_restart`. It must read `root root`.
- Check the file with `sudo visudo -cf <file>` before you install it.
- Use `sudo -n` in scripts, so a bad rule fails fast instead of hanging.

### `TypeError: Failed to fetch` in the plugin
**What you see:** Red error text in the Decky UI after pressing Ask.
**Why:** The Deck's browser (Chromium) blocks the request (CORS or browser security).
**Rule:** Never call `fetch()` from a `.tsx` file to reach the PC. Always go through the Python back end, for example `call("ask_game_ai", { ... })`.

### The knowledge base: test one you built
- Build one: `python scripts/kb/build_rag_db.py --seed --out build/knowledge-base`. Then install it from **Developer** → **Knowledge base** → **Install seed knowledge base** (or with the `install_rag_corpus_local` call). This works without a network.
- A knowledge base built before the current format (`schema_version` 4 and `embedding_variant` `nomic-prefixed-v1`) is refused for meaning search. Rebuild it.
- Publishing: `scripts/kb/publish_corpus.py`. The maintainer must publish the knowledge base and its list file before a player can download it. How all of this works: [knowledge-base.md](knowledge-base.md).

### Voice: raising the pinned image
The voice install pins `WHISPER_CPP_IMAGE` by **digest**, not by `:main`. To raise it: pull a whisper.cpp image on a Deck or Linux box, run `podman inspect … --format '{{.Digest}}'`, update `WHISPER_CPP_IMAGE` in `py_modules/backend/voice/voice_engine_build_service.py`, delete `~/homebrew/settings/bonsAI/voice_bin/` (or reinstall the voice engine), then check the mic and the preview text. Never copy ready-made binaries out of the image without a build and an inference test on a Deck. More notes: workshop `archive/voice-input-follow-up.md`.

### Steam Input jump (Developer tab)
Turn on **Show Developer tab** (in Settings, under **Reset and developer**). Then on the **Developer** tab, under **Diagnostics**, press **Jump to Steam Input (running game)**. It opens the controller settings for the running game and is experimental.

**What you see:** A toast says there is no running game, or the wrong Steam screen opens.
**Checks:**
1. **The running game.** The jump uses `Router.MainRunningApp` from Decky. Steam must report a running or focused title. On the Steam shell with no game, start or focus a game and try again.
2. **The Steam link.** It uses `steam://controllerconfig/<appId>` through `SteamClient.URL.ExecuteSteamURL`. If nothing happens, check that Steam still handles other `steam://` links from bonsAI. Restart Steam if its link handler is stuck.
3. **After a Steam update:** Big Picture routes and `steam://` targets can change. See workshop `archive/research/steam-input-research.md`, and update `src/features/developer/steam-input-lexicon.ts` if needed.
4. **The wrong tab inside the controller screen:** Sub-tabs may be local state with no address of their own. Use the breadcrumb hints in the lexicon entry.

### Search packs (extra words for the Search tab)
Search packs add other names for Steam's settings to the **Search** tab. They are stored in `intent_packs.json` under the Decky plugin settings folder (not in `settings.json`), as `{ "schema_version": 1, "packs": [ … ] }`. The pack that ships with the plugin is `data/intent-packs/deck-basics.json` ("Deck basics"). **Clear all data** puts packs back to the shipped ones. There is no screen to import or export packs. A builder can edit `intent_packs.json` on the Deck to try things.

One pack looks like this:

```json
{
  "id": "my-pack",
  "label": "My aliases",
  "enabled": true,
  "source": "imported",
  "updated_at": "2026-06-27",
  "entries": [
    {
      "target": "Settings > Internet > Enable Wi-Fi",
      "aliases": ["wifi", "wireless"],
      "synonyms": ["wi-fi"],
      "expansions": ["network"]
    }
  ]
}
```

- **`target`** must match a path in the shipped settings list (`src/features/search-tab/settingsDatabase.ts` and `data/settings-search-targets.json`).
- **`aliases` and `synonyms`** match when the search text contains the term (at least 2 characters).
- **`expansions`** are a weaker match, shown after the others.
- Limits: 32 packs, 200 entries per pack, 24 terms per entry. An import over 512,000 bytes is refused.

### Decky Plugin Studio (dev tooling)
bonsAI uses [Decky Plugin Studio](https://github.com/qd313/decky-plugin-studio) to deploy, tunnel and capture from the IDE. That project is the **source of truth**. See [mcp-setup.md](mcp-setup.md).

**When something is wrong with it** (a broken tool, a bad capture, a missing feature):
1. Write it at the top of `workshop:archive/mcp-setup-findings-log.md`. If the finding still bites, add one line for it to the list in [mcp-setup.md](mcp-setup.md).
2. Open or update an issue or PR on [qd313/decky-plugin-studio](https://github.com/qd313/decky-plugin-studio).
3. Do not patch its behaviour only inside bonsAI. Fix it upstream, then rebuild the tools and reload the MCP client.

### GitHub Actions: `validate-mcp` fails
The workflow [`.github/workflows/validate-mcp.yml`](../.github/workflows/validate-mcp.yml) checks the tool server's knowledge files, and that `src/types/rpcMethods.ts` still matches `main.py`. It fails after a back-end method is added or removed and that file was not refreshed.

```bash
pnpm run mcp:validate
node packages/bonsai-mcp/scripts/generate-architecture.mjs --types-only
git add src/types/rpcMethods.ts
```

Commit that file with the code change. Turn on the local hooks once, and it is done for you:

```bash
pnpm run mcp:install-hooks
```

The `pre-commit` hook rewrites and stages `src/types/rpcMethods.ts`. The `pre-push` hook blocks a push when it is stale or the knowledge files fail the check. The architecture maps are no longer saved in the repo. The tool server builds them when needed. See [mcp-setup.md](mcp-setup.md).
