# Verify — Días esperando, Fase 2 — 2026-12-09

Rama `feat/dias-esperando` en `128dc3b`. App: `npm run dev` en http://localhost:3000 (Next.js 16.4.6), usuario fijo Sandra. Base de datos: la única que existe, la de `.env.local` (se asume producción). El informe de la fase 1 es [2026-12-09-dias-esperando-verify.md](2026-12-09-dias-esperando-verify.md); este no lo reemplaza.

## Cómo se revisó y por qué cuenta

No hay un lugar seguro donde escribir (AGENTS.md, «Real-app checks»). Leer páginas en local sí se puede, y el plan («Test seams») dice que lo que se ve se revisa leyendo las páginas en local, sin hacer clic en nada que escriba.

- Páginas leídas: `/reglas`, `/`, `/pedido/E-001`, `/pedido/E-004`, `/pedido/E-011`, `/pedido/nuevo` y `/datos`.
- En `/pedido/nuevo` («Agregar pedido») se usó la vista previa «Así quedaría», que se calcula en el navegador mientras se llena el formulario. Se pulsaron tres botones de «Prueba rápida» («Más de 20 M», «Normal», «Sin cupo»; en el código son `type="button"` y solo llenan el formulario) y se cambió el campo «Horas esperando» a 71, 72 y 80. Nunca se pulsó «+ Crear pedido» ni la tecla Enter. El formulario se abandonó sin guardar.
- No se tocó aprobar, rechazar, cartera vencida, marcar enviado ni arrastrar tarjetas.
- Comprobación de que nada se escribió: el registro del servidor trae 9 peticiones, todas `GET` con 200, y cero `POST`. Después de usar la vista previa, `/datos` sigue con 12 clientes (C-001 a C-012) y 12 pedidos (E-001 a E-012); no hay C-013 ni E-013.
- El servidor se apagó al terminar (http://localhost:3000 ya no responde). El bloque que `next dev` agrega a `AGENTS.md` se deshizo; no entra en este cambio.
- No se corrió `npm run build`, ninguna migración, y no se leyó `.env.local`.

Lo que la base real no deja ver: ningún pedido tiene 72 h o más (el máximo es 52 h, E-004), así que **no existe ninguna tarjeta resaltada en el tablero**. Eso no cambia hasta que Lorenzo aplique la migración 003 (fase 3). El propio plan lo dice en la línea Demo de la fase 2.

## Criterios

| Criterio | Resultado | Evidencia |
|---|---|---|
| **AC-3.** Un pedido sin decisión con 72 h o más se ve como el dibujo: borde rojo, etiqueta con símbolo y palabra «!!! +3 días» y la espera en rojo. Con 71 h no se resalta; con 72 h exactas sí. Hoy no existe. | **BLOCKED** (en lo que se ve en la tarjeta) | Visto en una página real: la etiqueta «!!! +3 días», rojo `rgb(179, 38, 30)` sobre `rgb(249, 226, 223)` (#B3261E sobre #F9E2DF, como el dibujo), en la vista previa de http://localhost:3000/pedido/nuevo con 80 h ([foto](dias-esperando-phase-2/vista-previa-andres-80h.png)); en esa misma vista previa, con 71 h dice «!! +48 h» y con 72 h exactas «!!! +3 días». **No visto:** el borde rojo de 2 px y la espera en rojo y más gruesa viven solo en la tarjeta del tablero y en el detalle, y no hay ningún pedido de 72 h en la base; la vista previa no dibuja ni el borde ni la espera. Apoyo, que no es un PASS: (a) el código de la tarjeta (`src/components/tablero/tablero.tsx`: `tresDias ? "border-2 border-vencido p-[11px]"`, y la espera con `font-semibold text-vencido`) contra el dibujo (`.tarjeta.tres-dias { border: 2px solid #B3261E; padding: 11px }`, `.espera.roja { color: #B3261E; font-weight: 600 }`): coinciden; (b) esas clases, medidas en la hoja de estilos real de http://localhost:3000/ con un elemento suelto que se quitó enseguida: borde `2px solid rgb(179, 38, 30)`, relleno `11px`, espera `rgb(179, 38, 30)` con peso `600`; (c) `npm test`: «con 71 horas no lleva la marca de 3 días; con 72 exactas y con 80, sí» y «con 71 h ninguna tarjeta se resalta; con 72 h exactas, sí». |
| **AC-4.** El resaltado aplica en los tres grupos: le toca a Andrés, le toca a Sandra o Marcela, y falta un dato (ahí la tarjeta conserva «? Falta dato»). Un pedido aprobado o rechazado nunca se resalta, lleve las horas que lleve. | PASS | Vista previa de http://localhost:3000/pedido/nuevo con 80 h, los tres grupos: «Más de 20 M» → «Paso 2 · Aprobar», le toca a Andrés Molina, «!!! +3 días» ([foto](dias-esperando-phase-2/vista-previa-andres-80h.png)); «Normal» → le toca a Sandra o Marcela, «!!! +3 días» ([foto](dias-esperando-phase-2/vista-previa-sandra-80h.png)); «Sin cupo» → «Paso 1 · Falta un dato», «? Falta dato» y además «!!! +3 días» ([foto](dias-esperando-phase-2/vista-previa-falta-dato-80h.png)). Aprobados: en http://localhost:3000/ las tres tarjetas aprobadas (E-010, E-002, E-011) tienen borde de 1 px y ninguna etiqueta de 3 días; ninguna llega a 72 h, así que el «lleve las horas que lleve» lo prueban `npm test` («un pedido aprobado o rechazado nunca lleva la marca…», con 80 y 200 h, en `reglas.test.ts` y `tablero.test.ts`) y el código (`tarjetaDe()` pone `tresDias: false` en aprobado y rechazado; `pasoTresDias()` exige `decision === null`). Cómo se ve el resaltado en la tarjeta es AC-3. |
| **AC-5.** El resaltado no cambia lo que hay que hacer: un pedido de más de COP 20 millones con 80 h sigue diciendo «Llamar a Andrés y avisar al vendedor»; uno de hasta COP 20 millones con 80 h que le toca a Sandra conserva «Aprobar o rechazar», sus botones y «Ver borrador del mensaje». | PASS | Vista previa con 80 h: COP 35,0 M → «Llamar a Andrés y avisar al vendedor»; COP 5,0 M de Sandra o Marcela → «Aprobar o rechazar» (las dos fotos de AC-4). `npm test`: «E-013, resaltada, sigue pidiendo llamar a Andrés…», «un pedido de hasta COP 20 millones con 80 h que le toca a Sandra se resalta y conserva «Aprobar o rechazar»» y «escribirle a quien aprueba y llamar a Andrés salen de las horas y el valor…» (`hayQueEscribir` verdadero con 80 h). Botones y borrador: en `src/components/tablero/detalle-pedido.tsx` los botones salen de `responsable !== "andres"` y «Ver borrador del mensaje» de `hayQueEscribir(pedido)`; ninguno lee el nombre del estado ni la marca (búsqueda de `paso-` y `.estado` en `src/`: solo las etiquetas). En la app, sin regresión: http://localhost:3000/pedido/E-001 (de Sandra) trae «Aprobar o rechazar», «✓ Aprobar» y «Rechazar»; http://localhost:3000/pedido/E-004 trae «Llamar a Andrés Molina…», «Escribirle a Andrés Molina» y «◆ Ver borrador del mensaje». Límite: el detalle de un pedido de Sandra con 80 h, con botones y borrador en la misma pantalla, no se vio; no existe en la base ni va a existir con la 003 (E-013 es de Andrés). El plan («Test seams») pone este criterio en las pruebas por eso mismo. |
| **AC-6.** La página `/reglas` muestra la regla de 3 días junto a las de 24 y 48 horas, y dice que la decidió Lorenzo Franco Serna el 2026-12-09 y que no sale de la política de crédito original. | PASS | http://localhost:3000/reglas, sección «Tiempos»: cuatro hitos, 0 h, 24 h «! Pasó 24 horas», 48 h «!! Pasó 48 horas» y 72 h «!!! Pasó 3 días», con «Regla decidida por Lorenzo Franco Serna el 2026-12-09. No sale de la política de crédito original.» Foto: [after-AC-6.jpg](dias-esperando-phase-2/after-AC-6.jpg). |
| **AC-7.** `BRIEF.md` sección 4 trae la regla de 3 días con su origen; la sección 6 trae 13 registros, con E-013 (Minera Ejemplo M, Cali, 32,0, cupo 100, otros abiertos 0, 45 d, NIT sí, cartera no, 80 h) y el resultado esperado: le tocan a Andrés, en orden, E-013, E-004, E-006, E-003, E-005, E-007. | PASS | `BRIEF.md` leído en `128dc3b`. Sección 4: «Regla nueva del caso (NO sale de «Política de aprobación de crédito»… la decidió Lorenzo Franco Serna, dueño del caso, el 2026-12-09)», con 72 horas exactas, los tres grupos y «solo marca». Sección 6: 13 filas; la última es `E-013  Minera Ejemplo M  Cali  32,0  100  0  45 d  sí  no  80`. Resultado esperado: «Le tocan a Andrés Molina, en este orden: E-013 … E-004 … E-006 … E-003, E-005 … E-007» y «Se resalta por la marca de 3 días: solo E-013». |
| **AC-8.** Con los 13 registros del brief, la lógica da ese orden para Andrés, deja igual el de Sandra o Marcela (E-011, E-002, E-010, E-001, E-012) y solo E-013 sale resaltada. | PASS | `npm test`, 23 de 23. Las tres pruebas que lo dicen con sus palabras: «con los 13 registros, a Andrés le tocan E-013, E-004, E-006, E-003, E-005 y E-007, en ese orden», «…a Sandra o Marcela les siguen tocando E-011, E-002, E-010, E-001 y E-012» y «…solo E-013 sale resaltada» (comparan la lista completa con `deepEqual`, así que el orden cuenta). Los datos de esas pruebas (`src/lib/registros-del-brief.ts`) se compararon fila por fila con la tabla de `BRIEF.md` sección 6: las 13 filas y las 9 columnas coinciden («—» del brief es `null` en cupo y plazo y `NO` en NIT). Es un criterio de lógica: no necesita la app. |

## Antes y después

- AC-3: sin foto del «antes» (build no pudo tomarla). Sin foto del «después» de la tarjeta: no hay tarjeta resaltada que fotografiar. Lo más cercano que existe en pantalla es la etiqueta en la vista previa: ![Vista previa, Andrés, 80 h](dias-esperando-phase-2/vista-previa-andres-80h.png) Comparada con el dibujo ([tarjetas-propuesta.html](../../plans/assets/dias-esperando/tarjetas-propuesta.html)): la etiqueta es igual (texto, rojo y fondo); el borde de 2 px y la espera en rojo no aparecen en la vista previa.
- AC-4: ![Sandra o Marcela, 80 h](dias-esperando-phase-2/vista-previa-sandra-80h.png) ![Falta un dato, 80 h](dias-esperando-phase-2/vista-previa-falta-dato-80h.png) Antes no existía la etiqueta; ahora sale en los tres grupos, y en «falta un dato» se suma a «? Falta dato».
- AC-6: ![Reglas, Tiempos](dias-esperando-phase-2/after-AC-6.jpg) Antes «Tiempos» traía tres hitos (0, 24 y 48 h); ahora trae el de 72 h con su origen.

## Testing Checklist

- AC-3 Resaltado desde 72 h exactas, como el dibujo: **BLOCKED** en lo que se ve en la tarjeta (arriba). El corte de 71 y 72 h sí está probado y visto en la vista previa.
- AC-4 Aplica en los tres grupos; nunca en aprobados o rechazados: PASS.
- AC-5 La acción y los botones no cambian: PASS.
- AC-6 `/reglas` muestra la regla y su origen: PASS.
- AC-7 `BRIEF.md` con la regla y los 13 registros: PASS.
- AC-8 Orden esperado con los 13 registros: PASS.
- AC-9 y AC-10: son de la fase 3.

Lo que la fase no debía cambiar, visto en http://localhost:3000/:

- Nada se resalta: las 12 tarjetas tienen borde de 1 px y relleno de 12 px, y el texto «+3 días» no aparece en la página.
- Las marcas de 24 y 48 h y la acción siguen igual: E-004 «!! +48 h», «2 días · 52 h», «Llamar a Andrés y avisar al vendedor»; E-006 «! +24 h», «Escribirle a Andrés Molina»; E-003, E-005 y E-007 «○ En plazo», «Esperar la decisión de Andrés»; E-009 y E-008 «? Falta dato».
- El orden de Andrés en la base real es E-004, E-006, E-003, E-005, E-007 (el del brief, sin E-013, que todavía no existe).
- En `/reglas`, el pendiente «la fecha comprometida (pedido + 72 horas) no se puede calcular» sigue en su lugar, y la regla de la fecha comprometida también.

Para tener en cuenta (no es de esta fase): la base real ya no está como el brief. E-010, E-002 y E-011 están aprobados, así que hoy a Sandra le quedan solo E-001 y E-012. Por eso el orden de Sandra o Marcela del brief solo se puede probar con las pruebas automáticas.

Comandos:

- `npm test`: 23 pruebas, 23 pasan, 0 fallan (4 de `espera.test.ts`, 8 de `reglas.test.ts`, 11 de `tablero.test.ts`).
- `npm run lint`: limpio.
- `npx tsc --noEmit`: limpio (salida 0).
- `npm run build`: no se corrió (lee la base real).

## Consola y registro del servidor

- Registro del servidor: 9 peticiones `GET`, todas 200; ningún `POST` y ningún error.
- Consola del navegador: el único error es `WebSocket connection to 'ws://localhost:3000/_next/hmr' failed`, repetido. Es la recarga en caliente de `next dev` dentro del panel del navegador; no viene del cambio y no existe en producción. Las páginas respondieron a los clics (la vista previa se actualizó), así que la app cargó completa.
- Aviso, no error: `npm test` imprime `MODULE_TYPELESS_PACKAGE_JSON`, igual que en la fase 1.

## Veredicto

**BLOCKED**, por un solo criterio: **AC-3**, en lo que una persona ve en la tarjeta (borde rojo de 2 px y espera en rojo). AC-4, AC-5, AC-6, AC-7 y AC-8 pasan. Nada falló.

Por qué BLOCKED y no PASS: el criterio está escrito como algo que se ve, y la regla de `verify` es que una prueba automática apoya pero no aprueba un criterio así. El código y las medidas de estilo coinciden con el dibujo, pero nadie ha visto todavía una tarjeta resaltada.

Qué lo desbloquea, paso a paso: (1) se construye la fase 3 (migración 003); (2) Lorenzo la aplica en Supabase con la guía; (3) se abre el tablero y E-013 debe salir de primera en el grupo de Andrés, con borde rojo, «!!! +3 días» y «3 días · 80 h». Es el punto 2 de «Owner checks → After it is live» del plan. La otra salida es una base de prueba (plan `drive-readiness`).

Por qué la pieza no se estaciona: cerrar con un criterio BLOCKED pide el sí escrito del dueño (AGENTS.md), y ese sí ya está en el plan, con fecha y para este hueco exacto. Decisión 8 (2026-12-09), Lorenzo: «Publica y luego aplico», con la consecuencia escrita «entre una cosa y la otra nada se rompe (solo no hay tarjeta resaltada todavía)»; Decisión 10, confirmó el resumen con la publicación y lo que él prueba; «Decides alone» del plan: «Publicar con el resaltado de E-013 todavía sin ver en el sitio real: Lorenzo lo aceptó en la Decisión 8… La prueba del resaltado antes de publicar son las pruebas automáticas»; «Before it goes live»: ninguno. No se le vuelve a preguntar lo que ya respondió. AC-3 queda sin marcar en la lista del plan hasta que alguien vea la tarjeta.

Sigue el ciclo de revisión (`review-loop`).
