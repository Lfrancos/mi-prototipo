"use client"

import Link from "next/link"

import { useTablas } from "@/lib/memoria"
import { completar } from "@/lib/tablas"

import { DetallePedido } from "./detalle-pedido"

/** Busca el pedido en las tablas (en memoria) y lo cruza con su cliente y su aprobación. */
export function DetallePorId({ id, Titulo }: { id: string; Titulo?: "h1" | "h2" }) {
  const tablas = useTablas()
  const pedido = tablas.pedidos.find((p) => p.id === id)

  if (pedido) return <DetallePedido pedido={completar(pedido, tablas)} Titulo={Titulo} />

  return (
    <div className="space-y-2 text-sm">
      <p className="text-base font-semibold">No encontramos el pedido {id}.</p>
      <p className="text-muted-foreground">
        Si lo creaste con «Agregar pedido», se borró al recargar la página: el prototipo no tiene base de datos.
      </p>
      <Link href="/" className="underline underline-offset-4">
        Volver al tablero
      </Link>
    </div>
  )
}
