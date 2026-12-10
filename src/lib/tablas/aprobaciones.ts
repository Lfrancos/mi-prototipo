// TABLA: aprobaciones
// Cada vez que alguien aprueba o rechaza un pedido, se agrega una fila aquí.
// Vive en la base de datos. Empieza vacía; el id (A-001…) y la fecha los pone la base.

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
  /** Por dónde llegó la decisión. Vacío = desde la app. */
  via?: Via
}

/** Por dónde llegó una decisión: la app o una respuesta por WhatsApp. */
export type Via = "app" | "whatsapp"
