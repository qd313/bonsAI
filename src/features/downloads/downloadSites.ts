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
import type { DownloadNotice } from "./downloadNotice";
import {
  NOTE_SEARCH_MODEL_DOWNLOAD_SIZE,
  OLLAMA_DOWNLOAD_SIZE,
  SPEECH_MODELS_DOWNLOAD_SIZE,
  VOICE_ENGINE_DOWNLOAD_SIZE,
} from "./downloadSizes";

/** local_ollama_setup_service.py: OLLAMA_OFFICIAL_INSTALL_SH; and ollama_binary_install.py: RELEASES_URL (GITHUB_SITE). */
const OLLAMA_SITE = "https://ollama.com";
/** ollama_catalog_service.py: REGISTRY_HOST -- where `ollama pull` and the size lookups go. */
const OLLAMA_REGISTRY_SITE = "https://registry.ollama.ai";
/** voice_engine_build_service.py: WHISPER_CPP_IMAGE. */
const VOICE_ENGINE_IMAGE_SITE = "https://ghcr.io";
/** voice_model_download_service.py: VOICE_STT_MODEL_SPECS urls; knowledge_base_schema.py: DEFAULT_MANIFEST_HF_URL. */
const HUGGING_FACE_SITE = "https://huggingface.co";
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
 * github.com hands it to, the rest from ollama.com, so the one line names all three. It is only listed when the box
 * installs Ollama itself, and no longer than the line it replaced ("... ollama.com to download Ollama, if it is not
 * installed yet ..."): the starter box pins it to two lines, so the three are written without "https://" and without
 * "and" (the other lines of the box keep the full address).
 */
const OLLAMA_AND_GITHUB_SITES = [OLLAMA_SITE, GITHUB_SITE, GITHUB_FILES_SITE].map((site) => site.replace("https://", "")).join(", ");
export const OLLAMA_PROGRAM_NOTICE: DownloadNotice = {
  site: OLLAMA_AND_GITHUB_SITES,
  what: "Ollama",
  size: OLLAMA_DOWNLOAD_SIZE.label,
};

/** "Update AI & models": the newest Ollama, then newer copies of the models already installed. */
export const UPDATE_AI_NOTICES: DownloadNotice[] = [
  { site: OLLAMA_AND_GITHUB_SITES, what: "the newest Ollama", size: null },
  { site: OLLAMA_REGISTRY_SITE, what: "newer versions of the models you have installed", size: null },
];

/** One or more models by name; `size` from the bundled catalog when every one has a size. */
export function modelPullNotice(tags: readonly string[], size: string | null): DownloadNotice {
  return { site: OLLAMA_REGISTRY_SITE, what: tags.join(", "), size };
}

/** KnowledgeBaseSection.tsx's own title for the meaning-search model offer says about 270 MB. */
export const MEANING_SEARCH_MODEL_NOTICE: DownloadNotice = modelPullNotice(["nomic-embed-text"], NOTE_SEARCH_MODEL_DOWNLOAD_SIZE.label);

/** The starter set's two speech models (voice_model_download_service.py: tiny.en 78 MB, base.en 148 MB). */
export const SPEECH_MODELS_NOTICE: DownloadNotice = {
  site: HUGGING_FACE_SITE,
  what: "the tiny.en and base.en speech models",
  size: SPEECH_MODELS_DOWNLOAD_SIZE.label,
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
};

/** The library's size is only known once its list file has been fetched. */
export const KNOWLEDGE_LIBRARY_NOTICES: DownloadNotice[] = [
  { site: HUGGING_FACE_SITE, what: "the knowledge library", size: null },
  { site: GITHUB_SITE, what: "the knowledge library if Hugging Face does not answer", size: null },
];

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
