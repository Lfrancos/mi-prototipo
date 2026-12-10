// Las reglas, en su propio lugar. Cada tarjeta del tablero enlaza aquí con «Ver regla».
// No hay reglas inventadas: todo sale de BRIEF.md; lo que no está escrito va en «Sin regla escrita».

import type { Metadata } from "next"

import { Puerta } from "@/components/puerta"
import { Avatares, Leyenda, QuienDecide } from "@/components/tablero/marcas"
import { COLA_DOC, PASOS, PENDIENTES, POLITICA, TRES_DIAS, type Decide, type ReglaId } from "@/lib/reglas"
import { PERSONAS, type Persona } from "@/lib/tablero"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Reglas · Ferremax" }

const INDICE = [
  { id: "quien-aprueba", texto: "Quién aprueba" },
  { id: "tiempos", texto: "Tiempos" },
  { id: "orden", texto: "Orden del tablero" },
  { id: "despues", texto: "Después de aprobar" },
  { id: "recorrido", texto: "El recorrido" },
  { id: "sin-regla", texto: "Sin regla escrita" },
]

export default function PaginaReglas() {
  return (
    <Puerta permiso="ver_credito">
      <Reglas />
    </Puerta>
  )
}

function Reglas() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-10 px-4 py-6 md:px-6">
      <header className="space-y-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Reglas</h1>
          <p className="text-sm text-muted-foreground">
            De dónde sale cada decisión del tablero. Salvo donde se indica, la fuente es «{POLITICA}».
          </p>
        </div>
        <Leyenda />
        <nav aria-label="En esta página" className="flex flex-wrap gap-2">
          {INDICE.map((i) => (
            <a key={i.id} href={`#${i.id}`} className="rounded-[4px] border bg-card px-2 py-1 text-xs hover:border-foreground/40">
              {i.texto}
            </a>
          ))}
        </nav>
      </header>

      <Seccion id="quien-aprueba" titulo="Quién aprueba" bajada="Cada pedido le toca a una sola columna del tablero.">
        <div className="grid gap-3 md:grid-cols-3">
          <TarjetaPersona personas={[PERSONAS.sandra, PERSONAS.marcela]} titulo="Sandra o Marcela" subtitulo="La que esté">
            <Regla id="hasta-20" decide="regla" titulo="Hasta COP 20 millones">
              Y sin ninguna excepción. Un pedido de COP 20 millones exactos es «hasta».
            </Regla>
          </TarjetaPersona>

          <TarjetaPersona personas={[PERSONAS.andres]} titulo="Andrés Molina" subtitulo="Gerente general · Sandra no puede aprobar por él">
            <Regla id="monto" decide="regla" titulo="Más de COP 20 millones">
              Es un pedido grande.
            </Regla>
            <p className="pt-1 text-xs font-semibold">Y sin importar el monto, si tiene una excepción:</p>
            <Regla id="cupo" decide="regla" titulo="Se pasa del cupo">
              El pedido, sumado a los otros pedidos a crédito abiertos del cliente, supera su cupo. Abierto = ni
              entregado ni cancelado.
            </Regla>
            <Regla id="cartera" decide="persona" titulo="Cartera vencida">
              El cliente tiene facturas vencidas. Lo confirma Sandra Beltrán.
            </Regla>
            <Regla id="plazo" decide="regla" titulo="Sin plazo">
              El cliente no tiene plazo de crédito en el maestro de clientes.
            </Regla>
          </TarjetaPersona>

          <TarjetaPersona personas={[PERSONAS.vendedor]} titulo="Nadie todavía" subtitulo="Se le pide el dato al vendedor">
            <Regla id="dato-faltante" decide="regla" titulo="Falta cupo o NIT">
              Si el cliente no tiene cupo o NIT en el maestro, el pedido no se aprueba ni se rechaza. Se le pide el
              dato al vendedor.
            </Regla>
          </TarjetaPersona>
        </div>
        <p className="text-sm">
          <QuienDecide decide="persona" className="mr-1" /> Aprobar solo lo hace una persona. Ningún sistema aprueba,
          rechaza ni cambia un cupo.
        </p>
      </Seccion>

      <Seccion id="tiempos" titulo="Tiempos" bajada="Toda solicitud se responde en 24 horas.">
        <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Hito cuando="0 h" titulo="Entra al tablero" texto="Empieza a contar. Estado «○ En plazo»." />
          <Hito
            cuando="24 h"
            titulo="! Pasó 24 horas"
            clase="bg-aviso-fondo text-aviso"
            texto="Quien revisa el tablero le escribe al que debe aprobar."
          />
          <Hito
            cuando="48 h"
            titulo="!! Pasó 48 horas"
            clase="bg-vencido-fondo text-vencido"
            texto="Solo si vale más de COP 20 millones: se llama a Andrés Molina y se le avisa al vendedor."
          />
          <Hito
            id="tres-dias"
            cuando={`${TRES_DIAS.horas} h`}
            titulo="!!! Pasó 3 días"
            clase="bg-vencido-fondo text-vencido"
            texto="Toda solicitud sin decisión se resalta en el tablero, sin importar a quién le toca. Solo marca: lo que hay que hacer sigue saliendo de las reglas de 24 y 48 horas."
            origen={TRES_DIAS.origen}
          />
        </ol>
        <p className="text-xs text-muted-foreground">
          La marca de 3 días cuenta las horas que una solicitud lleva sin decisión. No es la «fecha comprometida» de la
          cola de alistamiento (ver «Después de aprobar»), que es otra regla.
        </p>
      </Seccion>

      <Seccion id="orden" titulo="Orden del tablero">
        <p className="text-sm">
          <QuienDecide decide="regla" className="mr-1" /> Primero los pedidos que le tocan a Andrés Molina; después, los
          que más llevan esperando. En el tablero, así se ordena la columna «Paso 2 · Aprobar».
        </p>
        <PendienteLinea>este orden es una propuesta sin confirmar.</PendienteLinea>
      </Seccion>

      <Seccion id="despues" titulo="Después de aprobar" bajada={`Fuente: «${COLA_DOC}».`}>
        <ul className="space-y-2 text-sm">
          <li>
            <QuienDecide decide="regla" className="mr-1" /> El pedido aprobado entra a la cola de alistamiento de su sede.
            Cada sede (Bogotá, Medellín, Cali) tiene su propia cola.
          </li>
          <li>
            <QuienDecide decide="regla" className="mr-1" /> La fecha comprometida es la fecha del pedido más 72 horas.
          </li>
          <li>
            <QuienDecide decide="sin-regla" className="mr-1" /> Qué pasa con un pedido rechazado.
          </li>
        </ul>
      </Seccion>

      <Seccion id="recorrido" titulo="El recorrido, paso a paso" bajada="Quién decide en cada paso: una regla, la IA o una persona.">
        <ol className="divide-y rounded-[4px] border bg-card">
          {PASOS.map((p) => (
            <li key={p.n} className="grid grid-cols-[2rem_1fr] gap-x-3 gap-y-1 p-3 text-sm sm:grid-cols-[2rem_1fr_7rem]">
              <span className="font-mono text-muted-foreground">{p.n}</span>
              <span>
                {p.paso}
                <span className="block text-xs text-muted-foreground">{p.fuente}</span>
              </span>
              <QuienDecide decide={p.decide} className="col-start-2 text-xs sm:col-start-3 sm:justify-self-end" />
            </li>
          ))}
        </ol>
      </Seccion>

      <Seccion id="sin-regla" titulo="Sin regla escrita" bajada="El prototipo no lo decide. Lo muestra para que alguien lo defina.">
        <ul className="space-y-2">
          {PENDIENTES.map((t) => (
            <li key={t}>
              <PendienteLinea>{t}</PendienteLinea>
            </li>
          ))}
        </ul>
      </Seccion>
    </div>
  )
}

