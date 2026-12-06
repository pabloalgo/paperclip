# AUDITORÍA INDEPENDIENTE — SAVA Squad
> Auditor: Founder (doble check manual)
> Fecha: 2026-04-21
> Principio: solo lectura, sin cambios, verificado contra API y disco

---

## FASE 1 — INVENTARIO REAL (API + Disco)

### 1.1 Agentes activos (7 registrados, 6 operativos)

| # | Nombre | ID | Status | Rol | Modelo | HB | Budget | Spent |
|---|--------|----|--------|-----|--------|----|--------|-------|
| 1 | Orchestrator | `5a252aa1` | idle | ceo | `openai-codex/gpt-5.1-codex-mini` | ON (3600s) | 80€ | 0.84€ |
| 2 | Data-Lead | `76341967` | **running** | cto | `zai/glm-4.7` | ON (2400s) | 60€ | 0€ |
| 3 | Backend-Lead | `d7f479dc` | idle | engineer | `zai/glm-5.1` | OFF | 65€ | 0€ |
| 4 | Frontend-Lead | `3593156f` | idle | engineer | `zai/glm-5-turbo` | OFF | 55€ | 0€ |
| 5 | DevOps-Lead | `650e9172` | **TERMINATED** | devops | `zai/glm-4.6` | OFF | 35€ | 0€ |
| 6 | Validator | `0fcd2793` | idle | qa | `zai/glm-5-turbo` | OFF | 30€ | 0€ |
| 7 | Librarian | `60f36e72` | idle | general | `zai/glm-4.6` | OFF | 10€ | 0€ |

### 1.2 Hallazgo crítico: DevOps-Lead está TERMINATED

El DevOps-Lead (`650e9172`) aparece como `status: terminated` en la API. No puede recibir issues ni ejecutar runs.

**Instrucciones en disco:** SÍ existen (AGENTS.md, HEARTBEAT.md, SOUL.md, TOOLS.md).
**Tiene bundle gestionado:** SÍ (instructionsBundleMode probablemente managed).
**reportsTo:** Data-Lead (correcto si estuviera vivo).

### 1.3 Jerarquía real (campo `reportsTo` de la API)

```
Orchestrator (CEO)
  └── Data-Lead (CTO)
        ├── Backend-Lead
        ├── Frontend-Lead
        ├── DevOps-Lead (TERMINATED)
        ├── Validator
        └── Librarian
```

**Verificado:** todos los agentes excepto el CEO reportan a Data-Lead. El CEO no tiene reportsTo.

### 1.4 Permisos reales (API)

| Agente | canCreateAgents | canAssignTasks | taskAssignSource |
|--------|-----------------|----------------|------------------|
| Orchestrator | **true** | **true** | ceo_role |
| Data-Lead | **true** | **true** | agent_creator |
| Backend-Lead | false | **true** | explicit_grant |
| Frontend-Lead | false | **true** | explicit_grant |
| DevOps-Lead | false | **true** | explicit_grant |
| Validator | **true** | **true** | agent_creator |
| Librarian | false | **false** | none |

**Hallazgo:** `canAssignTasks` está restringido correctamente. Solo Librarian NO lo tiene. Backend/Frontend/DevOps pueden asignar tasks.

### 1.5 Skills sincronizadas (paperclipSkillSync)

| Agente | Skills |
|--------|--------|
| Orchestrator | paperclip, paperclip-create-agent, paperclip-create-plugin, para-memory-files, sava-roadmap |
| Data-Lead | paperclip, paperclip-create-agent, paperclip-create-plugin, para-memory-files, sava-audit, sava-roadmap |
| Backend-Lead | **ninguna** |
| Frontend-Lead | **ninguna** |
| DevOps-Lead | **ninguna** |
| Validator | paperclip, paperclip-create-agent, paperclip-create-plugin, para-memory-files, sava-audit |
| Librarian | **ninguna** |

