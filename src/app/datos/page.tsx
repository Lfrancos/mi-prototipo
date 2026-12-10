// Las 4 tablas del prototipo, a la vista: dónde vive cada dato y cómo se conectan.
// Se leen de la base de datos.

import type { Metadata } from "next"

import { VerTablas } from "@/components/datos/ver-tablas"
import { Puerta } from "@/components/puerta"

export const metadata: Metadata = { title: "Datos · Ferremax" }

export default function PaginaDatos() {
  return (
    <Puerta permiso="ver_credito">
      <VerTablas />
    </Puerta>
  )
}
