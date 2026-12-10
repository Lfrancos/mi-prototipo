// Bodega: la cola de alistamiento de cada sede, ya ordenada (src/lib/bodega.ts, docs/plans/orden-bodega.md).
// Se arma en el servidor y solo se manda lo que bodega necesita: turno, pedido, cliente, sede, fecha comprometida
// y el valor si Andrés le deja verlo. Nada de cupo, cartera ni motivos de crédito (docs/plans/permisos.md).

import type { Metadata } from "next"

import { Puerta } from "@/components/puerta"
import { colaDeBodega } from "@/lib/bodega"
import { leerTablas } from "@/lib/datos"
import { millones } from "@/lib/formato"
import { tiene } from "@/lib/permisos"
import { usuarioActual } from "@/lib/sesion"
import { pedidosCompletos, SEDES } from "@/lib/tablas"
import { armarTablero } from "@/lib/tablero"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Bodega · Ferremax" }

export default function PaginaBodega() {
  return (
    <Puerta permiso="ver_bodega">
      <ColasDeBodega />
    </Puerta>
  )
}

async function ColasDeBodega() {
  const usuario = await usuarioActual()
  const verValor = tiene(usuario, "ver_valor")
  const { tablero } = armarTablero(pedidosCompletos(await leerTablas()))
  const colas = SEDES.map((sede) => ({
    sede,
    turnos: colaDeBodega(tablero.aprobado, sede).map((t) => ({
      turno: t.turno,
      id: t.tarjeta.pedido.id,
      cliente: t.tarjeta.pedido.cliente,
      valor: verValor ? t.tarjeta.pedido.valor : null,
      vencido: t.vencido,
      texto: t.texto,
    })),
  }))

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-4 px-4 py-5 md:px-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Colas de bodega</h1>
        <p className="text-sm text-muted-foreground">
          Los pedidos aprobados, en el orden en que se alistan: vencidos primero, después la fecha comprometida más
          cercana; el mismo día, primero el de mayor valor. La herramienta solo ordena: alistar y despachar lo decide
          Nelson. Datos de ejemplo.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {colas.map(({ sede, turnos }) => {
          const vencidos = turnos.filter((t) => t.vencido).length
          return (
            <section key={sede} className="space-y-2 rounded-[4px] bg-muted/50 p-3">
              <h2 className="text-sm font-semibold">
                {sede} <span className="font-mono font-normal">({turnos.length})</span>
                {vencidos > 0 && <span className="ml-1 text-vencido">· ! {vencidos} {vencidos === 1 ? "vencido" : "vencidos"}</span>}
              </h2>
              {turnos.length === 0 ? (
                <p className="rounded-[4px] border border-dashed p-4 text-center text-xs text-muted-foreground">Sin pedidos por alistar</p>
              ) : (
                <ol className="space-y-2">
                  {turnos.map((t) => (
                    <li key={t.id} className={cn("flex gap-3 rounded-[4px] border bg-card p-3", t.vencido && "border-2 border-vencido p-[11px]")}>
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-semibold text-background",
                          t.vencido ? "bg-vencido" : "bg-foreground",
                        )}
                        aria-label={`Turno ${t.turno}`}
                      >
                        {t.turno}
                      </span>
                      <div className="min-w-0 text-sm">
                        <p className="font-mono font-semibold">{t.id}</p>
                        <p className="font-medium">{t.cliente}</p>
                        {t.valor !== null && <p className="font-mono text-xs text-muted-foreground">{millones(t.valor)}</p>}
                        <p className={cn("mt-1 text-xs", t.vencido ? "font-semibold text-vencido" : "text-muted-foreground")}>
                          {t.vencido && "! "}
                          {t.texto} · fecha comprometida
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
