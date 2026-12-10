import { Suspense } from "react"

import { Puerta } from "@/components/puerta"
import { Tablero, TableroSegunUrl } from "@/components/tablero/tablero"

export default function PaginaTablero() {
  // El filtro vive en la URL (?le-toca=andres). Mientras se lee, se muestra el tablero sin filtro.
  return (
    <Puerta permiso="ver_credito">
      <Suspense fallback={<Tablero filtro="todos" />}>
        <TableroSegunUrl />
      </Suspense>
    </Puerta>
  )
}
