# Guía de la sesión: de prototipo a base de datos

Para quien dirige la sesión. El repositorio es el punto de partida.

**Antes de la sesión:** cada persona sigue «Cómo tenerlo en tu computador» en el [README](README.md): hace su fork, lo clona y lo abre con `npm install` y `npm run dev`. Pídanlo con tiempo: instalar Node y Git es lo que más se demora.

## Objetivo

Que la gente entienda tres cosas:

1. Un prototipo olvida todo al recargar. Una base de datos no.
2. Los datos viven en tablas, y cada dato vive en una sola tabla.
3. Las tablas se conectan por el id, y esas conexiones son las que permiten armar tableros para decidir.

## Paso 1. El prototipo olvida

1. Abran el **Tablero**.
2. Arrastren una tarjeta de «Aprobar» a «Aprobados».
3. Recarguen la página (F5).

La tarjeta volvió a donde estaba. Pregunta para el grupo: **¿dónde estaba guardado que la aprobaron?**

Respuesta: en la memoria de la página. Al recargar, se borra. Lo dice arriba a la derecha: «Prototipo · sin base de datos».

## Paso 2. Dónde viven los datos

1. Abran **Datos** en el menú.
2. Miren el diagrama: 4 cajas, 4 tablas.

| Tabla | Una fila es… |
|---|---|
| `usuarios` | una persona que decide |
| `clientes` | un cliente |
| `pedidos` | un pedido a crédito |
| `aprobaciones` | una decisión: alguien aprobó o rechazó un pedido |

Ejercicio: **¿en qué tabla está el cupo de un cliente?** En `clientes`, no en `pedidos`. Si un cliente tiene 3 pedidos, el cupo se escribe una sola vez.

## Paso 3. Ver una fila nueva

1. Vuelvan al **Tablero** y aprueben un pedido arrastrándolo.
2. Vayan a **Datos** → `aprobaciones`.

Apareció una fila en verde: qué pedido, quién lo aprobó (`U-01`, Sandra) y cuándo. Hagan clic en el `pedidoId` y en el `usuarioId`: los lleva a la fila de la otra tabla. Eso es una conexión.

Recarguen. La fila desaparece.

## Paso 4. Las conexiones cambian decisiones

1. En el Tablero, «+ Agregar pedido».
2. En «Prueba rápida», elijan **«Otro pedido de Industria Ejemplo E»**.

Este cliente ya existe: el formulario trae su cupo, plazo y NIT desde la tabla `clientes`. Nadie los vuelve a escribir. La vista previa dice que le toca a Andrés, porque el pedido nuevo suma con el otro pedido del mismo cliente (E-005) y se pasan del cupo.

3. Créenlo y abran **Datos**: hay una fila nueva en `pedidos` que apunta a `C-005`.

Otra prueba: abran un pedido y cambien «Cartera vencida». Ese dato es del **cliente**, así que cambia la fila en `clientes` y afecta a todos sus pedidos.

## Paso 5. Montar la base de datos

Lo que cambia en el código:

| Archivo | Hoy | Con base de datos |
|---|---|---|
| `src/lib/tablas/*.ts` | Datos de ejemplo escritos a mano | Las mismas columnas, como tablas de verdad |
| `src/lib/memoria.ts` | Los cambios se guardan en la memoria de la página | Cada acción escribe en la base de datos |
| `src/lib/datos.ts` | Lee los archivos de ejemplo | Lee la base de datos |

Las pantallas y las reglas no cambian. Repitan el Paso 1: ahora, al recargar, la tarjeta se queda en «Aprobados».

## Paso 6. Tableros para decidir

Al final de **Datos** hay preguntas que solo se responden cruzando tablas. Por ejemplo:

- ¿Cuánto se demora cada persona en decidir? → `pedidos` + `aprobaciones` + `usuarios`
- ¿Qué clientes viven pasados de su cupo? → `clientes` + `pedidos`

En el prototipo no se pueden construir: las aprobaciones se borran al recargar y no hay historia que mirar. Con la base de datos, sí.

## Si algo se rompe

Recarguen la página. Todo vuelve al inicio.
