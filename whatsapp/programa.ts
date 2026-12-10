// El programa de WhatsApp. Corre aparte de la app, en el computador, mientras dura la demostración:
//
//   npm run whatsapp
//
// · Se conecta a WhatsApp con Baileys, desde el celular que escanee el QR (hoy, el de Lorenzo).
// · Cada 3 s busca en la base los avisos «pendientes» que dejó la app y los manda al celular de Andrés
//   (usuarios.celular, se cambia en /whatsapp).
// · Lee lo que responde ese celular: 1 o «aprobado» aprueba, 2 o «rechazado» rechaza (src/lib/whatsapp.ts).
//   Revisa las mismas reglas del tablero, guarda la decisión como de Andrés Molina «por WhatsApp», le
//   contesta y le pide a la app que limpie su caché (/api/refrescar). La pantalla se refresca sola.
// · Cada 30 s deja su latido en la base: así /whatsapp dice si está prendido.
//
// Solo atiende el chat del celular de Andrés: lo que escriban los demás contactos no se toca.
// Si el celular de Andrés es el mismo número conectado, los mensajes llegan al chat «Tú» y se responde ahí.
// Plan: docs/plans/whatsapp-andres.md. Por qué escribe aquí y no en src/lib/acciones.ts: D-003.

import { rm, writeFile } from "node:fs/promises"
import { resolve } from "node:path"

import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  jidNormalizedUser,
  useMultiFileAuthState as sesionEnCarpeta,
  type WAMessage,
  type WASocket,
} from "baileys"
import pino from "pino"
import QRCode from "qrcode"

import { base } from "@/lib/base/conexion"
import { leerTablasSinCache } from "@/lib/base/leer"
import { haciaBase, type FilaAviso } from "@/lib/base/traducir"
import { completar, USUARIO_ANDRES, type Decision } from "@/lib/tablas"
import { tarjetaDe } from "@/lib/tablero"
import { interpretarRespuesta, LATIDO_MS, NO_ENTENDI, sePuedePedirAAndres, textoConfirmacion } from "@/lib/whatsapp"

const SESION_DIR = resolve(process.env.WHATSAPP_SESION_DIR ?? ".whatsapp-sesion")
const QR_PNG = resolve(".whatsapp-qr.png")
const APPS = (process.env.WHATSAPP_REFRESCAR ?? "http://localhost:3000,https://mi-prototipo.vercel.app")
  .split(",")
  .map((u) => u.trim())
  .filter(Boolean)
const CADA_MS = 3_000
const ENTRE_ENVIOS_MS = 2_000

let sock: WASocket | null = null
let conectado = false
let miNumero: string | null = null
let enviando = false
let intentos = 0
/** Los mensajes que mandó este programa: no se leen como respuesta (importa en el chat «Tú»). */
const propios = new Set<string>()

const log = (...x: unknown[]) => console.log(new Date().toLocaleTimeString("es-CO"), "·", ...x)
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))
const digitos = (jid: string | null | undefined) =>
  jid && jid.endsWith("@s.whatsapp.net") ? jidNormalizedUser(jid).split("@")[0] : null

/* ---------- La base ---------- */

async function celularDeAndres(): Promise<string | null> {
  const { data, error } = await base().from("usuarios").select("celular").eq("id", USUARIO_ANDRES).maybeSingle()
  if (error) throw new Error(error.message)
  return (data?.celular as string | null) ?? null
}

async function latido() {
  const { error } = await base()
    .from("whatsapp_estado")
    .upsert(haciaBase.whatsappEstado({ conectado, numero: miNumero, latido: new Date().toISOString() }))
  if (error) log("No se pudo dejar el latido:", error.message)
}

/** Le pide a la app que lea de nuevo la base. Si una no responde (p. ej. la local apagada), no pasa nada. */
async function refrescarApps() {
  await Promise.allSettled(
    APPS.map((u) => fetch(`${u}/api/refrescar`, { method: "POST", signal: AbortSignal.timeout(5_000) })),
  )
}

/* ---------- Mandar ---------- */

