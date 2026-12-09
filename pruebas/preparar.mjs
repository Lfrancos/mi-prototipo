// Prepara `node --test` para leer el código de `src/` tal como está escrito.
// Node ya entiende TypeScript (le quita los tipos), pero no sabe dos cosas que
// Next sí: importar sin extensión («./reglas») y el alias «@/» → `src/`.
// Este archivo le enseña las dos, sin instalar nada. Lo carga `npm test`.

import { registerHooks } from "node:module"
import { pathToFileURL } from "node:url"

const SRC = pathToFileURL(`${process.cwd()}/src/`).href
const FINALES = [".ts", ".tsx", "/index.ts"]

registerHooks({
  resolve(nombre, contexto, siguiente) {
    const ruta = nombre.startsWith("@/") ? SRC + nombre.slice(2) : nombre
    const esDelProyecto = ruta !== nombre || nombre.startsWith(".")
    if (!esDelProyecto) return siguiente(nombre, contexto)

    try {
      return siguiente(ruta, contexto)
    } catch (error) {
      for (const final of FINALES) {
        try {
          return siguiente(ruta + final, contexto)
        } catch {
          // se prueba el siguiente final
        }
      }
      throw error
    }
  },
})
