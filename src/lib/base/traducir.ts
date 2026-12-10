// El ÚNICO lugar donde se traducen los nombres de campo:
// en la base van en snake_case (cliente_id), en el código en camelCase (clienteId).
// Se usa al leer (desde…) y al escribir (hacia…).

import "server-only"

import type { Aprobacion, Cliente, Decision, Pedido, Permiso, Sede, TipoUsuario, Usuario, Via } from "../tablas"
import type { Aviso, EstadoAviso, EstadoWhatsapp, OrdenWhatsapp } from "../tablas/avisos"

/* ---------- Cómo vienen las filas de la base ---------- */

export type FilaUsuario = {
  id: string
  nombre: string
  iniciales: string | null
  rol: string
  aprueba: string | null
  celular?: string | null
  correo?: string | null
  tipo?: TipoUsuario | null
  cliente_id?: string | null
  permisos?: string[] | null
}

export type FilaAviso = {
  id: string
  pedido_id: string
  usuario_id: string
  texto: string
  estado: EstadoAviso
  celular: string | null
  wa_id: string | null
  detalle: string | null
  creado: string
  enviado: string | null
  respuesta?: string | null
  respondido?: string | null
}

export type FilaWhatsappEstado = {
  id: number
  conectado: boolean
  numero: string | null
  latido: string | null
  qr?: string | null
  orden?: OrdenWhatsapp | null
}

export type FilaCliente = {
  id: string
  nombre: string
  cupo: number | string | null
  plazo_dias: number | null
  tiene_nit: boolean
  cartera_vencida: boolean
  abiertos_fuera: number | string | null
}

export type FilaPedido = {
  id: string
  cliente_id: string
  sede: Sede
  valor: number | string
  horas_esperando: number | null
  mensaje_enviado: boolean
  origen: "prototipo" | null
}

export type FilaAprobacion = {
  id: string
  pedido_id: string
  usuario_id: string
  decision: Decision
  fecha: string
  via?: Via | null
}

// numeric de PostgreSQL puede llegar como texto: se pasa a número.
const num = (v: number | string) => Number(v)
const numONull = (v: number | string | null) => (v === null ? null : Number(v))

/* ---------- Al leer: base → código ---------- */

export const desdeBase = {
  usuario: (f: FilaUsuario): Usuario => ({
    id: f.id,
    nombre: f.nombre,
    iniciales: f.iniciales ?? "",
    rol: f.rol,
    aprueba: f.aprueba ?? "",
    celular: f.celular ?? null,
    correo: f.correo ?? null,
    tipo: f.tipo ?? "credito",
    clienteId: f.cliente_id ?? null,
    permisos: (f.permisos ?? []) as Permiso[],
  }),
  cliente: (f: FilaCliente): Cliente => ({
    id: f.id,
    nombre: f.nombre,
    cupo: numONull(f.cupo),
    plazoDias: f.plazo_dias,
    tieneNit: f.tiene_nit,
    carteraVencida: f.cartera_vencida,
    abiertosFuera: numONull(f.abiertos_fuera) ?? 0,
  }),
  pedido: (f: FilaPedido): Pedido => ({
    id: f.id,
    clienteId: f.cliente_id,
    sede: f.sede,
    valor: num(f.valor),
    horasEsperando: f.horas_esperando ?? 0,
    mensajeEnviado: f.mensaje_enviado,
    ...(f.origen ? { origen: f.origen } : {}),
  }),
  aprobacion: (f: FilaAprobacion): Aprobacion => ({
    id: f.id,
    pedidoId: f.pedido_id,
    usuarioId: f.usuario_id,
    decision: f.decision,
    fecha: f.fecha,
    via: f.via ?? "app",
  }),
  aviso: (f: FilaAviso): Aviso => ({
    id: f.id,
    pedidoId: f.pedido_id,
    usuarioId: f.usuario_id,
    texto: f.texto,
    estado: f.estado,
    celular: f.celular,
    waId: f.wa_id,
    detalle: f.detalle,
    creado: f.creado,
    enviado: f.enviado,
    respuesta: f.respuesta ?? null,
    respondido: f.respondido ?? null,
  }),
  whatsappEstado: (f: FilaWhatsappEstado | null): EstadoWhatsapp => ({
    conectado: f?.conectado ?? false,
    numero: f?.numero ?? null,
    latido: f?.latido ?? null,
    qr: f?.qr ?? null,
    orden: f?.orden ?? null,
  }),
}

/* ---------- Al escribir: código → base. Sin id: lo pone la base. ---------- */

export const haciaBase = {
  clienteNuevo: (c: Omit<Cliente, "id">) => ({
    nombre: c.nombre,
    cupo: c.cupo,
    plazo_dias: c.plazoDias,
    tiene_nit: c.tieneNit,
    cartera_vencida: c.carteraVencida,
    abiertos_fuera: c.abiertosFuera,
  }),
  pedidoNuevo: (p: Omit<Pedido, "id">) => ({
    cliente_id: p.clienteId,
    sede: p.sede,
    valor: p.valor,
    horas_esperando: p.horasEsperando,
    mensaje_enviado: p.mensajeEnviado,
    origen: p.origen ?? null,
  }),
  /** Sin fecha: la pone la base. */
  aprobacionNueva: (a: Pick<Aprobacion, "pedidoId" | "usuarioId" | "decision" | "via">) => ({
    pedido_id: a.pedidoId,
    usuario_id: a.usuarioId,
    decision: a.decision,
    via: a.via ?? "app",
  }),
  carteraVencida: (v: boolean) => ({ cartera_vencida: v }),
  mensajeEnviado: (v: boolean) => ({ mensaje_enviado: v }),
  celular: (c: string | null) => ({ celular: c }),
  /** Sin id ni fecha: los pone la base. Nace «pendiente». */
  avisoNuevo: (a: Pick<Aviso, "pedidoId" | "usuarioId" | "texto">) => ({
    pedido_id: a.pedidoId,
    usuario_id: a.usuarioId,
    texto: a.texto,
  }),
  avisoEnviado: (a: { celular: string; waId: string | null }) => ({
    estado: "enviado" as const,
    celular: a.celular,
    wa_id: a.waId,
    enviado: new Date().toISOString(),
    detalle: null,
  }),
  avisoFallo: (detalle: string) => ({ estado: "fallo" as const, detalle }),
  /** Los interruptores prendidos de una persona (panel «Permisos»). */
  permisos: (permisos: Permiso[]) => ({ permisos }),
  /** El correo de su cuenta. null = sin cuenta. */
  correo: (correo: string | null) => ({ correo }),
  /** Lo que respondió Andrés. La hora es la del programa al recibirlo. */
  avisoRespuesta: (texto: string) => ({ respuesta: texto, respondido: new Date().toISOString() }),
  /** Lo escribe el programa. No toca la orden: esa la pone la pantalla. */
  whatsappEstado: (e: Omit<EstadoWhatsapp, "orden">) => ({ id: 1, conectado: e.conectado, numero: e.numero, latido: e.latido, qr: e.qr }),
  /** Lo escribe la pantalla (Conectar / Desconectar), o el programa al cumplirla (null). */
  ordenWhatsapp: (o: OrdenWhatsapp | null) => ({ orden: o }),
}
