// El programa de WhatsApp. Corre aparte de la app, en el computador, mientras dura la demostración:
//
//   npm run whatsapp
//
// · Espera el botón «Conectar» de la pantalla WhatsApp (o se conecta solo si ya hay sesión guardada). Deja el
//   QR en la base para que la pantalla lo dibuje; «Desconectar» desvincula el celular y borra la sesión.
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

import { existsSync, readFileSync } from "node:fs"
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
const ORDEN_MS = 1_500
const ENTRE_ENVIOS_MS = 2_000

let sock: WASocket | null = null
let conectado = false
let miNumero: string | null = null
let qrActual: string | null = null
let enviando = false
let intentos = 0
/** true mientras alguien quiere estar conectado (se pidió Conectar, o ya había sesión guardada). */
let quiereConexion = false
/** Los mensajes que mandó este programa: no se leen como respuesta (importa en el chat «Tú»). */
const propios = new Set<string>()

const log = (...x: unknown[]) => console.log(new Date().toLocaleTimeString("es-CO"), "·", ...x)
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))
const digitos = (jid: string | null | undefined) =>
  jid && jid.endsWith("@s.whatsapp.net") ? jidNormalizedUser(jid).split("@")[0] : null

/* ---------- Mensajes temporales ---------- */
// Si el chat con Andrés tiene mensajes temporales, el celular de una persona manda cada mensaje con ese
// temporizador. Si el programa no lo hace, WhatsApp le muestra a Andrés «Este mensaje no desaparecerá:
// quien lo envía quizás usa una versión antigua». Aquí se aprende el temporizador de cada chat (al conectar,
// cuando cambia y en cada mensaje que llega) y se guarda junto a la sesión, para no olvidarlo al reiniciar.

const TEMPORALES_JSON = resolve(SESION_DIR, "temporales.json")
/** Número (solo dígitos) → segundos del temporizador. 0 = el chat no tiene mensajes temporales. */
const temporales = new Map<string, number>(
  existsSync(TEMPORALES_JSON) ? Object.entries(JSON.parse(readFileSync(TEMPORALES_JSON, "utf8")) as Record<string, number>) : [],
)

/** El número de un chat, aunque WhatsApp lo nombre con su identificador nuevo (@lid). */
async function numeroDelChat(jid: string | null | undefined): Promise<string | null> {
  if (!jid) return null
  if (jid.endsWith("@lid") && sock) {
    try {
      return digitos(await sock.signalRepository.lidMapping.getPNForLID(jid))
    } catch {
      return null
    }
  }
  return digitos(jid)
}

async function recordarTemporal(jid: string | null | undefined, segundos: number | null | undefined) {
  if (segundos === undefined) return
  const numero = await numeroDelChat(jid)
  if (!numero || temporales.get(numero) === (segundos ?? 0)) return
  temporales.set(numero, segundos ?? 0)
  await writeFile(TEMPORALES_JSON, JSON.stringify(Object.fromEntries(temporales))).catch(() => {})
}

/** El temporizador que trae un mensaje que llegó (o que yo mandé desde el celular). */
function temporalDelMensaje(m: WAMessage): number | undefined {
  const msg = m.message?.ephemeralMessage?.message ?? m.message
  if (!msg) return undefined
  for (const parte of Object.values(msg)) {
    const exp = (parte as { contextInfo?: { expiration?: number | null } } | null)?.contextInfo?.expiration
    if (typeof exp === "number") return exp
  }
  return undefined
}

/**
 * Si todavía no se sabe el temporizador del chat (al reconectar WhatsApp no repite la lista de chats), se toma
 * el que Andrés usa por defecto en sus chats nuevos. Es una suposición: el primer mensaje que llegue de ese chat
 * (o que Lorenzo escriba ahí desde su celular) la corrige.
 */
async function suponerTemporal(jid: string, numero: string) {
  try {
    const [r] = ((await sock?.fetchDisappearingDuration(jid)) ?? []) as { disappearing_mode?: { duration?: number } }[]
    const segundos = r?.disappearing_mode?.duration
    if (segundos) await recordarTemporal(`${numero}@s.whatsapp.net`, segundos)
  } catch {
    // sin dato: el mensaje sale normal
  }
}

