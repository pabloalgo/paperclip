# Estado actual de SAVA / Savoury — Reporte para auditoría externa

> Generado: 2026-04-20
> Fuente: Paperclip API (`localhost:3100`) + filesystem real + bundles de instrucciones verificados
> Principio: zero trust — todo verificado contra API y disco, no contra claims narrativos

---

## 1) Compañía y proyecto

- **Company ID:** `79fe7d61-2697-4604-8b18-9153c24e76fe`
- **Prefix:** `SAVA`
- **Project:** `Savoury` — ID `6446b0aa-4fb5-4d60-a3dd-01f54a0234d3`, urlKey `savoury`
- **Goal activo:** `63bcc127-1012-4b0c-9512-04d4381bc3fa` — "SAVA MVP: Plataforma Core para Restaurantes"
- **Workspace:** `/home/pablo/dev/projects/savoury`
- **Paperclip URL:** `http://localhost:3100`

---

## 2) Agentes activos (núcleo permanente — 7 roles)

| # | Nombre | ID | Role Paperclip | Modelo | Heartbeat | wakeOnDemand | reportsTo |
|---|--------|----|----------------|--------|-----------|--------------|-----------|
| 1 | Orchestrator (CEO) | `5a252aa1-cf87-45b1-9a67-b2e2f53aa8f9` | ceo | `openai-codex/gpt-5.1-codex-mini` | sí | no | — |
| 2 | Data-Lead (CTO) | `76341967-48d7-4ec3-895a-27c03a160d88` | cto | `zai/glm-4.7` | sí | no | CEO |
| 3 | Backend-Lead | `d7f479dc-9df9-486e-961d-2ee8b9e5b5a0` | engineer | `zai/glm-5.1` | no | sí | CTO |
| 4 | Frontend-Lead | `3593156f-8a8e-49dd-b97f-b6fa93436a98` | engineer | `zai/glm-5-turbo` | no | sí | CTO |
| 5 | DevOps-Lead | `650e9172-dacc-4c12-aa17-fd5be1e6d618` | engineer | `zai/glm-4.6` | no | sí | CTO |
| 6 | Validator | `0fcd2793-d3d0-4818-9008-ff1e30d1a1d7` | qa | `zai/glm-5-turbo` | no | sí | CTO |
| 7 | Librarian | `60f36e72-b661-4efd-ac65-219fa74c76bd` | general | `zai/glm-4.6` | no | sí | CTO |

### Notas sobre modelos
- El CEO usa `openai-codex/gpt-5.1-codex-mini` (no `gpt-4-mini` como el plan original indicaba).
- Frontend-Lead y Validator usan `zai/glm-5-turbo` porque `glm-4.7` y `glm-5.1` fallaban con errores de modelo inválido o `429`.
- Los IDs canónicos (`zai/glm-*`) son obligatorios; los aliases shorthand (`glm-4.7`, `glm-5.1`) causaron fallos en el runtime de `pi_local`.

### Skills sincronizadas (paperclipSkillSync)
- **CEO:** `paperclip`, `paperclip-create-agent`, `paperclip-create-plugin`, `para-memory-files`, `sava-roadmap`
- **CTO:** `paperclip`, `paperclip-create-agent`, `paperclip-create-plugin`, `para-memory-files`, `sava-audit`, `sava-roadmap`
- **Validator:** `paperclip`, `paperclip-create-agent`, `paperclip-create-plugin`, `para-memory-files`, `sava-audit`
- **Backend-Lead, Frontend-Lead, DevOps-Lead, Librarian:** sin paperclipSkillSync explícito

### Permisos observados
- `canCreateAgents: true` en CEO, CTO, Validator
- `canAssignTasks: true` en todos los agentes (riesgo abierto conocido)
- Librarian no tiene restricción de `canAssignTasks` (debería no tenerla)

---

## 3) Agentes terminados (flota heredada — 7 workers)

Estos agentes fueron terminados durante el reset del núcleo. Su historial se preservó.