**Hallazgo:** Solo 3 de 7 agentes tienen skills. Los 4 leads de ejecución no tienen ninguna skill sincronizada. Esto significa que no saben usar `context7`, ni las skills de Rust, ni las de Next.js — a menos que las tengan en su TOOLS.md como referencias textuales.

### 1.6 Bundles en disco

| Agente | AGENTS.md | HEARTBEAT.md | SOUL.md | TOOLS.md |
|--------|-----------|--------------|---------|----------|
| Orchestrator | ✅ | ✅ | ✅ | ✅ |
| Data-Lead | ✅ | ✅ | ✅ | ✅ |
| Backend-Lead | ✅ | ✅ | ✅ | ✅ |
| Frontend-Lead | ✅ | ✅ | ✅ | ✅ |
| DevOps-Lead | ✅ | ✅ | ✅ | ✅ |
| Validator | ✅ | ✅ | ✅ | ✅ |
| Librarian | ✅ | ✅ | ✅ | ✅ |

### 1.7 Zombies en disco (12 agentes terminados con instrucciones aún presentes)

| ID | Nombre |
|----|--------|
| `1bea78ad` | Security Engineer |
| `1d80236c` | Full-Stack Engineer |
| `24e43b6f` | Menu UI Engineer |
| `263ed9a2` | TPV Connector Engineer |
| `34eb753d` | DB & Infra Engineer |
| `49cc11f7` | PWA Engineer |
| `9a0398d2` | AI Personalization Engineer |
| `a6ca7aaf` | Coin Ledger Engineer |
| `c7dbf438` | Backoffice Admin Engineer |
| `d6822687` | Analytics Engineer |
| `e0845d21` | Reputation Scraper Engineer |
| `e8c23a1b` | SAVA Librarian (old version) |

**Hallazgo:** 12 directorios de instrucciones de agentes terminados siguen ocupando disco. No son funcionales pero son ruido.

---

## FASE 2 — MAPA DE RELACIONES

### 2A. Jerarquía

**Estado real:**
```
Orchestrator (sin jefe) ← correcto
  └── Data-Lead (reporta a Orchestrator) ← correcto
        ├── Backend-Lead ← correcto
        ├── Frontend-Lead ← correcto
        ├── DevOps-Lead (TERMINATED) ← necesita reactivación o reemplazo
        ├── Validator ← correcto
        └── Librarian ← correcto
```

**Gaps:**
- ❌ DevOps-Lead está muerto — no hay operatividad DevOps
- ❌ Librarian reporta solo a CTO en la API pero sus instrucciones dicen "Reports to: Validator and CEO" → **inconsistencia**
- ✅ No hay agentes sin jefe
- ✅ No hay reportes duales en la API (solo en instrucciones del Librarian)

### 2B. Comunicación

**Canales reales:**
- Issues + comments → bus principal (Paperclip API)
- `company/inbox/ceo.md` → buzón físico (existe, pero `ceo_log.md` está vacío)
- `tasks/*_directives.md` → archivos de directivas (existen)
- `company/logs/quality_gate.md` → log de QA (existe)

**Problemas:**
- `ceo_log.md` vacío → el CEO no está dejando registro de decisiones
- `dispatch_results/` vacío → la infra de dispatch nunca se usó
- `.agent/forge_proposals/` vacío → nunca se usó
- No hay formato `[FATAL_QA_BLOCK]` documentado en ningún AGENTS.md operativo (solo está en el plan)

### 2C. Spawn

**canCreateAgents: true** en:
- Orchestrator ✅
- Data-Lead ✅
- Validator ✅

**Esto es correcto según el plan.**

**Reglas explícitas de spawn en instrucciones:**
- Orchestrator: "Do not create subagents casually"
- Data-Lead: "Never create permanent agents without CEO approval"
- Validator: "Use temporary specialists only for narrow validation checks"

**Problemas:**
- No hay timeout explícito para efímeros en ningún AGENTS.md
- No hay auto-terminación documentada
- No hay modelo recomendado para efímeros en las instrucciones

### 2D. Gaps de cobertura

