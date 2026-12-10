# Verify — Días esperando, Fase 3 — 2026-12-09

Rama `feat/dias-esperando` en `4858de3`. App: no se abrió (esta fase no cambia nada de lo que se ve y no hay lugar seguro donde abrirla). Base de datos: ninguna; no se corrió nada contra ninguna base. Los informes de las fases 1 y 2 son [2026-12-09-dias-esperando-verify.md](2026-12-09-dias-esperando-verify.md) y [2026-12-09-dias-esperando-fase-2-verify.md](2026-12-09-dias-esperando-fase-2-verify.md); este no los reemplaza.

## Cómo se revisó y por qué cuenta

Los dos criterios de la fase son sobre archivos: un SQL, una guía y documentos. El plan dice cómo se revisa el SQL: «No hay prueba automática posible sin base: se revisa leyéndolo contra la 001» (fase 3), y la Decisión 8 dice que Claude lo escribe y nunca lo corre.

- Se leyó `supabase/migrations/003_ejemplo_e_013.sql` instrucción por instrucción contra `supabase/migrations/001_primeras_tablas.sql` y `002_permisos_servidor.sql`.
- Se leyó la guía `supabase/guia-aplicar-003.md` completa y se comprobó contra el repositorio lo que se puede comprobar.
- Se comparó cada línea cambiada de `DATOS.md`, `context/`, `AGENTS.md`, `README.md` y `docs/plans/drive-readiness.md` (`git diff bccc678 4858de3`) contra el código y la 001.
- Se leyó el sitio público, solo `GET`: `https://mi-prototipo.vercel.app/datos` y `https://mi-prototipo.vercel.app/` responden 200.
- No se corrió la migración ni ningún SQL, no se usó ninguna herramienta de Supabase, no se leyó `.env.local`, no se corrió `npm run build` ni `npm run dev`, y no se abrió el panel de Supabase.

Lo que este informe **no** prueba, porque solo se prueba corriendo el archivo, está en «Lo que solo se prueba al aplicarlo». Ninguna de esas cosas está en las palabras de AC-9; son el paso 1 y 2 de «After it is live», que hace Lorenzo.

## Criterios

| Criterio | Resultado | Evidencia |
|---|---|---|
| **AC-9.** Existe `supabase/migrations/003_…sql`, que solo agrega el cliente C-013 y el pedido E-013 y avanza los contadores; no cambia ni borra filas, y correrla dos veces deja lo mismo. Con ella hay una guía paso a paso, en palabras simples, para que Lorenzo la aplique en Supabase. | **PASS** (por lectura, el método que nombra el plan) | Detalle por propiedad en la tabla siguiente. Existe `supabase/migrations/003_ejemplo_e_013.sql` (91 líneas) y `supabase/guia-aplicar-003.md` (73 líneas), los dos en `4858de3`. |
| **AC-10.** `DATOS.md` y los documentos de `context/` dicen lo mismo que el código después del cambio (13 registros de ejemplo, la marca de 3 días). | **PASS**, con 4 puntos menores para la revisión | Detalle en «AC-10, línea por línea». |

### AC-9, propiedad por propiedad

