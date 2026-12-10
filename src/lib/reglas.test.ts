// La marca de 3 días (BRIEF.md sección 4, regla nueva del 2026-12-09;
// docs/plans/dias-esperando.md, Decisiones 2, 3 y 5). Sin base y sin red.

import assert from "node:assert/strict"
import { test } from "node:test"

import { clasificar, hayQueEscribir, hayQueLlamar, TRES_DIAS } from "./reglas"
import { pedidoDePrueba } from "./registros-del-brief"

test("con 71 horas no lleva la marca de 3 días; con 72 exactas y con 80, sí", () => {
  assert.equal(clasificar(pedidoDePrueba({ horasEsperando: 71 })).tresDias, false)
  assert.equal(clasificar(pedidoDePrueba({ horasEsperando: 72 })).tresDias, true)
  assert.equal(clasificar(pedidoDePrueba({ horasEsperando: 80 })).tresDias, true)
})

test("el estado «pasó 3 días» reemplaza a «pasó 24 horas» en un pedido de hasta COP 20 millones", () => {
  assert.equal(clasificar(pedidoDePrueba({ valor: 10, horasEsperando: 71 })).estado, "paso-24")
  assert.equal(clasificar(pedidoDePrueba({ valor: 10, horasEsperando: 72 })).estado, "paso-72")
})

test("el estado «pasó 3 días» reemplaza a «pasó 48 horas» en un pedido de más de COP 20 millones", () => {
  assert.equal(clasificar(pedidoDePrueba({ valor: 32, horasEsperando: 71 })).estado, "paso-48")
  assert.equal(clasificar(pedidoDePrueba({ valor: 32, horasEsperando: 72 })).estado, "paso-72")
})

test("la marca aplica en los tres bloques: Andrés, Sandra o Marcela, y falta un dato", () => {
  const andres = clasificar(pedidoDePrueba({ valor: 32, horasEsperando: 80 }))
  assert.equal(andres.bloque, "andres")
  assert.equal(andres.tresDias, true)

  const sandra = clasificar(pedidoDePrueba({ valor: 10, horasEsperando: 80 }))
  assert.equal(sandra.bloque, "sandra")
  assert.equal(sandra.tresDias, true)

  const faltaDato = clasificar(pedidoDePrueba({ cupo: null, horasEsperando: 80 }))
  assert.equal(faltaDato.bloque, "falta-dato")
  assert.equal(faltaDato.tresDias, true)
})

test("en «falta un dato» el estado sigue siendo «falta un dato»: la marca se suma, no lo reemplaza", () => {
  assert.equal(clasificar(pedidoDePrueba({ cupo: null, horasEsperando: 80 })).estado, "falta-dato")
  assert.equal(clasificar(pedidoDePrueba({ tieneNit: false, horasEsperando: 71 })).tresDias, false)
})

test("el corte de 72 horas es el mismo en «falta un dato»: con 71 no, con 72 exactas sí, y con decisión nunca", () => {
  // Sin cupo.
  assert.equal(clasificar(pedidoDePrueba({ cupo: null, horasEsperando: 71 })).tresDias, false)
  const sinCupo = clasificar(pedidoDePrueba({ cupo: null, horasEsperando: 72 }))
  assert.equal(sinCupo.bloque, "falta-dato")
  assert.equal(sinCupo.estado, "falta-dato")
  assert.equal(sinCupo.tresDias, true)
  // Sin NIT.
  const sinNit = clasificar(pedidoDePrueba({ tieneNit: false, horasEsperando: 72 }))
  assert.equal(sinNit.estado, "falta-dato")
  assert.equal(sinNit.tresDias, true)
  // Con decisión, tampoco aquí.
  assert.equal(clasificar(pedidoDePrueba({ cupo: null, horasEsperando: 72, decision: "rechazado" })).tresDias, false)
})

test("con 72 horas exactas y una decisión, ningún bloque lleva la marca", () => {
  const deAndres = clasificar(pedidoDePrueba({ valor: 32, horasEsperando: 72, decision: "aprobado" }))
  assert.equal(deAndres.tresDias, false)
  assert.notEqual(deAndres.estado, "paso-72")
  const deSandra = clasificar(pedidoDePrueba({ valor: 10, horasEsperando: 72, decision: "rechazado" }))
  assert.equal(deSandra.tresDias, false)
  assert.notEqual(deSandra.estado, "paso-72")
})

test("el origen de la regla de 3 días dice quién la decidió, cuándo, y que no sale de la política", () => {
  // TRES_DIAS trae el nombre y la fecha dos veces (sueltos y dentro de «origen», el texto que muestra /reglas).
  // Esta prueba cuida que no se separen.
  assert.equal(TRES_DIAS.horas, 72)
  assert.equal(TRES_DIAS.decididaPor, "Lorenzo Franco Serna")
  assert.equal(TRES_DIAS.fecha, "2026-12-09")
  assert.ok(TRES_DIAS.origen.includes(TRES_DIAS.decididaPor))
  assert.ok(TRES_DIAS.origen.includes(TRES_DIAS.fecha))
  assert.ok(TRES_DIAS.origen.includes("No sale de la política de crédito original"))
})

test("un pedido aprobado o rechazado nunca lleva la marca, lleve las horas que lleve", () => {
  assert.equal(clasificar(pedidoDePrueba({ horasEsperando: 80, decision: "aprobado" })).tresDias, false)
  assert.equal(clasificar(pedidoDePrueba({ horasEsperando: 200, decision: "rechazado" })).tresDias, false)
  assert.notEqual(clasificar(pedidoDePrueba({ horasEsperando: 80, decision: "aprobado" })).estado, "paso-72")
})

test("las marcas de 24 y 48 horas siguen igual por debajo de 72 horas", () => {
  assert.equal(clasificar(pedidoDePrueba({ horasEsperando: 23 })).estado, "en-plazo")
  assert.equal(clasificar(pedidoDePrueba({ horasEsperando: 24 })).estado, "paso-24")
  assert.equal(clasificar(pedidoDePrueba({ valor: 10, horasEsperando: 52 })).estado, "paso-24")
  assert.equal(clasificar(pedidoDePrueba({ valor: 85, horasEsperando: 47 })).estado, "paso-24")
  assert.equal(clasificar(pedidoDePrueba({ valor: 85, horasEsperando: 48 })).estado, "paso-48")
})

test("escribirle a quien aprueba y llamar a Andrés salen de las horas y el valor, no de la marca de 3 días", () => {
  // Hasta COP 20 millones con 80 h: se escribe (24 h), no se llama (la llamada es solo para más de 20 millones).
  assert.equal(hayQueEscribir(pedidoDePrueba({ valor: 10, horasEsperando: 80 })), true)
  assert.equal(hayQueLlamar(pedidoDePrueba({ valor: 10, horasEsperando: 80 })), false)
  // COP 20 millones exactos es «hasta».
  assert.equal(hayQueLlamar(pedidoDePrueba({ valor: 20, horasEsperando: 80 })), false)
  // Más de COP 20 millones con 80 h: se llama, igual que con 48 h.
  assert.equal(hayQueLlamar(pedidoDePrueba({ valor: 32, horasEsperando: 80 })), true)
  assert.equal(hayQueLlamar(pedidoDePrueba({ valor: 32, horasEsperando: 48 })), true)
  assert.equal(hayQueLlamar(pedidoDePrueba({ valor: 32, horasEsperando: 47 })), false)
  assert.equal(hayQueEscribir(pedidoDePrueba({ horasEsperando: 24 })), true)
  assert.equal(hayQueEscribir(pedidoDePrueba({ horasEsperando: 23 })), false)
})
