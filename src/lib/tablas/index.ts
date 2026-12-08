// Las 4 tablas juntas, y cómo se conectan.
//
//   clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
//
// Un cliente tiene muchos pedidos. Un pedido tiene como mucho una aprobación.
// Cada aprobación la hizo un usuario.

import { APROBACIONES, type Aprobacion, type Decision } from "./aprobaciones"
import { CLIENTES, type Cliente } from "./clientes"
import { PEDIDOS, type Pedido, type Sede } from "./pedidos"
import { USUARIOS, type Usuario } from "./usuarios"

export type { Aprobacion, Cliente, Decision, Pedido, Sede, Usuario }
export { SEDES } from "./pedidos"
export { USUARIO_ACTUAL } from "./usuarios"

export type Tablas = {
  usuarios: Usuario[]
  clientes: Cliente[]
  pedidos: Pedido[]
  aprobaciones: Aprobacion[]
}

/** Cómo empiezan las tablas. En el prototipo, recargar la página vuelve aquí. */
export const TABLAS_INICIALES: Tablas = {
  usuarios: USUARIOS,
  clientes: CLIENTES,
  pedidos: PEDIDOS,
  aprobaciones: APROBACIONES,
}

/** Un pedido con los datos de su cliente y su aprobación: lo que necesitan las reglas y la pantalla. */
export type PedidoCompleto = {
  id: string
  clienteId: string
  /** Nombre del cliente. */
  cliente: string
  sede: Sede
  valor: number
  horasEsperando: number
  mensajeEnviado: boolean
  origen?: "prototipo"
  cupo: number | null
  /** Otros pedidos a crédito abiertos del mismo cliente, en millones. */
  otrosAbiertos: number
  plazoDias: number | null
  tieneNit: boolean
  carteraVencida: boolean
  decision: Decision | null
  decididoPor: Usuario | null
}

/**
 * Cruza las tablas para un pedido (en SQL sería un JOIN).
 * «Otros abiertos» = lo abierto fuera de la bandeja + los demás pedidos del mismo cliente en la bandeja.
 * Un pedido rechazado no cuenta como abierto (ver «Sin regla escrita» en /reglas).
 */
export function completar(pedido: Pedido, t: Tablas): PedidoCompleto {
  const cliente = t.clientes.find((c) => c.id === pedido.clienteId)
  if (!cliente) throw new Error(`El pedido ${pedido.id} apunta a un cliente que no existe: ${pedido.clienteId}`)

  const aprobacion = t.aprobaciones.find((a) => a.pedidoId === pedido.id) ?? null
  const decisionDe = (id: string) => t.aprobaciones.find((a) => a.pedidoId === id)?.decision
  const otrosEnBandeja = t.pedidos
    .filter((p) => p.clienteId === cliente.id && p.id !== pedido.id && decisionDe(p.id) !== "rechazado")
    .reduce((suma, p) => suma + p.valor, 0)

  return {
    id: pedido.id,
    clienteId: cliente.id,
    cliente: cliente.nombre,
    sede: pedido.sede,
    valor: pedido.valor,
    horasEsperando: pedido.horasEsperando,
    mensajeEnviado: pedido.mensajeEnviado,
    origen: pedido.origen,
    cupo: cliente.cupo,
    otrosAbiertos: cliente.abiertosFuera + otrosEnBandeja,
    plazoDias: cliente.plazoDias,
    tieneNit: cliente.tieneNit,
    carteraVencida: cliente.carteraVencida,
    decision: aprobacion?.decision ?? null,
    decididoPor: aprobacion ? (t.usuarios.find((u) => u.id === aprobacion.usuarioId) ?? null) : null,
  }
}

export function pedidosCompletos(t: Tablas): PedidoCompleto[] {
  return t.pedidos.map((p) => completar(p, t))
}

/** Siguiente id libre con un prefijo: N-001, C-013… */
export function siguienteId(prefijo: string, ids: string[], desde = 0) {
  const mayor = ids
    .filter((id) => id.startsWith(`${prefijo}-`))
    .reduce((m, id) => Math.max(m, Number(id.slice(prefijo.length + 1)) || 0), desde)
  return `${prefijo}-${String(mayor + 1).padStart(3, "0")}`
}
