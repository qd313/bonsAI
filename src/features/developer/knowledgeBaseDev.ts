/**
 * Title: Knowledge base seed path
 * Purpose: Deck filesystem path constant for the deployed seed knowledge-base corpus.
 * Used for: KnowledgeBaseSection and the back end's knowledge_base_service QA wiring.
 * Solves: Single documented location for seed KB content after scripts/build deploy.
 * Does not: Index or search documents — backend service owns ingestion and retrieval.
 */
export const SEED_KB_SOURCE_DIR = "~/homebrew/settings/bonsAI/seed-knowledge-base";
