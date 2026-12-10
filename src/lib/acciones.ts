"use server"

// Las acciones que escriben en la base de datos (Server Actions: corren en el servidor).
// Las 4 del tablero, más las de WhatsApp (avisarAndres, guardarCelularAndres, ordenarWhatsapp, prenderWhatsapp, crearPedidoRapido).
// La decisión que llega por WhatsApp la escribe el programa de whatsapp/, no la app (D-003).
// Cada una devuelve { ok: true } o { ok: false, mensaje } con un texto claro para la persona,
// y limpia la caché «tablas» para que todas las pantallas vean el dato nuevo.

import { updateTag } from "next/cache"

import { base } from "./base/conexion"
import { haciaBase, type FilaCliente, type FilaPedido } from "./base/traducir"
import { ETIQUETA_TABLAS, leerTablasSinCache, leerWhatsapp } from "./datos"
import type { FilasNuevas } from "./memoria"
import { puedeMover } from "./movimientos"
import { comoDecide, inicioDe, PERMISOS, tiene, type Permiso } from "./permisos"
import { abrirSesion, cerrarSesion, revisarClave, usuarioActual } from "./sesion"
import { completar, USUARIO_ANDRES, type Decision } from "./tablas"
import type { OrdenWhatsapp } from "./tablas/avisos"
import { tarjetaDe } from "./tablero"
import { prenderPrograma, sePuedePrenderAqui } from "./programa-whatsapp"
import { normalizarCelular, programaPrendido, sePuedePedirAAndres, textoAviso } from "./whatsapp"

export type Resultado<T = object> = ({ ok: true } & T) | { ok: false; mensaje: string }

const NO_RESPONDE = "No se pudo guardar: la base de datos no respondió. Intenta de nuevo."
const SIN_PERMISO = "No tienes permiso para hacer esto. Se lo da Andrés en «Permisos»."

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

/** aprobaciones: agrega una fila. Quién = la persona que entró; la fecha la pone la base. */
export async function decidir(pedidoId: string, decision: Decision): Promise<Resultado> {
  return seguro(async () => {
    const quien = await usuarioActual()
    const como = comoDecide(quien)
    if (!quien || !como) return { ok: false, mensaje: SIN_PERMISO }
    // Las mismas reglas del tablero, revisadas también aquí: el servidor no confía en la pantalla.
    const tablas = await leerTablasSinCache()
    const pedido = tablas.pedidos.find((p) => p.id === pedidoId)
    if (!pedido) return { ok: false, mensaje: `No se encontró el pedido ${pedidoId} en la base.` }
    if (tablas.aprobaciones.some((a) => a.pedidoId === pedidoId)) {
      updateTag(ETIQUETA_TABLAS)
      return { ok: false, mensaje: "Este pedido ya fue decidido." }
    }
    const m = puedeMover(tarjetaDe(completar(pedido, tablas)), decision, como)
    if (!m.ok) return { ok: false, mensaje: m.motivo }

    const { error } = await base()
      .from("aprobaciones")
      .insert(haciaBase.aprobacionNueva({ pedidoId, usuarioId: quien.id, decision }))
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
    const quien = await usuarioActual()
    if (!tiene(quien, "ver_credito")) return { ok: false, mensaje: SIN_PERMISO }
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
    const quien = await usuarioActual()
    if (!tiene(quien, "ver_credito")) return { ok: false, mensaje: SIN_PERMISO }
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
    const quien = await usuarioActual()
    if (!tiene(quien, "crear_pedidos")) return { ok: false, mensaje: SIN_PERMISO }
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

    const pedidoId = (data as Pick<FilaPedido, "id">).id
    // Si el pedido nuevo le toca a Andrés, se le pide la decisión por WhatsApp (plan whatsapp-andres).
    // Si el aviso no se puede dejar, el pedido igual queda creado: el aviso se pide a mano desde el detalle.
    const aviso = await dejarAviso(pedidoId, { soloSiLeToca: true })
    if (!aviso.ok) console.error("[acciones] el pedido quedó, pero no el aviso de WhatsApp:", aviso.mensaje)

    updateTag(ETIQUETA_TABLAS)
    return { ok: true, pedidoId }
  })
}

/* ---------- WhatsApp (plan docs/plans/whatsapp-andres.md) ---------- */

/**
 * avisos: deja un mensaje «pendiente» para Andrés con la ficha del pedido. Lo manda el programa de
 * WhatsApp (whatsapp/programa.ts) desde el celular conectado. Si ya hay uno pendiente, no deja otro.
 */
