# Días esperando Plan

> **Plan status:** 🚧 In progress — Phase 1 of 3 shipped 2026-12-09 (PR #5); Phase 2 built, verified and reviewed 2026-12-09 (AC-3 not yet seen on a card, accepted in Decision 8); next: ship Phase 2. All plans: [index](README.md).

## Overview

Pedido por Lorenzo el 2026-12-09: «En el tablero de crédito quiero ver, en cada solicitud, cuántos días lleva esperando. Las que llevan más de 3 días deben verse resaltadas, para que Andrés sepa cuál atender primero.»

En el tablero que usa Sandra, cada solicitud que sigue esperando muestra su espera en días y horas, y la que cumple 72 horas sin decisión se resalta. Los 3 días son una regla nueva, decidida por Lorenzo, que entra al brief. Se agrega una solicitud de ejemplo fija (E-013) para que el resaltado se vea siempre.

## Current State

Hallado en el código el 2026-12-09:

- **La espera ya se muestra, en horas.** Cada tarjeta en curso del tablero dice «N h» (`src/components/tablero/tablero.tsx`, junto al valor y la sede); el detalle del pedido dice «Esperando: N h» (`src/components/tablero/detalle-pedido.tsx`). No se muestra en días en ninguna parte.
- **Ya hay dos marcas por demora, las de la política.** `clasificar()` en `src/lib/reglas.ts` da el estado `paso-24` a todo pedido con 24 h o más y `paso-48` solo a los de más de COP 20 millones (BRIEF sección 4). Las etiquetas («! +24 h», «!! +48 h») están en `ESTADO`, `src/components/tablero/marcas.tsx`. No existe ninguna marca a las 72 h: el brief no la trae.
- **La acción sale del estado.** `tarjetaDe()` en `src/lib/tablero.ts` elige «Llamar a Andrés y avisar al vendedor» cuando el estado es `paso-48`, y «Escribirle a Andrés Molina» cuando es `paso-24`. Un estado nuevo no puede romper esto.
- **El orden ya pone primero lo que más espera.** Primero los pedidos de Andrés Molina; dentro de cada grupo, los que más llevan esperando (`ordenBandeja()`, `src/lib/tablero.ts`).
- **Solo Sandra usa el prototipo.** Andrés Molina aparece como nombre; su vista está por fuera (BRIEF secciones 5 y 8). El usuario es siempre Sandra (`USUARIO_ACTUAL`, `src/lib/tablas/usuarios.ts`).
- **La espera es un número fijo guardado**, no una fecha (`pedidos.horas_esperando`; `DATOS.md`, «Lo que falta»). No crece con el tiempo. En los datos de ejemplo el máximo es 52 h (E-004): hoy ningún pedido pasa de 3 días.
- **Los datos de ejemplo se cargan en la migración 001** (`supabase/migrations/001_primeras_tablas.sql`): 12 clientes (C-001 a C-012) y 12 pedidos (E-001 a E-012). Los contadores quedan en 12, así que el siguiente id que da la base es C-013 y E-013. Si alguien ya creó un pedido desde el sitio público, esos id pueden estar ocupados en la base real.
- **Colores ya ocupados** (BRIEF, «Design system»): amarillo suave solo para la fila que le toca a quien mira; rojo #B3261E sobre #F9E2DF para «vencido»; naranja para «aviso». Un estado nunca va solo en color.
- **No hay pruebas automáticas** ni framework de pruebas (`package.json`). No hay lugar seguro donde escribir en la app; leer páginas en local sí se puede (AGENTS.md, «Real-app checks»).

Brecha: ver la espera en días, resaltar lo que cumple 3 días, escribir la regla en el brief y tener un ejemplo que la muestre.

## Goals / Non-Goals

**Goals**
- La espera se lee en días y horas en la tarjeta y en el detalle del pedido.
- Toda solicitud sin decisión con 72 h o más se resalta como en el dibujo.
- La regla de 3 días queda escrita en `BRIEF.md` y visible en `/reglas`, con su origen.
- Existe E-013 como ejemplo fijo, en el brief y en un archivo de base listo para que Lorenzo lo aplique.

**Non-Goals**
- La vista de Andrés Molina: va en un plan aparte (Decisión 1). El brief la deja por fuera.
- Que la espera crezca sola con el tiempo (guardar la fecha del pedido): es un cabo suelto ya anotado en el tablero de planes; cambia el esquema de la base.
- El borrador del mensaje a quien aprueba (`src/lib/borrador.ts`): sigue hablando en horas. Su texto no tiene regla escrita.
- Las reglas de 24 y 48 horas, el orden de la bandeja y quién puede aprobar: no cambian.
- Una acción nueva a los 3 días (a quién se llama, a quién se avisa): Lorenzo decidió marcar, no qué hacer. Sigue la acción de 24 o 48 horas.
- La tabla de `/datos`: sigue mostrando el número guardado, en horas.

## The picture

- [assets/dias-esperando/tarjetas-propuesta.html](assets/dias-esperando/tarjetas-propuesta.html): tres tarjetas del tablero, dibujadas por Claude y aprobadas por Lorenzo el 2026-12-09. Una con menos de un día («6 h», «○ En plazo»); una de dos días («2 días · 52 h», «!! +48 h», sin borde especial); una de más de 3 días con tres señales: borde rojo de 2 px (#B3261E), etiqueta «!!! +3 días» en rojo sobre #F9E2DF, y la espera en rojo y más gruesa («3 días · 80 h»).

## Decisions (2026-12-09, Lorenzo Franco Serna)

1. **Quién mira lo resaltado: las dos cosas, empezando por Sandra.** Lorenzo eligió «Las dos (opción 3)»: este plan pone los días y el resaltado en el tablero que usa Sandra; la vista propia de Andrés Molina va en un plan aparte, después. Why: resuelve lo pedido sin abrir una pantalla nueva, y la vista de Andrés cambia lo que el brief deja por fuera (sección 8).
2. **Qué se resalta: todas las que siguen esperando.** Lorenzo eligió «Todas (opción 1)»: cualquier solicitud sin decisión con más de 3 días se resalta, sin importar a quién le toca, incluidas las del bloque «falta un dato». Why: es la regla más simple de explicar y ninguna demora larga queda sin verse.
3. **Los 3 días son una regla nueva, decidida por Lorenzo (zona sensible: reglas de negocio).** Se le explicó que la política solo trae 24 y 48 horas y que el riesgo es que el resaltado se lea como política de la empresa. Lorenzo eligió «Regla nueva (1)»: se agrega a `BRIEF.md` sección 4 con su nombre y la fecha 2026-12-09, y en `/reglas` aparece junto a las de 24 y 48 horas, diciendo que la decidió él y no sale de la política original. Esto aprueba tocar `BRIEF.md`, `src/lib/reglas.ts` y `src/lib/tablero.ts` para esta regla y nada más. Why: él es el dueño del caso y la pantalla deja claro de dónde sale la regla.
4. **La espera se escribe en días y horas juntos.** Lorenzo eligió «Días y horas (1)»: por ejemplo «2 días · 52 h»; con menos de un día, solo «6 h». Los días son días completos cumplidos (52 h son 2 días). Why: Sandra ve los días de un vistazo y conserva las horas exactas que usan las reglas de 24 y 48.
5. **Se resalta al cumplir 72 horas.** Lorenzo eligió «Desde 72 horas (1)»: una solicitud con 72 h exactas ya sale resaltada, igual que «pasó 24 horas» aparece con 24 h exactas. Why: las tres alertas funcionan con la misma lógica.
6. **El resaltado se ve como en el dibujo.** Lorenzo eligió «Sí, así (1)»: borde rojo grueso, etiqueta «!!! +3 días» y la espera en rojo. La etiqueta «+3 días» reemplaza a la de «+24 h» o «+48 h» en esa tarjeta; lo que Sandra debe hacer (escribirle o llamar a quien aprueba) se sigue diciendo igual que hoy. Why: se distingue de un vistazo de las alertas de 24 y 48 horas sin usar el amarillo, que ya significa «le toca a quien mira».
7. **Habrá una solicitud de ejemplo fija de más de 3 días, E-013.** Se le explicó que hoy ningún ejemplo pasa de 52 h, que la espera es un número fijo que no crece, y que un ejemplo fijo cambia los 12 registros del brief y exige un cambio en la base real que solo él puede aplicar. Lorenzo eligió «Ejemplo fijo E-013 (2)». Consecuencias: `BRIEF.md` sección 6 pasa a 13 registros con sus resultados esperados; una migración nueva numerada (nunca se edita la 001) agrega las filas; Claude no la corre. Why: el resaltado se ve siempre, sin que nadie tenga que crear un pedido.
8. **La base de datos (zona sensible: esquema y migraciones): Claude prepara el archivo, publica, y Lorenzo lo aplica después.** Se le explicó qué se toca (la única base, la que ve todo el que abre el sitio; se agregan dos filas: un cliente de ejemplo y el pedido E-013), qué puede salir mal (un archivo mal hecho daña o duplica los datos) y cómo se evita (solo agrega, no cambia ni borra nada, correrlo dos veces no duplica; Claude lo escribe y nunca lo corre). Lorenzo respondió: «Publica y luego aplico». Esto aprueba escribir una migración nueva numerada en `supabase/migrations/` con esas dos filas y nada más. Claude publica el cambio de pantalla sin esperar; Lorenzo aplica el archivo en Supabase con una guía paso a paso. Why: no frena la publicación, y entre una cosa y la otra nada se rompe (solo no hay tarjeta resaltada todavía).
9. **E-013 es la del dibujo y le toca a Andrés Molina.** Lorenzo eligió «La de Andrés (1)»: Minera Ejemplo M, Cali, COP 32 millones, 80 horas esperando, con cupo, plazo y NIT en regla, sin cartera vencida. Le toca a Andrés por el monto; queda de primera en su grupo (antes de E-004, 52 h), resaltada, con la acción «llamar a Andrés y avisar al vendedor». Why: es el caso de la frase de Lorenzo y no altera la prueba del brief (la primera de Sandra sigue siendo E-011).
10. **Resumen confirmado.** Lorenzo leyó el resumen completo (qué se construye, la regla, el ejemplo, lo que queda por fuera, la publicación y lo que él prueba) y respondió: «Sí, es eso».

Decididas por Claude (técnicas, una línea de por qué):

- **Datos que faltaban de E-013:** cliente C-013 «Minera Ejemplo M», cupo 100, otros abiertos 0, plazo 45 días, con NIT. Por qué: son los valores más simples que cumplen «en regla» (32 + 0 no supera 100) y siguen el patrón de las otras mineras de ejemplo.
- **En el bloque «falta un dato», la tarjeta resaltada conserva su etiqueta «? Falta dato» y suma la de «!!! +3 días».** Por qué: reemplazarla escondería qué hay que hacer (pedir el dato al vendedor).
- **La acción se sigue calculando con las horas y el valor, no con el nombre del estado.** Por qué: así un estado nuevo de 72 h no cambia qué se le pide a Sandra (Decisión 6).
- **El texto de días y el corte de 72 h viven en la lógica pura** (`src/lib/reglas.ts` y una función de formato junto a ella). Por qué: AGENTS.md regla 8, y ahí se pueden probar sin base.
- **Pruebas:** primero el ejecutor de pruebas que trae Node 24 (`node --test`), sin dependencia nueva. Si los alias `@/` o TypeScript lo impiden, se instala `vitest` como dependencia de desarrollo; queda nombrada aquí, así que no detiene la pieza. Por qué: el proyecto no tiene pruebas y esta regla decide lo que se resalta.
- **La migración nueva es la 003**, con `on conflict do nothing` y avanzando los contadores sin retrocederlos. Por qué: correrla dos veces no duplica, y los pedidos creados después no chocan con E-013.

## What the agent decides alone, and where it stops

Adds to the standing lists in `AGENTS.md` §Workflow Adapter; never removes a stop.

**Decides alone:**
- Los nombres, el estado nuevo y dónde va cada función.
- El texto exacto de la regla en `BRIEF.md` y en `/reglas`, mientras diga: 72 horas, todas las solicitudes sin decisión, decidida por Lorenzo Franco Serna el 2026-12-09, no sale de la política original.
- Los ajustes de tamaño y espacio para que la tarjeta se vea como el dibujo.
- Publicar con el resaltado de E-013 todavía sin ver en el sitio real: Lorenzo lo aceptó en la Decisión 8 («Publica y luego aplico»). La prueba del resaltado antes de publicar son las pruebas automáticas.

**Stops (the piece parks for the owner):**
- Si C-013 o E-013 ya existen en la base real (alguien creó un pedido desde el sitio; se revisa leyendo `/datos`, sin escribir): qué id usa el ejemplo es de Lorenzo, porque el brief lo nombra.
- Cualquier cambio a las reglas de 24 y 48 horas, al orden de la bandeja o a quién aprueba.
- Cualquier cosa en `supabase/migrations/` que no sea agregar esas dos filas y avanzar los contadores.
- Correr la migración: nunca. La aplica Lorenzo.

**Merge:** Claude merges when every check passes. La migración 003 la aplica Lorenzo después de publicar (Decisión 8); no detiene el merge.

## Acceptance criteria

- **AC-1.** En el tablero, toda tarjeta en curso con 24 h o más muestra la espera como «N días · H h» con días completos (E-004: «2 días · 52 h»; un día se escribe «1 día»); con menos de 24 h muestra solo «H h» (E-001: «6 h»). Hoy muestra solo horas.
- **AC-2.** El detalle del pedido muestra la espera con el mismo texto que la tarjeta. Hoy dice «52 h».
- **AC-3.** Un pedido sin decisión con 72 h o más se ve como el dibujo: borde rojo, etiqueta con símbolo y palabra «!!! +3 días» y la espera en rojo. Con 71 h no se resalta; con 72 h exactas sí. Hoy no existe.
- **AC-4.** El resaltado aplica en los tres grupos: le toca a Andrés, le toca a Sandra o Marcela, y falta un dato (ahí la tarjeta conserva «? Falta dato»). Un pedido aprobado o rechazado nunca se resalta, lleve las horas que lleve.
- **AC-5.** El resaltado no cambia lo que hay que hacer: un pedido de más de COP 20 millones con 80 h sigue diciendo «Llamar a Andrés y avisar al vendedor»; uno de hasta COP 20 millones con 80 h que le toca a Sandra conserva «Aprobar o rechazar», sus botones y «Ver borrador del mensaje».
- **AC-6.** La página `/reglas` muestra la regla de 3 días junto a las de 24 y 48 horas, y dice que la decidió Lorenzo Franco Serna el 2026-12-09 y que no sale de la política de crédito original.
- **AC-7.** `BRIEF.md` sección 4 trae la regla de 3 días con su origen; la sección 6 trae 13 registros, con E-013 (Minera Ejemplo M, Cali, 32,0, cupo 100, otros abiertos 0, 45 d, NIT sí, cartera no, 80 h) y el resultado esperado: le tocan a Andrés, en orden, E-013, E-004, E-006, E-003, E-005, E-007.
- **AC-8.** Con los 13 registros del brief, la lógica da ese orden para Andrés, deja igual el de Sandra o Marcela (E-011, E-002, E-010, E-001, E-012) y solo E-013 sale resaltada.
- **AC-9.** Existe `supabase/migrations/003_…sql`, que solo agrega el cliente C-013 y el pedido E-013 y avanza los contadores; no cambia ni borra filas, y correrla dos veces deja lo mismo. Con ella hay una guía paso a paso, en palabras simples, para que Lorenzo la aplique en Supabase.
- **AC-10.** `DATOS.md` y los documentos de `context/` dicen lo mismo que el código después del cambio (13 registros de ejemplo, la marca de 3 días).

## Test seams

Pruebas junto a la lógica pura en `src/lib/`, sin base y sin red:

- El corte de 72 h y el estado nuevo en `clasificar()` (`src/lib/reglas.ts`): 71, 72 y 80 h; con y sin decisión; los tres bloques.
- El texto de la espera (función de formato nueva): 6, 24, 47, 52, 72 y 80 h.
- `tarjetaDe()` y `armarTablero()` (`src/lib/tablero.ts`) con los 13 registros de `BRIEF.md` sección 6 como caso: orden, acción y cuál se resalta (AC-5, AC-8).
- 2026-12-09, agregada en la fase 2: `hayQueEscribir()` y `hayQueLlamar()` (`src/lib/reglas.ts`). Por qué: el detalle del pedido arma sus pasos y el botón «Ver borrador del mensaje» con ellas, y es la única forma de probar sin pantalla que la marca de 3 días no los cambia (AC-5).

Lo que se ve (AC-1 a AC-4, AC-6) se revisa leyendo las páginas en local, sin hacer clic en nada que escriba. El resaltado en el sitio real solo se puede ver cuando Lorenzo aplique la 003.

## Implementation Plan

Tres fases, una por sesión. Cada fase corrige en su mismo cambio las líneas de `AGENTS.md`, `DATOS.md` y `context/` que ella misma deja falsas (regla del adapter); la fase 3 hace la pasada completa de AC-10.

### Phase 1: La espera en días y horas
Blocked by: nothing.
Demo: en el tablero abierto en local (solo leer), E-004 dice «2 días · 52 h» y E-001 dice «6 h»; el detalle de E-004 dice lo mismo. `npm test` pasa con los casos de 6, 24, 47, 52, 72 y 80 h.
- Abre con un prefactor pequeño: el proyecto queda con un comando de pruebas (`npm test`), primero con `node --test` y, si los alias `@/` o TypeScript lo impiden, con `vitest` (ya nombrada en este plan). No cambia nada de lo que se ve.
- Una sola función de formato en la lógica pura (`src/lib/`, junto a `reglas.ts`) escribe la espera: días completos más horas, «1 día» en singular, solo horas con menos de 24. La usan la tarjeta y el detalle del pedido; nadie más arma ese texto.
- No toca el borrador del mensaje ni la tabla de `/datos`: siguen en horas (Non-Goals).
- No toca ninguna zona sensible: las reglas no cambian en esta fase.
- Satisfies AC-1, AC-2.

### Phase 2: La regla de 3 días y el resaltado
Blocked by: Phase 1 (usa su función de formato y su comando de pruebas).
Demo: `npm test` pasa con los 13 registros de `BRIEF.md` sección 6 como caso: Andrés recibe E-013, E-004, E-006, E-003, E-005, E-007; Sandra o Marcela siguen con E-011, E-002, E-010, E-001, E-012; solo E-013 sale resaltada, y con 71 h no se resalta y con 72 h sí. En local (solo leer), `/reglas` muestra la regla de 3 días con el nombre de Lorenzo y la fecha. La tarjeta resaltada no se puede ver en local todavía: ningún pedido de la base pasa de 52 h hasta que Lorenzo aplique la migración de la fase 3.
- Primero el brief, después el código (AGENTS.md regla 1): `BRIEF.md` sección 4 recibe la regla de 72 horas con su origen (Decisión 3) y la sección 6 pasa a 13 registros con E-013 y su resultado esperado (Decisiones 7 y 9).
- La marca de 72 h vive en `clasificar()` (`src/lib/reglas.ts`): aplica a todo pedido sin decisión, en los tres bloques, desde 72 h exactas. Un pedido aprobado o rechazado nunca la lleva.
- La acción deja de salir del nombre del estado: `tarjetaDe()` (`src/lib/tablero.ts`) la calcula con las horas y el valor, y el detalle del pedido arma sus pasos igual. Así la marca nueva no cambia qué se le pide a Sandra (Decisión 6).
- La tarjeta resaltada se ve como el dibujo ([assets/dias-esperando/tarjetas-propuesta.html](assets/dias-esperando/tarjetas-propuesta.html)): borde rojo de 2 px, etiqueta «!!! +3 días» en lugar de «+24 h» o «+48 h», la espera en rojo y más gruesa. En el bloque «falta un dato» conserva «? Falta dato» y suma la de 3 días.
- `/reglas` muestra la regla junto a las de 24 y 48 horas: 72 horas, todas las solicitudes sin decisión, decidida por Lorenzo Franco Serna el 2026-12-09, no sale de la política de crédito original.
- Los 13 registros del brief quedan como datos fijos de las pruebas, sin base y sin red.
- Zona sensible aprobada con fecha: reglas de negocio (Decisión 3). Solo esta regla; las de 24 y 48 horas, el orden y quién aprueba no se tocan.
- Entre esta fase y la 3, el brief trae 13 registros y la base 12: Lorenzo lo aceptó (Decisión 8); nada se rompe, solo no hay tarjeta resaltada todavía.
- Satisfies AC-3, AC-4, AC-5, AC-6, AC-7, AC-8.

### Phase 3: E-013 en la base y documentos al día
Blocked by: Phase 2 (el brief ya debe nombrar a E-013). Antes de escribir el archivo se lee `/datos` en el sitio público, sin escribir: si C-013 o E-013 ya existen, la fase se detiene y espera a Lorenzo (Stops de este plan).
Demo: existe `supabase/migrations/003_…sql`; leído de arriba abajo solo agrega el cliente C-013 y el pedido E-013 y avanza los contadores, y correrlo dos veces deja lo mismo. Junto a él hay una guía que Lorenzo puede seguir sin ayuda. `DATOS.md` y `context/` dicen 13 registros de ejemplo y nombran la marca de 3 días.
- La migración 003 agrega dos filas y nada más: C-013 «Minera Ejemplo M» (cupo 100, plazo 45 días, con NIT, sin cartera vencida) y E-013 (Cali, 32,0, otros abiertos 0, 80 h). Usa `on conflict do nothing` y avanza los contadores sin retrocederlos. La 001 no se edita.
- Claude escribe el archivo y nunca lo corre, en ninguna base. No hay prueba automática posible sin base: se revisa leyéndolo contra la 001.
- La guía paso a paso para aplicarlo en Supabase, en palabras simples, con lo que Lorenzo debe ver al terminar (los pasos 2 a 4 de «Owner checks»).
- Pasada completa de `DATOS.md`, `context/project-overview.md` y `context/architecture.md` contra el código: 13 registros de ejemplo, la migración 003, la marca de 3 días entre lo que se calcula y no se guarda.
- Zona sensible aprobada con fecha: esquema y migraciones (Decisión 8). Solo esas dos filas y los contadores.
- Satisfies AC-9, AC-10.

## Owner checks

**Before it goes live (stops the merge):** None.

**After it is live:**
1. Aplicar el archivo de la base en Supabase, siguiendo la guía paso a paso (solo Lorenzo tiene la cuenta; Claude nunca corre migraciones).
2. Abrir https://mi-prototipo.vercel.app: E-013 debe estar de primera en el grupo de Andrés, con borde rojo, «!!! +3 días» y «3 días · 80 h».
3. Ver que E-004 dice «2 días · 52 h» y no está resaltada.
4. Abrir «Reglas» y ver la regla de 3 días con su nombre y la fecha.

## Open questions

None at alignment.

## Testing Checklist

- [x] AC-1 La tarjeta muestra «N días · H h», o solo horas con menos de un día
- [x] AC-2 El detalle muestra el mismo texto
- [ ] AC-3 Resaltado desde 72 h exactas, como el dibujo (el corte de 71 y 72 h y la etiqueta están comprobados; falta ver el borde y la espera en rojo en una tarjeta, cuando exista E-013)
- [x] AC-4 Aplica en los tres grupos; nunca en aprobados o rechazados
- [x] AC-5 La acción y los botones no cambian
- [x] AC-6 `/reglas` muestra la regla y su origen
- [x] AC-7 `BRIEF.md` con la regla y los 13 registros
- [x] AC-8 Orden esperado con los 13 registros
- [ ] AC-9 Migración 003 solo agrega; guía para Lorenzo
- [ ] AC-10 `DATOS.md` y `context/` al día

## Phase Log
<!-- append one entry per session: date, what landed (commits), what changed in the plan, owner checks for that phase -->
- 2026-12-09 — Plan abierto por `align`; entrevista en curso.
- 2026-12-09 — Entrevista cerrada: 10 decisiones de Lorenzo, 10 criterios. Dos zonas sensibles aprobadas con fecha (reglas de negocio, Decisión 3; migraciones, Decisión 8). Sigue `slice`.
- 2026-12-09 — Cortado por `slice` en 3 fases: (1) la espera en días y horas, (2) la regla de 3 días y el resaltado, (3) E-013 en la base y documentos al día. Cortes que no eran obvios: el comando de pruebas no es una fase aparte, abre la fase 1 (es pequeño y la fase 1 lo necesita). AC-7 va entero en la fase 2, con los 13 registros del brief, porque la regla solo entra al código cuando está en el brief y un criterio no se parte; AC-8 va con él porque después de la fase 2 la lógica ya da ese orden. AC-5 es un criterio de «no cambia»: se prueba en la fase 2, que es donde aparece el resaltado. La migración queda sola en la fase 3 para que la zona sensible de la base tenga su propia sesión y su propia revisión. Nada estacionado; la fase 3 trae un alto nombrado (C-013 o E-013 ya ocupados en la base real).
- 2026-12-09 — Fase 1 construida por `build` en la rama `feat/dias-esperando` (sale de `docs/dias-esperando` para traer el plan), en un commit: «Tablero: la espera se lee en días y horas». Antes del cambio los dos criterios fallaban: la tarjeta escribía `{horasEsperando} h` (`src/components/tablero/tablero.tsx`) y el detalle «Esperando: N h» (`src/components/tablero/detalle-pedido.tsx`). Ahora los dos llaman a `textoEspera()` de `src/lib/espera.ts`, el único lugar que arma ese texto. Pruebas agregadas: `src/lib/espera.test.ts`, 4 pruebas (0, 6, 23, 24, 47, 52, 72 y 80 h), vistas fallar primero contra el texto viejo. Resultado completo: `npm test` 4 de 4, `npm run lint` limpio, `npx tsc --noEmit` limpio. `npm run build` no se corrió (lee la base real). Decidido por Claude (técnico): (a) el ejecutor es `node --test`, sin dependencia nueva; `vitest` no hizo falta, porque `pruebas/preparar.mjs` (30 líneas) le enseña a Node a importar sin extensión y el alias `@/`, y ya se comprobó que carga `src/lib/tablero.ts` y `@/lib/movimientos`, que la fase 2 necesita; (b) la función va en un archivo propio, `src/lib/espera.ts`, y no en `reglas.ts`: esta fase no toca la zona sensible de reglas; (c) `npm test` pide Node 22.18 o más nuevo (el README dice 20 para abrir la app; eso no cambia), anotado en `AGENTS.md`. Sin fotos del «antes»: no hay lugar seguro donde abrir la app (AGENTS.md, «Real-app checks»). Sin costuras nuevas ni preguntas abiertas. `AGENTS.md` y `context/` corregidos en el mismo commit (comando de pruebas, `espera.ts`). Qué revisar en la app (solo leer, sin hacer clic en nada que escriba): en el tablero E-004 dice «2 días · 52 h» y E-001 dice «6 h»; el detalle de E-004 dice «Esperando: 2 días · 52 h»; la tabla de `/datos` y el borrador del mensaje siguen en horas. Sigue `verify`.
- 2026-12-09 — Fase 1 revisada por `verify` en `8e73c2f`: **PASS**. Informe: [docs/testing/reports/2026-12-09-dias-esperando-verify.md](../testing/reports/2026-12-09-dias-esperando-verify.md). AC-1 y AC-2 vistos en la app en local, solo leyendo (AGENTS.md, «Real-app checks»; «Test seams» de este plan): las 9 tarjetas en curso coinciden con las horas de `/datos` (E-004 «2 días · 52 h», E-001 «6 h», «1 día» en E-009 y E-006) y el detalle de E-004 dice «Esperando: 2 días · 52 h», en la página y en la ventana sobre el tablero. Ningún clic que escriba; el registro del servidor solo trae `GET`. `npm test` 4 de 4, `npm run lint` y `npx tsc --noEmit` limpios. Decidido por Claude (técnico): leer páginas en local cuenta como evidencia para estos dos criterios porque son de solo lectura y el adapter y el plan nombran ese camino; un criterio que necesite escribir seguiría bloqueado. Anotado: `next dev` agrega solo un bloque al final de `AGENTS.md`; se deshizo y no entra en esta fase. Los bordes de 24 h exactas y de 72 h o más no existen en los datos reales: los cubren solo las pruebas. Sigue `review-loop`.
- 2026-12-09 — Fase 1 revisada por `review-loop`: 1 ronda, el ciclo termina. Revisor del plan: sin hallazgos. Revisor de estándares: 9 puntos, todos de criterio, ningún Must-fix. Triage en [REVIEW_TRIAGE_LOG.md](../../REVIEW_TRIAGE_LOG.md): 3 arreglados (Should-fix, los tres de documentos), 5 aceptados como están, 2 ignorados, 1 repetido. Un commit: «Revisión: ronda 1 de «Días esperando» fase 1». Qué cambió: `AGENTS.md` regla 8 ya no dice que `textoEspera()` es el único texto de espera (el borrador y `/datos` siguen en horas, a propósito) y eso queda como D-001 en `docs/decisions/DECISIONS.md`; `AGENTS.md` separa Node 20 (abrir la app) de Node 22.18 (`npm test`) y avisa que la costura de `src/lib/base/traducir.ts` todavía no carga en el ejecutor de pruebas. En `src/` solo entró un comentario (`// DECISION D-001` en `src/lib/espera.ts`): ninguna línea que se ejecute cambió, así que el informe de `verify` sigue valiendo para lo que se ve; `pruebas/` y `package.json` no se tocaron. `npm test` 4 de 4, `npm run lint` y `npx tsc --noEmit` limpios. Decidido por Claude (técnico): no se toca el ejecutor de pruebas ni `package.json` por los avisos de la revisión (ruido de Node, `engines`, `process.cwd()`), porque no cambian ningún resultado y `"type"` o `engines` cambian cómo compila Vercel, que no se puede comprobar sin base de prueba. Nada estacionado. Sigue `ship`.
- 2026-12-09 — Fase 1 lista para publicar (`ship`), revisada sobre `5cc81a6`. Puertas: pruebas, `npm test` 4 de 4, `npm run lint` y `npx tsc --noEmit` limpios, corridos ahora sobre esa punta; verify, PASS en `8e73c2f` ([informe](../testing/reports/2026-12-09-dias-esperando-verify.md)) y después de ese commit solo cambiaron documentos y tres líneas de comentario en `src/lib/espera.ts` (`git diff 8e73c2f 5cc81a6 -- src pruebas package.json`), ninguna que se ejecute; revisión, 1 ronda sin Must-fix abierto ([REVIEW_TRIAGE_LOG.md](../../REVIEW_TRIAGE_LOG.md)); documentos, enlaces cambiados revisados a mano; CI, no hay CI propio y las corridas locales lo reemplazan. La revisión «Vercel» del PR sale en rojo porque las vistas previas no tienen la clave de la base: no es puerta (AGENTS.md, «Despliegue»); la revisión que cuenta es la publicación en producción después del merge. Permiso para publicar: la línea **Merge** de este plan; «Before it goes live»: ninguno. Sin foto del «antes» (no hubo lugar seguro donde tomarla); las del «después» están en `docs/testing/reports/dias-esperando-phase-1/`. Decidido por Claude (técnico): el PR #3 (`docs/dias-esperando`) se cierra sin publicar porque sus commits ya van en el #5. Ships as PR #5. Qué probar: entrada en «To try» del tablero de planes. Sigue `build` de la fase 2.
- 2026-12-09 — Fase 2 construida por `build` en la rama `feat/dias-esperando` (nueva, desde `main` en `c5147b4`), en un commit: «Tablero: la regla de 3 días resalta lo que cumple 72 horas». Zona sensible (reglas de negocio) con aprobación fechada: Decisión 3, y 7 y 9 para E-013 en el brief; solo se tocó esta regla. Antes del cambio los seis criterios fallaban: no existía ningún estado ni marca a las 72 h en `clasificar()` (AC-3, AC-4), `/reglas` solo traía 0, 24 y 48 h (AC-6), y `BRIEF.md` no traía la regla ni E-013 (AC-7, AC-8); AC-5 es un criterio de «no cambia» que solo tiene sentido con la marca puesta. Primero el brief, después el código: `BRIEF.md` sección 4 trae la «regla nueva del caso» con su origen, la sección 5 el estado «pasó 3 días» y la sección 6 los 13 registros con su resultado esperado. Qué cambió en el código: `clasificar()` da el estado `paso-72` y el campo `tresDias` (sin decisión y 72 h o más; en «falta un dato» el estado sigue siendo `falta-dato` y la marca se suma); la acción de `tarjetaDe()` y los pasos del detalle salen de `hayQueEscribir()` y `hayQueLlamar()`, no del nombre del estado; la tarjeta resaltada lleva borde rojo de 2 px, «!!! +3 días» y la espera en rojo y más gruesa; `/reglas` muestra el hito de 72 h con «Regla decidida por Lorenzo Franco Serna el 2026-12-09. No sale de la política de crédito original.». Pruebas agregadas: `src/lib/reglas.test.ts` (8) y `src/lib/tablero.test.ts` (11), con los 13 registros del brief como caso fijo en `src/lib/registros-del-brief.ts`. Vistas fallar primero: `reglas.test.ts` entero y 6 de las 11 de `tablero.test.ts`; las otras 5 (el orden de Andrés y de Sandra o Marcela, las marcas de 24 y 48 h, la acción de E-013 y E-004) pasaban desde antes, y es lo esperado: son los «no cambia» de AC-5 y AC-8, porque el orden ya ponía primero lo que más espera. Resultado completo: `npm test` 23 de 23, `npm run lint` limpio, `npx tsc --noEmit` limpio. `npm run build` no se corrió (lee la base real). Costura agregada a «Test seams»: `hayQueEscribir()` y `hayQueLlamar()`. Decidido por Claude (técnico, una línea de por qué): (a) la marca vive dos veces, como estado `paso-72` y como campo `tresDias`, porque en «falta un dato» la tarjeta debe conservar su etiqueta (D-002 en `docs/decisions/DECISIONS.md`); (b) el texto del origen vive una sola vez, en `TRES_DIAS` de `src/lib/reglas.ts`, y `/reglas` lo muestra tal cual; (c) en `/reglas` la regla va como cuarto hito de «Tiempos», junto a 24 y 48 h, con su origen en un recuadro; (d) el detalle del pedido y la vista previa de «Agregar pedido» también muestran la etiqueta de 3 días (y el detalle, la espera en rojo), para que no digan algo distinto de la tarjeta; (e) la tarjeta resaltada no cambia de borde al pasar el mouse, para no perder el rojo; (f) los 13 registros de prueba están escritos ya cruzados con su cliente, columna por columna como la tabla del brief, sin pasar por `completar()`. Lo que se dejó como estaba, a propósito: el pendiente «la fecha comprometida (pedido + 72 horas) no se puede calcular» de `PENDIENTES` no se tocó; el brief y `/reglas` dicen que la marca de 3 días es otra cosa. Las reglas de 24 y 48 h, el orden de la bandeja y quién aprueba no cambiaron (las pruebas los cuidan). La tabla «¿Quién decide?» (BRIEF sección 3, `PASOS`) y el «12 registros» de la sección 9 del brief (un supuesto técnico que ya no describe el proyecto) no se tocaron: el plan solo abre las secciones 4 y 6. `supabase/migrations/` no se tocó. Sin fotos del «antes»: no hay lugar seguro donde abrir la app (AGENTS.md, «Real-app checks»), y la tarjeta resaltada no existe en la base hasta la fase 3. `AGENTS.md`, `DATOS.md` y `context/` corregidos en el mismo commit. Sin preguntas abiertas; nada estacionado. Qué revisar en la app (solo leer, sin hacer clic en nada que escriba): `/reglas`, sección «Tiempos», muestra «72 h · !!! Pasó 3 días» junto a 24 y 48 h, con el nombre de Lorenzo, la fecha y «no sale de la política de crédito original»; el pendiente de la fecha comprometida sigue en «Sin regla escrita»; en el tablero nada se resalta todavía (el máximo es 52 h) y E-004 sigue con «!! +48 h» y «Llamar a Andrés y avisar al vendedor»; el detalle de E-011 conserva «Ver borrador del mensaje» y sus botones. Sigue `verify`.
- 2026-12-09 — Fase 2 revisada por `verify` en `128dc3b`: **BLOCKED por un solo criterio (AC-3, en lo que se ve en la tarjeta); nada falló y la pieza no se estaciona.** Informe: [docs/testing/reports/2026-12-09-dias-esperando-fase-2-verify.md](../testing/reports/2026-12-09-dias-esperando-fase-2-verify.md). AC-4, AC-5, AC-6, AC-7 y AC-8: PASS. Visto en la app en local, solo leyendo: `/reglas` trae el hito «72 h · !!! Pasó 3 días» junto a 24 y 48 h, con «Regla decidida por Lorenzo Franco Serna el 2026-12-09. No sale de la política de crédito original.»; en el tablero nada se resalta (máximo 52 h) y las marcas y acciones de 24 y 48 h siguen igual. La vista previa de «Agregar pedido» (se calcula en el navegador; se llenó sin pulsar nunca «Crear pedido») mostró con 80 h la etiqueta «!!! +3 días» en los tres grupos, «? Falta dato» conservada, con 71 h «!! +48 h» y con 72 h exactas «!!! +3 días», y la acción sin cambios («Llamar a Andrés y avisar al vendedor»; «Aprobar o rechazar»). Nada se escribió: el registro del servidor solo trae `GET` y `/datos` sigue con 12 clientes y 12 pedidos (C-013 y E-013 siguen libres). Los datos de las pruebas (`src/lib/registros-del-brief.ts`) coinciden fila por fila con `BRIEF.md` sección 6. `npm test` 23 de 23, `npm run lint` y `npx tsc --noEmit` limpios. Lo que no se pudo ver: el borde rojo de 2 px y la espera en rojo de la tarjeta, porque la base no tiene ningún pedido de 72 h hasta que Lorenzo aplique la 003; el código y las medidas de estilo coinciden con el dibujo, pero eso apoya, no aprueba. Decidido por Claude (técnico, una línea de por qué): la pieza sigue sin estacionarse porque el sí escrito que pide cerrar con un criterio BLOCKED ya está en este plan, con fecha y para este hueco exacto (Decisión 8, «Publica y luego aplico»; «Decides alone»; «Before it goes live»: ninguno), y no se le pregunta dos veces lo mismo. AC-3 queda sin marcar en la lista hasta que alguien vea la tarjeta (paso 2 de «After it is live»). Anotado para después: la base real ya no está como el brief (E-010, E-002 y E-011 están aprobados), así que el orden de Sandra o Marcela solo lo prueban las pruebas automáticas. Sigue `review-loop`.
- 2026-12-09 — Fase 2 revisada por `review-loop`: 1 ronda, el ciclo termina. Revisor del plan: 6 puntos bajos, ningún Must-fix. Revisor de estándares: ninguna regla rota y ningún error; 11 puntos de criterio o menores. Triage en [REVIEW_TRIAGE_LOG.md](../../REVIEW_TRIAGE_LOG.md): 6 arreglados (Should-fix: documentos, comentarios y pruebas), 9 que se dejan como están (6 aceptados con su razón, 3 ignorados), 3 repetidos. Un commit: «Revisión: ronda 1 de «Días esperando» fase 2». Qué cambió: 4 pruebas nuevas (`src/lib/reglas.test.ts`: el corte de 71 y 72 h en «falta un dato», 72 h con decisión en los otros dos bloques, y que el origen de la regla diga nombre, fecha y «no sale de la política»; `src/lib/tablero.test.ts`: «falta un dato» y lo ya decidido conservan su acción aunque pasen 24 h); `BRIEF.md` sección 9 dice 13 registros, igual que la sección 6; `context/architecture.md` ya no dice que el resaltado solo se ve en las pruebas; `AGENTS.md` regla 4 y los comentarios de `hayQueEscribir()` y `hayQueLlamar()` dicen para qué pedidos valen. Bajo `src/` ninguna línea que se ejecute cambió (en `src/lib/reglas.ts`, solo comentarios), así que el informe de `verify` de la fase 2 sigue valiendo. Las pruebas nuevas pasaron desde el primer intento: fijan lo que el código ya hacía. `npm test` 27 de 27, `npm run lint` y `npx tsc --noEmit` limpios; `npm run build` no se corrió. Corrección a la entrada de `build`: decía que el plan solo abre las secciones 4 y 6 del brief; en realidad esta fase tocó las secciones 4, 5 (el estado «pasó 3 días» en la lista de estados) y 6, y ahora el número de la 9. La sección 3 (tabla «¿Quién decide?», paso 8) y `PASOS` siguen sin la marca de 3 días, a propósito: su fuente es la política, y la regla del dueño va aparte, en «Tiempos», con su origen. Decidido por Claude (técnico, una línea de por qué): (a) `hayQueEscribir()` no se cambió, solo se documentó, porque decidir qué devuelve para «falta un dato» toca las reglas más allá de la Decisión 3; (b) `TRES_DIAS.origen` sigue escrito a mano y una prueba cuida que coincida con el nombre y la fecha, para no cambiar una línea que se ejecuta por un arreglo sin efecto; (c) la vista previa de «Agregar pedido» conserva la etiqueta sin el borde, y la tarjeta que se está guardando conserva el borde sin la etiqueta por un instante: los dos quedan anotados en el triage, no se tocan sin un lugar seguro donde verlos. Nada estacionado: ningún hallazgo pide una decisión de Lorenzo que el plan no traiga. Sigue `ship`.
