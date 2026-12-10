// TABLA: usuarios
// Quién usa el sistema. Nombres ficticios del caso (BRIEF.md, sección 5), más Nelson (bodega) y un cliente.
// Las filas viven en la base de datos (supabase/migrations/001_primeras_tablas.sql y 007_cuentas_y_permisos.sql).

export type Usuario = {
  id: string
  nombre: string
  iniciales: string
  rol: string
  /** Qué puede aprobar, en palabras. La regla de verdad está en src/lib/reglas.ts. */
  aprueba: string
  /** A qué celular se le escribe por WhatsApp (solo dígitos, con indicativo). null = sin celular. */
  celular?: string | null
  /** El correo con el que entra (su cuenta en Supabase Auth). null = todavía sin cuenta. */
  correo?: string | null
  /** gerente = Andrés (tiene todo). credito = Sandra y Marcela. bodega = Nelson. cliente = un cliente. */
  tipo: TipoUsuario
  /** Solo para tipo cliente: de qué cliente ve los pedidos. */
  clienteId?: string | null
  /** Los interruptores que Andrés le dejó prendidos (src/lib/permisos.ts). Al gerente no se le miran. */
  permisos: Permiso[]
}

export type TipoUsuario = "gerente" | "credito" | "bodega" | "cliente"

/** Cada interruptor del panel «Permisos». Qué dice cada uno y a quién aplica: src/lib/permisos.ts. */
export type Permiso = "ver_credito" | "aprobar" | "crear_pedidos" | "whatsapp" | "ver_bodega" | "ver_valor"

/** Andrés Molina: el gerente y dueño. A él se le escribe por WhatsApp para aprobar (usuarios.id). */
export const USUARIO_ANDRES = "U-03"
