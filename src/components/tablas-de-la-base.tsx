// El servidor lee las 4 tablas de la base y se las pasa a las pantallas (useTablas()), junto con quién entró.
// Solo quien tiene «Ve el tablero de crédito» las recibe: a los demás (bodega, cliente) les llegan vacías, así
// los datos de crédito nunca salen del servidor hacia su navegador. Sus páginas leen lo suyo aparte.

import { leerTablas } from "@/lib/datos"
import { ProveedorTablas } from "@/lib/memoria"
import { tiene } from "@/lib/permisos"
import { usuarioActual } from "@/lib/sesion"
import type { Tablas } from "@/lib/tablas"

const VACIAS: Tablas = { usuarios: [], clientes: [], pedidos: [], aprobaciones: [], avisos: [] }

export async function TablasDeLaBase({ children }: { children: React.ReactNode }) {
  const usuario = await usuarioActual()
  const tablas = tiene(usuario, "ver_credito") ? await leerTablas() : VACIAS
  return (
    <ProveedorTablas tablas={tablas} usuario={usuario}>
      {children}
    </ProveedorTablas>
  )
}
