# bonsAI testing — automated (agents / CI)

Commands and suites that can run **without** a human on the Steam Deck.

Hub: [testing.md](testing.md). On-Deck: [testing-manual.md](testing-manual.md).

---

## Gates (every change set)

Run from repo root. Skip with **N/A** in the PR when a step does not apply (e.g. docs-only).

| Step | Command | When |
|------|---------|------|
| Quick check | `python scripts/verify.py --quick` | Before every commit: the type check, the tests the change touches, and the header and size checks. `--full` adds the whole test set, the build and `pnpm run mcp:validate` |
| Typecheck | `pnpm exec tsc --noEmit` | Any TS change or dependency bump |
| Frontend unit tests | `pnpm test` | Any `src/` change (includes Vitest Decky harness under `src/test-harness/`) |
| Backend unit tests | `pnpm run test:py` | Any `main.py`, `py_modules/backend/`, or `tests/` change |
| D-pad patterns | `pnpm run test:focus` | Any `src/` change |
| Bundle | `pnpm run build` | Any `src/` or build config change |
| Deck deploy build | `.\scripts\build.ps1` or `./scripts/build.sh` | Any `src/`, `main.py`, `plugin.json`, or Deck-facing asset change |
| Plugin zip CI | **Build plugin zip** in Actions (or `bash scripts/verify-decky-plugin-zip.sh` on `out/*.zip`) | Workflow / zip script changes |

The **Tests** workflow in Actions runs the type check, `pnpm test`, `pnpm test:py` and `pnpm test:focus` on every push and pull request that changes code.

---

## PR-scoped matrix

Extend gates when these paths change; prefer the narrowest tests first.

| Touched area | Extra automated focus | Then on Deck (manual) |
|--------------|----------------------|------------------------|
| `settings_service.py`, `settingsAndResponse.ts`, Settings UI | `tests/test_settings_service.py`, the settings tests under `src/features/settings/` (for example `settingsContracts.test.ts`) | Tier 0 SMOKE-A + persist spot-check |
| `main.py` background Ask / abort / settings save locks | `tests/test_background_abort_busy.py`, `tests/test_settings_save_lock.py` | Tier 1 SMOKE-H |
| `intent_pack_service.py` | `tests/test_intent_pack_service.py` | Spot-check the Search tab's intent packs |
| `voice_transcription_service.py` | `tests/test_voice_transcription_service.py` | Tier 2 voice |
| `py_modules/backend/ask/ollama_service.py`, `py_modules/backend/ollama/ollama_routing.py` | `tests/test_ollama_service_*.py`, `tests/test_backend_helpers.py` | Tier 1 one Ask per changed mode |
| `desktop_note_service.py` | `tests/test_desktop_note_service.py` | Tier 2 desktop notes |
| `ai_character_service.py`, character UI | `tests/test_ai_character_service.py`, the Pyro tests in `tests/` and the tests under `src/features/characters/` | Tier 2 character |
| `capabilities.py`, Permissions UI | `tests/test_capabilities.py` | Tier 0 SMOKE-C |
| `src/features/main-tab/MainTab.tsx`, unified input | `pnpm test` | Tier 0 SMOKE-A |
| `src/index.tsx` tabs, CSS, RPC | Full gates above | Tier 0 SMOKE-A |
| `ollama_mdns_discovery_service.py` | `tests/test_ollama_mdns_discovery_service.py` | Tier 2 mDNS |
| Knowledge base / transparency KB | `tests/test_knowledge_base_*.py`, `tests/test_transparency_kb_retrieval.py` | KB-SMOKE on Deck |
| Model routing | `tests/test_model_routing_order.py` | One Ask per changed mode (Tier 1) |
| Reply follow-up / micro-actions | `tests/test_reply_followup.py` | MICRO-01…05 |
| Stream / thinking tags | `tests/test_bonsai_stream_tags.py`, the tests under `src/features/answer/stream/` | STREAM / THINKING rows |

Hotspots: [development.md](development.md#change-risk-hotspots) or the tool server's `bonsai.arch.hotspots`.

---

## Agent checklist (docs / feature ship)

When marking Deck-facing work done:

1. Automated gates green for touched paths
2. Coverage row updated in [testing.md](testing.md) (Open → Partial/Verified as appropriate)
3. New focus control → FOCUS-GRAPH checklist in [testing-manual.md](testing-manual.md)
4. [roadmap.md](roadmap.md) updated in the same change set
