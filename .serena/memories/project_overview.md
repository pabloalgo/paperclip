# Project Purpose
Paperclip is a high-level control plane designed to coordinate AI agents, manage tasks (issues), and track execution heartbeats and costs. It follows a governed execution model (CEO -> CTO -> Specialists).

# Tech Stack (Paperclip Control Plane)
- **Runtime**: Node.js
- **Frontend**: Next.js
- **Backend**: TypeScript / Express or Axum (Needs verification, server/src is TS)
- **Package Manager**: pnpm (monorepo)
- **Storage**: Likely PostgreSQL or SQLite (packages/db)

# Tech Stack (Target Application - SAVA)
- **Backend**: Rust / Axum / Tokio / SQLx
- **Frontend**: Next.js 15 / TS / Tailwind v4
