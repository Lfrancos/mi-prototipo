// Quién entró. Vive SOLO en el servidor.
//
// Entrar: el correo y la clave se revisan contra Supabase Auth (las cuentas las crea Lorenzo en el panel de
// Supabase; la clave nunca se guarda aquí ni en la tabla usuarios). Si están bien, el correo se busca en la
// tabla usuarios y se guarda una cookie con el id de esa persona, firmada con la clave secreta del servidor:
// nadie puede cambiarla desde el navegador para hacerse pasar por otro.
// Decisión técnica (docs/plans/permisos.md): cookie propia firmada en vez de @supabase/ssr, para no sumar una
// dependencia ni manejar el refresco de tokens de Supabase.

import "server-only"

import { createHmac, timingSafeEqual } from "node:crypto"

import { createClient } from "@supabase/supabase-js"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { leerTablas } from "./datos"
import { inicioDe, tiene, type Permiso } from "./permisos"
import type { Usuario } from "./tablas"

export const COOKIE_SESION = "ferremax_sesion"
const DURA_DIAS = 7

function firma(texto: string) {
  const clave = process.env.SUPABASE_SECRET_KEY
  if (!clave) throw new Error("Falta SUPABASE_SECRET_KEY en .env.local.")
  return createHmac("sha256", `sesion:${clave}`).update(texto).digest("base64url")
}

/** «U-01.1765400000000.firma»: quién y hasta cuándo, firmado. */
function armarCookie(usuarioId: string) {
  const texto = `${usuarioId}.${Date.now() + DURA_DIAS * 86_400_000}`
  return `${texto}.${firma(texto)}`
}

function leerCookie(valor: string | undefined): string | null {
  if (!valor) return null
  const partes = valor.split(".")
  if (partes.length !== 3) return null
  const [id, vence, f] = partes
  const esperada = Buffer.from(firma(`${id}.${vence}`))
  const recibida = Buffer.from(f)
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null
  if (Number(vence) < Date.now()) return null
  return id
}

/** Revisa correo y clave en Supabase Auth. Devuelve el correo confirmado, o null. */
export async function revisarClave(correo: string, clave: string): Promise<string | null> {
  const url = process.env.SUPABASE_URL
  const secreta = process.env.SUPABASE_SECRET_KEY
  if (!url || !secreta) throw new Error("Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local.")
  // Un cliente aparte, solo para esto: si se usara el de base(), la sesión del usuario reemplazaría la del servidor.
  const auth = createClient(url, secreta, { auth: { persistSession: false, autoRefreshToken: false } }).auth
  const { data, error } = await auth.signInWithPassword({ email: correo, password: clave })
  if (error || !data.user?.email) return null
  await auth.signOut().catch(() => {})
  return data.user.email.toLowerCase()
}

export async function abrirSesion(usuarioId: string) {
  ;(await cookies()).set(COOKIE_SESION, armarCookie(usuarioId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURA_DIAS * 86_400,
  })
}

export async function cerrarSesion() {
  ;(await cookies()).delete(COOKIE_SESION)
}

/** La persona que entró, con sus permisos tal como están ahora en la base. null = nadie. */
export async function usuarioActual(): Promise<Usuario | null> {
  const id = leerCookie((await cookies()).get(COOKIE_SESION)?.value)
  if (!id) return null
  return (await leerTablas()).usuarios.find((u) => u.id === id) ?? null
}

/** Para las páginas: si no entró, a «Entrar»; si no tiene el permiso, a su inicio. */
export async function exigir(permiso: Permiso | "gerente" | "cliente"): Promise<Usuario> {
  const u = await usuarioActual()
  if (!u) redirect("/entrar")
  const ok = permiso === "gerente" ? u.tipo === "gerente" : permiso === "cliente" ? u.tipo === "cliente" : tiene(u, permiso)
  if (!ok) redirect(inicioDe(u) ?? "/sin-permisos")
  return u
}
