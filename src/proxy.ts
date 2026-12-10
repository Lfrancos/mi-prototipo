// Antes de cada página: si no hay sesión, a «Entrar». Es solo un primer filtro rápido (mira que exista la
// cookie); quién es y qué puede ver lo revisa el servidor en cada página y acción (src/lib/sesion.ts).

import { NextResponse, type NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  if (request.cookies.has("ferremax_sesion")) return NextResponse.next()
  return NextResponse.redirect(new URL("/entrar", request.url))
}

export const config = {
  // Todo menos «Entrar», /api (el programa de WhatsApp llama /api/refrescar) y los archivos de Next.
  matcher: ["/((?!entrar|api|_next/static|_next/image|favicon.ico).*)"],
}
