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

## Review — `feat/dias-esperando` / 2026-12-09 / round 1 of the review loop on Días esperando Phase 2, diff `c5147b4...470e582`

Revisor del plan: ningún Must-fix; 6 puntos, todos bajos. Revisor de estándares: ninguna regla rota y ningún error (comparó el antes y el después de cada bloque, valor, horas y decisión); 11 puntos, de criterio o menores. Ningún Must-fix en total. Los arreglos de esta ronda son documentos, comentarios y pruebas: ninguna línea que se ejecute cambió bajo `src/` (en `src/lib/reglas.ts` solo cambiaron dos comentarios), así que el ciclo termina aquí y el informe de `verify` sigue valiendo. Las pruebas nuevas pasaron desde el primer intento: fijan lo que el código ya hacía, no corrigen un error. Nada estacionado: ningún hallazgo pide una decisión de Lorenzo que el plan no traiga ya.

### Implemented
| Date | Item | Change | Commit |
|------|------|--------|--------|
| 2026-12-09 | Plan S1.2 (Should-fix, barato): la costura pide 71, 72 y 80 h, con y sin decisión, en los tres bloques; en «falta un dato» `src/lib/reglas.test.ts` solo probaba 80 h y 71 h, y con decisión solo 80 y 200 h. | Dos pruebas nuevas en `src/lib/reglas.test.ts`: «falta un dato» con 71 y 72 h exactas (sin cupo y sin NIT) y con decisión; y 72 h exactas con decisión en los bloques de Andrés y de Sandra. Solo pruebas. | commit de la ronda 1 («Revisión: ronda 1 de «Días esperando» fase 2») |
| 2026-12-09 | Estándares T3.1 y Plan S2.1, la parte del conteo (Should-fix, documento que el cambio dejó falso): `BRIEF.md` sección 9 decía «con los 12 registros» y la sección 6 ya trae 13. | `BRIEF.md` sección 9: «12» pasa a «13». Solo el número, que es consecuencia de la Decisión 7; el resto de esa línea (archivo dentro del proyecto, sin base de datos) ya no describía el proyecto desde antes de esta rama y no se toca aquí. La frase del Phase Log «el plan solo abre las secciones 4 y 6» queda corregida en la entrada de esta ronda: se tocaron las secciones 4, 5, 6 y el número de la 9. | mismo commit |
| 2026-12-09 | Estándares T1.3 (Should-fix, solo documento): `hayQueEscribir()` (`src/lib/reglas.ts:57`) solo mira las horas; con un pedido al que le falta un dato o ya decidido devuelve `true`, y `AGENTS.md` regla 4 la nombra como la fuente de «qué hay que hacer». Hoy nada sale mal: `tarjetaDe()` (`src/lib/tablero.ts:101-109`) y `QueHacer` (`src/components/tablero/detalle-pedido.tsx:184-216`) salen antes de llamarla. El riesgo es quien la llame después. | Comentario en `hayQueEscribir()` y `hayQueLlamar()` y una frase en `AGENTS.md` regla 4: valen solo para un pedido sin decisión y al que no le falta un dato; las 24 horas de «falta un dato» siguen sin regla escrita (`PENDIENTES`). Prueba nueva en `src/lib/tablero.test.ts` que fija que «falta un dato» y lo ya decidido conservan su acción con 30 y 80 h. No se cambió la función: decidir ahí qué devuelve para «falta un dato» es tocar las reglas más allá de lo que aprueba la Decisión 3. | mismo commit |
| 2026-12-09 | Estándares T2.2 (Should-fix, solo prueba): `TRES_DIAS.decididaPor` y `.fecha` (`src/lib/reglas.ts:22-23`) no se leen en ninguna parte, y `origen` repite el nombre y la fecha a mano. | Prueba nueva en `src/lib/reglas.test.ts`: `origen` contiene `decididaPor`, `fecha` y «No sale de la política de crédito original», y `horas` es 72. Así las dos copias no se pueden separar sin que una prueba falle. No se armó `origen` a partir de los campos: es una línea que se ejecuta en la zona de reglas y obligaría a verificar de nuevo por un cambio sin efecto. | mismo commit |
| 2026-12-09 | Estándares T2.4 (Should-fix, solo comentario): `src/lib/tablero.test.ts` afirma el orden `["E-009", "E-008"]` en «Falta un dato» y el encabezado del archivo dice que los resultados son los del brief; `BRIEF.md` sección 6 nombra los dos sin orden. | Comentario en la prueba: ese orden es el que da el código hoy (primero el que más espera) y se deja escrito a propósito, para que un cambio en el orden de la bandeja no pase sin verse (alto del plan). La afirmación no se afloja. | mismo commit |
| 2026-12-09 | Estándares T3.2 (Should-fix, documento): `context/architecture.md:53` decía que el resaltado «solo se ve en las pruebas». La etiqueta también se ve en la vista previa de «Agregar pedido» (`src/components/tablero/nuevo-pedido.tsx:343-346`), y un pedido creado con 72 h o más saldría resaltado (`src/lib/nuevo-pedido.ts:96-99` solo rechaza horas negativas). | La línea ahora dice las tres cosas: el borde y la espera en rojo solo los cubren las pruebas; la etiqueta se ve en la vista previa (sin borde); un pedido creado con 72 h o más sale resaltado. | mismo commit |

