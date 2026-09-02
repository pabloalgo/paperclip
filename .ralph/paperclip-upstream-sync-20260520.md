# Plan de Actualización: Paperclip Upstream Sync

## Objetivo
Actualizar `/home/pablo/dev/projects/paperclip` contra `upstream/master` **sin comprometer** la instancia real en `/home/pablo/.paperclip`.

## Reglas de Oro
- **No usar `pkill -f`** (solo PID exacto)
- **No migrar sin backup verificado**
- **No usar endpoints no validados**
- **Pausa humana** antes de acciones irreversibles

---

## Reflection Checkpoint — Iteration 4 (2026-05-20)

1. **Accomplished so far:** preflight, backup físico, git sync, migraciones DB, typecheck/build completo, arranque de server y health checks API/SAVA verificados.
2. **Working well:** estrategia de evidencia fresca antes de afirmar estado; server arranca en `127.0.0.1:3100`, DB embedded en `127.0.0.1:54329`, SAVA y sus 12 agentes son visibles vía API.
3. **Not working / blockers:** no hay bloqueo funcional actual. Se detectó deuda operativa: `sqlite3` necesitó build nativo manual bajo Node v24 por `only-built-dependencies`/binding ausente; queda documentado para cleanup.
4. **Approach adjustment:** continuar con GETs/API no destructivos y evitar wakeups/mutaciones hasta llegar a la validación operativa con criterio explícito. Mantener server vivo para checks, sin `pkill`.
5. **Next priorities:** cerrar Skills/Runtime, validar secrets/documents sin exponer valores, evaluar rollback gate y limpiar artefactos temporales (`.pi-lens`, logs/parches temporales) solo cuando no afecten estado real.

---

## Iteration 1 — Preflight ✅ COMPLETADO
- [x] Verificar procesos Paperclip por PID
- [x] Verificar puertos `3100` (API) y `54329` (DB)
- [x] Verificar espacio libre en disco
- [x] Confirmar estado de `/home/pablo/.paperclip/instances/default/config.json`
- [x] Confirmar estado de `/home/pablo/.paperclip/instances/default/db/PG_VERSION`

## Iteration 2 — Backup Seguro ✅ COMPLETADO
- [x] Crear snapshot físico de `/home/pablo/.paperclip` con fecha
- [x] Copiar y verificar `config.json`
- [x] Copiar y verificar `secrets/master.key`
- [x] Intentar backup lógico de DB si está viva (fallback a backup físico si falla)
- [x] Validar que el backup exista y sea legible

## Iteration 3 — Sync Git ✅ COMPLETADO
- [x] Guardar cambios locales (stash/commit)
- [x] Fetch `upstream`
- [x] Merge o rebase contra `upstream/master`
- [x] Resolver conflictos si existen
- [x] Verificar `git status`

## Iteration 4 — Build y Verificación ✅ COMPLETADO
- [x] Ejecutar `pnpm install`
- [x] Ejecutar `pnpm typecheck` ✅ `pnpm --dir /home/pablo/dev/projects/paperclip typecheck`
- [x] Ejecutar `pnpm build` ✅ `pnpm --dir /home/pablo/dev/projects/paperclip build`
- [x] Registrar fallos y regresiones

**ESTADO DEL BUILD (verificado 2026-05-20):**
- ✅ Typecheck completo: 26/26 workspace projects sin errores
- ✅ Build completo: packages, server, ui y cli sin errores
- ⚠️ Warnings no bloqueantes: chunks grandes en Vite; import dinámico/estático de `MarkdownEditor.tsx`

**ROOT CAUSE DEL BLOQUEO ANTERIOR:** dist stale de `@paperclipai/plugin-sdk`; tras rebuild del SDK los errores TS desaparecieron. Se revirtieron fixes parciales innecesarios en `plugin-workspace-diff`.

## Iteration 5 — Compatibilidad DB ✅ COMPLETADO
- [x] Revisar schema nuevo upstream (tablas nuevas: company_secret_bindings, etc.)
- [x] Identificar tablas afectadas en migraciones
- [x] Confirmar migraciones pendientes (5 migraciones: 0082-0086)
- [x] Evaluar riesgo para la instancia real SAVA (RIESGO MUY BAJO)

**RESULTADO:** Migraciones 100% aditivas y backwards-compatible. Safe to proceed.

## Iteration 6 — Migración DB ✅ COMPLETADO
- [x] Arrancar servicios si hace falta (no requerido - DB embedded funciona)
- [x] Aplicar migraciones `pnpm db:migrate` ✅ **5 migraciones aplicadas**
- [x] Revisar logs de migración en detalle ✅ **Sin errores**
- [x] Confirmar que companies siguen presentes en DB ✅ SAVA + Paperclip CLI visibles vía `/api/companies`

