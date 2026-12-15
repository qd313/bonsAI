/**
 * Title: Open the AI models box's folded words
 * Purpose: The words, "Type a name", the starter set and the Suggested models sit behind one button above the model
 *          list (plan 111), so a test that presses one of them opens that button first, as a person does.
 * Used for: the AI models box's tests.
 * Does not: move the ring by a press; a walk test presses its way there.
 */
import { fireEvent } from "@testing-library/react";

export const foldButton = (container: HTMLElement) => container.querySelector<HTMLButtonElement>(".bonsai-pullmodels-fold")!;

export function openModelWords<T extends { container: HTMLElement }>(view: T): T {
  const fold = foldButton(view.container);
  if (fold.getAttribute("aria-expanded") !== "true") fireEvent.click(fold);
  return view;
}