| Propiedad | Resultado | Evidencia |
|---|---|---|
| El archivo existe con el nombre `003_…sql` | PASS | `git diff --stat bccc678 4858de3`: `supabase/migrations/003_ejemplo_e_013.sql`, 91 líneas nuevas. La 001 y la 002 no aparecen en el diff. |
| Solo agrega y avanza contadores; no cambia ni borra filas ni toca el esquema | PASS | El archivo tiene 6 instrucciones: un bloque `do` (dos `select` dentro de `if exists`, un `raise exception`, dos `insert … on conflict (id) do nothing`), dos `select setval(…)` y un `select` final de lectura. `grep -n -i -E "^\s*(update\|delete\|alter\|drop\|truncate\|grant\|revoke\|create)\b"` sobre el archivo: cero resultados. `on conflict … do nothing` no cambia una fila que ya existe (no es `do update`). |
| La fila de C-013 entra en `public.clientes` tal como la 001 la define | PASS | Columnas nombradas: `id, nombre, cupo, plazo_dias, tiene_nit, cartera_vencida, abiertos_fuera`; son las 7 de la tabla, en el mismo orden que usa la 001 para sus 12 clientes. Valores `('C-013', 'Minera Ejemplo M', 100, 45, true, false, 0)`: el id cumple `^C-[0-9]{3,}$`; `cupo >= 0`; `plazo_dias > 0`; las dos columnas obligatorias sin valor por defecto (`nombre`, `tiene_nit`) llevan valor. Ningún disparador aplica a `clientes`. |
| La fila de E-013 entra en `public.pedidos` tal como la 001 la define | PASS | Columnas nombradas: `id, cliente_id, sede, valor, horas_esperando, mensaje_enviado` (las mismas 6 de la 001). Valores `('E-013', 'C-013', 'Cali', 32.0, 80, false)`: id cumple `^E-[0-9]{3,}$`; `cliente_id` apunta a C-013, que se inserta antes en el mismo bloque (llave `references public.clientes (id)`); `'Cali'` está en la lista cerrada de sedes; `valor > 0`; `horas_esperando` es `integer`. La columna que se omite, `origen`, existe, acepta vacío y su candado `check (origen in ('prototipo'))` deja pasar el vacío; vacío es «dato de ejemplo» (comentario de la 001; `src/components/datos/ver-tablas.tsx` marca como nuevo solo `origen === "prototipo"`; `crearPedido` escribe `origen: "prototipo"`, `src/lib/acciones.ts` línea 121). Ningún disparador aplica a `pedidos` (el único de la 001 es `aprobaciones_fecha`). |
| Los valores son los del brief y de las Decisiones 7 y 9 | PASS | `BRIEF.md` línea 159: `E-013  Minera Ejemplo M  Cali  32,0  100  0  45 d  sí  no  80`. Decisión 9: Minera Ejemplo M, Cali, COP 32 millones, 80 horas, con cupo, plazo y NIT, sin cartera vencida. Archivo: cupo 100, abiertos 0, plazo 45, NIT `true`, cartera `false`, Cali, 32.0, 80. `src/lib/registros-del-brief.ts` línea 38 trae la misma fila. |
| Los contadores son los reales y `13` hace que el siguiente id sea 014 | PASS | La 001 crea `privado.clientes_id_seq` y `privado.pedidos_id_seq` y los deja en 12 (`setval(…, 12)`). `setval(seq, n)` con dos argumentos marca el número como ya entregado, así que el siguiente `nextval` da n + 1; es la misma forma que usa la 001, donde `setval(…, 12)` hace que el siguiente sea 013. `privado.nuevo_id` toma `nextval(secuencia)` y arma `prefijo-` + número con 3 dígitos: con el contador en 13 da `C-014` y `E-014`. |
| Los contadores nunca retroceden | PASS | `greatest((select last_value from <secuencia>), 13)`: si el contador ya va en 15, queda en 15. Los contadores de usuarios y aprobaciones no se nombran. |
| Correrla dos veces deja lo mismo | PASS (por lo que dice cada instrucción) | Segunda vez: la revisión pasa (C-013 se llama «Minera Ejemplo M»; E-013 es de C-013 y tiene `origen` vacío); los dos `insert` chocan con la llave primaria y `do nothing` no agrega ni cambia; `greatest(13, 13)` deja 13; el `select` final devuelve la misma fila. Si entre las dos corridas alguien marcó «mensaje enviado» en E-013 o cambió la cartera de C-013, la segunda corrida tampoco los devuelve a su valor inicial. |
| La revisión «es este mismo ejemplo» está bien pensada | PASS | Lo que crea el sitio siempre lleva `origen = 'prototipo'` (`src/lib/acciones.ts` línea 121), así que un E-013 creado desde el sitio detiene el archivo. Un C-013 creado desde el sitio con otro nombre también. Caso que la revisión deja pasar: un cliente C-013 creado desde el sitio que se llame exactamente «Minera Ejemplo M» y cuyo pedido haya fallado; es un caso rebuscado y lo peor que pasa es que C-013 conserva los datos que le pusieron. Hoy no aplica: el sitio público trae C-001 a C-012 y E-001 a E-012 (ver abajo). |
| Las dos filas quedan juntas o ninguna | PASS | Revisión e inserciones van en un solo bloque `do`; en PostgreSQL un bloque que termina con error no guarda nada de lo que hizo. |
| Hay una guía paso a paso, en palabras simples | PASS | `supabase/guia-aplicar-003.md`: 2 cosas antes de empezar, 6 pasos numerados (abrir, copiar, entrar, abrir el editor, pegar, correr), qué debe verse, qué debe verse si ya estaba aplicado, cómo revisarlo en el sitio y una tabla de «si algo se ve distinto». No pide escribir nada a mano ni usar una terminal. La fila que dice que debe verse (`E-013, C-013, Minera Ejemplo M, Cali, 32.00, 80`) coincide con el `select` final del archivo y con el tipo `numeric(12,2)` de `valor`. Los cuatro enlaces relativos del final apuntan a archivos que existen. Lo que debe verse en el sitio (pasos 2 y 3) coincide con los pasos 2 y 3 de «After it is live» y con las pruebas (`npm test`: orden de Andrés E-013, E-004…; solo E-013 resaltada). |

