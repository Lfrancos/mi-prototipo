"use client"

// LAS TABLAS VIENEN DE LA BASE DE DATOS.
// El servidor lee las 4 tablas (src/lib/datos.ts) y se las pasa a <ProveedorTablas>.
// Las pantallas las leen con useTablas() y cambian datos con useAcciones(), igual que antes.
//
// Mientras la base guarda, el cambio se muestra de una vez («optimista») y el pedido queda
// marcado como «guardando». Si la base confirma, llega el dato nuevo del servidor.
// Si la base rechaza, el cambio se deshace solo y la acción devuelve el mensaje.

import { createContext, createElement, startTransition, use, useOptimistic } from "react"

import * as servidor from "./acciones"
import type { Resultado } from "./acciones"
import type { Cliente, Decision, Pedido, Tablas, Usuario } from "./tablas"

/** Lo nuevo que trae «Agregar pedido»: un pedido y, si el cliente es nuevo, también el cliente. */
export type FilasNuevas = {
  /** null = el pedido es de un cliente que ya existe (pedido.clienteId). */
  cliente: Omit<Cliente, "id"> | null
  pedido: Omit<Pedido, "id">
}

/** Id de muestra para la vista previa. El id de verdad lo pone la base al guardar. */
export const ID_POR_PONER = { pedido: "E-…", cliente: "C-…" }

/** Agrega las filas a unas tablas, solo para mostrar cómo quedarían (vista previa). No guarda nada. */
export function conFilas(t: Tablas, filas: FilasNuevas) {
  const clienteId = filas.cliente ? ID_POR_PONER.cliente : filas.pedido.clienteId
  const pedidoId = ID_POR_PONER.pedido
  return {
    pedidoId,
    tablas: {
      ...t,
      clientes: filas.cliente ? [...t.clientes, { ...filas.cliente, id: clienteId }] : t.clientes,
      pedidos: [...t.pedidos, { ...filas.pedido, id: pedidoId, clienteId }],
    },
  }
}

/* ---------- Cambios que se muestran mientras la base guarda ---------- */

type Cambio =
  | { tipo: "decidir"; pedidoId: string; decision: Decision; usuarioId: string }
  | { tipo: "cartera"; clienteId: string; valor: boolean }
  | { tipo: "enviado"; pedidoId: string }

type Estado = { tablas: Tablas; guardando: string[] }

function aplicar({ tablas, guardando }: Estado, c: Cambio): Estado {
  switch (c.tipo) {
    case "decidir":
      return {
        guardando: [...guardando, c.pedidoId],
        tablas: {
          ...tablas,
          aprobaciones: [
            ...tablas.aprobaciones,
            { id: "A-…", pedidoId: c.pedidoId, usuarioId: c.usuarioId, decision: c.decision, fecha: new Date().toISOString() },
          ],
        },
      }
    case "cartera":
      return {
        guardando: [...guardando, c.clienteId],
        tablas: {
          ...tablas,
          clientes: tablas.clientes.map((x) => (x.id === c.clienteId ? { ...x, carteraVencida: c.valor } : x)),
        },
      }
    case "enviado":
      return {
        guardando: [...guardando, c.pedidoId],
        tablas: {
          ...tablas,
          pedidos: tablas.pedidos.map((p) => (p.id === c.pedidoId ? { ...p, mensajeEnviado: true } : p)),
        },
      }
  }
}

type Contexto = {
  estado: Estado
  /** Quien entró. null = nadie (pantalla «Entrar»). */
  usuario: Usuario | null
  ejecutar: <T>(cambio: Cambio | null, llamar: () => Promise<Resultado<T>>) => Promise<Resultado<T>>
}

const ContextoTablas = createContext<Contexto | null>(null)

const SIN_RESPUESTA = "No se pudo guardar: la base de datos no respondió. Intenta de nuevo."

export function ProveedorTablas({ tablas, usuario, children }: { tablas: Tablas; usuario: Usuario | null; children: React.ReactNode }) {
  const [estado, agregar] = useOptimistic<Estado, Cambio>({ tablas, guardando: [] }, aplicar)

  // El cambio optimista dura lo que dura la transición: hasta que llega la respuesta de la base
  // y, si guardó, las tablas nuevas del servidor. Si no guardó, vuelve solo a como estaba.
  function ejecutar<T>(cambio: Cambio | null, llamar: () => Promise<Resultado<T>>) {
    return new Promise<Resultado<T>>((resolver) => {
      startTransition(async () => {
        if (cambio) agregar(cambio)
        try {
          resolver(await llamar())
        } catch {
          // Se cayó la conexión con el servidor de la app.
          resolver({ ok: false, mensaje: SIN_RESPUESTA })
        }
      })
    })
  }

  return createElement(ContextoTablas, { value: { estado, usuario, ejecutar } }, children)
}

function useContexto() {
  const c = use(ContextoTablas)
  if (!c) throw new Error("useTablas() va dentro de <ProveedorTablas>.")
  return c
}

/** Quien entró, con sus permisos. null = nadie. */
export function useUsuario(): Usuario | null {
  return useContexto().usuario
}

/** Las 4 tablas, como están ahora en la base (más lo que se está guardando). */
export function useTablas(): Tablas {
  return useContexto().estado.tablas
}

/** Lo único que cambia una persona. Cada acción devuelve una promesa con { ok } o { ok: false, mensaje }. */
export function useAcciones() {
  const { estado, usuario, ejecutar } = useContexto()
  return {
    /** Si ese pedido o cliente se está guardando ahora. */
    guardando: (id: string) => estado.guardando.includes(id),

    /** aprobaciones: agrega una fila con quién decidió. La fecha la pone la base. */
    decidir: (pedidoId: string, decision: Decision) =>
      ejecutar({ tipo: "decidir", pedidoId, decision, usuarioId: usuario?.id ?? "U-…" }, () => servidor.decidir(pedidoId, decision)),

    /** clientes: cambia «cartera vencida». Afecta a todos los pedidos de ese cliente. */
    cambiarCartera: (clienteId: string, valor: boolean) =>
      ejecutar({ tipo: "cartera", clienteId, valor }, () => servidor.cambiarCartera(clienteId, valor)),

    /** pedidos: marca el mensaje como enviado. */
    marcarEnviado: (pedidoId: string) => ejecutar({ tipo: "enviado", pedidoId }, () => servidor.marcarEnviado(pedidoId)),

    /** pedidos (y clientes, si es nuevo): agrega las filas. Devuelve el id que puso la base. */
    crearPedido: (filas: FilasNuevas) => ejecutar(null, () => servidor.crearPedido(filas)),

    /** avisos: le pide la decisión a Andrés por WhatsApp. */
    avisarAndres: (pedidoId: string) => ejecutar(null, () => servidor.avisarAndres(pedidoId)),

    /** usuarios: cambia el celular de Andrés. */
    guardarCelularAndres: (texto: string) => ejecutar(null, () => servidor.guardarCelularAndres(texto)),

    /** whatsapp_estado: pide al programa de WhatsApp que se conecte o se desconecte. */
    ordenarWhatsapp: (orden: "conectar" | "desconectar") => ejecutar(null, () => servidor.ordenarWhatsapp(orden)),

    /** Prende el programa de WhatsApp en el computador (solo con la app local). */
    prenderWhatsapp: () => ejecutar(null, () => servidor.prenderWhatsapp()),

    /** pedidos: crea de una un pedido de ejemplo que le toca a Andrés (y sale el WhatsApp). */
    crearPedidoRapido: () => ejecutar(null, () => servidor.crearPedidoRapido()),
  }
}
