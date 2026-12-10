"use client"

// Conectar, escanear el QR y desconectar el WhatsApp desde la pantalla. La pantalla deja la orden en la base
// (ordenarWhatsapp) y el programa de WhatsApp la cumple; lo que se ve aquí llega con el refresco de cada 4 s.

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { useAcciones } from "@/lib/memoria"
import type { OrdenWhatsapp } from "@/lib/tablas/avisos"
import { celularParaVer } from "@/lib/whatsapp"

export type EstadoConexion = {
  /** El programa corre en el computador (latido reciente). */
  prendido: boolean
  conectado: boolean
  numero: string | null
  /** El QR ya dibujado (imagen), mientras espera que lo escaneen. */
  qrImagen: string | null
  orden: OrdenWhatsapp | null
}

export function ConexionWhatsapp({ estado }: { estado: EstadoConexion }) {
  // Se reinicia cuando cambia lo que dice el programa (conectó, salió el QR, se desconectó).
  return <Panel key={`${estado.prendido}-${estado.conectado}-${estado.qrImagen !== null}`} estado={estado} />
}

function Panel({ estado }: { estado: EstadoConexion }) {
  const acciones = useAcciones()
  const [pedido, setPedido] = useState<OrdenWhatsapp | null>(null)
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const ordenar = (o: OrdenWhatsapp) => {
    setError(null)
    setConfirmando(false)
    setPedido(o)
    acciones.ordenarWhatsapp(o).then((r) => {
      if (!r.ok) {
        setPedido(null)
        setError(r.mensaje)
      }
    })
  }
  const esperando = pedido ?? estado.orden
  const [prendiendo, setPrendiendo] = useState(false)

  const prender = () => {
    setError(null)
    setPrendiendo(true)
    acciones.prenderWhatsapp().then((r) => {
      if (!r.ok) {
        setPrendiendo(false)
        setError(r.mensaje)
      }
    })
  }

  if (!estado.prendido) {
    return (
      <Caja>
        <p className="inline-block rounded-[4px] bg-aviso-fondo px-2 py-1 text-sm text-aviso">! WhatsApp está apagado</p>
        {prendiendo ? (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Prendiendo… en unos segundos aparece aquí el código QR.
          </p>
        ) : (
          <Button size="sm" onClick={prender}>
            Prender WhatsApp
          </Button>
        )}
        <p className="text-xs text-muted-foreground">
          Mientras está apagado, los mensajes esperan. También se prende en el computador con{" "}
          <code className="font-mono">npm run whatsapp</code>.
        </p>
        <Error texto={error} />
      </Caja>
    )
  }

  if (estado.conectado) {
    return (
      <Caja>
        <p className="inline-block rounded-[4px] bg-aprobado-fondo px-2 py-1 text-sm text-aprobado">
          ✓ Conectado · los mensajes salen desde <span className="font-mono">{celularParaVer(estado.numero)}</span>
        </p>
        {esperando === "desconectar" ? (
          <p className="text-sm text-muted-foreground" aria-live="polite">Desconectando…</p>
        ) : confirmando ? (
          <div className="space-y-2 rounded-[4px] border border-foreground/30 p-3">
            <p className="text-sm font-medium">¿Desconectar? El celular deja de estar vinculado.</p>
            <p className="text-xs text-muted-foreground">Para volver a usarlo hay que pulsar «Conectar» y escanear un código nuevo.</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => ordenar("desconectar")}>
                Sí, desconectar
              </Button>
              <Button size="sm" variant="outline" onClick={() => setConfirmando(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setConfirmando(true)}>
            Desconectar
          </Button>
        )}
        <Error texto={error} />
      </Caja>
    )
  }

  if (estado.qrImagen) {
    return (
      <Caja>
        <p className="text-sm font-medium">Escanea este código con el celular que va a mandar los mensajes</p>
        <ol className="list-decimal space-y-0.5 pl-5 text-xs text-muted-foreground">
          <li>Abre WhatsApp en el celular.</li>
          <li>Entra a «Dispositivos vinculados» › «Vincular un dispositivo».</li>
          <li>Apunta la cámara a este código. Se renueva solo cada pocos segundos.</li>
        </ol>
        {/* eslint-disable-next-line @next/next/no-img-element -- es una imagen generada al vuelo (data URL) */}
        <img src={estado.qrImagen} alt="Código QR para vincular WhatsApp" width={264} height={264} className="rounded-[4px] border bg-white" />
        <Button size="sm" variant="outline" onClick={() => ordenar("desconectar")} disabled={esperando === "desconectar"}>
          Cancelar
        </Button>
        <Error texto={error} />
      </Caja>
    )
  }

  return (
    <Caja>
      <p className="inline-block rounded-[4px] border px-2 py-1 text-sm">○ Desconectado</p>
      {esperando === "conectar" ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Preparando el código QR… (tarda unos segundos)
        </p>
      ) : (
        <Button size="sm" onClick={() => ordenar("conectar")}>
          Conectar WhatsApp
        </Button>
      )}
      <Error texto={error} />
    </Caja>
  )
}

function Caja({ children }: { children: React.ReactNode }) {
  return <div className="space-y-3 rounded-[4px] border bg-card p-3">{children}</div>
}

function Error({ texto }: { texto: string | null }) {
  return texto ? <p className="text-xs text-vencido">{texto}</p> : null
}
