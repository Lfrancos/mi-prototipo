# Listo para /drive Plan

> **Plan status:** 📋 Next — written by setup; next: align. All plans: [index](README.md).

## Overview

Para que Claude pueda hacer un trabajo completo solo (`/drive`: construir, probar, revisar y publicar sin Lorenzo en el chat) faltan tres cosas. Cada una compra algo concreto:

- **Una copia de prueba de la base de datos.** Deja que Claude apruebe, rechace y cree pedidos para comprobar que algo funciona, sin tocar los datos que ve todo el que abre el sitio.
- **Un lugar seguro donde abrir la aplicación.** Hoy abrirla en el computador ya escribe en la base de verdad. Con la copia de prueba conectada, Claude puede usar la aplicación como lo haría una persona y mostrar evidencia.
- **Revisiones automáticas en cada cambio.** Pruebas de las reglas de crédito, estilo y tipos que corren solas antes de publicar. Así un cambio que rompe «a quién le toca aprobar» se detiene antes de llegar al sitio.

## Current State

Hallado por `/flow:setup` el 2026-12-09:

- **Base de prueba: falta.** Solo existe la base de `.env.local` (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, leídas en `src/lib/base/conexion.ts`). No hay segundo archivo de entorno ni `supabase/config.toml`. El esquema y los datos de ejemplo están completos en `supabase/migrations/001_primeras_tablas.sql`, `002_permisos_servidor.sql` y `003_ejemplo_e_013.sql`, así que crear una copia es aplicar esos tres archivos, en orden.
- **Entrar sin credenciales reales: listo.** No hay inicio de sesión; el usuario es siempre Sandra (`USUARIO_ACTUAL` en `src/lib/tablas/usuarios.ts`).
- **Lugar seguro para abrir la app: falta.** `npm run dev` (`.claude/launch.json`) usa la única base. Vercel no tiene despliegues de vista previa todavía; si los hubiera, usarían las variables que tenga el proyecto en Vercel.
- **Revisiones automáticas: faltan.** No existe `.github/`. No hay framework de pruebas en `package.json`. `npm run lint` y `npx tsc --noEmit` pasan a mano. `npm run build` lee la base al compilar (`"use cache"` en `src/lib/datos.ts`).
- **El sitio público usa la única base.** Desde el 2026-12-09 Vercel tiene `SUPABASE_URL` y `SUPABASE_SECRET_KEY`; lo que alguien cambie en https://mi-prototipo.vercel.app queda en la misma base de `.env.local`.

## Goals / Non-Goals

**Goals**
- Por decidir en `align`.

**Non-Goals**
- Por decidir en `align`.

## The picture

None: nothing visible changes.

## Decisions

Por tomar en `align`. Dónde vive la copia de prueba de los datos la decide Lorenzo.

## What the agent decides alone, and where it stops

Adds to the standing lists in `AGENTS.md` §Workflow Adapter; never removes a stop.

**Decides alone:** por definir en `align`.

**Stops (the piece parks for the owner):** crear o configurar cualquier cosa en Supabase, Vercel o GitHub; cualquier clave.

**Merge:** por definir en `align`.

## Acceptance criteria

Por escribir en `align`.

## Test seams

Candidatos hallados: las funciones puras de `src/lib/reglas.ts`, `src/lib/tablero.ts`, `src/lib/movimientos.ts`, `src/lib/nuevo-pedido.ts` y la traducción de `src/lib/base/traducir.ts`, con los resultados esperados de `BRIEF.md` secciones 6 y 10 como casos. No real database, no network.

## Implementation Plan

*(slice)*

## Owner checks

**Before it goes live (stops the merge):** por definir en `align`.

**After it is live:** por definir en `align`.

## Open questions

None at alignment.

## Testing Checklist

- [ ] Por escribir en `align`.

## Phase Log
<!-- append one entry per session: date, what landed (commits), what changed in the plan, owner checks for that phase -->
- 2026-12-09 — Escrito por `/flow:setup` con lo hallado en el código. Sin decisiones todavía.
