// Reglas escritas de BRIEF.md, sección 4. Aquí no hay reglas inventadas:
// lo que el brief marca como SIN REGLA ESCRITA queda en PENDIENTES.
// Todas salen de los documentos de la empresa, menos una: la marca de 3 días,
// que decidió Lorenzo Franco Serna el 2026-12-09 (ver TRES_DIAS, más abajo).
// Este archivo no usa React: es lógica pura, la misma que usará la base de datos después.

import type { PedidoCompleto } from "./tablas"

export const TOPE_MILLONES = 20

export const POLITICA = "Política de aprobación de crédito"
export const COLA_DOC = "Cola de alistamiento en bodega"

/**
 * La marca de 3 días (BRIEF.md sección 4, «Regla nueva del caso»).
 * No sale de la política de crédito: por eso lleva su propio origen, que /reglas muestra tal cual.
 * Solo marca: no cambia qué hay que hacer, ni el orden, ni a quién le toca.
 * No es la «fecha comprometida» de la cola de alistamiento (pedido + 72 horas), que es otra regla.
 */
export const TRES_DIAS = {
  horas: 72,
  decididaPor: "Lorenzo Franco Serna",
  fecha: "2026-12-09",
  origen: "Regla decidida por Lorenzo Franco Serna el 2026-12-09. No sale de la política de crédito original.",
}

export type Bloque = "andres" | "sandra" | "falta-dato"

/** Ancla de cada regla en la página /reglas. */
export type ReglaId = "dato-faltante" | "monto" | "cupo" | "cartera" | "plazo" | "hasta-20"

export type Motivo = {
  regla: ReglaId
  /** Etiqueta corta para la tarjeta del tablero. */
  etiqueta: string
  /** Qué regla aplicó, en palabras de la pantalla. */
  texto: string
  /** Detalle con las cifras, si aplica. */
  detalle?: string
  /** Quién decide este paso: ■ Regla o ● Persona. */
  decide: "regla" | "persona"
  fuente: string
}

export type Estado = "en-plazo" | "paso-24" | "paso-48" | "paso-72" | "falta-dato"

export type Clasificado = {
  pedido: PedidoCompleto
  bloque: Bloque
  motivos: Motivo[]
  estado: Estado
  /** La marca de 3 días: sin decisión y con 72 horas o más. En «falta un dato» se suma al estado; en los demás es el estado «paso-72». */
  tresDias: boolean
}

/**
 * A las 24 horas sin respuesta, quien revisa la bandeja le escribe al que debe aprobar.
 * Solo mira las horas. Vale únicamente para un pedido sin decisión y al que no le falta un dato:
 * quien la llama lo revisa antes (así lo hacen tarjetaDe() y el detalle del pedido). Qué pasa a las
 * 24 horas con un pedido al que le falta un dato no tiene regla escrita (ver PENDIENTES).
 */
export function hayQueEscribir(pedido: PedidoCompleto) {
  return pedido.horasEsperando >= 24
}

/**
 * A las 48 horas, si el pedido vale más de COP 20 millones, se llama a Andrés Molina y se le avisa al vendedor.
 * Igual que hayQueEscribir(): solo para un pedido sin decisión y al que no le falta un dato.
 */
export function hayQueLlamar(pedido: PedidoCompleto) {
  return pedido.horasEsperando >= 48 && pedido.valor > TOPE_MILLONES
}

/** La marca de 3 días: toda solicitud sin decisión que cumple 72 horas. Con 72 exactas ya aplica. */
function pasoTresDias(pedido: PedidoCompleto) {
  return pedido.decision === null && pedido.horasEsperando >= TRES_DIAS.horas
}

