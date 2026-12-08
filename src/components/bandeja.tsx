"use client"

import { useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { PEDIDOS_EJEMPLO, SEDES, type Pedido } from "@/lib/datos-ejemplo"
import { useGuardado } from "@/lib/guardado"
import {
  clasificar,
  COLA_DOC,
  ordenar,
  PASOS,
  PENDIENTES,
  POLITICA,
  type Bloque,
  type Clasificado,
  type Decide,
  type Estado,
} from "@/lib/reglas"
import { cn } from "@/lib/utils"

const millones = (n: number) =>
  `COP ${n.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} M`

/* ---------- Formas: ■ Regla, ◆ IA, ● Persona ---------- */

const FORMA: Record<Decide, { simbolo: string; palabra: string }> = {
  regla: { simbolo: "■", palabra: "Regla" },
  ia: { simbolo: "◆", palabra: "IA" },
  persona: { simbolo: "●", palabra: "Persona" },
  "sin-regla": { simbolo: "—", palabra: "Sin regla escrita" },
}

function QuienDecide({ decide, className }: { decide: Decide; className?: string }) {
  const f = FORMA[decide]
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs whitespace-nowrap", className)}>
      <span aria-hidden>{f.simbolo}</span>
      {f.palabra}
    </span>
  )
}

function Pendiente({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-[4px] border border-dashed border-foreground/40 px-1.5 py-0.5 text-xs">
      Pendiente · {children}
    </span>
  )
}

function DatosEjemplo() {
  return (
    <Badge variant="outline" className="rounded-[4px] font-normal">
      datos de ejemplo
    </Badge>
  )
}

/* ---------- Estados: símbolo y palabra, nunca solo color ---------- */

const ESTADO: Record<Estado, { texto: string; clase: string }> = {
  "en-plazo": { texto: "○ En plazo", clase: "border border-foreground/20 bg-card text-foreground" },
  "paso-24": { texto: "! Pasó 24 horas", clase: "bg-aviso-fondo text-aviso" },
  "paso-48": { texto: "!! Pasó 48 horas", clase: "bg-vencido-fondo text-vencido" },
  "falta-dato": { texto: "? Falta un dato", clase: "bg-aviso-fondo text-aviso" },
}

function Etiqueta({ texto, clase }: { texto: string; clase: string }) {
  return (
    <span className={cn("inline-block rounded-[4px] px-1.5 py-0.5 text-xs font-medium whitespace-nowrap", clase)}>
      {texto}
    </span>
  )
}

/* ---------- Borrador del mensaje (◆ IA · borrador, solo plantilla) ---------- */

function aQuienLeToca(bloque: Bloque) {
  return bloque === "andres" ? "Andrés Molina" : "Sandra Beltrán o Marcela Ríos, la que esté"
}

function textoBorrador(c: Clasificado) {
  const p = c.pedido
  const motivos = c.motivos.map((m) => m.texto.toLowerCase()).join("; ")
  const saludo = c.bloque === "andres" ? "Hola, Andrés." : "Hola."
  return [
    `Para: ${aQuienLeToca(c.bloque)}`,
    `Asunto: Pedido ${p.id} lleva ${p.horasEsperando} horas esperando aprobación de crédito`,
    "",
    saludo,
    `El pedido ${p.id} de ${p.cliente} (${p.sede}), por ${millones(p.valor)}, lleva ${p.horasEsperando} horas esperando la aprobación de crédito.`,
    `Le toca a ${aQuienLeToca(c.bloque)} porque: ${motivos}.`,
    "La política pide responder toda solicitud en 24 horas. ¿Lo puede revisar?",
    "",
    "Sandra Beltrán",
    "Administración y cartera",
  ].join("\n")
}

