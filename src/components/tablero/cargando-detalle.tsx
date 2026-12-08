// Lo que se ve mientras llega el pedido: la misma forma del detalle, en gris.
export function CargandoDetalle() {
  return (
    <div className="animate-pulse space-y-5" aria-label="Cargando pedido">
      <div className="space-y-2">
        <div className="h-4 w-32 rounded-[4px] bg-muted" />
        <div className="h-6 w-64 rounded-[4px] bg-muted" />
        <div className="h-4 w-80 rounded-[4px] bg-muted" />
      </div>
      <div className="h-14 rounded-[4px] bg-muted" />
      <div className="h-28 rounded-[4px] bg-muted" />
      <div className="h-20 rounded-[4px] bg-muted" />
    </div>
  )
}
