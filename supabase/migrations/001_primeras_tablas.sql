-- 001_primeras_tablas.sql
-- Las 4 tablas del prototipo (usuarios, clientes, pedidos, aprobaciones),
-- con los candados de DATOS.md y los mismos datos de ejemplo de src/lib/tablas/.
--
-- Nombres de campo en snake_case (clienteId -> cliente_id): es la costumbre de
-- PostgreSQL y evita tener que poner comillas en cada consulta.

-- ─────────────────────────────────────────────────────────────
-- 1. Cómo se generan los ID nuevos (C-013, E-013, A-001, U-04)
-- ─────────────────────────────────────────────────────────────
-- Cada tabla tiene un contador (secuencia). La base entrega cada número una
-- sola vez, aunque dos personas creen al mismo tiempo, así que nunca se repite.
-- Viven en un esquema «privado» que la API de Supabase no expone.

create schema if not exists privado;

create sequence privado.usuarios_id_seq;
create sequence privado.clientes_id_seq;
create sequence privado.pedidos_id_seq;
create sequence privado.aprobaciones_id_seq;

-- Arma el ID: prefijo + guion + número con ceros a la izquierda.
-- Si el número pasa de los dígitos (C-1000), crece en vez de cortarse.
create function privado.nuevo_id(prefijo text, secuencia regclass, digitos int)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  n text := nextval(secuencia)::text;
begin
  return prefijo || '-' || lpad(n, greatest(digitos, length(n)), '0');
end;
$$;

revoke all on function privado.nuevo_id(text, regclass, int) from public;
grant usage on schema privado to service_role;
grant execute on function privado.nuevo_id(text, regclass, int) to service_role;

-- ─────────────────────────────────────────────────────────────
-- 2. Las tablas
-- ─────────────────────────────────────────────────────────────

-- usuarios: una fila es una persona que aprueba crédito.
create table public.usuarios (
  id        text primary key
            default privado.nuevo_id('U', 'privado.usuarios_id_seq', 2)
            check (id ~ '^U-[0-9]{2,}$'),
  nombre    text not null,
  iniciales text,   -- DATOS.md, «Lo que falta»: debería calcularse del nombre
  rol       text not null
            check (rol in ('Administración y cartera', 'Jefa de operaciones', 'Gerente general')),
  aprueba   text    -- DATOS.md, «Lo que falta»: repite una regla de reglas.ts
);

-- clientes: el maestro de clientes. Valores en millones de COP.
create table public.clientes (
  id              text primary key
                  default privado.nuevo_id('C', 'privado.clientes_id_seq', 3)
                  check (id ~ '^C-[0-9]{3,}$'),
  nombre          text not null,
  cupo            numeric(12,2) check (cupo >= 0),       -- vacío = falta el cupo
  plazo_dias      integer       check (plazo_dias > 0),  -- vacío = sin plazo
  tiene_nit       boolean not null,
  cartera_vencida boolean not null default false,
  abiertos_fuera  numeric(12,2)  -- DATOS.md, «Lo que falta»: debería calcularse
);

-- pedidos: cada pedido a crédito que espera aprobación. Valores en millones de COP.
create table public.pedidos (
  id              text primary key
                  default privado.nuevo_id('E', 'privado.pedidos_id_seq', 3)
                  check (id ~ '^E-[0-9]{3,}$'),
  cliente_id      text not null references public.clientes (id) on delete restrict,
  sede            text not null check (sede in ('Bogotá', 'Medellín', 'Cali')),
  valor           numeric(12,2) not null check (valor > 0),
  horas_esperando integer,  -- DATOS.md, «Lo que falta»: debería ser una fecha
  mensaje_enviado boolean not null default false,
  origen          text check (origen in ('prototipo'))  -- vacío = dato de ejemplo
);

-- aprobaciones: una fila es una decisión sobre un pedido.
create table public.aprobaciones (
  id         text primary key
             default privado.nuevo_id('A', 'privado.aprobaciones_id_seq', 3)
             check (id ~ '^A-[0-9]{3,}$'),
  -- unique: un pedido se decide una sola vez. Un doble clic o un «aprobar y
  -- luego rechazar» lo rechaza la base.
  pedido_id  text not null unique references public.pedidos (id) on delete restrict,
  usuario_id text not null references public.usuarios (id) on delete restrict,
  decision   text not null check (decision in ('aprobado', 'rechazado')),
  fecha      timestamptz not null default now()
);

