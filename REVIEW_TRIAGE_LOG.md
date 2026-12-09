# Review Triage Log

How each code-review finding was decided, so a settled point is never
argued twice. The `review-loop` skill appends one section per round.
Append-only.

## Shape of a section

```markdown
## Review — `<branch>` / <YYYY-MM-DD> / round N of the review loop on <plan> Phase N, diff `<base sha>...<head sha>`

### Implemented
| Date | Item | Change | Commit |
|------|------|--------|--------|

### Declined (won't implement)
| Date | Item | Reason |
|------|------|--------|

### Repeated / already-addressed findings
| Date | Item | Where it was settled |
|------|------|----------------------|
```

---

## Review — `feat/dias-esperando` / 2026-12-09 / round 1 of the review loop on Días esperando Phase 1, diff `26fe0ae...5a01ada`

Revisor del plan: sin hallazgos (AC-1 y AC-2 como están escritos; nada de las fases 2 y 3). Revisor de estándares: 9 puntos, todos marcados por él como de criterio; ninguna regla rota ni error en lo que se ve. Ningún Must-fix. Los arreglos de esta ronda son documentos y un comentario: ninguna línea que se ejecute cambió, así que el ciclo termina aquí.

### Implemented
| Date | Item | Change | Commit |
|------|------|--------|--------|
| 2026-12-09 | Estándares 1 y 6 (Should-fix, documento que el cambio dejó falso): `AGENTS.md` regla 8 decía que el texto de la espera lo arma «solo» `textoEspera()`, pero `src/components/datos/ver-tablas.tsx:134` y `src/lib/borrador.ts:16,19` siguen armando un texto en horas, a propósito (Non-Goals del plan). Faltaba la entrada en el registro de decisiones. | La regla 8 ahora nombra la tarjeta y el detalle, y dice que el borrador y `/datos` siguen en horas. Entrada D-001 en `docs/decisions/DECISIONS.md` y comentario `// DECISION D-001` en `src/lib/espera.ts` (solo comentario; `borrador.ts` y `ver-tablas.tsx` no se tocan, como pide la fase). | commit de la ronda 1 («Revisión: ronda 1 de «Días esperando» fase 1») |
| 2026-12-09 | Estándares 7 (Should-fix, documento): el adapter nombra `src/lib/base/traducir.ts` como costura de pruebas, pero `npm test` no la puede cargar: importa `server-only`, que falla fuera de Next (comprobado: `require('server-only')` lanza error en Node 24). | Nota en `AGENTS.md`, adapter «Tests»: esa costura no tiene prueba, no carga tal cual, y su primera prueba lo resuelve en el ejecutor, nunca quitando el import. | mismo commit |
| 2026-12-09 | Estándares 8, la parte del documento (Should-fix): `AGENTS.md:10` decía Node 20 sin más, y `npm test` pide 22.18. | `AGENTS.md:10` separa las dos cosas: Node 20 para abrir la app (README), 22.18 para `npm test`. | mismo commit |

### Declined (won't implement)
| Date | Item | Reason |
|------|------|--------|
| 2026-12-09 | Estándares 2 (Acceptable-as-is): `npm test` imprime el aviso `MODULE_TYPELESS_PACKAGE_JSON` (`package.json` no tiene `"type"`). | Es ruido, no un fallo: las 4 pruebas pasan y ninguna regla se rompe. El arreglo que propone Node (`"type": "module"`) cambia cómo Next y Vercel leen todo el proyecto, y eso solo se comprueba con `npm run build`, que no se corre sin base de prueba (AGENTS.md, «Commands»). Vuelve cuando exista la base de prueba: plan `docs/plans/drive-readiness.md`. |
| 2026-12-09 | Estándares 3 (Acceptable-as-is): `pruebas/preparar.mjs:10` prueba el final `.tsx`, que Node no sabe cargar. | Ninguna lógica pura importa un `.tsx` (AGENTS.md, regla 8), así que la entrada no cambia ningún resultado. Si alguien lo hace por error, con ella el error nombra el archivo `.tsx` real; sin ella diría «no se encuentra el módulo», que orienta menos. |
| 2026-12-09 | Estándares 4 (Acceptable-as-is): `pruebas/preparar.mjs:9` arma el alias `@/` desde `process.cwd()`. | `npm test` siempre corre desde la raíz (npm la fija) y el comando de un solo archivo está escrito para la raíz (`AGENTS.md:22`). Cambiarlo es tocar el ejecutor de pruebas por un caso que ningún documento pide, y obliga a otra ronda y a verificar de nuevo. Si aparece un segundo lugar desde donde correr pruebas, se cambia a `import.meta.url`. |
| 2026-12-09 | Estándares 5 (Acceptable-as-is): el ejecutor no puede importar `src/lib/base/traducir.ts`. | Cierto, pero ninguna prueba de este plan la necesita (sus «Test seams» no la nombran) y enseñarle eso al ejecutor es trabajo fuera de la fase 1. Queda escrito en `AGENTS.md` (punto 7, arriba) para quien escriba esa primera prueba. |
| 2026-12-09 | Estándares 8, la parte de `package.json` (Acceptable-as-is): no hay `engines`. | Vercel usa `engines.node` para elegir con qué Node compila y publica: agregarlo cambia el despliegue, no solo las pruebas, y no se puede comprobar sin compilar. El requisito queda escrito en `AGENTS.md:10` y `AGENTS.md:22`. El README no nombra `npm test`, así que sus pasos para estudiantes siguen ciertos con Node 20. |
| 2026-12-09 | Estándares 9 (Ignore): el árbol de `src/lib` en `README.md:101-114`, que el revisor no pudo revisar. | Revisado en el triage: es un árbol parcial desde antes (no lista `movimientos.ts`, `borrador.ts`, `nuevo-pedido.ts` ni `formato.ts`) y ninguna de sus líneas quedó falsa con `espera.ts`. El README es punto de partida de los estudiantes (zona sensible): no se toca sin motivo. |
| 2026-12-09 | Plan, observación (Ignore; el revisor no la contó como hallazgo): `textoEspera()` no redondea horas con fracción. | `pedidos.horas_esperando` es `integer` en la base (`supabase/migrations/001_primeras_tablas.sql:79`): no guarda fracciones, así que `textoEspera()` nunca recibe una desde la base. El plan no trae regla para fracciones y no se inventa una (AGENTS.md, regla 1). |

### Repeated / already-addressed findings
| Date | Item | Where it was settled |
|------|------|----------------------|
| 2026-12-09 | Estándares 6: la redacción de `AGENTS.md:33` es más amplia que el código. | Es el mismo punto que Estándares 1; resuelto en la primera fila de «Implemented» de esta ronda. |
