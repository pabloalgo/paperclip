# Plan de agentes Paperclip/SAVA

> Documento de memoria viva para continuar la planificación del ecosistema de agentes.
>
> **Regla base:** aplicar **zero trust**. No confiar en el reporte de antigravity ni en cualquier audit sin verificación física/API.
>
> **Estado del documento:** borrador operativo / fuente de verdad de trabajo.

---

## 1) Objetivo

Definir y mantener el diseño del ecosistema de agentes de SAVA/Paperclip, comparando:

- **Plan deseado**: la topología SAVA v2.0.
- **Realidad actual**: el estado real del runtime Paperclip.
- **Brecha**: qué hay que cambiar, qué no hay que asumir, y qué queda pendiente.

Este archivo se usa como memoria para retomar el trabajo más adelante sin perder decisiones ni restricciones.

---

## 2) Principios que mandan

### Zero trust
- No confiar en descripciones narrativas de otros agentes o de antigravity.
- Verificar siempre con:
  - API de Paperclip
  - filesystem real
  - prompts/instrucciones reales
  - logs y artefactos existentes

### Fail fast
- No convertir el sistema en idempotente antes de tiempo.
- Primero detectar el fallo, luego corregirlo.
- No ocultar desalineaciones entre el plan y la realidad.

### Local-first
- No ir a producción/Fly.io antes de que el entorno local esté sólido.
- La referencia operativa sigue siendo el runtime local.

### Baja concurrencia
- Mantener control estricto de ejecución para evitar 429.
- Evitar fan-out innecesario.

### No tocar código de Savoury para arreglar bugs
- Los agentes corrigen el código.
- Nosotros validamos, guiamos y coordinamos.

### Puerto reservado
- `:3000` sigue siendo de storygen y no se toca.
- Savoury usa `:3080` API y `:3081` web.
- Paperclip usa `:3100`.

---

## 3) Realidad actual verificada

### Topología real
- **Orchestrator / CEO**: `5a252aa1-cf87-45b1-9a67-b2e2f53aa8f9`
- **Data-Lead / CTO**: `76341967-48d7-4ec3-895a-27c03a160d88`
- **DevOps-Lead**: `650e9172-dacc-4c12-aa17-fd5be1e6d618`
- **Frontend-Lead**: `3593156f-8a8e-49dd-b97f-b6fa93436a98`
- **Backend-Lead**: `d7f479dc-9df9-486e-961d-2ee8b9e5b5a0`
- **Validator**: `0fcd2793-d3d0-4818-9008-ff1e30d1a1d7`
- **Workers**: `rust-worker`, `TPV-Connector`, `backoffice-admin`, `menu-ui`, `db-worker`, `analytics`, `ai-personalization`, `Librarian`

### Relaciones observadas
- CEO manda sobre los leads.
- CTO/Data-Lead existe con heartbeat activo.
- Validator también tiene autoridad transversal.
- `db-worker` reporta a **Validator**, no al Backend-Lead.
- `Librarian` existe como nodo de soporte/QA.

### Permisos reales observados
- `canCreateAgents: true` en:
  - CEO
  - CTO/Data-Lead
  - Validator
- `canAssignTasks: true` en **todos** los agentes observados.
  - Esto rompe el ideal 4+1 y debe tratarse como **riesgo abierto**.

### Infra real verificada
Existe o se confirmó físicamente:
- `company/inbox/ceo.md`
- `company/logs/quality_gate.md`
- `company/ceo_log.md`
- `tasks/backend_directives.md`
- `tasks/frontend_directives.md`
- `tasks/devops_directives.md`
- `tasks/data_directives.md`
- `tasks/dispatch_results/`
- `.agent/forge_proposals/`
- `scripts/sava-doctor.sh`
- `migrations/` (15 migraciones SQL)

### Infra que sigue siendo problemática o parcial
- El inbox físico existe, pero no se puede asumir que tenga toda la disciplina deseada.
- `dispatch_results/` y `.agent/forge_proposals/` están vacíos y parecen ser infraestructura aún no explotada.
- `ceo_log.md` está vacío.
- Trace Tests A/B/C no se han ejecutado realmente.

---

## 4) Plan SAVA v2.0: topología deseada

### Topología objetivo
```text
CEO / Orchestrator
├── Backend-Lead
├── Frontend-Lead
├── Data-Lead
├── DevOps-Lead
└── Validator (+1)
```

### Asignación de modelos deseada
- **CEO**: GPT-4.5 mini
- **Validator (+1)**: GLM-5.1
- **Backend-Lead**: GLM-5.1
- **Frontend-Lead**: GLM-4.7
- **Data-Lead**: GLM-4.7
- **DevOps-Lead**: GLM-4.6
- **security-auditor (efímero)**: GLM-5.1

### Workers deseados por dominio
- **Backend**: `rust-worker`, `db-worker`, `tpv-connector`
- **Frontend**: `menu-ui`, `backoffice-admin`
- **Data**: `ai-personalization`, `analytics`
- **DevOps**: workers mecánicos / coordinación / tests locales

---

## 5) Relaciones y jerarquía del plan

```mermaid
graph TD
    CEO[Orchestrator / CEO\nGPT-4.5 mini]
    BL[Backend-Lead\nGLM-5.1]
    FL[Frontend-Lead\nGLM-4.7]
    DL[Data-Lead\nGLM-4.7]
    OL[DevOps-Lead\nGLM-4.6]
    V[Validator +1\nGLM-5.1]
    SA[security-auditor\nefímero]

    CEO --> BL
    CEO --> FL
    CEO --> DL
    CEO --> OL
    CEO --> V

    BL --> RW[rust-worker]
    BL --> DB[db-worker]
    BL --> TPV[TPV-Connector]

    FL --> M[menu-ui]
    FL --> BA[backoffice-admin]

    DL --> AI[ai-personalization]
    DL --> AN[analytics]

    V --> SA
```

