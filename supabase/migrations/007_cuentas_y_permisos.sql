-- 007_cuentas_y_permisos.sql
-- Cuentas para entrar con correo y clave, y permisos por persona que maneja Andrés (pedido de Lorenzo,
-- 2026-12-10, docs/plans/permisos.md). Las cuentas (correo y clave) viven en Supabase Auth y las crea
-- Lorenzo en el panel de Supabase: la clave nunca pasa por el código ni por esta tabla. Aquí solo se dice
-- qué correo es de qué persona, qué tipo de usuario es y qué interruptores tiene prendidos.

-- Dos tipos nuevos de persona: bodega (Nelson) y cliente.
alter table public.usuarios drop constraint usuarios_rol_check;
alter table public.usuarios add constraint usuarios_rol_check
  check (rol in ('Administración y cartera', 'Jefa de operaciones', 'Gerente general', 'Jefe de bodega', 'Cliente'));

alter table public.usuarios
  -- El correo con el que entra (el mismo de su cuenta en Supabase Auth). null = todavía no tiene cuenta.
  add column correo     text unique check (correo = lower(correo)),
  -- gerente = Andrés, tiene todo y nadie se lo quita. credito = Sandra y Marcela. bodega = Nelson. cliente = un cliente.
  add column tipo       text not null default 'credito' check (tipo in ('gerente', 'credito', 'bodega', 'cliente')),
  -- Solo para tipo cliente: de qué cliente ve los pedidos.
  add column cliente_id text references public.clientes (id) on delete restrict,
  -- Los interruptores prendidos (src/lib/permisos.ts). Al gerente no se le miran: tiene todo.
  add column permisos   text[] not null default '{}',
  add constraint usuarios_cliente_check check ((tipo = 'cliente') = (cliente_id is not null));

update public.usuarios
   set tipo = 'credito',
       permisos = array['ver_credito', 'aprobar', 'crear_pedidos', 'ver_bodega', 'ver_valor', 'whatsapp']
 where id in ('U-01', 'U-02');

update public.usuarios set tipo = 'gerente' where id = 'U-03';

-- Nelson, de bodega: ve las colas de bodega y el valor. Nada de crédito.
insert into public.usuarios (nombre, iniciales, rol, aprueba, tipo, permisos)
values ('Nelson', 'NE', 'Jefe de bodega', 'No aprueba crédito: alista y despacha', 'bodega', array['ver_bodega', 'ver_valor']);

-- El cliente de ejemplo: Constructora Ejemplo D (C-004). Ve solo sus pedidos.
insert into public.usuarios (nombre, iniciales, rol, aprueba, tipo, cliente_id, permisos)
values ('Constructora Ejemplo D', 'CD', 'Cliente', 'No aprueba: ve sus pedidos', 'cliente', 'C-004', array['ver_valor']);
