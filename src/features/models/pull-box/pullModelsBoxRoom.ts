/**
 * Title: Where every point of the AI models box's height goes
 *
 * Purpose: The heights that decide how many model rows the box shows, in one place. The maintainer's bar (plan 111):
 * on the Deck's own screen five model rows whole with the list at its top and four at every step of a walk, with the AI
 * on the Deck or on a PC, on every Text size. So everything above the list has a fixed height that the Text size does
 * not move, and the list gets the rest:
 *
 *     page 534  -  everything outside the body 270  =  264, plus 6 the body is lifted into the gap under the title = 270
 *     270  -  ring room 4  -  tools 24  -  gap 4  -  try order 24  -  gap 4  =  list 210
 *     list 210  -  column names 25.7  =  184.3  =  5.3 rows of 34.7
 *
 * Used for: gamepadAndPullModels.ts (the styles), OllamaModelsHubModal.tsx (the body).
 * PullModelsModal.listRoom.test.tsx adds the drawn styles up again and fails if a row is lost.
 *
 * Does not: measure anything. Steam's own numbers (title line, gaps, footer) were read off the Deck
 * (workshop:test-evidence/plan111-P111-M5-MODELS-ROWS.json).
 */

/** Steam's title line and the gap it leaves under it. */
export const STEAM_TITLE_PX = 28;
export const STEAM_TITLE_GAP_PX = 10;
/** Where the count line starts: "AI models" in Steam's title type is 105 wide, then the drawn 14. */
export const TITLE_WORDS_END_PX = 119;
/** The body starts this far inside the gap under the title. */
export const BODY_LIFT_PX = 6;
/**
 * The tallest the body may be and still leave the dialog's own title, Done and Cancel on screen. Measured on the Deck's
 * own screen 2026-09-23 (workshop:test-evidence/plan64-MODELS-LIST-CAP-01-try2.json): the page is 534 tall, Steam's top
 * and bottom bars take 40 and 42, the dialog sits 24 below the top bar, and its own padding, title, gaps and footer take
 * 156: 262 in all. 270 leaves 8 of slack; the lift gives 6 back without making the dialog taller. An older cap, 72vh,
 * pushed Done 46 below the visible edge. Fixed points rather than vh because every part is a fixed size; 520 still caps
 * it on a tall monitor.
 */
export const HUB_BODY_MAX_HEIGHT = `min(calc(100vh - ${270 - BODY_LIFT_PX}px), 520px)`;
/** Above the tools, inside the box that cuts off whatever sticks out: the ring drawn around a switch. */
export const RING_ROOM_PX = 4;
/** How far the ring reaches outside its button. A part that cuts off what sticks out gets this much padding at its side
 *  and the same margin back, so its ring room moves nothing. */
export const RING_REACH_PX = 5;
/** The body's words end this far in from the right edge Steam gives them. */
export const BODY_RIGHT_PX = 4;
/** The tools' line and the try-order line. */
export const TOOL_LINE_PX = 24;
/** Between the tools, the try-order line and the list. */
export const LINE_GAP_PX = 4;
/** One line of a two-line cell or note, so two of them fit a 24-point line on every Text size. */
export const CELL_LINE_PX = 12;