export const cifra = (n: number) =>
  n.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function clasificar(pedido: PedidoCompleto): Clasificado {
  const tresDias = pasoTresDias(pedido)

  // Paso 2: si falta cupo o NIT, ni se aprueba ni se rechaza.
  const faltantes: Motivo[] = []
  if (pedido.cupo === null) {
    faltantes.push({ regla: "dato-faltante", etiqueta: "Sin cupo", texto: "Sin cupo en el maestro de clientes", decide: "regla", fuente: POLITICA })
  }
  if (!pedido.tieneNit) {
    faltantes.push({ regla: "dato-faltante", etiqueta: "Sin NIT", texto: "Sin NIT en el maestro de clientes", decide: "regla", fuente: POLITICA })
  }
  if (faltantes.length > 0) {
    return { pedido, bloque: "falta-dato", motivos: faltantes, estado: "falta-dato", tresDias }
  }

  const cupo = pedido.cupo as number
  const comprometido = pedido.valor + pedido.otrosAbiertos
  const calculoCupo = `${cifra(pedido.valor)} + ${cifra(pedido.otrosAbiertos)} abiertos = ${cifra(comprometido)} de un cupo de ${cifra(cupo)}`

  const motivosAndres: Motivo[] = []
  if (pedido.valor > TOPE_MILLONES) {
    motivosAndres.push({ regla: "monto", etiqueta: "Más de 20 M", texto: "Vale más de COP 20 millones", detalle: `COP ${cifra(pedido.valor)} millones`, decide: "regla", fuente: POLITICA })
  }
  if (comprometido > cupo) {
    motivosAndres.push({ regla: "cupo", etiqueta: "Se pasa del cupo", texto: "Se pasa del cupo", detalle: calculoCupo, decide: "regla", fuente: POLITICA })
  }
  if (pedido.carteraVencida) {
    motivosAndres.push({ regla: "cartera", etiqueta: "Cartera vencida", texto: "Cartera vencida", detalle: "La confirma Sandra Beltrán", decide: "persona", fuente: POLITICA })
  }
  if (pedido.plazoDias === null) {
    motivosAndres.push({ regla: "plazo", etiqueta: "Sin plazo", texto: "Sin plazo de crédito en el maestro", decide: "regla", fuente: POLITICA })
  }

  // DECISION D-002: la marca de 3 días reemplaza en pantalla a la de 24 o 48 horas, pero lo que
  // hay que hacer no sale de este nombre: sale de hayQueEscribir() y hayQueLlamar().
  const estado: Estado = tresDias
    ? "paso-72"
    : hayQueLlamar(pedido)
      ? "paso-48"
      : hayQueEscribir(pedido)
        ? "paso-24"
        : "en-plazo"

  if (motivosAndres.length > 0) {
    return { pedido, bloque: "andres", motivos: motivosAndres, estado, tresDias }
  }

  return {
    pedido,
    bloque: "sandra",
    motivos: [
      {
        regla: "hasta-20",
        etiqueta: "Hasta 20 M",
        texto: "Hasta COP 20 millones y sin excepciones",
        detalle: `No se pasa del cupo: ${calculoCupo}`,
        decide: "regla",
        fuente: POLITICA,
      },
    ],
    estado,
    tresDias,
  }
}

/** Paso 7: dentro de cada bloque, primero los que más llevan esperando. */
export function ordenar(lista: Clasificado[]): Clasificado[] {
  return [...lista].sort((a, b) => b.pedido.horasEsperando - a.pedido.horasEsperando)
}

/** Lo que el brief marca como SIN REGLA ESCRITA o SUPUESTO. Se muestra en pantalla como pendiente. */
export const PENDIENTES: string[] = [
  "Quién le pide el dato que falta al vendedor.",
  "Con qué criterio se rechaza un pedido.",
  "Qué pasa con un pedido rechazado. El prototipo solo cambia su estado.",
  "Si un pedido rechazado sigue contando como «abierto» para el cupo del cliente. El prototipo no lo cuenta.",
  "Qué pasa a las 24 horas con un pedido al que le falta un dato.",
  "El texto y el canal del mensaje para quien debe aprobar. El borrador es una plantilla provisional.",
  "El orden de la bandeja es una propuesta sin confirmar.",
  "La fecha del pedido: los datos de ejemplo no la traen, así que la fecha comprometida (pedido + 72 horas) no se puede calcular.",
  "El nombre del vendedor asignado: los datos de ejemplo no lo traen.",
  "La lista de estados del pedido es un supuesto. Los documentos no traen una.",
  "Que Sandra Beltrán sea «quien revisa la bandeja» es un supuesto. La política no da el nombre.",
]

/** Tabla «¿Quién decide?» del brief, sección 3. */
export type Decide = "regla" | "ia" | "persona" | "sin-regla"

export const PASOS: { n: number; paso: string; decide: Decide; fuente: string }[] = [
  { n: 1, paso: "Entra a la bandeja el pedido a crédito con solicitud, sin aprobación y sin cancelar", decide: "regla", fuente: "Skill revisar-aprobaciones-credito" },
  { n: 2, paso: "Si al cliente le falta cupo o NIT: ni se aprueba ni se rechaza; se pide el dato al vendedor", decide: "regla", fuente: `${POLITICA}. Quién lo pide: sin regla escrita` },
  { n: 3, paso: "Excepción «se pasa del cupo»", decide: "regla", fuente: POLITICA },
  { n: 4, paso: "Excepción «sin plazo»", decide: "regla", fuente: POLITICA },
  { n: 5, paso: "Excepción «cartera vencida» (la confirma Sandra Beltrán)", decide: "persona", fuente: POLITICA },
  { n: 6, paso: "A quién le toca aprobar", decide: "regla", fuente: POLITICA },
  { n: 7, paso: "Orden de la bandeja", decide: "regla", fuente: `${POLITICA} (propuesta sin confirmar)` },
  { n: 8, paso: "Marcar el pedido que pasó 24 horas, y el de más de COP 20 millones que pasó 48", decide: "regla", fuente: POLITICA },
  { n: 9, paso: "Redactar el borrador del mensaje para quien debe aprobar", decide: "ia", fuente: "Sin regla escrita (supuesto)" },
  { n: 10, paso: "Enviar el mensaje; a las 48 horas, llamar al gerente y avisarle al vendedor", decide: "persona", fuente: POLITICA },
  { n: 11, paso: "Aprobar o rechazar", decide: "persona", fuente: `${POLITICA}. Criterio para rechazar: sin regla escrita` },
  { n: 12, paso: "El pedido aprobado entra a la cola de alistamiento de su sede", decide: "regla", fuente: COLA_DOC },
  { n: 13, paso: "Qué pasa con el pedido rechazado", decide: "sin-regla", fuente: "Sin regla escrita" },
]
