// Las 4 tablas del prototipo, a la vista: dónde vive cada dato y cómo se conectan.
// Próxima sesión: estas mismas tablas pasan a una base de datos.

import type { Metadata } from "next"

import { VerTablas } from "@/components/datos/ver-tablas"

export const metadata: Metadata = { title: "Datos · Ferremax" }

export default function PaginaDatos() {
  return <VerTablas />
}
