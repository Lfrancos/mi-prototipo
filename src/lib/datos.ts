// Lo que el servidor lee de la base de datos para armar las páginas.
// Se guarda en caché con la etiqueta «tablas». Cada acción de src/lib/acciones.ts la limpia,
// así después de aprobar, crear o cambiar algo se ve el dato nuevo, sin recargar y al recargar.

import "server-only"

import { cacheTag } from "next/cache"

import { base } from "./base/conexion"
import { desdeBase, type FilaAprobacion, type FilaCliente, type FilaPedido, type FilaUsuario } from "./base/traducir"
import { completar, type PedidoCompleto, type Tablas } from "./tablas"

export const ETIQUETA_TABLAS = "tablas"

/** Lee las 4 tablas directo de la base, sin caché. */
export async function leerTablasSinCache(): Promise<Tablas> {
  const db = base()
  const [usuarios, clientes, pedidos, aprobaciones] = await Promise.all([
    db.from("usuarios").select("*").order("id"),
    db.from("clientes").select("*").order("id"),
    db.from("pedidos").select("*").order("id"),
    db.from("aprobaciones").select("*").order("id"),
  ])
  const error = usuarios.error ?? clientes.error ?? pedidos.error ?? aprobaciones.error
  if (error) throw new Error(`No se pudo leer la base de datos: ${error.message}`)

  return {
    usuarios: (usuarios.data as FilaUsuario[]).map(desdeBase.usuario),
    clientes: (clientes.data as FilaCliente[]).map(desdeBase.cliente),
    pedidos: (pedidos.data as FilaPedido[]).map(desdeBase.pedido),
    aprobaciones: (aprobaciones.data as FilaAprobacion[]).map(desdeBase.aprobacion),
  }
}

/** Las 4 tablas, con caché. Es lo que reciben las pantallas por useTablas(). */
export async function leerTablas(): Promise<Tablas> {
  "use cache"
  cacheTag(ETIQUETA_TABLAS)
  return leerTablasSinCache()
}

export async function obtenerIdsDePedidos(): Promise<string[]> {
  return (await leerTablas()).pedidos.map((p) => p.id)
}

export async function obtenerPedido(id: string): Promise<PedidoCompleto | null> {
  const tablas = await leerTablas()
  const pedido = tablas.pedidos.find((p) => p.id === id)
  return pedido ? completar(pedido, tablas) : null
}