**LOG DE MIGRACIÓN:**
```
Migrating database via embedded-postgres@54329
Applying 5 pending migration(s)...
Migrations complete
```

## Iteration 7 — Health Checks API ✅ COMPLETADO
- [x] `curl http://127.0.0.1:3100/api/health` ✅ HTTP 200 `status: ok`
- [x] `curl http://127.0.0.1:3100/api/companies` ✅ SAVA + Paperclip CLI visibles
- [x] Verificar company SAVA (79fe7d61-2697-4604-8b18-9153c24e76fe) ✅ presente
- [x] Verificar agents SAVA listados ✅ 12 agentes listados

**EVIDENCIA:** Server en `127.0.0.1:3100`, DB embedded en `127.0.0.1:54329`; SAVA tiene 12 agentes, heartbeats runtime `enabled=false` en 12/12.

**NOTA DE ARRANQUE:** `pnpm dev:once` falló primero por binding nativo ausente de `sqlite3` bajo Node v24 (`node-v137`). Se compiló manualmente el binding en `node_modules/.pnpm/sqlite3@5.1.7/...`; `require('sqlite3')` quedó OK y el server arrancó.

## Iteration 8 — Skills y Runtime ✅ COMPLETADO
- [x] Verificar skills instaladas cargan correctamente ✅ `/api/companies/:companyId/skills` devuelve 42 skills; lectura de `architecture-patterns/SKILL.md` vía API OK
- [x] Verificar runtime services activos ✅ Savoury tiene 1 project workspace y 0 runtime services configurados; no hay services fallando
- [x] Revisar logs de ejecución para errores ✅ log actual `/tmp/paperclip-dev-once-20260520.log`: 0 `ERROR`, 0 `Error:`, 1 `WARN` no crítico (orphaned heartbeat run reaped)
- [x] Confirmar que no hay errores de carga de skills ✅ skills API OK; sin errores de carga en log actual

**EVIDENCIA:** `GET /api/plugins/tools` devuelve `[]` coherente con `plugin-loader: no ready plugins to load`; runtime services no están configurados para el workspace `savoury`, por tanto no hay proceso runtime que arrancar/validar.

## Reflection Checkpoint — Iteration 5 (2026-05-20)

1. **Accomplished so far:** además de build/API/skills, se validaron estado de heartbeats/live-runs, acceso a secrets metadata/provider health y acceso a documents vía API.
2. **Working well:** los endpoints críticos responden sin errores; health sigue `ok`; no hay errores nuevos en el log actual; las comprobaciones siguen siendo no destructivas.
3. **Not working / blockers:** `wake-on-demand` no se ha ejecutado porque es una acción mutante que puede encolar trabajo/coste, no hay agente “seguro” definido y ya existen 5 live-runs queued en SAVA.
4. **Approach adjustment:** no crear wakeups adicionales sin aprobación humana explícita; tratar el estado de 5 queued runs como señal de precaución para el rollback/cleanup gate.
5. **Next priorities:** decidir si purgar/gestionar queued runs, completar cleanup de artefactos temporales y cerrar rollback gate con evidencia fresca.

## Iteration 9 — Validación Operativa ⚠️ PARCIAL / NO DESTRUCTIVA
- [x] Probar wake-on-demand en un agente seguro — **omitido explícitamente por seguridad**; no se ejecutó porque encolaría trabajo/coste sin aprobación humana y SAVA ya tiene 5 live-runs existentes (4 queued, 1 running)
- [x] Verificar heartbeats funcionan si están activos ✅ 12/12 agentes tienen `runtimeConfig.heartbeat.enabled=false`; no hay timers activos que validar por diseño
- [x] Verificar acceso a documents/secrets ✅ secrets metadata/provider health OK; documents endpoint accesible para `SAVA-3187` (0 docs, HTTP OK)
- [x] Confirmar estabilidad general del sistema ✅ `/api/health` `status=ok`, puertos `3100/54329` escuchando, log actual sin `ERROR`

**EVIDENCIA:** `/api/companies/:companyId/live-runs` devuelve 5 queued runs (no arrancados); `/api/companies/:companyId/secrets` devuelve 0 secrets sin exponer valores; `local_encrypted` provider health `ok`; AWS provider `warn` esperado por config ausente/no usada.

## Reflection Checkpoint — Iteration 6 (2026-05-20)