| Dominio | Quién cubre | Gap |
|---------|-------------|-----|
| Backend Rust/Axum | Backend-Lead | ✅ cubierto |
| Frontend Next.js | Frontend-Lead | ✅ cubierto |
| DevOps / infra local | **DevOps-Lead (TERMINATED)** | ❌ SIN COBERTURA |
| QA / validación | Validator | ✅ cubierto |
| Docs / memoria | Librarian | ✅ cubierto |
| TPV/POS connectors | **ninguno permanente** | ⚠️ era worker, ahora efímero |
| Analytics | **ninguno permanente** | ⚠️ era worker, ahora efímero |
| Coin ledger | **ninguno permanente** | ⚠️ era worker, ahora efímero |
| AI personalización | **ninguno permanente** | ⚠️ era worker, ahora efímero |
| PWA/service worker | **ninguno permanente** | ⚠️ era worker, ahora efímero |
| Seguridad | Validator (parcial) | ⚠️ security-auditor era efímero, no existe catálogo accesible |
| Backoffice admin | Frontend-Lead (parcial) | ⚠️ era worker dedicado |

---

## FASE 3 — ANÁLISIS DE INSTRUCCIONES POR AGENTE

### Orchestrator (CEO)

| Check | Estado | Detalle |
|-------|--------|---------|
| Puerto de su servicio | ✅ | "Paperclip API URL: http://localhost:3100" |
| Credenciales BD | N/A | No toca BD |
| Mapa de puertos completo | ❌ | Solo menciona 3100, no 3080/3081/15432/14222 |
| Puerto 3000 prohibido | ✅ | "Never use port 3000" |
| Estructura de crates | ❌ | No menciona domain/api/infra/shared |
| Domain = CERO deps infra | ❌ | No lo menciona |
| Workspace path | ❌ | No menciona `/home/pablo/dev/projects/savoury/` |
| Comandos de verificación | ❌ | No tiene ninguno |
| Qué SÍ toca | ✅ | "priorities, deadlines, trade-offs, hiring" |
| Qué NO toca | ✅ | "Do not implement code" |
| A quién escalar | ✅ | CTO para técnico, Validator para QA |
| DONE verificable | ❌ | No tiene criterio explícito de done |
| Spawn con timeout | ❌ | No menciona timeout |
| Auto-terminación | ❌ | No menciona auto-terminación |
| Done requiere evidencia | ❌ | No lo menciona |

**Veredicto:** Instrucciones aceptables para routing pero **sin contexto técnico del proyecto**. El CEO no sabe qué es Savoury en términos de stack.

---

### Data-Lead (CTO)

| Check | Estado | Detalle |
|-------|--------|---------|
| Puerto de su servicio | ✅ | "Paperclip is on 3100" |
| Credenciales BD | ❌ | No las tiene |
| Mapa de puertos completo | ❌ | Solo 3100 |
| Puerto 3000 prohibido | ✅ | "Never use port 3000" |
| Estructura de crates | ❌ | No menciona crates |
| Domain = CERO deps infra | ❌ | No lo menciona |
| Workspace path | ❌ | No lo menciona |
| Comandos de verificación | ❌ | No tiene ninguno |
| Qué SÍ toca | ✅ | "routing, decomposition, architecture, spawn" |
| Qué NO toca | ✅ | "Do not become the execution sink" |
| A quién escalar | ✅ | CEO para producto/staffing |
| DONE verificable | ❌ | No tiene criterio |
| Spawn con timeout | ❌ | No menciona |
| Auto-terminación | ❌ | No menciona |
| Done requiere evidencia | ❌ | No lo menciona |

**Veredicto:** Instrucciones de **routing correctas** pero **vacías de contexto técnico**. El CTO no puede enrutar bien sin saber Rust/Axum/Next.js/PostgreSQL.

---

### Backend-Lead

