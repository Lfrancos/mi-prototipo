// La cola de alistamiento de cada sede: en qué orden trabaja bodega los pedidos aprobados.
// Lógica pura, sin React. Lo usa la columna «Aprobados» del tablero.
//
// Regla del dueño, 2026-12-10 («Reglas de bodega», docs/plans/orden-bodega.md). No sale del brief:
//   1. Vencidos primero.
//   2. Después, por fecha comprometida, de la más cercana a la más lejana.
//   3. Misma fecha (mismo día) → primero el de mayor valor.
//   4. Da igual contado o crédito (en el prototipo todos son de crédito).
// Fecha comprometida = fecha del pedido + 72 horas (la promesa del Ops Charter). Se calcula, nadie la escribe.
//
// El prototipo no guarda la fecha del pedido: guarda las horas que lleva (horasEsperando), contra una fecha
// de corte simulada. Así que todo se mide en horas desde el corte: faltan 72 − horasEsperando para la fecha
// comprometida. «Mismo día» = el mismo bloque de 24 horas contado desde el corte (Decisión técnica en el plan).
// La herramienta solo ordena: alistar, despachar o cambiar una fecha lo hace Nelson (regla 7).

import type { Sede } from "./tablas"

export const PROMESA_HORAS = 72
const HORAS_DEL_DIA = 24

type ConPedido = { pedido: { id: string; sede: Sede; valor: number; horasEsperando: number } }

export type Turno<T> = {
  tarjeta: T
  /** 1, 2, 3…: en ese orden lo alista bodega. */
  turno: number
  vencido: boolean
  /** Horas que faltan para la fecha comprometida (negativo = ya pasó). */
  horasParaVencer: number
  /** Lo que se muestra: «Vence en 20 h», «Vencido hace 1 día · 30 h». */
  texto: string
}

export function horasParaVencer(horasEsperando: number) {
  return PROMESA_HORAS - horasEsperando
}

/** El día de la fecha comprometida, contado desde el corte: 0 = hoy, 1 = mañana, −1 = ayer. */
function diaComprometido(horasEsperando: number) {
  return Math.floor(horasParaVencer(horasEsperando) / HORAS_DEL_DIA)
}

export function textoVence(horasEsperando: number): string {
  const faltan = horasParaVencer(horasEsperando)
  if (faltan > 0) return faltan < HORAS_DEL_DIA ? `Vence en ${faltan} h` : `Vence en ${diasYHoras(faltan)}`
  if (faltan === 0) return "Vence ahora"
  return `Vencido hace ${diasYHoras(-faltan)}`
}

function diasYHoras(horas: number) {
  const dias = Math.floor(horas / HORAS_DEL_DIA)
  if (dias < 1) return `${horas} h`
  return `${dias} ${dias === 1 ? "día" : "días"} · ${horas} h`
}

/** Las reglas 1 a 3. Un vencido siempre tiene un día anterior a uno sin vencer, así que la 1 sale sola de la 2. */
export function ordenBodega(a: ConPedido, b: ConPedido) {
  const vencidoA = horasParaVencer(a.pedido.horasEsperando) <= 0
  const vencidoB = horasParaVencer(b.pedido.horasEsperando) <= 0
  if (vencidoA !== vencidoB) return vencidoA ? -1 : 1
  const dia = diaComprometido(a.pedido.horasEsperando) - diaComprometido(b.pedido.horasEsperando)
  if (dia !== 0) return dia
  const valor = b.pedido.valor - a.pedido.valor
  if (valor !== 0) return valor
  return a.pedido.id.localeCompare(b.pedido.id) // empate total: un orden fijo, para que no salte
}

/** La cola de una sede, ya ordenada y numerada. */
export function colaDeBodega<T extends ConPedido>(tarjetas: T[], sede: Sede): Turno<T>[] {
  return tarjetas
    .filter((t) => t.pedido.sede === sede)
    .sort(ordenBodega)
    .map((tarjeta, i) => ({
      tarjeta,
      turno: i + 1,
      vencido: horasParaVencer(tarjeta.pedido.horasEsperando) <= 0,
      horasParaVencer: horasParaVencer(tarjeta.pedido.horasEsperando),
      texto: textoVence(tarjeta.pedido.horasEsperando),
    }))
}
