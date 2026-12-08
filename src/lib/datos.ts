// Consultas que hace el servidor (para armar las páginas y sus títulos).
// Hoy leen las tablas de ejemplo. Próxima sesión: aquí van las consultas a la base de datos.

import { completar, TABLAS_INICIALES, type PedidoCompleto } from "./tablas"

export async function obtenerIdsDePedidos(): Promise<string[]> {
  "use cache"
  return TABLAS_INICIALES.pedidos.map((p) => p.id)
}

export async function obtenerPedido(id: string): Promise<PedidoCompleto | null> {
  "use cache"
  const pedido = TABLAS_INICIALES.pedidos.find((p) => p.id === id)
  return pedido ? completar(pedido, TABLAS_INICIALES) : null
}