### Lo que solo se prueba al aplicarlo (no es PASS; lo cubre el paso 1 y 2 de «After it is live»)

1. **Que el archivo corre sin error en la base real** (que no tenga un error de escritura que solo ve PostgreSQL, y que el editor de Supabase tenga permiso sobre los contadores del esquema `privado`). Lo prueba: Lorenzo le da «Run» y ve la fila de E-013. No se pudo pasar el archivo por un analizador de SQL sin instalar algo nuevo o usar una base, y las dos cosas están fuera de los límites de este paso.
2. **Que el día que se aplique los códigos sigan libres y los contadores en 12.** Hoy lo están: `GET https://mi-prototipo.vercel.app/datos` (200) trae C-001 a C-012 y E-001 a E-012, sin C-013, sin E-013 y sin «Minera Ejemplo M». Si alguien crea un pedido antes, el archivo se detiene con «ALTO: …».
3. **Que, si sale el «ALTO», el editor de Supabase no siga con las instrucciones de después.** El aviso dice «No se cambió nada». Dentro del bloque eso es seguro. Los dos `setval` van después, fuera del bloque: si el editor siguiera de largo tras el error, los contadores subirían a 13 (no daña ni cambia ninguna fila; solo se saltaría un código). Se espera que se detenga en el primer error, que es como PostgreSQL trata un texto de varias instrucciones enviado de una vez; no se comprobó en el editor.
4. **Que «Results» muestre la fila del último `select`** y no el resultado de un `setval`. La guía lo da por hecho.
5. **Los nombres de los botones** de GitHub («Copy raw file») y de Supabase («SQL Editor», «+», «Create a new snippet», «Run», «Results»). No se pueden comprobar sin la cuenta de Lorenzo; no se abrió el panel.
6. **Cuánto tarda el sitio en mostrar E-013** (ver abajo: la cifra tiene respaldo en el código, pero nunca se ha visto en el sitio real).

### La guía: lo que dice y se pudo comprobar

