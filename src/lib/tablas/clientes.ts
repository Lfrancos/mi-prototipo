// TABLA: clientes
// El «maestro de clientes»: un cliente aparece una sola vez, aunque tenga muchos pedidos.
// DATOS DE EJEMPLO, inventados (BRIEF.md, sección 6). Valores en millones de COP.

export type Cliente = {
  id: string
  nombre: string
  /** Cupo de crédito. null = no tiene cupo en el maestro. */
  cupo: number | null
  /** Plazo de crédito en días. null = no tiene plazo en el maestro. */
  plazoDias: number | null
  tieneNit: boolean
  /** Tiene facturas vencidas. Lo confirma Sandra Beltrán. */
  carteraVencida: boolean
  /** Pedidos a crédito abiertos de este cliente que no están en la bandeja (por ejemplo, ya aprobados y sin entregar). */
  abiertosFuera: number
}

export const CLIENTES: Cliente[] = [
  { id: "C-001", nombre: "Constructora Ejemplo A", cupo: 30, plazoDias: 30, tieneNit: true, carteraVencida: false, abiertosFuera: 5 },
  { id: "C-002", nombre: "Eléctricos Ejemplo B", cupo: 40, plazoDias: 30, tieneNit: true, carteraVencida: false, abiertosFuera: 10 },
  { id: "C-003", nombre: "Minera Ejemplo C", cupo: 120, plazoDias: 45, tieneNit: true, carteraVencida: false, abiertosFuera: 20 },
  { id: "C-004", nombre: "Constructora Ejemplo D", cupo: 200, plazoDias: 45, tieneNit: true, carteraVencida: false, abiertosFuera: 30 },
  { id: "C-005", nombre: "Industria Ejemplo E", cupo: 15, plazoDias: 30, tieneNit: true, carteraVencida: false, abiertosFuera: 8 },
  { id: "C-006", nombre: "Contratista Ejemplo F", cupo: 25, plazoDias: 30, tieneNit: true, carteraVencida: true, abiertosFuera: 0 },
  { id: "C-007", nombre: "Industria Ejemplo G", cupo: 20, plazoDias: null, tieneNit: true, carteraVencida: false, abiertosFuera: 0 },
  { id: "C-008", nombre: "Contratista Ejemplo H", cupo: null, plazoDias: 30, tieneNit: true, carteraVencida: false, abiertosFuera: 0 },
  { id: "C-009", nombre: "Constructora Ejemplo I", cupo: 10, plazoDias: 30, tieneNit: false, carteraVencida: false, abiertosFuera: 0 },
  { id: "C-010", nombre: "Minera Ejemplo J", cupo: 60, plazoDias: 45, tieneNit: true, carteraVencida: false, abiertosFuera: 0 },
  { id: "C-011", nombre: "Eléctricos Ejemplo K", cupo: 10, plazoDias: 30, tieneNit: true, carteraVencida: false, abiertosFuera: 2 },
  { id: "C-012", nombre: "Industria Ejemplo L", cupo: 50, plazoDias: 30, tieneNit: true, carteraVencida: false, abiertosFuera: 30 },
]
