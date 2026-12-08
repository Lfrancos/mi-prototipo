// TABLA: aprobaciones
// Cada vez que alguien aprueba o rechaza un pedido, se agrega una fila aquí.
// Empieza vacía: nadie ha decidido nada todavía.

export type Decision = "aprobado" | "rechazado"

export type Aprobacion = {
  id: string
  /** → pedidos.id */
  pedidoId: string
  /** → usuarios.id: quién decidió. */
  usuarioId: string
  decision: Decision
  /** Cuándo se decidió (fecha y hora). */
  fecha: string
}

export const APROBACIONES: Aprobacion[] = []
