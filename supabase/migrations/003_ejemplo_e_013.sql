-- 003_ejemplo_e_013.sql
-- Agrega UN cliente de ejemplo (C-013, «Minera Ejemplo M») y UN pedido de ejemplo
-- (E-013: Cali, COP 32 millones, 80 horas esperando) para que la marca de 3 días
-- del tablero tenga siempre un ejemplo. Son los mismos valores de BRIEF.md sección 6.
--
-- Qué hace: agrega esas dos filas y avanza los dos contadores de id.
-- Qué NO hace: no cambia ni borra ninguna fila, no toca las tablas, los candados,
-- los permisos ni Row Level Security. No edita la 001 ni la 002.
-- Correrlo dos veces deja lo mismo que correrlo una: la segunda vez no agrega nada.
--
-- Lo aplica Lorenzo a mano, con la guía supabase/guia-aplicar-003.md.
-- Aprobado en docs/plans/dias-esperando.md, Decisiones 7, 8 y 9 (2026-12-09).

-- ─────────────────────────────────────────────────────────────
-- 1. Las dos filas juntas (o quedan las dos, o ninguna) y, de últimos, los contadores
-- ─────────────────────────────────────────────────────────────
-- Va todo en un solo bloque para que, si algo falla, no quede ninguna fila a medias
-- (las filas de un bloque «do» se guardan todas o no se guarda ninguna). Los
-- contadores son lo único que no se devuelve: uno que avanzó se queda avanzado.
-- Por eso van dentro del mismo bloque y de últimos: solo se mueven cuando las dos
-- filas ya quedaron bien y ya nada puede detener el bloque, aunque alguien corra
-- el archivo por pedazos y no de una vez.

do $$
begin
  -- 1a. Revisión antes de escribir (solo lee). Si C-013 o E-013 ya están ocupados
  --     por OTRO dato (alguien creó un pedido desde el sitio y la base le dio ese
  --     código), se detiene aquí con un aviso y no cambia nada: qué código usa el
  --     ejemplo lo decide Lorenzo. Si ya están ocupados por ESTE mismo ejemplo
  --     (el archivo ya se había aplicado), sigue de largo sin problema.
  --     «Este ejemplo» se reconoce por lo que nadie cambia desde el sitio: el nombre
  --     del cliente, y que el pedido sea de C-013 y no diga «prototipo» en «origen».
  --     No se comparan la cartera vencida ni «mensaje enviado»: esos dos sí se pueden
  --     cambiar desde el sitio, y el ejemplo seguiría siendo el ejemplo.
  if exists (
       select 1 from public.clientes
       where id = 'C-013' and nombre is distinct from 'Minera Ejemplo M'
     )
     or exists (
       select 1 from public.pedidos
       where id = 'E-013' and (cliente_id is distinct from 'C-013' or origen is not null)
     )
  then
    raise exception 'ALTO: el código C-013 o E-013 ya lo usa otro dato. No se cambió nada. Avísale a Claude.';
  end if;

  -- 1b. El cliente C-013. Columnas y tipos como en la 001: cupo y abiertos_fuera en
  --     millones de COP, plazo en días. Con cupo, plazo y NIT, y sin cartera vencida.
  --     El id va escrito a mano, igual que los 12 clientes de ejemplo de la 001.
  --     «on conflict do nothing»: si C-013 ya existe, no agrega ni cambia nada.
  insert into public.clientes (id, nombre, cupo, plazo_dias, tiene_nit, cartera_vencida, abiertos_fuera)
  values ('C-013', 'Minera Ejemplo M', 100, 45, true, false, 0)
  on conflict (id) do nothing;

  -- 1c. El pedido E-013, de ese cliente. «origen» no se escribe y queda vacío:
  --     vacío quiere decir «dato de ejemplo» (los que crea el sitio dicen «prototipo»).
  --     «on conflict do nothing»: si E-013 ya existe, no agrega ni cambia nada.
  insert into public.pedidos (id, cliente_id, sede, valor, horas_esperando, mensaje_enviado)
  values ('E-013', 'C-013', 'Cali', 32.0, 80, false)
  on conflict (id) do nothing;

  -- 1d. Revisión después de escribir (solo lee). «on conflict do nothing» se salta
  --     una fila en silencio si el código ya estaba ocupado. Si justo entre la
  --     revisión 1a y las dos líneas de arriba alguien creó un pedido desde el sitio
  --     y la base le dio C-013 o E-013, aquí se nota: las dos filas del ejemplo no
  --     están las dos. Se detiene con el mismo aviso y el bloque entero se deshace
  --     (tampoco queda la fila que sí alcanzó a entrar). Los contadores todavía no
  --     se han tocado.
  if not exists (
       select 1 from public.clientes
       where id = 'C-013' and nombre = 'Minera Ejemplo M'
     )
     or not exists (
       select 1 from public.pedidos
       where id = 'E-013' and cliente_id = 'C-013' and origen is null
     )
  then
    raise exception 'ALTO: el código C-013 o E-013 ya lo usa otro dato. No se cambió nada. Avísale a Claude.';
  end if;

  -- 1e. Los contadores de id: avanzan a 13 y nunca retroceden.
  --     La 001 los dejó en 12, así que el siguiente id que daría la base sería C-013
  --     y E-013: justo los que acaba de usar el ejemplo. Se suben a 13 para que el
  --     próximo cliente o pedido creado desde el sitio sea C-014 o E-014.
  --     «greatest» toma el mayor de los dos: si un contador ya va más adelante (por
  --     ejemplo en 15), se queda donde está. Por eso correrlo dos veces no lo mueve.
  --     Van de últimos a propósito: un contador que avanzó no se devuelve aunque el
  --     bloque falle, así que solo se tocan cuando ya no queda nada que pueda detenerlo.
  --     («perform» es llamar una función sin usar lo que responde.)
  --     (El contador de aprobaciones y el de usuarios no se tocan.)
  perform setval(
    'privado.clientes_id_seq',
    greatest((select last_value from privado.clientes_id_seq), 13)
  );

  perform setval(
    'privado.pedidos_id_seq',
    greatest((select last_value from privado.pedidos_id_seq), 13)
  );
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- 2. Para ver que quedó bien (solo lee)
-- ─────────────────────────────────────────────────────────────
-- Debe salir UNA fila: E-013, C-013, Minera Ejemplo M, Cali, 32.00, 80.
-- La primera vez y todas las siguientes sale la misma fila, una sola.

select
  p.id              as pedido,
  c.id              as cliente,
  c.nombre          as nombre_cliente,
  p.sede,
  p.valor,
  p.horas_esperando
from public.pedidos p
join public.clientes c on c.id = p.cliente_id
where p.id = 'E-013';
