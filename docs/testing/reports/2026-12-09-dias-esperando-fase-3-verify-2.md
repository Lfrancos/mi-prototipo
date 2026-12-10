# Verify — Días esperando, Fase 3, segunda corrida — 2026-12-09

Rama `feat/dias-esperando` en `4ea25e9`. App: no se abrió (esta fase no cambia nada de lo que se ve y no hay lugar seguro donde abrirla). Base de datos: ninguna; no se corrió nada contra ninguna base.

**Por qué hay una segunda corrida.** La primera ([2026-12-09-dias-esperando-fase-3-verify.md](2026-12-09-dias-esperando-fase-3-verify.md), sobre `4858de3`, PASS) describe un archivo que ya no existe así: la revisión cambió el SQL de la migración 003 (`22fffec`: los dos `setval` pasaron adentro del bloque `do` como `perform setval(…)` y se agregó una segunda revisión después de las inserciones; `4ea25e9`: solo comentarios), la guía y cuatro documentos. Ese informe queda como historia y no se tocó su contenido. Este revisa los archivos tal como están en `4ea25e9`, con evidencia nueva para cada PASS.

## Cómo se revisó y por qué cuenta

Los dos criterios son sobre archivos. El plan dice cómo se revisa el SQL: «No hay prueba automática posible sin base: se revisa leyéndolo contra la 001» (fase 3), y la Decisión 8 dice que Claude lo escribe y nunca lo corre.

- Se leyó `supabase/migrations/003_ejemplo_e_013.sql` (118 líneas) instrucción por instrucción contra `001_primeras_tablas.sql` y `002_permisos_servidor.sql`, y contra lo que el sitio puede escribir (`src/lib/acciones.ts`, `haciaBase` en `src/lib/base/traducir.ts`).
- Se leyó la guía `supabase/guia-aplicar-003.md` (74 líneas) completa contra el archivo.
- Se comparó cada línea de documento cambiada desde la primera corrida (`git diff 4858de3 4ea25e9 -- DATOS.md README.md context/`) contra el código y la 001.
- Se leyó el sitio público, solo `GET` (`curl`): `https://mi-prototipo.vercel.app/datos` y `/` responden 200.
- No se corrió la migración ni ningún SQL, no se usó ninguna herramienta de Supabase, no se leyó `.env.local`, no se corrió `npm run build` ni `npm run dev`.

## Criterios

| Criterio | Resultado | Evidencia |
|---|---|---|
| **AC-9.** Existe `supabase/migrations/003_…sql`, que solo agrega el cliente C-013 y el pedido E-013 y avanza los contadores; no cambia ni borra filas, y correrla dos veces deja lo mismo. Con ella hay una guía paso a paso, en palabras simples, para que Lorenzo la aplique en Supabase. | **PASS** (por lectura, el método que nombra el plan) | «AC-9, propiedad por propiedad», abajo. |
| **AC-10.** `DATOS.md` y los documentos de `context/` dicen lo mismo que el código después del cambio (13 registros de ejemplo, la marca de 3 días). | **PASS** | «AC-10, líneas cambiadas desde la primera corrida», abajo. |

### El archivo, instrucción por instrucción

Tiene **2 instrucciones**: un bloque `do $$ begin … end; $$;` (líneas 24 a 101) y un `select` de lectura (líneas 109 a 118). Dentro del bloque, en orden:

| Paso | Líneas | Qué hace | Escribe |
|---|---|---|---|
| 1a | 35–45 | `if exists (…) or exists (…) then raise exception 'ALTO: …'; end if;`: se detiene si C-013 existe con otro nombre, o si E-013 existe y no es de C-013 o trae `origen` | No (dos `select`) |
| 1b | 51–53 | `insert into public.clientes … values ('C-013', 'Minera Ejemplo M', 100, 45, true, false, 0) on conflict (id) do nothing` | Una fila, o nada |
| 1c | 58–60 | `insert into public.pedidos … values ('E-013', 'C-013', 'Cali', 32.0, 80, false) on conflict (id) do nothing` | Una fila, o nada |
| 1d | 69–79 | `if not exists (…) or not exists (…) then raise exception 'ALTO: …'; end if;`: se detiene si no están las dos filas del ejemplo | No (dos `select`) |
| 1e | 91–99 | `perform setval('privado.clientes_id_seq', greatest((select last_value from privado.clientes_id_seq), 13));` y lo mismo para `privado.pedidos_id_seq` | Los dos contadores |

