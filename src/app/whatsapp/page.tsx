// WhatsApp: a qué celular se le escribe a Andrés Molina, si el programa de WhatsApp está prendido,
// y los últimos mensajes. Plan docs/plans/whatsapp-andres.md.

import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"

import { CelularAndres } from "@/components/whatsapp/celular-andres"
import { leerWhatsapp } from "@/lib/datos"
import { celularParaVer, programaPrendido } from "@/lib/whatsapp"

export const metadata: Metadata = { title: "WhatsApp · Ferremax" }

export default function PaginaWhatsapp() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-6 md:px-6">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">WhatsApp</h1>
        <p className="text-sm text-muted-foreground">
          Cuando un pedido le toca a Andrés Molina, le llega un WhatsApp con la ficha y el cupo. Él responde 1 para
          aprobar o 2 para rechazar, y el tablero cambia solo. Datos de ejemplo.
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Celular de Andrés Molina</h2>
        <p className="text-xs text-muted-foreground">En clase, pon aquí el celular de quien hace de Andrés.</p>
        <CelularAndres />
      </section>

      <Suspense fallback={<p className="text-sm text-muted-foreground">Leyendo los mensajes…</p>}>
        <EstadoYMensajes />
      </Suspense>
    </div>
  )
}

async function EstadoYMensajes() {
  await connection() // siempre recién leído: no va en caché
  const { avisos, estado } = await leerWhatsapp()
  const prendido = programaPrendido(estado)

  return (
    <>
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">El programa que manda los mensajes</h2>
        <p
          className={
            prendido
              ? "inline-block rounded-[4px] bg-aprobado-fondo px-2 py-1 text-sm text-aprobado"
              : "inline-block rounded-[4px] bg-aviso-fondo px-2 py-1 text-sm text-aviso"
          }
        >
          {prendido ? `✓ Prendido · sale desde ${celularParaVer(estado.numero)}` : "! Apagado · los mensajes esperan hasta que se prenda"}
        </p>
        {!prendido && (
          <p className="text-xs text-muted-foreground">
            Se prende en el computador con <code className="font-mono">npm run whatsapp</code>. La primera vez pide
            escanear un código QR con el WhatsApp del celular que manda.
          </p>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Últimos mensajes</h2>
        {avisos.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no hay mensajes.</p>
        ) : (
          <ul className="divide-y rounded-[4px] border bg-card">
            {avisos.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3 py-2 text-sm">
                <span className="font-mono">{a.pedidoId}</span>
                <span>
                  {a.estado === "enviado" && <span className="text-aprobado">✓ Enviado a {celularParaVer(a.celular)}</span>}
                  {a.estado === "pendiente" && <span className="text-aviso">… En camino</span>}
                  {a.estado === "fallo" && <span className="text-vencido">! No salió: {a.detalle}</span>}
                </span>
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {new Date(a.creado).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "short", timeStyle: "short" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
