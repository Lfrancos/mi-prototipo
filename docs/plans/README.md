# Plans

> **Start every working session here** (or type `/resume`, which reads
> this page for you). It lists every plan in the repository and where it
> stands.

## How this folder works

| Where | What lives there |
|-------|------------------|
| `docs/plans/*.md` | Plans with work still wanted: **Now** and **Next** below |
| `docs/plans/done/` | Finished or superseded plans, kept as history |
| This README | The single board: Now / To try / Next / Loose ends / Parked / Done |

**Rules**

1. Every plan opens with a `> **Plan status:**` line. Update it whenever
   the status changes. The status line is what people read, not ticked
   checkboxes.
2. When a plan finishes, `git mv` it into `done/`, keep its filename,
   update its status line, and move its row to Done.
3. Leftovers from a finished plan go to **Loose ends** (small, no plan
   needed) or **Parked** (a decision not to do it now).
4. A plan you decide not to build goes to **Parked** with a reason and a
   date. Nothing is deleted, so a parked idea can come back.
5. Docs that explain how something works are not plans. They live in
   `context/`.

Status legend: 🚧 in progress · ⏸️ waiting on the owner (a parked question;
the row stays in Now) · 📋 next (wanted, not started) · ✅ done ·
⏹️ superseded · 🅿️ parked (decided against for now)

---

## Now

The ordered queue. The agent takes the top row that is not waiting on the
owner.

| # | Plan | State | Next step |
|---|------|-------|-----------|
| 1 | [WhatsApp: Andrés aprueba respondiendo](whatsapp-andres.md) | 🚧 probado por Lorenzo, en `feat/whatsapp-andres` sin merge (decisión de Lorenzo) | Merge a `main` cuando Lorenzo lo pida |
| 2 | [Orden de la cola de bodega](orden-bodega.md) | 🚧 construido en `feat/whatsapp-andres` sin merge (decisión de Lorenzo) | Merge a `main` cuando Lorenzo lo pida |
| 3 | [Cuentas y permisos por persona](permisos.md) | 🚧 construido en `feat/permisos` sin merge (decisión de Lorenzo) | Lorenzo crea las cuentas en Supabase y dice el correo de Andrés |

## To try

One entry per merged piece, with numbered steps the owner can follow in the
real app. When the owner says he tried one, the entry goes and the plan's
Phase Log gets a dated "checked by" line.

