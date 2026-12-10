# Qué es este proyecto

Última revisión: 2026-12-09.

## El producto

Un prototipo de curso: el tablero de aprobación de crédito de Ferremax S.A.S., una empresa ficticia que distribuye materiales eléctricos. Lo usa una sola persona, Sandra Beltrán (Administración y cartera), para ver qué pedidos a crédito esperan aprobación, a quién le toca cada uno, cuánto lleva esperando (en días y horas) y qué hay que hacer. Lo que cumple 3 días (72 horas) sin decisión se resalta en rojo: es una regla nueva del dueño del caso, no de la política de crédito (BRIEF sección 4). Fuente: [BRIEF.md](../BRIEF.md), secciones 1 a 3.

También es material de clase: los estudiantes hacen su copia del repositorio y parten de una etiqueta fija (`sesion-1`: sin base de datos; `sesion-2`: con base de datos). Fuente: [README.md](../README.md), [GUIA-SESION.md](../GUIA-SESION.md).

Todos los datos son inventados y se marcan en pantalla como «datos de ejemplo». Son 13 clientes y 13 pedidos, los 13 registros de BRIEF sección 6. El número 13 (E-013, Minera Ejemplo M, 80 horas) existe para que la marca de 3 días tenga siempre un ejemplo; entra a la base con un archivo aparte que el dueño aplica a mano ([guía](../supabase/guia-aplicar-003.md)). Mientras no lo aplique, la base y el sitio traen 12 clientes y 12 pedidos de ejemplo y ninguno de ellos sale resaltado (un pedido creado desde el prototipo con 72 horas o más sí sale resaltado, con o sin ese archivo).

## Las pantallas

| Ruta | Qué muestra | Archivo |
|---|---|---|
| `/` | El tablero: 4 columnas (Falta un dato → Aprobar → Aprobados / Rechazados). Arrastrar una tarjeta aprueba o rechaza. Filtro en la URL (`?le-toca=`). | `src/app/page.tsx`, `src/components/tablero/tablero.tsx` |
| `/pedido/[id]` | El detalle de un pedido; desde el tablero abre como ventana encima. | `src/app/pedido/[id]/page.tsx`, `src/app/@modal/(.)pedido/[id]/page.tsx` |
| `/pedido/nuevo` | El formulario «Agregar pedido». | `src/app/pedido/nuevo/page.tsx`, `src/components/tablero/nuevo-pedido.tsx` |
| `/datos` | Las 4 tablas y cómo se conectan. | `src/app/datos/page.tsx`, `src/components/datos/ver-tablas.tsx` |
| `/reglas` | De dónde sale cada decisión y qué no tiene regla escrita. | `src/app/reglas/page.tsx` |

## Lo que una persona puede cambiar

Cuatro acciones, nada más (`src/lib/acciones.ts`): aprobar o rechazar un pedido (`decidir`), marcar la cartera vencida de un cliente (`cambiarCartera`), marcar un mensaje como enviado (`marcarEnviado`) y agregar un pedido (`crearPedido`). Ninguna borra datos, salvo la limpieza de un cliente recién creado cuando su pedido no se pudo guardar.

## Lo que queda por fuera

SAP, correo, datos reales, las vistas de Marcela y los vendedores, despacho y entrega. (WhatsApp, inicio de sesión y permisos entraron el 2026-12-10.) Fuente: BRIEF sección 8. El «borrador del mensaje» es una plantilla fija (`src/lib/borrador.ts`): no llama a ningún modelo ni envía nada.

## Dónde corre

- Sitio público: https://mi-prototipo.vercel.app (Vercel; cada push a `main` publica).
- Repositorio: `Lfrancos/mi-prototipo` en GitHub, público.
- Base de datos: un proyecto de Supabase. Solo hay uno; no hay copia de prueba.

Las dos variables de la base están en Vercel desde el 2026-12-09; el sitio público lee y escribe en la misma base que el servidor local.

## Dónde está el resto

- Reglas de negocio → [BRIEF.md](../BRIEF.md) sección 4.
- Tablas, campos, candados y lo que falta en los datos → [DATOS.md](../DATOS.md).
- Cómo está construido → [architecture.md](architecture.md).
