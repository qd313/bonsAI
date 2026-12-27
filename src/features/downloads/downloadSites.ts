/**
 * Title: Where each download connects, as the download notice names it
 *
 * Purpose: The address and, where the code knows it, the size for every download button, so the
 * notice before a download says exactly where bonsAI connects. Each address is read from the back
 * end constant named beside it; tests/test_download_sites_match_backend.py fails if a back-end
 * address stops starting with one listed here.
 *
 * Used for: the call sites of `confirmDownload` (downloadNotice.tsx).
 *
 * Does not: know a size the code does not know. The knowledge library and a single speech model have no size
 * in the code ahead of time; their notices say so. Ollama's and the voice engine's sizes were looked up on
 * 2026-11-16 and are kept, with their sources, in downloadSizes.ts.
 */
import type { DownloadBoxOptions, DownloadNotice } from "./downloadNotice";
import { communityCopyKind } from "../models/pull-box/communityCopy";
import { pullTagHost } from "../models/pull-box/mergePullModelCatalog";
import {
  NOTE_SEARCH_MODEL_DOWNLOAD_SIZE,
  OLLAMA_DOWNLOAD_SIZE,
  SPEECH_MODELS_DOWNLOAD_SIZE,
  VOICE_ENGINE_DOWNLOAD_SIZE,
  speechModelDownloadSize,
  totalDownloadSize,
} from "./downloadSizes";

/** local_ollama_setup_service.py: OLLAMA_OFFICIAL_INSTALL_SH; and ollama_binary_install.py: RELEASES_URL (GITHUB_SITE). */
const OLLAMA_SITE = "https://ollama.com";
/** ollama_catalog_service.py: REGISTRY_HOST -- where `ollama pull` and the size lookups go. */
const OLLAMA_REGISTRY_SITE = "https://registry.ollama.ai";
/**
 * ollama_catalog_service.py: REGISTRY_FILE_SITE. The registry does not serve a model's files itself: `ollama pull` is sent on to
 * Cloudflare's storage, <id>.r2.cloudflarestorage.com. Named by its telling part, as githubusercontent.com is.
 */
const OLLAMA_STORAGE_SITE = "https://cloudflarestorage.com";
/** voice_engine_build_service.py: WHISPER_CPP_IMAGE. */
const VOICE_ENGINE_IMAGE_SITE = "https://ghcr.io";
/**
 * voice_model_download_service.py: VOICE_STT_MODEL_SPECS urls; knowledge_base_schema.py: DEFAULT_MANIFEST_HF_URL;
 * ollama_catalog_service.py: ALLOWED_PULL_HOSTS (a community copy typed as huggingface.co/owner/model).
 */
const HUGGING_FACE_SITE = "https://huggingface.co";
/** ollama_catalog_service.py: ALLOWED_PULL_HOSTS -- the short name of Hugging Face, in front of a community copy (hf.co/owner/model). */
const HUGGING_FACE_SHORT_SITE = "https://hf.co";
/** knowledge_base_schema.py: DEFAULT_MANIFEST_GITHUB_URL (the library's second source). */
const GITHUB_SITE = "https://github.com";
/**
 * ollama_binary_install.py: RELEASE_FILES_SITE. github.com does not serve Ollama's program file itself: it answers with a
 * redirect to its file site, release-assets.githubusercontent.com (read from the real release address with a header-only
 * request on 2026-11-19; objects.githubusercontent.com before). Named by its main name, since the part before it has
 * changed once already.
 */
const GITHUB_FILES_SITE = "https://githubusercontent.com";

/**
 * Ollama's program file and its check number come from github.com's release page, the file itself from the file site
 * github.com hands it to, the rest from ollama.com, so the one line names all three. It is only listed when the box installs
 * Ollama itself. The three are written without "https://" and without "and", so the line stays short in every box (the short
 * starter box prints them on one line, the others keep the full address on their own lines).
 */
export const OLLAMA_PROGRAM_SITES = [OLLAMA_SITE, GITHUB_SITE, GITHUB_FILES_SITE].map((site) => site.replace("https://", "")).join(", ");
export const OLLAMA_PROGRAM_NOTICE: DownloadNotice = {
  site: OLLAMA_PROGRAM_SITES,
  what: "Ollama",
  size: OLLAMA_DOWNLOAD_SIZE.label,
};

/**
 * Every model Ollama pulls from its own library comes from the registry, which hands the files on to its storage site, so every
 * box and line that names the registry names both (written without "https://", like OLLAMA_PROGRAM_SITES).
 */
export const OLLAMA_REGISTRY_SITES = [OLLAMA_REGISTRY_SITE, OLLAMA_STORAGE_SITE].map((site) => site.replace("https://", "")).join(", ");

