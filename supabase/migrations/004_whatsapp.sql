-- 004_whatsapp.sql
-- Avisos reales por WhatsApp a quien aprueba (hoy: Andrés Molina), y su respuesta.
-- Lo decidió Lorenzo Franco Serna el 2026-12-10 (plan docs/plans/whatsapp-andres.md).
--
-- 1. usuarios.celular: a qué número se le escribe a cada persona. Se cambia en /whatsapp,
--    para que en clase llegue al celular de quien hace de Andrés.
-- 2. avisos: cada mensaje que la app pide mandar. La app lo deja «pendiente»; el programa
--    de WhatsApp (whatsapp/programa.ts) lo manda y lo marca.
-- 3. aprobaciones.via: por dónde llegó la decisión (la app o WhatsApp).
-- 4. whatsapp_estado: una sola fila con el último latido del programa (¿está prendido?).

-- ─────────────────────────────────────────────────────────────
-- 1. El celular de cada persona (solo dígitos, con indicativo: 573001234567)
-- ─────────────────────────────────────────────────────────────
alter table public.usuarios
  add column celular text check (celular ~ '^[0-9]{8,15}$');

-- ─────────────────────────────────────────────────────────────
-- 2. avisos
-- ─────────────────────────────────────────────────────────────
create sequence privado.avisos_id_seq;
grant usage, select on sequence privado.avisos_id_seq to service_role;

create table public.avisos (
  id         text primary key
             default privado.nuevo_id('W', 'privado.avisos_id_seq', 3)
             check (id ~ '^W-[0-9]{3,}$'),
  pedido_id  text not null references public.pedidos (id) on delete restrict,
  usuario_id text not null references public.usuarios (id) on delete restrict,  -- a quién va
  texto      text not null,
  estado     text not null default 'pendiente' check (estado in ('pendiente', 'enviado', 'fallo')),
  celular    text,         -- a qué número salió (se copia al mandarlo)
  wa_id      text,         -- el id del mensaje en WhatsApp, para saber a qué responden
  detalle    text,         -- por qué falló, en palabras
  creado     timestamptz not null default now(),
  enviado    timestamptz
);

create index avisos_estado_idx on public.avisos (estado);
create index avisos_pedido_id_idx on public.avisos (pedido_id);

-- ─────────────────────────────────────────────────────────────
-- 3. Por dónde llegó cada decisión. Las que ya existen vinieron de la app.
-- ─────────────────────────────────────────────────────────────
alter table public.aprobaciones
  add column via text not null default 'app' check (via in ('app', 'whatsapp'));

-- ─────────────────────────────────────────────────────────────
-- 4. El latido del programa de WhatsApp (una sola fila, id = 1)
-- ─────────────────────────────────────────────────────────────
create table public.whatsapp_estado (
  id        integer primary key default 1 check (id = 1),
  conectado boolean not null default false,
  numero    text,         -- el número desde el que salen los mensajes
  latido    timestamptz
);
insert into public.whatsapp_estado (id) values (1);

-- ─────────────────────────────────────────────────────────────
-- 5. Permisos: igual que las otras tablas. Solo el servidor; el navegador nada.
-- ─────────────────────────────────────────────────────────────
alter table public.avisos          enable row level security;
alter table public.whatsapp_estado enable row level security;

grant select, insert, update on public.avisos, public.whatsapp_estado to service_role;
revoke all on public.avisos, public.whatsapp_estado from anon, authenticated;
