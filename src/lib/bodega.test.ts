// La cola de bodega (docs/plans/orden-bodega.md): vencidos primero, luego fecha comprometida, mismo día → mayor valor.

import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { colaDeBodega, textoVence } from "./bodega"
import type { Sede } from "./tablas"

const p = (id: string, horasEsperando: number, valor: number, sede: Sede = "Bogotá") => ({ pedido: { id, sede, valor, horasEsperando } })

describe("colaDeBodega", () => {
  it("pone primero los vencidos, después por fecha comprometida", () => {
    const cola = colaDeBodega([p("E-1", 10, 5), p("E-2", 80, 1), p("E-3", 60, 2)], "Bogotá")
    assert.deepEqual(cola.map((t) => t.tarjeta.pedido.id), ["E-2", "E-3", "E-1"])
    assert.deepEqual(cola.map((t) => t.turno), [1, 2, 3])
    assert.deepEqual(cola.map((t) => t.vencido), [true, false, false])
  })

  it("el mismo día gana el de mayor valor, aunque venza unas horas después", () => {
    // 50 h → faltan 22 h; 60 h → faltan 12 h: los dos vencen «hoy».
    const cola = colaDeBodega([p("E-1", 60, 3), p("E-2", 50, 30)], "Bogotá")
    assert.deepEqual(cola.map((t) => t.tarjeta.pedido.id), ["E-2", "E-1"])
  })

  it("entre vencidos, primero el que más lleva vencido", () => {
    const cola = colaDeBodega([p("E-1", 80, 50), p("E-2", 130, 1)], "Bogotá")
    assert.deepEqual(cola.map((t) => t.tarjeta.pedido.id), ["E-2", "E-1"])
  })

  it("cada sede tiene su cola y no se mezclan", () => {
    const cola = colaDeBodega([p("E-1", 10, 5, "Cali"), p("E-2", 10, 5)], "Cali")
    assert.deepEqual(cola.map((t) => t.tarjeta.pedido.id), ["E-1"])
  })
})

describe("textoVence", () => {
  it("dice cuánto falta o cuánto lleva vencido", () => {
    assert.equal(textoVence(52), "Vence en 20 h")
    assert.equal(textoVence(0), "Vence en 3 días · 72 h")
    assert.equal(textoVence(72), "Vence ahora")
    assert.equal(textoVence(80), "Vencido hace 8 h")
    assert.equal(textoVence(110), "Vencido hace 1 día · 38 h")
  })
})
