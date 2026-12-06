---
title: Motion
summary: Motion principles and timing for Paperclip
---

Paperclip motion should explain change, not entertain.

## Motion Principles

- Motion must clarify state changes.
- Use short, purposeful transitions.
- Prefer transform and opacity over layout thrash.
- Never animate for decoration alone.
- Respect `prefers-reduced-motion`.

## Timing and Easing

| Pattern                | Duration    | Easing                          | Notes                              |
| ---------------------- | ----------- | ------------------------------- | ---------------------------------- |
| Structural transitions | 200ms       | `cubic-bezier(0.16, 1, 0.3, 1)` | Panels, dialog width changes       |
| Content entrance       | 300ms       | `cubic-bezier(0.4, 0, 0.2, 1)`  | Inline reveals, line swaps         |
| Activity entry         | 520ms       | `cubic-bezier(0.16, 1, 0.3, 1)` | New activity rows                  |
| Activity highlight     | 920ms       | `cubic-bezier(0.16, 1, 0.3, 1)` | Brief emphasis after insert        |
| Working shimmer        | 2500ms loop | linear                          | Use only for active working states |

## Usage Rules

- Keep the motion subtle enough that it never fights the content.
- Animate the thing that changed, not the entire screen.
- Preserve focus and scroll position when possible.
- If reduced motion is enabled, the interaction still needs to feel complete without animation.
- When in doubt, remove motion before making it louder.
