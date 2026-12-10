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
    base/              conexion.ts (cliente de Supabase), traducir.ts (nombres de campo) y leer.ts (lecturas sin caché)
    datos.ts           lecturas, con caché
    acciones.ts        las Server Actions que escriben (las 4 del tablero y las 2 de WhatsApp)
    whatsapp.ts        el texto del WhatsApp a Andrés y cómo se entiende su respuesta
    memoria.ts         puente del navegador: useTablas(), useAcciones(), cambio optimista
    reglas.ts          las reglas del brief (24 h, 48 h, la marca de 3 días) y la lista PENDIENTES
    tablero.ts         en qué columna cae cada pedido y a quién le toca
    movimientos.ts     qué se puede arrastrar y a dónde
    nuevo-pedido.ts    validación del formulario
    borrador.ts        la plantilla del mensaje
    espera.ts          el texto de la espera («2 días · 52 h»); lo usan la tarjeta y el detalle
    registros-del-brief.ts   los 13 registros de BRIEF.md sección 6, caso fijo de las pruebas (la app no lo importa)
    *.test.ts          las pruebas, junto a la lógica que prueban
pruebas/preparar.mjs   prepara `npm test` y `npm run whatsapp` (importar sin extensión y el alias `@/`)
whatsapp/programa.ts   el programa de WhatsApp (Baileys): manda los avisos y lee la respuesta de Andrés
supabase/migrations/   el esquema en SQL: 001 (tablas, candados, 12 clientes y 12 pedidos de ejemplo), 002 (permisos), 003 (el ejemplo 13: cliente C-013 y pedido E-013), 004 (WhatsApp: celular, avisos, aprobaciones.via, whatsapp_estado)
supabase/guia-aplicar-003.md   la guía para que el dueño aplique la 003 a mano en Supabase
```

## Modelo de datos

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

Cuatro tablas en el esquema `public`; un esquema `privado` guarda los contadores y la función que arma los id (con la forma `U-01`, `C-014`, `E-014`, `A-001`; el siguiente número sale del contador: C-013 y E-013 antes de aplicar la 003, C-014 y E-014 después). El detalle de campos y candados está en [DATOS.md](../DATOS.md) y en `supabase/migrations/001_primeras_tablas.sql`. Puntos que importan al programar:

- `aprobaciones.pedido_id` es único: un pedido se decide una sola vez. La base rechaza la segunda (error `23505`).
- La fecha de una decisión la pone un disparador de la base, no el código.
- Row Level Security activado sin políticas, y `anon` / `authenticated` sin permisos (migración 002): solo entra el servidor con la clave secreta.
- No hay herramienta de migraciones configurada (no existe `supabase/config.toml`): los archivos SQL se aplican a mano, en orden. Nada en el repositorio dice cuáles están aplicados en la base; eso solo se ve en la base misma (por ejemplo, leyendo `/datos`).
- Los datos de ejemplo son 13 clientes y 13 pedidos, los mismos 13 registros de `BRIEF.md` sección 6: 12 los carga la 001 y el número 13 (C-013 «Minera Ejemplo M», E-013, 80 h) lo agrega `supabase/migrations/003_ejemplo_e_013.sql`. La 003 solo agrega esas dos filas (`on conflict do nothing`) y sube los contadores de clientes y pedidos a 13 sin retrocederlos, todo dentro de un solo bloque `do`: antes de escribir revisa que C-013 y E-013 no los use otro dato, después de escribir revisa que las dos filas del ejemplo sí estén, y si alguna revisión falla se detiene sin cambiar nada. Los contadores van de últimos en el bloque, porque un contador que avanzó no se devuelve.
- El estado de un pedido, a quién le toca y si pasó 24 horas, 48 horas o 3 días no se guardan; se calculan.
- La marca de 3 días (`tresDias`, 72 horas o más sin decisión) sale de `clasificar()` y llega a la tarjeta por `tarjetaDe()`. Reemplaza en pantalla a la etiqueta de 24 o 48 horas; en «falta un dato» se suma. Lo que hay que hacer no sale del nombre del estado: sale de `hayQueEscribir()` y `hayQueLlamar()` (`src/lib/reglas.ts`; D-002 en [DECISIONS.md](../docs/decisions/DECISIONS.md)).
- E-013 es el único pedido de ejemplo que cumple 72 horas: con la 003 aplicada es la única tarjeta resaltada del tablero (borde rojo, «!!! +3 días», «3 días · 80 h»), la primera del grupo de Andrés Molina. La 003 la aplica el dueño a mano después de publicar ([guía](../supabase/guia-aplicar-003.md); [Días esperando](../docs/plans/done/dias-esperando.md), Decisión 8): mientras no esté aplicada, la base trae 12 pedidos de ejemplo, ninguno pasa de 52 h y el borde rojo solo lo cubren las pruebas. La etiqueta «!!! +3 días» también se ve sin escribir nada en la vista previa «Así quedaría» de «Agregar pedido» (esa vista previa lleva la etiqueta, no el borde). Un pedido creado desde el prototipo con 72 horas o más sale resaltado igual.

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

## Cómo fluye un WhatsApp (desde el 2026-12-10)

Plan: `docs/plans/whatsapp-andres.md`. Lógica pura: `src/lib/whatsapp.ts` (texto del mensaje, cómo se entiende la respuesta, celular).

1. Un pedido que le toca a Andrés se crea (`crearPedido`) o Sandra pulsa «Pedirle la decisión a Andrés por WhatsApp» (`avisarAndres`). La acción deja una fila `pendiente` en `avisos` con el texto ya armado.
2. El programa `whatsapp/programa.ts` (`npm run whatsapp`, en el computador; corre con Node y `--conditions=react-server` para poder importar el código de `src/lib/base/`) busca pendientes cada 3 s y los manda con Baileys al `usuarios.celular` de Andrés.
3. Cuando ese celular responde, el programa entiende 1/2, vuelve a leer la base, revisa `sePuedePedirAAndres()` y agrega la fila en `aprobaciones` con `via = 'whatsapp'` (D-003). Le contesta a Andrés y llama `POST /api/refrescar`, que limpia la caché `tablas`.
4. `RefrescoSolo` (`src/components/refresco-solo.tsx`, en el layout) pide la página de nuevo cada 4 s: la tarjeta cambia sola. La pantalla `/whatsapp` muestra el celular de Andrés, si el programa está prendido (latido en `whatsapp_estado`) y los últimos avisos.

## Variables de entorno

`SUPABASE_URL` y `SUPABASE_SECRET_KEY`, leídas solo en `src/lib/base/conexion.ts`. Sin ellas `base()` lanza un error. El programa de WhatsApp acepta además `WHATSAPP_SESION_DIR` y `WHATSAPP_REFRESCAR` (opcionales).

## Lo que se sabe que falta

- Las pruebas automáticas apenas empiezan: `npm test` cubre el texto de la espera (`src/lib/espera.test.ts`), la marca de 3 días con las marcas de 24 y 48 horas (`src/lib/reglas.test.ts`) y el tablero con los 13 registros del brief (`src/lib/tablero.test.ts`). A quién le toca cada excepción solo se prueba por esos 13 registros; los movimientos, el formulario y el borrador todavía no tienen pruebas.
- «Agregar pedido» con cliente nuevo guarda en dos pasos, no en una sola operación ([DATOS.md](../DATOS.md), «Lo que falta»).
- Los nombres y roles de las personas están dos veces: tabla `usuarios` y `PERSONAS` en `src/lib/tablero.ts` (DATOS.md, pregunta 1).