- **«Tarda unos 15 minutos» (supuesto de la guía): tiene respaldo.** `leerTablas()` en `src/lib/datos.ts` usa `"use cache"` con `cacheTag("tablas")` y ningún `cacheLife` (`grep -rn "cacheLife\|revalidate" src next.config.ts`: cero resultados; `next.config.ts` solo trae `cacheComponents: true`). Sin `cacheLife` vale el perfil por defecto de la versión instalada: `revalidate: 60 * 15`, sin vencimiento (`node_modules/next/dist/server/config-shared.js`, perfil `default`). Un cambio hecho directo en Supabase no llama a `updateTag`, así que el sitio lo ve cuando esa copia se renueva. Dos precisiones: (a) pasados los 15 minutos, la primera visita todavía puede recibir la copia vieja y es la que dispara la renovación, así que «recarga un par de veces» es el consejo correcto; (b) cualquier acción del sitio (aprobar, rechazar, cartera, marcar enviado, agregar pedido) limpia la copia de una vez, igual que volver a publicar. La guía puede dejar de decir «no verificado» sobre la cifra y decir: «unos 15 minutos, que es el plazo que trae el programa; todavía no se ha visto en el sitio real». El «si a la media hora no aparece, avísale a Claude» está bien.
- **El paso 3 no dice cómo reconocer el proyecto** («el proyecto de este prototipo (es el único que usa el sitio)»). Si Lorenzo tiene varios proyectos en Supabase, puede dudar. Correrlo en otro proyecto no daña nada (no encuentra las tablas y sale un error rojo, que la tabla de la guía ya cubre), pero el nombre del proyecto solo lo sabe Lorenzo.
- **«Qué no cubre» manda a `GUIA-SESION.md` para «montar la base desde cero».** Ese archivo es la guía de la clase: su «Paso 5. Montar la base de datos» explica qué cambia en el código y no dice cómo aplicar los archivos SQL. La frase «en una base nueva se aplican los tres archivos en orden» sí es cierta; el enlace promete más de lo que el archivo da. (`DATOS.md` trae el mismo enlace desde antes de esta fase.)
- El enlace de GitHub del paso 1 apunta a `main`: da error hasta que la fase se publique. La guía lo dice en «Antes de empezar».

### AC-10, línea por línea

| Documento | Qué dice ahora | Contra qué se comparó | Resultado |
|---|---|---|---|
| `DATOS.md`, «Los datos de ejemplo» | 13 clientes y 13 pedidos, uno por cliente; 12 los carga la 001 y el 13 la 003; E-013 es el único que cumple 3 días; «una base donde no se ha aplicado trae 12 y 12» | 001 (12 y 12; máximo 52 h), 003, `BRIEF.md` sección 6; sitio público hoy: 12 y 12 | Cierto antes y después de aplicar la 003 |
| `DATOS.md`, pedidos | El estado, a quién le toca y «si pasó 24 horas, 48 horas o 3 días» no se guardan | `clasificar()` en `src/lib/reglas.ts`; la 001 no tiene columna de estado | Cierto |
| `DATOS.md`, candados | «Ya están puestos en la base (archivo 001), salvo los que dicen Propuesta o Ver Lo que falta» | Las 24 filas de la tabla contra la 001: obligatorios, listas cerradas, llaves, `unique` de `pedido_id`, valores por defecto, disparador de la fecha | Cierto |
| `DATOS.md`, acciones | Viven en `src/lib/acciones.ts`; ninguna borra, salvo `crearPedido` que borra el cliente recién creado si el pedido falla | `src/lib/acciones.ts` línea 127; permiso `delete` en la 002 | Cierto |
| `DATOS.md`, pregunta 3 | La base ya tiene los tres candados de borrado | `on delete restrict` en las tres llaves de la 001 | Cierto |
| `context/project-overview.md` | «Son 13 clientes y 13 pedidos… entra a la base con un archivo aparte que el dueño aplica a mano»; lo que cumple 72 h se resalta en rojo | Igual que arriba | Cierto después de aplicar la 003. Antes dice de dónde sale el 13, pero no dice que hasta entonces la base trae 12 (punto menor 1) |
| `context/architecture.md`, carpetas | 001 (12 y 12), 002 (permisos), 003 (C-013 y E-013), y la guía | `ls supabase/` y los tres archivos | Cierto |
| `context/architecture.md`, modelo de datos | Qué hace la 003; «mientras no esté aplicada, la base trae 12 pedidos de ejemplo, ninguno pasa de 52 h»; la marca `tresDias` sale de `clasificar()` | 003, 001, `src/lib/reglas.ts`, `src/lib/tablero.ts` | Cierto antes y después |
| `context/architecture.md` y `README.md`, ejemplos de id | «`C-014`, `E-014`» como id que pone la base | `privado.nuevo_id` con el contador en 13 | Cierto después de aplicar la 003; hoy el siguiente sería 013 (punto menor 2) |
| `AGENTS.md` (3 líneas) | Datos de prueba: 001 y 003; la 003 la aplica el dueño; base de prueba con 001, 002 y 003 | Los tres archivos | Cierto |
| `README.md` línea 98 | Las filas las crea la 001 y el ejemplo 13 la 003 | Igual | Cierto |
| `docs/plans/drive-readiness.md` | Una copia es aplicar los tres archivos, en orden | Igual | Cierto |