1. **Accomplished so far:** cleanup operativo realizado; git worktree queda limpio; server reiniciado limpiamente tras borrar `.pi-lens`; health vuelve a `restartRequired=false`.
2. **Working well:** comandos oficiales `pnpm dev:stop` / `pnpm dev:once` evitaron matar procesos genéricamente; API volvió con DB embedded y migrations already applied.
3. **Not working / blockers:** sigue pendiente decisión humana sobre wake-on-demand y sobre los 5 queued live-runs existentes; no son fallo de sync pero sí impiden una prueba operativa destructiva segura.
4. **Approach adjustment:** tratar cleanup de caches observados por dev-watcher como cambio que requiere restart; después de limpiar, siempre revalidar `/api/health`.
5. **Next priorities:** rollback gate con evidencia fresca; decidir no-rollback vs rollback; cierre con estado final SAVA y nota sobre wake-on-demand omitido.

## Iteration 10 — Post-update Cleanup ✅ COMPLETADO
- [x] Limpiar archivos temporales y caches ✅ eliminados `server/.pi-lens`, `ui/.pi-lens`, `/tmp/paperclip-workspace-diff-local.patch`; git status limpio
- [x] Documentar versión final actualizada ✅ branch `sync/upstream-master-20260520`, HEAD `b8a04667ab25b127ef559509296e7c7db51909ca` (`chore: preserve local AGENTS.md updates and gitignore patterns`)
- [x] Registrar cambios relevantes en CHANGELOG ✅ no aplica editar `CHANGELOG.md`: no hubo cambio de producto/código; sync operativo documentado aquí
- [x] Dejar nota de estado en logs ✅ estado registrado en este plan; runtime log activo en `/tmp/paperclip-dev-once-20260520.log`

**EVIDENCIA POST-CLEANUP:** tras reinicio con `pnpm dev:stop` + `pnpm dev:once`, `/api/health` devuelve `status=ok`, `restartRequired=false`, `activeRunCount=5`; `git status --short` sin cambios.

## Iteration 11 — Rollback Gate ✅ COMPLETADO
- [x] Evaluar si hubo fallos críticos en fases anteriores ✅ no se cumplen criterios de rollback
- [x] Si hubo fallos, ejecutar rollback completo ✅ no aplica; rollback no ejecutado porque health/API/SAVA/skills/secrets están OK
- [x] Revalidar health check tras rollback ✅ revalidado sin rollback: `/api/health` `status=ok`, `restartRequired=false`

**EVIDENCIA ROLLBACK GATE:** SAVA presente en `/api/companies`, 12 agentes listados, 0 heartbeats enabled por diseño, log runtime actual con 0 `ERROR`, 0 `Error:`, 0 `WARN`, git status limpio.

## Reflection Checkpoint — Iteration 7 (2026-05-20)

1. **Accomplished so far:** actualización completada con backup, migraciones, build/typecheck, server operativo, cleanup, rollback gate y cierre final verificado.
2. **Working well:** instancia responde con `health=ok`, `restartRequired=false`; SAVA conserva company + 12 agentes; git queda limpio; no hay errores/warnings en runtime log actual.
3. **Not working / blockers:** no hay bloqueos de sync. La única validación no ejecutada fue wake-on-demand, omitida deliberadamente por seguridad/coste y por live-runs existentes.
4. **Approach adjustment:** cerrar como éxito con excepción documentada; no hacer mutaciones adicionales sobre runs/agentes sin instrucción humana explícita.
5. **Next priorities:** si el usuario quiere, revisar aparte los 5 live-runs SAVA existentes (4 queued, 1 running); fuera de este sync no tocar.

## Iteration 12 — Cierre ✅ COMPLETADO
- [x] Confirmar que la instancia quedó estable ✅ `/api/health` `status=ok`, `restartRequired=false`; puertos `3100/54329` escuchando
- [x] Confirmar que SAVA sigue operativa ✅ SAVA presente en `/api/companies`; 12 agentes listados; live-runs visibles (4 queued, 1 running)
- [x] Cerrar loop con reporte final de éxito o rollback ✅ éxito sin rollback; wake-on-demand omitido por seguridad y documentado

**RESUMEN FINAL:** upstream sync completado sin rollback. DB migrada, build/typecheck OK, API/UI server operativo en `127.0.0.1:3100`, DB embedded en `127.0.0.1:54329`, git status limpio. No se hicieron mutaciones operativas sobre SAVA salvo migración ya respaldada.

---

## Criterios de Rollback
Ejecutar rollback si:
- [ ] Health check falla repetidamente
- [ ] Companies o agents desaparecen
- [ ] Errores críticos en migración de DB
- [ ] Skills no cargan o dan errores
- [ ] Secrets inaccesibles
- [ ] Performance degradation severa