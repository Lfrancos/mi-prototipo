"use client"

import {
  DragDropProvider,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDragOperation,
  useDroppable,
} from "@dnd-kit/react"
import { PointerActivationConstraints } from "@dnd-kit/dom"
import { GripVertical } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { colaDeBodega, type Turno } from "@/lib/bodega"
import { textoEspera } from "@/lib/espera"
import { millones } from "@/lib/formato"
import { useAcciones, useTablas, useUsuario } from "@/lib/memoria"
import { comoDecide, tiene } from "@/lib/permisos"
import { puedeMover, sePuedeArrastrar } from "@/lib/movimientos"
import {
  armarTablero,
  COLUMNAS,
  FILTROS,
  leerFiltro,
  RESPONSABLES,
  type Columna,
  type ColumnaId,
  type Filtro,
  type Tarjeta,
} from "@/lib/tablero"
import { pedidosCompletos, SEDES, type PedidoCompleto } from "@/lib/tablas"
import { cn } from "@/lib/utils"
import { avisosDelPedido, hora, lineaWhatsapp } from "@/lib/whatsapp"

import { Avatar, Avatares, Chip, EtiquetaEstado, Leyenda, Pendiente, QuienDecide } from "./marcas"

// Mouse: arrastra después de moverse 6 px (un clic normal abre la tarjeta).
// Teclado: Espacio arrastra, flechas mueven, Espacio suelta, Escape cancela. Enter abre la tarjeta.
const SENSORES = [
  PointerSensor.configure({ activationConstraints: [new PointerActivationConstraints.Distance({ value: 6 })] }),
  KeyboardSensor.configure({
    keyboardCodes: {
      start: ["Space"],
      cancel: ["Escape"],
      end: ["Space", "Tab"],
      up: ["ArrowUp"],
      down: ["ArrowDown"],
      left: ["ArrowLeft"],
      right: ["ArrowRight"],
    },
  }),
]

/** Lee el filtro de la URL (?le-toca=andres). Va dentro de <Suspense> en la página. */
export function TableroSegunUrl() {
  const url = useSearchParams()
  return <Tablero filtro={leerFiltro(url.get("le-toca"))} creado={url.get("creado")} />
}

type Aviso = { tipo: "ok" | "no"; texto: string }

