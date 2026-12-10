// Leer la base, sin caché y sin nada de Next. Lo usan src/lib/datos.ts (la app) y el programa de
// WhatsApp (whatsapp/programa.ts), así los dos leen y traducen igual.

import "server-only"

import type { Tablas } from "../tablas"
import type { Aviso, EstadoWhatsapp } from "../tablas/avisos"
import { base } from "./conexion"
import {
  desdeBase,
  type FilaAprobacion,
  type FilaAviso,
  type FilaCliente,
  type FilaPedido,
  type FilaUsuario,
  type FilaWhatsappEstado,
} from "./traducir"

/** Lee las 4 tablas del tablero, y los avisos de WhatsApp, directo de la base, sin caché. */
export async function leerTablasSinCache(): Promise<Tablas> {
  const db = base()
  const [usuarios, clientes, pedidos, aprobaciones, avisos] = await Promise.all([
    db.from("usuarios").select("*").order("id"),
    db.from("clientes").select("*").order("id"),
    db.from("pedidos").select("*").order("id"),
    db.from("aprobaciones").select("*").order("id"),
    db.from("avisos").select("*").order("creado"),
  ])
  const error = usuarios.error ?? clientes.error ?? pedidos.error ?? aprobaciones.error
  if (error) throw new Error(`No se pudo leer la base de datos: ${error.message}`)

  return {
    usuarios: (usuarios.data as FilaUsuario[]).map(desdeBase.usuario),
    clientes: (clientes.data as FilaCliente[]).map(desdeBase.cliente),
    pedidos: (pedidos.data as FilaPedido[]).map(desdeBase.pedido),
    aprobaciones: (aprobaciones.data as FilaAprobacion[]).map(desdeBase.aprobacion),
    // Si los avisos no se pueden leer, el tablero sigue: solo no muestra el WhatsApp.
    avisos: avisos.error ? [] : (avisos.data as FilaAviso[]).map(desdeBase.aviso),
  }
}

/** Los últimos avisos de WhatsApp (los más nuevos primero) y el latido del programa. */
export async function leerWhatsapp(cuantos = 15): Promise<{ avisos: Aviso[]; estado: EstadoWhatsapp }> {
  const db = base()
  const [avisos, estado] = await Promise.all([
    db.from("avisos").select("*").order("creado", { ascending: false }).limit(cuantos),
    db.from("whatsapp_estado").select("*").eq("id", 1).maybeSingle(),
  ])
  const error = avisos.error ?? estado.error
  if (error) throw new Error(`No se pudo leer la base de datos: ${error.message}`)
  return {
    avisos: (avisos.data as FilaAviso[]).map(desdeBase.aviso),
    estado: desdeBase.whatsappEstado(estado.data as FilaWhatsappEstado | null),
  }
}
