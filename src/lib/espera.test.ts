// Casos de docs/plans/dias-esperando.md (Decisión 4, AC-1). Sin base y sin red.

import assert from "node:assert/strict"
import { test } from "node:test"

import { textoEspera } from "./espera"

test("con menos de un día escribe solo las horas", () => {
  assert.equal(textoEspera(0), "0 h")
  assert.equal(textoEspera(6), "6 h")
  assert.equal(textoEspera(23), "23 h")
})

test("con 24 horas exactas ya escribe un día, en singular", () => {
  assert.equal(textoEspera(24), "1 día · 24 h")
})

test("los días son días completos cumplidos: 47 horas siguen siendo un día", () => {
  assert.equal(textoEspera(47), "1 día · 47 h")
})

test("desde dos días escribe «días» y conserva las horas exactas", () => {
  assert.equal(textoEspera(52), "2 días · 52 h")
  assert.equal(textoEspera(72), "3 días · 72 h")
  assert.equal(textoEspera(80), "3 días · 80 h")
})
