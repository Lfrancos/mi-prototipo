// El ÚNICO lugar donde se traducen los nombres de campo:
// en la base van en snake_case (cliente_id), en el código en camelCase (clienteId).
// Se usa al leer (desde…) y al escribir (hacia…).

import "server-only"

import type { Aprobacion, Cliente, Decision, Pedido, Sede, Usuario } from "../tablas"

/* ---------- Cómo vienen las filas de la base ---------- */

export type FilaUsuario = { id: string; nombre: string; iniciales: string | null; rol: string; aprueba: string | null }

export type FilaCliente = {
  id: string
  nombre: string
  cupo: number | string | null
  plazo_dias: number | null
  tiene_nit: boolean
  cartera_vencida: boolean
  abiertos_fuera: number | string | null
}

export type FilaPedido = {
  id: string
  cliente_id: string
  sede: Sede
  valor: number | string
  horas_esperando: number | null
  mensaje_enviado: boolean
  origen: "prototipo" | null
}

export type FilaAprobacion = { id: string; pedido_id: string; usuario_id: string; decision: Decision; fecha: string }

// numeric de PostgreSQL puede llegar como texto: se pasa a número.
const num = (v: number | string) => Number(v)
const numONull = (v: number | string | null) => (v === null ? null : Number(v))

/* ---------- Al leer: base → código ---------- */

export const desdeBase = {
  usuario: (f: FilaUsuario): Usuario => ({
    id: f.id,
    nombre: f.nombre,
    iniciales: f.iniciales ?? "",
    rol: f.rol,
    aprueba: f.aprueba ?? "",
  }),
  cliente: (f: FilaCliente): Cliente => ({
    id: f.id,
    nombre: f.nombre,
    cupo: numONull(f.cupo),
    plazoDias: f.plazo_dias,
    tieneNit: f.tiene_nit,
    carteraVencida: f.cartera_vencida,
    abiertosFuera: numONull(f.abiertos_fuera) ?? 0,
  }),
  pedido: (f: FilaPedido): Pedido => ({
    id: f.id,
    clienteId: f.cliente_id,
    sede: f.sede,
    valor: num(f.valor),
    horasEsperando: f.horas_esperando ?? 0,
    mensajeEnviado: f.mensaje_enviado,
    ...(f.origen ? { origen: f.origen } : {}),
  }),
  aprobacion: (f: FilaAprobacion): Aprobacion => ({
    id: f.id,
    pedidoId: f.pedido_id,
    usuarioId: f.usuario_id,
    decision: f.decision,
    fecha: f.fecha,
  }),
}

/* ---------- Al escribir: código → base. Sin id: lo pone la base. ---------- */

export const haciaBase = {
  clienteNuevo: (c: Omit<Cliente, "id">) => ({
    nombre: c.nombre,
    cupo: c.cupo,
    plazo_dias: c.plazoDias,
    tiene_nit: c.tieneNit,
    cartera_vencida: c.carteraVencida,
    abiertos_fuera: c.abiertosFuera,
  }),
  pedidoNuevo: (p: Omit<Pedido, "id">) => ({
    cliente_id: p.clienteId,
    sede: p.sede,
    valor: p.valor,
    horas_esperando: p.horasEsperando,
    mensaje_enviado: p.mensajeEnviado,
    origen: p.origen ?? null,
  }),
  /** Sin fecha: la pone la base. */
  aprobacionNueva: (a: Pick<Aprobacion, "pedidoId" | "usuarioId" | "decision">) => ({
    pedido_id: a.pedidoId,
    usuario_id: a.usuarioId,
    decision: a.decision,
  }),
  carteraVencida: (v: boolean) => ({ cartera_vencida: v }),
  mensajeEnviado: (v: boolean) => ({ mensaje_enviado: v }),
}
