/**
 * Title: AI reply markdown renderer
 *
 * Purpose: Turns one chunk of an AI answer's raw markdown text into the
 * actual page — paragraphs, lists, code blocks, links — and handles two
 * special cases along the way: a spoiler fence that a Strategy Guide answer
 * can hide until it is tapped open, and, for a game the knowledge library
 * holds words for, turning a glossary word inside the text into a tappable
 * chip that can ask a follow-up question about it.
 *
 * Used for: MainTabChatTranscript, for both a reply still streaming in and
 * one already finished.
 *
 * Solves: One shared, memoised place to turn markdown into Deck-safe
 * elements, so a spoiler fence's own show/hide state and D-pad wiring do not
 * have to be built again everywhere an answer might contain one.
 *
 * Does not: Decide where an answer is cut into pieces for the D-pad to stop
 * on — that split happens before this file ever sees the text
 * (splitResponseIntoChunks.ts). Does not decide whether a spoiler should start already
 * open — a caller passes that in already decided.
 *
 * How it works:
 * 1. MainTabBonsaiAiMarkdownChunk, the exported component, builds one set of
 *    rendering rules through buildMdComponents(), kept memoised so a chunk of
 *    text that has not changed is not re-parsed on every animation frame
 *    while the rest of the reply is still streaming in.
 * 2. buildMdComponents() replaces react-markdown's usual element for several
 *    markdown tags — a paragraph becomes a div instead of a p once a
 *    glossary chip might land inside it, since a Focusable chip cannot
 *    legally sit inside a p — and intercepts one special fenced-code
 *    language, bonsai-spoiler.
 * 3. A spoiler fence, when spoiler hiding is turned on, is not drawn as a
 *    code block at all: it is handed to BonsaiSpoilerFence(), which draws
 *    either a "tap to show" cover or the revealed text, and holds its own
 *    open/closed state.
 * 4. Where the library has glossary words for the current game
 *    (glossaryStore, asked for by MainTabChatTranscript before the answer
 *    streams in), a parse step (rehypeGlossaryFirstUse, glossaryFirstUse.ts)
 *    marks each word's FIRST mention in the whole answer (text straight in a
 *    paragraph or list item, or one level into bold or italic), and the span
 *    renderer draws that mark as a tappable DrgGlossaryTermChip. Later
 *    mentions stay plain; the pieces before this one are passed in as
 *    `glossaryBefore`. Chosen over a counter in the draw code because the
 *    text is the same every time and the draw order is not.
 *
 * Gotchas:
 * - Revealing or hiding a spoiler unmounts the Focusable the D-pad ring was
 *   sitting on. Steam then leaves the ring unowned, or drops it somewhere
 *   unrelated, unless something hands it back — see ringOnTwin() and
 *   the restoreRingRef note inside BonsaiSpoilerFence for how this file
 *   catches that.
 * - The expanded spoiler's own B-button handling goes through
 *   onCancelButton, not onButtonDown: returning true from onButtonDown does
 *   not stop Steam's own back-out, so a bare press there could not make B
 *   re-hide the spoiler instead of leaving the whole reply.
 */
import type { Components, Options } from "react-markdown";
import type { ReactNode } from "react";
import { isValidElement, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Focusable } from "@decky/ui";

