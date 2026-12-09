// El texto de la espera de un pedido, en días y horas: el único lugar que lo arma.
// Lógica pura, sin React. Lo usan la tarjeta del tablero y el detalle del pedido.
// DECISION D-001: el borrador del mensaje y la tabla de /datos no usan esta función; siguen en horas a propósito.
// Decidido por Lorenzo el 2026-12-09 (docs/plans/dias-esperando.md, Decisión 4):
// días completos cumplidos más las horas exactas; con menos de un día, solo las horas.

const HORAS_DEL_DIA = 24

/** 6 → «6 h»; 24 → «1 día · 24 h»; 52 → «2 días · 52 h». */
export function textoEspera(horas: number): string {
  const dias = Math.floor(horas / HORAS_DEL_DIA)
  if (dias < 1) return `${horas} h`
  return `${dias} ${dias === 1 ? "día" : "días"} · ${horas} h`
}
