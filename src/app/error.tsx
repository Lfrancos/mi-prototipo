"use client"

// Si la base de datos no responde al leer, se ve esto en vez de un error técnico.

import { Button } from "@/components/ui/button"

export default function ErrorAlLeer({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto w-full max-w-xl space-y-3 px-4 py-10 text-sm">
      <p className="text-base font-semibold">No se pudieron leer los datos.</p>
      <p className="text-muted-foreground">La base de datos no respondió. Intenta de nuevo en un momento.</p>
      <Button onClick={() => reset()}>Intentar de nuevo</Button>
    </div>
  )
}