### AC-9, propiedad por propiedad

| Propiedad | Resultado | Evidencia |
|---|---|---|
| El archivo existe con el nombre `003_…sql`; la 001 y la 002 no cambiaron | PASS | `git diff --stat bccc678 4ea25e9 -- supabase/migrations/`: un solo archivo, `003_ejemplo_e_013.sql`, 118 líneas nuevas. |
| La escritura del bloque es válida | PASS (por lectura) | `do $$ … $$;` con `begin` / `end;`; los dos `if … then … end if;` cerrados; cada instrucción termina en `;`. El texto de `raise exception` no trae `%` (`grep -v "^\s*--" … \| grep -c "%"`: 0), así que no espera parámetros. `perform` es la forma de PL/pgSQL de correr un `select` sin usar lo que responde; admite una subconsulta entre paréntesis como argumento. `last_value` es `bigint` y `greatest(bigint, 13)` da `bigint`, que es lo que recibe `setval(regclass, bigint)`; el nombre entre comillas se convierte solo a `regclass`, igual que en los `setval` de la 001 (líneas 171 a 173). Que PostgreSQL lo acepte de verdad solo se ve al correrlo (punto 1 de «Lo que solo se prueba al aplicarlo»). |
| Solo agrega y avanza contadores; no cambia ni borra filas ni toca esquema o permisos | PASS | `grep -n -i -E "^\s*(update\|delete\|alter\|drop\|truncate\|grant\|revoke\|create)\b"` sobre el archivo: cero resultados. La misma lista de palabras, más `nextval`, en cualquier parte de las líneas que no son comentario: cero resultados. Las únicas instrucciones que escriben son los dos `insert … on conflict (id) do nothing` (que no es `do update`: una fila que ya existe queda como está) y los dos `setval`. |
| La fila de C-013 entra en `public.clientes` como la 001 la define | PASS | Las 7 columnas, con los mismos nombres y orden que el `insert` de la 001 (línea 140). `'C-013'` cumple `^C-[0-9]{3,}$`; cupo 100 cumple `>= 0`; plazo 45 cumple `> 0`; `nombre` y `tiene_nit` (obligatorios) llevan valor. Ningún disparador aplica a `clientes`. |
| La fila de E-013 entra en `public.pedidos` como la 001 la define | PASS | Las mismas 6 columnas del `insert` de la 001 (línea 154). `'E-013'` cumple `^E-[0-9]{3,}$`; `cliente_id` apunta a C-013, insertado una línea antes en el mismo bloque; `'Cali'` está en la lista de sedes; 32.0 cumple `> 0`; 80 es entero. `origen` se omite y queda vacío: el candado `check (origen in ('prototipo'))` deja pasar el vacío, y vacío es «dato de ejemplo» (comentario de la 001, línea 81). El único disparador de la 001 es de `aprobaciones`. |
| Los valores son los del brief y de las Decisiones 7 y 9 | PASS | `BRIEF.md` línea 159: `E-013  Minera Ejemplo M  Cali  32,0  100  0  45 d  sí  no  80`. Decisión 9: Minera Ejemplo M, Cali, COP 32 millones, 80 horas, con cupo, plazo y NIT, sin cartera vencida. Archivo: cupo 100, otros abiertos 0, plazo 45, NIT `true`, cartera `false`, Cali, 32.0, 80. `src/lib/registros-del-brief.ts` línea 38 trae la misma fila. |
| Ninguna de las dos revisiones se detiene en falso la **primera vez** | PASS | Base como hoy (sin C-013 ni E-013): en 1a los dos `exists` no encuentran fila, no se detiene. Después de 1b y 1c las dos filas están, con ese nombre, ese cliente y `origen` vacío: en 1d los dos `not exists` son falsos, no se detiene. Dentro de un bloque, cada instrucción ve lo que escribieron las anteriores. |
| Ninguna se detiene en falso la **segunda vez** | PASS | C-013 se llama «Minera Ejemplo M» (`is distinct from` es falso) y E-013 es de C-013 con `origen` vacío: 1a pasa. 1b y 1c chocan con la llave primaria y no hacen nada. 1d encuentra las dos filas: pasa. `greatest(13, 13)` deja 13. |
| Ninguna se detiene en falso **después de usar el sitio** sobre el ejemplo | PASS | Las revisiones miran solo `clientes.nombre`, `pedidos.cliente_id` y `pedidos.origen`. Todo lo que el sitio escribe está en `src/lib/acciones.ts` (`grep -rn "\.(update\|delete\|insert\|upsert\|rpc)(" src`: 6 líneas, todas ahí): agrega una fila a `aprobaciones` (línea 65), cambia solo `cartera_vencida` (línea 81; `haciaBase.carteraVencida` da `{ cartera_vencida }`), cambia solo `mensaje_enviado` (línea 96), agrega clientes y pedidos nuevos con id que pone la base (líneas 114 y 121) y borra solo el cliente que acaba de crear (línea 127). Ninguna cambia el nombre de un cliente, ni el cliente o el `origen` de un pedido que ya existe. Aprobar o rechazar E-013, marcar su mensaje como enviado o cambiar la cartera de C-013 no detiene una segunda corrida, y la segunda corrida tampoco devuelve esos cambios. |
| Sí se detiene cuando el código lo usa otro dato | PASS | Un pedido creado desde el sitio siempre lleva `origen: "prototipo"` (`src/lib/acciones.ts` línea 121): si le tocó E-013, 1a lo ve (`origen is not null`). Un cliente C-013 creado desde el sitio con otro nombre: 1a lo ve. Si aparece justo entre 1a y las inserciones, `do nothing` se salta la fila y 1d lo ve. Único caso que pasa: un cliente creado desde el sitio que se llame exactamente «Minera Ejemplo M» y haya recibido C-013; conservaría los datos que le pusieron. Rebuscado, y hoy no aplica (los códigos están libres, ver abajo). |
| Si se detiene, no queda nada escrito | PASS | En PostgreSQL un bloque `do` que termina con error deshace todo lo que hizo: las filas de 1b y 1c no quedan. Los dos `raise` están antes de 1e, así que los contadores no se tocaron; y el archivo no llama a `nextval` en ninguna parte (los id van escritos a mano), así que tampoco gasta un número. El aviso «No se cambió nada» es cierto en las dos revisiones. Ya no hay ningún `setval` fuera del bloque: el punto 3 del primer informe (un «ALTO» seguido de contadores avanzados) ya no puede pasar. |
| Los contadores son los reales, avanzan a 13 y nunca retroceden | PASS | La 001 crea `privado.clientes_id_seq` y `privado.pedidos_id_seq` (líneas 18 y 19) y los deja en 12 (líneas 172 y 173). `greatest(last_value, 13)`: con 12 da 13; con 13 da 13; con 15 da 15. Los contadores de usuarios y aprobaciones no se nombran. |
| El siguiente id después de aplicarla es 014 | PASS | `setval(seq, n)` con dos argumentos marca n como ya entregado; es la misma forma de la 001, donde `setval(…, 12)` hace que el siguiente sea 013. `privado.nuevo_id` (001, líneas 24 a 36) toma `nextval` y arma prefijo, guion y 3 dígitos: con el contador en 13 da `C-014` y `E-014`, que no chocan con el ejemplo. Caso revisado: un intento fallido de «Agregar pedido» antes de aplicar la 003 pudo dejar un contador en 13 con el código libre (el cliente recién creado se borra, `acciones.ts` línea 127); la 003 igual inserta con id a mano y `greatest(13, 13)` deja 13. |
| Correrla dos veces deja lo mismo | PASS (por lo que dice cada instrucción) | Las filas de arriba «segunda vez» y «contadores»: ninguna fila nueva, ninguna cambiada, contadores iguales, y el `select` final devuelve la misma fila única. |
| Hay una guía paso a paso, en palabras simples | PASS | `supabase/guia-aplicar-003.md`: 2 cosas antes de empezar, 6 pasos numerados (abrir, copiar, entrar, abrir el editor, pegar, correr), qué debe verse, qué debe verse si ya estaba aplicado, cómo revisarlo en el sitio (5 pasos) y una tabla de «si algo se ve distinto». No pide escribir nada a mano ni usar una terminal. |
| Lo que la guía dice que se ve coincide con el archivo | PASS | La tabla de «Results» (`pedido, cliente, nombre_cliente, sede, valor, horas_esperando` → `E-013, C-013, Minera Ejemplo M, Cali, 32.00, 80`) son los 6 nombres y el orden del `select` final (líneas 109 a 118); `valor` es `numeric(12,2)`, por eso `32.00`. El mensaje rojo de la guía, «ALTO: el código C-013 o E-013 ya lo usa otro dato», es el principio literal de los dos `raise` (líneas 44 y 78, mismo texto). La primera y la última línea que el paso 5 manda revisar son las del archivo (`head -1`: `-- 003_ejemplo_e_013.sql`; `tail -1`: `where p.id = 'E-013';`). «Si ya estaba aplicado, exactamente lo mismo» coincide con la fila «segunda vez». El paso 3 («si termina en otro código, sigue igual… el archivo se detiene solo») coincide con 1a. Los pasos del sitio coinciden con «After it is live» y con las pruebas (orden de Andrés E-013, E-004…; solo E-013 resaltada). Los enlaces relativos del final existen (`ls`). |
| «Cada 15 minutos, más o menos» | PASS (respaldo en el código; no visto en el sitio real, y la guía lo dice) | `grep -rn "cacheLife\|revalidate" src next.config.ts`: cero resultados; el perfil por defecto de la versión instalada trae `revalidate: 60 * 15` (`node_modules/next/dist/server/config-shared.js`). |

