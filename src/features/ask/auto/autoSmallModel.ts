/**
 * Title: The small model Auto answers with when memory is short
 *
 * Purpose: When a game leaves too little memory for the usual AI, Auto mode answers with one small model
 * instead of warning. This file names that model and the size of its download, for the boxes and lines that
 * mention it. It is the screen's copy of the back end's `AUTO_SMALL_MODEL_TAG` and
 * `AUTO_SMALL_MODEL_DOWNLOAD_LABEL` (py_modules/backend/ollama/auto_small_model.py).
 *
 * Used for: the box that offers the small model's download (plan 110b lane AE) and the lines that name it.
 *
 * Solves: Swapping the model later is a one-line change on each side; tests/test_auto_small_model_parity.py
 * fails if the two sides are changed alone.
 *
 * Does not: decide when the small model is used (the back end does), or download anything.
 */
export const AUTO_SMALL_MODEL_TAG = "qwen3:1.7b" as const;

/** The size of the download, as the offer box words it. */
export const AUTO_SMALL_MODEL_DOWNLOAD_LABEL = "1.4 GB" as const;
