"use client"

// Envoltura del modal. Cerrar = volver atrás en el historial,
// así el botón «atrás» del navegador también cierra el modal.

import { usePathname, useRouter } from "next/navigation"

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export function ModalPedido({
  titulo = "Detalle del pedido",
  className,
  children,
}: {
  titulo?: string
  className?: string
  children: React.ReactNode
}) {
  const router = useRouter()
  const ruta = usePathname()

  // Si desde el modal se va a otra página (por ejemplo, «Ver regla»), el modal no se queda encima.
  if (!ruta.startsWith("/pedido/")) return null

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && router.back()}>
      <DialogContent className={cn("max-h-[90vh] overflow-y-auto rounded-[4px] p-5 sm:max-w-2xl", className)}>
        <DialogTitle className="sr-only">{titulo}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  )
}