function BorradorMensaje({ c, enviado, onEnviado }: { c: Clasificado; enviado: boolean; onEnviado: () => void }) {
  const [copiado, setCopiado] = useState(false)
  const texto = textoBorrador(c)

  return (
    <Dialog onOpenChange={(abierto) => !abierto && setCopiado(false)}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Ver borrador del mensaje</DialogTrigger>
      <DialogContent className="rounded-[4px] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            <span aria-hidden>◆</span> IA · borrador · pedido <span className="font-mono">{c.pedido.id}</span>
          </DialogTitle>
          <DialogDescription>
            Es una plantilla provisional: no la escribió un modelo y no se envía sola. Cópiala, mándala tú y márcala como
            enviada.
          </DialogDescription>
        </DialogHeader>
        <Textarea readOnly value={texto} rows={11} className="rounded-[4px] text-sm" />
        <p className="text-xs">
          <Pendiente>el texto y el canal del mensaje no tienen regla escrita</Pendiente>
        </p>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(texto)
              setCopiado(true)
            }}
          >
            {copiado ? "✓ Copiado" : "Copiar texto"}
          </Button>
          <DialogClose render={<Button disabled={enviado} />} onClick={onEnviado}>
            {enviado ? "✓ Ya está marcado como enviado" : "● Marcar como enviado"}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ---------- Rechazar (pide confirmación; no hay criterio escrito) ---------- */

