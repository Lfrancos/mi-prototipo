"use client"

// Todo lo de un pedido. Se usa igual en el modal y en la página completa /pedido/[id].
// Orden de lectura: quién es → a quién le toca → qué hay que hacer → por qué → datos.

import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { textoBorrador } from "@/lib/borrador"
import { textoEspera } from "@/lib/espera"
import { millones } from "@/lib/formato"
import { useAcciones, useTablas, useUsuario } from "@/lib/memoria"
import { comoDecide, tiene } from "@/lib/permisos"
import { hayQueEscribir, hayQueLlamar } from "@/lib/reglas"
import type { Decision, PedidoCompleto } from "@/lib/tablas"
import { COLUMNAS, RESPONSABLES, tarjetaDe, type Tarjeta } from "@/lib/tablero"
import { cn } from "@/lib/utils"
import { avisosDelPedido, celularParaVer, hora } from "@/lib/whatsapp"

import { Avatares, EtiquetaEstado, Pendiente, QuienDecide } from "./marcas"

export function DetallePedido({ pedido, Titulo = "h1" }: { pedido: PedidoCompleto; Titulo?: "h1" | "h2" }) {
  const t = tarjetaDe(pedido)
  const columna = COLUMNAS.find((c) => c.id === t.columna)!
  const leToca = t.responsable ? RESPONSABLES[t.responsable] : null

  const acciones = useAcciones()
  // Si la base rechaza algo, se muestra aquí con un mensaje claro.
  const [error, setError] = useState<string | null>(null)
  const avisar = (r: { ok: boolean; mensaje?: string }) => setError(r.ok ? null : (r.mensaje ?? null))

  const decidir = (d: Decision) => {
    setError(null)
    acciones.decidir(pedido.id, d).then(avisar)
  }
  // La cartera vencida es del cliente: cambia la fila en «clientes» y afecta a todos sus pedidos.
  const cambiarCartera = (v: boolean) => {
    setError(null)
    acciones.cambiarCartera(pedido.clienteId, v).then(avisar)
  }
  const marcarEnviado = () => {
    setError(null)
    acciones.marcarEnviado(pedido.id).then(avisar)
  }
  const guardandoPedido = acciones.guardando(pedido.id)
  const guardandoCliente = acciones.guardando(pedido.clienteId)

  return (
    <div className="space-y-5">
      {/* 1. Quién es */}
      <div className="space-y-1 pr-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-semibold">{pedido.id}</span>
          <EtiquetaEstado estado={t.estado} />
          {/* En «falta un dato» conserva su etiqueta y suma la de 3 días. */}
          {t.tresDias && t.estado !== "paso-72" && <EtiquetaEstado estado="paso-72" />}
          <span className="rounded-[4px] border border-dashed border-foreground/30 px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {pedido.origen === "prototipo" ? "creado en el prototipo · guardado en la base" : "datos de ejemplo"}
          </span>
        </div>
        <Titulo className="text-xl font-semibold tracking-tight">{pedido.cliente}</Titulo>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Dato etiqueta="Valor" valor={millones(pedido.valor)} mono />
          <Dato etiqueta="Sede" valor={pedido.sede} />
          <Dato etiqueta="Esperando" valor={textoEspera(pedido.horasEsperando)} mono resaltado={t.tresDias} />
        </p>
      </div>

      {/* 2. A quién le toca */}
      <div className="flex items-center gap-3 rounded-[4px] border bg-muted/50 p-3">
        <Avatares personas={leToca?.personas ?? columna.personas} />
        <div className="leading-tight">
          <p className="text-[11px] tracking-wide text-muted-foreground uppercase">{columna.paso}</p>
          <p className="text-sm font-semibold">
            {t.columna === "falta-dato"
              ? "Le toca al vendedor completar el dato"
              : leToca
                ? `${columna.titulo} · le toca a ${leToca.titulo}`
                : columna.titulo}
          </p>
        </div>
      </div>

      {/* 3. Qué hay que hacer */}
      <Seccion titulo="Qué hay que hacer">
        {error && (
          <p role="alert" className="rounded-[4px] bg-foreground px-3 py-2 text-sm text-background">
            <span className="font-semibold">No se puede · </span>
            {error}
          </p>
        )}
        <QueHacer
          t={t}
          onDecidir={decidir}
          onEnviado={marcarEnviado}
          enviado={pedido.mensajeEnviado}
          guardando={guardandoPedido}
        />
      </Seccion>

      <HistorialWhatsapp pedido={pedido} />

      {/* 4. Por qué */}
      <Seccion titulo={t.columna === "falta-dato" ? "Por qué está detenido" : "Por qué le toca a quien le toca"}>
        <ul className="divide-y rounded-[4px] border">
          {t.motivos.map((m) => (
            <li key={m.texto} className="flex items-start gap-3 p-3 text-sm">
              <QuienDecide decide={m.decide} conPalabra={false} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{m.texto}</p>
                {m.detalle && <p className="font-mono text-xs">{m.detalle}</p>}
                <p className="text-xs text-muted-foreground">Fuente: «{m.fuente}»</p>
              </div>
              <Link href={`/reglas#${m.regla}`} className="shrink-0 text-xs underline underline-offset-4">
                Ver regla
              </Link>
            </li>
          ))}
        </ul>
      </Seccion>

      {/* 5. Datos del cliente */}
      <Seccion titulo="Datos del cliente en el maestro">
        <p className="-mt-1 text-xs text-muted-foreground">
          Vienen de la tabla «clientes», fila{" "}
          <Link href={`/datos#${pedido.clienteId}`} className="font-mono underline underline-offset-4">
            {pedido.clienteId}
          </Link>
          .
        </p>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border bg-border text-sm sm:grid-cols-4">
          <Celda etiqueta="Cupo" valor={pedido.cupo === null ? "— sin cupo" : millones(pedido.cupo)} falta={pedido.cupo === null} />
          <Celda etiqueta="Otros abiertos" valor={millones(pedido.otrosAbiertos)} />
          <Celda etiqueta="Plazo" valor={pedido.plazoDias === null ? "— sin plazo" : `${pedido.plazoDias} días`} falta={pedido.plazoDias === null} />
          <Celda etiqueta="NIT" valor={pedido.tieneNit ? "Sí" : "— sin NIT"} falta={!pedido.tieneNit} />
        </dl>
        <label className="mt-2 flex items-center justify-between gap-3 rounded-[4px] border p-3 text-sm">
          <span>
            <span className="font-medium">Cartera vencida</span>
            <span className="block text-xs text-muted-foreground">
              <QuienDecide decide="persona" conPalabra={false} /> La confirma Sandra. Si cambia, el pedido se mueve de columna.
            </span>
          </span>
          <span className="flex items-center gap-2">
            <span className="font-medium">{guardandoCliente ? "Guardando…" : t.carteraVencida ? "Sí" : "No"}</span>
            <Switch
              checked={t.carteraVencida}
              onCheckedChange={cambiarCartera}
              disabled={guardandoCliente || t.columna === "aprobado" || t.columna === "rechazado"}
              aria-label={`Cartera vencida de ${pedido.cliente}`}
            />
          </span>
        </label>
      </Seccion>
    </div>
  )
}