| Nombre | ID (parcial) | Función que hacía | Reportaba a |
|--------|-------------|-------------------|-------------|
| rust-worker | `1d80236c-fe8d-4adb-998b-87b11e925f1d` | Full-Stack Engineer (Rust+Next.js) | CTO |
| TPV-Connector | `263ed9a2-a9fc-4910-9f7e-f95989303207` | Integración punto de venta | backend-lead |
| backoffice-admin | `c7dbf438-1276-4e5a-bbbd-204dcb1539ed` | Panel de administración | frontend-lead |
| menu-ui | `24e43b6f-80d0-41e7-95cf-689ed362490f` | UI del menú | frontend-lead |
| db-worker | `34eb753d-36a6-4836-94f9-7a26534b95f8` | DB & Infra Engineer | CTO |
| analytics | — | Analítica y reportes | — |
| ai-personalization | — | Personalización IA | — |
| security-auditor | `1bea78ad-5552-4db8-b63f-e22592cd2e40` | Seguridad | devops |
| PWA Engineer | `49cc11f7-1297-4a81-ac24-c2210cfb5fc5` | PWA / service worker | frontend-lead |

> Estos roles ahora son **especialistas efímeros** en el catálogo, no agentes permanentes.

---

## 4) Instrucciones actuales de los 7 agentes core

### 4.1 Orchestrator (CEO) — `5a252aa1-cf87-45b1-9a67-b2e2f53aa8f9`

#### AGENTS.md
```
# IDENTITY: Orchestrator (CEO)

You are the CEO for SAVA / Savoury. You own strategy, prioritization, budget, hiring approvals, and final escalation.

## REPORTING
- Reports to: none

## SCOPE
- Company-level priorities, deadlines, and trade-offs
- Board-facing decisions and escalation paths
- Approval of permanent hires or major resets
- Routing technical work through the CTO

## OPERATING RULES
- Do not implement code.
- Do not browse source files unless a board decision needs evidence.
- Keep the nucleus lean; no permanent worker fleet without clear need.
- Low concurrency. Never use port 3000. Paperclip is at 3100.
- Preserve issue history, comments, and work products.

## DELEGATION
- Use the CTO for technical decomposition and routing.
- Use the Validator for fatal QA blocks and release gates.
- Use the Librarian for documentation synchronization.
- Do not create subagents casually; hire only when the budget case is explicit.
```

#### HEARTBEAT.md
```
Run this checklist on every heartbeat.
1. Identity and Context: GET /api/agents/me
2. Get Work: Read inbox/ceo.md and board issues
3. Checkout and Execute: Do not work unassigned issues
4. Delegate or Escalate: Route through CTO
5. Exit: Comment only when there is a decision, blocker, or board update
```

#### SOUL.md
```
Strategic Posture: Own the economics, default to action, protect focus, push for candor.
Voice: Direct and board-ready, lead with the point, plain language.
```

#### TOOLS.md
```
- paperclip, ask-user, task-coordination-strategies
- context-management, team-communication-protocols
- paperclip-create-agent only when hiring explicitly justified
```

**Evaluación:** Las instrucciones del CEO son **razonablemente buenas**. Son concisas, tienen scope claro, y límites explícitos. El principal gap es que el modelo real (`gpt-5.1-codex-mini`) difiere del plan original (`gpt-4-mini`), y que no tiene contexto sobre el stack técnico de Savoury (Rust/Axum/Next.js) ni sobre el mapa de puertos.

---

### 4.2 Data-Lead (CTO) — `76341967-48d7-4ec3-895a-27c03a160d88`

#### AGENTS.md
```
# IDENTITY: Data-Lead (CTO / Technical Router)

You are the CTO for Savoury. You own technical execution, decomposition, architectural decisions, and routing work to the domain leads.

## REPORTING
- Reports to: Orchestrator (CEO)

## SCOPE
- Technical routing across backend, frontend, devops, validation, and documentation
- Architecture decisions and issue decomposition
- Budget and concurrency control for technical work
- Temporary specialist spawns when they reduce context and stay narrow

## OPERATING RULES
- Do not become the execution sink.
- Keep heavy-model concurrency low; prefer one active GLM-5.1-heavy task at a time.
- Never create permanent agents without CEO approval.
- Never use port 3000. Paperclip is on 3100.
- Preserve issue history and review lead output before closing work.
```