export function Tablero({ filtro, creado = null }: { filtro: Filtro; creado?: string | null }) {
  const router = useRouter()
  const tablas = useTablas()
  const pedidos = pedidosCompletos(tablas)
  const { tablero, conteo, siguiente, todas } = armarTablero(pedidos, filtro)
  const creados = pedidos.filter((p) => p.origen === "prototipo").length
  const acciones = useAcciones()
  const usuario = useUsuario()
  const como = comoDecide(usuario)
  const porId = new Map(todas.map((t) => [t.pedido.id, t]))

  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [porRechazar, setPorRechazar] = useState<Tarjeta | null>(null)
  const ultimoArrastre = useRef(0)

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 4500)
    return () => clearTimeout(t)
  }, [aviso])

  /** Guarda la decisión en la base. El aviso sale cuando la base responde; si rechaza, la tarjeta vuelve sola. */
  function decidir(t: Tarjeta, decision: "aprobado" | "rechazado") {
    acciones.decidir(t.pedido.id, decision).then((r) => {
      if (!r.ok) setAviso({ tipo: "no", texto: `${t.pedido.id}: ${r.mensaje}` })
      else if (decision === "aprobado") setAviso({ tipo: "ok", texto: `✓ ${t.pedido.id} aprobado. Entró a la cola de ${t.pedido.sede}.` })
      else setAviso({ tipo: "ok", texto: `✕ ${t.pedido.id} rechazado.` })
    })
  }

  const cambiarFiltro = (f: Filtro) => router.replace(f === "todos" ? "/" : `/?le-toca=${f}`, { scroll: false })

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-4 px-4 py-5 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Tablero de crédito</h1>
          <p className="text-sm text-muted-foreground">
            {pedidos.length - creados} pedidos de ejemplo
            {creados > 0 && ` y ${creados} ${creados === 1 ? "creado" : "creados"} por ti`}. Arrastra a «Aprobados» o «Rechazados» los que te tocan.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Leyenda />
          {tiene(usuario, "crear_pedidos") && (
            <>
              <PedidoRapido onError={(texto) => setAviso({ tipo: "no", texto })} />
              <Button render={<Link href="/pedido/nuevo" scroll={false} />} nativeButton={false}>
                + Agregar pedido
              </Button>
            </>
          )}
        </div>
      </div>

      {creado && porId.get(creado) && (
        <AvisoCreado tarjeta={porId.get(creado)!} onCerrar={() => router.replace("/", { scroll: false })} />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <BarraFiltro filtro={filtro} conteo={conteo} onCambiar={cambiarFiltro} />
        {siguiente && como === "sandra-marcela" && (
          <Link
            href={`/pedido/${siguiente.pedido.id}`}
            scroll={false}
            className="ml-auto flex items-center gap-2 rounded-[4px] border border-foreground/15 bg-mia px-3 py-1.5 text-sm hover:border-foreground/40"
          >
            Tu siguiente pedido
            <span className="font-mono font-semibold">{siguiente.pedido.id}</span>
            <span aria-hidden>→</span>
          </Link>
        )}
      </div>

      <DragDropProvider
        sensors={SENSORES}
        onDragStart={() => {
          ultimoArrastre.current = Date.now()
        }}
        onDragEnd={(evento) => {
          ultimoArrastre.current = Date.now()
          if (evento.canceled) return
          const { source, target } = evento.operation
          const t = source ? porId.get(String(source.id)) : undefined
          if (!t || !target || acciones.guardando(t.pedido.id)) return
          const destino = target.id as ColumnaId
          if (destino === t.columna) return

          const m = puedeMover(t, destino, como)
          if (!m.ok) {
            setAviso({ tipo: "no", texto: `${t.pedido.id}: ${m.motivo}` })
          } else if (m.decision === "rechazado") {
            setPorRechazar(t)
          } else {
            decidir(t, "aprobado")
          }
        }}
      >
        <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-6 md:px-6">
          <div className="grid min-w-max auto-cols-[minmax(260px,1fr)] grid-flow-col items-start gap-3 xl:min-w-0">
            {COLUMNAS.map((col) => (
              <ColumnaTablero
                key={col.id}
                columna={col}
                tarjetas={tablero[col.id]}
                porId={porId}
                filtrado={filtro !== "todos" && (col.id === "falta-dato" || col.id === "aprobar")}
                acabaDeArrastrar={() => Date.now() - ultimoArrastre.current < 400}
                destacado={creado}
              />
            ))}
          </div>
        </div>
      </DragDropProvider>

      <ConfirmarRechazo
        tarjeta={porRechazar}
        onCancelar={() => setPorRechazar(null)}
        onConfirmar={(t) => {
          setPorRechazar(null)
          decidir(t, "rechazado")
        }}
      />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {aviso && (
          <p
            className={cn(
              "pointer-events-auto max-w-lg rounded-[4px] px-4 py-2.5 text-sm shadow-lg",
              aviso.tipo === "ok" ? "bg-aprobado-fondo text-aprobado" : "bg-foreground text-background",
            )}
          >
            {aviso.tipo === "no" && <span className="font-semibold">No se puede · </span>}
            {aviso.texto}
          </p>
        )}
      </div>
    </div>
  )
}

/* ---------- Pedido rápido para Andrés (demostración del WhatsApp) ---------- */

function PedidoRapido({ onError }: { onError: (texto: string) => void }) {
  const router = useRouter()
  const acciones = useAcciones()
  const [creando, setCreando] = useState(false)

  const crear = () => {
    setCreando(true)
    acciones.crearPedidoRapido().then((r) => {
      setCreando(false)
      if (r.ok) router.replace(`/?creado=${r.pedidoId}`, { scroll: false })
      else onError(r.mensaje)
    })
  }

  return (
    <Button variant="outline" onClick={crear} disabled={creando} title="Crea un pedido de ejemplo de COP 25 M: le toca a Andrés y le sale el WhatsApp">
      {creando ? "Creando…" : "⚡ Pedido rápido para Andrés"}
    </Button>
  )
}

/* ---------- Línea de WhatsApp de la tarjeta ---------- */

