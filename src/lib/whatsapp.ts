// Los mensajes de WhatsApp a Andrés Molina y cómo se entiende su respuesta. Lógica pura, sin React ni base.
// Lo usan la app (al pedir un aviso, src/lib/acciones.ts) y el programa de WhatsApp (whatsapp/programa.ts).
// Lo decidió Lorenzo Franco Serna el 2026-12-10 (docs/plans/whatsapp-andres.md): el mensaje lleva la ficha
// con el cupo, para decidir sin abrir la app, y Andrés responde 1 para aprobar o 2 para rechazar.
// Igual que en la app: el sistema no decide nada. Solo anota lo que Andrés respondió.

import { textoEspera } from "./espera"
import { cifra } from "./reglas"
import type { Aviso, Decision } from "./tablas"
import type { Tarjeta } from "./tablero"

/* ---------- El celular ---------- */

/**
 * Deja solo los dígitos de un celular, con indicativo. Un celular colombiano de 10 dígitos que empieza
 * por 3 se completa con el 57. null = no parece un celular.
 */
export function normalizarCelular(texto: string): string | null {
  let d = texto.replace(/\D/g, "")
  if (d.startsWith("00")) d = d.slice(2)
  if (d.length === 10 && d.startsWith("3")) d = `57${d}`
  return /^[0-9]{8,15}$/.test(d) ? d : null
}

/** 573001234567 → «+57 300 123 4567». Para mostrar en pantalla. */
export function celularParaVer(c: string | null | undefined): string {
  if (!c) return "sin celular"
  const m = /^57(\d{3})(\d{3})(\d{4})$/.exec(c)
  return m ? `+57 ${m[1]} ${m[2]} ${m[3]}` : `+${c}`
}

/* ---------- El mensaje ---------- */

/** Si a este pedido se le puede pedir la decisión a Andrés por WhatsApp, y si no, por qué. */
export function sePuedePedirAAndres(t: Tarjeta): { ok: true } | { ok: false; motivo: string } {
  if (t.columna === "aprobado" || t.columna === "rechazado") return { ok: false, motivo: `El pedido ${t.pedido.id} ya está decidido.` }
  if (t.columna === "falta-dato") return { ok: false, motivo: `Al pedido ${t.pedido.id} le falta un dato: nadie lo aprueba hasta tenerlo.` }
  if (t.responsable !== "andres") return { ok: false, motivo: `El pedido ${t.pedido.id} no le toca a Andrés: lo aprueba Sandra o Marcela.` }
  return { ok: true }
}

/** El texto que le llega a Andrés. Lleva la ficha: no tiene que abrir la app para decidir. */
export function textoAviso(t: Tarjeta): string {
  const p = t.pedido
  const queda = p.cupo === null ? 0 : p.cupo - p.otrosAbiertos - p.valor
  const cupo =
    p.cupo === null
      ? ["Cupo: sin cupo en el maestro"]
      : [
          `Cupo: COP ${cifra(p.cupo)} M · ya abiertos COP ${cifra(p.otrosAbiertos)} M`,
          queda >= 0 ? `Con este pedido le quedan COP ${cifra(queda)} M` : `Con este pedido se pasa del cupo por COP ${cifra(-queda)} M`,
        ]
  const enMinuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
  return [
    "*Ferremax · Pedido por aprobar*",
    `${p.id} · ${p.cliente} (${p.sede})`,
    "",
    `Valor: COP ${cifra(p.valor)} M`,
    ...cupo,
    `Plazo: ${p.plazoDias === null ? "sin plazo" : `${p.plazoDias} días`} · Cartera vencida: ${p.carteraVencida ? "sí" : "no"}`,
    `Te toca porque: ${t.motivos.map((m) => enMinuscula(m.texto) + (m.detalle && m.regla !== "monto" ? ` (${m.detalle})` : "")).join("; ")}.`,
    `Lleva esperando: ${textoEspera(p.horasEsperando)}`,
    "",
    "Responde a este mensaje:",
    "*1* para aprobar",
    "*2* para rechazar",
    "_Datos de ejemplo · prototipo del curso_",
  ].join("\n")
}