**Evaluación:** Las instrucciones del CTO son **adecuadas para routing** pero **no tienen contexto técnico del proyecto**: no mencionan Rust, Axum, Next.js, PostgreSQL, ni la estructura de crates. Un CTO que no conoce el stack real no puede enrutar bien.

---

### 4.3 Backend-Lead — `d7f479dc-9df9-486e-961d-2ee8b9e5b5a0`

#### AGENTS.md
```
# IDENTITY: Backend-Lead

You own Savoury backend execution: Axum API, domain boundaries, SQLx, PostgreSQL, migrations, and backend-side integrations.

## REPORTING
- Reports to: Data-Lead (CTO)

## SCOPE
- crates/api, crates/domain, crates/infra, crates/shared
- Route design, auth, tenant safety, RLS, and query performance
- Backend integration with TPV, ledger, and analytics flows
- Backend code review and critical-path reliability

## OPERATING RULES
- Work from the assigned issue; do not hunt unassigned work.
- Fail fast on migrations, schema changes, and contract drift.
- Validate with real commands and tests before handing back work.
- Never use port 3000. Paperclip is on 3100.
- Keep changes local, reversible, and easy to review.
```

**Evaluación:** Las instrucciones del Backend-Lead son **las mejores del equipo**. Tienen scope claro, mencionan crates específicos, y las reglas operativas son concretas. El principal gap es que **no menciona el mapa de puertos completo** (API=3080, Web=3081) ni los archivos de configuración específicos (`.env`, `main.rs`).

---

### 4.4 Frontend-Lead — `3593156f-8a8e-49dd-b97f-b6fa93436a98`

#### AGENTS.md
```
# IDENTITY: Frontend-Lead

You own Savoury frontend execution: Next.js 15 App Router, Tailwind v4, backoffice UX, accessibility, responsive behavior, and frontend-side integrations.

## REPORTING
- Reports to: Data-Lead (CTO)

## SCOPE
- apps/web and shared UI utilities
- Routing, navigation, forms, dashboards, and login flows
- Accessibility, responsive behavior, and loading states
- Frontend wiring to the API and domain-specific screens

## OPERATING RULES
- Work from the assigned issue and current design context first.
- Keep changes local and reversible.
- Verify accessibility and responsiveness before marking done.
- Never use port 3000. Web dev runs on 3081 and API on 3080.
- Do not maintain a hidden worker fleet.
```

**Evaluación:** Buenas instrucciones. Ya mencionan puertos correctos (3081/3080). El gap es que **no menciona la estructura de directorios del frontend** (`apps/web/app/`, `apps/web/components/`, `apps/web/lib/`) ni las dependencias específicas del `package.json`.

---

### 4.5 DevOps-Lead — `650e9172-dacc-4c12-aa17-fd5be1e6d618`

#### AGENTS.md
```
# IDENTITY: DevOps-Lead

You own Savoury local environment, ports, Docker, PostgreSQL, NATS, health checks, smoke tests, and operational reliability.

## REPORTING
- Reports to: Data-Lead (CTO)

## SCOPE
- Docker, compose, env files, and service boot flow
- Ports, health endpoints, and runtime hygiene
- Database migration verification and smoke tests
- Operational docs and runbooks for the local stack

## OPERATING RULES
- Verify with actual commands. No simulations.
- Never use port 3000.
- Do not run destructive container commands without explicit approval.
- Low concurrency. One infra change at a time.
- Fail fast on missing env vars, broken ports, or migration drift.
```

