# mi-prototipo · reglas para agentes

Prototipo de un curso: el tablero de aprobación de crédito de Ferremax (empresa ficticia). Lee [BRIEF.md](BRIEF.md) antes de cualquier cambio: es el contexto y la única fuente de reglas de negocio.

## El stack

- Next.js 16.4.6 (App Router, `cacheComponents`, Turbopack), React 19.3, TypeScript estricto. Fuente: `package.json`, `next.config.ts`, `tsconfig.json`.
- Tailwind CSS 4 y componentes shadcn sobre `@base-ui/react` (`src/components/ui/`, `components.json`). Arrastrar y soltar con `@dnd-kit/react`.
- Base de datos: Supabase (PostgreSQL) con `@supabase/supabase-js`, sin ORM. Esquema en SQL a mano: `supabase/migrations/`.
- npm (hay `package-lock.json`). Node 20 o más nuevo para abrir la app (README); `npm test` pide Node 22.18 o más nuevo. En esta máquina, Node 24.
- Alias de importación: `@/*` → `src/*`.

## Comandos

| Para qué | Comando |
|---|---|
| Instalar | `npm install` |
| Servidor local | `npm run dev` (http://localhost:3000; **escribe en la base real**, ver «Despliegue») |
| Estilo | `npm run lint` |
| Tipos | `npx tsc --noEmit` (no hay script; pasa en limpio) |
| Compilar | `npm run build` (**lee la base real** al compilar: `leerTablas()` usa `"use cache"`) |
| Pruebas | `npm test` (`node --test`, sin base y sin red; pide Node 22.18 o más nuevo). Un solo archivo: `node --import ./pruebas/preparar.mjs --test src/lib/espera.test.ts` |
| WhatsApp | `npm run whatsapp` (el programa de `whatsapp/programa.ts`; **manda mensajes reales** desde el celular conectado y escribe en la base real). Una sola copia prendida a la vez. |

## Reglas críticas

1. **No inventes reglas de negocio.** Solo valen las de `BRIEF.md` sección 4. Tres no salen de los documentos de la empresa, las decidió el dueño: la marca de 3 días (72 horas), del 2026-12-09 (el brief y `/reglas` dicen su origen y así debe seguir; `TRES_DIAS` en `src/lib/reglas.ts`), que Andrés decida por WhatsApp, del 2026-12-10 (`docs/plans/whatsapp-andres.md`, `src/lib/whatsapp.ts`), y el orden de la cola de bodega, del 2026-12-10 (`docs/plans/orden-bodega.md`, `src/lib/bodega.ts`). Lo que el brief marca «SIN REGLA ESCRITA» o «SUPUESTO» se muestra en pantalla como pendiente (`PENDIENTES` en `src/lib/reglas.ts`, página `/reglas`).
2. **La base solo se toca desde el servidor.** La conexión es `base()` en `src/lib/base/conexion.ts` (`server-only`). Se lee en `src/lib/datos.ts` (que usa `src/lib/base/leer.ts`) y se escribe solo con las Server Actions de `src/lib/acciones.ts`. Única excepción: el programa de WhatsApp (`whatsapp/programa.ts`), que corre fuera de Next, guarda la decisión de Andrés y marca los avisos, con la misma conexión, traducción y reglas, y luego llama `/api/refrescar` (D-003). Nunca un cliente de Supabase en un componente `"use client"`.
3. **Los nombres se traducen en un solo lugar.** snake_case (base) ↔ camelCase (código) solo en `src/lib/base/traducir.ts` (`desdeBase`, `haciaBase`). Se usa en `src/lib/datos.ts` y `src/lib/acciones.ts`.
4. **Un dato vive en una sola tabla.** Para juntar tablas se usa `completar()` de `src/lib/tablas/index.ts` (lo usan `src/lib/datos.ts` y `src/lib/acciones.ts`). El estado de un pedido, a quién le toca y la marca de 3 días no se guardan: se calculan con `src/lib/reglas.ts` y `src/lib/tablero.ts`. Qué hay que hacer con un pedido (escribir, llamar) sale de `hayQueEscribir()` y `hayQueLlamar()` de `src/lib/reglas.ts`, nunca del nombre del estado (D-002 en `docs/decisions/DECISIONS.md`). Esas dos solo miran las horas y el valor: valen para un pedido sin decisión y al que no le falta un dato, y quien las llama lo revisa antes (`tarjetaDe()`, el detalle del pedido). Qué pasa a las 24 horas con un pedido al que le falta un dato sigue sin regla escrita.
5. **El servidor no confía en la pantalla.** Una acción que decide vuelve a leer la base y revisa las mismas reglas (`decidir()` en `src/lib/acciones.ts` llama a `puedeMover()` de `src/lib/movimientos.ts`).
6. **Toda acción devuelve `Resultado`** (`{ ok: true }` o `{ ok: false, mensaje }`, con el mensaje en palabras para la persona) y limpia la caché con `updateTag(ETIQUETA_TABLAS)`. Ver las cuatro acciones de `src/lib/acciones.ts`.
7. **Los id y la fecha de una decisión los pone la base**, no el código (`privado.nuevo_id`, disparador `aprobaciones_fecha` en `supabase/migrations/001_primeras_tablas.sql`).
8. **La lógica de negocio es pura, sin React:** `src/lib/reglas.ts`, `src/lib/tablero.ts`, `src/lib/movimientos.ts`, `src/lib/nuevo-pedido.ts`, `src/lib/borrador.ts`, `src/lib/espera.ts`, `src/lib/whatsapp.ts`, `src/lib/bodega.ts`. En la tarjeta del tablero y en el detalle del pedido, el texto de la espera («2 días · 52 h») lo arma solo `textoEspera()` de `src/lib/espera.ts`. El borrador del mensaje y la tabla de `/datos` siguen en horas, a propósito (D-001 en `docs/decisions/DECISIONS.md`).
9. **Pantalla:** un estado nunca va solo en color (símbolo y palabra); quién decide se marca con forma: ■ Regla, ◆ IA, ● Humano (`src/components/tablero/marcas.tsx`, BRIEF sección 4 «Design system»). Todo el texto en español. Los datos se marcan como «datos de ejemplo».
10. Sin `localStorage` y sin otros sistemas externos (BRIEF sección 8), salvo WhatsApp a través de `whatsapp/programa.ts` (Baileys, conexión no oficial). La sesión de WhatsApp (`.whatsapp-sesion/`) son las llaves del número de Lorenzo: nunca va a git, a la base ni al chat.

## Variables de entorno (solo nombres)

- `SUPABASE_URL`, `SUPABASE_SECRET_KEY`: la conexión a la base. Se leen en `src/lib/base/conexion.ts`. Viven en `.env.local` (ignorado por git). No hay `.env.example`.
- Opcionales, solo para `npm run whatsapp`: `WHATSAPP_SESION_DIR` (por defecto `.whatsapp-sesion`) y `WHATSAPP_REFRESCAR` (a qué apps avisar, separadas por coma; por defecto `http://localhost:3000` y https://mi-prototipo.vercel.app).

## Pruebas

`npm test` corre las pruebas con el ejecutor que trae Node (`node --test`), sin dependencia instalada. Las pruebas viven junto a la lógica pura, en `src/lib/*.test.ts`, y nunca tocan la base ni la red. `pruebas/preparar.mjs` le enseña a Node a importar sin extensión y el alias `@/`. Hoy hay seis archivos: `src/lib/bodega.test.ts`, `src/lib/permisos.test.ts`, `src/lib/espera.test.ts`, `src/lib/reglas.test.ts`, `src/lib/tablero.test.ts` y `src/lib/whatsapp.test.ts`. Los 13 registros de `BRIEF.md` sección 6 están copiados como caso fijo en `src/lib/registros-del-brief.ts`, que solo usan las pruebas; si la tabla del brief cambia, ese archivo cambia con ella. Sin tocar la base se pueden correr `npm test`, `npm run lint` y `npx tsc --noEmit` (los tres pasan, 2026-12-09). La prueba manual del producto está en `BRIEF.md` sección 10.

## Despliegue

- Vercel, proyecto `mi-prototipo`, conectado al repositorio de GitHub. Cada push a `main` compila y publica en https://mi-prototipo.vercel.app. No hay `vercel.json` ni CI propio (`.github/` no existe). `main` no tiene protección.
- Las dos variables de la base están en Vercel desde el 2026-12-09 (las agregó el dueño). Antes de eso toda compilación fallaba: `npm run build` lee la base al compilar. `SUPABASE_SECRET_KEY` está solo en producción: las vistas previas de Vercel (una por PR) no la tienen y su compilación falla. Esa revisión en rojo no dice nada del cambio; no la tomes como puerta hasta que exista una base de prueba para las vistas previas.
- Solo se encontró una base de datos (la de `.env.local`). No hay base de prueba, ni script de datos de prueba aparte de las migraciones 001 (12 clientes y 12 pedidos de ejemplo) y 003 (el ejemplo 13: C-013 y E-013). La 003 la aplica el dueño a mano (`supabase/guia-aplicar-003.md`); si está aplicada o no solo se ve en la base (leyendo `/datos`).
- Las etiquetas `sesion-1` y `sesion-2` son el punto de partida de los estudiantes (README). No se mueven ni se borran.

## Zonas sensibles

Ver «Sensitive areas» dentro del Workflow Adapter, abajo.

## Qué leer según la tarea

| Tarea | Lee |
|---|---|
| Cualquier cambio | [BRIEF.md](BRIEF.md) |
| Entender el producto y sus pantallas | [context/project-overview.md](context/project-overview.md) |
| Cómo fluye un dato, dónde va cada cosa | [context/architecture.md](context/architecture.md) |
| Tablas, campos, candados, lo que falta en los datos | [DATOS.md](DATOS.md) |
| Qué hay por hacer | [docs/plans/README.md](docs/plans/README.md) |
| Algo que parece un error pero es a propósito | [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md) |

## Workflow Adapter

<!-- flow adapter v1. Written by /flow:setup from what it found in this
repository. Edit any line by hand; the workflow skills read this section
first and follow it over their own defaults. A line marked (assumed) was
not found in the code: check it. -->

- **Talking to the owner:** plain, everyday language in every chat
  message, in the owner's language (Spanish). No jargon, file paths or
  commands unless they ask for the technical detail. Explain what
  something is for before asking them to decide or do it. One question
  at a time, numbered, with a recommendation and what happens if he says
  yes. Files written into the repository stay precise.
- **Language:** Spanish for everything written into the repo (docs,
  comments, commits, screen text). Chat is in Spanish.
- **Owner:** Lorenzo Franco Serna. Ask business, user-visible, money,
  risk and data questions, by parking; decide technical choices alone
  and record the reason in one line.
- **Base branch:** `main`.
- **Board:** `docs/plans/README.md` (Now / To try / Next / Loose ends /
  Parked / Done). Now is the ordered queue. Every plan has a row there and
  a `> **Plan status:**` line kept in sync.
- **Plans:** `docs/plans/<slug>.md`, using the plan template at the bottom
  of the board. Phases inside the plan are the tickets. Finished plans move
  to `docs/plans/done/` keeping their filename.
- **Branches and commits:** `feat/<slug>` or `fix/<slug>` from the base
  branch; one commit per phase; a plan alone goes on `docs/<slug>`.
  Commit style: one sentence in Spanish, capitalised, no conventional
  prefix; an optional area prefix with a colon (`README: …`,
  `Base de datos: …`, `Flow: …`). Body in Spanish when it needs one.
- **Commands:**
  - Install: `npm install`
  - Tests: `npm test` (Node's built-in runner, no dependency; single
    file: `node --import ./pruebas/preparar.mjs --test <file>`)
  - Lint: `npm run lint`
  - Typecheck: `npx tsc --noEmit`
  - Build: `npm run build` — reads the real database at build time and
    needs `SUPABASE_URL` and `SUPABASE_SECRET_KEY`; do not run it as a
    routine gate until a test database exists.
  - Docs check: none: check changed links by hand
- **Tests:** `src/lib/*.test.ts`, next to the pure logic in
  `src/lib/` (`reglas.ts`, `tablero.ts`, `movimientos.ts`,
  `nuevo-pedido.ts`, `borrador.ts`, `espera.ts`); `espera.test.ts`,
  `reglas.test.ts` and `tablero.test.ts` exist so far. Use the expected
  results of `BRIEF.md` sections 6 and 10 as cases; the 13 records of
  section 6 are the fixed fixture in `src/lib/registros-del-brief.ts`. Seams: the pure functions above
  and the translation in `src/lib/base/traducir.ts`. That last seam has
  no test yet and `npm test` cannot load it as it stands: the file
  imports `server-only`, which throws outside Next. Its first test must
  solve that inside the runner (assumed: `node --conditions=react-server`),
  never by removing the import. Tests never touch a real database or the
  network.
- **Real-app checks:** Not available: real-app criteria are BLOCKED
  until a safe environment exists. `npm run dev` (http://localhost:3000,
  login with email and password since 2026-12-10, `docs/plans/permisos.md`) uses the only database found, the one in
  `.env.local`: not safe, assume production. Reading pages there is
  acceptable; never click anything that writes (approve, reject, add
  order, cartera switch, mark sent).
- **Evidence:** `docs/testing/reports/<date>-<slug>-<step>.md`.
- **Living docs:** `context/<area>.md` say how each area works today
  (`context/project-overview.md`, `context/architecture.md`). The data
  model lives in `DATOS.md` and business rules in `BRIEF.md`; they are
  not copied. A change that makes a line there or in this file false
  fixes that line in the same PR.
- **Decision log:** `docs/decisions/DECISIONS.md`, append-only, one entry
  per durable decision.
- **Review triage log:** `REVIEW_TRIAGE_LOG.md`.
- **Merging:** Claude merges. Three things stop a merge and nothing
  else: a red gate (tests, verify, review, CI), which Claude fixes
  without asking; something only the owner can do or see that is still
  open (a key to add, an unanswered question, a "Before it goes live"
  check the plan names); and no go-ahead yet. The go-ahead is the plan's
  `**Merge:**` line, set in the interview, or the owner saying "merge"
  in the chat.
- **What a merge does here:** merging into `main` makes Vercel build and
  publish to https://mi-prototipo.vercel.app within minutes, for anyone
  with the link. A failed build leaves the previous version live. Tags
  `sesion-1` and `sesion-2` are fixed student starting points and are
  never moved.
- **Production check:** the newest Vercel deployment of project
  `mi-prototipo` for the merged commit must be READY, and
  https://mi-prototipo.vercel.app must answer 200. (As of 2026-12-09 the
  first deployment with the database variables set was this change.)
- **Questions to the owner:** only where the answer changes something
  and the owner can judge it: what users see, a business rule, money,
  risk to real data, a sensitive area, a look before something goes
  live. Never a technical choice. Each one says in plain words what is
  being decided, what could go wrong, and what Claude recommends.

### Sensitive areas

Places where a mistake costs money, locks people out or loses data. The
interview asks about them once, in plain words, before anything is
built: what will be touched, what could go wrong, whether Claude may
build it, and whether Claude may merge it alone or the owner looks
first. The answer is a dated Decision in the plan. Nothing here is built
without that Decision, and nobody is asked a second time at the merge.

- **Database schema and migrations:** `supabase/migrations/`. Plain SQL
  applied by hand to the only database; 001 also loads the sample rows
  and 003 adds the thirteenth (C-013, E-013; owner guide:
  `supabase/guia-aplicar-003.md`).
  A wrong migration loses or corrupts the data everyone sees. Never run
  one; never edit an applied one (add a new numbered file).
- **Writes to the database:** `src/lib/acciones.ts` (the only code that
  writes; `crearPedido` also deletes a client row on failure) and
  `src/lib/base/traducir.ts` (`haciaBase`). A credit decision is a
  record of who approved what and when: nothing is deleted (`DATOS.md`,
  «en este sistema no se borra, se marca»).
- **Secrets and the connection:** `src/lib/base/conexion.ts`,
  `.env.local`. The secret key has full access (service role); it must
  never reach the browser, a log, a commit or the chat.
- **Database permissions:** `supabase/migrations/002_permisos_servidor.sql`
  and the row level security block of 001. Loosening them opens the
  tables to anyone with the public URL.
- **Business rules:** `src/lib/reglas.ts`, `src/lib/movimientos.ts`,
  `src/lib/tablero.ts`. They decide who may approve; they change only
  when `BRIEF.md` changes.
- **Student starting points:** tags `sesion-1`, `sesion-2` and the
  README steps that name them. Students fork from them.
- **WhatsApp:** `whatsapp/programa.ts` and `.whatsapp-sesion/` (git
  ignores it). It sends real messages from Lorenzo's own number and writes
  Andrés's decision to the database. A bug can message the wrong people or
  get the number blocked. Owner's approval: `docs/plans/whatsapp-andres.md`,
  2026-12-10. Never commit or print the session.
- **Login and permissions:** `src/lib/sesion.ts` (signed session cookie,
  password checked by Supabase Auth), `src/proxy.ts`, `src/lib/permisos.ts`,
  `usuarios.permisos` and the pages behind `<Puerta>`. A bug shows credit
  data to bodega or a client, or locks people out. Owner's approval:
  `docs/plans/permisos.md`, 2026-12-10. Never ask for or print a password.
- Not present in this prototype (BRIEF section 8): payments, email,
  webhooks, scheduled jobs.

### What the agent decides alone, and where it stops

A plan's own interview can add to these lists, never remove a stop.

**Decides alone and writes down the reason**

- Every technical choice: how to build it, file layout, naming, test
  structure and seams, which fix after a failed verify.
- The phase list. The owner can change it afterwards.
- Branch names, commit messages, one commit per phase.
- Merging a piece once its gates pass and its go-ahead exists.
- The triage class of each review finding.
- Missing test data in the test environment, added through a seed script
  or through the app as a test account.

**Stops: the piece parks and waits for the owner**

- A product question: what users see, a business rule, money, risk, data,
  scope, or a change to something the owner decided in the plan. The agent
  writes its recommendation and never acts on it.
- A rule the brief does not bring («SIN REGLA ESCRITA»): shown on screen
  as pending, never invented.
- Any credential, token or env value. The agent never asks for a value in
  chat and never prints one.
- Actions in an external service account (hosting, database, payments,
  email, GitHub settings).
- Anything that deletes or rewrites data, in any database.
- A new dependency the plan did not name (asked once per plan).
- Closing a piece with a BLOCKED criterion: needs the owner's written yes.
- Building in a sensitive area without the owner's dated approval in the plan.
- A "Before it goes live" check the plan names: the owner looks, then
  Claude merges.

### Ready for /drive

What Claude needs to do the whole job alone with `/drive`.

- A test database separate from production: **missing.** Only one
  database was found (`.env.local`; no second env file, no local
  Supabase config). Needs a second Supabase project or branch with
  migrations 001, 002 and 003 applied; where it lives is the owner's decision.
- A way for the agent to log in without real credentials (test accounts):
  **missing** since 2026-12-10: the app has login (Supabase Auth) and no
  test accounts exist. Local checks can read pages with a session cookie
  signed by the server's own key, never printed.
- A safe place to run the app (a local test server or preview deployments):
  **missing.** `npm run dev` (`.claude/launch.json`) writes to the only
  database. Vercel preview deployments (assumed: on by default for
  pushed branches; none exists yet) would use the same database unless
  given their own variables.
- CI that runs tests, lint and build on every PR: **missing.** No
  `.github/`; `npm test` exists but nothing runs it on a PR. The only
  automatic check is the Vercel
  build, and its last run failed.

Plan: `docs/plans/drive-readiness.md`.