/** "Update the AI": the newest Ollama (its program file is about 1.5 GB), then newer copies of the models already installed. */
export const UPDATE_AI_NOTICES: DownloadNotice[] = [
  { site: OLLAMA_PROGRAM_SITES, what: "the newest Ollama", size: OLLAMA_DOWNLOAD_SIZE.label },
  { site: OLLAMA_REGISTRY_SITES, what: "newer versions of the models you have installed", size: null },
];

/** "Repair the AI": the program only, the first of Update's two lines. */
export const REPAIR_AI_NOTICES: DownloadNotice[] = UPDATE_AI_NOTICES.slice(0, 1);

/**
 * The box A on "Update the AI" opens before anything downloads:
 * "Update the AI?", the size and the sites (UPDATE_AI_NOTICES), the ring on Cancel (the shared box). `installed` is the
 * names of the models on this Deck: a community copy among them is left as it is (the back end's `keep_own_library_for_update`),
 * and the box says how many, so nothing is pulled from a site the person was not told about. With Internet downloads off the
 * box is the "Turn on internet downloads?" one (downloadNotice.tsx owns its title and button), so its words say that the yes
 * also starts the update: one box, one answer.
 */
export function updateOllamaBox(installed: readonly string[], downloadsOff: boolean): DownloadBoxOptions {
  const copies = installed.filter((name) => communityCopyKind(name) !== null).length;
  const start = downloadsOff
    ? `Pressing Turn on and download starts the update now: ${OLLAMA_DOWNLOAD_SIZE.label} for Ollama, then the models you have installed.`
    : `Downloads ${OLLAMA_DOWNLOAD_SIZE.label} for Ollama, then updates the models you have installed.`;
  const left = copies
    ? ` ${copies} community cop${copies === 1 ? "y" : "ies"} you installed will not be updated. Update only refreshes models from Ollama's own library.`
    : "";
  return { always: true, title: "Update the AI?", actionLabel: "Update", body: start + left };
}

/** The button's help line and its box say the same thing. */
export const REPAIR_WORDS = `Downloads the AI program again, ${OLLAMA_DOWNLOAD_SIZE.label}, and starts it. Your models stay.`;

/**
 * The box A on "Repair the AI" opens (mock-up board 25, tab 2), for an AI that is installed and does not answer. The run is
 * the program only (the back end's "repair"): no model is downloaded, updated or removed, so the box names only the program's
 * sites (REPAIR_AI_NOTICES). With Internet downloads off its yes also turns them on, and the words say so.
 */
export function repairAiBox(downloadsOff: boolean): DownloadBoxOptions {
  const body = downloadsOff ? `Pressing Turn on and download starts the repair now. ${REPAIR_WORDS}` : REPAIR_WORDS;
  return { always: true, title: "Repair the AI?", actionLabel: "Repair", body };
}

/**
 * Where `ollama pull <name>` connects for one name: Ollama's own registry (and its storage site, see modelPullNotice) for a name with no site in front, and the
 * site named in front for hf.co/owner/model (a name with a site in front is downloaded from that site, not from Ollama's
 * registry). The back end only lets those two Hugging Face names through (ollama_catalog_service.py: ALLOWED_PULL_HOSTS).
 */
function pullSiteOf(tag: string): string {
  const host = pullTagHost(tag);
  if (!host) return OLLAMA_REGISTRY_SITE;
  if (host === "hf.co") return HUGGING_FACE_SHORT_SITE;
  if (host === "huggingface.co") return HUGGING_FACE_SITE;
  return `https://${host}`;
}

/**
 * One or more models by name; `size` from the bundled catalog when every one has a size. The site is the real one for
 * every name: a name with hf.co in front says hf.co, not Ollama's registry. Names from more than one site name each.
 */
export function modelPullNotice(tags: readonly string[], size: string | null): DownloadNotice {
  const sites = [...new Set(tags.map(pullSiteOf))];
  const bare = (one: string) => (one === OLLAMA_REGISTRY_SITE ? OLLAMA_REGISTRY_SITES : one.replace("https://", ""));
  const site = sites.length === 1 && sites[0] !== OLLAMA_REGISTRY_SITE ? sites[0]! : sites.map(bare).join(", ");
  return { site, what: tags.join(", "), size };
}

/**
 * The box for a community copy typed into the name box (owner/model:tag, or hf.co/owner/model:tag). Shown every time,
 * never skipped because the site was seen before. bonsAI goes by the NAME only, so the words never claim to know who
 * uploaded the model: they say it may not come from its maker, that who made it, what is inside and its licence are not
 * checked (and the licence may not be the original model's), that hf.co may fetch the files from other servers (only for
 * a name with hf.co or huggingface.co in front), and which licence levels use it. A name whose family the licence list
 * does not know is not used at the middle level either, and the box says so. Null for a name in Ollama's own library (no
 * slash, or library/...).
 */
