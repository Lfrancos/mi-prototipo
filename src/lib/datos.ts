// Lo que el servidor lee de la base de datos para armar las páginas.
// Se guarda en caché con la etiqueta «tablas». Cada acción de src/lib/acciones.ts la limpia,
// así después de aprobar, crear o cambiar algo se ve el dato nuevo, sin recargar y al recargar.

import "server-only"

import { cacheTag } from "next/cache"

import { leerTablasSinCache } from "./base/leer"
import { completar, type PedidoCompleto, type Tablas } from "./tablas"

export { leerTablasSinCache, leerWhatsapp } from "./base/leer"

/** La etiqueta de la caché. La limpian las acciones y /api/refrescar (cuando Andrés decide por WhatsApp). */
export const ETIQUETA_TABLAS = "tablas"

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