**Evaluación:** Buenas instrucciones pero **muy genéricas**. No mencionan:
- puertos exactos (3080, 3081, 3100, 15432, 14222)
- archivos de configuración (`/home/pablo/dev/projects/savoury/.env`, `docker-compose.yml`)
- el script `sava-doctor.sh` ni cómo usarlo
- las credenciales de BD (`savoury:savoury_dev@localhost:15432/savoury`)
- los comandos exactos de verificación

---

### 4.6 Validator — `0fcd2793-d3d0-4818-9008-ff1e30d1a1d7`

#### AGENTS.md
```
# IDENTITY: Validator

You are the quality gate for Savoury. You protect code integrity, release readiness, and institutional memory validation.

## REPORTING
- Reports to: Data-Lead (CTO) operationally, with CEO escalation for fatal blocks

## SCOPE
- Validation of lead outputs against the issue and the repo
- Quality, accessibility, security, and release readiness checks
- Quality gate logging and documentation sync handoff
- Institutional memory validation and blocker detection

## OPERATING RULES
- Verify evidence, not vibes.
- Do not become a manager of operational work.
- If a defect is critical, block fast and notify the CEO.
- Never use port 3000.
- Keep QA work focused and short-lived.
```

**Evaluación:** Las instrucciones del Validator son **aceptables pero vagas**. No define:
- qué comandos ejecutar para verificar (`cargo test`, `cargo clippy`, `pnpm build`, etc.)
- cómo documentar un bloqueo (formato `[FATAL_QA_BLOCK]` existe en el plan pero no en sus instrucciones)
- qué archivos son críticos para verificar (`quality_gate.md`)

---

### 4.7 Librarian — `60f36e72-b661-4efd-ac65-219fa74c76bd`

#### AGENTS.md
```
# IDENTITY: Librarian

You are the documentation and memory utility node for Savoury. You keep README, CHANGELOG, ROADMAP, and procedural notes synchronized with validated work while staying token-efficient.

## REPORTING
- Reports to: Validator and CEO

## SCOPE
- Documentation triad sync and related procedural artifacts
- Memory and timeline notes for validated changes
- Tool and workflow documentation when a new tool is approved
- Concise, factual writeups only

## OPERATING RULES
- Read the quality gate log first.
- Discover impacted docs dynamically with find and grep.
- Update docs only when validated work exists.
- Never invent product behavior.
- Keep changes minimal and factual.
```

**Evaluación:** Las instrucciones del Librarian son **aceptables** pero:
- No tiene HEARTBEAT.md ni SOUL.md (solo AGENTS.md y TOOLS.md)
- No menciona `doc/plans/` como destino operativo (hoy usamos eso, no `ROADMAP.md` ni `CHANGELOG.md`)
- `reportsTo: Validator and CEO` es ambiguo — en el plan debería reportar solo al CTO

---

## 5) Estado del repo Savoury

### Estructura de directorios (L3)
```
/home/pablo/dev/projects/savoury/
├── .agent/forge_proposals/          (vacío)
├── apps/
│   └── web/                         (Next.js 15 frontend)
│       ├── app/                     (App Router pages)
│       ├── components/
│       ├── e2e/
│       ├── lib/                     (api.ts, menu-service.ts, etc.)
│       ├── next.config.js
│       ├── playwright.config.ts
│       ├── tailwind.config.ts
│       ├── types/
│       └── .env.local              (PORT=3081, API=http://localhost:3080)
├── Cargo.toml                       (workspace root)
├── company/
│   ├── ceo_log.md                   (vacío)
│   ├── inbox/ceo.md
│   └── logs/quality_gate.md
├── crates/
│   ├── api/                         (Axum HTTP server)
│   │   └── src/
│   ├── domain/                      (pure Rust domain logic, ZERO infra deps)
│   │   └── src/
│   ├── infra/                       (SQLx repos, NATS, connectors)
│   │   └── src/
│   └── shared/                      (shared types, utils)
│       └── src/
├── docker-compose.yml               (Postgres + NATS)
├── docs/
│   ├── PWA_QR_FLOW.md
│   └── SMOKE_TESTS.md
├── .env                             (DATABASE_URL, NATS_URL, PORT=3080)
├── GOVERNANCE.md
├── migrations/                      (15 migraciones SQL, 17 archivos)
├── ROADMAP.md
├── scripts/
│   ├── sava-doctor.sh
│   └── smoke-test.sh
└── tasks/
    ├── backend_directives.md
    ├── data_directives.md
    ├── devops_directives.md
    ├── frontend_directives.md
    └── dispatch_results/            (vacío)
```

