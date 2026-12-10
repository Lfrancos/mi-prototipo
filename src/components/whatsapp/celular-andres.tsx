"use client"

// Cambia el celular al que se le escribe a Andrés Molina. Se guarda en la base (usuarios.celular).

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { useAcciones, useTablas } from "@/lib/memoria"
import { USUARIO_ANDRES } from "@/lib/tablas"
import { celularParaVer } from "@/lib/whatsapp"

export function CelularAndres() {
  const andres = useTablas().usuarios.find((u) => u.id === USUARIO_ANDRES)
  const acciones = useAcciones()
  const [texto, setTexto] = useState("")
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null)
  const [guardando, setGuardando] = useState(false)

  const guardar = (e: React.FormEvent) => {
    e.preventDefault()
    setGuardando(true)
    setAviso(null)
    acciones.guardarCelularAndres(texto).then((r) => {
      setGuardando(false)
      if (r.ok) {
        setTexto("")
        setAviso({ ok: true, texto: `✓ Guardado: ${celularParaVer(r.celular)}` })
      } else setAviso({ ok: false, texto: r.mensaje })
    })
  }

  return (
    <div className="space-y-2 rounded-[4px] border bg-card p-3">
      <p className="text-sm">
        Ahora: <span className="font-mono font-medium">{celularParaVer(andres?.celular)}</span>
      </p>
      <form onSubmit={guardar} className="flex flex-wrap items-center gap-2">
        <label htmlFor="celular" className="sr-only">
          Celular nuevo de Andrés
        </label>
        <input
          id="celular"
          inputMode="tel"
          autoComplete="off"
          placeholder="300 123 4567"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="h-8 w-48 rounded-[4px] border bg-background px-2 font-mono text-sm"
        />
        <Button type="submit" size="sm" disabled={guardando || texto.trim() === ""}>
          Guardar celular
        </Button>
      </form>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {aviso ? <span className={aviso.ok ? "text-aprobado" : "text-vencido"}>{aviso.texto}</span> : "Con indicativo. Si es de Colombia, basta con los 10 dígitos."}
      </p>
    </div>
  )
}