### Declined (won't implement)
| Date | Item | Reason |
|------|------|--------|
| 2026-12-09 | Plan S2.1, la parte de la sección 5 (Acceptable-as-is): `BRIEF.md:133-135` (sección 5, estados) se editó y la fase solo nombra las secciones 4 y 6. | La Decisión 3 aprueba tocar `BRIEF.md` para esta regla, y esas tres líneas solo repiten las Decisiones 2, 5 y 6 en la lista de estados (que el brief marca SUPUESTO); no traen regla nueva. Quitarlas dejaría la lista de estados del brief sin el estado que el código ya tiene. |
| 2026-12-09 | Plan S2.2 (Acceptable-as-is): la vista previa «Así quedaría» lleva la etiqueta «!!! +3 días» (`src/components/tablero/nuevo-pedido.tsx:343-346`) pero conserva el borde normal (`:340`). El plan no pide ninguna de las dos cosas. | La vista previa no es la tarjeta del tablero: tampoco muestra la espera ni el agarre. La etiqueta, con símbolo y palabra, dice el estado completo (regla 9), y sin ella la vista previa diría «? Falta dato» o nada donde la tarjeta real dirá «+3 días». Darle el borde es una línea que se ejecuta en una pantalla que el plan no abre, y no se puede ver en un lugar seguro. Queda escrito en `context/architecture.md`. Si Lorenzo quiere la vista previa idéntica a la tarjeta, es un cabo suelto pequeño, no una regla. |
| 2026-12-09 | Plan S2.3 (Acceptable-as-is): el detalle muestra la espera en rojo y la etiqueta (`src/components/tablero/detalle-pedido.tsx:57,66,366`); el plan no pide rojo en el detalle. | Coherente con la Decisión 6 y con AC-2 (el detalle dice lo mismo que la tarjeta); anotado en el Phase Log de la fase 2, punto (d). El rojo va con palabras («3 días · 80 h») y con la etiqueta al lado. |
| 2026-12-09 | Plan S2.4 (Ignore): en `/reglas`, la nota de que la marca no es la «fecha comprometida» (`src/app/reglas/page.tsx:104-107`) y la rejilla de 2 y 4 columnas (`:81`). | Cubierto por «Decides alone» del plan (el texto exacto de la regla en `/reglas`; ajustes de tamaño y espacio). La nota repite la última línea de la regla en `BRIEF.md` sección 4. |
| 2026-12-09 | Estándares T1.1 (Acceptable-as-is): mientras una tarjeta de 3 días se guarda, «Guardando…» reemplaza a la etiqueta (`src/components/tablero/tablero.tsx:397-404`) y quedan el borde rojo (`:383`) y la espera en rojo (`:417`). | No queda solo el color: la espera sigue diciendo con palabras «3 días · N h» en la misma tarjeta. Dura lo que dura un guardado, y solo en «marcar como enviado»: al aprobar o rechazar la tarjeta cambia de columna de una vez y pierde la marca (`src/lib/tablero.ts:101-106`). Es el mismo trato que ya tenían las etiquetas de 24 y 48 h. Arreglarlo cambia líneas que se ejecutan y solo se podría comprobar escribiendo en la base real, que no se puede (AGENTS.md, «Real-app checks»). Vuelve cuando exista la base de prueba: `docs/plans/drive-readiness.md`. |
| 2026-12-09 | Estándares T1.2 (Acceptable-as-is): la tarjeta y el detalle muestran «!!! +3 días» sin su origen ni un enlace «Ver regla»; el ancla `id="tres-dias"` de `/reglas` (`src/app/reglas/page.tsx:96`) no tiene ningún enlace que apunte a ella. | El plan ya dice dónde va el origen: en `BRIEF.md` y en `/reglas` (Decisión 3, AC-6), y `AGENTS.md` regla 1 pide eso mismo. Las etiquetas de 24 y 48 h tampoco llevan origen ni enlace en la tarjeta; «Ver regla» existe solo para los motivos de a quién le toca (`detalle-pedido.tsx:113`). Un enlace nuevo en el detalle es algo que Sandra ve y que el plan no pide; dejarlo como está no necesita decisión. El ancla no estorba y sirve para enlazar la regla desde un documento. Si se quiere el enlace, entra con el plan de la vista de Andrés Molina (tablero de planes, «Next»). |
| 2026-12-09 | Estándares T2.1 (Ignore): la tarjeta de 3 días ya no cambia de borde al pasar el mouse (`src/components/tablero/tablero.tsx:383`). | Decidido a propósito en el Phase Log de la fase 2, punto (e): para no perder el borde rojo. «Decides alone»: ajustes para que la tarjeta se vea como el dibujo. |
| 2026-12-09 | Estándares T2.3 (Ignore): el revisor confirma que `src/lib/registros-del-brief.ts` coincide con el brief, 13 filas. | No es un hallazgo. |
| 2026-12-09 | Estándares T3.3 (Acceptable-as-is): `BRIEF.md` sección 3, paso 8, y `PASOS` n. 8 (`src/lib/reglas.ts`) nombran solo las marcas de 24 y 48 h con la política como fuente; la marca de 3 días no está en esa tabla ni en «El recorrido» de `/reglas`. | Incompleto, no falso: el paso 8 sigue siendo cierto y su fuente es la política; meter ahí la marca de 3 días mezclaría una regla del dueño en una fila que dice «Política de aprobación de crédito», justo lo que la Decisión 3 quiso evitar. AC-6 pide la regla «junto a las de 24 y 48 horas» y está en «Tiempos», con su origen. Una fila nueva en la tabla «¿Quién decide?» cambia lo que muestra `/reglas` y es una línea que se ejecuta; el plan no la pide. Anotado en el Phase Log de las fases 2 (build) y de esta ronda. |

### Repeated / already-addressed findings
| Date | Item | Where it was settled |
|------|------|----------------------|
| 2026-12-09 | Plan S1.1: la mitad visual de AC-3 (borde y espera en rojo en una tarjeta real) no se ha visto. | Plan, Decisión 8 y «Decides alone» («Publicar con el resaltado de E-013 todavía sin ver en el sitio real»); informe de `verify` de la fase 2; paso 2 de «After it is live». AC-3 sigue sin marcar en la lista. |
| 2026-12-09 | Estándares T3.1 y Plan S2.1 (conteo de la sección 9): el mismo punto visto por los dos revisores. | Segunda fila de «Implemented» de esta ronda. |
| 2026-12-09 | Estándares T3.4 (aviso para la fase 3, no un defecto de la fase 2): el primer pedido que alguien cree en el prototipo también recibe el id E-013. | Plan, «Stops» («Si C-013 o E-013 ya existen en la base real…») y el «Blocked by» de la fase 3, que lee `/datos` antes de escribir la migración. `verify` de la fase 2 vio C-013 y E-013 libres. |
