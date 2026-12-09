"use server"

// Las 4 acciones que escriben en la base de datos (Server Actions: corren en el servidor).
// Cada una devuelve { ok: true } o { ok: false, mensaje } con un texto claro para la persona,
// y limpia la caché «tablas» para que todas las pantallas vean el dato nuevo.

import { updateTag } from "next/cache"

import { base } from "./base/conexion"
import { haciaBase, type FilaCliente, type FilaPedido } from "./base/traducir"
import { ETIQUETA_TABLAS, leerTablasSinCache } from "./datos"
import type { FilasNuevas } from "./memoria"
import { puedeMover } from "./movimientos"
import { completar, USUARIO_ACTUAL, type Decision } from "./tablas"
import { tarjetaDe } from "./tablero"

export type Resultado<T = object> = ({ ok: true } & T) | { ok: false; mensaje: string }

const NO_RESPONDE = "No se pudo guardar: la base de datos no respondió. Intenta de nuevo."

type ErrorBase = { code?: string; message?: string } | null

/** Traduce el error de la base a una frase para la persona. */
function mensajeDe(error: ErrorBase, siDuplicado = "Ese dato ya existe."): string {
  switch (error?.code) {
    case "23505": // único repetido
      return siDuplicado
    case "23503": // apunta a una fila que no existe
      return "No se pudo guardar: el pedido, el cliente o el usuario no existe en la base."
    case "23514": // no cumple un candado (check)
    case "23502": // falta un dato obligatorio
    case "22P02": // valor con formato inválido
      return "No se pudo guardar: un dato no cumple las reglas de la base. Revisa los valores."
    default:
      return NO_RESPONDE
  }
}

/** Corre la acción; si algo se cae (sin red, base apagada), devuelve el mensaje de «intenta de nuevo». */
async function seguro<T>(hacer: () => Promise<Resultado<T>>): Promise<Resultado<T>> {
  try {
    return await hacer()
  } catch (e) {
    console.error("[acciones] error al escribir en la base:", e instanceof Error ? e.message : e)
    return { ok: false, mensaje: NO_RESPONDE }
  }
}

/** aprobaciones: agrega una fila. Quién = USUARIO_ACTUAL; la fecha la pone la base. */
export async function decidir(pedidoId: string, decision: Decision): Promise<Resultado> {
  return seguro(async () => {
    // Las mismas reglas del tablero, revisadas también aquí: el servidor no confía en la pantalla.
    const tablas = await leerTablasSinCache()
    const pedido = tablas.pedidos.find((p) => p.id === pedidoId)
    if (!pedido) return { ok: false, mensaje: `No se encontró el pedido ${pedidoId} en la base.` }
    if (tablas.aprobaciones.some((a) => a.pedidoId === pedidoId)) {
      updateTag(ETIQUETA_TABLAS)
      return { ok: false, mensaje: "Este pedido ya fue decidido." }
    }
    const m = puedeMover(tarjetaDe(completar(pedido, tablas)), decision)
    if (!m.ok) return { ok: false, mensaje: m.motivo }

    const { error } = await base()
      .from("aprobaciones")
      .insert(haciaBase.aprobacionNueva({ pedidoId, usuarioId: USUARIO_ACTUAL, decision }))
    // El candado «un pedido se decide una sola vez» lo pone la base: si dos llegan juntas, frena la segunda.
    if (error) {
      if (error.code === "23505") updateTag(ETIQUETA_TABLAS)
      return { ok: false, mensaje: mensajeDe(error, "Este pedido ya fue decidido.") }
    }
    updateTag(ETIQUETA_TABLAS)
    return { ok: true }
  })
}

/** clientes: cambia «cartera vencida». Afecta a todos los pedidos de ese cliente. */
export async function cambiarCartera(clienteId: string, carteraVencida: boolean): Promise<Resultado> {
  return seguro(async () => {
    const { data, error } = await base()
      .from("clientes")
      .update(haciaBase.carteraVencida(carteraVencida))
      .eq("id", clienteId)
      .select("id")
    if (error) return { ok: false, mensaje: mensajeDe(error) }
    if (!data?.length) return { ok: false, mensaje: `No se encontró el cliente ${clienteId} en la base.` }
    updateTag(ETIQUETA_TABLAS)
    return { ok: true }
  })
}

/** pedidos: marca el mensaje como enviado. */
export async function marcarEnviado(pedidoId: string): Promise<Resultado> {
  return seguro(async () => {
    const { data, error } = await base()
      .from("pedidos")
      .update(haciaBase.mensajeEnviado(true))
      .eq("id", pedidoId)
      .select("id")
    if (error) return { ok: false, mensaje: mensajeDe(error) }
    if (!data?.length) return { ok: false, mensaje: `No se encontró el pedido ${pedidoId} en la base.` }
    updateTag(ETIQUETA_TABLAS)
    return { ok: true }
  })
}

/** pedidos (y clientes, si es nuevo): agrega las filas. Los id los pone la base. Devuelve el id del pedido. */
export async function crearPedido(filas: FilasNuevas): Promise<Resultado<{ pedidoId: string }>> {
  return seguro<{ pedidoId: string }>(async () => {
    const db = base()
    let clienteId = filas.pedido.clienteId
    let clienteCreado: string | null = null

    if (filas.cliente) {
      const { data, error } = await db.from("clientes").insert(haciaBase.clienteNuevo(filas.cliente)).select("id").single()
      if (error) return { ok: false, mensaje: mensajeDe(error) }
      clienteId = clienteCreado = (data as Pick<FilaCliente, "id">).id
    }

    const { data, error } = await db
      .from("pedidos")
      .insert(haciaBase.pedidoNuevo({ ...filas.pedido, clienteId, origen: "prototipo" }))
      .select("id")
      .single()

    if (error) {
      // Sin el pedido, el cliente recién creado quedaría suelto: se quita para no dejar media operación.
      if (clienteCreado) await db.from("clientes").delete().eq("id", clienteCreado)
      return { ok: false, mensaje: mensajeDe(error) }
    }

    updateTag(ETIQUETA_TABLAS)
    return { ok: true, pedidoId: (data as Pick<FilaPedido, "id">).id }
  })
}