function Seccion({ id, titulo, bajada, children }: { id: string; titulo: string; bajada?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-20 space-y-3">
      <div>
        <h2 id={`${id}-t`} className="text-base font-semibold">
          {titulo}
        </h2>
        {bajada && <p className="text-sm text-muted-foreground">{bajada}</p>}
      </div>
      {children}
    </section>
  )
}

function TarjetaPersona({
  personas,
  titulo,
  subtitulo,
  children,
}: {
  personas: Persona[]
  titulo: string
  subtitulo: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3 rounded-[4px] border bg-card p-4">
      <div className="flex items-center gap-2">
        <Avatares personas={personas} />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{titulo}</p>
          <p className="text-xs text-muted-foreground">{subtitulo}</p>
        </div>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function Regla({ id, decide, titulo, children }: { id: ReglaId; decide: Decide; titulo: string; children: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-24 rounded-[4px] border p-2.5 text-sm target:border-foreground/40 target:bg-mia">
      <p className="flex items-center gap-1.5 font-medium">
        <QuienDecide decide={decide} conPalabra={false} />
        {titulo}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{children}</p>
    </div>
  )
}

function Hito({
  id,
  cuando,
  titulo,
  texto,
  clase,
  origen,
}: {
  id?: string
  cuando: string
  titulo: string
  texto: string
  clase?: string
  /** De dónde sale la regla, cuando no es la política de crédito. */
  origen?: string
}) {
  return (
    <li id={id} className="scroll-mt-24 space-y-1.5 rounded-[4px] border bg-card p-3 text-sm">
      <span className="font-mono text-xs text-muted-foreground">{cuando}</span>
      <p>
        <span className={cn("rounded-[4px] px-1.5 py-0.5 text-xs font-medium", clase ?? "border border-foreground/15")}>{titulo}</span>
      </p>
      <p>{texto}</p>
      {origen && (
        <p className="rounded-[4px] border border-dashed border-foreground/30 px-2 py-1 text-xs">
          {origen}
        </p>
      )}
    </li>
  )
}

function PendienteLinea({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-[4px] border border-dashed border-foreground/30 px-3 py-2 text-sm">
      <span className="font-medium">Pendiente:</span> {children}
    </p>
  )
}
