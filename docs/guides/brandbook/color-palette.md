---
title: Color Palette
summary: Paperclip color system with accessibility guidance
---

Paperclip uses a neutral control-plane base with one confident blue accent and a small set of status colors.

## Core Palette

| Role           | Hex       | Use                           | Accessible foreground |
| -------------- | --------- | ----------------------------- | --------------------- |
| Ink            | `#0F172A` | App shell, dark panels        | `#FFFFFF` (17.85:1)   |
| Surface        | `#111827` | Cards, elevated dark surfaces | `#E2E8F0` (14.39:1)   |
| Paper          | `#F8FAFC` | Light pages, documents        | `#0F172A` (16.30:1)   |
| Text primary   | `#111827` | Main text on light surfaces   | `#FFFFFF` (17.74:1)   |
| Text secondary | `#475569` | Metadata, helper text         | `#FFFFFF` (7.58:1)    |
| Primary blue   | `#2563EB` | Primary actions, links        | `#FFFFFF` (5.17:1)    |
| Strong blue    | `#1D4ED8` | Active states, emphasis       | `#FFFFFF` (6.70:1)    |
| Accent violet  | `#7C3AED` | Secondary emphasis            | `#FFFFFF` (5.70:1)    |

## Status Palette

| Status  | Hex       | Use                      | Accessible foreground |
| ------- | --------- | ------------------------ | --------------------- |
| Success | `#047857` | Done, healthy, confirmed | `#FFFFFF` (5.48:1)    |
| Warning | `#B45309` | Needs attention          | `#FFFFFF` (5.02:1)    |
| Danger  | `#DC2626` | Blocked, destructive     | `#FFFFFF` (4.83:1)    |

## Accessibility Rules

- Body text must meet **AA 4.5:1**.
- Large text and UI chrome should still target AA wherever possible.
- Use blue 600 or blue 700 for text on light backgrounds; avoid blue 500 for normal copy.
- Use success/warning/danger colors for fills, badges, and icons first; do not rely on them as text colors on light surfaces.
- If a color only passes contrast in large type, keep it decorative or reserve it for charts.

## Usage Notes

- Dark backgrounds should stay neutral, not pure black.
- Accent color should be sparing; Paperclip is an operations tool, not a rainbow dashboard.
- Keep brand blue for primary actions and key links.
- Prefer text hierarchy and spacing before adding more color.
