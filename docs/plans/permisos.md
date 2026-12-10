# Cuentas y permisos por persona

> **Plan status:** 🚧 construido en `feat/permisos` (sale de `feat/whatsapp-andres`), 2026-12-10. Sin merge a `main` por decisión de Lorenzo. Las 4 cuentas creadas y confirmadas en Supabase Auth; falta que Lorenzo entre con cada una.

## Qué y por qué

Para la clase: mostrar que cada persona ve solo lo que le corresponde. Sandra (crédito), Andrés (dueño), Nelson
(bodega) y un cliente entran con correo y clave, y cada uno ve otra cosa. Andrés maneja los permisos de los demás
desde un panel con interruptores.

## Decisiones del dueño (Lorenzo, 2026-12-10)

1. Cuatro cuentas: Sandra, Andrés, Nelson (bodega) y un cliente. Lorenzo tiene los correos y claves de las tres primeras; la de cliente se crea (sugerencia: su correo con `+cliente`).
2. Lo que ve cada uno: Sandra, el tablero de crédito; Andrés, todo; Nelson, solo las colas de bodega (sin cupo, cartera ni motivos de crédito); el cliente, solo sus pedidos y en qué paso van.
3. Andrés es el CEO y dueño: tiene todo y nadie se lo quita. Puede aprobar o rechazar cualquier pedido que esté por aprobar, también desde la app.
4. Panel «Permisos», solo para Andrés, «súper fácil»: una tarjeta por persona con interruptores en palabras simples. Por persona, no por rol.
5. Prototipo: Claude toma las decisiones técnicas y va rápido.

## Lo que Claude decidió

- Las cuentas (correo y clave) viven en Supabase Auth; las crea Lorenzo en el panel de Supabase. La clave nunca pasa por el código, la base del prototipo ni el chat.
- Sesión: al entrar, Supabase Auth revisa la clave; el correo se busca en `usuarios.correo` y se guarda una cookie propia, firmada con la clave secreta del servidor (`src/lib/sesion.ts`). Sin `@supabase/ssr`: no suma dependencia ni manejo de tokens.
- Permisos en `usuarios.permisos` (lista de interruptores) y `usuarios.tipo` (gerente, credito, bodega, cliente). Migración 007. Interruptores y a quién aplican: `src/lib/permisos.ts`.
- El servidor hace cumplir todo: quien no tiene «Ve el tablero de crédito» recibe las tablas vacías; bodega y cliente tienen páginas propias armadas en el servidor que solo mandan lo suyo. Cada acción revisa el permiso.
- «Ve el valor de los pedidos» aplica a bodega y cliente; a crédito no (las reglas de aprobación dependen del valor).
- Cliente de ejemplo: Constructora Ejemplo D (C-004), que tiene un pedido esperando a Andrés (E-004) y uno aprobado (E-015).
- Bodega ve las tres sedes lado a lado, no en pestañas.
- El correo de cada persona lo asigna Andrés en «Permisos». El de Andrés lo pone Claude en la base cuando Lorenzo lo diga (si no, nadie podría entrar primero).

## Fases

1. ✅ Entrar, vistas por persona, panel de permisos, portal del cliente.

## Registro

- 2026-12-10 · Correos asignados por Lorenzo: andres@, sandra@ y nelson@ferremax.test, y cliente@ferremax.test (cliente C-004; antes prueba@cliente.test). Permisos de cada uno, los de su tipo. Las claves las pone Lorenzo en Supabase.
- 2026-12-10 · Construido. Revisado en local con sesiones de prueba armadas en el servidor: Nelson y el cliente no reciben datos de crédito, se les redirige a su página, y «Permisos» solo abre para Andrés. `npm test` (47), lint y tipos pasan. Falta la prueba con cuentas reales.