Búsqueda de lo que pudo quedar viejo: `grep` de «12 registros», «doce» y de las migraciones en `BRIEF.md`, `DATOS.md`, `context/`, `AGENTS.md`, `README.md`, `GUIA-SESION.md` y `docs/plans/drive-readiness.md`. No queda ningún «12 registros». Donde se nombra la lista de migraciones, están las tres.

Puntos menores, para la revisión (ninguno hace falso un criterio):

1. `context/project-overview.md` dice «son 13» sin decir que, mientras Lorenzo no aplique la 003, la base trae 12. `DATOS.md` y `context/architecture.md` sí lo dicen.
2. `README.md` línea 122 y `context/architecture.md` línea 46 dan `C-014` y `E-014` como ejemplo de id; es cierto solo con la 003 aplicada.
3. El comentario de `src/components/tablero/nuevo-pedido.tsx` línea 50 sigue diciendo «(E-013, E-014…)»; con la 003 aplicada el primero que da la base es E-014. Es un comentario, no un documento de AC-10.
4. Los tres puntos de la guía de arriba: la frase de los 15 minutos, cómo reconocer el proyecto en Supabase y el enlace a `GUIA-SESION.md`.

## Antes y después

Nada visible cambia en esta fase. Antes de `4858de3` no existían ni la 003 ni la guía, y `DATOS.md` no decía cuántos registros de ejemplo hay. No hay fotos: la tarjeta de E-013 solo existe cuando Lorenzo aplique el archivo (paso 2 de «After it is live»).

## Testing Checklist

- AC-9 «Migración 003 solo agrega; guía para Lorenzo»: PASS por lectura; queda marcado. Que el archivo corre bien en la base real lo prueba Lorenzo al aplicarlo.
- AC-10 «`DATOS.md` y `context/` al día»: PASS; queda marcado.
- AC-3 sigue sin marcar: el borde rojo y la espera en rojo en una tarjeta solo se ven con E-013 en la base.

Puertas, corridas sobre `4858de3`: `npm test` 27 de 27; `npm run lint` limpio; `npx tsc --noEmit` limpio (salida 0).

## Console and server log

No se abrió la app ni un servidor. Sitio público: `/` y `/datos` responden 200 a `GET`; en `/` no aparece «+3 días» (ningún pedido llega a 72 h todavía, como se espera).

## Verdict

**PASS.** AC-9 y AC-10 pasan con la evidencia de arriba. Lo que solo se prueba aplicando el archivo (6 puntos) no está en las palabras de ningún criterio de esta fase y ya tiene dueño y momento: Lorenzo, después de publicar (Decisión 8; «After it is live», pasos 1 y 2). Los 4 puntos menores van a la revisión.
