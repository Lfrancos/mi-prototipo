// Página completa de un pedido: se ve al recargar o al abrir el enlace directo.

import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { CargandoDetalle } from "@/components/tablero/cargando-detalle"
import { DetalleDesdeRuta } from "@/components/tablero/detalle-desde-ruta"
import { obtenerIdsDePedidos } from "@/lib/datos"

export async function generateStaticParams() {
  return (await obtenerIdsDePedidos()).map((id) => ({ id }))
}

export async function generateMetadata({ params }: PageProps<"/pedido/[id]">): Promise<Metadata> {
  // Sin el nombre del cliente: el título lo ve cualquiera que abra el enlace, tenga o no permiso de crédito.
  const { id } = await params
  return { title: `Pedido ${id} · Ferremax` }
}

export default function PaginaPedido({ params }: PageProps<"/pedido/[id]">) {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 md:px-6">
      <Link href="/" className="text-sm underline underline-offset-4">
        ← Volver al tablero
      </Link>
      <div className="rounded-[4px] border bg-card p-5 md:p-6">
        <Suspense fallback={<CargandoDetalle />}>
          <DetalleDesdeRuta params={params} />
        </Suspense>
      </div>
    </div>
  )
}
