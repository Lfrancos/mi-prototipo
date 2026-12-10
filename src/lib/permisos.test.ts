// Permisos por persona (docs/plans/permisos.md). Sin base y sin red.

import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { comoDecide, inicioDe, menuDe, tiene } from "./permisos"
import type { Permiso, TipoUsuario } from "./tablas"

const u = (tipo: TipoUsuario, permisos: Permiso[] = []) => ({ tipo, permisos })

describe("tiene", () => {
  it("el gerente tiene todo, aunque no tenga nada prendido", () => {
    assert.equal(tiene(u("gerente"), "ver_credito"), true)
    assert.equal(tiene(u("gerente"), "aprobar"), true)
  })

  it("los demás, solo lo prendido que aplica a su tipo", () => {
    assert.equal(tiene(u("credito", ["aprobar"]), "aprobar"), true)
    assert.equal(tiene(u("credito", ["ver_credito"]), "aprobar"), false)
    // Aunque alguien prendiera «ver crédito» a bodega en la base, no aplica a su tipo.
    assert.equal(tiene(u("bodega", ["ver_credito", "ver_bodega"]), "ver_credito"), false)
    assert.equal(tiene(u("bodega", ["ver_bodega"]), "ver_bodega"), true)
    assert.equal(tiene(null, "ver_bodega"), false)
  })
})

describe("inicio, menú y quién decide", () => {
  it("cada quien entra a lo suyo", () => {
    assert.equal(inicioDe(u("credito", ["ver_credito"])), "/")
    assert.equal(inicioDe(u("bodega", ["ver_bodega"])), "/bodega")
    assert.equal(inicioDe(u("cliente")), "/mis-pedidos")
    assert.equal(inicioDe(u("bodega")), null)
  })

  it("el menú muestra solo lo que puede ver; «Permisos» es del gerente", () => {
    assert.deepEqual(menuDe(u("bodega", ["ver_bodega"])).map((m) => m.texto), ["Bodega"])
    assert.ok(menuDe(u("gerente")).some((m) => m.texto === "Permisos"))
    assert.ok(!menuDe(u("credito", ["ver_credito", "whatsapp"])).some((m) => m.texto === "Permisos"))
  })

  it("Andrés decide como Andrés; Sandra como Sandra; sin «aprobar», nadie", () => {
    assert.equal(comoDecide(u("gerente")), "andres")
    assert.equal(comoDecide(u("credito", ["aprobar"])), "sandra-marcela")
    assert.equal(comoDecide(u("credito", ["ver_credito"])), null)
  })
})
