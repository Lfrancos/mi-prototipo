// Limpia la caché del tablero. La llama el programa de WhatsApp después de guardar la decisión de Andrés,
// porque esa decisión no pasa por una acción de la app (src/lib/acciones.ts) que limpie la caché.
// No recibe datos ni devuelve datos: lo peor que puede hacer alguien que la llame es que el tablero
// se lea de nuevo de la base. Las pantallas abiertas se refrescan solas (src/components/refresco-solo.tsx).

import { revalidateTag } from "next/cache"

import { ETIQUETA_TABLAS } from "@/lib/datos"

export async function POST() {
  revalidateTag(ETIQUETA_TABLAS, { expire: 0 })
  return Response.json({ ok: true })
}
