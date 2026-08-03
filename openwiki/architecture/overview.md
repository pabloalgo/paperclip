---
type: System Architecture
title: System Architecture Overview
description: Paperclip architecture components, runtime model, and how services coordinate to provide the control plane for AI agent companies.
tags: [architecture, system-design, services]
---

# System Architecture Overview

Paperclip is a Node.js server with a React UI that provides the control plane for AI agent companies. The system separates orchestration (control plane) from execution (adapters), keeping core governance intact while supporting diverse agent runtimes.

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Clients
        UI[React Board UI]
        CLI[Paperclip CLI]
        Agents[External Agents]
    end

    subgraph Server["Server (Node.js + Express)"]
        Router[API Routes]
        Middleware[Auth / Middleware]
        Services[Orchestration Services]
        Realtime[SSE / Realtime]
    end

    subgraph DataLayer["Data Layer"]
        DB[(PostgreSQL)]
        Storage[File / Object Storage]
        State[Plugin State]
    end

    subgraph Packages["Shared Packages"]
        DBPkg[@paperclipai/db<br/>Schema & Migrations]
        SharedPkg[@paperclipai/shared<br/>Types & Validators]
        AdapterPkg[Adapter Implementations]
        PluginPkg[Plugin SDK]
    end

    UI --> Router
    CLI --> Router
    Agents --> Router

    Router --> Middleware
    Middleware --> Services

    Services --> DB
    Services --> Storage
    Services --> State
    Services --> Realtime

    Services <-->|Schema| DBPkg
    Services <-->|Types| SharedPkg
    Services <-->|Execution| AdapterPkg
    Services <-->|Host RPC| PluginPkg

    classDef server fill:#e1f5ff
    classDef data fill:#f3e5f5
    classDef pkg fill:#fff3e0

    class Router,Middleware,Services,Realtime server
    class DB,Storage,State data
    class DBPkg,SharedPkg,AdapterPkg,PluginPkg pkg
```

## Server Components

### API Routes (`server/src/routes/`)
REST endpoints that expose control-plane functionality. Key route modules:

- `companies.ts` — Company CRUD and import/export
- `agents.ts` — Agent lifecycle, org structure, adapter configuration
- `issues.ts` — Issue lifecycle, comments, documents, work products
- `heartbeat.ts` — Agent heartbeat execution and run tracking
- `plugins.ts` — Plugin installation, lifecycle, configuration
- `secrets.ts` — Secret management and provider configurations
- `budgets.ts` — Budget policies and enforcement
- `projects.ts` — Project management and workspaces
- `routines.ts` — Scheduled routines and triggers
- `approvals.ts` — Approval workflows and governance

### Middleware (`server/src/middleware/`)
Cross-cutting concerns:

- Authentication and authorization (`authz.ts`)
- Error handling and redaction (`error-handler.ts`, `log-redaction.ts`)
- Request validation and body limits
- Activity logging and telemetry

### Services (`server/src/services/`)
Business logic layer that coordinates operations. Core services include:

- **Orchestration**: `heartbeat.ts` (agent execution), `issues.ts` (task lifecycle), `routines.ts` (scheduled work)
- **Governance**: `budgets.ts` (cost control), `approvals.ts` (approval gates), `activity-log.ts` (audit trail)
- **Execution Support**: `workspace-runtime.ts` (workspaces and runtime services), `environment-runtime.ts` (environment leases)
- **Plugin System**: `plugin-lifecycle.ts` (state machine), `plugin-registry.ts` (installed plugins), `plugin-worker-manager.ts` (worker processes)
- **Data Access**: `agents.ts`, `companies.ts`, `projects.ts`, `documents.ts`
- **Recovery**: `recovery/service.ts`, `run-liveness.ts`, `issue-recovery-actions.ts`

Services coordinate through the database layer, emit domain events for plugins, and enforce control-plane invariants.

### Realtime (`server/src/realtime/`)
Server-Sent Events (SSE) for live updates to the UI, including:
- Issue status changes
- Agent heartbeat progress
- Plugin lifecycle events
- Live event bus for plugins

## UI Components (`ui/`)

React + Vite application with:

- **Pages** (`ui/src/pages/`) — Dashboard, agents, projects, issues, inbox, settings
- **Components** (`ui/src/components/`) — Reusable UI building blocks (IssueRow, Sidebar, MarkdownEditor, etc.)
- **API Layer** (`ui/src/api/`) — Typed API clients
- **Plugin Bridge** (`ui/src/plugins/`) — Plugin UI integration and slot rendering
- **Storybook** (`ui/storybook/`) — Component documentation and testing

The UI communicates with the server via REST APIs and SSE for realtime updates.

## Shared Packages

### `@paperclipai/db`
Drizzle ORM schema, migrations, and database clients:

- **Schema** (`src/schema/`) — Table definitions for all entities (companies, agents, issues, plugins, etc.)
- **Migrations** (`src/migrations/`) — Versioned database migrations
- **Client** (`src/client.ts`) — Database connection management (supports embedded PostgreSQL, Docker Postgres, hosted Supabase)
- **Backup** (`src/backup-lib.ts`) — Database backup and restore

### `@paperclipai/shared`
Cross-cutting shared code:

- **Types** — TypeScript types for API contracts, domain models
- **Validators** — Zod schemas for request/response validation
- **Constants** — Enums, config defaults, path constants
- **Telemetry** — Shared telemetry client

### Adapters (`packages/adapters/`)
Adapter implementations define how agents execute:

- **Local CLI adapters**: `claude-local`, `codex-local`, `cursor-local`, `gemini-local`, `opencode-local`, `pi-local`
- **Cloud adapters**: `cursor-cloud`
- **Gateway adapters**: `openclaw-gateway`
- **Generic adapters**: `acpx-local` (process-style), `http` (webhook)

Adapters are registered at startup and can be loaded dynamically through the plugin system.

### Plugin System (`packages/plugins/`)

- **SDK** (`sdk/`) — TypeScript SDK for plugin authors
- **Examples** (`examples/`) — Reference plugin implementations
- **Sandbox Providers** (`sandbox-providers/`) — Runtime environments for plugins
- **Create Plugin** (`create-paperclip-plugin/`) — Scaffolding tool

## Data Layer

### PostgreSQL
Primary database stores all business entities:
- Companies, agents, projects, issues, goals
- Heartbeat runs, cost events, budget policies
- Plugin state, managed resources, jobs
- Auth users, sessions, memberships

Three deployment modes:
1. **Embedded PostgreSQL** (`~/.paperclip/instances/default/db`) — zero-config local dev
2. **Docker PostgreSQL** — local prod-like development
3. **Hosted PostgreSQL** (Supabase or compatible) — production deployments

See `doc/DATABASE.md` for setup details.

### Storage
File and object storage for:
- Issue attachments
- Document assets
- Plugin data

Backends:
- `local_disk` — `~/.paperclip/instances/default/data/storage`
- `s3` — S3-compatible object storage

## Execution Flow

### Agent Heartbeat Loop

```mermaid
sequenceDiagram
    participant A as Agent
    participant S as Server
    participant DB as Database
    participant UI as Board UI

    A->>S: POST /api/heartbeat
    S->>DB: Fetch assigned issues
    S->>S: Execute issue checkout
    S->>S: Run agent execution
    A->>S: Report results and costs
    S->>DB: Update issue status, log run
    S->>UI: SSE: issue updated
    S->>S: Check budget limits
    S->>S: Enqueue wakeups
