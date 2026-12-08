"use client"

// Los cambios de la persona se guardan solo en su navegador (localStorage).
// No hay base de datos ni servidor que guarde nada.

import { useSyncExternalStore } from "react"

export type Decision = "aprobado" | "rechazado"

export type Guardado = {
  decisiones: Record<string, Decision>
  /** Cambios de «cartera vencida» que hizo Sandra, por pedido. */
  cartera: Record<string, boolean>
  /** Pedidos cuyo mensaje Sandra marcó como enviado. */
  enviados: Record<string, boolean>
}

const CLAVE = "ferremax-bandeja-credito-v1"
const VACIO: Guardado = { decisiones: {}, cartera: {}, enviados: {} }

const oyentes = new Set<() => void>()
let crudoCache: string | null = null
let valorCache: Guardado = VACIO

function leer(): Guardado {
  const crudo = window.localStorage.getItem(CLAVE)
  if (crudo === crudoCache) return valorCache
  crudoCache = crudo
  try {
    valorCache = crudo ? { ...VACIO, ...JSON.parse(crudo) } : VACIO
  } catch {
    valorCache = VACIO
  }
  return valorCache
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente)
  const alCambiarOtraPestana = (e: StorageEvent) => {
    if (e.key === CLAVE) oyente()
  }
  window.addEventListener("storage", alCambiarOtraPestana)
  return () => {
    oyentes.delete(oyente)
    window.removeEventListener("storage", alCambiarOtraPestana)
  }
}

export function useGuardado() {
  const valor = useSyncExternalStore(suscribir, leer, () => VACIO)

  function actualizar(cambio: (actual: Guardado) => Guardado) {
    window.localStorage.setItem(CLAVE, JSON.stringify(cambio(leer())))
    oyentes.forEach((o) => o())
  }

  function restablecer() {
    window.localStorage.removeItem(CLAVE)
    oyentes.forEach((o) => o())
  }

  return { valor, actualizar, restablecer }
}
