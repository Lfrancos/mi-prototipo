// TABLA: avisos (y whatsapp_estado)
// Cada mensaje de WhatsApp que la app pide mandar. La app lo deja «pendiente»; el programa de
// WhatsApp (whatsapp/programa.ts) lo manda desde el celular conectado y lo marca «enviado» o «fallo».
// Vive en la base de datos (supabase/migrations/004_whatsapp.sql). El id (W-001…) lo pone la base.
// No entra en las 4 tablas del tablero: el tablero no depende de que el aviso salga.

export type EstadoAviso = "pendiente" | "enviado" | "fallo"

export type Aviso = {
  id: string
  /** → pedidos.id */
  pedidoId: string
  /** → usuarios.id: a quién va. */
  usuarioId: string
  texto: string
  estado: EstadoAviso
  /** A qué número salió. null = todavía no sale. */
  celular: string | null
  /** El id del mensaje en WhatsApp: así se sabe a qué aviso responden. */
  waId: string | null
  /** Por qué falló, en palabras. */
  detalle: string | null
  creado: string
  enviado: string | null
  /** Lo último que respondió Andrés a este aviso. null = todavía nada. */
  respuesta: string | null
  respondido: string | null
}

/** El último latido del programa de WhatsApp. */
export type EstadoWhatsapp = {
  conectado: boolean
  /** Desde qué número salen los mensajes. */
  numero: string | null
  latido: string | null
  /** El código QR para vincular el celular, mientras espera que lo escaneen. null = no hay. */
  qr: string | null
  /** Lo que pidió la pantalla y el programa todavía no cumple. null = nada. */
  orden: OrdenWhatsapp | null
}

export type OrdenWhatsapp = "conectar" | "desconectar"
