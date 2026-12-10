import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { registrosDelBrief } from "./registros-del-brief"
import { tarjetaDe } from "./tablero"
import type { Aviso } from "./tablas"
import { avisosDelPedido, interpretarRespuesta, lineaWhatsapp, normalizarCelular, sePuedePedirAAndres, textoAviso } from "./whatsapp"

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

describe("lineaWhatsapp", () => {
  const aviso = (cambios: Partial<Aviso>): Aviso => ({
    id: "W-001",
    pedidoId: "E-014",
    usuarioId: "U-03",
    texto: "…",
    estado: "pendiente",
    celular: null,
    waId: null,
    detalle: null,
    creado: "2026-12-10T21:50:00.000Z",
    enviado: null,
    respuesta: null,
    respondido: null,
    ...cambios,
  })

  it("dice si va en camino, si salió (con la hora de Colombia) o si falló", () => {
    assert.equal(lineaWhatsapp(null), null)
    assert.equal(lineaWhatsapp(aviso({}))?.texto, "WhatsApp a Andrés en camino")
    assert.match(lineaWhatsapp(aviso({ estado: "enviado", enviado: "2026-12-10T21:52:00.000Z" }))?.texto ?? "", /enviado a Andrés · 4:52/)
    assert.equal(lineaWhatsapp(aviso({ estado: "fallo" }))?.tono, "vencido")
  })

  it("avisosDelPedido toma solo los de ese pedido y el último", () => {
    const r = avisosDelPedido([aviso({ id: "W-2", creado: "2026-12-10T22:00:00Z" }), aviso({ id: "W-1" }), aviso({ id: "W-3", pedidoId: "E-001" })], "E-014")
    assert.deepEqual(r.todos.map((a) => a.id), ["W-1", "W-2"])
    assert.equal(r.ultimo?.id, "W-2")
  })
})