function BotonRechazar({ pedido, onRechazar }: { pedido: Pedido; onRechazar: () => void }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Rechazar</DialogTrigger>
      <DialogContent className="rounded-[4px]">
        <DialogHeader>
          <DialogTitle>
            ¿Rechazar el pedido <span className="font-mono">{pedido.id}</span>?
          </DialogTitle>
          <DialogDescription>
            {pedido.cliente} · {pedido.sede} · {millones(pedido.valor)}
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-1.5 text-sm">
          <li>
            <Pendiente>con qué criterio se rechaza no está escrito</Pendiente>
          </li>
          <li>
            <Pendiente>qué pasa después de un rechazo no está escrito</Pendiente>
          </li>
        </ul>
        <p className="text-sm">El prototipo solo cambia el estado a «✕ Rechazado» y lo saca de la bandeja.</p>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
          <DialogClose render={<Button />} onClick={onRechazar}>
            ● Rechazar
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ---------- Qué hay que hacer con cada fila ---------- */

function QueHacer({
  c,
  enviado,
  onEnviado,
  onAprobar,
  onRechazar,
}: {
  c: Clasificado
  enviado: boolean
  onEnviado: () => void
  onAprobar: () => void
  onRechazar: () => void
}) {
  const { pedido, bloque, estado } = c

  if (bloque === "falta-dato") {
    const datos = [pedido.cupo === null && "el cupo", !pedido.tieneNit && "el NIT"].filter(Boolean).join(" y ")
    return (
      <div className="space-y-1.5">
        <p className="font-medium">Pedir el dato al vendedor: {datos}.</p>
        <p className="text-xs">No se puede aprobar ni rechazar hasta tener el dato.</p>
        <Pendiente>quién se lo pide no está escrito</Pendiente>
      </div>
    )
  }

  const pasos: React.ReactNode[] = []

  if (estado === "paso-48") {
    pasos.push(
      <p key="48" className="font-medium">
        <span aria-hidden>●</span> Llamar a Andrés Molina y avisarle al vendedor asignado.
      </p>,
    )
  }
  if (estado === "paso-24" || estado === "paso-48") {
    pasos.push(
      <div key="24" className="space-y-1">
        <p className={cn(estado === "paso-24" && "font-medium")}>
          <span aria-hidden>●</span> Escribirle a {bloque === "andres" ? "Andrés Molina" : "quien debe aprobar"}.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <BorradorMensaje c={c} enviado={enviado} onEnviado={onEnviado} />
          {enviado && <Etiqueta texto="✓ Mensaje enviado" clase="bg-aprobado-fondo text-aprobado" />}
        </div>
      </div>,
    )
  }

  if (bloque === "andres") {
    pasos.push(
      <p key="andres" className="text-xs">
        Lo aprueba o rechaza Andrés Molina. Sandra no puede aprobar por él.
      </p>,
    )
  } else {
    pasos.push(
      <div key="sandra" className="space-y-1">
        <p className="font-medium">
          <span aria-hidden>●</span> Aprobar o rechazar.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={onAprobar}>
            ✓ Aprobar
          </Button>
          <BotonRechazar pedido={pedido} onRechazar={onRechazar} />
        </div>
      </div>,
    )
  }

  return <div className="space-y-2">{pasos}</div>
}

/* ---------- Un bloque de la bandeja ---------- */

const BLOQUES: Record<Bloque, { titulo: string; descripcion: string }> = {
  andres: {
    titulo: "Le tocan a Andrés Molina · gerente general",
    descripcion: "Valen más de COP 20 millones o tienen una excepción. Sandra no puede aprobarlos.",
  },
  sandra: {
    titulo: "Te tocan a ti: Sandra Beltrán o Marcela Ríos",
    descripcion: "Hasta COP 20 millones y sin excepciones. Aprueba la que esté.",
  },
  "falta-dato": {
    titulo: "Falta un dato",
    descripcion: "Al cliente le falta cupo o NIT en el maestro. No se aprueban ni se rechazan: se pide el dato al vendedor.",
  },
}

function BloqueBandeja({
  bloque,
  filas,
  carteraDe,
  enviados,
  onCartera,
  onEnviado,
  onAprobar,
  onRechazar,
}: {
  bloque: Bloque
  filas: Clasificado[]
  carteraDe: (p: Pedido) => boolean
  enviados: Record<string, boolean>
  onCartera: (id: string, valor: boolean) => void
  onEnviado: (id: string) => void
  onAprobar: (id: string) => void
  onRechazar: (id: string) => void
}) {
  const info = BLOQUES[bloque]
  const leTocaAQuienMira = bloque === "sandra"

  return (
    <Card className="rounded-[4px]" aria-labelledby={`bloque-${bloque}`}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle id={`bloque-${bloque}`} className="text-base">
            {info.titulo}
          </CardTitle>
          <span className="font-mono text-sm">({filas.length})</span>
          <DatosEjemplo />
        </div>
        <CardDescription>{info.descripcion}</CardDescription>
      </CardHeader>
      <CardContent>
        {filas.length === 0 ? (
          <p className="text-sm">No hay pedidos en este bloque.</p>
        ) : (
          <Table className="text-sm">
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">#</TableHead>
                <TableHead>Pedido</TableHead>
                <TableHead>Cliente · sede</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Horas esperando</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>A quién le toca y por qué</TableHead>
                <TableHead>
                  Cartera vencida
                  <span className="block text-xs font-normal">● la confirma Sandra</span>
                </TableHead>
                <TableHead>Qué hay que hacer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filas.map((c, i) => {
                const p = c.pedido
                const cartera = carteraDe(p)
                return (
                  <TableRow
                    key={p.id}
                    className={cn("align-top", leTocaAQuienMira && "bg-mia hover:bg-mia")}
                    data-pedido={p.id}
                  >
                    <TableCell className="align-top font-mono">{i + 1}</TableCell>
                    <TableCell className="align-top font-mono font-semibold">{p.id}</TableCell>
                    <TableCell className="align-top whitespace-normal">
                      {p.cliente}
                      <span className="block text-xs">{p.sede}</span>
                    </TableCell>
                    <TableCell className="text-right align-top font-mono">{millones(p.valor)}</TableCell>
                    <TableCell className="text-right align-top font-mono">{p.horasEsperando} h</TableCell>
                    <TableCell className="align-top">
                      <Etiqueta {...ESTADO[c.estado]} />
                    </TableCell>
                    <TableCell className="min-w-64 align-top whitespace-normal">
                      <p className="font-medium">
                        {bloque === "falta-dato" ? "Todavía a nadie" : `Le toca a ${aQuienLeToca(bloque)}`}
                      </p>
                      <ul className="mt-1 space-y-1">
                        {c.motivos.map((m) => (
                          <li key={m.texto}>
                            <QuienDecide decide={m.decide} className="mr-1" /> {m.texto}
                            {m.detalle && <span className="block font-mono text-xs">{m.detalle}</span>}
                            <span className="block text-xs text-muted-foreground">Fuente: «{m.fuente}»</span>
                          </li>
                        ))}
                      </ul>
                    </TableCell>
                    <TableCell className="align-top">
                      <label className="flex items-center gap-2">
                        <Switch
                          checked={cartera}
                          onCheckedChange={(v) => onCartera(p.id, v)}
                          aria-label={`Cartera vencida de ${p.cliente}`}
                        />
                        <span>{cartera ? "Sí" : "No"}</span>
                      </label>
                    </TableCell>
                    <TableCell className="min-w-64 align-top whitespace-normal">
                      <QueHacer
                        c={c}
                        enviado={!!enviados[p.id]}
                        onEnviado={() => onEnviado(p.id)}
                        onAprobar={() => onAprobar(p.id)}
                        onRechazar={() => onRechazar(p.id)}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

/* ---------- Pantalla ---------- */

export function Bandeja() {
  const { valor, actualizar, restablecer } = useGuardado()

  const carteraDe = (p: Pedido) => valor.cartera[p.id] ?? p.carteraVencida
  const abiertos = PEDIDOS_EJEMPLO.filter((p) => !valor.decisiones[p.id])
  const clasificados = abiertos.map((p) => clasificar(p, carteraDe(p)))
  const del = (b: Bloque) => ordenar(clasificados.filter((c) => c.bloque === b))
  const andres = del("andres")
  const sandra = del("sandra")
  const faltaDato = del("falta-dato")
  const aprobados = PEDIDOS_EJEMPLO.filter((p) => valor.decisiones[p.id] === "aprobado")
  const rechazados = PEDIDOS_EJEMPLO.filter((p) => valor.decisiones[p.id] === "rechazado")

  const decidir = (id: string, d: "aprobado" | "rechazado") =>
    actualizar((v) => ({ ...v, decisiones: { ...v.decisiones, [id]: d } }))

  const props = {
    carteraDe,
    enviados: valor.enviados,
    onCartera: (id: string, v: boolean) => actualizar((g) => ({ ...g, cartera: { ...g.cartera, [id]: v } })),
    onEnviado: (id: string) => actualizar((g) => ({ ...g, enviados: { ...g.enviados, [id]: true } })),
    onAprobar: (id: string) => decidir(id, "aprobado"),
    onRechazar: (id: string) => decidir(id, "rechazado"),
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5 p-4 md:p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm">Ferremax · prototipo</p>
          <h1 className="text-2xl font-semibold tracking-tight">Bandeja de aprobación de crédito</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span>
            Estás viendo como <strong>Sandra Beltrán</strong> · Administración y cartera
          </span>
          <Button variant="outline" size="sm" onClick={restablecer}>
            Restablecer datos de ejemplo
          </Button>
        </div>
      </header>

      <Alert className="rounded-[4px]">
        <AlertTitle>Datos de ejemplo</AlertTitle>
        <AlertDescription>
          Los 12 pedidos y sus clientes son inventados; no son datos de ninguna empresa. Las horas se cuentan contra una
          fecha de corte simulada y fija. Lo que cambies se guarda solo en este navegador.
        </AlertDescription>
      </Alert>

      <section aria-label="Resumen" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <p>
          Tu siguiente pedido:{" "}
          {sandra[0] ? (
            <strong className="font-mono">{sandra[0].pedido.id}</strong>
          ) : (
            <strong>no te queda ninguno</strong>
          )}
        </p>
        <p>
          Te tocan a ti: <strong className="font-mono">{sandra.length}</strong>
        </p>
        <p>
          Le tocan a Andrés Molina: <strong className="font-mono">{andres.length}</strong>
        </p>
        <p>
          Falta un dato: <strong className="font-mono">{faltaDato.length}</strong>
        </p>
        <p className="flex gap-3">
          Quién decide: <QuienDecide decide="regla" /> <QuienDecide decide="ia" /> <QuienDecide decide="persona" />
        </p>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <main className="min-w-0 space-y-5">
          <p className="text-sm">
            <QuienDecide decide="regla" className="mr-1" /> Orden de la bandeja: primero los pedidos que le tocan a Andrés
            Molina; después, los que más llevan esperando. Fuente: «{POLITICA}».{" "}
            <Pendiente>este orden es una propuesta sin confirmar</Pendiente>
          </p>
          <BloqueBandeja bloque="andres" filas={andres} {...props} />
          <BloqueBandeja bloque="sandra" filas={sandra} {...props} />
          <BloqueBandeja bloque="falta-dato" filas={faltaDato} {...props} />
        </main>

        <aside className="space-y-5">
          <Card className="rounded-[4px]" size="sm">
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base">Cola de alistamiento</CardTitle>
                <DatosEjemplo />
              </div>
              <CardDescription>
                <QuienDecide decide="regla" className="mr-1" /> Los pedidos aprobados entran a la cola de su sede.
                Fuente: «{COLA_DOC}».
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {SEDES.map((sede) => {
                const cola = aprobados.filter((p) => p.sede === sede)
                return (
                  <section key={sede} aria-label={`Cola de ${sede}`} className="space-y-1.5">
                    <h3 className="text-sm font-semibold">
                      {sede} <span className="font-mono font-normal">({cola.length})</span>
                    </h3>
                    {cola.length === 0 ? (
                      <p className="text-xs">Vacía</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {cola.map((p) => (
                          <li key={p.id} className="rounded-[4px] border bg-card p-2 text-sm">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-semibold">{p.id}</span>
                              <Etiqueta texto="✓ Aprobado" clase="bg-aprobado-fondo text-aprobado" />
                            </div>
                            <p>{p.cliente}</p>
                            <p className="font-mono text-xs">{millones(p.valor)}</p>
                            <p className="text-xs">Aprobó: Sandra Beltrán</p>
                            <p className="mt-1 text-xs">
                              <Pendiente>fecha comprometida: los datos de ejemplo no traen la fecha del pedido</Pendiente>
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                )
              })}
              <p className="text-xs">Ordenar la cola, despachar y entregar quedan por fuera de este prototipo.</p>
            </CardContent>
          </Card>

          <Card className="rounded-[4px]" size="sm">
            <CardHeader>
              <CardTitle className="text-base">Rechazados</CardTitle>
              <CardDescription>Salen de la bandeja y no pasa nada más.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {rechazados.length === 0 ? (
                <p className="text-xs">Ninguno</p>
              ) : (
                <ul className="space-y-1.5">
                  {rechazados.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                      <span>
                        <span className="font-mono font-semibold">{p.id}</span> · {p.cliente}
                      </span>
                      <Etiqueta texto="✕ Rechazado" clase="bg-foreground text-background" />
                    </li>
                  ))}
                </ul>
              )}
              <Pendiente>qué pasa después de un rechazo no está escrito</Pendiente>
            </CardContent>
          </Card>

          <Card className="rounded-[4px]" size="sm">
            <CardHeader>
              <CardTitle className="text-base">Pendiente: sin regla escrita</CardTitle>
              <CardDescription>El prototipo no lo decide. Lo muestra para que alguien lo defina.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-1 pl-4 text-sm">
                {PENDIENTES.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>

      <Card className="rounded-[4px]">
        <CardHeader>
          <CardTitle className="text-base">¿Quién decide cada paso?</CardTitle>
          <CardDescription>
            ■ Regla: siempre da lo mismo. ◆ IA: interpreta. ● Persona: aprueba.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table className="text-sm">
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">#</TableHead>
                <TableHead>Paso</TableHead>
                <TableHead>Decide</TableHead>
                <TableHead>De dónde sale</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PASOS.map((p) => (
                <TableRow key={p.n}>
                  <TableCell className="font-mono">{p.n}</TableCell>
                  <TableCell className="whitespace-normal">{p.paso}</TableCell>
                  <TableCell>
                    <QuienDecide decide={p.decide} />
                  </TableCell>
                  <TableCell className="whitespace-normal">{p.fuente}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
