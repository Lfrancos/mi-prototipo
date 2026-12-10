// Panel de permisos: solo Andrés, el dueño. Una tarjeta por persona con interruptores en palabras simples
// (docs/plans/permisos.md). Lo que apaga aquí deja de verse y de poderse hacer apenas la persona recarga.

import type { Metadata } from "next"

import { PanelPermisos } from "@/components/cuentas/panel-permisos"
import { Puerta } from "@/components/puerta"
import { leerTablas } from "@/lib/datos"

export const metadata: Metadata = { title: "Permisos · Ferremax" }

export default function PaginaPermisos() {
  return (
    <Puerta permiso="gerente">
      <Panel />
    </Puerta>
  )
}

async function Panel() {
  const { usuarios } = await leerTablas()
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Permisos</h1>
        <p className="text-sm text-muted-foreground">
          Tú decides qué ve y qué hace cada persona. Apaga un interruptor y, apenas esa persona recarga, deja de verlo:
          el servidor ni siquiera le manda esos datos. Datos de ejemplo.
        </p>
      </div>
      <PanelPermisos usuarios={usuarios} />
    </div>
  )
}
