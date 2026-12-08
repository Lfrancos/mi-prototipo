export const millones = (n: number) =>
  `COP ${n.toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} M`