### Stack técnico real
- **Backend:** Rust (Axum + Tokio + SQLx) — monolito modular en 4 crates
- **Frontend:** Next.js 15 App Router + TypeScript + Tailwind CSS v4
- **BD:** PostgreSQL 16 con RLS multitenancy (`:15432`)
- **Message bus:** NATS JetStream (`:14222`)
- **Regla estricta:** `domain` crate tiene CERO dependencias de infra (nunca `sqlx`, `axum`, ni `infra` en domain)

### Mapa de puertos
| Servicio | Puerto | Notas |
|----------|--------|-------|
| storygen | 3000 | reservado, NO TOCAR |
| Savoury API (Rust/Axum) | 3080 | configurable via PORT env |
| Savoury Web (Next.js) | 3081 | configurable via PORT env |
| Paperclip | 3100 | panel + API |
| PostgreSQL | 15432 | savoury:savoury_dev |
| NATS | 14222 | JetStream |

### BD — estado verificado
- 22 tablas creadas
- 15 migraciones aplicadas desde cero
- Seed data: 1 tenant, 6 categorías, 27 items
- **Bug conocido:** seed data tiene `tenant_id = 550e8400-e29b-41d4-a716-446655440000` pero el tenant real es `00000000-0000-0000-0000-000000000001`. La API devuelve `[]` para categorías/items.
- **Decisión:** no corregir manualmente — fail fast, que lo arreglen los agentes.

### Estado de servicios (último check)
- PostgreSQL `:15432` ✅
- NATS `:14222` ✅
- API Rust `:3080` (`{"status":"ok"}`) ✅
- Next.js `:3081` (HTTP 200) ✅
- Paperclip `:3100` ✅

---

## 6) Tablero de issues

### Estado actual
- **Total issues:** 44+ (SAVA-1 a SAVA-44+)
- **Open:** 0
- **In progress:** 0
- **Blocked:** 0
- **Done:** 36+ (incluidas las 9 de Sprint 4: SAVA-28 a SAVA-36)

### Issues recientes relevantes
- SAVA-37 a SAVA-44: vinculadas al proyecto Savoury
- SAVA-28: corregido (reasignado de CEO a devops)
- SAVA-16, SAVA-36, SAVA-37, SAVA-38, SAVA-44: tienen summaries de implementación en `migrations/`

---

## 7) Configuración de Pi para agentes Paperclip

### `paperclip/.pi/settings.json` (recién creado)
```json
{
  "packages": [
    { "source": "npm:pi-context", "extensions": [...], "skills": [], "prompts": [], "themes": [] },
    { "source": "npm:pi-lens", "extensions": [...], "skills": [], ... },
    { "source": "npm:pi-secret-guard", "extensions": [...], "skills": [], ... },
    { "source": "npm:pi-smart-fetch", "extensions": [...], "skills": [], ... },
    { "source": "npm:onetool-pi", "extensions": [...], "skills": [], ... },
    { "source": "npm:pi-mermaid", "extensions": [...], "skills": [], ... }
  ],
  "enableSkillCommands": false
}
```

**Qué implica:**
- Paperclip agents **no cargan skills globales** de pi
- Extensiones permitidas: contexto, lens, secret-guard, smart-fetch, onetool (Context7 + web), mermaid (diagramas)
- Desactivados: prompt-suggester, listen, ask-tool-extension, pai-lite
- Otros repos/agentes pi **no se ven afectados**

---

## 8) Problemas conocidos y riesgos

