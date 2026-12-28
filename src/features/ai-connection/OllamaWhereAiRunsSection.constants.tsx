/**
 * Title: The "AI and models" section (once "Where AI runs") — shared constants
 *
 * Purpose: The fixed numbers and canned copy the "AI and models" panel uses
 * for its connection tests, its mDNS search, and its two local-install
 * setup profiles (Tier 1 essentials, update-installed).
 *
 * Used for: OllamaWhereAiRunsSection.tsx only.
 *
 * Solves: Keeps the panel's own file shorter: these are plain values nothing
 * computes, so none of this runs when the module loads.
 *
 * Does not: Declare any type, hook, or component with logic. See
 * OllamaWhereAiRunsSection.types.ts for the shapes this panel uses.
 */
const TEST_CONNECTION_TIMEOUT_SECONDS = 10;
/** Loopback probes may start systemd / ``ollama serve``; Decky RPC must outlive nested waits. */
const LOCAL_LOOPBACK_CONNECTION_TEST_RPC_EXTRA_MS = 42000;
const MDNS_DISCOVERY_TIMEOUT_SECONDS = 10;
const MDNS_DISCOVERY_RPC_MS = 18_000;

const LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS = "tier1_essentials";
const LOCAL_OLLAMA_SETUP_PROFILE_UPDATE_INSTALLED = "update_installed";
/* "Repair the AI": the program only, no model is touched. */
const LOCAL_OLLAMA_SETUP_PROFILE_REPAIR = "repair";
/* "Install" with the starter models unticked: Ollama only, models still on the disk are not touched. */
const LOCAL_OLLAMA_SETUP_PROFILE_OLLAMA_ONLY = "ollama_only";

export {
  TEST_CONNECTION_TIMEOUT_SECONDS,
  LOCAL_LOOPBACK_CONNECTION_TEST_RPC_EXTRA_MS,
  MDNS_DISCOVERY_TIMEOUT_SECONDS,
  MDNS_DISCOVERY_RPC_MS,
  LOCAL_OLLAMA_SETUP_PROFILE_TIER1_ESSENTIALS,
  LOCAL_OLLAMA_SETUP_PROFILE_UPDATE_INSTALLED,
  LOCAL_OLLAMA_SETUP_PROFILE_REPAIR,
  LOCAL_OLLAMA_SETUP_PROFILE_OLLAMA_ONLY,
};