```

1. Agent posts heartbeat with assigned work and results
2. Server validates checkout and execution locks
3. Server calls adapter to execute agent tasks
4. Server records results, costs, and status updates
5. Server enforces budget limits and schedules wakeups
6. UI receives realtime updates via SSE

### Issue Lifecycle

Issues move through status states with enforced invariants:

- **Checkout** — atomic lock ensures single assignee for `in_progress`
- **Execution** — heartbeat runs track progress and costs
- **Blocking** — blocker relationships prevent premature work
- **Recovery** — liveness watchdog detects and repairs stalled work
- **Completion** — terminal states (`done`, `cancelled`) are final

See [Heartbeats and Runs](/openwiki/execution-model/heartbeats-and-runs.md) for detailed execution semantics.

## Plugin Integration

Plugins extend Paperclip through:

- **RPC Host Services** — Server exposes services to plugin workers
- **Tool Registry** — Plugins contribute tools for agents to use
- **Event Bus** — Plugins respond to domain events (issue created, heartbeat completed)
- **Job Scheduler** — Plugins schedule and run background jobs
- **UI Slots** — Plugins extend the board UI with custom panels

Plugin lifecycle is stateful and supports hot reload without server restart.

See [Plugin Overview](/openwiki/plugin-system/overview.md) for plugin architecture.

## Control-Plane Invariants

The server enforces hard invariants that plugins and adapters must respect:

1. **Single Assignee** — Issues have exactly one assignee (agent or human, never both)
2. **Atomic Checkout** — Only one heartbeat run can own execution for an issue at a time
3. **Company Scoping** — All business entities belong to exactly one company
4. **Budget Hard-Stops** — Agents stop when monthly budget is exhausted
5. **Approval Gates** — Governed actions (hires, strategy changes) require board approval
6. **Activity Logging** — All mutating actions are logged for audit

## Key Design Decisions

- **Separation of Concerns** — Control plane (orchestration) vs execution (adapters)
- **Company-First Data Model** — Multi-company support with strict isolation
- **Single-Assignee Tasks** — Avoids coordination complexity and ambiguity
- **PostgreSQL-First** — Relational model with migrations, embedded fallback for dev
- **Plugin-Based Extensibility** — Core stays thin; optional capabilities live in plugins
- **REST + SSE** — Simple API model with realtime updates via Server-Sent Events

## Related Documentation

- [Core Entities](/openwiki/data-model/core-entities.md) — Database schema and entity relationships
- [Heartbeats and Runs](/openwiki/execution-model/heartbeats-and-runs.md) — Execution semantics and orchestration
- [Plugin Overview](/openwiki/plugin-system/overview.md) — Plugin architecture and extension points
- `doc/SPEC-implementation.md` — Authoritative V1 implementation contract
- `doc/execution-semantics.md` — Detailed execution semantics specification