/** Las opciones de envío para ese número: con su temporizador si el chat lo tiene. */
const conTemporal = (numero: string | null) => {
  const segundos = numero ? temporales.get(numero) : undefined
  return segundos ? { ephemeralExpiration: segundos } : {}
}

/* ---------- La base ---------- */

async function celularDeAndres(): Promise<string | null> {
  const { data, error } = await base().from("usuarios").select("celular").eq("id", USUARIO_ANDRES).maybeSingle()
  if (error) throw new Error(error.message)
  return (data?.celular as string | null) ?? null
}

async function latido() {
  const { error } = await base()
    .from("whatsapp_estado")
    .upsert(haciaBase.whatsappEstado({ conectado, numero: miNumero, latido: new Date().toISOString(), qr: qrActual }))
  if (error) log("No se pudo dejar el latido:", error.message)
}

/** Lo que pidió la pantalla «WhatsApp» (Conectar / Desconectar). Se cumple y se borra. */
async function revisarOrden() {
  const db = base()
  const { data, error } = await db.from("whatsapp_estado").select("orden").eq("id", 1).maybeSingle()
  if (error || !data?.orden) return
  const orden = data.orden as "conectar" | "desconectar"
  await db.from("whatsapp_estado").update(haciaBase.ordenWhatsapp(null)).eq("id", 1).eq("orden", orden)

  if (orden === "conectar") {
    if (quiereConexion) return // ya está conectado o esperando el QR
    log("La pantalla pidió conectar.")
    quiereConexion = true
    intentos = 0
    await conectar()
  } else {
    log("La pantalla pidió desconectar: se desvincula el celular.")
    await desconectar()
  }
}

/** Cierra la sesión en WhatsApp (el celular deja de estar vinculado) y borra las llaves guardadas. */
async function desconectar() {
  quiereConexion = false
  const s = sock
  sock = null
  conectado = false
  miNumero = null
  qrActual = null
  if (s) {
    try {
      await s.logout()
    } catch {
      s.end(undefined)
    }
  }
  await rm(SESION_DIR, { recursive: true, force: true })
  await latido()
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
        await refrescarApps()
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

      if (!temporales.has(celular)) await suponerTemporal(existe.jid, celular)
      const enviado = await sock.sendMessage(existe.jid, { text: a.texto }, conTemporal(celular))
      const waId = enviado?.key.id ?? null
      if (waId) propios.add(waId)
      await db.from("avisos").update(haciaBase.avisoEnviado({ celular, waId })).eq("id", a.id)
      log(`Aviso ${a.id} (${a.pedido_id}) enviado.`)
      await refrescarApps() // la tarjeta pasa a «✓ WhatsApp enviado a Andrés · hora»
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
  const r = await sock.sendMessage(m.key.remoteJid, { text: texto }, { quoted: m, ...conTemporal(await numeroDelChat(m.key.remoteJid)) })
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
  await guardarRespuesta(pedidoId, celular, texto)
  if (!respuesta) {
    await refrescarApps()
    await contestar(m, NO_ENTENDI)
    return
  }
  await decidir(m, pedidoId, respuesta.decision)
}