| Check | Estado | Detalle |
|-------|--------|---------|
| Puerto de su servicio | ❌ | No menciona que la API corre en 3080 |
| Credenciales BD | ❌ | No las tiene |
| Mapa de puertos completo | ❌ | Solo menciona "Paperclip is on 3100" |
| Puerto 3000 prohibido | ✅ | "Never use port 3000" |
| Estructura de crates | ✅ | "crates/api, crates/domain, crates/infra, crates/shared" |
| Domain = CERO deps infra | ❌ | No lo menciona explícitamente |
| Workspace path | ❌ | No lo menciona |
| Comandos de verificación | ❌ | "Validate with real commands" pero no lista cuáles |
| Qué SÍ toca | ✅ | Crates, routes, auth, RLS, connectors |
| Qué NO toca | ✅ | Implícito (frontend, infra infra) |
| A quién escalar | ✅ | CTO para arquitectura |
| DONE verificable | ❌ | "Keep changes local, reversible" pero sin criterio formal |
| Spawn con timeout | N/A | canCreateAgents: false |
| Done requiere evidencia | ❌ | No lo menciona explícitamente |

**Veredicto:** **Mejores instrucciones del equipo** pero les faltan datos operativos concretos: puerto 3080, `.env`, credenciales, comandos `cargo test`, restricción domain=zero-deps.

---

### Frontend-Lead

| Check | Estado | Detalle |
|-------|--------|---------|
| Puerto de su servicio | ✅ | "Web dev runs on 3081 and API on 3080" |
| Credenciales BD | N/A | No toca BD directamente |
| Mapa de puertos completo | ❌ | Solo 3081/3080, no 3100/15432/14222 |
| Puerto 3000 prohibido | ✅ | "Never use port 3000" |
| Estructura de crates | ❌ | No menciona crates |
| Domain = CERO deps infra | N/A | No toca backend |
| Workspace path | ❌ | No menciona `apps/web/` |
| Comandos de verificación | ❌ | No tiene |
| Qué SÍ toca | ✅ | "apps/web, routing, navigation, forms" |
| Qué NO toca | ✅ | Implícito |
| A quién escalar | ✅ | CTO para arquitectura |
| DONE verificable | ❌ | "Verify accessibility" pero sin criterio formal |
| Done requiere evidencia | ❌ | No lo menciona |

**Veredicto:** Buenas instrucciones con puertos correctos, pero **sin estructura de directorios** ni comandos de build/test.

---

### DevOps-Lead (TERMINATED)

| Check | Estado | Detalle |
|-------|--------|---------|
| Puerto de su servicio | ❌ | No menciona puertos específicos |
| Credenciales BD | ❌ | No las tiene |
| Mapa de puertos completo | ❌ | No tiene mapa |
| Puerto 3000 prohibido | ✅ | "Never use port 3000" |
| Estructura de crates | ❌ | No menciona |
| Workspace path | ❌ | No lo menciona |
| Comandos de verificación | ❌ | "Verify with actual commands" pero no lista cuáles |
| Qué SÍ toca | ✅ | "Docker, compose, env files, ports, health" |
| Qué NO toca | ✅ | "product or code bug → report" |
| A quién escalar | ✅ | CTO para persistentes |
| DONE verificable | ❌ | Sin criterio |

**Veredicto:** Instrucciones **demasiado genéricas** para un rol operativo. Y está **TERMINATED** — no puede hacer nada.

---

### Validator

| Check | Estado | Detalle |
|-------|--------|---------|
| Puerto de su servicio | ✅ | "Paperclip API URL: http://localhost:3100" |
| Credenciales BD | ❌ | No las tiene |
| Mapa de puertos completo | ❌ | Solo 3100 |
| Puerto 3000 prohibido | ✅ | "Never use port 3000" |
| Estructura de crates | ❌ | No menciona |
| Domain = CERO deps infra | ❌ | No lo menciona |
| Workspace path | ❌ | No lo menciona |
| Comandos de verificación | ❌ | No tiene ninguno explícito |
| Qué SÍ toca | ✅ | "validation, quality, accessibility, security" |
| Qué NO toca | ✅ | "Do not become a manager of operational work" |
| A quién escalar | ✅ | CEO para critical blocks |
| DONE verificable | ❌ | "Verify evidence, not vibes" pero sin formato |
| Formato FATAL_QA_BLOCK | ❌ | **No está en sus instrucciones** |
| Done requiere evidencia | ⚠️ | "Verify evidence" pero sin protocolo |

