// TABLA: usuarios
// Quién usa el sistema y decide. Nombres ficticios del caso (BRIEF.md, sección 5).
// Las filas viven en la base de datos (supabase/migrations/001_primeras_tablas.sql).

export type Usuario = {
  id: string
  nombre: string
  iniciales: string
  rol: string
  /** Qué puede aprobar, en palabras. La regla de verdad está en src/lib/reglas.ts. */
  aprueba: string
}

/** Quien usa el prototipo. No hay inicio de sesión: siempre es Sandra. */
export const USUARIO_ACTUAL = "U-01"
