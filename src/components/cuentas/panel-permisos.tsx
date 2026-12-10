"use client"

import { useOptimistic, useState, useTransition } from "react"

import { Avatar } from "@/components/tablero/marcas"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { asignarCorreo, cambiarPermiso } from "@/lib/acciones"
import { PERMISOS, permisosPara, type Permiso } from "@/lib/permisos"
import type { Usuario } from "@/lib/tablas"

const TIPO: Record<Usuario["tipo"], string> = {
  gerente: "Dueño",
  credito: "Crédito",
  bodega: "Bodega",
  cliente: "Cliente",
}

export function PanelPermisos({ usuarios }: { usuarios: Usuario[] }) {
  const orden: Usuario["tipo"][] = ["gerente", "credito", "bodega", "cliente"]
  const lista = [...usuarios].sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo) || a.id.localeCompare(b.id))
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {lista.map((u) => (
        <TarjetaPersona key={u.id} usuario={u} />
      ))}
    </div>
  )
}

function TarjetaPersona({ usuario }: { usuario: Usuario }) {
  const [permisos, cambiar] = useOptimistic(usuario.permisos, (actual: Permiso[], [p, on]: [Permiso, boolean]) =>
    on ? [...actual, p] : actual.filter((x) => x !== p),
  )
  const [, empezar] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const alternar = (p: Permiso, on: boolean) =>
    empezar(async () => {
      cambiar([p, on])
      const r = await cambiarPermiso(usuario.id, p, on)
      setError(r.ok ? null : r.mensaje)
    })

  return (
    <section className="space-y-3 rounded-[4px] border bg-card p-4">
      <div className="flex items-center gap-3">
        <Avatar persona={{ nombre: usuario.nombre, corto: usuario.nombre, iniciales: usuario.iniciales, rol: usuario.rol }} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="font-semibold">{usuario.nombre}</p>
          <p className="text-xs text-muted-foreground">
            {usuario.rol} · {TIPO[usuario.tipo]}
          </p>
        </div>
      </div>

      <Correo usuario={usuario} />

      {usuario.tipo === "gerente" ? (
        <p className="rounded-[4px] bg-muted px-3 py-2 text-sm">Tiene todo. Es el dueño: sus permisos no se pueden quitar.</p>
      ) : (
        <ul className="divide-y rounded-[4px] border">
          {permisosPara(usuario.tipo).map((p) => {
            const on = permisos.includes(p)
            return (
              <li key={p} className="flex items-center justify-between gap-3 p-3">
                <span className="text-sm">
                  <span className="font-medium">{PERMISOS[p].texto}</span>
                  <span className="block text-xs text-muted-foreground">{PERMISOS[p].detalle}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-xs font-medium">
                  {on ? "Sí" : "No"}
                  <Switch checked={on} onCheckedChange={(v) => alternar(p, v)} aria-label={`${PERMISOS[p].texto}: ${usuario.nombre}`} />
                </span>
              </li>
            )
          })}
          {usuario.tipo === "cliente" && (
            <li className="p-3 text-xs text-muted-foreground">Siempre ve solo sus propios pedidos y en qué paso van.</li>
          )}
        </ul>
      )}
      {error && <p role="alert" className="text-sm text-vencido">{error}</p>}
    </section>
  )
}

/** El correo de la cuenta con la que entra esta persona (la que Lorenzo creó en Supabase). */
function Correo({ usuario }: { usuario: Usuario }) {
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function guardar(datos: FormData) {
    setGuardando(true)
    const r = await asignarCorreo(usuario.id, String(datos.get("correo") ?? ""))
    setGuardando(false)
    if (r.ok) setEditando(false)
    setError(r.ok ? null : r.mensaje)
  }

  if (!editando) {
    return (
      <p className="flex items-center justify-between gap-2 text-xs">
        <span>
          Entra con: <span className="font-mono">{usuario.correo ?? "— sin cuenta todavía"}</span>
        </span>
        {usuario.tipo !== "gerente" && (
          <button type="button" onClick={() => setEditando(true)} className="underline underline-offset-4">
            {usuario.correo ? "Cambiar" : "Asignar cuenta"}
          </button>
        )}
      </p>
    )
  }
  return (
    <form action={guardar} className="space-y-1">
      <div className="flex gap-2">
        <input
          name="correo"
          type="email"
          defaultValue={usuario.correo ?? ""}
          placeholder="correo@ejemplo.com"
          className="min-w-0 flex-1 rounded-[4px] border bg-card px-2 py-1 font-mono text-xs"
        />
        <Button type="submit" size="sm" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setEditando(false)}>
          Cancelar
        </Button>
      </div>
      {error && <p className="text-xs text-vencido">{error}</p>}
    </form>
  )
}