async function dejarAviso(pedidoId: string, { soloSiLeToca = false } = {}): Promise<Resultado> {
  const tablas = await leerTablasSinCache()
  const pedido = tablas.pedidos.find((p) => p.id === pedidoId)
  if (!pedido) return { ok: false, mensaje: `No se encontró el pedido ${pedidoId} en la base.` }
  const t = tarjetaDe(completar(pedido, tablas))
  const puede = sePuedePedirAAndres(t)
  if (!puede.ok) return soloSiLeToca ? { ok: true } : { ok: false, mensaje: puede.motivo }

  const db = base()
  const { data: pendientes, error: errorLeer } = await db
    .from("avisos")
    .select("id")
    .eq("pedido_id", pedidoId)
    .eq("estado", "pendiente")
  if (errorLeer) return { ok: false, mensaje: mensajeDe(errorLeer) }
  if (pendientes?.length) return { ok: false, mensaje: "Ya hay un mensaje en camino para este pedido." }

  const { error } = await db
    .from("avisos")
    .insert(haciaBase.avisoNuevo({ pedidoId, usuarioId: USUARIO_ANDRES, texto: textoAviso(t) }))
  if (error) return { ok: false, mensaje: mensajeDe(error) }
  return { ok: true }
}

/** Botón «Mandar a Andrés por WhatsApp» del detalle del pedido. */
export async function avisarAndres(pedidoId: string): Promise<Resultado> {
  return seguro(async () => {
    const quien = await usuarioActual()
    if (!tiene(quien, "whatsapp")) return { ok: false, mensaje: SIN_PERMISO }
    const r = await dejarAviso(pedidoId)
    if (r.ok) updateTag(ETIQUETA_TABLAS)
    return r
  })
}

/** usuarios: cambia el celular de Andrés (en clase, el de quien hace de Andrés). Vacío = sin celular. */
export async function guardarCelularAndres(texto: string): Promise<Resultado<{ celular: string | null }>> {
  return seguro<{ celular: string | null }>(async () => {
    const quien = await usuarioActual()
    if (!tiene(quien, "whatsapp")) return { ok: false, mensaje: SIN_PERMISO }
    const celular = texto.trim() === "" ? null : normalizarCelular(texto)
    if (texto.trim() !== "" && !celular) {
      return { ok: false, mensaje: "Ese número no parece un celular. Escríbelo con indicativo, por ejemplo 57 300 123 4567." }
    }
    const { data, error } = await base()
      .from("usuarios")
      .update(haciaBase.celular(celular))
      .eq("id", USUARIO_ANDRES)
      .select("id")
    if (error) return { ok: false, mensaje: mensajeDe(error) }
    if (!data?.length) return { ok: false, mensaje: "No se encontró a Andrés Molina en la base." }
    updateTag(ETIQUETA_TABLAS)
    return { ok: true, celular }
  })
}

/**
 * whatsapp_estado: deja la orden «conectar» o «desconectar» para el programa de WhatsApp, que la lee cada
 * segundo y medio. La pantalla no habla con el programa: los dos se encuentran en la base.
 */
export async function ordenarWhatsapp(orden: OrdenWhatsapp): Promise<Resultado> {
  return seguro(async () => {
    const quien = await usuarioActual()
    if (!tiene(quien, "whatsapp")) return { ok: false, mensaje: SIN_PERMISO }
    const { error } = await base().from("whatsapp_estado").update(haciaBase.ordenWhatsapp(orden)).eq("id", 1)
    if (error) return { ok: false, mensaje: mensajeDe(error) }
    return { ok: true }
  })
}

/** Botón «Prender WhatsApp»: prende el programa en el computador donde corre la app, y sale el QR. */
export async function prenderWhatsapp(): Promise<Resultado> {
  return seguro(async () => {
    const quien = await usuarioActual()
    if (!tiene(quien, "whatsapp")) return { ok: false, mensaje: SIN_PERMISO }
    if (!sePuedePrenderAqui()) {
      return {
        ok: false,
        mensaje: "Desde el sitio publicado no se puede prender. Prende el programa en el computador con npm run whatsapp.",
      }
    }
    const { estado } = await leerWhatsapp()
    if (programaPrendido(estado)) return { ok: true } // ya estaba prendido
    prenderPrograma()
    return { ok: true }
  })
}

/** El valor del pedido rápido, en millones: pasa el tope de 20, así le toca a Andrés por monto. */
const VALOR_PEDIDO_RAPIDO = 25

/**
 * Botón «Pedido rápido para Andrés» (para la demostración): crea un pedido de COP 25 millones para el
 * cliente de ejemplo con más cupo libre y todos sus datos. Le toca a Andrés solo por el monto, y el WhatsApp
 * sale solo (crearPedido deja el aviso). Es un pedido de ejemplo, marcado «creado en el prototipo».
 */