/** Deja lo que respondió Andrés en el último aviso que le llegó de ese pedido: es el historial del detalle. */
async function guardarRespuesta(pedidoId: string, celular: string, texto: string) {
  const db = base()
  const { data } = await db
    .from("avisos")
    .select("id")
    .eq("pedido_id", pedidoId)
    .eq("estado", "enviado")
    .eq("celular", celular)
    .order("enviado", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (data?.id) await db.from("avisos").update(haciaBase.avisoRespuesta(texto)).eq("id", data.id)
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
    if (s !== sock) return // un socket viejo (se desconectó o se reemplazó)
    if (u.qr) {
      // El QR va a la base (la pantalla «WhatsApp» lo dibuja), a la terminal y a un archivo.
      qrActual = u.qr
      await latido()
      await writeFile(QR_PNG, await QRCode.toBuffer(u.qr, { width: 360, margin: 2 }))
      console.log(await QRCode.toString(u.qr, { type: "terminal", small: true }))
      log("Escanea el QR (en la pantalla «WhatsApp» de la app, aquí arriba o en .whatsapp-qr.png).")
    }
    if (u.connection === "open") {
      conectado = true
      intentos = 0
      qrActual = null
      miNumero = digitos(jidNormalizedUser(s.user?.id))
      await rm(QR_PNG, { force: true })
      log(`Conectado. Los mensajes salen desde +${miNumero}.`)
      await latido()
    }
    if (u.connection === "close") {
      conectado = false
      qrActual = null
      const codigo = (u.lastDisconnect?.error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode
      if (codigo === DisconnectReason.connectionReplaced) {
        log("Otra copia del programa tomó la sesión. Este se apaga.")
        await latido()
        process.exit(1)
      }
      if (codigo === DisconnectReason.loggedOut) {
        log("Se desvinculó desde el celular. Para volver: «Conectar» en la pantalla WhatsApp.")
        await rm(SESION_DIR, { recursive: true, force: true })
        quiereConexion = false
      } else if (!state.creds.me && codigo !== DisconnectReason.restartRequired) {
        log("Nadie escaneó el código a tiempo. Para volver: «Conectar» en la pantalla WhatsApp.")
        quiereConexion = false
      }
      await latido()
      if (!quiereConexion) {
        sock = null
        return
      }
      // Justo después de escanear, WhatsApp pide reiniciar (515): se vuelve a entrar de una vez.
      intentos = codigo === DisconnectReason.restartRequired ? 0 : intentos + 1
      const espera = intentos === 0 ? 0 : Math.min(3_000 * 2 ** (intentos - 1), 300_000)
      log(`Conexión caída (${codigo ?? "sin código"}). Reintento en ${Math.round(espera / 1000)} s.`)
      setTimeout(() => {
        if (quiereConexion) void conectar()
      }, espera)
    }
  })

  // Los temporizadores de los chats: al conectar, cuando alguien los cambia y en cada mensaje.
  s.ev.on("messaging-history.set", ({ chats }) => {
    for (const c of chats) void recordarTemporal(c.id, c.ephemeralExpiration ?? 0)
  })
  s.ev.on("chats.upsert", (chats) => {
    for (const c of chats) void recordarTemporal(c.id, c.ephemeralExpiration)
  })
  s.ev.on("chats.update", (cambios) => {
    for (const c of cambios) if ("ephemeralExpiration" in c) void recordarTemporal(c.id, c.ephemeralExpiration)
  })

  s.ev.on("messages.upsert", ({ messages, type }) => {
    for (const m of messages) void recordarTemporal(m.key.remoteJid, temporalDelMensaje(m))
    if (type !== "notify") return
    for (const m of messages) {
      manejarMensaje(m).catch((e) => log("Error al leer una respuesta:", e instanceof Error ? e.message : e))
    }
  })
}

async function apagar() {
  conectado = false
  qrActual = null
  await latido()
  process.exit(0)
}

process.on("SIGINT", () => void apagar())
process.on("SIGTERM", () => void apagar())

/** Hay un celular ya vinculado (no solo llaves a medias de un QR que nadie escaneó). */
function haySesionVinculada() {
  const archivo = resolve(SESION_DIR, "creds.json")
  if (!existsSync(archivo)) return false
  try {
    return Boolean(JSON.parse(readFileSync(archivo, "utf8")).me)
  } catch {
    return false
  }
}

log("Programa de WhatsApp de Ferremax (prototipo). Ctrl+C para apagarlo.")
// Una orden vieja (de cuando estaba apagado) no se cumple sola al prender.
await base().from("whatsapp_estado").update(haciaBase.ordenWhatsapp(null)).eq("id", 1)
if (haySesionVinculada()) {
  log("Hay una sesión guardada: se conecta solo.")
  quiereConexion = true
  await conectar()
} else if (process.env.WHATSAPP_CONECTAR_AL_PRENDER === "1") {
  // Lo prendió el botón «Prender WhatsApp» de la app: se conecta de una vez y sale el QR.
  log("Prendido desde la app: se prepara el QR.")
  quiereConexion = true
  await conectar()
} else {
  log("Sin sesión. Esperando «Conectar» en la pantalla WhatsApp de la app.")
  await latido()
}
setInterval(() => void revisarOrden(), ORDEN_MS)
setInterval(() => void enviarPendientes(), CADA_MS)
setInterval(() => void latido(), LATIDO_MS)
