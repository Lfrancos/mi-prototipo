"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { entrar } from "@/lib/acciones"

const CAMPO = "w-full rounded-[4px] border bg-card px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export function FormularioEntrar() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [entrando, setEntrando] = useState(false)

  async function enviar(datos: FormData) {
    setEntrando(true)
    setError(null)
    const r = await entrar(String(datos.get("correo") ?? ""), String(datos.get("clave") ?? ""))
    if (!r.ok) {
      setEntrando(false)
      setError(r.mensaje)
      return
    }
    router.replace(r.inicio)
    router.refresh()
  }

  return (
    <form action={enviar} className="space-y-4 rounded-[4px] border bg-card p-5">
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Correo</span>
        <input name="correo" type="email" autoComplete="username" required className={CAMPO} />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Clave</span>
        <input name="clave" type="password" autoComplete="current-password" required className={CAMPO} />
      </label>
      {error && (
        <p role="alert" className="rounded-[4px] bg-foreground px-3 py-2 text-sm text-background">
          {error}
        </p>
      )}
      <Button type="submit" disabled={entrando} className="w-full">
        {entrando ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  )
}