### Overlay real a respetar mientras no se corrija
```mermaid
graph TD
    CEO[CEO real\nGLM-5.1]
    CTO[Data-Lead / CTO\nGLM-5.1\nheartbeat]
    BL[Backend-Lead]
    FL[Frontend-Lead]
    OL[DevOps-Lead]
    V[Validator]
    L[Librarian]

    CEO --> CTO
    CEO --> BL
    CEO --> FL
    CEO --> OL
    CEO --> V

    V --> DB[db-worker]
    V --> L
```

---

## 6) Comunicación del sistema

### Bus principal
- **Paperclip Issues API** es el bus principal de coordinación.
- Los agentes se asignan trabajo mediante issues y sub-issues.

### Buzones físicos / archivos de coordinación
- `company/inbox/ceo.md` → escalaciones críticas para CEO
- `company/logs/quality_gate.md` → auditoría técnica del Validator
- `tasks/*_directives.md` → directivas de Lead
- `tasks/dispatch_results/PARTIAL_*.md` → salida parcial de dispatchers
- `.agent/forge_proposals/` → sandbox para propuestas de herramientas

### Reglas de comunicación
- CEO no debe leer código de implementación directamente salvo resumen/decisión.
- Leads descomponen y agregan contexto.
- Validator puede elevar bloqueo crítico sin pasar por el lead si hace falta.
- Workers efímeros no deben convertirse en nodos permanentes.

---

## 7) Protocolo de escalación crítica

### `[FATAL_QA_BLOCK]`
Formato permitido para el Validator:
- Severidad: `CRITICAL | HIGH | MEDIUM`
- Responsable: `[lead-id]`
- Archivo afectado: `[path]`
- Descripción: máximo 3 frases en lenguaje natural

**Prohibido**:
- volcar código
- poner snippets
- meter contexto innecesario en el inbox del CEO

### Zombie detection
Los leads deben detectar cuelgues de subagentes:
1. listar subagentes activos
2. si alguno supera el timeout definido → marcar timeout
3. terminar el agente
4. elevar `AGENT_TIMEOUT` al CEO si corresponde

### Dispatcher efímero
- Timeout por worker: 300s
- Si fallan más de 2 workers en un batch: abortar
- Escribir resultado parcial en `tasks/dispatch_results/PARTIAL_[timestamp].md`
- El dispatcher siempre se auto-termina

---

## 8) Estrategia de contexto para workers inferiores

### Workers mecánicos (`GLM-4.6`)
Necesitan contexto inyectado por el Lead:
- snippet exacto relevante
- tipos/firmas
- ejemplo de output correcto
- convenciones mínimas del repo

### Workers de complejidad media (`GLM-4.7`)
Deben recibir:
- contexto más rico
- referencia a archivos existentes
- patrones de implementación ya aceptados
- y, cuando aplique, Context7

### Cuándo usar Context7
Usar Context7 en tareas que dependan de docs vivas o versiones que cambian:
- Axum / Tokio / SQLx
- Next.js App Router
- Fly.io / deploy tooling
- NATS

### Cuándo usar búsqueda web
Solo si:
- hay 2 intentos fallidos
- el error es desconocido
- la documentación local no alcanza

### Regla práctica
Si un worker falla dos veces, el problema casi siempre es el contexto del task spec, no el modelo.

---

## 9) Cambios importantes ya descubiertos

### Cambios confirmados respecto al plan original
- El CTO/Data-Lead **sí existe** y tiene heartbeat.
- `db-worker` no está bajo Backend-Lead; actualmente reporta a Validator.
- `Librarian` existe aunque no estaba en el plan base.
- Todos los agentes tienen `canAssignTasks=true`, lo que rompe el aislamiento deseado.
- El CEO no está en GPT-4.5 mini hoy; sigue en GLM-5.1.
- La disciplina de `sava-doctor.sh` no es universal.
- Los Trace Tests A/B/C siguen pendientes.
- El sistema físico de inbox/logs existe parcialmente y es útil, pero no basta para asumir gobernanza completa.

### Cambios ya hechos en repositorios
#### Paperclip
- `server/src/services/projects.ts` → fallback de resolución por referencia
- `ui/src/lib/company-page-memory.ts` → rewrite `dashboard → overview`
- `ui/src/hooks/useCompanyPageMemory.test.ts` → test con SAVA
- `ui/src/components/CompanyRail.tsx` → navegación aware de proyecto
- `doc/plans/2026-04-20-antigravity-sync-notes.md` → notas para sincronización
- `doc/plans/2026-04-20-project-visibility-postmortem.md` → postmortem de visibilidad

#### Savoury
- `.env` → puerto 3080 / DB / NATS
- `apps/web/.env.local` → puerto 3081 / API 3080
- `crates/api/src/main.rs` → `PORT` configurable
- `apps/web/lib/*-service.ts` → defaults a `:3080`
- `apps/web/playwright.config.ts` → baseURL `:3081`
- `apps/web/e2e/integration-smoke.spec.ts` → API `:3080`

#### Instrucciones de agentes
- DevOps-Lead: `AGENTS.md` y `TOOLS.md` reescritos
- backoffice-admin: `AGENTS.md` y `TOOLS.md` actualizados

---

## 10) Decisiones pendientes

### A. ¿Ajustamos la realidad al plan o el plan a la realidad?
Opciones:
1. **Ajustar realidad al plan**
   - Re-cablear reports_to
   - restringir permisos
   - cambiar modelo del CEO
   - reducir incoherencias de gobernanza