function QueHacer({
  t,
  enviado,
  guardando,
  onEnviado,
  onDecidir,
}: {
  t: Tarjeta
  enviado: boolean
  guardando: boolean
  onEnviado: () => void
  onDecidir: (d: Decision) => void
}) {
  const { pedido, columna, responsable } = t
  const usuario = useUsuario()
  const como = comoDecide(usuario)

  // La decisión se ve recién confirmada por la base: mientras tanto, «guardando».
  if (guardando && (columna === "aprobado" || columna === "rechazado")) {
    return (
      <Caja>
        <p className="font-medium" aria-live="polite">
          Guardando {columna === "aprobado" ? "la aprobación" : "el rechazo"} en la base de datos…
        </p>
      </Caja>
    )
  }

  if (columna === "aprobado") {
    return (
      <Caja>
        <p className="font-medium">✓ Aprobado. Entró a la cola de alistamiento de {pedido.sede}.</p>
        <p className="text-xs text-muted-foreground">
          <QuienDecide decide="regla" conPalabra={false} /> Lo dice «Cola de alistamiento en bodega». Aprobó: {pedido.decididoPor?.nombre ?? "—"}
          {pedido.decididoVia === "whatsapp" ? ", por WhatsApp" : ""}.
        </p>
        <Pendiente>fecha comprometida: los datos de ejemplo no traen la fecha del pedido.</Pendiente>
      </Caja>
    )
  }

  if (columna === "rechazado") {
    return (
      <Caja>
        <p className="font-medium">✕ Rechazado. Salió del tablero.</p>
        {pedido.decididoPor && (
          <p className="text-xs text-muted-foreground">
            Rechazó: {pedido.decididoPor.nombre}
            {pedido.decididoVia === "whatsapp" ? ", por WhatsApp" : ""}.
          </p>
        )}
        <Pendiente>qué pasa después de un rechazo no está escrito.</Pendiente>
      </Caja>
    )
  }

  if (columna === "falta-dato") {
    const datos = [pedido.cupo === null && "el cupo", !pedido.tieneNit && "el NIT"].filter(Boolean).join(" y ")
    return (
      <Caja>
        <Paso n={1} principal>
          Pedirle {datos} al vendedor.
        </Paso>
        <p className="text-xs text-muted-foreground">No se puede aprobar ni rechazar hasta tener el dato.</p>
        <Pendiente>quién le pide el dato al vendedor no está escrito.</Pendiente>
      </Caja>
    )
  }

  // Los pasos salen de las horas y el valor, no del nombre del estado:
  // la marca de 3 días no cambia qué hay que hacer.
  const llamar = hayQueLlamar(pedido)
  const escribir = hayQueEscribir(pedido)
  const pasos: React.ReactNode[] = []
  if (llamar) {
    pasos.push(<Paso key="48" n={pasos.length + 1} principal>Llamar a Andrés Molina y avisarle al vendedor asignado.</Paso>)
  }
  if (escribir) {
    pasos.push(
      <div key="24" className="space-y-2">
        <Paso n={pasos.length + 1} principal={!llamar}>
          Escribirle a {responsable === "andres" ? "Andrés Molina" : "quien debe aprobar"}.{" "}
          {enviado && !guardando && <span className="ml-1 rounded-[4px] bg-aprobado-fondo px-1.5 py-0.5 text-xs text-aprobado">✓ Enviado</span>}
        </Paso>
        <Borrador t={t} enviado={enviado} guardando={guardando} onEnviado={onEnviado} />
      </div>,
    )
  }
  if (responsable === "andres" && como !== "andres") {
    pasos.push(
      <div key="andres" className="space-y-2">
        <Paso n={pasos.length + 1}>
          Esperar: lo aprueba o rechaza Andrés Molina. Sandra no puede aprobar por él.
        </Paso>
        {tiene(usuario, "whatsapp") && <PedirPorWhatsapp pedidoId={pedido.id} />}
      </div>,
    )
  } else if (!como) {
    pasos.push(
      <Paso key="sin-permiso" n={pasos.length + 1}>
        No tienes permiso para aprobar o rechazar. Se lo da Andrés en «Permisos».
      </Paso>,
    )
  } else {
    pasos.push(<Decidir key="decidir" n={pasos.length + 1} pedido={pedido} onDecidir={onDecidir} />)
  }

  return <Caja>{pasos}</Caja>
}

