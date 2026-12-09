-- 002_permisos_servidor.sql
-- Quién puede tocar las 4 tablas. Solo el servidor de la app (service_role) lee y escribe;
-- el navegador nunca habla con la base.

-- ─────────────────────────────────────────────────────────────
-- 1. El servidor de la app: leer, crear, cambiar y borrar filas.
-- ─────────────────────────────────────────────────────────────
-- La app entra con la clave secreta (rol service_role). Sin estos permisos,
-- la base responde «permission denied» y el tablero no puede leer nada.
-- Borrar (delete) lo usa «Agregar pedido» para no dejar un cliente suelto
-- si el pedido no se pudo guardar.
grant select, insert, update, delete
  on public.usuarios, public.clientes, public.pedidos, public.aprobaciones
  to service_role;

-- ─────────────────────────────────────────────────────────────
-- 2. El navegador (anon) y los usuarios con sesión (authenticated): nada.
-- ─────────────────────────────────────────────────────────────
-- Venían con TRUNCATE, que vacía una tabla entera de un golpe.
-- Como nadie entra desde el navegador, se les quita todo.
revoke all
  on public.usuarios, public.clientes, public.pedidos, public.aprobaciones
  from anon, authenticated;