2. **Ajustar plan a la realidad**
   - aceptar CTO/Data-Lead como nodo real
   - aceptar Librarian como nodo de soporte
   - endurecer el sistema actual en vez de rediseñarlo por completo

### B. Permisos
- Hay que decidir si `canAssignTasks` se restringe a leads o se acepta como estado actual.

### C. Validación
- Ejecutar Trace Tests A/B/C antes de considerar estable la arquitectura.

### D. Contexto para workers
- Formalizar plantillas de contexto por tipo de worker.
- Decidir qué workers usan Context7 obligatoriamente.

---

## 11) Próximos pasos sugeridos

1. Corregir o documentar la topología real vs deseada.
2. Definir política de permisos mínima.
3. Formalizar los protocolos del inbox y del Validator.
4. Añadir las plantillas de contexto para workers.
5. Ejecutar Trace Tests A/B/C.
6. Solo después, decidir si se mueve a una fase más agresiva de reorganización.

---

## 12) Estado operativo resumido

- **No asumir** que el plan v2.0 ya está implantado.
- **Sí asumir** que la infraestructura parcial existe y que hay que tratarla como base real.
- **No confiar** en los claims de antigravity sin verificación.
- **Sí usar** este archivo como memoria para seguir el plan en otra sesión.

---

## 13) Nota final

Este documento debe actualizarse cuando:
- cambie una relación `reports_to`
- cambie un modelo asignado
- se cree/elimine un agente
- se ejecute un Trace Test
- se descubra una nueva divergencia entre plan y realidad

---

## 14) Plantilla de contrato de subagente SAVA para Paperclip

> Esta plantilla describe el **contrato mínimo operativo** que debe cumplir cualquier subagente SAVA dentro de Paperclip.
>
> No es un contrato legal ni un schema rígido del core. Es una **convención de ejecución** para que los leads, workers y el Validator se entiendan con salidas verificables, baratas y auditables.

### 14.1 Objetivo del contrato

Todo subagente debe producir una salida que Paperclip pueda:
- adjuntar a un issue
- resumir en un comentario final
- enlazar como work product si aplica
- auditar sin leer el prompt completo

### 14.2 Reglas del contrato

1. **Salida breve y verificable**
   - el subagente debe cerrar con un resumen claro
   - no debe devolver texto redundante

2. **Estado explícito**
   - `done`
   - `blocked`
   - `needs_review`
   - `needs_followup`

3. **Artifact opcional pero recomendado**
   - PR link
   - archivo modificado
   - doc generado
   - diff
   - log resumido

4. **Bloqueadores claros**
   - si algo falla, debe explicarse sin vaguedad
   - si falta contexto, el subagente debe decir qué falta

5. **Siguiente acción**
   - si no está cerrado, debe indicar qué falta y quién debe actuar

6. **Sin ruido de contexto**
   - no volcar conversación interna completa
   - no repetir el issue entero
   - no mezclar hipótesis con hechos

### 14.3 Formato recomendado de salida

```md
## Result
- status: done | blocked | needs_review | needs_followup
- summary: <1-3 líneas claras>
- work_product: <link, archivo o null>
- blockers: <lista breve o []>
- next_step: <acción concreta o null>
- context_used: <fuente corta, por ejemplo issue + docs + Context7>
```

### 14.4 Formato de comentario final en Issue

Cuando el subagente termina, el output ideal que Paperclip termina guardando como comentario del issue debe verse así:

```md
## Summary
- Hecho: <qué cambió>
- Validación: <cómo se comprobó>
- Artifact: <PR / doc / work product / none>
- Bloqueadores: <si existen>
- Próximo paso: <si aplica>
```

### 14.5 Formato mínimo para work product

Si la tarea genera un entregable, se recomienda registrar un work product asociado al issue con:
- `type`
- `provider`
- `title`
- `url` o `metadata`
- `status`
- `reviewState`
- `isPrimary` cuando aplique

Paperclip ya soporta este patrón con `issue_work_products`, así que el contrato no inventa nada nuevo: **normaliza lo que ya existe**.

### 14.6 Ejemplo: Librarian

```md
## Result
- status: done
- summary: documentación actualizada con la nueva jerarquía y riesgos abiertos.
- work_product: doc/plans/plan-agentes-paperclipsav.md
- blockers: []
- next_step: Validator review
- context_used: issue + current docs + filesystem
```

### 14.7 Ejemplo: worker técnico

```md
## Result
- status: needs_review
- summary: corregí el reporte, pero falta validar con el test de integración.
- work_product: PR #123
- blockers: ["integration test not run"]
- next_step: run integration test and re-check
- context_used: issue + code + run output
```

### 14.8 Ejemplo: subagente bloqueado

```md
## Result
- status: blocked
- summary: no pude continuar porque falta el ID del proyecto y el schema vigente.
- work_product: null
- blockers: ["missing project id", "missing schema reference"]
- next_step: Lead debe reenviar el issue con contexto actualizado
- context_used: issue only
```

### 14.9 Contrato operativo adaptado a Paperclip

Paperclip ya proporciona la infraestructura donde encaja este contrato:
- **tasks + comments** como canal de comunicación
- **work products** como entregables enlazados
- **activity log** como traza de auditoría
- **heartbeat runs** como ejecución observada
- **issue comments** como resumen final visible

Por eso, el subagente no necesita inventar un protocolo nuevo: solo debe producir una salida limpia que Paperclip pueda registrar, resumir y auditar.

### 14.10 Regla práctica para SAVA

