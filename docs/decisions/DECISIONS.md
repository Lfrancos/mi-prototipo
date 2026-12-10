# Decisions

Behaviour chosen on purpose, especially where the code looks wrong to a
newcomer. Append-only. Newest at the bottom.

## What this file is for

`AGENTS.md` says how the codebase is built. This file says why it behaves
the way it does: the judgement calls that are invisible in the code and
that someone will otherwise "fix".

The entries that belong here share one shape: two places do the same sort
of thing differently, and the difference is intentional. That looks exactly
like a mistake unless someone wrote it down.

## Rules

**Before "fixing" an inconsistency**, in this order:

1. Search this file for the symbol or route.
2. `git log -S'<the exact line>' -- <file>` and read the commit bodies.
3. `git log --oneline -5 -- <the consumer>`. The reason often lives with
   the code that uses the result.

Empty on all three? Then it is drift. Fix it and add an entry saying so.

**Adding an entry:** one entry at the bottom per durable decision, in the
PR that makes it. Never rewrite, reorder or delete an entry. A decision
that replaces an older one gets a new entry that names the old one. Mark
the code with a comment `// DECISION D-00N: <one line>`.

## Template

```markdown
## D-00N — <what was decided, in one line> (YYYY-MM-DD)

**Where:** <files, routes or symbols>
**What looks wrong:** <what a newcomer would want to "fix">
**Why it is this way:** <the reason, and who decided>
**If you change it:** <what breaks, or what to check first>
```

---

## D-001 — La espera se escribe en días y horas solo en la tarjeta y en el detalle; el borrador y `/datos` siguen en horas (2026-12-09)

**Where:** `textoEspera()` en `src/lib/espera.ts` (lo usan `src/components/tablero/tablero.tsx` y `src/components/tablero/detalle-pedido.tsx`); `textoBorrador()` en `src/lib/borrador.ts`; la tabla de pedidos de `src/components/datos/ver-tablas.tsx`.
**What looks wrong:** La misma espera se lee «2 días · 52 h» en el tablero y en el detalle, pero «lleva 52 horas» en el borrador del mensaje y «52 h» en `/datos`. Parece que faltó pasar esos dos lugares a `textoEspera()`.
**Why it is this way:** Lorenzo decidió los días y horas para lo que mira Sandra en el tablero (`docs/plans/dias-esperando.md`, Decisión 4). El plan deja los otros dos por fuera a propósito (Non-Goals): el texto del borrador no tiene regla escrita en `BRIEF.md`, y `/datos` muestra el dato tal como está guardado (`pedidos.horas_esperando`).
**If you change it:** Cambiar el texto del borrador es una pregunta para Lorenzo, no un arreglo técnico: es inventar una regla que el brief no trae (AGENTS.md, regla 1). `/datos` debe seguir mostrando el número guardado, para que se pueda comparar con la base.

## D-002 — El estado «pasó 3 días» no decide qué hay que hacer, y en «falta un dato» es una marca aparte (2026-12-09)

**Where:** `clasificar()`, `hayQueEscribir()`, `hayQueLlamar()` y `TRES_DIAS` en `src/lib/reglas.ts`; `tarjetaDe()` en `src/lib/tablero.ts`; `QueHacer` en `src/components/tablero/detalle-pedido.tsx`; `ESTADO` en `src/components/tablero/marcas.tsx`.
**What looks wrong:** (1) Un pedido con 80 h tiene el estado `paso-72`, pero la acción («Escribirle a Andrés Molina», «Llamar a Andrés y avisar al vendedor») no mira ese estado: vuelve a preguntar por las horas y el valor. Parece lógica repetida que se podría colgar del estado. (2) La marca de 3 días está dos veces: como estado `paso-72` y como el campo `tresDias`. (3) `reglas.ts` dice que no trae reglas inventadas y trae una que no está en la política.
**Why it is this way:** Lorenzo decidió marcar, no qué hacer (`docs/plans/dias-esperando.md`, Decisiones 3 y 6): la etiqueta «!!! +3 días» reemplaza a la de 24 o 48 horas, y lo que se le pide a Sandra sigue igual. Si la acción saliera del nombre del estado, la marca nueva borraría «llamar» o «escribir». En el bloque «falta un dato» el estado sigue siendo `falta-dato` (ahí la tarjeta debe seguir diciendo que falta un dato) y la marca se suma: por eso existe `tresDias` aparte. La regla de 72 horas es del dueño del caso, del 2026-12-09, y está en `BRIEF.md` sección 4 con su origen; `/reglas` lo dice con las mismas palabras (`TRES_DIAS.origen`).
**If you change it:** No cuelgues una acción de `paso-72` ni le des a los 3 días una acción propia: eso es una regla que el brief no trae (pregunta para Lorenzo). No quites el origen de la regla en `/reglas`: sin él se lee como política de la empresa. Y no la juntes con la «fecha comprometida» (pedido + 72 horas) de la cola de alistamiento: es otra regla, que sigue pendiente porque los datos no traen la fecha del pedido. Las pruebas de `src/lib/reglas.test.ts` y `src/lib/tablero.test.ts` cuidan las tres cosas.

## D-003 — La decisión que llega por WhatsApp la escribe el programa de `whatsapp/`, no una acción de la app (2026-12-10)

**Where:** `decidir()` y `enviarPendientes()` en `whatsapp/programa.ts`; `/api/refrescar` (`src/app/api/refrescar/route.ts`); `RefrescoSolo` (`src/components/refresco-solo.tsx`).
**What looks wrong:** AGENTS.md dice que solo `src/lib/acciones.ts` escribe en la base, y aquí un programa aparte inserta en `aprobaciones` y cambia `avisos`. Además, `/api/refrescar` no pide clave.
**Why it is this way:** El programa de WhatsApp corre fuera de Next (en el computador de Lorenzo), y una Server Action no se puede llamar desde ahí. Usa la misma conexión (`base()`), la misma traducción (`haciaBase`), la misma lectura (`src/lib/base/leer.ts`) y las mismas reglas (`sePuedePedirAAndres()` sobre `tarjetaDe()`), y la base sigue poniendo el id, la fecha y el candado de «una sola decisión». Como no pasa por `updateTag`, llama `/api/refrescar` para limpiar la caché. Esa ruta no recibe ni devuelve datos: lo peor que hace es que el tablero se lea de nuevo. Lo pidió Lorenzo el 2026-12-10 (`docs/plans/whatsapp-andres.md`), con prioridad en que funcione pronto.
**If you change it:** Si la app algún día recibe la respuesta directamente (un webhook de la API oficial de WhatsApp), esa escritura pasa a `src/lib/acciones.ts` y el programa desaparece. No quites la revisión de reglas del programa: es lo único que impide que una respuesta apruebe un pedido que no le toca a Andrés.
