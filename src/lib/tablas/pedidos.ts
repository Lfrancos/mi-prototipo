// TABLA: pedidos
// Cada pedido a crédito que espera aprobación. Se conecta con su cliente por clienteId.
// DATOS DE EJEMPLO, inventados (BRIEF.md, sección 6). Valores en millones de COP.

export type Sede = "Bogotá" | "Medellín" | "Cali"

export const SEDES: Sede[] = ["Bogotá", "Medellín", "Cali"]

export type Pedido = {
  id: string
  /** → clientes.id */
  clienteId: string
  /** Sede que despacha el pedido. */
  sede: Sede
  /** Valor del pedido, en millones de COP. */
  valor: number
  /** En una base de datos sería la fecha de creación. Aquí es un número fijo, contra una fecha de corte simulada. */
  horasEsperando: number
  /** Sandra marcó como enviado el mensaje para quien debe aprobar. */
  mensajeEnviado: boolean
  /** "prototipo" = lo creó alguien con «Agregar pedido». Sin valor = dato de ejemplo. */
  origen?: "prototipo"
}

export const PEDIDOS: Pedido[] = [
  { id: "E-001", clienteId: "C-001", sede: "Bogotá", valor: 4.2, horasEsperando: 6, mensajeEnviado: false },
  { id: "E-002", clienteId: "C-002", sede: "Medellín", valor: 12.5, horasEsperando: 30, mensajeEnviado: false },
  { id: "E-003", clienteId: "C-003", sede: "Cali", valor: 48.0, horasEsperando: 20, mensajeEnviado: false },
  { id: "E-004", clienteId: "C-004", sede: "Bogotá", valor: 85.0, horasEsperando: 52, mensajeEnviado: false },
  { id: "E-005", clienteId: "C-005", sede: "Medellín", valor: 9.0, horasEsperando: 10, mensajeEnviado: false },
  { id: "E-006", clienteId: "C-006", sede: "Cali", valor: 3.1, horasEsperando: 26, mensajeEnviado: false },
  { id: "E-007", clienteId: "C-007", sede: "Bogotá", valor: 6.8, horasEsperando: 3, mensajeEnviado: false },
  { id: "E-008", clienteId: "C-008", sede: "Medellín", valor: 7.5, horasEsperando: 15, mensajeEnviado: false },
  { id: "E-009", clienteId: "C-009", sede: "Cali", valor: 2.2, horasEsperando: 40, mensajeEnviado: false },
  { id: "E-010", clienteId: "C-010", sede: "Bogotá", valor: 20.0, horasEsperando: 12, mensajeEnviado: false },
  { id: "E-011", clienteId: "C-011", sede: "Medellín", valor: 1.6, horasEsperando: 47, mensajeEnviado: false },
  { id: "E-012", clienteId: "C-012", sede: "Cali", valor: 18.0, horasEsperando: 2, mensajeEnviado: false },
]