async function enviarPendientes() {
  if (!sock || !conectado || enviando) return
  enviando = true
  try {
    const db = base()
    const { data, error } = await db.from("avisos").select("*").eq("estado", "pendiente").order("creado").limit(5)
    if (error) throw new Error(error.message)
    const avisos = data as FilaAviso[]
    if (!avisos.length) return

    const celular = await celularDeAndres()
    const tablas = await leerTablasSinCache()

    for (const a of avisos) {
      const fallo = async (detalle: string) => {
        await db.from("avisos").update(haciaBase.avisoFallo(detalle)).eq("id", a.id)
        log(`Aviso ${a.id} (${a.pedido_id}) no salió: ${detalle}`)
      }

      const pedido = tablas.pedidos.find((p) => p.id === a.pedido_id)
      if (!pedido) {
        await fallo("el pedido no existe.")
        continue
      }
      const puede = sePuedePedirAAndres(tarjetaDe(completar(pedido, tablas)))
      if (!puede.ok) {
        await fallo(puede.motivo)
        continue
      }
      if (!celular) {
        await fallo("Andrés no tiene celular. Ponlo en /whatsapp y vuelve a pedirlo.")
        continue
      }

      const [existe] = (await sock.onWhatsApp(celular)) ?? []
      if (!existe?.exists) {
        await fallo(`el número ${celular} no tiene WhatsApp.`)
        continue
      }

      const enviado = await sock.sendMessage(existe.jid, { text: a.texto })
      const waId = enviado?.key.id ?? null
      if (waId) propios.add(waId)
      await db.from("avisos").update(haciaBase.avisoEnviado({ celular, waId })).eq("id", a.id)
      log(`Aviso ${a.id} (${a.pedido_id}) enviado.`)
      await esperar(ENTRE_ENVIOS_MS)
    }
  } catch (e) {
    log("Error al mandar avisos:", e instanceof Error ? e.message : e)
  } finally {
    enviando = false
  }
}

/* ---------- Leer la respuesta ---------- */

function textoDe(m: WAMessage): string | null {
  const msg = m.message
  return msg?.conversation ?? msg?.extendedTextMessage?.text ?? null
}

/** El número de quien escribió, aunque WhatsApp lo mande con su identificador nuevo (@lid). */
async function numeroDe(m: WAMessage): Promise<string | null> {
  const k = m.key
  const directo = digitos(k.remoteJid) ?? digitos(k.remoteJidAlt)
  if (directo) return directo
  if (k.remoteJid?.endsWith("@lid") && sock) {
    try {
      return digitos(await sock.signalRepository.lidMapping.getPNForLID(k.remoteJid))
    } catch {
      return null
    }
  }
  return null
}

async function contestar(m: WAMessage, texto: string) {
  if (!sock || !m.key.remoteJid) return
  const r = await sock.sendMessage(m.key.remoteJid, { text: texto }, { quoted: m })
  if (r?.key.id) propios.add(r.key.id)
}

/** De qué pedido habla: el aviso citado, el que nombra, o el último aviso sin decisión que le llegó. */
async function pedidoDeLaRespuesta(m: WAMessage, nombrado: string | null, celular: string): Promise<string | null> {
  const citado = m.message?.extendedTextMessage?.contextInfo?.stanzaId
  const db = base()
  if (citado) {
    const { data } = await db.from("avisos").select("pedido_id").eq("wa_id", citado).maybeSingle()
    if (data?.pedido_id) return data.pedido_id as string
  }
  if (nombrado) return nombrado

  const [{ data: avisos }, { data: decididos }] = await Promise.all([
    db.from("avisos").select("pedido_id").eq("estado", "enviado").eq("celular", celular).order("enviado", { ascending: false }).limit(20),
    db.from("aprobaciones").select("pedido_id"),
  ])
  const yaDecididos = new Set((decididos ?? []).map((d) => d.pedido_id as string))
  return (avisos ?? []).map((a) => a.pedido_id as string).find((id) => !yaDecididos.has(id)) ?? null
}

async function manejarMensaje(m: WAMessage) {
  const texto = textoDe(m)
  if (!texto || !m.key.id || propios.has(m.key.id)) return

  const celular = await celularDeAndres()
  if (!celular) return
  const numero = await numeroDe(m)

  // Solo el chat de Andrés. Lo que yo escribo a otros (fromMe) no cuenta, salvo en el chat «Tú»
  // cuando el celular de Andrés es el mismo número conectado (para probar con un solo celular).
  const esChatTu = m.key.fromMe && numero === miNumero && celular === miNumero
  if (m.key.fromMe ? !esChatTu : numero !== celular) return

  const respuesta = interpretarRespuesta(texto)
  const pedidoId = await pedidoDeLaRespuesta(m, respuesta?.pedidoId ?? null, celular)
  if (!pedidoId) return // no hay nada esperando su respuesta: es una conversación normal
  if (!respuesta) {
    await contestar(m, NO_ENTENDI)
    return
  }
  await decidir(m, pedidoId, respuesta.decision)
}

