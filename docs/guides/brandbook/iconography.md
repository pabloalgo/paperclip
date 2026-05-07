---
title: Iconography
summary: Rules for icons, symbols, and visual semantics
---

Paperclip icons should be functional, consistent, and easy to scan.

## Core Rules

- Use `lucide-react` icons by default.
- Prefer outline icons over filled pictograms.
- Keep the grid at **24×24** and render most UI icons at **16px**.
- Use **14px** for inline actions and dense labels.
- Use **20–24px** for empty states or hero callouts.
- Keep stroke weight consistent across a screen.

## Grid and Weight

| Property     | Recommendation                                  |
| ------------ | ----------------------------------------------- |
| Grid         | 24×24                                           |
| Default size | 16px                                            |
| Inline size  | 14px                                            |
| Stroke       | 1.75px equivalent                               |
| Corner feel  | Rounded, not sharp                              |
| Fill         | Avoid unless the icon is a status dot or avatar |

## Semantic Grouping

| Use case   | Examples                                   |
| ---------- | ------------------------------------------ |
| Navigation | Dashboard, Projects, Agents, Issues, Costs |
| Actions    | Search, Add, Edit, Archive, Copy           |
| Status     | Check, Alert, Clock, Ban, Shield           |
| System     | Settings, Activity, Logs, Server           |

## Guidance

- The icon should reinforce the label, not replace it.
- Do not mix decorative and functional styles in the same surface.
- If a label is already clear, keep the icon quiet.
- Avoid custom one-off glyphs unless the concept is truly unique to Paperclip.