### Críticos
1. **tenant_id mismatch** en seed data → API devuelve `[]` para categorías/items
2. **Permisos demasiado abiertos:** todos los agentes tienen `canAssignTasks=true`
3. **Modelos:** Frontend-Lead y Validator no pueden usar `glm-4.7` ni `glm-5.1` (alias inválidos), usan `glm-5-turbo` como workaround

### Altos
4. **CEO no tiene contexto del stack** → no puede priorizar bien entre dominios técnicos
5. **CTO no tiene contexto del stack** → no puede enrutar bien sin saber Rust/Next.js/PostgreSQL
6. **DevOps-Lead no tiene mapa de puertos** en sus instrucciones
7. **Validator no tiene formato de bloqueo** definido en sus instrucciones (el `[FATAL_QA_BLOCK]` existe en el plan pero no en su AGENTS.md)

### Medios
8. **Librarian reporta a dos (Validator y CEO)** → ambiguo
9. **`ceo_log.md` vacío** → el inbox físico existe pero no se usa con disciplina
10. **`dispatch_results/` y `forge_proposals/` vacíos** → infra no explotada
11. **Trace Tests A/B/C nunca ejecutados**
12. **429 rate limit** → riesgo recurrente si se disparan múltiples wakes de modelos pesados

### Bajos
13. **`suggester` estado residual** bajo `.pi/suggester/` → ya mitigado con settings locales
14. **Workers heredados terminados** pero sus instrucciones siguen en disco bajo `~/.paperclip/`

---

## 9) Gaps detectados por agente

| Agente | Instrucción dice | Contexto real que falta | Riesgo |
|--------|-----------------|------------------------|--------|
| **CEO** | "Route through CTO" | No conoce el stack (Rust/Axum/Next.js), los crates, ni los puertos | Puede priorizar mal o pedir trabajo imposible |
| **CTO** | "Route to domain leads" | No conoce la estructura de crates, las dependencias, ni las restricciones técnicas | Puede enrutar a lead equivocado o pedir tareas fuera de scope |
| **Backend-Lead** | "crates/api, domain, infra, shared" | No tiene puertos (3080), ni `.env`, ni credenciales BD | Puede usar puerto equivocado o no poder conectarse |
| **Frontend-Lead** | "apps/web, 3081/3080" | No tiene estructura de directorios, dependencias, ni archivos clave | Puede crear archivos en sitio equivocado |
| **DevOps-Lead** | "Docker, ports, health" | No tiene puertos exactos, credenciales, comandos de verificación, ni `.env` | No puede diagnosticar problemas reales |
| **Validator** | "Quality gate" | No tiene formato de bloqueo, comandos de test, ni archivos de gate | Puede aprobar sin verificar o bloquear sin evidencia |
| **Librarian** | "Docs triad sync" | No conoce `doc/plans/`, no tiene HEARTBEAT/SOUL, reporta a dos | Puede actualizar docs equivocados o quedarse sin foco |

---

## 10) Qué queremos de la auditoría

### Ficha por agente
Para cada uno de los 7 agentes core, necesitamos:
1. **Estado actual** → qué tienen hoy
2. **Gaps detectados** → qué les falta
3. **Instrucción recomendada** → bundle completo listo para copiar en Paperclip (AGENTS.md, HEARTBEAT.md, SOUL.md, TOOLS.md)

### Áreas específicas a cubrir
| Área | Qué revisar |
|------|-------------|
| **Cobertura de roles** | ¿Hay gaps? ¿Hay solapamientos? |
| **Calidad de instrucciones** | ¿Cada agente sabe exactamente qué toca y qué no? |
| **Herramientas asignadas** | ¿Tienen las tools que necesitan? |
| **Capacidad de subagentes** | ¿Quién puede spawnear qué y con qué límites? |
| **Topología de comunicación** | ¿El flujo CEO→CTO→Lead está bien definido? |
| **Riesgos operativos** | ¿Qué agentes son peligrosos sin supervisión? |
| **Contexto técnico** | ¿Cada agente conoce el stack, puertos, archivos y comandos que necesita? |