- **[Días esperando](done/dias-esperando.md), fase 1: la espera en días y horas** (PR #5, 2026-12-09). Solo mirar; no hace falta tocar ningún botón.
  1. Abrir https://mi-prototipo.vercel.app. Se entra directo al tablero, como Sandra.
  2. Buscar la tarjeta E-004 (grupo de Andrés Molina): la espera dice «2 días · 52 h». Antes decía «52 h».
  3. Buscar la tarjeta E-001: dice «6 h», sin días, porque lleva menos de un día.
  4. Hacer clic en la tarjeta E-004 para abrir su detalle: dice «Esperando: 2 días · 52 h», lo mismo que la tarjeta.
  5. Todavía no hay ninguna tarjeta resaltada en rojo: eso llega con las fases 2 y 3.
- **[Días esperando](done/dias-esperando.md), fase 2: la regla de 3 días y el resaltado** (PR #6, 2026-12-09). Solo mirar; no hace falta tocar ningún botón.
  1. Abrir https://mi-prototipo.vercel.app y entrar a «Reglas».
  2. En la sección «Tiempos» hay cuatro marcas: 0 h, 24 h, 48 h y la nueva, «72 h · !!! Pasó 3 días». Debajo dice «Regla decidida por Lorenzo Franco Serna el 2026-12-09. No sale de la política de crédito original.»
  3. Volver al tablero: todavía no hay ninguna tarjeta resaltada en rojo, y está bien. Ninguna solicitud de ejemplo llega a 72 horas hasta que exista E-013, que entra con la fase 3 y el archivo de la base que aplica Lorenzo.
  4. La tarjeta E-004 sigue igual que antes: «!! +48 h», «2 días · 52 h» y «Llamar a Andrés y avisar al vendedor».
  5. Mejor no crear un pedido de prueba desde «Agregar pedido» por ahora: el siguiente número que da la base es E-013, y ese es el que la fase 3 reserva para el ejemplo.
- **[Días esperando](done/dias-esperando.md), fase 3: la solicitud de ejemplo E-013** (PR #7, 2026-12-09). El archivo de la base ya está publicado en el repositorio, pero todavía no está aplicado: hasta que Lorenzo haga el paso 1, el sitio se ve igual que antes, sin ninguna tarjeta resaltada. Es lo único de este plan que hace Lorenzo con sus manos.
  1. Aplicar el archivo de la base en Supabase con la guía paso a paso: [supabase/guia-aplicar-003.md](../../supabase/guia-aplicar-003.md). Son unos 5 minutos: copiar, pegar y un clic.
  2. Abrir https://mi-prototipo.vercel.app: E-013 debe estar de primera en el grupo de Andrés Molina, con borde rojo, «!!! +3 días» y «3 días · 80 h». Si no aparece de una vez, la guía dice cuánto esperar.
  3. E-004 sigue diciendo «2 días · 52 h» y no está resaltada.
  4. Entrar a «Reglas»: en «Tiempos» sigue la marca «72 h · !!! Pasó 3 días», con el nombre de Lorenzo y la fecha.
  5. Si algo se ve distinto: parar y avisarle a Claude. No hay nada que deshacer.

## Next

Wanted, not started. Not ordered.

| Plan | What it is |
|------|------------|
| [Listo para /drive](drive-readiness.md) | 📋 Lo que falta para que Claude haga un trabajo completo solo: copia de prueba de la base, lugar seguro para abrir la app, revisiones automáticas. Escrito por setup; sigue `align`. |
| Vista de Andrés Molina (sin plan todavía) | 📋 Que Andrés entre al tablero y vea él mismo lo que le toca y lo resaltado. Pedido por Lorenzo el 2026-12-09 ([Días esperando](done/dias-esperando.md), Decisión 1). Cambia lo que el brief deja por fuera; sigue `align`. |

## Loose ends

Small things that need no plan. Date each one.

- 2026-12-09 — «Agregar pedido» con cliente nuevo guarda en dos pasos; falta una función en la base que guarde las dos filas juntas (`DATOS.md`, «Lo que falta»; `crearPedido` en `src/lib/acciones.ts`).
- 2026-12-09 — Preguntas de negocio sin regla escrita, listadas en `DATOS.md` («Preguntas sin regla escrita») y en `PENDIENTES` de `src/lib/reglas.ts`. Las decide el dueño; hoy se muestran como pendientes.
- 2026-12-09 — Campos que se guardan y deberían calcularse (`horas_esperando`, `abiertos_fuera`, `iniciales`, `aprueba`, `tiene_nit`): `DATOS.md`, «Lo que falta».

## Parked

Decided against for now, with the reason and the date.

## Done

| Plan | Finished |
|------|----------|
| [Días esperando](done/dias-esperando.md) | ✅ 2026-12-09. Tres fases publicadas (PR #5, #6 y #7). Queda de Lorenzo, en «To try»: aplicar la migración 003 y mirar el sitio; AC-3 sigue sin marcar hasta que vea la tarjeta resaltada (Decisión 8). |

---

## Plan template

Version 2. The `align` skill writes plans in this shape from an interview
with the owner; later steps (slice, build, verify, review, ship, drive) read it
instead of asking again. Every section is required. Write "None" when a
section is empty, never delete it. Sections marked *(slice)* are filled by
the slice step, after the interview.

```markdown
# <Name> Plan

> **Plan status:** 📋 Next — <one line: what's done, what's next>. All plans: [index](README.md).

## Overview
What we're building and why, in the owner's words where he gave them (1–2 paragraphs).

## Current State
What exists today, with file paths, and the gap. Facts found in the code, not asked.

## Goals / Non-Goals
**Goals**
- …

**Non-Goals**
- … (what looks related but is out, with a one-line reason)

## The picture
What the owner has in mind, when the piece is something people see: the images he gave or approved (a screenshot he drew on, a sketch, a reference, a mockup Claude drew and he confirmed), each as a link to a file in `docs/plans/assets/<slug>/` with one line saying what it shows. "None: nothing visible changes" when that is true.

## Decisions (YYYY-MM-DD, <owner>)
1. **<decision>.** <the answer, the owner's words in quotes when exact>. Why: <the reason>. (A decision added after the interview starts with its date.)

## What the agent decides alone, and where it stops
Adds to the standing lists in `AGENTS.md` §Workflow Adapter; never removes a stop.

**Decides alone:** …

**Stops (the piece parks for the owner):** …

**Merge:** Claude merges when every check passes. | Claude merges after the owner has looked at <what>, because <why Claude cannot check it for him>.

## Acceptance criteria
Observable from outside by someone who did not build it, and each one fails today.
- **AC-1.** <what someone sees or can do>.

## Test seams
Where the automated tests go, following the adapter's test rules. No real database, no network.

## Implementation Plan
*(slice)* One phase per fresh session, each demoable.
### Phase 1: <name>
Blocked by: <phase, or nothing>.
Demo: <what can be shown when it is done>.
- …
- Satisfies AC-n.

## Owner checks
**Before it goes live (stops the merge):** None. | <what the owner must see or do himself first, in plain words, and why Claude cannot do it for him: a key only he has, a real payment, a look only he can judge>.

**After it is live:** what the owner tries, and how. Short.

## Open questions
None at alignment. A question found later parks the piece: the `park` skill writes it here, dated, with the recommendation and what each answer leads to.

## Testing Checklist
- [ ] AC-1 …

## Phase Log
<!-- append one entry per session: date, what landed (commits), what changed in the plan, owner checks for that phase -->
```