async function decidir(m: WAMessage, pedidoId: string, decision: Decision) {
  // Las mismas reglas del tablero, leídas de nuevo de la base: el servidor no confía en el mensaje.
  const tablas = await leerTablasSinCache()
  const pedido = tablas.pedidos.find((p) => p.id === pedidoId)
  if (!pedido) {
    await contestar(m, `No encontré el pedido ${pedidoId}.`)
    return
  }
  const puede = sePuedePedirAAndres(tarjetaDe(completar(pedido, tablas)))
  if (!puede.ok) {
    await contestar(m, `${puede.motivo} Tu respuesta no cambia nada.`)
    return
  }

  const { error } = await base()
    .from("aprobaciones")
    .insert(haciaBase.aprobacionNueva({ pedidoId, usuarioId: USUARIO_ANDRES, decision, via: "whatsapp" }))
  if (error) {
    await contestar(m, error.code === "23505" ? `El pedido ${pedidoId} ya fue decidido.` : "No se pudo guardar. Intenta de nuevo.")
    return
  }
  log(`${pedidoId} ${decision} por WhatsApp.`)
  await refrescarApps()
  await contestar(m, textoConfirmacion(pedidoId, decision))
}

/* ---------- La conexión ---------- */

async function conectar() {
  const { state, saveCreds } = await sesionEnCarpeta(SESION_DIR)
  const { version } = await fetchLatestBaileysVersion()

  const s = makeWASocket({
    version,
    auth: state,
    browser: Browsers.windows("Ferremax prototipo"),
    logger: pino({ level: "silent" }),
    markOnlineOnConnect: false,
    syncFullHistory: false,
  })
  sock = s

  s.ev.on("creds.update", saveCreds)

  s.ev.on("connection.update", async (u) => {
    if (u.qr) {
      await writeFile(QR_PNG, await QRCode.toBuffer(u.qr, { width: 360, margin: 2 }))
      console.log(await QRCode.toString(u.qr, { type: "terminal", small: true }))
      log(`Escanea el QR con WhatsApp (Dispositivos vinculados › Vincular un dispositivo). También está en ${QR_PNG}`)
    }
    if (u.connection === "open") {
      conectado = true
      intentos = 0
      miNumero = digitos(jidNormalizedUser(s.user?.id))
      await rm(QR_PNG, { force: true })
      log(`Conectado. Los mensajes salen desde +${miNumero}.`)
      await latido()
    }
    if (u.connection === "close") {
      conectado = false
      await latido()
      const codigo = (u.lastDisconnect?.error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode
      if (codigo === DisconnectReason.loggedOut) {
        log("Se cerró la sesión desde el celular: se borra y se pide un QR nuevo.")
        await rm(SESION_DIR, { recursive: true, force: true })
      } else if (codigo === DisconnectReason.connectionReplaced) {
        log("Otra copia del programa tomó la sesión. Este se apaga.")
        process.exit(1)
      }
      intentos++
      const espera = Math.min(3_000 * 2 ** (intentos - 1), 300_000)
      log(`Conexión caída (${codigo ?? "sin código"}). Reintento en ${Math.round(espera / 1000)} s.`)
      setTimeout(() => void conectar(), espera)
    }
  })

  s.ev.on("messages.upsert", ({ messages, type }) => {
    if (type !== "notify") return
    for (const m of messages) {
      manejarMensaje(m).catch((e) => log("Error al leer una respuesta:", e instanceof Error ? e.message : e))
    }
  })
}

async function apagar() {
  conectado = false
  await latido()
  process.exit(0)
}

process.on("SIGINT", () => void apagar())
process.on("SIGTERM", () => void apagar())

log("Programa de WhatsApp de Ferremax (prototipo). Ctrl+C para apagarlo.")
await conectar()
setInterval(() => void enviarPendientes(), CADA_MS)
setInterval(() => void latido(), LATIDO_MS)