**Veredicto:** Instrucciones aceptables para QA pero **sin herramientas de verificación concretas** (no tiene `cargo test`, `pnpm build`, ni formato de bloqueo).

---

### Librarian

| Check | Estado | Detalle |
|-------|--------|---------|
| Puerto de su servicio | ✅ | "Paperclip API URL: http://localhost:3100" |
| Credenciales BD | N/A | No toca BD |
| Mapa de puertos completo | ❌ | Solo 3100 |
| Puerto 3000 prohibido | ✅ | implícito via constraints |
| Workspace path | ❌ | No lo menciona |
| Comandos de verificación | ❌ | No tiene |
| Qué SÍ toca | ✅ | "docs triad, memory, writeups" |
| Qué NO toca | ✅ | "Never invent product behavior" |
| A quién escalar | ⚠️ | "Validator and CEO" → **ambiguo** |
| reportsTo en API | ✅ | Data-Lead (correcto) |
| DONE verificable | ❌ | Sin criterio |
| canAssignTasks | ✅ | **false** (correcto) |

**Veredicto:** Instrucciones aceptables. Permisos correctos. Pero **reportsTo ambiguo en instrucciones** y **no conoce `doc/plans/`** como destino real de trabajo.

---

## RESUMEN DE HALLAZGOS

### 🔴 Críticos (bloqueantes)

1. **DevOps-Lead está TERMINATED** — no hay cobertura DevOps operativa
2. **Ningún agente tiene credenciales de BD** — nadie puede conectarse a PostgreSQL para verificar nada
3. **Ningún agente tiene el mapa de puertos completo** — solo fragmentos aislados
4. **La restricción domain=zero-deps no está documentada** en ningún AGENTS.md de backend
5. **El formato `[FATAL_QA_BLOCK]` no existe en las instrucciones del Validator**
6. **CEO y CTO no conocen el stack técnico** — no pueden priorizar ni enrutar con precisión

### 🟡 Altos (deberían corregirse antes de Sprint 5)

7. **Ningún agente tiene comandos de verificación explícitos** (cargo test, pnpm build, etc.)
8. **Ningún agente tiene criterio de DONE formal** (paths reales + output de comando)
9. **Librarian dice "Reports to: Validator and CEO" pero la API dice Data-Lead**
10. **12 directorios zombie de agentes terminados** ocupan disco
11. **Solo 3 de 7 agentes tienen skills sincronizadas** — los 4 leads de ejecución no tienen skills
12. **Ningún agente tiene timeout ni auto-terminación** para efímeros documentados

### 🟢 Correcto (no requiere cambios)

13. **Jerarquía CEO→CTO→Leads está bien cableada** en la API
14. **Permisos canCreateAgents correctos**: solo CEO, CTO, Validator
15. **Permisos canAssignTasks correctos**: todos excepto Librarian
16. **Heartbeat solo en CEO y CTO** — correcto
17. **wakeOnDemand en los 5 leads** — correcto
18. **Orchestrator no implementa código** — correcto
19. **Data-Lead no absorbe ejecución** — correcto en instrucciones
20. **Budget total razonable**: 335€/mes para 7 agentes

### 📊 Tabla resumen por agente