-- Índice para buscar rápido los pedidos de un cliente (lo usa completar()).
create index pedidos_cliente_id_idx on public.pedidos (cliente_id);
create index aprobaciones_usuario_id_idx on public.aprobaciones (usuario_id);

-- La fecha de la decisión la pone el sistema, no la persona:
-- se ignora lo que venga y se usa la hora del servidor.
create function privado.poner_fecha_decision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.fecha := now();
  else
    new.fecha := old.fecha;
  end if;
  return new;
end;
$$;

create trigger aprobaciones_fecha
before insert or update on public.aprobaciones
for each row execute function privado.poner_fecha_decision();

-- ─────────────────────────────────────────────────────────────
-- 3. Row Level Security: activado y sin políticas.
--    Nadie entra desde el navegador; solo el servidor (service_role).
-- ─────────────────────────────────────────────────────────────
alter table public.usuarios     enable row level security;
alter table public.clientes     enable row level security;
alter table public.pedidos      enable row level security;
alter table public.aprobaciones enable row level security;

-- ─────────────────────────────────────────────────────────────
-- 4. Datos de ejemplo (los mismos de src/lib/tablas/)
-- ─────────────────────────────────────────────────────────────

insert into public.usuarios (id, nombre, iniciales, rol, aprueba) values
  ('U-01', 'Sandra Beltrán', 'SB', 'Administración y cartera', 'Hasta COP 20 millones'),
  ('U-02', 'Marcela Ríos',   'MR', 'Jefa de operaciones',      'Hasta COP 20 millones'),
  ('U-03', 'Andrés Molina',  'AM', 'Gerente general',          'Más de COP 20 millones y excepciones');

insert into public.clientes (id, nombre, cupo, plazo_dias, tiene_nit, cartera_vencida, abiertos_fuera) values
  ('C-001', 'Constructora Ejemplo A',  30,   30,   true,  false,  5),
  ('C-002', 'Eléctricos Ejemplo B',    40,   30,   true,  false, 10),
  ('C-003', 'Minera Ejemplo C',       120,   45,   true,  false, 20),
  ('C-004', 'Constructora Ejemplo D', 200,   45,   true,  false, 30),
  ('C-005', 'Industria Ejemplo E',     15,   30,   true,  false,  8),
  ('C-006', 'Contratista Ejemplo F',   25,   30,   true,  true,   0),
  ('C-007', 'Industria Ejemplo G',     20,   null, true,  false,  0),
  ('C-008', 'Contratista Ejemplo H',   null, 30,   true,  false,  0),
  ('C-009', 'Constructora Ejemplo I',  10,   30,   false, false,  0),
  ('C-010', 'Minera Ejemplo J',        60,   45,   true,  false,  0),
  ('C-011', 'Eléctricos Ejemplo K',    10,   30,   true,  false,  2),
  ('C-012', 'Industria Ejemplo L',     50,   30,   true,  false, 30);

insert into public.pedidos (id, cliente_id, sede, valor, horas_esperando, mensaje_enviado) values
  ('E-001', 'C-001', 'Bogotá',    4.2,  6, false),
  ('E-002', 'C-002', 'Medellín', 12.5, 30, false),
  ('E-003', 'C-003', 'Cali',     48.0, 20, false),
  ('E-004', 'C-004', 'Bogotá',   85.0, 52, false),
  ('E-005', 'C-005', 'Medellín',  9.0, 10, false),
  ('E-006', 'C-006', 'Cali',      3.1, 26, false),
  ('E-007', 'C-007', 'Bogotá',    6.8,  3, false),
  ('E-008', 'C-008', 'Medellín',  7.5, 15, false),
  ('E-009', 'C-009', 'Cali',      2.2, 40, false),
  ('E-010', 'C-010', 'Bogotá',   20.0, 12, false),
  ('E-011', 'C-011', 'Medellín',  1.6, 47, false),
  ('E-012', 'C-012', 'Cali',     18.0,  2, false);

-- aprobaciones empieza vacía: nadie ha decidido nada todavía.

-- Los contadores siguen después del último ID cargado (U-04, C-013, E-013, A-001).
select setval('privado.usuarios_id_seq', 3);
select setval('privado.clientes_id_seq', 12);
select setval('privado.pedidos_id_seq', 12);
