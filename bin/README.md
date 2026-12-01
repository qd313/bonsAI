# The plugin's bin folder is empty on purpose

No speech program goes in this folder. Do not place a `whisper-cli` or `main` here: the plugin ignores a program in this folder, and one on the search path (`PATH`) or in a system folder too.

The voice engine is built on the Deck itself. In the plugin, open Settings, then Voice input, then press **Install voice engine**. That compiles a CPU-safe `whisper-cli` from a **digest-pinned** podman image (see `WHISPER_CPP_IMAGE` in `py_modules/backend/voice/voice_transcription_service.py` and [workshop:archive/voice-input-follow-up.md](../../bonsAI-workshop/archive/voice-input-follow-up.md)) and keeps it in the settings folder's `voice_bin`. Only the engine in `voice_bin` is ever run.

GGUF speech models are **not** bundled either; they are downloaded from the same Settings, Voice input section after you turn on the microphone permission.

This file stays so the plugin zip keeps a `bin/` folder and the zip check passes.