export function communityCopyDownloadBox(tag: string): DownloadBoxOptions | null {
  const name = tag.trim();
  const kind = communityCopyKind(name);
  if (!kind) return null;
  const host = pullTagHost(name);
  const where = host || "Ollama's library";
  const otherServers = host ? ` ${host} may fetch its files from other servers.` : "";
  const levels =
    kind === "known"
      ? "bonsAI will not use it at “Open source only”. “Also open-weight models” and “Any installed model” will use it."
      : "bonsAI does not know this model, and will use it only if you allow that under Advanced.";
  return {
    always: true,
    title: "Download a community copy?",
    actionLabel: "Download",
    body:
      `This model, on ${where}, may not come from its maker. bonsAI cannot check who made it, what is inside it, or what licence it has. ` +
      `The licence may not be the original model's.${otherServers} ${levels}`,
  };
}

/** KnowledgeBaseSection.tsx's own title for the meaning-search model offer says about 270 MB. */
export const MEANING_SEARCH_MODEL_NOTICE: DownloadNotice = modelPullNotice(["nomic-embed-text"], NOTE_SEARCH_MODEL_DOWNLOAD_SIZE.label);

/** The starter set's two speech models (voice_model_download_service.py: tiny.en 78 MB, base.en 148 MB). */
export const SPEECH_MODELS_NOTICE: DownloadNotice = {
  site: HUGGING_FACE_SITE,
  what: "the tiny.en and base.en speech models",
  size: SPEECH_MODELS_DOWNLOAD_SIZE.label,
  short: { what: "speech models" },
};

/**
 * The build image's own package servers. The image is Ubuntu's (the whisper.cpp project builds it from ubuntu:22.04), so
 * its apt sources are archive.ubuntu.com and security.ubuntu.com. The build writes the sources it really used into the
 * engine record (voice_engine_record.py), so a Deck can confirm these two. Each is a download network that may hand a
 * file on to another site, hence the last words of the long form.
 */
export const VOICE_BUILD_PACKAGE_SITES = ["archive.ubuntu.com", "security.ubuntu.com"] as const;
/** The short form, for the checklist row, which has one line (its rows are a fixed height). */
export const VOICE_BUILD_PACKAGE_SITES_SHORT = VOICE_BUILD_PACKAGE_SITES.join(", ");
/** The long form, for the download box and the setup card's small print. */
export const VOICE_BUILD_PACKAGE_SITES_LONG = `${VOICE_BUILD_PACKAGE_SITES.join(" and ")}, and the sites they hand off to`;

/**
 * The voice engine, which the starter set builds last (starter_voice_engine.py): an image pulled from ghcr.io,
 * then a container that fetches compilers from the image's package servers and compiles the program.
 */
export const VOICE_ENGINE_NOTICE: DownloadNotice = {
  site: VOICE_ENGINE_IMAGE_SITE,
  what: `the voice engine's build image, which then fetches its compilers from ${VOICE_BUILD_PACKAGE_SITES_LONG}`,
  size: VOICE_ENGINE_DOWNLOAD_SIZE.label,
  // The short box names the same three sites, and the same hand-off, in one line.
  short: { sites: `ghcr.io, ${VOICE_BUILD_PACKAGE_SITES.join(", ")} and sites they hand off to`, what: "voice engine and compilers" },
};

/** The library's size is only known once its list file has been fetched. */
export const KNOWLEDGE_LIBRARY_NOTICES: DownloadNotice[] = [
  { site: HUGGING_FACE_SITE, what: "the knowledge base", size: null },
  { site: GITHUB_SITE, what: "the knowledge base if Hugging Face does not answer", size: null },
];

/**
 * Reinstall voice engine (an engine and a model that are already there): it removes both and fetches both again, so the
 * box names both sites as the Install box does, with the model's real size (the Install box says the model's size is
 * not known; Reinstall's one model is).
 */
export function voiceReinstallNotices(model: string): DownloadNotice[] {
  return [
    VOICE_ENGINE_NOTICE,
    { site: HUGGING_FACE_SITE, what: `the ${model} speech model`, size: speechModelDownloadSize(model).label },
  ];
}

/** What the Reinstall box says besides its site lines: what is removed first, how much is fetched, and what a Cancel leaves. */
export function voiceReinstallExplanation(model: string): string {
  const total = totalDownloadSize([VOICE_ENGINE_DOWNLOAD_SIZE, speechModelDownloadSize(model)]);
  return (
    `This removes the voice engine and the speech model first, then downloads and builds them again: ${total} in all, ` +
    "plus the compilers the build fetches. The build takes a few minutes, and voice input does not work until it is done. " +
    "If you cancel, tap Install voice engine to finish."
  );
}

/** The voice engine is built in a container image the first time; the speech model is a file. */
export function voiceEngineNotices(opts: { engineReady: boolean; modelReady: boolean; model: string }): DownloadNotice[] {
  const out: DownloadNotice[] = [];
  if (!opts.engineReady) {
    out.push(VOICE_ENGINE_NOTICE);
  }
  if (!opts.modelReady) {
    out.push({ site: HUGGING_FACE_SITE, what: `the ${opts.model} speech model`, size: null });
  }
  return out;
}