> Si un subagente no puede expresar su trabajo en este contrato mínimo, entonces la tarea todavía no está lo bastante acotada.

Eso significa:
- el lead debe enriquecer el contexto
- o la tarea debe dividirse más
- o el trabajo debería hacerlo una herramienta en vez de un subagente

---

## 15) Plan de demolición total y reconstrucción inmediata del equipo

> **Decisión estratégica:** se acepta demoler el equipo actual de agentes y recrearlo desde cero.
>
> **Alcance de la demolición:** solo el equipo/organigrama, sus permisos y sus prompts.
>
> **No se demuele:** la compañía `SAVA`, el proyecto `savoury`, los issues, los comments, los work products, los logs, ni la infraestructura local de Paperclip.

### 15.1 Objetivo del reset

Reemplazar la flota actual por un equipo:
- más pequeño
- más legible
- más barato en tokens
- menos propenso a `429`
- compatible con el modelo real de Paperclip (`tasks + comments + work products + heartbeats`)
- preparado para crecer sin volver a inflar plantilla fija

### 15.2 Qué se destruye

Se eliminan o retiran como permanentes todos los agentes actuales del equipo heredado.

El motivo no es que todos sean inútiles, sino que hoy arrastran:
- jerarquías incoherentes
- permisos demasiado abiertos
- mezcla de roles organizativos con workers de ejecución
- prompts e instrucciones contaminadas por iteraciones anteriores

### 15.3 Qué se conserva

Se conserva íntegramente:
- compañía `SAVA`
- proyecto `savoury`
- goal actual
- issues existentes (`SAVA-*`)
- comments
- work products
- activity log
- archivos de coordinación (`company/`, `tasks/`, etc.)
- `doc/plans/plan-agentes-paperclipsav.md`

### 15.4 Organigrama objetivo nuevo

```mermaid
graph TD
    CEO[CEO / Orchestrator\nGPT-4 mini\nheartbeat]
    CTO[CTO / Technical Router\nGLM-4.7\nheartbeat]
    BL[Backend-Lead\nGLM-5.1]
    FL[Frontend-Lead\nGLM-4.7]
    DL[DevOps-Lead\nGLM-4.6]
    V[Validator\nGLM-5.1]
    L[Librarian\nGLM-4.6 o GPT-4 mini]

    CEO --> CTO
    CTO --> BL
    CTO --> FL
    CTO --> DL
    CTO --> V
    CTO --> L
```

### 15.5 Núcleo permanente nuevo

#### 1. CEO / Orchestrator
- modelo: `gpt-4-mini`
- heartbeat: `sí`
- función:
  - priorización
  - decisiones de alto nivel
  - budget/routing general
  - override
- no ejecuta trabajo técnico fino

#### 2. CTO / Technical Router
- modelo: `glm-4.7`
- heartbeat: `sí`
- función:
  - convertir objetivos en trabajo técnico
  - repartir entre leads
  - solicitar spawns efímeros
  - arbitrar entre dominios
- reemplaza el rol ambiguo anterior de `Data-Lead / CTO`

#### 3. Backend-Lead
- modelo: `glm-5.1`
- heartbeat: `no`
- función:
  - Rust / Axum / SQLx
  - dominio backend
  - DB y connectors críticos

#### 4. Frontend-Lead
- modelo: `glm-4.7`
- heartbeat: `no`
- función:
  - Next.js / PWA / backoffice
  - flujos UI
  - wiring frontend

#### 5. DevOps-Lead
- modelo: `glm-4.6`
- heartbeat: `no`
- función:
  - entorno local
  - `sava-doctor.sh`
  - smoke tests
  - puertos / docker / runtime local

#### 6. Validator
- modelo: `glm-5.1`
- heartbeat: `no`
- función:
  - QA
  - integridad
  - seguridad
  - gate de release
  - emisión de `[FATAL_QA_BLOCK]`

#### 7. Librarian
- modelo: `glm-4.6` o `gpt-4-mini`
- heartbeat: `no`
- función:
  - docs operativas
  - resúmenes
  - memoria del sistema
  - normalización de salidas
- explícitamente no hace routing, QA ni ejecución técnica

### 15.6 Qué deja de existir como permanentes

Los siguientes roles dejan de ser agentes permanentes y pasan a ser especialistas efímeros o simplemente capacidades invocables:
- `rust-worker`
- `db-worker`
- `TPV-Connector`
- `menu-ui`
- `backoffice-admin`
- `analytics`
- `ai-personalization`

### 15.7 Catálogo de subagentes efímeros

#### Especialistas técnicos
- `rust-specialist` → `glm-4.7`
- `db-specialist` → `glm-4.7`
- `pos-specialist` → `glm-4.6`
- `ui-specialist` → `glm-4.6`
- `backoffice-specialist` → `glm-4.6`

#### Utilitarios
- `dispatcher` → `glm-4.6`
- `extractor` → `glm-4.6`
- `summarizer` → `glm-4.6`
- `doc-synthesizer` → `glm-4.6`

#### QA / Gobernanza
- `security-auditor` → `glm-5.1`
- `migration-checker` → `glm-4.7`
- `qa-checker` → `glm-4.6`

### 15.8 Política de permisos

#### `canAssignTasks`
**Solo**:
- CEO
- CTO
- Backend-Lead
- Frontend-Lead
- DevOps-Lead
- Validator

**Nunca**:
- Librarian
- especialistas efímeros
- workers de ejecución

#### `canCreateAgents`
**Sí**:
- CEO
- CTO
- Validator

**No**:
- Leads de dominio
- Librarian
- efímeros