| Agente | Contexto técnico | Scope | Done protocol | Spawn rules | Nota global |
|--------|-----------------|-------|---------------|-------------|-------------|
| CEO | ❌ sin stack | ✅ claro | ❌ | ⚠️ parcial | Aceptable, necesita contexto |
| CTO | ❌ sin stack | ✅ claro | ❌ | ⚠️ parcial | Aceptable, necesita contexto |
| Backend-Lead | ⚠️ sin puertos/env | ✅ mejor | ❌ | N/A | Mejor del equipo |
| Frontend-Lead | ⚠️ sin dirs/cmds | ✅ claro | ❌ | N/A | Bueno, necesita concretar |
| DevOps-Lead | ❌ TERMINATED | ✅ genérico | ❌ | N/A | **Muerto** |
| Validator | ❌ sin cmds/formato | ✅ claro | ❌ | ⚠️ parcial | Necesita herramientas |
| Librarian | ❌ sin paths | ✅ claro | ❌ | N/A | Aceptable, corregir reportsTo |

---

## FASE 4 — DISEÑO ÓPTIMO (recomendación sin implementar)

### A. Squad permanente propuesto

Mantener los 7 roles actuales con correcciones:

| Rol | Modelo actual | ¿Correcto? | Nota |
|-----|--------------|------------|------|
| CEO | gpt-5.1-codex-mini | ✅ sí | Buen modelo para routing |
| CTO | glm-4.7 | ✅ sí | Buen balance coste/inteligencia |
| Backend-Lead | glm-5.1 | ✅ sí | Necesita máximo razonamiento |
| Frontend-Lead | glm-5-turbo | ⚠️ workaround | Idealmente glm-4.7 pero falla |
| DevOps-Lead | glm-4.6 | ✅ sí | **NECESITA REACTIVACIÓN** |
| Validator | glm-5-turbo | ⚠️ workaround | Idealmente glm-5.1 pero da 429 |
| Librarian | glm-4.6 | ✅ sí | Barato y suficiente |

### B. Acciones prioritarias

1. **Reactivar DevOps-Lead** — sin él no hay cobertura infra
2. **Inyectar contexto técnico** en CEO y CTO (stack, crates, puertos, workspace)
3. **Inyectar datos operativos** en Backend-Lead (puerto 3080, `.env`, credenciales BD, cmds)
4. **Inyectar datos operativos** en DevOps-Lead (mapa de puertos completo, `.env`, sava-doctor)
5. **Inyectar formato `[FATAL_QA_BLOCK]`** en Validator
6. **Corregir Librarian** reportsTo = solo CTO, añadir `doc/plans/` como destino
7. **Corregir Librarian** instrucciones para que diga CTO, no "Validator and CEO"
8. **Añadir criterio de DONE** con evidencia en todos los AGENTS.md
9. **Sincronizar skills** en los 4 leads de ejecución

### C. Catálogo de efímeros propuesto

| Tipo | Modelo | Spawneado por | Trigger |
|------|--------|---------------|---------|
| rust-specialist | glm-4.7 | CTO | tarea Rust aislada |
| db-specialist | glm-4.7 | CTO | migración/schema |
| pos-specialist | glm-4.6 | CTO/Backend-Lead | connector TPV |
| ui-specialist | glm-4.6 | CTO/Frontend-Lead | componente UI aislado |
| security-auditor | glm-5.1 | Validator | auditoría seguridad |
| qa-checker | glm-4.6 | Validator | verificación repetitiva |
| dispatcher | glm-4.6 | CTO | fan-out de tareas |

### D. Topología de comunicación

```
Issues/Comments → Bus principal (Paperclip API)
  ├── CEO lee: inbox/ceo.md, issues estratégicos
  ├── CTO lee: data_directives.md, issues técnicos
  ├── Leads leen: *_directives.md, issues asignados
  ├── Validator escribe: quality_gate.md
  └── Librarian lee: quality_gate.md → actualiza docs

Escalación:
  Worker → Lead → CTO → CEO
  Validator → CEO (solo para FATAL_QA_BLOCK)
  Todos → Librarian (solo para docs)
```

---

## FASE 5 — FICHAS (no generadas por orden del Founder)

El Founder pidió solo lectura y reporte. Las fichas completas de instrucciones se generarán cuando:
1. El CTO complete su auditoría (SAVA-49)
2. El Founder revise ambos reportes
3. Se apruebe el diseño final
