// DATOS DE EJEMPLO, inventados. No son datos de ninguna empresa.
// Salen de la sección 6 de BRIEF.md. Valores en millones de COP.
// Las horas se cuentan contra una fecha de corte simulada y fija.

export type Sede = "Bogotá" | "Medellín" | "Cali"

export const SEDES: Sede[] = ["Bogotá", "Medellín", "Cali"]

export type Pedido = {
  id: string
  cliente: string
  sede: Sede
  /** Valor del pedido, en millones de COP. */
  valor: number
  /** Cupo del cliente en el maestro, en millones de COP. null = no tiene cupo en el maestro. */
  cupo: number | null
  /** Suma de los otros pedidos a crédito abiertos del mismo cliente, en millones de COP. */
  otrosAbiertos: number
  /** Plazo de crédito en días. null = no tiene plazo en el maestro. */
  plazoDias: number | null
  tieneNit: boolean
  carteraVencida: boolean
  horasEsperando: number
}

export const PEDIDOS_EJEMPLO: Pedido[] = [
  { id: "E-001", cliente: "Constructora Ejemplo A", sede: "Bogotá", valor: 4.2, cupo: 30, otrosAbiertos: 5, plazoDias: 30, tieneNit: true, carteraVencida: false, horasEsperando: 6 },
  { id: "E-002", cliente: "Eléctricos Ejemplo B", sede: "Medellín", valor: 12.5, cupo: 40, otrosAbiertos: 10, plazoDias: 30, tieneNit: true, carteraVencida: false, horasEsperando: 30 },
  { id: "E-003", cliente: "Minera Ejemplo C", sede: "Cali", valor: 48.0, cupo: 120, otrosAbiertos: 20, plazoDias: 45, tieneNit: true, carteraVencida: false, horasEsperando: 20 },
  { id: "E-004", cliente: "Constructora Ejemplo D", sede: "Bogotá", valor: 85.0, cupo: 200, otrosAbiertos: 30, plazoDias: 45, tieneNit: true, carteraVencida: false, horasEsperando: 52 },
  { id: "E-005", cliente: "Industria Ejemplo E", sede: "Medellín", valor: 9.0, cupo: 15, otrosAbiertos: 8, plazoDias: 30, tieneNit: true, carteraVencida: false, horasEsperando: 10 },
  { id: "E-006", cliente: "Contratista Ejemplo F", sede: "Cali", valor: 3.1, cupo: 25, otrosAbiertos: 0, plazoDias: 30, tieneNit: true, carteraVencida: true, horasEsperando: 26 },
  { id: "E-007", cliente: "Industria Ejemplo G", sede: "Bogotá", valor: 6.8, cupo: 20, otrosAbiertos: 0, plazoDias: null, tieneNit: true, carteraVencida: false, horasEsperando: 3 },
  { id: "E-008", cliente: "Contratista Ejemplo H", sede: "Medellín", valor: 7.5, cupo: null, otrosAbiertos: 0, plazoDias: 30, tieneNit: true, carteraVencida: false, horasEsperando: 15 },
  { id: "E-009", cliente: "Constructora Ejemplo I", sede: "Cali", valor: 2.2, cupo: 10, otrosAbiertos: 0, plazoDias: 30, tieneNit: false, carteraVencida: false, horasEsperando: 40 },
  { id: "E-010", cliente: "Minera Ejemplo J", sede: "Bogotá", valor: 20.0, cupo: 60, otrosAbiertos: 0, plazoDias: 45, tieneNit: true, carteraVencida: false, horasEsperando: 12 },
  { id: "E-011", cliente: "Eléctricos Ejemplo K", sede: "Medellín", valor: 1.6, cupo: 10, otrosAbiertos: 2, plazoDias: 30, tieneNit: true, carteraVencida: false, horasEsperando: 47 },
  { id: "E-012", cliente: "Industria Ejemplo L", sede: "Cali", valor: 18.0, cupo: 50, otrosAbiertos: 30, plazoDias: 30, tieneNit: true, carteraVencida: false, horasEsperando: 2 },
]
