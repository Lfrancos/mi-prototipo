// El tablero con los 13 registros de BRIEF.md sección 6 como caso fijo:
// orden, acción y cuál se resalta (docs/plans/dias-esperando.md, AC-4, AC-5 y AC-8).
// Los resultados esperados son los que escribe el brief. Sin base y sin red.

import assert from "node:assert/strict"
import { test } from "node:test"

import { pedidoDePrueba, registrosDelBrief } from "./registros-del-brief"
import { armarTablero, tarjetaDe } from "./tablero"

const ids = (tarjetas: { pedido: { id: string } }[]) => tarjetas.map((t) => t.pedido.id)

test("con los 13 registros, a Andrés le tocan E-013, E-004, E-006, E-003, E-005 y E-007, en ese orden", () => {
  const { tablero } = armarTablero(registrosDelBrief())
  assert.deepEqual(ids(tablero.aprobar.filter((t) => t.responsable === "andres")), ["E-013", "E-004", "E-006", "E-003", "E-005", "E-007"])
})

test("con los 13 registros, a Sandra o Marcela les siguen tocando E-011, E-002, E-010, E-001 y E-012", () => {
  const { tablero, siguiente } = armarTablero(registrosDelBrief())
  assert.deepEqual(ids(tablero.aprobar.filter((t) => t.responsable === "sandra-marcela")), ["E-011", "E-002", "E-010", "E-001", "E-012"])
  assert.equal(siguiente?.pedido.id, "E-011")
})

test("con los 13 registros, la columna «Aprobar» pone primero todo lo de Andrés y «Falta un dato» trae E-009 y E-008", () => {
  const { tablero } = armarTablero(registrosDelBrief())
  assert.deepEqual(ids(tablero.aprobar), ["E-013", "E-004", "E-006", "E-003", "E-005", "E-007", "E-011", "E-002", "E-010", "E-001", "E-012"])
  // El brief nombra E-008 y E-009 en «Falta un dato», sin decir en qué orden. Este orden es el que da
  // el código hoy (primero el que más lleva esperando: E-009 con 40 h, E-008 con 15 h); se deja escrito
  // para que un cambio en el orden de la bandeja no pase sin verse.
  assert.deepEqual(ids(tablero["falta-dato"]), ["E-009", "E-008"])
})

test("«falta un dato» y lo ya decidido conservan su acción aunque pasen 24 horas: ahí no se pide escribirle a nadie", () => {
  // Qué pasa a las 24 horas con un pedido al que le falta un dato no tiene regla escrita (PENDIENTES).
  assert.equal(tarjetaDe(pedidoDePrueba({ cupo: null, horasEsperando: 30 })).accion?.texto, "Pedir el cupo al vendedor")
  assert.equal(tarjetaDe(pedidoDePrueba({ tieneNit: false, valor: 32, horasEsperando: 80 })).accion?.texto, "Pedir el NIT al vendedor")
  assert.equal(tarjetaDe(pedidoDePrueba({ valor: 32, horasEsperando: 80, decision: "rechazado" })).accion, null)
  assert.match(tarjetaDe(pedidoDePrueba({ valor: 32, horasEsperando: 80, decision: "aprobado" })).accion?.texto ?? "", /^En la cola de /)
})

test("con los 13 registros, solo E-013 sale resaltada", () => {
  const { todas } = armarTablero(registrosDelBrief())
  assert.deepEqual(ids(todas.filter((t) => t.tresDias)), ["E-013"])
  assert.deepEqual(ids(todas.filter((t) => t.estado === "paso-72")), ["E-013"])
})

test("con los 13 registros, las marcas de 24 y 48 horas de los demás no cambian", () => {
  const { todas } = armarTablero(registrosDelBrief())
  const estado = Object.fromEntries(todas.map((t) => [t.pedido.id, t.estado]))
  assert.equal(estado["E-004"], "paso-48")
  assert.equal(estado["E-006"], "paso-24")
  assert.equal(estado["E-011"], "paso-24")
  assert.equal(estado["E-002"], "paso-24")
  assert.equal(estado["E-003"], "en-plazo")
  assert.equal(estado["E-009"], "falta-dato")
})

test("E-013, resaltada, sigue pidiendo llamar a Andrés y avisar al vendedor, igual que E-004", () => {
  const { todas } = armarTablero(registrosDelBrief())
  const accion = Object.fromEntries(todas.map((t) => [t.pedido.id, t.accion?.texto]))
  assert.equal(accion["E-013"], "Llamar a Andrés y avisar al vendedor")
  assert.equal(accion["E-004"], "Llamar a Andrés y avisar al vendedor")
  assert.equal(accion["E-006"], "Escribirle a Andrés Molina")
  assert.equal(accion["E-003"], "Esperar la decisión de Andrés")
  assert.equal(accion["E-011"], "Aprobar o rechazar")
  assert.equal(accion["E-008"], "Pedir el cupo al vendedor")
})

test("un pedido de hasta COP 20 millones con 80 h que le toca a Sandra se resalta y conserva «Aprobar o rechazar»", () => {
  const t = tarjetaDe(pedidoDePrueba({ valor: 10, horasEsperando: 80 }))
  assert.equal(t.responsable, "sandra-marcela")
  assert.equal(t.columna, "aprobar")
  assert.equal(t.tresDias, true)
  assert.equal(t.estado, "paso-72")
  assert.equal(t.accion?.texto, "Aprobar o rechazar")
})

test("un pedido de hasta COP 20 millones con 80 h que va a Andrés por una excepción pide escribirle, no llamarlo", () => {
  const t = tarjetaDe(pedidoDePrueba({ valor: 10, carteraVencida: true, horasEsperando: 80 }))
  assert.equal(t.responsable, "andres")
  assert.equal(t.tresDias, true)
  assert.equal(t.accion?.texto, "Escribirle a Andrés Molina")
})

test("en «falta un dato» con 80 h la tarjeta conserva su estado y su acción, y suma la marca de 3 días", () => {
  const t = tarjetaDe(pedidoDePrueba({ cupo: null, horasEsperando: 80 }))
  assert.equal(t.columna, "falta-dato")
  assert.equal(t.estado, "falta-dato")
  assert.equal(t.tresDias, true)
  assert.equal(t.accion?.texto, "Pedir el cupo al vendedor")
})

test("con 71 h ninguna tarjeta se resalta; con 72 h exactas, sí", () => {
  assert.equal(tarjetaDe(pedidoDePrueba({ horasEsperando: 71 })).tresDias, false)
  assert.equal(tarjetaDe(pedidoDePrueba({ horasEsperando: 72 })).tresDias, true)
})

test("un pedido aprobado o rechazado nunca se resalta, lleve las horas que lleve", () => {
  const aprobado = tarjetaDe(pedidoDePrueba({ horasEsperando: 80, decision: "aprobado" }))
  assert.equal(aprobado.estado, "aprobado")
  assert.equal(aprobado.tresDias, false)

  const rechazado = tarjetaDe(pedidoDePrueba({ horasEsperando: 200, decision: "rechazado" }))
  assert.equal(rechazado.estado, "rechazado")
  assert.equal(rechazado.tresDias, false)
})