### Lo que solo se prueba al aplicarlo (no es PASS; lo cubre Lorenzo después de publicar: Decisión 8 y «After it is live», pasos 1 y 2)

1. **Que el archivo corre sin error en la base real.** Leerlo no reemplaza a PostgreSQL: un error de escritura que se haya escapado, o que el editor de Supabase no tenga permiso sobre los contadores del esquema `privado` (se espera que sí: entra con el mismo usuario que los creó al aplicar la 001). Si algo de eso falla, sale un mensaje rojo distinto del «ALTO», que la tabla de la guía cubre, y el bloque no deja nada escrito. No se pasó el archivo por un analizador de SQL: habría que instalar algo nuevo o usar una base.
2. **Que el día que se aplique los códigos sigan libres.** Hoy lo están (ver «Sitio público»). Si alguien crea un pedido antes, el archivo se detiene con «ALTO».
3. **Que «Results» muestre la fila del `select` final.** Ahora el archivo tiene un solo `select` suelto, así que hay menos lugar a duda que en la primera corrida; igual no se ha visto.
4. **Los nombres de los botones** de GitHub («Copy raw file») y de Supabase («Table Editor», «SQL Editor», «+», «Create a new snippet», «Run», «Results»), y que el editor no muestre una ventana de confirmación. No se abrió el panel.
5. **Cuánto tarda el sitio en mostrar E-013.**
6. **AC-3 en una tarjeta** (borde rojo y espera en rojo): paso 2 de «After it is live».

