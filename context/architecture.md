# Cómo está construido

Última revisión: 2026-12-09.

## Stack

Next.js 16.4.6 (App Router, `cacheComponents` y Turbopack en `next.config.ts`), React 19.3, TypeScript estricto, Tailwind CSS 4, componentes shadcn sobre `@base-ui/react`, `@dnd-kit/react` para arrastrar. Base de datos: Supabase (PostgreSQL) con `@supabase/supabase-js`, sin ORM. npm. Fuente: `package.json`.

## Carpetas

```
src/
  app/                 páginas y rutas (ver context/project-overview.md)
    @modal/            el detalle y el formulario como ventana encima del tablero
    error.tsx          lo que se ve si la base no responde al leer
  components/
    tablero/           el tablero, las tarjetas, el detalle, el formulario
    datos/             la página de las 4 tablas
    ui/                piezas shadcn (botón, tarjeta, diálogo…)
    tablas-de-la-base.tsx   lee las tablas en el servidor y las entrega a las pantallas
  lib/
    tablas/            los tipos de las 4 tablas y completar()
    base/              conexion.ts (cliente de Supabase) y traducir.ts (nombres de campo)
    datos.ts           lecturas, con caché
    acciones.ts        las 4 Server Actions que escriben
    memoria.ts         puente del navegador: useTablas(), useAcciones(), cambio optimista
    reglas.ts          las reglas del brief (24 h, 48 h, la marca de 3 días) y la lista PENDIENTES
    tablero.ts         en qué columna cae cada pedido y a quién le toca
    movimientos.ts     qué se puede arrastrar y a dónde
    nuevo-pedido.ts    validación del formulario
    borrador.ts        la plantilla del mensaje
    espera.ts          el texto de la espera («2 días · 52 h»); lo usan la tarjeta y el detalle
    registros-del-brief.ts   los 13 registros de BRIEF.md sección 6, caso fijo de las pruebas (la app no lo importa)
    *.test.ts          las pruebas, junto a la lógica que prueban
pruebas/preparar.mjs   prepara `npm test` (importar sin extensión y el alias `@/`)
supabase/migrations/   el esquema en SQL: 001 (tablas, candados, datos de ejemplo), 002 (permisos)
```

## Modelo de datos

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

Cuatro tablas en el esquema `public`; un esquema `privado` guarda los contadores y la función que arma los id (`U-01`, `C-013`, `E-013`, `A-001`). El detalle de campos y candados está en [DATOS.md](../DATOS.md) y en `supabase/migrations/001_primeras_tablas.sql`. Puntos que importan al programar:

- `aprobaciones.pedido_id` es único: un pedido se decide una sola vez. La base rechaza la segunda (error `23505`).
- La fecha de una decisión la pone un disparador de la base, no el código.
- Row Level Security activado sin políticas, y `anon` / `authenticated` sin permisos (migración 002): solo entra el servidor con la clave secreta.
- No hay herramienta de migraciones configurada (no existe `supabase/config.toml`): los archivos SQL se aplican a mano.
- El estado de un pedido, a quién le toca y si pasó 24 horas, 48 horas o 3 días no se guardan; se calculan.
- La marca de 3 días (`tresDias`, 72 horas o más sin decisión) sale de `clasificar()` y llega a la tarjeta por `tarjetaDe()`. Reemplaza en pantalla a la etiqueta de 24 o 48 horas; en «falta un dato» se suma. Lo que hay que hacer no sale del nombre del estado: sale de `hayQueEscribir()` y `hayQueLlamar()` (`src/lib/reglas.ts`; D-002 en [DECISIONS.md](../docs/decisions/DECISIONS.md)).
- Hasta que se aplique la migración de E-013 (fase 3 de [Días esperando](../docs/plans/dias-esperando.md)), la base trae 12 pedidos de ejemplo y el brief 13: ningún pedido de ejemplo pasa de 52 h, así que el borde rojo y la espera en rojo de la tarjeta solo los cubren las pruebas. La etiqueta «!!! +3 días» sí se puede ver sin escribir nada, en la vista previa «Así quedaría» de «Agregar pedido» (esa vista previa lleva la etiqueta, no el borde). Un pedido creado desde el prototipo con 72 horas o más sale resaltado en el tablero.

## Cómo fluye una lectura

1. `src/app/layout.tsx` monta `TablasDeLaBase` (`src/components/tablas-de-la-base.tsx`), que corre en el servidor.
2. Llama a `leerTablas()` (`src/lib/datos.ts`): lee las 4 tablas con `base()` y las pasa por `desdeBase` (`src/lib/base/traducir.ts`). El resultado queda en caché (`"use cache"`, etiqueta `tablas`).
3. Las tablas llegan al navegador por `<ProveedorTablas>` (`src/lib/memoria.ts`). Las pantallas las leen con `useTablas()`.
4. Las pantallas cruzan tablas con `completar()` (`src/lib/tablas/index.ts`) y calculan columna, responsable y estado con `src/lib/tablero.ts` y `src/lib/reglas.ts`.

Por el `"use cache"`, `npm run build` también lee la base al compilar.

## Cómo fluye una escritura

1. La pantalla llama a una acción de `useAcciones()` (`src/lib/memoria.ts`), que muestra el cambio de una vez (optimista) y marca el pedido como «guardando».
2. La Server Action correspondiente de `src/lib/acciones.ts` corre en el servidor. `decidir` vuelve a leer la base sin caché y revisa las reglas con `puedeMover()` antes de escribir.
3. Escribe con `base()` y `haciaBase`. Si la base rechaza, `mensajeDe()` traduce el código de error a una frase.
4. Devuelve `Resultado` y limpia la caché con `updateTag("tablas")`. Si falló, el cambio optimista se deshace solo.

## Variables de entorno

`SUPABASE_URL` y `SUPABASE_SECRET_KEY`, leídas solo en `src/lib/base/conexion.ts`. Sin ellas `base()` lanza un error.

## Lo que se sabe que falta

- Las pruebas automáticas apenas empiezan: `npm test` cubre el texto de la espera (`src/lib/espera.test.ts`), la marca de 3 días con las marcas de 24 y 48 horas (`src/lib/reglas.test.ts`) y el tablero con los 13 registros del brief (`src/lib/tablero.test.ts`). A quién le toca cada excepción solo se prueba por esos 13 registros; los movimientos, el formulario y el borrador todavía no tienen pruebas.
- «Agregar pedido» con cliente nuevo guarda en dos pasos, no en una sola operación ([DATOS.md](../DATOS.md), «Lo que falta»).
- Los nombres y roles de las personas están dos veces: tabla `usuarios` y `PERSONAS` en `src/lib/tablero.ts` (DATOS.md, pregunta 1).