#### Restricción adicional
- el CTO solo puede crear desde catálogo aprobado
- el Validator solo puede crear agentes QA/auditoría
- el CEO puede crear permanentes o autorizar excepciones

### 15.9 Reglas de spawn

#### Regla 1 — tool first
Si la tarea cabe en una tool, **no** se crea subagente.

#### Regla 2 — spawn solo con contrato
No se crea ningún subagente sin:
- objetivo claro
- output esperado
- owner
- TTL

#### Regla 3 — spawn solo si reduce complejidad
Se permite spawn cuando:
- hay subtareas independientes
- hay fan-out real
- hay documentación/resumen aislable
- hay auditoría crítica
- hay una pieza técnica especializada que no merece plantilla permanente

#### Regla 4 — TTL corto
Todo efímero debe:
- producir salida
- terminarse
- no quedar colgando como empleado fijo

#### Regla 5 — límite de paralelismo
- máximo `2–3` agentes `GLM-5.1` activos simultáneamente
- fan-out barato con `glm-4.6/4.7`
- evitar múltiples wakeups costosos a la vez

### 15.10 Política de modelos

#### Reservados para máxima inteligencia
- `Backend-Lead` → `GLM-5.1`
- `Validator` → `GLM-5.1`
- `security-auditor` → `GLM-5.1` solo cuando se invoque

#### Razonamiento técnico medio
- `CTO` → `GLM-4.7`
- `Frontend-Lead` → `GLM-4.7`
- `rust-specialist` → `GLM-4.7`
- `db-specialist` → `GLM-4.7`
- `migration-checker` → `GLM-4.7`

#### Coordinación, docs y mecánica
- `CEO` → `GPT-4 mini`
- `DevOps-Lead` → `GLM-4.6`
- `Librarian` → `GLM-4.6` o `GPT-4 mini`
- `dispatcher`, `extractor`, `summarizer`, `doc-synthesizer` → `GLM-4.6`

### 15.11 Contrato obligatorio para todos los efímeros

Todo subagente efímero debe cerrar con este formato mínimo:

```md
## Result
- status: done | blocked | needs_review | needs_followup
- summary: <1-3 líneas>
- work_product: <link o null>
- blockers: <lista o []>
- next_step: <acción concreta o null>
- context_used: <issue + code + docs + Context7, etc.>
```

### 15.12 Uso de work products

Cuando exista un entregable real, debe enlazarse al issue como `work product`.

Ejemplos:
- PR
- documento
- preview
- artifact de validación
- resumen QA

Esto aprovecha el modelo real de Paperclip en vez de inventar un protocolo paralelo.

### 15.13 Reglas de contexto

#### CTO y Leads
Deben:
- enriquecer contexto
- reducir ruido
- enviar solo lo necesario al subagente

#### Workers baratos
Deben recibir:
- snippet relevante
- archivo objetivo
- criterio de validación
- output esperado
- referencia Context7 si aplica

#### Regla de fracaso
Si un subagente falla dos veces, se asume que:
- faltó contexto
- o la tarea debió resolverse con tools
- o la tarea no estaba lo bastante acotada

### 15.14 Protocolo de demolición inmediata

#### Paso 1
Congelar la flota actual:
- pausar/terminar todos los agentes heredados
- conservar su historial

#### Paso 2
Crear desde cero el nuevo núcleo permanente de 7 agentes.

#### Paso 3
Aplicar permisos duros antes de delegar trabajo.

#### Paso 4
Cargar prompts nuevos con:
- scope estricto
- límites de rol
- contrato de salida
- reglas de spawn

#### Paso 5
Registrar el catálogo oficial de subagentes efímeros.

#### Paso 6
Reasignar trabajo vivo (`SAVA-37` a `SAVA-44`) al nuevo núcleo.

#### Paso 7
Activar el sistema:
- CEO + CTO con heartbeat
- resto `wakeOnDemand`
- spawns solo bajo reglas nuevas

### 15.15 Criterios de éxito del reset

El reset se considera correcto cuando:
- el equipo permanente queda reducido a 7 roles claros
- ningún worker de ejecución tiene `canAssignTasks`
- solo existen `2–3` `GLM-5.1` activos a la vez
- todos los efímeros usan contrato de salida
- los issues siguen siendo el bus principal y no aparece un canal paralelo caótico
- el sistema gana claridad sin volver a inflar plantilla fija

### 15.16 Regla de oro del nuevo equipo

> El mejor equipo para crecer no es el que tiene más agentes.
>
> Es el que tiene menos permanentes, más límites, mejor contrato y más capacidad de delegación barata y verificable.

---

## 16) Especificación operativa del nuevo núcleo

> Esta sección define cómo trabaja el nuevo núcleo permanente día a día: reporting, routing, escalado, límites por rol y señales de funcionamiento correcto.

### 16.1 Mandato operativo por rol

#### CEO / Orchestrator

**Hace:**
- priorización global
- decisiones estratégicas
- override entre dominios
- reasignación entre leads cuando haya conflicto
- arbitraje de prioridades

**No hace:**
- escribir código
- revisar detalles técnicos finos
- hacer QA técnico profundo
- operar como worker

**Escala a:**
- CTO cuando el problema es técnico
- Validator cuando hay riesgo de release, integridad o seguridad

#### CTO / Technical Router

**Hace:**
- traducir objetivos en trabajo técnico accionable
- decidir si una tarea va a backend, frontend, devops o docs
- decidir si algo cabe en tool, lead o subagente efímero
- arbitrar el spawn técnico
- mantener la arquitectura de trabajo coherente

**No hace:**
- actuar como segundo CEO
- asumir QA final
- absorber trabajo operativo innecesario
- convertirse en un manager narrativo sin output