/** Le pide la decisión a Andrés por WhatsApp. La manda el programa de WhatsApp; la respuesta llega sola al tablero. */
function PedirPorWhatsapp({ pedidoId }: { pedidoId: string }) {
  const acciones = useAcciones()
  const [estado, setEstado] = useState<{ tipo: "listo" | "enviando" | "ok" | "error"; mensaje?: string }>({ tipo: "listo" })

  const pedir = () => {
    setEstado({ tipo: "enviando" })
    acciones.avisarAndres(pedidoId).then((r) => setEstado(r.ok ? { tipo: "ok" } : { tipo: "error", mensaje: r.mensaje }))
  }

  return (
    <div className="space-y-1 pl-7">
      <Button size="sm" variant="outline" onClick={pedir} disabled={estado.tipo === "enviando"}>
        Pedirle la decisión a Andrés por WhatsApp
      </Button>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {estado.tipo === "enviando" && "Dejando el mensaje…"}
        {estado.tipo === "ok" && (
          <>
            ✓ Mensaje en camino. Cuando Andrés responda, el pedido cambia solo. Ver <Link href="/whatsapp" className="underline">WhatsApp</Link>.
          </>
        )}
        {estado.tipo === "error" && estado.mensaje}
        {estado.tipo === "listo" && "Le llega la ficha con el cupo; responde 1 para aprobar o 2 para rechazar."}
      </p>
    </div>
  )
}

