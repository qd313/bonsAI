/**
 * Title: The "From the notes" block's own open/closed state
 * Purpose: Own which turns have their "From the notes" block open — independent per turn, since
 * several can reasonably be open at once while scrolling back through a chat — and scroll a
 * block's own header into view the moment it opens, or closes with its header off the top.
 * Used for: MainTabChatTranscript, once per chat, handed to every turn's own block.
 * Solves: Keeps the block's per-turn open state and its scroll-on-open effect together, out of
 * the transcript component's own body. Takes no argument: nothing here reaches outside itself.
 * Does not: Draw the block — buildKbNotesBlockElement.tsx does that, using the state this hands
 * back. Does not decide what counts as "open by default" for a note nobody has touched yet — that
 * judgement call (KB_NOTES_BLOCK_OPEN_BY_DEFAULT) lives here because nothing else needs it.
 * Caution: MainTabChatTranscript calls this from the exact spot the block occupies — see
 * tests/test_ask_hook_order.py's `hook_sequence` for why that position matters.
 */
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { findScrollablePanel, scrollElementTopToPaneTop } from "../../shared/dpad/chatPanelScroll";

/*
 * The "From the notes" block, under a reply that used a note from the knowledge base or a shared
 * troubleshooting tip, is closed by default. Flipping this one constant to `true` is the entire
 * change to open it by default.
 */
const KB_NOTES_BLOCK_OPEN_BY_DEFAULT = false;

export interface KbNotesFold {
  isKbNotesOpen: (turnKey: string) => boolean;
  toggleKbNotesOpen: (turnKey: string) => void;
  /** The block's own header row, one per turn key — see this file's header for why it is
   *  separate from the whole-Focusable registry buildKbNotesBlockElement.tsx keeps. */
  kbNotesHeaderElRefs: MutableRefObject<Record<string, HTMLElement | null>>;
}

/**
 * Every hook below must keep its position. React matches hooks by the order they run in.
 */
export function useKbNotesFold(): KbNotesFold {
  const [kbNotesOpenByTurn, setKbNotesOpenByTurn] = useState<Record<string, boolean>>({});
  const isKbNotesOpen = (turnKey: string) =>
    kbNotesOpenByTurn[turnKey] ?? KB_NOTES_BLOCK_OPEN_BY_DEFAULT;
  /**
   * The block's own header row, one per turn key — separate from `kbNotesBlockEls` (the whole
   * Focusable, header plus body) because opening the block has to scroll to the HEADER alone,
   * not to the block's own bottom edge. Measured on the Deck: a three-note block
   * opens to about 970 px in a 366 px pane, and a pane that scrolls to follow the growing
   * Focusable's own bottom edge leaves the header 768 px above the top — a person would have to
   * scroll back up to read the very first note the press was meant to reveal.
   */
  const kbNotesHeaderElRefs = useRef<Record<string, HTMLElement | null>>({});
  /** The block just opened or closed that has not been looked at yet. A second press at once replaces the first. */
  const justToggledRef = useRef<{ turnKey: string; opened: boolean } | null>(null);
  /** The frame the scroll is waiting for, or null. */
  const scrollFrameRef = useRef<number | null>(null);
  const toggleKbNotesOpen = (turnKey: string) =>
    setKbNotesOpenByTurn((prev) => {
      const wasOpen = prev[turnKey] ?? KB_NOTES_BLOCK_OPEN_BY_DEFAULT;
      justToggledRef.current = { turnKey, opened: !wasOpen };
      return { ...prev, [turnKey]: !wasOpen };
    });
  /*
   * Runs after every render (no dependency array — the ref, not a dependency, is what gates it)
   * so it always sees the DOM the just-committed open state produced. `requestAnimationFrame`
   * lets that paint settle first, the same reason `isStreamSettling` elsewhere in this file
   * waits a frame — scrolling before layout has caught up would measure the block's old,
   * still-closed height. A redraw before that frame leaves it booked: cancelling it there dropped
   * the scroll for good, and booking a new one each time could put it off for as long as an answer
   * is being written. The header is looked up in the frame, because the redraw may have replaced it.
   */
  useEffect(() => {
    if (!justToggledRef.current || scrollFrameRef.current !== null) return;
    scrollFrameRef.current = requestAnimationFrame(() => {
      scrollFrameRef.current = null;
      const toggled = justToggledRef.current;
      justToggledRef.current = null;
      const header = toggled ? kbNotesHeaderElRefs.current[toggled.turnKey] : null;
      // Closed part-way down its text, the block is only its header again, and that is above the screen.
      const paneTop = header && findScrollablePanel(header)?.getBoundingClientRect().top;
      if (header && !toggled!.opened && !(header.getBoundingClientRect().top < (paneTop ?? -Infinity))) return;
      // Not scrollIntoView: that honours the pane's 116 px scroll-padding-top and left the header
      // where it already was (see scrollElementTopToPaneTop).
      if (header) scrollElementTopToPaneTop(header);
    });
  });
  useEffect(
    () => () => {
      if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    },
    [],
  );

  return { isKbNotesOpen, toggleKbNotesOpen, kbNotesHeaderElRefs };
}