/** Si se le escribió a Andrés y cómo va; si ya decidió por WhatsApp, quién y a qué hora. */
function LineaWhatsapp({ pedido }: { pedido: PedidoCompleto }) {
  const tablas = useTablas()
  if (pedido.decision && pedido.decididoVia === "whatsapp") {
    const fecha = tablas.aprobaciones.find((a) => a.pedidoId === pedido.id)?.fecha
    return (
      <p className={cn("text-xs font-medium", pedido.decision === "aprobado" ? "text-aprobado" : "text-foreground")}>
        {pedido.decision === "aprobado" ? "✓ Aprobó" : "✕ Rechazó"} {pedido.decididoPor?.nombre ?? "Andrés"} por WhatsApp
        {fecha ? ` · ${hora(fecha)}` : ""}
      </p>
    )
  }
  const linea = lineaWhatsapp(avisosDelPedido(tablas.avisos, pedido.id).ultimo)
  if (!linea || pedido.decision) return null
  return (
    <p
      className={cn(
        "text-xs font-medium",
        linea.tono === "ok" && "text-aprobado",
        linea.tono === "aviso" && "text-aviso",
        linea.tono === "vencido" && "text-vencido",
      )}
    >
      {linea.simbolo} {linea.texto}
      {linea.tono === "ok" && <span className="font-normal text-muted-foreground"> · esperando respuesta</span>}
    </p>
  )
}

/* ---------- Aviso después de crear un pedido ---------- */

