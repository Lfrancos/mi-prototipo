// Clic en «+ Agregar pedido»: el formulario se abre en un modal encima del tablero.
// Si se recarga, se abre app/pedido/nuevo/page.tsx completa.

import { ModalPedido } from "@/components/tablero/modal-pedido"
import { NuevoPedido } from "@/components/tablero/nuevo-pedido"

export default function NuevoPedidoEnModal() {
  return (
    <ModalPedido titulo="Agregar pedido" className="sm:max-w-4xl">
      <NuevoPedido enModal />
    </ModalPedido>
  )
}
