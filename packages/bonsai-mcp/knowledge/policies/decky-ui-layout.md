---
id: decky-ui-layout
title: Decky UI layout
tags: [deck-ui, layout]
alwaysApply: false
description: Measure-before-CSS layout debugging rules
---

## Layout triage

- Measure `getBoundingClientRect()` / `clientWidth` / `scrollWidth` of the block AND its parent before changing CSS.
- Prefer `width: 100%`, `max-width: 100%`, `box-sizing: border-box` inside the panel before bleed hacks.
- For scroll/sticky/overflow combinations, measure before changing any property.
- Route durable dynamic geometry through CSS custom properties on a stable element (the scope root `bonsaiScopeRef`, or a layer that stays mounted) consumed by `!important` rules (see `useUnifiedInputSurface.ts` + `src/styles/sections/section-5.ts`).

Reference implementations:

- `src/features/ai-connection/DeckFocusSlider.tsx` — horizontal navigation via move callbacks (`onMoveLeft` / `onMoveRight`, never `onButtonDown`)
- `src/features/ask/bar/useUnifiedInputSurface.ts` — canonical durable geometry pattern (`--bonsai-unified-field-*` custom properties)