### AC-10, líneas cambiadas desde la primera corrida

Las demás líneas de documentos son las mismas que revisó la primera corrida («AC-10, línea por línea» de ese informe) y el código bajo `src/` no cambió desde entonces salvo un comentario (`git diff --stat 4858de3 4ea25e9 -- src pruebas package.json`: `nuevo-pedido.tsx`, 1 línea, comentario).

| Documento | Qué dice ahora | Contra qué se comparó | Antes de la 003 | Después |
|---|---|---|---|---|
| `DATOS.md`, «Los datos de ejemplo» | Una base sin la 003 trae 12 y 12 «y ahí el siguiente código que da la base es C-013 y E-013 (con el 003 aplicado, C-014 y E-014)» | 001 líneas 172 y 173 (contadores en 12); 003 paso 1e; `privado.nuevo_id` | Cierto | Cierto |
| `DATOS.md`, pregunta 3 | Ninguna persona borra desde la pantalla; el sistema solo borra el cliente recién creado cuando su pedido no se pudo guardar | `src/lib/acciones.ts` línea 127, el único `.delete(` de `src/`; la sección «Las cuatro acciones que escriben datos» existe (línea 134) | Cierto | Cierto |
| `DATOS.md`, «Qué no cubre» | Montar la base no tiene guía propia; se aplican a mano, en orden, 001, 002 y 003 | `ls supabase/migrations`: los tres archivos; no existe `supabase/config.toml` | Cierto | Cierto |
| `context/architecture.md`, forma de los id | «con la forma `U-01`, `C-014`…; C-013 y E-013 antes de aplicar la 003, C-014 y E-014 después» | Igual que la primera fila | Cierto | Cierto |
| `context/architecture.md`, qué hace la 003 | Dos filas con `on conflict do nothing`, contadores a 13 sin retroceder, todo en un bloque `do`, una revisión antes y otra después de escribir, los contadores de últimos | El archivo, pasos 1a a 1e | Cierto | Cierto |
| `context/project-overview.md` | Son 13 y 13; «mientras no lo aplique, la base y el sitio traen 12 clientes y 12 pedidos de ejemplo y ninguno de ellos sale resaltado (un pedido creado desde el prototipo con 72 horas o más sí sale resaltado…)» | Sitio público hoy: 12 y 12, sin «+3 días» en `/`; 001: máximo 52 h; `clasificar()` no mira `origen`, y «Agregar pedido» deja escribir las horas (`src/lib/nuevo-pedido.ts`, `horasEsperando`) | Cierto | Cierto |
| `README.md` línea 122 | «(por ejemplo `E-014`, `C-014`, `A-001`)» | Es un ejemplo de forma | Cierto | Cierto |

