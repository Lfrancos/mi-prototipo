// El servidor lee las 4 tablas de la base y se las pasa a las pantallas (useTablas()).

import { leerTablas } from "@/lib/datos"
import { ProveedorTablas } from "@/lib/memoria"

export async function TablasDeLaBase({ children }: { children: React.ReactNode }) {
  const tablas = await leerTablas()
  return <ProveedorTablas tablas={tablas}>{children}</ProveedorTablas>
}
