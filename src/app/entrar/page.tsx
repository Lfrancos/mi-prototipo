// Entrar con correo y clave. Las cuentas las crea Lorenzo en Supabase (docs/plans/permisos.md).

import type { Metadata } from "next"

import { FormularioEntrar } from "@/components/cuentas/formulario-entrar"

export const metadata: Metadata = { title: "Entrar · Ferremax" }

export default function PaginaEntrar() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-16">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Entrar a Ferremax</h1>
        <p className="text-sm text-muted-foreground">
          Cada persona ve solo lo que le corresponde: crédito, bodega o sus propios pedidos. Prototipo con datos de ejemplo.
        </p>
      </div>
      <FormularioEntrar />
    </div>
  )
}
