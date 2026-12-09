// La conexión a la base de datos (Supabase). Vive SOLO en el servidor:
// la clave secreta nunca llega al navegador, y el navegador nunca habla directo con la base.
// Si alguien importa este archivo desde un componente "use client", Next.js no compila.

import "server-only"

import { createClient, type SupabaseClient } from "@supabase/supabase-js"

let cliente: SupabaseClient | null = null

export function base(): SupabaseClient {
  if (cliente) return cliente
  const url = process.env.SUPABASE_URL
  const clave = process.env.SUPABASE_SECRET_KEY
  if (!url || !clave) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local.")
  }
  cliente = createClient(url, clave, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return cliente
}
