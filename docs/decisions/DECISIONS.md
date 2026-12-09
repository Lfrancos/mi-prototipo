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
