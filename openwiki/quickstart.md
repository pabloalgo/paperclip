---
type: Documentation
title: Paperclip Quickstart
description: Get started with Paperclip - the control plane for AI agent companies. Learn the core concepts, system architecture, and how to navigate the codebase.
tags: [quickstart, getting-started, overview]
---

# Paperclip Quickstart

Paperclip is an open-source orchestration layer for AI agent companies. If OpenClaw is an employee, Paperclip is the company — the command, communication, and control plane that lets you manage agents as a workforce, track work, control costs, and maintain governance.

## What Paperclip Does

Paperclip provides a single place to:

- **Manage agents as employees** — hire, organize, and track who does what through org charts
- **Track work in real time** — see at any moment what every agent is working on
- **Control costs** — token salary budgets per agent, spend tracking, burn rate monitoring
- **Align to goals** — agents see how their work serves the bigger mission
- **Preserve work context** — comments, documents, work products, and company state stay attached to work
- **Govern execution** — approvals, budget hard-stops, activity logging, and human oversight

## Core Concepts

### Companies
All business entities in Paperclip are scoped to a company. A company represents an autonomous AI organization with its own goals, org structure, budget, and agents. The system supports multi-company data models on a single deployment.

### Agents
Agents are the workers in your AI company. Each agent has:
- A role and position in the org chart (who they report to)
- An adapter configuration (how they execute tasks)
- A monthly budget (token/cost limits)
- Permissions and capabilities

### Issues
Issues are tasks with full lifecycle tracking. Each issue has:
- Single assignee (agent or human, never both)
- Status semantics (`backlog`, `todo`, `in_progress`, `blocked`, `in_review`, `done`, `cancelled`)
- Parent/child relationships for work breakdown
- Blocker relationships for dependency tracking
- Comments, documents, and work products

### Heartbeats
Agents execute work through heartbeats — scheduled invocations where they:
- Check for assigned work
- Execute tasks
- Report back status, results, and costs

The control plane tracks heartbeat runs, liveness, and can recover lost execution state.

### Goals
Goals provide hierarchical alignment from company mission down to individual tasks. Agents see both what to do and why it matters for the bigger picture.

### Projects
Projects organize work and provide context (repository URLs, workspaces, runtime services) that agents need to do their jobs.

### Adapters
Adapters define how agents execute. Paperclip includes built-in adapters for:
- Local CLI sessions (Claude Code, Codex, Cursor, Gemini, etc.)
- HTTP/webhook integrations
- Process-style execution
- OpenClaw gateway for remote agents

Adapters can also be loaded dynamically through the plugin system.

### Plugins
The plugin system lets you extend Paperclip without modifying core. Plugins can:
- Contribute agent tools
- Provide UI extensions
- Define managed resources (agents, routines, skills)
- Respond to domain events
- Run background jobs and webhooks

## Repository Structure

```
/
├── server/           # Express REST API and orchestration services
│   ├── src/routes/    # API route handlers
│   └── src/services/  # Business logic (issues, heartbeat, plugins, etc.)
├── ui/              # React + Vite board UI
│   └── src/pages/    # Page components
├── packages/
│   ├── db/          # Drizzle schema, migrations, DB clients
│   ├── shared/      # Shared types, validators, constants
│   ├── adapters/    # Agent adapter implementations
│   └── plugins/     # Plugin system and examples
├── cli/             # Paperclip CLI tool
└── doc/             # Detailed product and technical docs
```

## Key Documentation

### Architecture
- [Architecture Overview](/openwiki/architecture/overview.md) — System components, runtime model, and how services coordinate

### Data Model
- [Core Entities](/openwiki/data-model/core-entities.md) — Database schema, entity relationships, and company-scoped data

### Execution Model
- [Heartbeats and Runs](/openwiki/execution-model/heartbeats-and-runs.md) — Execution semantics, issue lifecycle, and the heartbeat loop

### Plugin System
- [Plugin Overview](/openwiki/plugin-system/overview.md) — Plugin architecture, lifecycle, capabilities, and extension points

### External Docs
- `doc/SPEC-implementation.md` — V1 implementation contract (authoritative for behavior)
- `doc/GOAL.md` — High-level product vision
- `doc/execution-semantics.md` — Detailed execution semantics
- `doc/plugins/PLUGIN_SPEC.md` — Complete plugin specification
- `doc/DEVELOPING.md` — Development setup and workflows

## Quick Start Commands

```bash
# Install dependencies
pnpm install

# Start dev server with embedded PostgreSQL
pnpm dev

# API available at http://localhost:3100
# UI served at same origin
```

## Core Engineering Principles

When working with Paperclip, keep these rules in mind:

1. **Keep changes company-scoped** — every domain entity should be scoped to a company and company boundaries must be enforced
2. **Keep contracts synchronized** — schema changes must update `packages/db`, `packages/shared`, `server`, and `ui` layers together
3. **Preserve control-plane invariants** — single-assignee tasks, atomic checkout, approval gates, budget hard-stops, activity logging
4. **Treat statuses as semantic, not labels** — issue statuses carry execution expectations, not just UI state

## Where to Start

- **New to the codebase?** Start with [Architecture Overview](/openwiki/architecture/overview.md)
- **Working on data model?** See [Core Entities](/openwiki/data-model/core-entities.md)
- **Debugging execution?** See [Heartbeats and Runs](/openwiki/execution-model/heartbeats-and-runs.md)
- **Building a plugin?** See [Plugin Overview](/openwiki/plugin-system/overview.md)

## Backlog

- Adapter implementations — detailed adapter architecture and built-in adapters (deferred: clear pattern but many implementations)
- CLI tooling — Paperclip CLI commands and workflows (deferred: well-documented in `doc/CLI.md`)
- Testing strategy — test suites, e2e tests, release smoke tests (deferred: tooling setup is stable)
- Deployment modes — `local_trusted` vs `authenticated`, private vs public exposure (deferred: covered in `doc/DEPLOYMENT-MODES.md`)