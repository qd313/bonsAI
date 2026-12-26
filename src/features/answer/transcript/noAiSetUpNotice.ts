/**
 * Title: The answers that carry a button to the AI tab, as the screen recognises them
 *
 * Purpose: Name the words of the answers the back end gives when there is no AI to ask (Ollama not installed or
 * not reachable) or no model it may use (all passed over, or none can chat), and say whether a piece of answer
 * text is one of them.
 *
 * Used for: MainTabChatTranscript.tsx, which shows a button that opens the AI tab under that answer.
 *
 * Solves: A question that cannot be answered for want of a usable model must not end with no way to the AI
 * tab, so the screen adds that row. The answer travels as plain text, so the screen finds it by its words:
 * tests/test_ollama_ask_service.py reads this file to prove the "not set up" opening matches
 * backend/ollama/ollama_routing.py (AI_NOT_SET_UP_MESSAGE_START), and tests/contracts/passed-over-messages.json
 * holds the other answers for both sides.
 *
 * Does not: Draw the row (ChatTranscriptHintRows.tsx), or decide what the message says past the
 * opening (the back end does).
 */

const NO_AI_SET_UP_MESSAGE_START = "The AI is not set up on this Deck yet.";

const NO_CHAT_MODEL = /^No AI model (?:on this Deck|on your PC) can chat yet\. /;
/* A model name has no spaces. The last sentence is one of the plugin's own, so an AI's words are not taken for it. */
const PASSED_OVER =
  /^\S+(?: and \d+ more)?(?: on your PC)? (?:was|were) not used\. [^\n]*?(?:Turn that off in AI models, or (?:install the starter set there|put another model on the PC)|Allow (?:it|them) in AI models, under Advanced|Install the starter set in AI models|Put another model on the PC)\./;

/* In: the newest answer text. Out: true when it is one of the answers that carry the button to the AI tab. */
export function offersOllamaTab(text: string | null | undefined): boolean {
  if (typeof text !== "string") return false;
  const words = text.trimStart();
  return words.startsWith(NO_AI_SET_UP_MESSAGE_START) || NO_CHAT_MODEL.test(words) || PASSED_OVER.test(words);
}
