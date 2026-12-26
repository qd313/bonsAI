# bonsAI glossary

Short definitions for terms used in file headers and maintainer docs. Expand on first use in a file when the audience may be new.

| Term | Meaning |
|------|---------|
| **Ask** | A question typed or spoken on the Main tab. A few kinds (setting up a shortcut, keeping a note) are answered by the plugin itself. The rest go to Ollama. |
| **Card** | A row in the KB's **`sections`** table — one retrievable chunk of strategy text. Three tables each have a column literally named `card` (`sections`, `genre_patterns`, `compat_patterns`, see `py_modules/backend/knowledge/knowledge_base_schema.py`), so say which you mean: `compat_patterns` rows are **tips**, `genre_patterns` rows are **fallbacks**. "How many cards are installed" means `SELECT COUNT(*) FROM sections`. **Not** `embedding_section_count` — see **Embedded section**. |
| **Embedded section** | A `sections` row that has a vector. `embedding_section_count` in the manifest counts these, **not** cards: it is `0` on a corpus whose embeddings were never populated, while the cards still exist and still retrieve by keyword. |
| **CEF** | Chromium Embedded Framework — the browser engine inside Steam that draws the Deck's screen and bonsAI's panel. |
| **D-pad** | Directional pad / gamepad navigation (Up, Down, Left, Right, A). |
| **Deck** | Steam Deck handheld; primary deployment target. |
| **Decky** | [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) plugin host for QAM plugins. |
| **DPS** | Decky Plugin Studio — a separate project: an editor extension and tool server for building, deploying and driving a plugin on the Deck, and taking Deck screenshots. |
| **KB** | Knowledge base — offline RAG corpus for game/strategy context. |
| **NDJSON** | Newline-delimited JSON — debug ingest log format from Deck. |
| **Ollama** | Local LLM server (`127.0.0.1:11434` by default on Deck). |
| **QAM** | Quick Access Menu — Steam overlay where bonsAI lives. |
| **RAG** | Retrieval-augmented generation — KB chunks injected into prompts. |
| **RPC** | Remote procedure call — React `call()` → Python `Plugin` methods in `main.py`. |
| **Strategy** | One of the Ask modes (Speed, Strategy, Expert). Strategy is the one tuned for coaching on a level or a boss, with spoiler care, a checklist and branch choices. **Auto** is not a fourth mode: it picks one of the three for each question. |
| **TDP** | Thermal Design Power — Deck wattage cap. bonsAI reads it and suggests values; it does not change it. |
