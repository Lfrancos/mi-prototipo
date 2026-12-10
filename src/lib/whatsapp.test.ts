import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { registrosDelBrief } from "./registros-del-brief"
import { tarjetaDe } from "./tablero"
import { interpretarRespuesta, normalizarCelular, sePuedePedirAAndres, textoAviso } from "./whatsapp"

const tarjeta = (id: string) => tarjetaDe(registrosDelBrief().find((p) => p.id === id)!)

describe("interpretarRespuesta", () => {
  it("1, «aprobado» y «Apruebo» aprueban", () => {
    for (const t of ["1", "Aprobado", "apruebo", " APROBADO. ", "aprobar"]) {
      assert.deepEqual(interpretarRespuesta(t), { decision: "aprobado", pedidoId: null }, t)
    }
  })

  it("2 y «rechazado» rechazan", () => {
    for (const t of ["2", "Rechazado", "rechazo"]) {
      assert.deepEqual(interpretarRespuesta(t), { decision: "rechazado", pedidoId: null }, t)
    }
  })

  it("toma el pedido que nombra, en cualquier orden", () => {
    assert.deepEqual(interpretarRespuesta("1 E-014"), { decision: "aprobado", pedidoId: "E-014" })
    assert.deepEqual(interpretarRespuesta("E-13 rechazado"), { decision: "rechazado", pedidoId: "E-013" })
    assert.deepEqual(interpretarRespuesta("aprobado e014"), { decision: "aprobado", pedidoId: "E-014" })
  })

  it("lo que no deja duda no se toma como decisión", () => {
    for (const t of ["no sé, déjame ver", "ok", "sí", "hola", "", "3"]) {
      assert.equal(interpretarRespuesta(t), null, t)
    }
  })
})

describe("normalizarCelular", () => {
  it("completa el 57 de un celular colombiano y quita lo que no es dígito", () => {
    assert.equal(normalizarCelular("300 123 4567"), "573001234567")
    assert.equal(normalizarCelular("+57 (300) 123-4567"), "573001234567")
    assert.equal(normalizarCelular("0057 3001234567"), "573001234567")
    assert.equal(normalizarCelular("14155550100"), "14155550100")
  })

  it("rechaza lo que no parece un celular", () => {
    assert.equal(normalizarCelular("123"), null)
    assert.equal(normalizarCelular("abc"), null)
  })
})

describe("sePuedePedirAAndres", () => {
  it("solo los que le tocan a Andrés y siguen sin decisión (BRIEF sección 6)", () => {
    assert.equal(sePuedePedirAAndres(tarjeta("E-013")).ok, true)
    assert.equal(sePuedePedirAAndres(tarjeta("E-005")).ok, true)
    assert.equal(sePuedePedirAAndres(tarjeta("E-011")).ok, false) // le toca a Sandra o Marcela
    assert.equal(sePuedePedirAAndres(tarjeta("E-008")).ok, false) // falta un dato
  })
})

describe("textoAviso", () => {
  it("lleva la ficha con el cupo y cómo responder", () => {
    const texto = textoAviso(tarjeta("E-005"))
    assert.match(texto, /E-005 · Industria Ejemplo E \(Medellín\)/)
    assert.match(texto, /Valor: COP 9,0 M/)
    assert.match(texto, /Cupo: COP 15,0 M · ya abiertos COP 8,0 M/)
    assert.match(texto, /Con este pedido se pasa del cupo por COP 2,0 M/)
    assert.match(texto, /se pasa del cupo/)
    assert.match(texto, /\*1\* para aprobar/)
  })
})
