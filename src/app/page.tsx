import { Suspense } from "react"

import { Tablero, TableroSegunUrl } from "@/components/tablero/tablero"

export default function PaginaTablero() {
  // El filtro vive en la URL (?le-toca=andres). Mientras se lee, se muestra el tablero sin filtro.
  return (
    <Suspense fallback={<Tablero filtro="todos" />}>
      <TableroSegunUrl />
    </Suspense>
  )
}
