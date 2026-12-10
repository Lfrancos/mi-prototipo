"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"

import { salir } from "@/lib/acciones"
import { useUsuario } from "@/lib/memoria"
import { inicioDe, menuDe } from "@/lib/permisos"
import { cn } from "@/lib/utils"

import { Avatar } from "./marcas"

/** El menú y quién entró salen de sus permisos (src/lib/permisos.ts). Sin nadie adentro: solo el logo. */
export function Encabezado() {
  const ruta = usePathname()
  const router = useRouter()
  const usuario = useUsuario()
  const [saliendo, setSaliendo] = useState(false)
  const menu = usuario ? menuDe(usuario) : []
  const inicio = usuario ? (inicioDe(usuario) ?? "/sin-permisos") : "/entrar"

  const cerrar = () => {
    setSaliendo(true)
    salir().then(() => {
      router.replace("/entrar")
      router.refresh()
    })
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-6 px-4 md:px-6">
        <Link href={inicio} className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-[4px] bg-foreground text-sm font-bold text-background">
            F
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">Ferremax</span>
            <span className="block text-[11px] text-muted-foreground">{usuario?.tipo === "cliente" ? "Portal de clientes" : "Aprobación de crédito"}</span>
          </span>
        </Link>

        <nav aria-label="Menú" className="flex h-full items-stretch gap-1">
          {menu.map((m) => {
            const activo = m.href === "/" ? ruta === "/" || ruta.startsWith("/pedido") : ruta.startsWith(m.href)
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={activo ? "page" : undefined}
                className={cn(
                  "flex items-center border-b-2 px-3 text-sm transition-colors",
                  activo ? "border-foreground font-semibold" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {m.texto}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <span
            className="hidden rounded-[4px] border border-dashed border-foreground/40 px-1.5 py-0.5 text-[11px] leading-tight sm:inline-block"
            title="Los cambios se guardan en la base de datos. Los datos son de ejemplo, inventados."
          >
            <span className="block font-medium">Con base de datos · datos de ejemplo</span>
            <span className="block text-muted-foreground">Lo que cambies se queda al recargar</span>
          </span>
          {usuario && (
            <span className="flex items-center gap-2 text-sm">
              <Avatar persona={{ nombre: usuario.nombre, corto: usuario.nombre, iniciales: usuario.iniciales, rol: usuario.rol }} className="border-0" />
              <span className="hidden leading-tight md:block">
                <span className="block font-medium">{usuario.nombre}</span>
                <span className="block text-[11px] text-muted-foreground">{usuario.rol}</span>
              </span>
              <button type="button" onClick={cerrar} disabled={saliendo} className="ml-1 text-xs underline underline-offset-4">
                {saliendo ? "Saliendo…" : "Salir"}
              </button>
            </span>
          )}
        </div>
      </div>
    </header>
  )
}
