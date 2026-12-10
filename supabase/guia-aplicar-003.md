# Cómo aplicar el archivo 003 en Supabase (la solicitud de ejemplo E-013)

Última revisión: 9 dic 2026 · Claude, para Lorenzo Franco

## Para qué es

Responde una pregunta: **¿cómo agrego a la base de datos la solicitud de ejemplo E-013, paso a paso y sin dañar nada?** La usa Lorenzo, una sola vez, después de que Claude avise que el cambio ya está publicado. Solo él tiene la cuenta de Supabase; Claude escribió el archivo y nunca lo corre.

Toma unos 5 minutos. No hace falta saber de bases de datos: es copiar, pegar y hacer clic en un botón.

## Qué hace el archivo

Agrega dos filas a la base que ve todo el que abre el sitio: el cliente de ejemplo «Minera Ejemplo M» (C-013) y su solicitud E-013 (Cali, COP 32 millones, 80 horas esperando). Con ella el tablero siempre tiene una tarjeta resaltada por la regla de 3 días.

- No cambia ni borra nada de lo que ya existe.
- Si lo aplicas dos veces por error, la segunda vez no agrega nada.
- Si el código C-013 o E-013 ya lo usa otro dato, se detiene solo, con un aviso, y no cambia nada.

## Antes de empezar

1. Espera el aviso de Claude de que este cambio ya está publicado. Antes de eso el archivo no está en la página de GitHub del paso 1.
2. Mejor no crees una solicitud desde «Agregar pedido» en el sitio hasta terminar: la base le daría el código E-013, que es el que este ejemplo necesita.

## Los pasos

1. **Abre el archivo.** Entra a https://github.com/Lfrancos/mi-prototipo/blob/main/supabase/migrations/003_ejemplo_e_013.sql. Vas a ver un texto que empieza con `-- 003_ejemplo_e_013.sql`.
2. **Cópialo completo.** Arriba a la derecha del texto hay un botón con dos cuadritos, «Copy raw file» (copiar el archivo). Haz clic ahí. Así se copia todo, de la primera línea a la última.
3. **Entra a Supabase.** Abre https://supabase.com/dashboard, inicia sesión y haz clic en el proyecto de este prototipo (es el único que usa el sitio). Para estar seguro de que es el correcto: en el menú de la izquierda, «Table Editor» debe mostrar cuatro tablas (usuarios, clientes, pedidos y aprobaciones). Lo normal es que la de pedidos termine en E-012 (o en E-013, si ya habías aplicado este archivo). Si termina en otro código, sigue con el paso 4 igual: quiere decir que alguien creó una solicitud desde el sitio, y si el código que este ejemplo necesita ya está ocupado, el archivo se detiene solo y no cambia nada. Si no ves esas cuatro tablas, es otro proyecto: vuelve a la lista de proyectos y abre otro, hasta encontrar el que las tiene.
4. **Abre el editor.** En el menú de la izquierda haz clic en «SQL Editor». Si no ves un espacio en blanco para escribir, haz clic en el «+» y elige «Create a new snippet» (o «New query»).
5. **Pega.** Haz clic dentro del espacio en blanco y pega (Ctrl + V). Revisa que la primera línea diga `-- 003_ejemplo_e_013.sql` y que la última sea `where p.id = 'E-013';`. Si falta alguna de las dos, borra todo y vuelve al paso 2.
6. **Córrelo.** Haz clic en el botón verde «Run», abajo a la derecha del texto. Una sola vez.

Si después de «Run» sale una ventana pidiendo confirmar algo peligroso (borrar, «destructive»), **no confirmes**: ciérrala y avísale a Claude. Este archivo no borra nada, así que esa ventana no debería salir.

## Qué debes ver si funcionó

Debajo del texto, en «Results», sale una tabla con **una sola fila**:

| pedido | cliente | nombre_cliente | sede | valor | horas_esperando |
|---|---|---|---|---|---|
| E-013 | C-013 | Minera Ejemplo M | Cali | 32.00 | 80 |

Eso es todo en Supabase. Puedes cerrar la pestaña.

## Qué debes ver si ya estaba aplicado

Exactamente lo mismo: la misma tabla, con una sola fila. No sale ningún error y no queda nada repetido. Por eso no pasa nada si le das «Run» dos veces.

## Cómo revisarlo en el sitio

1. Abre https://mi-prototipo.vercel.app.
2. En el grupo de Andrés Molina, la primera tarjeta debe ser **E-013**, Minera Ejemplo M, con borde rojo, la etiqueta «!!! +3 días» y la espera en rojo: «3 días · 80 h». Debe decir «Llamar a Andrés y avisar al vendedor».
3. La que sigue es E-004. Dice «2 días · 52 h» y **no** está resaltada.
4. Entra a «Reglas». En la sección «Tiempos» está la marca «72 h · !!! Pasó 3 días», y debajo dice «Regla decidida por Lorenzo Franco Serna el 2026-12-09. No sale de la política de crédito original.»
5. En «Datos», la tabla de clientes termina en C-013 y la de pedidos en E-013.

**Si E-013 no aparece de una vez, espera.** El sitio guarda una copia de lo que leyó de la base y la renueva cada cierto tiempo: está armado para hacerlo cada 15 minutos, más o menos. Esa espera todavía no se ha visto en el sitio real, así que puede ser un poco más. Recarga la página un par de veces pasado ese tiempo. Si a la media hora sigue sin aparecer, avísale a Claude; no vuelvas a correr el archivo, porque en la base ya quedó bien.

## Si algo se ve distinto

Para y avísale a Claude con lo que ves en pantalla (una foto de la pantalla sirve). No hay nada que tengas que deshacer tú, y no intentes arreglarlo escribiendo en el editor.

| Lo que ves | Qué quiere decir | Qué haces |
|---|---|---|
| Un mensaje rojo que dice «ALTO: el código C-013 o E-013 ya lo usa otro dato» | Alguien creó una solicitud desde el sitio y la base le dio ese código. El archivo se detuvo y no cambió nada | Avísale a Claude. Hay que decidir qué código usa el ejemplo |
| Cualquier otro mensaje rojo («ERROR», «permission denied», «syntax error») | El archivo no se aplicó, o se pegó incompleto | Copia el mensaje y avísale a Claude |
| La tabla sale vacía («Success. No rows returned») o con otros valores | No es lo esperado | Avísale a Claude |
| En el sitio, E-013 aparece pero sin borde rojo, o no está de primera | La base quedó bien; el problema es de la pantalla | Avísale a Claude |

## Qué no cubre

- Por qué existe E-013 y la regla de 3 días → [docs/plans/done/dias-esperando.md](../docs/plans/done/dias-esperando.md), Decisiones 3, 7, 8 y 9, y [BRIEF.md](../BRIEF.md), secciones 4 y 6.
- Qué guarda cada tabla → [DATOS.md](../DATOS.md).
- Montar la base desde cero (para una copia nueva del proyecto): todavía no tiene guía propia. En una base nueva se aplican los tres archivos de la carpeta `supabase/migrations`, en orden (001, 002 y 003), cada uno igual que aquí: copiar, pegar en «SQL Editor» y «Run».
