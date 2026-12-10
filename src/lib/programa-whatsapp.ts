// Prende el programa de WhatsApp (whatsapp/programa.ts) desde la app, para no tener que abrir una terminal.
// Solo funciona cuando la app corre en el computador (npm run dev): en Vercel no hay dónde dejarlo prendido.
// El programa queda corriendo aparte (aunque se cierre la app) y escribe lo que hace en .whatsapp.log.

import "server-only"

import { spawn } from "node:child_process"
import { openSync } from "node:fs"
import { resolve } from "node:path"

/** Para no prenderlo dos veces si alguien pulsa el botón seguido, mientras el primero arranca. */
let prendidoA = 0
const ARRANQUE_MS = 45_000

export function sePuedePrenderAqui(): boolean {
  return !process.env.VERCEL
}

/** Prende el programa y le pide que se conecte de una vez (sale el QR). false = ya se estaba prendiendo. */
export function prenderPrograma(): boolean {
  if (Date.now() - prendidoA < ARRANQUE_MS) return false
  prendidoA = Date.now()

  const raiz = process.cwd()
  const log = openSync(resolve(raiz, ".whatsapp.log"), "a")
  const hijo = spawn(
    process.execPath,
    ["--conditions=react-server", "--env-file=.env.local", "--import", "./pruebas/preparar.mjs", "whatsapp/programa.ts"],
    {
      cwd: raiz,
      detached: true,
      windowsHide: true,
      stdio: ["ignore", log, log],
      env: { ...process.env, WHATSAPP_CONECTAR_AL_PRENDER: "1" },
    },
  )
  hijo.unref()
  return true
}
