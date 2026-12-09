# Verify — Días esperando, Fase 1 — 2026-12-09

Rama `feat/dias-esperando` en `8e73c2f`. App: `npm run dev` en http://localhost:3000 (Next.js 16.4.6, Node 24.14.0), usuario fijo Sandra. Base de datos: la única que existe, la de `.env.local` (se asume producción).

## Cómo se revisó y por qué cuenta

No hay un lugar seguro donde escribir (AGENTS.md, «Real-app checks»). Esa misma línea dice que leer páginas en local se puede, y el plan («Test seams») dice que lo que se ve (AC-1, AC-2) se revisa leyendo las páginas en local, sin hacer clic en nada que escriba. Eso fue lo que se hizo, y nada más:

- Solo se abrieron páginas: `/`, `/pedido/E-004`, `/pedido/E-001` y `/datos`. El único clic fue el enlace de la tarjeta E-004, que abre su detalle (una lectura).
- No se tocó ningún botón que escriba (aprobar, rechazar, agregar pedido, cartera vencida, marcar enviado, arrastrar tarjetas).
- El registro del servidor solo trae peticiones `GET`; cero `POST`.
- El servidor se apagó al terminar.

Los dos criterios de esta fase son de solo lectura, así que la evidencia muestra sus palabras completas. Los criterios que necesiten escribir siguen BLOQUEADOS hasta que exista una base de prueba; en esta fase no hay ninguno.

## Criterios

| Criterio | Resultado | Evidencia |
|---|---|---|
| **AC-1.** En el tablero, toda tarjeta en curso con 24 h o más muestra la espera como «N días · H h» con días completos (E-004: «2 días · 52 h»; un día se escribe «1 día»); con menos de 24 h muestra solo «H h» (E-001: «6 h»). Hoy muestra solo horas. | PASS | http://localhost:3000/ leído en el navegador. Las 9 tarjetas en curso, comparadas con la columna `horasEsperando` de http://localhost:3000/datos (tabla de abajo): todas coinciden. E-004 dice «2 días · 52 h»; E-001 dice «6 h»; «1 día» en singular en E-009 («1 día · 40 h») y E-006 («1 día · 26 h»). Las 3 tarjetas aprobadas no muestran espera, igual que antes. Foto: [after-AC-1.png](dias-esperando-phase-1/after-AC-1.png). Apoyo: `npm test`, 4 de 4 (0, 6, 23, 24, 47, 52, 72 y 80 h). |
| **AC-2.** El detalle del pedido muestra la espera con el mismo texto que la tarjeta. Hoy dice «52 h». | PASS | http://localhost:3000/pedido/E-004 (página completa): «Esperando: 2 días · 52 h», igual que su tarjeta. El mismo detalle abierto desde el tablero con el enlace de la tarjeta (ventana sobre el tablero): «Esperando: 2 días · 52 h». http://localhost:3000/pedido/E-001: «Esperando: 6 h», igual que su tarjeta. Foto: [after-AC-2.png](dias-esperando-phase-1/after-AC-2.png). |

Las 9 tarjetas en curso, tal como se leyeron en el tablero:

| Pedido | Horas guardadas (`/datos`) | Texto en la tarjeta | ¿Correcto? |
|---|---|---|---|
| E-009 | 40 h | 1 día · 40 h | sí |
| E-008 | 15 h | 15 h | sí |
| E-004 | 52 h | 2 días · 52 h | sí |
| E-006 | 26 h | 1 día · 26 h | sí |
| E-003 | 20 h | 20 h | sí |
| E-005 | 10 h | 10 h | sí |
| E-007 | 3 h | 3 h | sí |
| E-001 | 6 h | 6 h | sí |
| E-012 | 2 h | 2 h | sí |

Lo que los datos reales no dejan ver en pantalla: una tarjeta en curso con 24 h exactas, y una de 72 h o más («3 días · …»). Ningún pedido de la base las tiene hoy. Esos bordes quedan cubiertos solo por las pruebas automáticas (24 → «1 día · 24 h», 72 → «3 días · 72 h», 80 → «3 días · 80 h»). El criterio no nombra esos casos; se anota para que no se lea como visto en pantalla.

## Antes y después

- AC-1: no hay foto del «antes» (build no pudo tomarla; lo dice su entrada del Phase Log). Después: ![Tablero](dias-esperando-phase-1/after-AC-1.png) Las tarjetas con un día o más ahora dicen los días y las horas («2 días · 52 h»); antes decían solo «52 h».
- AC-2: sin foto del «antes», por lo mismo. Después: ![Detalle de E-004](dias-esperando-phase-1/after-AC-2.png) El detalle dice «Esperando: 2 días · 52 h»; antes decía «Esperando: 52 h».

El plan no trae dibujo para esta fase: el de `## The picture` muestra el resaltado de la fase 2. Sus textos de espera («6 h», «2 días · 52 h») coinciden con lo visto.

## Testing Checklist

- AC-1 La tarjeta muestra «N días · H h», o solo horas con menos de un día: PASS (arriba).
- AC-2 El detalle muestra el mismo texto: PASS (arriba).
- AC-3 a AC-10: no son de esta fase.

Lo que la fase no debía cambiar:

- La tabla de `/datos` sigue en horas: visto en http://localhost:3000/datos («52 h», «6 h»…).
- El borrador del mensaje sigue en horas: `src/lib/borrador.ts` no cambió (`git diff main...HEAD -- src` solo toca `tablero.tsx`, `detalle-pedido.tsx`, `espera.ts` y `espera.test.ts`). No se abrió en pantalla.
- Las etiquetas de 24 y 48 horas y la acción siguen igual: E-004 «!! +48 h» y «Llamar a Andrés y avisar al vendedor»; E-006 «! +24 h» y «Escribirle a Andrés Molina».

Comandos:

- `npm test`: 4 pruebas, 4 pasan, 0 fallan.
- `npm run lint`: limpio.
- `npx tsc --noEmit`: limpio (salida 0).
- `npm run build`: no se corrió (lee la base real).

## Consola y registro del servidor

- Consola del navegador: sin errores en `/`, `/pedido/E-004`, `/pedido/E-001` y `/datos`.
- Registro del servidor: todas las peticiones `GET` con 200; ningún error y ningún `POST`.
- Aviso, no error: `npm test` imprime `MODULE_TYPELESS_PACKAGE_JSON` (Node vuelve a leer el archivo de pruebas como módulo). No cambia el resultado.
- Para tener en cuenta: `next dev` agrega solo un bloque al final de `AGENTS.md` (entre `BEGIN:nextjs-agent-rules` y `END:nextjs-agent-rules`). No es parte de esta fase; se deshizo antes de guardar y el árbol quedó limpio. Va a volver a aparecer cada vez que alguien abra la app en local.

## Veredicto

**PASS.** AC-1 y AC-2 pasan, con evidencia leída en la app. Sigue el ciclo de revisión.
