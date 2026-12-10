# Orden de la cola de bodega

> **Plan status:** 🚧 construido en `feat/whatsapp-andres` (2026-12-10), sin merge a `main` por decisión de Lorenzo.

## Qué y por qué

En «Aprobados», cada sede muestra su cola de alistamiento ya ordenada y numerada (turno 1, 2, 3…), para que
alguien de bodega sepa qué pedido trabajar y en qué orden. En clase se ve que, cuando Andrés aprueba por
WhatsApp, el pedido cae solo en su turno.

## Decisiones del dueño (Lorenzo, 2026-12-10)

Las «Reglas de bodega» que pegó Lorenzo en el chat. No salen del brief: son regla suya, como la de 3 días.

1. Entran a la cola los pedidos de crédito aprobados (y los de contado, que el prototipo no tiene), sin despachar ni cancelar.
2. Una cola por sede (Bogotá, Medellín, Cali). No se mezclan.
3. Orden: vencidos primero; después por fecha comprometida, la más cercana primero; misma fecha → mayor valor primero. Da igual contado o crédito.
4. Fecha comprometida = fecha del pedido + 72 horas. Se calcula. Vencido = ya pasó.
5. La herramienta solo ordena. Alistar, despachar, cambiar una fecha o tocar SAP lo hace Nelson.
6. Lorenzo autorizó tomar las decisiones que falten, «sin complicar mucho».

## Lo que Claude decidió (huecos de la regla)

- **«Misma fecha» = mismo día**, como recomendaba la regla. Como el prototipo no guarda fecha del pedido sino horas
  contra un corte simulado, el día es el bloque de 24 horas contado desde el corte: así el criterio de mayor valor sí se usa.
- **Fecha del pedido** = corte − `horasEsperando`. No se agrega columna nueva: faltan `72 − horasEsperando` horas.
- **Sede**: la que ya tiene el pedido (la pone quien lo crea). Sin cambio.
- **Contado, despachado, cancelado y faltante de referencia**: el prototipo no tiene esos datos; no se agregan para no
  complicar. Todos los aprobados están abiertos. El aviso de faltante y la reposición de inventario quedan fuera.
- Una sola columna con una cola por sede, no tres pestañas: la columna ya separaba por sede.
- Lógica pura en `src/lib/bodega.ts`, pruebas en `src/lib/bodega.test.ts`.

## Fases

1. ✅ Orden y turno en «Aprobados»: número de turno (rojo si vencido), «Vence en …» o «! Vencido hace …», conteo de vencidos por sede.

## Registro

- 2026-12-10 · Construido y revisado en local (tablero: colas numeradas de Bogotá y Medellín). `npm test`, lint y tipos pasan.
