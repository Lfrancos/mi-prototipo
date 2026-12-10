import type { Metadata } from "next"

export const metadata: Metadata = { title: "Sin permisos · Ferremax" }

export default function SinPermisos() {
  return (
    <div className="mx-auto max-w-md space-y-2 px-4 py-16">
      <h1 className="text-xl font-semibold tracking-tight">Por ahora no tienes nada para ver</h1>
      <p className="text-sm text-muted-foreground">
        Andrés Molina te quitó los permisos o todavía no te los ha dado. Él los maneja en «Permisos».
      </p>
    </div>
  )
}
