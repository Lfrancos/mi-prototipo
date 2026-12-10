// Los 13 registros de ejemplo de BRIEF.md, sección 6, copiados fila por fila.
// Solo los usan las pruebas (*.test.ts): son un caso fijo, sin base y sin red.
// La app no importa este archivo; sus datos salen de la base.
// Si la tabla del brief cambia, este archivo cambia con ella.

import type { PedidoCompleto, Sede } from "./tablas"

type Fila = [
  id: string,
  cliente: string,
  sede: Sede,
  valor: number,
  cupo: number | null,
  otrosAbiertos: number,
  plazoDias: number | null,
  tieneNit: boolean,
  carteraVencida: boolean,
  horasEsperando: number,
]

const SI = true
const NO = false

// prettier-ignore
const FILAS: Fila[] = [
  ["E-001", "Constructora Ejemplo A", "Bogotá",    4.2,  30,   5,  30,   SI, NO,  6],
  ["E-002", "Eléctricos Ejemplo B",   "Medellín", 12.5,  40,   10, 30,   SI, NO, 30],
  ["E-003", "Minera Ejemplo C",       "Cali",     48.0,  120,  20, 45,   SI, NO, 20],
  ["E-004", "Constructora Ejemplo D", "Bogotá",   85.0,  200,  30, 45,   SI, NO, 52],
  ["E-005", "Industria Ejemplo E",    "Medellín",  9.0,  15,   8,  30,   SI, NO, 10],
  ["E-006", "Contratista Ejemplo F",  "Cali",      3.1,  25,   0,  30,   SI, SI, 26],
  ["E-007", "Industria Ejemplo G",    "Bogotá",    6.8,  20,   0,  null, SI, NO,  3],
  ["E-008", "Contratista Ejemplo H",  "Medellín",  7.5,  null, 0,  30,   SI, NO, 15],
  ["E-009", "Constructora Ejemplo I", "Cali",      2.2,  10,   0,  30,   NO, NO, 40],
  ["E-010", "Minera Ejemplo J",       "Bogotá",   20.0,  60,   0,  45,   SI, NO, 12],
  ["E-011", "Eléctricos Ejemplo K",   "Medellín",  1.6,  10,   2,  30,   SI, NO, 47],
  ["E-012", "Industria Ejemplo L",    "Cali",     18.0,  50,   30, 30,   SI, NO,  2],
  ["E-013", "Minera Ejemplo M",       "Cali",     32.0,  100,  0,  45,   SI, NO, 80],
]

/** Los 13 pedidos del brief, ya cruzados con su cliente y todavía sin decisión. */
export function registrosDelBrief(): PedidoCompleto[] {
  return FILAS.map(([id, cliente, sede, valor, cupo, otrosAbiertos, plazoDias, tieneNit, carteraVencida, horasEsperando]) => ({
    id,
    clienteId: id.replace("E-", "C-"),
    cliente,
    sede,
    valor,
    horasEsperando,
    mensajeEnviado: false,
    cupo,
    otrosAbiertos,
    plazoDias,
    tieneNit,
    carteraVencida,
    decision: null,
    decididoPor: null,
    decididoVia: null,
  }))
}

/** Un pedido en regla, de hasta COP 20 millones, para cambiarle solo lo que la prueba mira. */
export function pedidoDePrueba(cambios: Partial<PedidoCompleto> = {}): PedidoCompleto {
  return {
    id: "E-900",
    clienteId: "C-900",
    cliente: "Cliente de prueba",
    sede: "Bogotá",
    valor: 10,
    horasEsperando: 0,
    mensajeEnviado: false,
    cupo: 100,
    otrosAbiertos: 0,
    plazoDias: 30,
    tieneNit: true,
    carteraVencida: false,
    decision: null,
    decididoPor: null,
    decididoVia: null,
    ...cambios,
  }
}
