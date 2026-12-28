/**
 * Title: Whether the question on its way is the person's own words
 *
 * Purpose: A Stop before any words puts the question back into the question box, to be changed and sent again. That is
 * for words the person had there. A button under an answer (a choice, "Still stuck", a tapped word, a missing
 * achievement) sends its own words, and those stay out of the box. So does the line that "Too long" and its like
 * write into the box, when it was sent as it was. The picture the person had attached comes back with the words, and
 * only with them; a picture that a button took along from an older question does not.
 *
 * Used for: useBonsaiAskOrchestration.ts: each question sent is noted here, and a Stop asks.
 *
 * Solves: After a choice button and a Stop, the button's short words stood in the question box and stayed there
 * (workshop:test-evidence/plan117-B3-RA-REPLY.json). And a question that came back without its picture was sent again
 * without it.
 *
 * Does not: Touch the box, or remember more than the last question sent: a Stop is only ever about that one. It is
 * kept outside the screen, because the panel can be closed and opened again while the answer is written.
 */
import type { AskAttachmentSnapshot, ReplyFollowUpPending } from "../../../types/backgroundAsk";
import type { AskAttachment } from "../../../types/bonsaiUi";
import { noteWishQuestion } from "../../settings/settingsWish";
import { composeChipAutofillPrefix, replyMicroActionById } from "../../answer/reply-actions/replyMicroActions";
import { wereAButtonsWords } from "./questionBox";
import { noteQuestionPictures } from "./questionPictures";

/** The last question sent, when it was a button's: the whole of it and the words shown for it. Else null. */
let buttonsQuestion: { sent: string; shown: string } | null = null;
/** The last question sent that is the person's own, with its picture. */
let ownQuestion: { sent: string; shown: string; picture: AskAttachment | null } | null = null;
/** The last picture that stood in the box, whole: a question keeps no small image of it. */
let inTheBox: AskAttachment | null = null;

export function notePictureInTheBox(picture: AskAttachment | null): void {
  if (picture) inTheBox = picture;
}

/**
 * A question goes out. `button`: the caller knows its words are a button's. Words shown in place of others always are.
 * Asked again (not from the box), a button's question is still the button's. `pictures`: the ones the person asked
 * with, none when a button brought them.
 */
export function noteQuestionSent(ask: {
  sent: string;
  shown: string;
  fromBox: boolean;
  button: boolean;
  pictures: AskAttachmentSnapshot[];
  /** The address the question goes to, for the look behind its answer. */
  pcIp: string;
}): void {
  const { sent, shown, fromBox, button, pictures, pcIp } = ask;
  /* Only the person's own words, without a picture, may be a wish about a setting (settingsWish.ts). */
  const own = fromBox && !button && pictures.length === 0 && shown === sent && !wereAButtonsWords(sent);
  noteWishQuestion(own ? sent : null, pcIp);
  noteQuestionPictures(pictures.length, sent, shown);
  const first = (pictures[0] as AskAttachment | undefined) ?? null;
  ownQuestion = { sent, shown, picture: first && first.path === inTheBox?.path ? inTheBox : first };
  const again = !fromBox && buttonsQuestion?.sent === sent;
  buttonsQuestion = button || again || shown !== sent ? { sent, shown } : null;
}

/** Whether `words` are the line a follow-up button wrote into the box, unchanged. */
export function isUntouchedFollowUp(words: string, followUp: ReplyFollowUpPending | null): boolean {
  const action = followUp ? replyMicroActionById(followUp.chipId) : undefined;
  return Boolean(followUp && action) && words === composeChipAutofillPrefix(action!, followUp!.parentQuestion).trim();
}

/** Whether a Stop may put these words into the question box. A panel opened again knows the whole question only. */
export function mayGoBackIntoTheBox(words: string): boolean {
  return words !== buttonsQuestion?.sent && words !== buttonsQuestion?.shown;
}

/** The picture that goes back into the box with these words, or null. */
export function pictureAskedWithOwn(words: string): AskAttachment | null {
  return ownQuestion && (words === ownQuestion.sent || words === ownQuestion.shown) ? ownQuestion.picture : null;
}
