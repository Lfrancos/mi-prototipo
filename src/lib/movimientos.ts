// Qué se puede arrastrar y a dónde. Lógica pura, sin React.
// El tablero no deja hacer con el mouse nada que la política no permita:
// la columna de un pedido la decide una regla; lo único que mueve una persona es aprobar o rechazar.

import type { Decision } from "./tablas"
import { datosQueFaltan, type ColumnaId, type Tarjeta } from "./tablero"

export type Movimiento =
  | { ok: true; decision: Decision }
  | { ok: false; motivo: string }

/** Quien mira el prototipo es Sandra Beltrán. */
export function puedeMover(t: Tarjeta, destino: ColumnaId): Movimiento {
  if (t.columna === destino) return { ok: false, motivo: "Ya está en esta columna." }

  if (t.columna === "aprobado") return { ok: false, motivo: "Ya está aprobado y en la cola de alistamiento." }
  if (t.columna === "rechazado") return { ok: false, motivo: "Ya está rechazado. Qué pasa después no está escrito." }

  if (destino === "falta-dato" || destino === "aprobar") {
    return { ok: false, motivo: "A esta columna no se mueve a mano: la decide una regla según los datos del cliente." }
  }

  // destino: aprobado o rechazado
  if (t.columna === "falta-dato") {
    return { ok: false, motivo: `Falta ${datosQueFaltan(t.pedido)}. No se puede aprobar ni rechazar hasta tenerlo.` }
  }
  if (t.responsable === "andres") {
    return { ok: false, motivo: "Lo aprueba o rechaza Andrés Molina. Sandra no puede aprobar por él." }
  }
  return { ok: true, decision: destino === "aprobado" ? "aprobado" : "rechazado" }
}

/** Si la tarjeta se puede llevar a alguna parte. Las que no, no se arrastran. */
export function sePuedeArrastrar(t: Tarjeta) {
  return t.columna === "falta-dato" || t.columna === "aprobar"
}
