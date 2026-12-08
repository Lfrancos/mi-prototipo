import type { Metadata } from "next"
import Link from "next/link"

import { NuevoPedido } from "@/components/tablero/nuevo-pedido"

export const metadata: Metadata = { title: "Agregar pedido · Ferremax" }

export default function PaginaNuevoPedido() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 px-4 py-6 md:px-6">
      <Link href="/" className="text-sm underline underline-offset-4">
        ← Volver al tablero
      </Link>
      <div className="rounded-[4px] border bg-card p-5 md:p-6">
        <NuevoPedido />
      </div>
    </div>
  )
}
