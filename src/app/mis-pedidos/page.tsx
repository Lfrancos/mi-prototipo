// Portal del cliente: solo sus pedidos y en qué paso va cada uno (docs/plans/permisos.md).
// Se arma en el servidor y solo se manda lo suyo: nada de cupo, cartera, motivos internos ni pedidos de otros.

import type { Metadata } from "next"

import { Puerta } from "@/components/puerta"
import { colaDeBodega } from "@/lib/bodega"
import { leerTablas } from "@/lib/datos"
import { millones } from "@/lib/formato"
import { tiene } from "@/lib/permisos"
import { usuarioActual } from "@/lib/sesion"
import { pedidosCompletos } from "@/lib/tablas"
import { armarTablero, type Tarjeta } from "@/lib/tablero"
import { cn } from "@/lib/utils"
import { hora } from "@/lib/whatsapp"

export const metadata: Metadata = { title: "Mis pedidos · Ferremax" }

export default function PaginaMisPedidos() {
  return (
    <Puerta permiso="cliente">
      <MisPedidos />
    </Puerta>
  )
}

type Paso = { titulo: string; detalle?: string; estado: "hecho" | "ahora" | "no" | "despues" }

function pasosDe(t: Tarjeta, aprobados: Tarjeta[], fechaDecision: string | null): Paso[] {
  const recibido: Paso = { titulo: "Recibido", estado: "hecho" }
  const despues = (titulo: string): Paso => ({ titulo, estado: "despues" })

  if (t.columna === "falta-dato" || t.columna === "aprobar") {
    return [
      recibido,
      {
        titulo: "Revisión de crédito",
        estado: "ahora",
        detalle: t.columna === "falta-dato" ? "Falta un dato de tu cuenta. Tu vendedor te va a contactar." : "Lo está revisando el equipo de crédito.",
      },
      despues("Aprobado"),
      despues("En bodega"),
      despues("Despachado"),
    ]
  }
  const cuando = fechaDecision ? ` · ${hora(fechaDecision)}` : ""
  if (t.columna === "rechazado") {
    return [recibido, { titulo: "Revisión de crédito", estado: "hecho" }, { titulo: "No aprobado", estado: "no", detalle: `Tu vendedor te explica los siguientes pasos${cuando}.` }]
  }
  const turno = colaDeBodega(aprobados, t.pedido.sede).find((x) => x.tarjeta.pedido.id === t.pedido.id)
  return [
    recibido,
    { titulo: "Revisión de crédito", estado: "hecho" },
    { titulo: "Aprobado", estado: "hecho", detalle: cuando ? `Aprobado${cuando}` : undefined },
    {
      titulo: "En bodega",
      estado: "ahora",
      detalle: turno ? `Turno ${turno.turno} en la cola de ${t.pedido.sede}. Fecha prometida: ${turno.texto.toLowerCase()}.` : undefined,
    },
    despues("Despachado"),
  ]
}

async function MisPedidos() {
  const usuario = await usuarioActual()
  const tablas = await leerTablas()
  const { todas, tablero } = armarTablero(pedidosCompletos(tablas))
  const verValor = tiene(usuario, "ver_valor")
  const mios = todas
    .filter((t) => t.pedido.clienteId === usuario?.clienteId)
    .map((t) => ({
      id: t.pedido.id,
      sede: t.pedido.sede,
      valor: verValor ? t.pedido.valor : null,
      pasos: pasosDe(t, tablero.aprobado, tablas.aprobaciones.find((a) => a.pedidoId === t.pedido.id)?.fecha ?? null),
    }))

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Mis pedidos</h1>
        <p className="text-sm text-muted-foreground">{usuario?.nombre} · en qué paso va cada pedido. Datos de ejemplo.</p>
      </div>
      {mios.length === 0 ? (
        <p className="rounded-[4px] border border-dashed p-6 text-center text-sm text-muted-foreground">Todavía no tienes pedidos.</p>
      ) : (
        mios.map((p) => (
          <section key={p.id} className="space-y-3 rounded-[4px] border bg-card p-4">
            <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
              <span className="font-mono font-semibold">{p.id}</span>
              <span className="text-muted-foreground">Sede {p.sede}</span>
              {p.valor !== null && <span className="font-mono">{millones(p.valor)}</span>}
            </p>
            <ol className="grid gap-2 sm:grid-cols-5">
              {p.pasos.map((s, i) => (
                <li
                  key={s.titulo}
                  className={cn(
                    "rounded-[4px] border p-2 text-xs",
                    s.estado === "hecho" && "border-aprobado/40 bg-aprobado-fondo text-aprobado",
                    s.estado === "ahora" && "border-2 border-foreground font-medium",
                    s.estado === "no" && "bg-foreground text-background",
                    s.estado === "despues" && "border-dashed text-muted-foreground",
                  )}
                >
                  <span className="block font-semibold">
                    {s.estado === "hecho" ? "✓" : s.estado === "ahora" ? "●" : s.estado === "no" ? "✕" : "○"} {i + 1}. {s.titulo}
                  </span>
                  {s.estado === "ahora" && <span className="block">Aquí va</span>}
                  {s.detalle && <span className="mt-1 block font-normal">{s.detalle}</span>}
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </div>
  )
}