function AvisoCreado({ tarjeta, onCerrar }: { tarjeta: Tarjeta; onCerrar: () => void }) {
  const columna = COLUMNAS.find((c) => c.id === tarjeta.columna)!
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    document.querySelector(`[data-pedido="${tarjeta.pedido.id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" })
  }, [tarjeta.pedido.id])

  return (
    <div ref={ref} role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[4px] border border-aprobado/40 bg-aprobado-fondo px-3 py-2 text-sm text-aprobado">
      <span className="font-medium">
        ✓ Pedido <span className="font-mono">{tarjeta.pedido.id}</span> creado.
      </span>
      <span className="text-foreground">
        Quedó en «{columna.paso} · {columna.titulo}»{tarjeta.accion ? `: ${tarjeta.accion.texto.toLowerCase()}.` : "."}
      </span>
      <span className="ml-auto flex gap-3">
        <Link href={`/pedido/${tarjeta.pedido.id}`} scroll={false} className="font-medium underline underline-offset-4">
          Ver pedido
        </Link>
        <button type="button" onClick={onCerrar} className="underline underline-offset-4">
          Cerrar
        </button>
      </span>
    </div>
  )
}

/* ---------- Filtro «Le toca a» ---------- */

function BarraFiltro({ filtro, conteo, onCambiar }: { filtro: Filtro; conteo: Record<Filtro, number>; onCambiar: (f: Filtro) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por a quién le toca">
      <span className="text-sm text-muted-foreground">Le toca a:</span>
      {FILTROS.map((f) => {
        const activo = f.id === filtro
        return (
          <button
            key={f.id}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambiar(f.id)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-full border pr-3 text-sm transition-colors",
              f.persona ? "pl-0.5" : "pl-3",
              activo ? "border-foreground bg-foreground text-background" : "bg-card hover:border-foreground/40",
            )}
          >
            {f.persona && <Avatar persona={f.persona} className={cn("size-6 border-0", activo && "bg-background/20")} />}
            {f.texto}
            <span className={cn("font-mono text-xs", activo ? "text-background/70" : "text-muted-foreground")}>{conteo[f.id]}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Columna (zona donde se suelta) ---------- */

function ColumnaTablero({
  columna,
  tarjetas,
  porId,
  filtrado,
  acabaDeArrastrar,
  destacado,
}: {
  columna: Columna
  tarjetas: Tarjeta[]
  porId: Map<string, Tarjeta>
  filtrado: boolean
  acabaDeArrastrar: () => boolean
  destacado: string | null
}) {
  const { ref, isDropTarget } = useDroppable({ id: columna.id })
  const { source } = useDragOperation()
  const arrastrada = source ? porId.get(String(source.id)) : undefined
  const como = comoDecide(useUsuario())
  const movimiento = arrastrada ? puedeMover(arrastrada, columna.id, como) : null
  const esOrigen = arrastrada?.columna === columna.id
  const permitido = movimiento?.ok === true

  return (
    <section
      ref={ref}
      aria-labelledby={`col-${columna.id}`}
      className={cn(
        "flex min-h-40 flex-col gap-2 rounded-[4px] border bg-muted/60 p-2 transition-[opacity,border-color,background-color]",
        arrastrada && !esOrigen && !permitido && "opacity-50",
        permitido && "border-2 border-dashed border-aprobado/60 bg-aprobado-fondo/40",
        permitido && isDropTarget && "border-solid border-aprobado bg-aprobado-fondo",
      )}
    >
      <header className="space-y-1.5 px-1 pt-1 pb-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{columna.paso}</span>
          <span className="ml-auto">
            <Avatares personas={columna.personas} />
          </span>
        </div>
        <div className="flex items-center gap-2">
          <h2 id={`col-${columna.id}`} className="text-sm font-semibold">
            {columna.titulo}
          </h2>
          <span className="rounded-full bg-card px-2 font-mono text-xs">{tarjetas.length}</span>
          {filtrado && <span className="text-[11px] text-muted-foreground">filtrado</span>}
        </div>
        <p className="text-xs text-muted-foreground">{columna.resumen}</p>
      </header>

      {permitido && (
        <p className="rounded-[4px] bg-card px-2 py-1.5 text-center text-xs font-medium text-aprobado">
          Suelta aquí para {columna.id === "aprobado" ? "aprobar" : "rechazar"}
        </p>
      )}
      {arrastrada && !esOrigen && movimiento && !movimiento.ok && isDropTarget && (
        <p className="rounded-[4px] bg-card px-2 py-1.5 text-xs">{movimiento.motivo}</p>
      )}

      {tarjetas.length === 0 ? (
        <p className="rounded-[4px] border border-dashed border-foreground/20 p-4 text-center text-xs text-muted-foreground">
          Sin pedidos
        </p>
      ) : columna.id === "aprobado" ? (
        SEDES.map((sede) => {
          const cola = colaDeBodega(tarjetas, sede)
          if (cola.length === 0) return null
          const vencidos = cola.filter((t) => t.vencido).length
          return (
            <div key={sede} className="space-y-2">
              <p className="px-1 text-xs font-semibold">
                Cola de bodega · {sede} <span className="font-mono font-normal">({cola.length})</span>
                {vencidos > 0 && (
                  <span className="ml-1 font-medium text-vencido">
                    · ! {vencidos} {vencidos === 1 ? "vencido" : "vencidos"}
                  </span>
                )}
              </p>
              {cola.map((turno) => (
                <TarjetaPedido
                  key={turno.tarjeta.pedido.id}
                  tarjeta={turno.tarjeta}
                  bodega={turno}
                  acabaDeArrastrar={acabaDeArrastrar}
                  destacada={turno.tarjeta.pedido.id === destacado}
                />
              ))}
            </div>
          )
        })
      ) : (
        tarjetas.map((t) => (
          <TarjetaPedido key={t.pedido.id} tarjeta={t} acabaDeArrastrar={acabaDeArrastrar} destacada={t.pedido.id === destacado} />
        ))
      )}
    </section>
  )
}

/* ---------- Tarjeta (se arrastra) ---------- */

function TarjetaPedido({
  tarjeta,
  bodega,
  acabaDeArrastrar,
  destacada = false,
}: {
  tarjeta: Tarjeta
  /** Su lugar en la cola de bodega de su sede (solo en «Aprobados»). */
  bodega?: Turno<Tarjeta>
  acabaDeArrastrar: () => boolean
  destacada?: boolean
}) {
  const { pedido, estado, tresDias, motivos, accion, columna, responsable } = tarjeta
  const guardando = useAcciones().guardando(pedido.id)
  const como = comoDecide(useUsuario())
  const arrastrable = sePuedeArrastrar(tarjeta) && !guardando && como !== null
  const { ref, isDragging } = useDraggable({ id: pedido.id, disabled: !arrastrable })
  const enCurso = responsable !== null
  const leToca = responsable ? RESPONSABLES[responsable] : null
  // «Mía»: lo que le toca a quien entró (Andrés: lo suyo; Sandra o Marcela: lo de ellas).
  const esMia = responsable !== null && responsable === como

  return (
    // El enlace mismo es lo que se arrastra: dnd-kit no arranca un arrastre que empieza
    // dentro de un enlace, salvo que ese enlace sea el elemento arrastrable.
    <Link
        ref={ref}
        href={`/pedido/${pedido.id}`}
        scroll={false}
        draggable={false}
        data-pedido={pedido.id}
        aria-busy={guardando || undefined}
        onClick={(e) => {
          // Al terminar de arrastrar, el navegador dispara un clic: no abrir el modal.
          if (acabaDeArrastrar()) e.preventDefault()
        }}
        className={cn(
          "block space-y-2 rounded-[4px] bg-card shadow-xs transition-colors select-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          // La marca de 3 días: borde rojo de 2 px (1 px menos de relleno, para que la tarjeta mida lo mismo).
          tresDias ? "border-2 border-vencido p-[11px]" : "border p-3 hover:border-foreground/40",
          arrastrable && "cursor-grab active:cursor-grabbing",
          isDragging && "opacity-60 shadow-lg",
          esMia && "bg-mia",
          destacada && "ring-2 ring-foreground ring-offset-2",
          columna === "rechazado" && "opacity-80",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="flex items-center gap-1">
            {arrastrable && <GripVertical aria-hidden className="-ml-1 size-3.5 text-muted-foreground" />}
            {bodega && (
              <span
                title={`Turno ${bodega.turno} en la cola de bodega de ${pedido.sede}`}
                className={cn(
                  "mr-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[11px] font-semibold text-background",
                  bodega.vencido ? "bg-vencido" : "bg-foreground",
                )}
              >
                {bodega.turno}
              </span>
            )}
            <span className="font-mono text-sm font-semibold">{pedido.id}</span>
            {pedido.origen === "prototipo" && <span className="ml-1 rounded-[4px] bg-foreground px-1 text-[10px] font-medium text-background">Nuevo</span>}
          </span>
          {guardando ? (
            <span className="text-[11px] text-muted-foreground">Guardando…</span>
          ) : (
            <span className="flex flex-wrap justify-end gap-1">
              <EtiquetaEstado estado={estado} corto />
              {/* En «falta un dato» la tarjeta conserva su etiqueta y suma la de 3 días. */}
              {tresDias && estado !== "paso-72" && <EtiquetaEstado estado="paso-72" corto />}
            </span>
          )}
        </div>

        <div>
          <p className="text-sm leading-snug font-medium">{pedido.cliente}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="font-mono text-foreground">{millones(pedido.valor)}</span>
            <span aria-hidden>·</span>
            <span>{pedido.sede}</span>
            {enCurso && (
              <>
                <span aria-hidden>·</span>
                <span className={cn("font-mono", tresDias && "font-semibold text-vencido")}>{textoEspera(pedido.horasEsperando)}</span>
              </>
            )}
          </p>
        </div>

        {columna === "aprobar" && leToca && (
          <p className="flex items-center gap-2 text-xs">
            <Avatares personas={leToca.personas} />
            <span>
              Le toca a <span className="font-medium">{esMia ? (como === "andres" ? "ti" : "ti (o a Marcela)") : leToca.titulo}</span>
            </span>
          </p>
        )}

        {enCurso && !esMia && (
          <div className="flex flex-wrap gap-1">
            {motivos.map((m) => (
              <Chip key={m.etiqueta}>{m.etiqueta}</Chip>
            ))}
          </div>
        )}

        {accion && (
          <p className="flex items-center gap-1.5 border-t pt-2 text-xs font-medium">
            <QuienDecide decide={accion.decide} conPalabra={false} />
            {accion.texto}
          </p>
        )}

        {bodega && (
          <p className={cn("flex items-center gap-1.5 text-xs", bodega.vencido ? "font-semibold text-vencido" : "text-muted-foreground")}>
            <QuienDecide decide="regla" conPalabra={false} />
            {bodega.vencido && "! "}
            {bodega.texto}
            <span className="font-normal text-muted-foreground">· fecha comprometida</span>
          </p>
        )}

        <LineaWhatsapp pedido={pedido} />
      </Link>
  )
}

/* ---------- Confirmar rechazo al soltar ---------- */

function ConfirmarRechazo({
  tarjeta,
  onCancelar,
  onConfirmar,
}: {
  tarjeta: Tarjeta | null
  onCancelar: () => void
  onConfirmar: (t: Tarjeta) => void
}) {
  return (
    <Dialog open={tarjeta !== null} onOpenChange={(abierto) => !abierto && onCancelar()}>
      <DialogContent className="rounded-[4px] sm:max-w-md">
        {tarjeta && (
          <>
            <DialogHeader>
              <DialogTitle>
                ¿Rechazar el pedido <span className="font-mono">{tarjeta.pedido.id}</span>?
              </DialogTitle>
              <DialogDescription>
                {tarjeta.pedido.cliente} · {tarjeta.pedido.sede} · {millones(tarjeta.pedido.valor)}
              </DialogDescription>
            </DialogHeader>
            <Pendiente>con qué criterio se rechaza y qué pasa después no está escrito. El prototipo solo cambia el estado.</Pendiente>
            <DialogFooter>
              <Button variant="outline" onClick={onCancelar}>
                Cancelar
              </Button>
              <Button onClick={() => onConfirmar(tarjeta)}>✕ Sí, rechazar</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