export async function crearPedidoRapido(): Promise<Resultado<{ pedidoId: string }>> {
  return seguro<{ pedidoId: string }>(async () => {
    const quien = await usuarioActual()
    if (!tiene(quien, "crear_pedidos")) return { ok: false, mensaje: SIN_PERMISO }
    const tablas = await leerTablasSinCache()
    const libre = (c: (typeof tablas.clientes)[number]) => {
      const pedidos = tablas.pedidos.filter((p) => p.clienteId === c.id)
      const otro = pedidos[0] ? completar(pedidos[0], tablas).otrosAbiertos + pedidos[0].valor : c.abiertosFuera
      return (c.cupo ?? 0) - otro
    }
    const cliente = tablas.clientes
      .filter((c) => c.cupo !== null && c.tieneNit && c.plazoDias !== null && !c.carteraVencida)
      .sort((a, b) => libre(b) - libre(a))[0]
    if (!cliente) return { ok: false, mensaje: "No hay un cliente de ejemplo con cupo, NIT y plazo para el pedido rápido." }
    const sede = tablas.pedidos.find((p) => p.clienteId === cliente.id)?.sede ?? "Bogotá"

    return crearPedido({
      cliente: null,
      pedido: { clienteId: cliente.id, sede, valor: VALOR_PEDIDO_RAPIDO, horasEsperando: 0, mensajeEnviado: false, origen: "prototipo" },
    })
  })
}

/* ---------- Entrar, salir y permisos (docs/plans/permisos.md) ---------- */

/** Entrar con correo y clave. La clave la revisa Supabase Auth; aquí no se guarda. */
export async function entrar(correo: string, clave: string): Promise<Resultado<{ inicio: string }>> {
  try {
    const confirmado = await revisarClave(correo.trim().toLowerCase(), clave)
    if (!confirmado) return { ok: false, mensaje: "El correo o la clave no coinciden." }
    const u = (await leerTablasSinCache()).usuarios.find((x) => x.correo === confirmado)
    if (!u) return { ok: false, mensaje: "Esa cuenta existe, pero no está asignada a ninguna persona de Ferremax. Andrés la asigna en «Permisos»." }
    await abrirSesion(u.id)
    return { ok: true, inicio: inicioDe(u) ?? "/sin-permisos" }
  } catch (e) {
    console.error("[acciones] error al entrar:", e instanceof Error ? e.message : e)
    return { ok: false, mensaje: "No se pudo revisar la cuenta. Intenta de nuevo." }
  }
}

export async function salir(): Promise<Resultado> {
  await cerrarSesion()
  return { ok: true }
}

/** Andrés prende o apaga un permiso de una persona. Solo el gerente; a él mismo no se le cambia nada. */
export async function cambiarPermiso(usuarioId: string, permiso: Permiso, prendido: boolean): Promise<Resultado> {
  return seguro(async () => {
    const quien = await usuarioActual()
    if (quien?.tipo !== "gerente") return { ok: false, mensaje: "Solo Andrés cambia los permisos." }
    const tablas = await leerTablasSinCache()
    const u = tablas.usuarios.find((x) => x.id === usuarioId)
    if (!u) return { ok: false, mensaje: `No se encontró la persona ${usuarioId}.` }
    if (u.tipo === "gerente") return { ok: false, mensaje: "El dueño tiene todo: sus permisos no se cambian." }
    if (!PERMISOS[permiso]?.para.includes(u.tipo)) return { ok: false, mensaje: "Ese permiso no aplica a esta persona." }
    const nuevos = prendido ? [...new Set([...u.permisos, permiso])] : u.permisos.filter((p) => p !== permiso)
    const { error } = await base().from("usuarios").update(haciaBase.permisos(nuevos)).eq("id", usuarioId)
    if (error) return { ok: false, mensaje: mensajeDe(error) }
    updateTag(ETIQUETA_TABLAS)
    return { ok: true }
  })
}

/** Andrés le pone a una persona el correo de su cuenta (la que Lorenzo creó en Supabase). Vacío = sin cuenta. */
export async function asignarCorreo(usuarioId: string, correo: string): Promise<Resultado> {
  return seguro(async () => {
    const quien = await usuarioActual()
    if (quien?.tipo !== "gerente") return { ok: false, mensaje: "Solo Andrés asigna las cuentas." }
    const limpio = correo.trim().toLowerCase()
    if (limpio && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(limpio)) return { ok: false, mensaje: "Ese correo no parece válido." }
    if (usuarioId === quien.id && limpio !== quien.correo) return { ok: false, mensaje: "Tu propio correo no se cambia aquí: te quedarías por fuera." }
    const { error } = await base().from("usuarios").update(haciaBase.correo(limpio || null)).eq("id", usuarioId)
    if (error) return { ok: false, mensaje: mensajeDe(error, "Ese correo ya es de otra persona.") }
    updateTag(ETIQUETA_TABLAS)
    return { ok: true }
  })
}