**Escala a:**
- CEO si la decisión cambia prioridad o estrategia
- Validator si detecta riesgo de integridad o release

#### Backend-Lead

**Hace:**
- backend Rust / Axum / SQLx
- dominio y persistencia
- integridad backend
- coordinación de trabajo técnico backend

**No hace:**
- QA final
- documentación operativa global
- decisiones de producto
- UI

**Puede solicitar al CTO:**
- `rust-specialist`
- `db-specialist`
- `pos-specialist`
- `migration-checker`

#### Frontend-Lead

**Hace:**
- Next.js / PWA / backoffice
- wiring frontend ↔ backend
- coherencia de flujos visuales
- coordinación de trabajo UI

**No hace:**
- QA final
- infraestructura
- persistencia backend
- decisiones de producto globales

**Puede solicitar al CTO:**
- `ui-specialist`
- `backoffice-specialist`
- `doc-synthesizer` cuando haya que dejar síntesis visual o de comportamiento

#### DevOps-Lead

**Hace:**
- entorno local
- puertos
- docker
- health checks
- `sava-doctor.sh`
- smoke tests
- runtime local y verificaciones operativas

**No hace:**
- lógica de producto
- arquitectura backend
- QA funcional profunda
- documentación estratégica

**Puede solicitar al CTO:**
- `extractor`
- `summarizer`
- `dispatcher`
- `qa-checker` para outputs operativos repetitivos

#### Validator

**Hace:**
- gate final
- integridad funcional
- seguridad
- revisión de riesgos
- bloqueo crítico con `[FATAL_QA_BLOCK]`

**No hace:**
- routing general
- ownership de trabajo operativo diario
- documentación generalista
- mantenimiento de entorno

**Puede crear directamente:**
- `security-auditor`
- `qa-checker`
- `migration-checker`

#### Librarian

**Hace:**
- memoria operativa
- planes
- resúmenes
- normalización de entregables
- convertir salidas ruidosas en conocimiento reutilizable

**No hace:**
- routing
- QA técnico
- decisiones de arquitectura
- ejecución técnica de producto

**Puede solicitar al CTO o recibir del núcleo:**
- `doc-synthesizer`
- `summarizer`
- `extractor`

### 16.2 Routing por tipo de issue

#### Va al CEO si:
- hay conflicto entre dominios
- hay que cambiar prioridad estratégica
- hay duda de roadmap o secuencia de trabajo
- hay que arbitrar entre velocidad y riesgo

#### Va al CTO si:
- no está claro a qué dominio pertenece
- hay que convertir intención en ejecución técnica
- hay que decidir si usar tool, lead o efímero
- hay que partir una tarea en subtareas

#### Va a Backend-Lead si:
- toca Rust
- toca Axum
- toca SQLx
- toca migraciones
- toca dominio o persistencia
- toca connectors críticos

#### Va a Frontend-Lead si:
- toca Next.js
- toca PWA
- toca backoffice
- toca navegación
- toca vistas, wiring de UI o flujos del cliente

#### Va a DevOps-Lead si:
- toca puertos
- toca entorno local
- toca docker
- toca runtime
- toca smoke tests
- toca health checks o `sava-doctor.sh`

#### Va a Validator si:
- hay riesgo de integridad
- hay auth / coins / RLS / seguridad
- hay duda sobre si algo puede salir
- hay una salida ambigua con impacto real

#### Va a Librarian si:
- hay que conservar conocimiento operativo
- hay que resumir o normalizar outputs
- hay que actualizar documentación de trabajo
- hay que preparar memoria para continuidad futura

### 16.3 Reglas de reporting

#### Reporting formal
- CEO recibe reporting del CTO
- CTO recibe reporting de Backend-Lead, Frontend-Lead, DevOps-Lead, Validator y Librarian
- efímeros reportan a quien los solicitó a través del issue y su comentario final

#### Reporting práctico
- toda salida importante debe terminar en:
  - comment de issue
  - y work product si aplica
- no se permite coordinación por canal paralelo no trazado

### 16.4 Reglas de escalado

#### Escalar al CEO cuando:
- dos leads discrepan
- el problema cambia prioridad del sistema
- hay que decidir entre varias rutas de ejecución incompatibles
- un bloqueo ya no es técnico sino organizativo o estratégico

#### Escalar al Validator cuando:
- el cambio puede romper integridad
- el cambio toca auth, coins, RLS o seguridad
- el output no es suficientemente confiable
- una tarea parece terminada pero no está validada realmente

#### Escalar al Librarian cuando:
- el conocimiento se está perdiendo
- hay demasiada verbosidad y poco signal
- la salida existe pero no es reutilizable
- hace falta dejar memoria limpia del trabajo

### 16.5 Reglas de spawn por rol

#### CEO
- no spawnea trabajo técnico rutinario
- solo autoriza o solicita creación de permanentes cuando haga falta

#### CTO
- puede crear subagentes efímeros del catálogo técnico/utilitario
- es el principal árbitro de spawn
- debe preferir tools antes que agentes

#### Leads
- no crean agentes directamente
- solicitan spawn al CTO cuando la tarea lo justifique

#### Validator
- puede crear efímeros QA/seguridad desde su catálogo aprobado

#### Librarian
- no crea agentes
- trabaja con outputs ya existentes o solicita síntesis al núcleo

### 16.6 Reglas de no solapamiento

#### CEO y CTO
- CEO decide dirección
- CTO decide traducción técnica
- si el CTO empieza a priorizar roadmap, está invadiendo al CEO

#### CTO y Leads
- CTO enruta
- Leads ejecutan por dominio
- si el CTO empieza a absorber implementación, el núcleo se atasca

