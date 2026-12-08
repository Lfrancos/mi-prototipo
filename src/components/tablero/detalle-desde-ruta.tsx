// Lee el id de la URL. Va dentro de <Suspense> para que abrir un pedido sea instantáneo.

import { DetallePorId } from "./detalle-por-id"

export async function DetalleDesdeRuta({ params, Titulo }: { params: Promise<{ id: string }>; Titulo?: "h1" | "h2" }) {
  const { id } = await params
  return <DetallePorId id={id} Titulo={Titulo} />
}