Con esto quedan cerrados los puntos menores 1, 2 y 3 del primer informe (el comentario de `nuevo-pedido.tsx` ya dice «el que siga en su contador, por ejemplo E-014») y los tres de la guía (los 15 minutos, cómo reconocer el proyecto, el enlace a `GUIA-SESION.md`).

Búsqueda de lo que pudo quedar viejo: `grep -rn -i -E "12 registros|doce|GUIA-SESION"` en `BRIEF.md`, `DATOS.md`, `context/`, `AGENTS.md`, `README.md`, la guía y `docs/plans/drive-readiness.md`: un solo resultado, `context/project-overview.md` línea 9, que nombra `GUIA-SESION.md` como fuente del material de clase (correcto; no promete que explique cómo montar la base).

### Sitio público (solo `GET`)

- `curl https://mi-prototipo.vercel.app/datos` → 200. Códigos en la página: C-001 a C-012 y E-001 a E-012; «Minera Ejemplo M»: 0 veces. **C-013 y E-013 siguen libres hoy.** El alto del plan no aplica.
- `curl https://mi-prototipo.vercel.app/` → 200; «+3 días»: 0 veces; «E-013»: 0 veces. Como se espera antes de aplicar la 003.

## Antes y después

Nada visible cambia en esta fase. No hay fotos: la tarjeta de E-013 solo existe cuando Lorenzo aplique el archivo.

## Testing Checklist

- AC-9 «Migración 003 solo agrega; guía para Lorenzo»: PASS por lectura sobre `4ea25e9`; se marca de nuevo. Que corre bien en la base real lo prueba Lorenzo al aplicarla.
- AC-10 «`DATOS.md` y `context/` al día»: PASS; sigue marcado.
- AC-3 sigue sin marcar: el borde rojo y la espera en rojo en una tarjeta solo se ven con E-013 en la base (Decisión 8).

Puertas, corridas sobre `4ea25e9`: `npm test` 27 de 27 (0 fallas); `npm run lint` limpio (salida 0); `npx tsc --noEmit` limpio (salida 0).

## Console and server log

No se abrió la app ni un servidor. Sitio público: `/` y `/datos` responden 200.

## Verdict

**PASS.** AC-9 y AC-10 pasan sobre `4ea25e9` con la evidencia de arriba. Lo que solo se prueba aplicando el archivo (6 puntos) no está en las palabras de ningún criterio de esta fase y ya tiene dueño y momento: Lorenzo, después de publicar (Decisión 8; «After it is live»). Un punto menor, sin efecto: el comentario del encabezado de la sección 1 del archivo dice que los contadores se mueven cuando «ya nada puede detener el bloque»; en rigor el segundo `setval` podría fallar después del primero, pero los dos contadores tienen el mismo dueño y un problema de permiso aparecería en el primero, antes de mover nada.