#### Leads y Validator
- Leads entregan
- Validator bloquea o aprueba
- si Validator empieza a gestionar trabajo operativo, se contamina la función de gate

#### Librarian y Validator
- Librarian documenta y limpia memoria
- Validator juzga calidad y riesgo
- nunca deben fusionarse en un mismo rol

### 16.7 Señales de éxito del nuevo núcleo

#### Señales buenas
- menos agentes visibles y más claridad de ownership
- comments más cortos, útiles y verificables
- menos wakeups innecesarios
- menos `429`
- menos solape entre roles
- menos trabajo rehaciéndose por falta de contexto

#### Señales malas
- el CTO absorbe demasiadas decisiones y ejecución
- el Validator se convierte en manager de operaciones
- Librarian se vuelve vertedero de tareas ambiguas
- reaparecen workers permanentes por comodidad
- aumentan los spawns sin generar ahorro real de contexto

### 16.8 Regla operativa de salud del núcleo

> Si un rol no puede explicar en dos frases qué hace y qué no hace, el rol todavía no está bien definido.

> Si una tarea no puede asignarse claramente a un rol o a un catálogo efímero, el problema no es de staffing: el problema es de definición del trabajo.

---

## 17) Diagramas Mermaid del nuevo sistema

### 17.1 Reporting del nuevo núcleo

```mermaid
graph TD
    CEO[CEO / Orchestrator]
    CTO[CTO / Technical Router]
    BL[Backend-Lead]
    FL[Frontend-Lead]
    DL[DevOps-Lead]
    V[Validator]
    L[Librarian]

    CEO --> CTO
    CTO --> BL
    CTO --> FL
    CTO --> DL
    CTO --> V
    CTO --> L
```

### 17.2 Spawn permitido

```mermaid
graph TD
    CEO[CEO]
    CTO[CTO]
    V[Validator]

    CTO --> RS[rust-specialist]
    CTO --> DBS[db-specialist]
    CTO --> POS[pos-specialist]
    CTO --> UIS[ui-specialist]
    CTO --> BOS[backoffice-specialist]
    CTO --> D[dispatcher]
    CTO --> E[extractor]
    CTO --> S[summarizer]
    CTO --> DS[doc-synthesizer]

    V --> SA[security-auditor]
    V --> MC[migration-checker]
    V --> QC[qa-checker]

    CEO -. autoriza permanentes .-> CTO
```

### 17.3 Escalado y routing principal

```mermaid
flowchart TD
    I[Issue / problema] --> R{Tipo de problema}

    R -->|estratégico / conflicto| CEO
    R -->|técnico ambiguo / routing| CTO
    R -->|backend / rust / sqlx / migraciones| BL[Backend-Lead]
    R -->|frontend / next / pwa / backoffice| FL[Frontend-Lead]
    R -->|entorno / puertos / docker / smoke| DL[DevOps-Lead]
    R -->|integridad / auth / seguridad / release| V[Validator]
    R -->|memoria / resumen / documentación| L[Librarian]
```

### 17.4 Flujo operativo simple

```mermaid
flowchart TD
    CEO[CEO] --> CTO[CTO]
    CTO -->|asigna a lead| Lead[Lead de dominio]
    CTO -->|usa tool| Tool[Tool / script / API]
    CTO -->|spawnea efímero| E[Subagente efímero]

    Lead --> O[Output]
    Tool --> O
    E --> O

    O --> V[Validator]
    V -->|OK| C[Cierre / work product / memoria]
    V -->|BLOCK| CEO
```

### 17.5 Regla visual de límites

```mermaid
graph LR
    A[Permisos de asignación] --> B[CEO]
    A --> C[CTO]
    A --> D[Backend-Lead]
    A --> E[Frontend-Lead]
    A --> F[DevOps-Lead]
    A --> G[Validator]

    X[Sin permisos de asignación] --> L[Librarian]
    X --> RS[rust-specialist]
    X --> DBS[db-specialist]
    X --> POS[pos-specialist]
    X --> UIS[ui-specialist]
    X --> BOS[backoffice-specialist]
    X --> D[dispatcher]
    X --> EX[extractor]
    X --> S[summarizer]
    X --> DS[doc-synthesizer]
    X --> SA[security-auditor]
    X --> MC[migration-checker]
    X --> QC[qa-checker]
```

---

## 18) Orden exacto de ejecución del reset en Paperclip API

> Esta es la runbook operativa para ejecutar el reset real con zero trust y sin perder evidencia.
>
> Principio: **terminar primero, recrear después, validar al final**.

### 18.1 Preflight

1. Verificar health:
   - `GET /api/health`
2. Exportar snapshot de agentes, permisos e issues abiertos:
   - `GET /api/companies/:companyId/agents`
   - `GET /api/companies/:companyId/issues`
3. Confirmar que no hay runs críticos en curso.
4. Confirmar que el plan está actualizado en `doc/plans/plan-agentes-paperclipsav.md`.

### 18.2 Congelar y retirar la flota heredada

Para cada agente heredado que no será parte del nuevo núcleo:

1. `POST /api/agents/:id/pause`
2. `POST /api/agents/:id/terminate`
3. Si se decide borrado físico total, y solo después de preservar evidencia:
   - `DELETE /api/agents/:id`

**Recomendación operativa:** usar `terminate` como vía normal y reservar `delete` solo para purga explícita, porque `delete` elimina más trazas históricas.

### 18.3 Recrear el núcleo nuevo

Crear los 7 roles permanentes en este orden:

1. CEO / Orchestrator
2. CTO / Technical Router
3. Backend-Lead
4. Frontend-Lead
5. DevOps-Lead
6. Validator
7. Librarian

