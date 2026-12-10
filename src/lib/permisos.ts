// Quién puede ver y hacer qué. Lógica pura, sin React ni base.
// Decisión del dueño, 2026-12-10 (docs/plans/permisos.md): Andrés es el dueño y tiene todo; a los demás él les
// prende o apaga interruptores en la pantalla «Permisos», persona por persona. El servidor los revisa siempre:
// lo que un permiso no deja ver no se manda al navegador.

import type { Permiso, TipoUsuario, Usuario } from "./tablas"

export type { Permiso }

export const PERMISOS: Record<Permiso, { texto: string; detalle: string; para: TipoUsuario[] }> = {
  ver_credito: {
    texto: "Ve el tablero de crédito",
    detalle: "Clientes, cupo, cartera y por qué le toca a cada quien. También «Datos» y «Reglas».",
    para: ["credito"],
  },
  aprobar: {
    texto: "Puede aprobar o rechazar pedidos",
    detalle: "Solo los que le tocan según las reglas (hasta COP 20 millones).",
    para: ["credito"],
  },
  crear_pedidos: { texto: "Puede crear pedidos", detalle: "«Agregar pedido» y «Pedido rápido».", para: ["credito"] },
  whatsapp: {
    texto: "Maneja el WhatsApp",
    detalle: "Conectar el celular y pedirle a Andrés la decisión por WhatsApp.",
    para: ["credito"],
  },
  ver_bodega: { texto: "Ve las colas de bodega", detalle: "En qué orden se alista cada pedido aprobado.", para: ["credito", "bodega"] },
  ver_valor: { texto: "Ve el valor de los pedidos", detalle: "Cuánto vale cada pedido, en millones.", para: ["bodega", "cliente"] },
}

/** Los interruptores que tienen sentido para ese tipo de persona, en el orden del panel. */
export function permisosPara(tipo: TipoUsuario): Permiso[] {
  return (Object.keys(PERMISOS) as Permiso[]).filter((p) => PERMISOS[p].para.includes(tipo))
}

/** Si la persona tiene ese permiso. El gerente tiene todo; los demás, solo lo prendido que aplica a su tipo. */
export function tiene(u: Pick<Usuario, "tipo" | "permisos"> | null, p: Permiso): boolean {
  if (!u) return false
  if (u.tipo === "gerente") return true
  return PERMISOS[p].para.includes(u.tipo) && u.permisos.includes(p)
}

/** La página de inicio de cada quien: la primera que puede ver. null = no puede ver nada. */
export function inicioDe(u: Pick<Usuario, "tipo" | "permisos">): string | null {
  if (u.tipo === "cliente") return "/mis-pedidos"
  if (tiene(u, "ver_credito")) return "/"
  if (tiene(u, "ver_bodega")) return "/bodega"
  return null
}

/** El menú de arriba, según lo que puede ver. */
export function menuDe(u: Pick<Usuario, "tipo" | "permisos">): { href: string; texto: string }[] {
  if (u.tipo === "cliente") return [{ href: "/mis-pedidos", texto: "Mis pedidos" }]
  const menu: { href: string; texto: string }[] = []
  if (tiene(u, "ver_credito")) menu.push({ href: "/", texto: "Tablero" })
  if (tiene(u, "ver_bodega")) menu.push({ href: "/bodega", texto: "Bodega" })
  if (tiene(u, "ver_credito")) menu.push({ href: "/datos", texto: "Datos" }, { href: "/reglas", texto: "Reglas" })
  if (tiene(u, "whatsapp")) menu.push({ href: "/whatsapp", texto: "WhatsApp" })
  if (u.tipo === "gerente") menu.push({ href: "/permisos", texto: "Permisos" })
  return menu
}

/** Quién decide en el tablero de crédito: Andrés puede todo; los de crédito, lo de Sandra o Marcela. */
export function comoDecide(u: Pick<Usuario, "tipo" | "permisos"> | null): "andres" | "sandra-marcela" | null {
  if (!u || !tiene(u, "aprobar")) return null
  return u.tipo === "gerente" ? "andres" : "sandra-marcela"
}