function Decidir({ n, pedido, onDecidir }: { n: number; pedido: PedidoCompleto; onDecidir: (d: Decision) => void }) {
  const [confirmando, setConfirmando] = useState(false)

  return (
    <div className="space-y-2">
      <Paso n={n} principal>
        Aprobar o rechazar.
      </Paso>
      {confirmando ? (
        <div className="space-y-2 rounded-[4px] border border-foreground/30 bg-card p-3">
          <p className="font-medium">
            ¿Rechazar el pedido <span className="font-mono">{pedido.id}</span>?
          </p>
          <Pendiente>con qué criterio se rechaza no está escrito. El prototipo solo cambia el estado.</Pendiente>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => onDecidir("rechazado")}>
              ✕ Sí, rechazar
            </Button>
            <Button size="sm" variant="outline" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2 pl-7">
          <Button onClick={() => onDecidir("aprobado")}>✓ Aprobar</Button>
          <Button variant="outline" onClick={() => setConfirmando(true)}>
            Rechazar
          </Button>
        </div>
      )}
    </div>
  )
}

function Borrador({
  t,
  enviado,
  guardando,
  onEnviado,
}: {
  t: Tarjeta
  enviado: boolean
  guardando: boolean
  onEnviado: () => void
}) {
  const [abierto, setAbierto] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const texto = textoBorrador(t)

  if (!abierto) {
    return (
      <div className="pl-7">
        <Button size="sm" variant="outline" onClick={() => setAbierto(true)}>
          ◆ Ver borrador del mensaje
        </Button>
      </div>
    )
  }

  return (
    <div className="ml-7 space-y-2 rounded-[4px] border bg-card p-3">
      <p className="text-xs font-medium">
        <span aria-hidden>◆</span> IA · borrador. Es una plantilla: no la escribió un modelo y no se envía sola.
      </p>
      <Textarea readOnly value={texto} rows={9} className="rounded-[4px] text-xs" />
      <Pendiente>el texto y el canal del mensaje no tienen regla escrita.</Pendiente>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(texto)
            setCopiado(true)
          }}
        >
          {copiado ? "✓ Copiado" : "Copiar texto"}
        </Button>
        <Button size="sm" disabled={enviado || guardando} onClick={onEnviado}>
          {guardando ? "Guardando…" : enviado ? "✓ Marcado como enviado" : "● Marcar como enviado"}
        </Button>
      </div>
    </div>
  )
}

/* ---------- piezas de maquetación ---------- */