Usar:
- `POST /api/companies/:companyId/agents`

### 18.4 Configurar modelos, reporting y presupuesto

Para cada agente nuevo o repurposed:

- `PATCH /api/agents/:id`
- `PATCH /api/agents/:id/permissions`

Aplicar:
- CEO → `gpt-4-mini`, `reportsTo = null`, `canCreateAgents = true`, `canAssignTasks = true`
- CTO → `glm-4.7`, `reportsTo = CEO`, `canCreateAgents = true`, `canAssignTasks = true`
- Backend-Lead → `glm-5.1`, `reportsTo = CTO`, `canCreateAgents = false`, `canAssignTasks = true`
- Frontend-Lead → `glm-4.7`, `reportsTo = CTO`, `canCreateAgents = false`, `canAssignTasks = true`
- DevOps-Lead → `glm-4.6`, `reportsTo = CTO`, `canCreateAgents = false`, `canAssignTasks = true`
- Validator → `glm-5.1`, `reportsTo = CTO`, `canCreateAgents = true`, `canAssignTasks = true`
- Librarian → `glm-4.6` o `gpt-4-mini`, `reportsTo = CTO`, `canCreateAgents = false`, `canAssignTasks = false`

### 18.5 Cargar instrucciones limpias

Para cada agente nuevo:

1. `PATCH /api/agents/:id/instructions-bundle`
2. si hace falta, `PUT /api/agents/:id/instructions-bundle/file`
3. verificar bundle con `GET /api/agents/:id/instructions-bundle`

Los prompts deben contener:
- mandato del rol
- qué no hace
- a quién reporta
- cuándo escala
- contrato de salida
- reglas de spawn

### 18.6 Reasignar o cerrar trabajo vivo

1. Revisar issues no terminales.
2. Si hay trabajo abierto, reasignarlo al nuevo owner usando:
   - `PATCH /api/issues/:id`
3. Si hay issues sin owner claro, el CTO los clasifica primero.
4. No crear nuevos canales paralelos; todo debe seguir pasando por issues/comments/work products.

### 18.7 Activar y validar

1. Confirmar que CEO y CTO tienen heartbeat activo.
2. Confirmar que el resto está `wakeOnDemand`.
3. Verificar que ningún worker de ejecución tenga `canAssignTasks`.
4. Ejecutar un smoke de routing:
   - issue técnico → CTO
   - issue backend → Backend-Lead
   - issue QA → Validator
   - issue docs → Librarian
5. Ejecutar los Trace Tests A/B/C solo cuando el núcleo nuevo esté estable.

### 18.8 Criterio de salida

El reset solo se considera terminado cuando:
- la flota heredada ya no está activa
- el nuevo núcleo responde con reporting correcto
- los permisos quedaron cerrados
- los spawns efímeros quedan limitados al CTO/Validator
- no reaparecen `429` por concurrencia innecesaria
- el issue bus sigue siendo el canal de trabajo y no se introdujo ruido paralelo

---

## 19) Estado de ejecución del reset

**Estado:** ejecutado parcialmente con éxito sobre la flota actual de Paperclip.

### Resultado operativo
- Se reasignaron las issues abiertas `SAVA-37`, `SAVA-41` y `SAVA-47` al nuevo núcleo.
- Se reconfiguraron los 7 agentes del núcleo permanente.
- Se sincronizaron los 7 bundles de instrucciones (`AGENTS.md`, `HEARTBEAT.md`, `SOUL.md`, `TOOLS.md`) en runtime.
- Se terminaron los 7 workers heredados:
  - `rust-worker`
  - `TPV-Connector`
  - `backoffice-admin`
  - `menu-ui`
  - `db-worker`
  - `analytics`
  - `ai-personalization`
- La flota visible quedó reducida a 7 agentes.
- El árbol de reporting quedó normalizado:
  - CEO → CTO
  - CTO → Backend / Frontend / DevOps / Validator / Librarian

### Observaciones
- Al reasignar issues, algunos agentes core despertaron y pasaron a estado `running`; esto es esperable por el bus de Paperclip.
- El reset preservó el historial de agentes terminados en vez de purgarlo con `DELETE`, para no destruir trazabilidad innecesariamente.

### Siguiente vigilancia
- Confirmar que no reaparecen `429`.
- Confirmar que el CTO no se convierte en cuello de botella.
- Confirmar que el Validator mantiene su función de gate y no absorbe trabajo operativo.

---

## 20. IMPLEMENTACIÓN SQUAD v2 — 2026-04-21

### Ejecutado según directriz del consultor externo (antigravity)

| Fase | Acción | Estado |
|------|--------|--------|
| 0 | Pre-flight (health + IDs) | ✅ |
| 1 | Correcciones API 6 agentes | ✅ Data-Lead budget 7000 |
| 2 | Crear DevOps-Lead nuevo | ✅ `2c3af763` glm-4.7 5000¢ |
| 3 | Bundles en disco (7×5=35 files) | ✅ |
| 4 | Zombies (13 eliminados) + tenant_id (verificado OK) | ✅ |
| 5 | Verificación completa | ✅ 8/8 checks |

### DevOps-Lead nuevo
- ID: `2c3af763-4d8c-462e-a1d4-e2c7692ad38c`
- Modelo: `zai/glm-4.7`
- Budget: 5000¢
- reportsTo: Data-Lead (CTO)
- wakeOnDemand: true, heartbeat: off
- canCreateAgents: false

### Comunicado a antigravity
- Documento: `doc/plans/2026-04-21-sync-antigravity-squad-impl.md`
- Pide: diseño de entidades + prompts específicos + skills por agente
