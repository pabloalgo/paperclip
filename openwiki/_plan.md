---
type: Documentation Plan
title: Paperclip Repository Documentation Plan
description: Plan for initial OpenWiki documentation structure for Paperclip
tags: [planning, documentation]
---

# Paperclip Repository Documentation Plan

## Intended Wiki Pages

1. `/openwiki/quickstart.md` - Entry point
2. `/openwiki/architecture/overview.md` - System architecture and components
3. `/openwiki/data-model/core-entities.md` - Core database entities and relationships
4. `/openwiki/execution-model/heartbeats-and-runs.md` - Execution semantics, heartbeats, and runs
5. `/openwiki/plugin-system/overview.md` - Plugin architecture and extensibility

## Source Evidence

### Product Vision
- `doc/GOAL.md` - High-level vision and goals
- `doc/PRODUCT.md` - Product positioning
- `doc/SPEC-implementation.md` - V1 implementation contract
- `README.md` - Feature overview and positioning

### Architecture & Components
- `doc/SPEC-implementation.md` sections 6-7 - Runtime components and data model
- `AGENTS.md` sections 3-5 - Repo map and core rules
- `server/src/` - REST API and orchestration services
- `ui/src/` - React board UI
- `packages/` - Shared packages (db, shared, adapters, plugins)

### Data Model
- `doc/SPEC-implementation.md` section 7 - Canonical data model
- `doc/DATABASE.md` - Database setup and migrations
- `packages/db/src/schema/index.ts` - Drizzle schema definitions

### Execution Model
- `doc/execution-semantics.md` - Detailed execution semantics
- `server/src/services/heartbeat.ts` - Heartbeat orchestration service
- `server/src/services/issues.ts` - Issue lifecycle management
- `server/src/services/recovery/` - Recovery mechanisms

### Plugin System
- `doc/plugins/PLUGIN_SPEC.md` - Complete plugin specification
- `server/src/services/plugin-lifecycle.ts` - Plugin lifecycle management
- `server/src/services/plugin-registry.ts` - Plugin registry
- `packages/plugins/sdk/` - Plugin SDK

## Evidence-Backed Relationships

### quickstart.md → architecture/overview.md
- Explains **what** Paperclip is → explains **how** it's built

### architecture/overview.md → data-model/core-entities.md
- Describes runtime components → describes the data structures those components operate on

### architecture/overview.md → execution-model/heartbeats-and-runs.md
- Describes services layer → describes execution orchestration model

### architecture/overview.md → plugin-system/overview.md
- Describes core system → describes extension points

### data-model/core-entities.md → execution-model/heartbeats-and-runs.md
- Describes issues/agents schema → explains execution semantics for those entities

### execution-model/heartbeats-and-runs.md → plugin-system/overview.md
- Describes core execution model → describes how plugins can extend or observe execution

## Remaining Questions

1. Should the data model page include migration strategy details?
2. Should adapter implementations have a dedicated page or be folded into architecture?
3. Should development/testing workflows be documented or defer to existing `doc/DEVELOPING.md`?
4. Should CLI tooling (`cli/`) be documented separately?

## Scope Decisions

For initial documentation:
- Focus on conceptual understanding over API reference
- Link to existing detailed docs rather than duplicating them
- Prioritize architecture, data model, and execution semantics as core
- Treat plugins as a major extensibility story
- Defer CLI and detailed development setup to existing docs