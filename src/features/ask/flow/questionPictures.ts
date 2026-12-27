/**
 * Title: How many pictures the question on its way went with
 *
 * Purpose: Keep the number of screenshots of the one question that is being asked, so its bubble can carry the picture
 * sign before there is a saved copy of it to read. A saved question keeps its own pictures and is counted from those.
 *
 * Used for: whoseWords.ts (every question sent is noted here), useChatSlots.ts (a question a chat file still owes an
 * answer to) and MainTabChatTranscript.tsx (the live question's bubble).
 *
 * Solves: The box is emptied of its picture as the question goes out, so nothing on screen could tell a question sent with
 * a screenshot from one without. It is kept outside the screen, as the panel can be closed and opened again mid-answer.
 *
 * Does not: Keep the picture or its path, or more than the last question: only one is ever on its way. It does not know
 * the pictures of a follow-up line sent from the box ("Too long" and its like): those are counted once the answer is in.
 */
import type { LastExchangeSnapshot } from "../../../types/backgroundAsk";

let noted: { words: string[]; count: number } | null = null;

/** In: how many pictures a question has, and every form of its words (as sent, as shown). */
export function noteQuestionPictures(count: number, ...words: string[]): void {
  noted = { words: words.map((w) => w.trim()), count };
}

/**
 * In: the words of the live question's bubble, and the answered exchange once nothing is on its way (else null).
 * Out: how many pictures went with that question, 0 when nobody knows of any.
 */
export function picturesOfLiveQuestion(shown: string, answered: LastExchangeSnapshot | null | undefined): number {
  const words = shown.trim();
  const own = answered && [answered.question, answered.originalQuestion].some((q) => q?.trim() === words);
  if (own && answered.attachments?.length) return answered.attachments.length;
  return noted?.words.includes(words) ? noted.count : 0;
}