/** El historial del WhatsApp: el mensaje que salió, lo que respondió Andrés y lo que quedó guardado, con la hora. */
function HistorialWhatsapp({ pedido }: { pedido: PedidoCompleto }) {
  const tablas = useTablas()
  const { todos } = avisosDelPedido(tablas.avisos, pedido.id)
  if (todos.length === 0) return null
  const decision = pedido.decididoVia === "whatsapp" ? tablas.aprobaciones.find((a) => a.pedidoId === pedido.id) : undefined

  return (
    <Seccion titulo="Historial de WhatsApp">
      <ol className="space-y-2 rounded-[4px] border bg-[#EFEAE2] p-3 text-sm">
        {todos.map((a) => (
          <li key={a.id} className="space-y-2">
            <Burbuja lado="sale" quien={`Ferremax → Andrés${a.celular ? ` (${celularParaVer(a.celular)})` : ""}`} cuando={a.enviado ?? a.creado}>
              <p className="whitespace-pre-wrap">{a.texto.replace(/\*/g, "").replace(/_/g, "")}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {a.estado === "enviado" && "✓ Enviado"}
                {a.estado === "pendiente" && "… En camino: sale cuando WhatsApp esté conectado"}
                {a.estado === "fallo" && `! No salió: ${a.detalle ?? ""}`}
              </p>
            </Burbuja>
            {a.respuesta && a.respondido && (
              <Burbuja lado="entra" quien="Andrés Molina" cuando={a.respondido}>
                <p className="whitespace-pre-wrap">{a.respuesta}</p>
              </Burbuja>
            )}
          </li>
        ))}
        {decision && (
          <li className="pt-1 text-center text-xs font-medium">
            <span className={cn("rounded-[4px] px-2 py-1", decision.decision === "aprobado" ? "bg-aprobado-fondo text-aprobado" : "bg-card")}>
              {decision.decision === "aprobado" ? "✓ Aprobado" : "✕ Rechazado"} por {pedido.decididoPor?.nombre ?? "Andrés Molina"} por WhatsApp · {hora(decision.fecha)}
            </span>
          </li>
        )}
      </ol>
    </Seccion>
  )
}

function Burbuja({ lado, quien, cuando, children }: { lado: "sale" | "entra"; quien: string; cuando: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex", lado === "entra" && "justify-end")}>
      <div className={cn("max-w-[85%] rounded-[4px] px-3 py-2 shadow-xs", lado === "sale" ? "bg-card" : "bg-[#D9FDD3]")}>
        <p className="mb-1 flex justify-between gap-3 text-[11px] font-medium text-muted-foreground">
          <span>{quien}</span>
          <span className="font-mono">{hora(cuando)}</span>
        </p>
        {children}
      </div>
    </div>
  )
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{titulo}</h3>
      {children}
    </section>
  )
}

function Caja({ children }: { children: React.ReactNode }) {
  return <div className="space-y-3 rounded-[4px] border border-foreground/20 bg-card p-3 text-sm">{children}</div>
}

function Paso({ n, principal, children }: { n: number; principal?: boolean; children: React.ReactNode }) {
  return (
    <p className={cn("flex gap-2", principal && "font-medium")}>
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground font-mono text-[11px] text-background">
        {n}
      </span>
      <span>{children}</span>
    </p>
  )
}

function Dato({ etiqueta, valor, mono, resaltado }: { etiqueta: string; valor: string; mono?: boolean; resaltado?: boolean }) {
  return (
    <span>
      <span className="text-muted-foreground">{etiqueta}: </span>
      <span className={cn("font-medium", mono && "font-mono", resaltado && "font-semibold text-vencido")}>{valor}</span>
    </span>
  )
}

function Celda({ etiqueta, valor, falta }: { etiqueta: string; valor: string; falta?: boolean }) {
  return (
    <div className={cn("bg-card p-2.5", falta && "bg-aviso-fondo text-aviso")}>
      <dt className="text-[11px] text-muted-foreground">{etiqueta}</dt>
      <dd className="font-mono font-medium">{valor}</dd>
    </div>
  )
}

