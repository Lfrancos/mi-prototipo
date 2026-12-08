"use client"

// LAS TABLAS VIVEN EN LA MEMORIA DE LA PÁGINA.
// Mientras navegas, los cambios se mantienen. Si recargas (F5), todo vuelve a como empezó:
// es un prototipo, no hay base de datos.
//
// Próxima sesión: cada acción de abajo será una Server Action que escribe en la base de datos,
// y useTablas() leerá de ahí. Las pantallas no cambian.

import { useSyncExternalStore } from "react"

import {
  siguienteId,
  TABLAS_INICIALES,
  USUARIO_ACTUAL,
  type Cliente,
  type Decision,
  type Pedido,
  type Tablas,
} from "./tablas"

let tablas: Tablas = TABLAS_INICIALES
const oyentes = new Set<() => void>()

function cambiar(nuevas: Tablas) {
  tablas = nuevas
  oyentes.forEach((o) => o())
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente)
  return () => {
    oyentes.delete(oyente)
  }
}

/** Las 4 tablas, como están ahora. */
export function useTablas(): Tablas {
  return useSyncExternalStore(suscribir, () => tablas, () => TABLAS_INICIALES)
}

/** Lo nuevo que trae «Agregar pedido»: un pedido y, si el cliente es nuevo, también el cliente. */
export type FilasNuevas = {
  /** null = el pedido es de un cliente que ya existe (pedido.clienteId). */
  cliente: Omit<Cliente, "id"> | null
  pedido: Omit<Pedido, "id">
}

/** Agrega las filas a las tablas. Devuelve las tablas como quedarían y el id del pedido. */
export function conFilas(t: Tablas, filas: FilasNuevas) {
  const clienteId = filas.cliente ? siguienteId("C", t.clientes.map((c) => c.id)) : filas.pedido.clienteId
  const pedidoId = siguienteId("N", t.pedidos.map((p) => p.id))
  return {
    pedidoId,
    tablas: {
      ...t,
      clientes: filas.cliente ? [...t.clientes, { ...filas.cliente, id: clienteId }] : t.clientes,
      pedidos: [...t.pedidos, { ...filas.pedido, id: pedidoId, clienteId }],
    },
  }
}

/** Lo único que cambia una persona. */
export const acciones = {
  /** aprobaciones: agrega una fila con quién decidió y cuándo. */
  decidir(pedidoId: string, decision: Decision) {
    const fila = {
      id: siguienteId("A", tablas.aprobaciones.map((a) => a.id)),
      pedidoId,
      usuarioId: USUARIO_ACTUAL,
      decision,
      fecha: new Date().toISOString(),
    }
    cambiar({ ...tablas, aprobaciones: [...tablas.aprobaciones, fila] })
  },

  /** clientes: cambia «cartera vencida». Afecta a todos los pedidos de ese cliente. */
  cambiarCartera(clienteId: string, carteraVencida: boolean) {
    cambiar({ ...tablas, clientes: tablas.clientes.map((c) => (c.id === clienteId ? { ...c, carteraVencida } : c)) })
  },

  /** pedidos: marca el mensaje como enviado. */
  marcarEnviado(pedidoId: string) {
    cambiar({ ...tablas, pedidos: tablas.pedidos.map((p) => (p.id === pedidoId ? { ...p, mensajeEnviado: true } : p)) })
  },

  /** pedidos (y clientes, si es nuevo): agrega las filas. Devuelve el id del pedido. */
  crearPedido(filas: FilasNuevas) {
    const { pedidoId, tablas: nuevas } = conFilas(tablas, filas)
    cambiar(nuevas)
    return pedidoId
  },
}
