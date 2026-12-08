// TABLA: usuarios
// Quién usa el sistema y decide. Nombres ficticios del caso (BRIEF.md, sección 5).
// Próxima sesión: esta lista será una tabla en la base de datos.

export type Usuario = {
  id: string
  nombre: string
  iniciales: string
  rol: string
  /** Qué puede aprobar, en palabras. La regla de verdad está en src/lib/reglas.ts. */
  aprueba: string
}

export const USUARIOS: Usuario[] = [
  { id: "U-01", nombre: "Sandra Beltrán", iniciales: "SB", rol: "Administración y cartera", aprueba: "Hasta COP 20 millones" },
  { id: "U-02", nombre: "Marcela Ríos", iniciales: "MR", rol: "Jefa de operaciones", aprueba: "Hasta COP 20 millones" },
  { id: "U-03", nombre: "Andrés Molina", iniciales: "AM", rol: "Gerente general", aprueba: "Más de COP 20 millones y excepciones" },
]

/** Quien usa el prototipo. No hay inicio de sesión: siempre es Sandra. */
export const USUARIO_ACTUAL = "U-01"
