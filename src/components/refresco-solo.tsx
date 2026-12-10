"use client"

// Vuelve a pedirle los datos al servidor cada pocos segundos, mientras la pestaña está a la vista.
// Así, cuando Andrés aprueba por WhatsApp, la tarjeta cambia sola en el tablero, sin recargar.
// No lee la base: le pide la página al servidor de la app, que es quien lee (regla 2 de AGENTS.md).

import { useRouter } from "next/navigation"
import { useEffect } from "react"

const CADA_MS = 4000

export function RefrescoSolo() {
  const router = useRouter()

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh()
    }, CADA_MS)
    return () => window.clearInterval(id)
  }, [router])

  return null
}
