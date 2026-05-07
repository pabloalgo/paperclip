# Sync Notes for Antigravity — 2026-04-20

## Qué pasó hoy

Se sincronizó el repo consolidado `savoury` con el control plane de Paperclip. El problema principal era que la UI de Paperclip no podía navegar al proyecto porque **no existía ningún Project record** en la base de datos de Paperclip para la compañía SAVA. El repo en disco existía, pero Paperclip no sabía de él.

## Cambios realizados

### 1. Proyecto "Savoury" creado en Paperclip

- **ID**: `6446b0aa-4fb5-4d60-a3dd-01f54a0234d3`
- **urlKey**: `savoury`
- **Workspace**: `/home/pablo/dev/projects/savoury` (local_folder)
- **Goal vinculado**: `SAVA MVP: Plataforma Core para Restaurantes`
- **Issues SAVA-37 a SAVA-44** ahora tienen `projectId` asignado → aparecen bajo el proyecto

Rutas válidas ahora:
- `/SAVA/projects/savoury/overview`
- `/SAVA/projects/savoury/issues`
- `/SAVA/projects/savoury/configuration`
- `/SAVA/projects/savoury/budget`

### 2. Backend: fallback de resolución de referencias

**Archivo**: `server/src/services/projects.ts` — `resolveByReference`

Cuando un enlace usa el `issuePrefix` de la compañía (ej: "SAVA") como referencia de proyecto, y la compañía tiene exactamente un proyecto, ahora resuelve automáticamente a ese proyecto. Esto hace que `/projects/SAVA/...` funcione aunque el `urlKey` real sea `savoury`.

```ts
// Fallback: if the reference matches the company's issuePrefix and
// the company has exactly one project, resolve to it.
const company = await db.query.companies.findFirst({ where: eq(companies.id, companyId) });
if (company && raw === company.issuePrefix) {
  const allProjects = await db.query.projects.findMany({
    where: and(eq(projects.companyId, companyId), isNull(projects.archivedAt)),
  });
  if (allProjects.length === 1) return { ambiguous: false, project: allProjects[0]! };
}
```

### 3. Frontend: sanity de paths recordados

**Archivo**: `ui/src/lib/company-page-memory.ts` — `sanitizeRememberedPathForCompany`

Si la memoria de navegación tiene `/projects/:id/dashboard`, ahora se reescribe a `/projects/:id/overview` porque `dashboard` no es un tab válido de proyecto.

### 4. Frontend: CompanyRail project-aware

**Archivo**: `ui/src/components/CompanyRail.tsx`

El rail de compañías (iconos a la izquierda) ahora:
- Consulta los proyectos de cada compañía
- Si una compañía tiene **exactamente un proyecto**, el tooltip muestra el nombre del proyecto debajo del nombre de la compañía
- El `href` y la navegación apuntan a `/projects/{ref}/issues` en vez de `/dashboard`
- Para SAVA: el tooltip muestra "SAVA" + "Savoury" debajo, y el click navega a `/SAVA/projects/savoury/issues`

### 5. Test

**Archivo**: `ui/src/hooks/useCompanyPageMemory.test.ts`

Test que verifica que `/projects/SAVA/dashboard` se reescribe a `/projects/SAVA/overview`.

## Estado del tablero

- **36 issues done** (SAVA-1 a SAVA-36)
- **0 open, 0 inProgress, 0 blocked**
- Issues SAVA-37 a SAVA-44 también están `done` y linkeadas al proyecto Savoury
- El postmortem del problema de visibilidad está en `doc/plans/2026-04-20-project-visibility-postmortem.md`

## Arquitectura relevante para Antigravity

### Cómo Paperclip ejecuta tus agentes

1. **Runtime**: `pi_local` (adapter que invoca `pi` como CLI local)
2. **Instrucciones**: Viven en `~/.paperclip/instances/default/companies/{companyId}/agents/{agentId}/instructions/` — cada agente tiene su `AGENTS.md` bundle
3. **Sesiones**: Se guardan en `~/.pi/paperclips/`
4. **ask_user**: Lo dispara el propio agente cuando necesita una decisión humana — no es una escalada automática a CEO/CTO
5. **Heartbeat**: Solo CEO y CTO tienen heartbeat activo; el resto está en `wakeOnDemand` (se despiertan al asignarles issues)

### Agentes activos en SAVA

| Rol | Nombre | ID | Modo |
|-----|--------|----|------|
| CEO | CEO | `5a252aa1-cf87-45b1-9a67-b2e2f53aa8f9` | heartbeat |
| CTO | CTO | `76341967-48d7-4ec3-895a-27c03a160d88` | heartbeat |
| DevOps | devops | `650e9172-dacc-4c12-aa17-fd5be1e6d618` | wakeOnDemand |
| Fullstack | fullstack | `1d80236c-fe8d-4adb-998b-87b11e925f1d` | wakeOnDemand |
| TPV | tpv-connector | `263ed9a2-a9fc-4910-9f7e-f95989303207` | wakeOnDemand |
| Backoffice | backoffice-admin | `c7dbf438-1276-4e5a-bbbd-204dcb1539ed` | wakeOnDemand |
| AI Personalization | ai-personalization | `9a0398d2-582d-4477-a9a9-056e23507ebf` | wakeOnDemand |
| QA | qa | `0fcd2793-d3d0-4818-9008-ff1e30d1a1d7` | wakeOnDemand |
| DB Schema | db-schema | `e8c23a1b-e4a5-44e9-bd2e-92c34ff16e75` | wakeOnDemand |

### API endpoints útiles

```
GET /api/health
GET /api/companies/{id}
GET /api/companies/{id}/dashboard
GET /api/companies/{id}/issues?limit=500
GET /api/companies/{id}/agents
GET /api/companies/{id}/projects
GET /api/companies/{id}/live-runs
GET /api/projects/{ref}?companyId={id}
PATCH /api/issues/{id}  { projectId, status, assigneeId, ... }
POST /api/companies/{id}/projects  { name, localFolder, goalId, ... }
```

## Qué hacer después

1. **Fase 1 del ROADMAP**: Las migraciones SQL (SAVA-40) son prioritarias — sin tablas reales, el frontend sigue contra localStorage
2. **Integrity drift**: Tu auditoría zero-trust identificó simulaciones en Sprints 3-4. Las reglas de integridad ya están inyectadas en CEO/CTO. Mantener vigilancia.
3. **Rate limits**: Operar con baja concurrencia (1 run Zai activo) para evitar 429s
4. **No ir a Fly.io** hasta que local-first esté sólido

## Lecciones del día

1. **Si consolidas el repo pero no creas el Project en Paperclip, la UI no puede navegar a él.** El repo en disco es invisible para el control plane.
2. **Los enlaces recordados pueden apuntar a tabs inexistentes** (como `/dashboard` dentro de un proyecto). El sanity rewriter los corrige.
3. **`resolveByReference` solo buscaba por UUID o urlKey** — no tenía fallback para cuando alguien usa el issuePrefix como referencia. Ahora sí.
4. **El CompanyRail no consultaba proyectos** — siempre iba a `/dashboard`. Ahora es project-aware.