/* ---------- La respuesta ---------- */

export type Respuesta = {
  decision: Decision
  /** El pedido que nombra la respuesta («1 E-014»). null = no nombra ninguno. */
  pedidoId: string | null
}

// Solo palabras que no dejan duda. «Sí», «ok» o «no» quedan por fuera: «no sé, déjame ver» no debe rechazar.
const APRUEBA = /^(1|aprob\w*|apruebo)$/
const RECHAZA = /^(2|rechaz\w*)$/

/**
 * Qué dijo Andrés. Mira la primera palabra: 1, «aprobado», «apruebo»… aprueba; 2, «rechazado»… rechaza.
 * Si nombra un pedido («1 E-014» o «aprobado e14»), se usa ese. null = no se entendió.
 */
export function interpretarRespuesta(texto: string): Respuesta | null {
  const limpio = texto.trim().toLowerCase().normalize("NFC")
  const numeroPedido = /\be-?\s?(\d{1,6})\b/.exec(limpio)
  const pedidoId = numeroPedido ? `E-${numeroPedido[1].padStart(3, "0")}` : null
  const primera = limpio.replace(/\be-?\s?\d{1,6}\b/, " ").replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/)[0] ?? ""
  if (APRUEBA.test(primera)) return { decision: "aprobado", pedidoId }
  if (RECHAZA.test(primera)) return { decision: "rechazado", pedidoId }
  return null
}

export const NO_ENTENDI = "No entendí. Responde *1* para aprobar o *2* para rechazar. Si hay varios pedidos, nómbralo: «1 E-014»."

/** Lo que se le contesta a Andrés cuando su decisión quedó guardada. */
export function textoConfirmacion(pedidoId: string, decision: Decision): string {
  return decision === "aprobado"
    ? `✅ ${pedidoId} aprobado. Ya aparece en el tablero y entra a la cola de alistamiento.`
    : `✖ ${pedidoId} rechazado. Ya aparece en el tablero.`
}

/* ---------- El programa ---------- */

/** Cada cuánto deja su latido el programa de WhatsApp. */
export const LATIDO_MS = 30_000

/** El programa está prendido (corriendo en el computador) si su último latido es reciente (dos latidos y medio). */
export function programaPrendido(e: { latido: string | null }, ahora: number = Date.now()): boolean {
  return e.latido !== null && ahora - Date.parse(e.latido) < LATIDO_MS * 2.5
}

/* ---------- Lo que se ve en la tarjeta y en el detalle ---------- */

/** Los avisos de un pedido, del más viejo al más nuevo, y el último. */
export function avisosDelPedido(avisos: Aviso[] | undefined, pedidoId: string): { todos: Aviso[]; ultimo: Aviso | null } {
  const todos = (avisos ?? []).filter((a) => a.pedidoId === pedidoId).sort((a, b) => a.creado.localeCompare(b.creado))
  return { todos, ultimo: todos.at(-1) ?? null }
}

/** La línea de WhatsApp de la tarjeta, según el último aviso. null = nunca se le escribió. */
export function lineaWhatsapp(ultimo: Aviso | null): { simbolo: string; texto: string; tono: "ok" | "aviso" | "vencido" } | null {
  if (!ultimo) return null
  if (ultimo.estado === "pendiente") return { simbolo: "…", texto: "WhatsApp a Andrés en camino", tono: "aviso" }
  if (ultimo.estado === "fallo") return { simbolo: "!", texto: "El WhatsApp no salió", tono: "vencido" }
  return { simbolo: "✓", texto: `WhatsApp enviado a Andrés · ${hora(ultimo.enviado ?? ultimo.creado)}`, tono: "ok" }
}

/** «4:52 p. m.», en hora de Colombia. Igual en el servidor y en el navegador. */
export function hora(iso: string): string {
  return new Date(iso).toLocaleTimeString("es-CO", { timeZone: "America/Bogota", hour: "numeric", minute: "2-digit" })
}
