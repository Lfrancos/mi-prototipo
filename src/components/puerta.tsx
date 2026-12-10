// La puerta de una página: si quien entró no tiene el permiso, lo manda a su inicio (o a «Entrar»).
// La revisa el servidor; va dentro de <Suspense> porque lee la cookie de la sesión.

import { Suspense } from "react"

import type { Permiso } from "@/lib/permisos"
import { exigir } from "@/lib/sesion"

async function Revisar({ permiso, children }: { permiso: Permiso | "gerente" | "cliente"; children: React.ReactNode }) {
  await exigir(permiso)
  return children
}

export function Puerta({ permiso, children }: { permiso: Permiso | "gerente" | "cliente"; children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="px-6 py-8 text-sm text-muted-foreground">Revisando permisos…</p>}>
      <Revisar permiso={permiso}>{children}</Revisar>
    </Suspense>
  )
}