import { mayStayOpen } from "../../spoilers/openedCoverWords";
import { registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { ringOnTwin } from "../../../shared/dpad/coverRing";
import { registerOpenCoverHideLine, registerSpoilerFence } from "../../../shared/dpad/spoilerFenceRegistry";
import { isOkDeckButtonEvent } from "../../../shared/dpad/focusNavigation";
import {
  GLOSSARY_HIT_CLASS,
  rehypeGlossaryFirstUse,
  usedGlossaryIds,
} from "../../glossary/glossaryFirstUse";
import { DrgGlossaryTermChip } from "../../glossary/GlossaryTermChip";
import { useGlossaryTerms, type DrgGlossaryTerm } from "../../glossary/glossaryStore";
import { SCRAMBLE_SLOT_MARK } from "../stream/streamScrambleMath";
import { protonPathCode } from "../../proton-folder/protonPathCode";
import { textPx } from "../../../styles/textPx";
import { keepSentencesBesideMarks } from "../../spoilers/keepSentencesBesideMarks";
import { coverHasNoWords, coverWords, PANEL_REMARK_PLUGINS } from "./markdownFenceReader";

/** Per-mount counter for spoiler fence ids; only needs to be unique among mounted fences. */
let spoilerFenceSeq = 0;

/*
 * Whether any `bonsai-spoiler` fence anywhere is currently revealed, for the
 * "From the notes" block — that block must stay off a reply until its own spoiler cover (if it
 * has one) has been opened, and MainTabChatTranscript.tsx is the file that draws it, several
 * components away from this one's own open/closed state.
 *
 * A plain module count plus a subscriber list, not a prop threaded down through
 * buildAnswerBubbleElement.tsx to here. A global count
 * rather than one keyed per turn or per fence id is a deliberate simplification, safe today
 * because only one turn's answer is ever mounted at a time — MainTabChatTranscript.tsx only
 * renders a turn's answer body (and so only ever mounts this file's own spoiler fences) while
 * that turn matches `expandedTurnKey`, so "any fence open, anywhere" and "any fence open, on the
 * one turn currently on screen" are the same fact today. Revisit if that ever stops being true
 * (e.g. more than one turn's answer rendered open at once).
 *
 * No DOM event is used to signal a change — `window`/`document` are not reliable across this
 * plugin's own boundary (AGENTS.md, "The Steam Deck focus graph": plugin code and the panel it
 * draws into can be different documents) — so this is a plain in-memory subscriber list instead.
 */
let openSpoilerFenceCount = 0;
const spoilerOpenChangeListeners = new Set<() => void>();

function notifySpoilerOpenChange(): void {
  spoilerOpenChangeListeners.forEach((listener) => listener());
}

/** True while at least one spoiler fence anywhere is revealed. */
export function anySpoilerFenceOpen(): boolean {
  return openSpoilerFenceCount > 0;
}

/** Subscribe to every open/closed change. Returns the unsubscribe function. */
export function subscribeToSpoilerFenceOpenChange(listener: () => void): () => void {
  spoilerOpenChangeListeners.add(listener);
  return () => {
    spoilerOpenChangeListeners.delete(listener);
  };
}

/** Test-only reset, the same shape spoilerFenceRegistry.ts's own resetSpoilerFenceRegistry is. */
export function resetSpoilerFenceOpenCountForTests(): void {
  openSpoilerFenceCount = 0;
  spoilerOpenChangeListeners.clear();
}

export type MainTabBonsaiAiMarkdownChunkProps = {
  source: string;
  /** When false, ```bonsai-spoiler bodies render inline (no collapse). */
  spoilerMaskingEnabled?: boolean;
  /** When masking is on, start expanded if the last reply had spoiler consent and Settings allow it. */
  spoilerDefaultExpanded?: boolean;
  /** Turn's game AppID. The library's glossary words for this game, if it has any, are marked up. */
  appId?: string | null;
  /** Wired to onAskOllama by MainTabChatTranscript; starts a new Ask turn about the tapped term. */
  onDrgGlossaryExplainFurther?: (term: DrgGlossaryTerm) => void;
  /**
   * The scramble: when set, the first SCRAMBLE_SLOT_MARK character in `source` becomes an
   * empty `<span class="bonsai-stream-scramble">` handed to this ref, right where the mark sits --
   * at the end of whatever bold, list item or heading the settled text ends in. The scramble writes
   * the churning letters into that span itself; React never touches its contents.
   */
  scrambleSlotRef?: (el: HTMLSpanElement | null) => void;
  /**
   * The text of the answer's pieces drawn before this one, joined by GLOSSARY_BEFORE_SEPARATOR
   * (glossaryFirstUse.ts): a glossary word they already underlined is plain here. One string so the
   * memo below still compares by value; empty or missing for the first piece.
   */
  glossaryBefore?: string;
};

type MdArgs = {
  spoilerMaskingEnabled: boolean;
  spoilerDefaultExpanded: boolean;
  depth: number;
  /**
   * Reads the game's glossary words at the moment of drawing (none means no glossary markup). A reader and
   * not the list itself, so a list that arrives or changes never makes a new set of rules: see
   * MainTabBonsaiAiMarkdownChunk for what a new set would do to an opened cover.
   */
  glossaryTerms: () => readonly DrgGlossaryTerm[];
  onDrgGlossaryExplainFurther?: (term: DrgGlossaryTerm) => void;
  scrambleSlotRef?: (el: HTMLSpanElement | null) => void;
};

/** What react-markdown takes for its parse steps. */
type RehypePlugins = NonNullable<Options["rehypePlugins"]>;

/**
 * What a spoiler block starts with: no glossary word used yet. A block is parsed on its own and what
 * it underlines is not counted for the text around it -- see glossaryFirstUse.ts, "Does not".
 */
const NOTHING_USED: ReadonlySet<string> = new Set();

/** The class the slot mark's span carries in the tree, so the `span` renderer can tell it apart. */
const SCRAMBLE_SLOT_CLASS = "bonsai-stream-scramble-slot";

/** The little of a markdown tree node this file touches: text carries a value, elements children. */
type TreeNode = {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: TreeNode[];
};

/**
 * A rehype step that swaps the scramble's slot mark, wherever it landed in the parsed text, for an
 * empty span carrying SCRAMBLE_SLOT_CLASS -- done on the tree rather than on the source because the
 * mark has to end up INSIDE the block its text belongs to, and only the parsed tree knows which.
 */
function rehypeScrambleSlot() {
  const walk = (node: TreeNode): void => {
    if (!node.children) return;
    const out: TreeNode[] = [];
    for (const child of node.children) {
      if (child.type === "text" && child.value?.includes(SCRAMBLE_SLOT_MARK)) {
        const [before, ...rest] = child.value.split(SCRAMBLE_SLOT_MARK);
        if (before) out.push({ type: "text", value: before });
        out.push({ type: "element", tagName: "span", properties: { className: [SCRAMBLE_SLOT_CLASS] }, children: [] });
        const after = rest.join("");
        if (after) out.push({ type: "text", value: after });
        continue;
      }
      walk(child);
      out.push(child);
    }
    node.children = out;
  };
  return (tree: TreeNode) => walk(tree);
}
const SCRAMBLE_SLOT_PLUGINS = [rehypeScrambleSlot];

/**
 * The words inside a hidden block, without the line break the reader adds at the end. A block with
 * nothing in it (an answer cut off right after the opening mark, or a block closed at once) reaches
 * the draw step with no children at all, and String() of that is the word "undefined", which an
 * opened cover would show. Nothing arrived means no words.
 */
function fenceBodyText(children: ReactNode): string {
  return children == null || typeof children === "boolean" ? "" : String(children).replace(/\n$/, "");
}

/** All of a hidden block's words, those beside its opening mark too (coverWords), from the block's node and children. */
function allCoverWords(node: unknown, children: ReactNode): string {
  const meta = (node as { data?: { meta?: unknown } } | undefined)?.data?.meta;
  return coverWords(meta, fenceBodyText(children));
}

/*
 * In: whether spoiler hiding is on, whether a spoiler should start open,
 * how deep inside a nested spoiler this call is (a spoiler's own revealed
 * text can itself contain markdown, rendered through a second, nested
 * ReactMarkdown — depth stops that from masking a spoiler inside a spoiler),
 * a reader for the game's glossary words (none means no glossary markup), and the callback a
 * glossary chip uses to ask a follow-up question.
 * Out: a react-markdown Components table — one rendering function per
 * markdown tag this file cares about; every tag it does not mention falls
 * back to react-markdown's own default.
 * What can go wrong: a spoiler fence nested inside another spoiler fence is
 * rendered as plain text rather than a second collapsible cover — depth > 0
 * turns masking off on purpose, since a spoiler inside a spoiler was judged
 * not worth the added complexity.
 */
function buildMdComponents(args: MdArgs): Components {
  const {
    spoilerMaskingEnabled,
    spoilerDefaultExpanded,
    depth,
    glossaryTerms,
    onDrgGlossaryExplainFurther,
    scrambleSlotRef,
  } = args;
  /* The rules for a spoiler block's own text, made once: a new set on each draw would throw away the
     opened text, and with it a word that holds the highlight. */
  let innerRules: Components | undefined;
  const rulesInsideSpoiler = () =>
    (innerRules ??= buildMdComponents({
      spoilerMaskingEnabled,
      spoilerDefaultExpanded,
      depth: depth + 1,
      glossaryTerms,
      onDrgGlossaryExplainFurther,
    }));

  const base: Components = {
    /*
     * A glossary term chip is a Decky `Focusable`, which renders a `<div>` (@decky/ui's own type:
     * `RefAttributes<HTMLDivElement>`) — invalid inside `<p>`, whose content model is phrasing
     * content only. `<li>` has no such restriction (flow content), so only `p` needs this; when
     * glossary markup is off (a game the library has no words for, or whose words are not here yet) this
     * renders a real `<p>`. `.bonsai-md-p` is a class-only selector
     * (answerMarkdownFormatting.ts) so the swap changes nothing visually.
     */
    p: ({ children }) => {
      const Tag = glossaryTerms().length > 0 ? "div" : "p";
      return <Tag className="bonsai-md-p">{children}</Tag>;
    },
    /*
     * Never draw a real <img>: Steam's browser would fetch whatever web address an answer or a
     * saved chat names the moment it is drawn, with no press. Show the
     * picture's description as plain text; the address itself is dropped.
     */
    img: ({ alt }) => {
      const label = typeof alt === "string" ? alt.trim() : "";
      return <span className="bonsai-md-img-alt">{label ? `[image: ${label}]` : "[image]"}</span>;
    },
    ul: ({ children }) => <ul className="bonsai-md-ul">{children}</ul>,
    /* A part of a long answer can begin at "4.": without `start` it would draw as 1. */
    ol: ({ children, start }) => <ol className="bonsai-md-ol" start={start}>{children}</ol>,
    li: ({ children }) => <li className="bonsai-md-li">{children}</li>,
    pre: ({ children }) => {
      /*
       * react-markdown wraps every fenced code block's `code` output in `pre` regardless of what
       * `code` actually rendered, so a masked spoiler fence — a Decky `Focusable` with a real button
       * inside — ends up nested inside a `<pre class="bonsai-md-fenced-pre">` meant for monospace
       * text (confirmed by rendering: `.bonsai-spoiler-reveal-target` sits under `PRE.bonsai-md-
       * fenced-pre` in the DOM). `overflow-x: auto` on that class establishes a scroll/formatting
       * context around the fence that a `<pre>` was never designed to hold an interactive control
       * inside, and is the kind of cross-file coupling — between this `pre:` renderer and the `code:`
       * renderer's spoiler branch below — that a per-file review of the fence's own registry would
       * never surface. Render the fence directly, without the `<pre>`, so its geometry is exactly
       * what its own styles say it is.
       */
      const only = Array.isArray(children) ? children[0] : children;
      const onlyClassName =
        isValidElement(only) && only.props && typeof only.props === "object"
          ? (only.props as { className?: unknown }).className
          : undefined;
      const wrapsMaskedSpoiler =
        typeof onlyClassName === "string" &&
        onlyClassName.split(/\s+/).includes("language-bonsai-spoiler") &&
        spoilerMaskingEnabled &&
        depth === 0;
      /* An empty hidden block (the `code` rule below draws nothing for it, covers on or off) gets no
         code box either, or an empty padded box is left on the page. */
      const emptySpoilerBlock =
        depth === 0 &&
        typeof onlyClassName === "string" &&
        onlyClassName.split(/\s+/).includes("language-bonsai-spoiler") &&
        coverHasNoWords(
          allCoverWords(
            (only as { props: { node?: unknown } }).props.node,
            (only as { props: { children?: ReactNode } }).props.children
          )
        );
      if (emptySpoilerBlock) return null;
      if (wrapsMaskedSpoiler) {
        return <>{children}</>;
      }
      return <pre className="bonsai-md-fenced-pre">{children}</pre>;
    },
    code: ({ className, children, node, ...rest }) => {
      const isSpoiler =
        typeof className === "string" && className.split(/\s+/).includes("language-bonsai-spoiler");
      if (isSpoiler && depth === 0 && !spoilerMaskingEnabled) {
        const raw = keepSentencesBesideMarks(allCoverWords(node, children));
        if (coverHasNoWords(raw)) return null;
        return (
          <ReactMarkdown
            remarkPlugins={PANEL_REMARK_PLUGINS}
            rehypePlugins={[rehypeGlossaryFirstUse(glossaryTerms(), NOTHING_USED)]}
            components={rulesInsideSpoiler()}
          >
            {raw}
          </ReactMarkdown>
        );
      }
      if (isSpoiler && depth === 0 && spoilerMaskingEnabled) {
        const raw = keepSentencesBesideMarks(allCoverWords(node, children));
        if (coverHasNoWords(raw)) return null;
        return (
          <BonsaiSpoilerFence
            body={raw}
            defaultExpanded={spoilerDefaultExpanded}
            innerPlugins={[rehypeGlossaryFirstUse(glossaryTerms(), NOTHING_USED)]}
            innerComponents={rulesInsideSpoiler()}
          />
        );
      }
      if (isSpoiler && (!spoilerMaskingEnabled || depth > 0)) {
        return (
          <pre className="bonsai-md-fenced-pre">
            <code className="bonsai-md-fenced-code language-bonsai-spoiler">{children}</code>
          </pre>
        );
      }
      const isBlock = typeof className === "string" && className.includes("language-");
      const folderPath = isBlock ? null : protonPathCode(children);
      if (folderPath) return folderPath;
      return (
        <code
          className={isBlock ? `bonsai-md-fenced-code ${className || ""}`.trim() : "bonsai-md-inline-code"}
          {...rest}
        >
          {children}
        </code>
      );
    },
    blockquote: ({ children }) => <blockquote className="bonsai-md-blockquote">{children}</blockquote>,
    a: ({ children, href }) => (
      <a className="bonsai-md-a" href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    ),
    strong: ({ children }) => <strong className="bonsai-md-strong">{children}</strong>,
    em: ({ children }) => <em className="bonsai-md-em">{children}</em>,
  };
  /* The first-mention step (glossaryFirstUse.ts) leaves a span per underlined word; draw it as the chip.
     Markdown never makes a span of its own here (raw HTML is off), so the only other span is the
     scramble's slot, which renders empty and the scramble fills (see scrambleSlotRef). */
  base.span = (props) => {
    const { className, children } = props;
    const hitId = (props as { "data-glossary-id"?: string })["data-glossary-id"];
    const isHit = typeof className === "string" && className.includes(GLOSSARY_HIT_CLASS) && hitId;
    const term = isHit ? glossaryTerms().find((t) => t.id === hitId) : undefined;
    if (term) {
      return (
        <DrgGlossaryTermChip
          term={term}
          matchedText={typeof children === "string" ? children : String(children ?? "")}
          onExplainFurther={onDrgGlossaryExplainFurther}
        />
      );
    }
    return scrambleSlotRef && typeof className === "string" && className.includes(SCRAMBLE_SLOT_CLASS) ? (
      <span className="bonsai-stream-scramble" ref={scrambleSlotRef} />
    ) : (
      <span className={className}>{children}</span>
    );
  };

  return base;
}

/*
 * The "Spoiler — tap to show" cover, and what is underneath it once tapped.
 *
 * In: the spoiler's own hidden text, whether it should start already open,
 * and the set of rendering rules to use for the text once it is revealed
 * (its own nested buildMdComponents() call, one depth deeper).
 * Out: either the closed cover, or the open panel with the text rendered
 * inside it and a "tap to hide" control above it.
 * What can go wrong: toggling open or closed unmounts whichever Focusable
 * currently holds the D-pad ring, since the cover and the open panel are two
 * different elements, not one that changes appearance — see the file's
 * Gotchas for how this is caught and fixed.
 *
 * 1. Give this fence a stable id, made once on first render, so it can be
 *    found again later without searching the page.
 * 2. Track two things beyond open/closed: the two elements the ring might
 *    need handing back to (the cover and the open panel's own button), and a
 *    flag set only when a D-pad press caused the toggle — a mouse or touch
 *    tap needs no help, since nothing about a click depends on the ring.
 * 3. After a D-pad toggle actually renders, hand the ring to whichever
 *    element just mounted, with ringOnTwin().
 * 4. gamepadReveal() and gamepadCollapse() both set that flag before
 *    changing the open state, so step 3 knows to run.
 * 5. While closed: a Focusable cover. A button press (A) reveals it; every
 *    other button falls through so the D-pad can still move past a spoiler
 *    without opening it.
 * 6. While open: the revealed text, a "tap to hide" control above it, and B
 *    wired to collapse it again rather than backing out of the whole panel.
 */
function BonsaiSpoilerFence(props: {
  body: string;
  defaultExpanded: boolean;
  innerComponents: Components;
  /** Parse steps for the revealed text (the glossary's first-mention step), see NOTHING_USED. */
  innerPlugins: RehypePlugins;
}) {
  const { body, defaultExpanded, innerComponents, innerPlugins } = props;
  const [open, setOpen] = useState(defaultExpanded);
  /** The words the reader pressed on, or null: opening counts for them (openedCoverWords.ts), not for this place. */
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const reveal = () => {
    setOpenedOn(body);
    setOpen(true);
  };
  // Stable per-mount id so this fence can be registered and de-registered without a DOM lookup.
  const fenceIdRef = useRef<string>("");
  if (!fenceIdRef.current) {
    spoilerFenceSeq += 1;
    fenceIdRef.current = `spoiler-${spoilerFenceSeq}`;
  }
  useEffect(
    () => () => registerSpoilerFence(fenceIdRef.current, null),
    [],
  );
  /*
   * Count this fence in the module-level open tally while it is revealed, so
   * MainTabChatTranscript.tsx's "From the notes" block can tell whether it is safe to show — see
   * openSpoilerFenceCount's own comment for why a global tally rather than a prop. Counts, not a
   * single flag, because a reply can hold more than one fence: only when the LAST one closes
   * should the tally read "none open" again.
   */
  useEffect(() => {
    if (!open) return;
    openSpoilerFenceCount += 1;
    notifySpoilerOpenChange();
    return () => {
      openSpoilerFenceCount -= 1;
      notifySpoilerOpenChange();
    };
  }, [open]);

  /** The masked fence's node and the expanded header's node, for handing the ring across a toggle. */
  const revealElRef = useRef<HTMLElement | null>(null);
  const collapseElRef = useRef<HTMLElement | null>(null);
  /*
   * Set only by the gamepad toggle paths, never by a touch tap: toggling unmounts the Focusable
   * the ring is sitting on, and Steam then leaves the ring unowned or drops it somewhere
   * arbitrary: measured on device, A on the masked fence moved
   * focus to "nothing", and the same drop was seen landing on Quick Access chrome.
   * The counterpart Focusable mounts in the same render, so once React commits, hand the ring to
   * it with `ringOnTwin` — a plain `.focus()` on these nodes moves Steam's ring (measured
   * on device).
   */
  /* The cover's and the hide line's own Steam handles, kept for the fence's whole life. `focusable` beside them makes
     Steam's move land on the stop itself, not on the button inside it (coverRing.ts). */
  const [coverNav, hideLineNav] = [useRef(null), useRef(null)];
  const restoreRingRef = useRef(false);
  useEffect(() => {
    if (!restoreRingRef.current) return;
    restoreRingRef.current = false;
    ringOnTwin(open ? collapseElRef.current : revealElRef.current);
  }, [open]);
  const gamepadReveal = () => {
    restoreRingRef.current = true;
    registerSpoilerFence(fenceIdRef.current, null);
    reveal();
  };
  const gamepadCollapse = () => {
    restoreRingRef.current = true;
    setOpen(false);
  };
  /* Shut in the same drawing that brings the other words, so they are never on the page. The ring goes along only
     when it stood on this cover: the reader may be anywhere else. */
  if (open && !defaultExpanded && openedOn !== null && !mayStayOpen(openedOn, body)) {
    const drawn = collapseElRef.current?.parentElement;
    restoreRingRef.current = Boolean(drawn && (drawn.querySelector(".gpfocus") || drawn.contains(drawn.ownerDocument.activeElement)));
    setOpen(false);
  }

  if (!open) {
    // Mirror ContextChipLadder: Deck Focusable owns A / D-pad; native button is click-only.
    return (
      <Focusable
        className="bonsai-spoiler-reveal-target"
        // Registered only while masked: once revealed there is nothing left to navigate to, and a
        // stale entry would make D-pad Down park on a fence that no longer hides anything.
        ref={(el: HTMLElement | null) => {
          revealElRef.current = el;
          registerSpoilerFence(fenceIdRef.current, el, gamepadReveal);
          registerRowNav(el, coverNav);
        }}
        {...({ navRef: coverNav, focusable: true } as Record<string, unknown>)}
        onActivate={gamepadReveal}
        onButtonDown={(evt: unknown) => {
          /* A only. `onButtonDown` fires for every button, so anything else has to fall through to
             navigation — otherwise the press meant to move focus past a spoiler reveals it, and a
             spoiler you did not want to see cannot be skipped. Blacklisting the directions was not
             enough: the argument is a GamepadEvent, so the direction predicates never matched it. */
          if (!isOkDeckButtonEvent(evt)) return false;
          gamepadReveal();
          return true;
        }}
        style={{
          margin: "8px 0",
          padding: "10px 12px",
          borderRadius: 8,
          border: "1px solid rgba(150, 187, 223, 0.45)",
          background: "rgba(24, 40, 58, 0.55)",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <button
          type="button"
          onClick={reveal}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            textAlign: "left",
            cursor: "pointer",
            font: "inherit",
          }}
        >
          <div
            style={{
              fontSize: textPx(12),
              fontWeight: 600,
              color: "rgba(220, 232, 245, 0.92)",
              lineHeight: 1.35,
            }}
          >
            Spoiler — tap to show
          </div>
          <div style={{ fontSize: textPx(11), color: "rgba(190, 205, 220, 0.75)", marginTop: 4 }}>
            Hidden until you reveal.
          </div>
        </button>
      </Focusable>
    );
  }

  return (
    <div
      className="bonsai-spoiler-expanded"
      style={{
        margin: "8px 0",
        padding: "8px 10px",
        borderRadius: 8,
        border: "1px solid rgba(120, 160, 200, 0.35)",
        background: "rgba(20, 36, 52, 0.42)",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <Focusable
        className="bonsai-spoiler-collapse-target"
        ref={(el: HTMLElement | null) => {
          collapseElRef.current = el;
          registerOpenCoverHideLine(fenceIdRef.current, el);
          registerRowNav(el, hideLineNav);
        }}
        {...({ navRef: hideLineNav, focusable: true } as Record<string, unknown>)}
        onActivate={gamepadCollapse}
        onButtonDown={(evt: unknown) => {
          /* Same rule as the masked fence: A collapses, every other button navigates. */
          if (!isOkDeckButtonEvent(evt)) return false;
          gamepadCollapse();
          return true;
        }}
        /*
         * B re-hides the spoiler instead of backing out of the pane — and only `onCancelButton`
         * can deliver that, per the glossary chip's on-device instrumentation
         * (GlossaryTermChip.tsx): `onButtonDown` receives B but returning true does not stop
         * Steam's back-out, while `onCancelButton` + preventDefault consumes it; the handler's
         * mere presence also eats B even when it does nothing. Attaching it here is safe without
         * the chip's conditional-spread dance because this Focusable only exists while the
         * spoiler is expanded — once collapsed it unmounts and B backs out as Steam intends.
         */
        {...({
          onCancelButton: (e: unknown) => {
            gamepadCollapse();
            (e as { preventDefault?: () => void })?.preventDefault?.();
          },
        } as Record<string, unknown>)}
        style={{ marginBottom: 8 }}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            minHeight: 0,
            fontSize: textPx(11),
            color: "rgba(170, 200, 230, 0.85)",
            fontWeight: 600,
            cursor: "pointer",
            font: "inherit",
          }}
        >
          Spoiler — tap to hide
        </button>
      </Focusable>
      <ReactMarkdown components={innerComponents} remarkPlugins={PANEL_REMARK_PLUGINS} rehypePlugins={innerPlugins}>
        {body}
      </ReactMarkdown>
    </div>
  );
}

/**
 * Memoised because `ReactMarkdown` parses in render and the streaming reveal re-renders its parent
 * on every RAF tick: without this, each tick re-parses every already-closed block in the bubble,
 * not just the growing tail. Every prop is a primitive, so the default shallow compare is correct —
 * a closed block's `source` string is stable, so it re-renders only when its own text changes.
 * `BonsaiSpoilerFence` keeps its open/closed `useState` either way; skipping a render cannot reset it.
 */
export const MainTabBonsaiAiMarkdownChunk = memo(function MainTabBonsaiAiMarkdownChunk(
  props: MainTabBonsaiAiMarkdownChunkProps
) {
  const masking = props.spoilerMaskingEnabled !== false;
  const defaultEx = props.spoilerDefaultExpanded === true;
  const glossaryTerms = useGlossaryTerms(props.appId);
  const scrambleSlotRef = props.scrambleSlotRef;
  /*
   * The "explain further" callback is read through a ref, so a new function identity never rebuilds
   * the rules below. Those rules ARE the component types react draws every paragraph, list item and
   * spoiler cover with: a new set makes React throw the drawn answer away and draw it fresh, and a
   * fresh cover is hidden again. The caller's callback follows the Ask function, which is rebuilt on
   * every keystroke in the question box, so an opened cover would close itself about two seconds
   * after a question was typed (workshop:test-evidence/plan76-P76-M-COVER-RECLOSE.json). Only whether a
   * callback exists can change what is drawn, so only that is a dependency.
   *
   * The glossary words are read the same way, for the same reason: the list can arrive just after A on a
   * cover, and new rules would shut that cover and leave the highlight on nothing, even for a game with no
   * words. The new list still reaches the page: it redraws this component, and the parse step below marks
   * the words in the kept answer.
   *
   * The scramble's slot too: it leaves a part of the answer when the arriving words move on or the answer ends,
   * and new rules at that moment would shut a cover the reader has just opened there.
   */
  const explainFurtherRef = useRef(props.onDrgGlossaryExplainFurther);
  explainFurtherRef.current = props.onDrgGlossaryExplainFurther;
  const hasExplainFurther = props.onDrgGlossaryExplainFurther !== undefined;
  const onDrgGlossaryExplainFurther = useCallback(
    (term: DrgGlossaryTerm) => explainFurtherRef.current?.(term),
    []
  );
  const glossaryTermsRef = useRef(glossaryTerms);
  glossaryTermsRef.current = glossaryTerms;
  const slotRef = useRef(scrambleSlotRef);
  if (scrambleSlotRef) slotRef.current = scrambleSlotRef; // kept after it is gone, so the slot can report its end
  const fillSlot = useCallback((el: HTMLSpanElement | null) => slotRef.current?.(el), []);
  const components = useMemo(
    () =>
      buildMdComponents({
        spoilerMaskingEnabled: masking,
        spoilerDefaultExpanded: defaultEx,
        depth: 0,
        glossaryTerms: () => glossaryTermsRef.current,
        onDrgGlossaryExplainFurther: hasExplainFurther ? onDrgGlossaryExplainFurther : undefined,
        scrambleSlotRef: fillSlot,
      }),
    // Both callbacks are stable by construction above.
    [masking, defaultEx, hasExplainFurther, onDrgGlossaryExplainFurther, fillSlot]
  );

  /*
   * Words the pieces before this one already underlined, worked out from their text. Kept across
   * the many redraws of a growing last piece: it changes only when the earlier text or the word
   * list does, so the earlier pieces are not read again on every beat of the stream.
   */
  const alreadyUsed = useMemo(
    () => usedGlossaryIds(props.glossaryBefore ?? "", glossaryTerms),
    [props.glossaryBefore, glossaryTerms]
  );
  const rehypePlugins = useMemo(
    () => [
      ...(scrambleSlotRef ? SCRAMBLE_SLOT_PLUGINS : []),
      ...(glossaryTerms.length > 0 ? [rehypeGlossaryFirstUse(glossaryTerms, alreadyUsed)] : []),
    ],
    [scrambleSlotRef, glossaryTerms, alreadyUsed]
  );

  return (
    <ReactMarkdown components={components} remarkPlugins={PANEL_REMARK_PLUGINS} rehypePlugins={rehypePlugins}>
      {props.source}
    </ReactMarkdown>
  );
});
