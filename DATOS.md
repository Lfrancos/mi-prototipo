# Los datos de la bandeja de crédito

Última revisión: 9 dic 2026 · Lorenzo Franco, con Claude

## Para qué es

Responde una pregunta: **¿cómo deben guardarse los datos de este prototipo cuando pasen a una base de datos de verdad?** Lo usa quien vaya a montar esa base de datos, y quien quiera revisar que el diseño no pierde ni duplica información. Sale de leer [BRIEF.md](BRIEF.md), las tablas de [src/lib/tablas/](src/lib/tablas/) y las acciones de [src/lib/acciones.ts](src/lib/acciones.ts). No cambia el código.

Esa base ya existe (Supabase). Las tablas y los candados de este documento están en [supabase/migrations/001_primeras_tablas.sql](supabase/migrations/001_primeras_tablas.sql); lo que sigue pendiente está en «Lo que falta».

Tres palabras que se usan en todo el documento:

- **Tabla:** una lista con el mismo formato en cada renglón, como una hoja de Excel.
- **Fila:** un renglón de la tabla. Una fila es una cosa: un cliente, un pedido.
- **Campo:** una columna. Cada fila tiene un valor en cada campo.

## Las cuatro tablas y cómo se conectan

Un cliente tiene muchos pedidos. Un pedido tiene como mucho una decisión (aprobado o rechazado). Cada decisión la tomó un usuario.

```
clientes ──< pedidos ──o aprobaciones >── usuarios
 (uno)      (muchos)    (cero o una)      (uno)
```

Se conectan por el **id**: el pedido no copia el nombre del cliente, guarda el id del cliente (`C-005`) y, cuando hace falta, se busca el resto en la tabla de clientes. Esa búsqueda la hace hoy `completar()` en [src/lib/tablas/index.ts](src/lib/tablas/index.ts).

### Los datos de ejemplo

Son 13 clientes (C-001 a C-013) y 13 pedidos (E-001 a E-013), uno por cliente: los 13 registros de [BRIEF.md](BRIEF.md), sección 6. Los primeros 12 los carga el archivo 001. El número 13 (cliente C-013 «Minera Ejemplo M»; pedido E-013: Cali, 32 millones, 80 horas esperando) lo agrega [supabase/migrations/003_ejemplo_e_013.sql](supabase/migrations/003_ejemplo_e_013.sql): es el único que cumple 3 días, y existe para que esa marca tenga siempre un ejemplo. El 003 se aplica a mano ([guía](supabase/guia-aplicar-003.md)); una base donde no se ha aplicado trae 12 y 12, y ahí el siguiente código que da la base es C-013 y E-013 (con el 003 aplicado, C-014 y E-014). La tabla aprobaciones empieza vacía.

### usuarios

**Una fila es una persona que aprueba crédito.** Hoy son tres: Sandra Beltrán, Marcela Ríos y Andrés Molina. Los vendedores y la bodega no están en esta tabla.

| Campo | Qué guarda | Ejemplo |
|---|---|---|
| id | El código de la persona | U-01 |
| nombre | Nombre completo | Sandra Beltrán |
| iniciales | Para el circulito en pantalla | SB |
| rol | Su cargo | Administración y cartera |
| aprueba | Qué puede aprobar, en palabras | Hasta COP 20 millones |

**Se conecta con:** aprobaciones (cada decisión dice qué usuario la tomó).

### clientes

**Una fila es un cliente de Ferremax.** Es el «maestro de clientes» de la política de crédito: cada cliente aparece una sola vez, aunque tenga muchos pedidos.

| Campo | Qué guarda | Ejemplo |
|---|---|---|
| id | El código del cliente | C-005 |
| nombre | Razón social | Industria Ejemplo E |
| cupo | Cuánto crédito tiene, en millones. Vacío = no tiene cupo en el maestro | 15 |
| plazoDias | Plazo de crédito en días. Vacío = sin plazo | 30 |
| tieneNit | Sí o no: si el NIT está en el maestro | sí |
| carteraVencida | Sí o no: tiene facturas vencidas. Lo confirma Sandra | no |
| abiertosFuera | Plata en pedidos a crédito abiertos que no están en la bandeja, en millones | 8 |

**Se conecta con:** pedidos (un cliente, muchos pedidos).

### pedidos

**Una fila es un pedido a crédito que espera aprobación.**

| Campo | Qué guarda | Ejemplo |
|---|---|---|
| id | El número del pedido | E-005 |
| clienteId | De qué cliente es (id de la tabla clientes) | C-005 |
| sede | Qué bodega lo despacha | Medellín |
| valor | Cuánto vale, en millones | 9,0 |
| horasEsperando | Cuántas horas lleva esperando | 10 |
| mensajeEnviado | Sí o no: Sandra marcó que ya escribió a quien debe aprobar | no |
| origen | Vacío = dato de ejemplo; «prototipo» = lo creó alguien con «Agregar pedido» | — |

**Se conecta con:** clientes (cada pedido es de un cliente) y aprobaciones (cada pedido tiene cero o una decisión).

Lo que **no** se guarda aquí, a propósito: el estado del pedido, a quién le toca y si pasó 24 horas, 48 horas o 3 días. Eso se calcula cada vez con las reglas de [src/lib/reglas.ts](src/lib/reglas.ts). Está bien así: si se guardara, habría que acordarse de actualizarlo cada vez que cambie algo.

### aprobaciones

**Una fila es una decisión: alguien aprobó o rechazó un pedido.** Empieza vacía.

| Campo | Qué guarda | Ejemplo |
|---|---|---|
| id | El código de la decisión | A-001 |
| pedidoId | Qué pedido (id de la tabla pedidos) | E-011 |
| usuarioId | Quién decidió (id de la tabla usuarios) | U-01 |
| decision | aprobado o rechazado | aprobado |
| fecha | Cuándo, con hora | 2026-12-08 10:15 |

**Se conecta con:** pedidos y usuarios.

## Los candados de cada campo

Un **candado** es una regla que pone la base de datos misma: si alguien intenta guardar algo que la rompe, la base de datos lo rechaza, sin importar qué pantalla lo mande. Los de la tabla de abajo ya están puestos en la base (archivo 001), salvo los que dicen «Propuesta» o «Ver «Lo que falta»».

Los cuatro tipos:

- **Obligatorio:** no se puede dejar vacío.
- **Único:** no puede haber dos filas con el mismo valor.
- **Lista cerrada:** solo acepta unos valores fijos.
- **Se elige de otra tabla:** solo acepta un id que exista en otra tabla.

| Tabla | Campo | Candados |
|---|---|---|
| usuarios | id | Obligatorio, único |
| usuarios | nombre | Obligatorio |
| usuarios | iniciales | Ver «Lo que falta»: debería calcularse |
| usuarios | rol | Obligatorio, lista cerrada (Administración y cartera, Jefa de operaciones, Gerente general) |
| usuarios | aprueba | Ver «Lo que falta»: repite una regla |
| clientes | id | Obligatorio, único |
| clientes | nombre | Obligatorio. **Propuesta:** único (ver la revisión, pregunta 1) |
| clientes | cupo | Puede ir vacío (vacío quiere decir algo: «falta el cupo»). Si tiene valor, cero o más |
| clientes | plazoDias | Puede ir vacío (quiere decir «sin plazo»). Si tiene valor, más de cero |
| clientes | tieneNit | Obligatorio, sí o no. Ver «Lo que falta» |
| clientes | carteraVencida | Obligatorio, sí o no; empieza en «no» |
| clientes | abiertosFuera | Ver «Lo que falta»: debería calcularse |
| pedidos | id | Obligatorio, único |
| pedidos | clienteId | Obligatorio, se elige de clientes |
| pedidos | sede | Obligatorio, lista cerrada (Bogotá, Medellín, Cali) |
| pedidos | valor | Obligatorio, más de cero |
| pedidos | horasEsperando | Ver «Lo que falta»: debería ser una fecha |
| pedidos | mensajeEnviado | Obligatorio, sí o no; empieza en «no» |
| pedidos | origen | Puede ir vacío; lista cerrada (prototipo) |
| aprobaciones | id | Obligatorio, único |
| aprobaciones | pedidoId | Obligatorio, se elige de pedidos, **único** (un pedido se decide una sola vez) |
| aprobaciones | usuarioId | Obligatorio, se elige de usuarios |
| aprobaciones | decision | Obligatorio, lista cerrada (aprobado, rechazado) |
| aprobaciones | fecha | Obligatorio; la pone el sistema, no la persona |

El candado más importante es **pedidoId único en aprobaciones**. Sin él, un doble clic en «Aprobar» guardaría dos decisiones para el mismo pedido, o se podría aprobar y luego rechazar. La base de datos rechaza la segunda.

## Las cuatro acciones que escriben datos

Son lo único que una persona cambia en el prototipo. Todo lo demás se lee o se calcula. Están en [src/lib/acciones.ts](src/lib/acciones.ts).

| Acción | Qué hace la persona | En qué tabla escribe |
|---|---|---|
| decidir | Sandra aprueba o rechaza un pedido | **aprobaciones**: agrega una fila (qué pedido, quién, qué decidió, cuándo) |
| cambiarCartera | Sandra marca o desmarca «cartera vencida» de un cliente | **clientes**: cambia ese campo en la fila del cliente. Afecta a todos sus pedidos |
| marcarEnviado | Sandra marca que ya envió el mensaje a quien debe aprobar | **pedidos**: pone «sí» en mensajeEnviado de ese pedido |
| crearPedido | Alguien usa «Agregar pedido» | **pedidos**: agrega una fila. Si el cliente es nuevo, también agrega una fila en **clientes** |

### WhatsApp (desde el 2026-12-10)

El archivo [004_whatsapp.sql](supabase/migrations/004_whatsapp.sql) suma lo necesario para que Andrés decida por WhatsApp ([plan](docs/plans/whatsapp-andres.md)):

| Dónde | Qué guarda | Quién lo escribe |
|---|---|---|
| **usuarios.celular** | A qué número se le escribe a esa persona (solo dígitos, con indicativo). Hoy solo se usa el de Andrés | `guardarCelularAndres`, desde la pantalla «WhatsApp» |
| **avisos** (W-001…) | Cada mensaje que la app pide mandar: pedido, a quién, texto, estado (pendiente, enviado, fallo), a qué número salió, su id en WhatsApp y lo último que respondió Andrés con la hora (006) | La app lo crea (`crearPedido`, `avisarAndres`); el programa de WhatsApp lo marca |
| **aprobaciones.via** | Por dónde llegó la decisión: `app` o `whatsapp`. Las anteriores quedaron en `app` | `decidir` (app) o el programa de WhatsApp (D-003) |
| **whatsapp_estado** | Una sola fila: si el programa está conectado, desde qué número, su último latido, el QR mientras espera que lo escaneen (005) y la orden de la pantalla, «conectar» o «desconectar» (005) | El programa de WhatsApp; la orden, `ordenarWhatsapp` |

Los avisos se leen junto con las 4 tablas (para la línea de WhatsApp de la tarjeta y el historial del detalle), pero el tablero no depende de ellos: si no se pueden leer, no se muestran. whatsapp_estado no entra al tablero.

Ninguna acción borra nada, con una excepción: si `crearPedido` creó un cliente nuevo y el pedido no se pudo guardar, borra ese cliente recién creado para no dejarlo suelto (ver «Lo que falta»).

## La revisión: tres preguntas

### 1. Si cambio un dato, ¿lo cambio en un solo lugar?

**Casi siempre sí; falla en tres puntos.**

Lo que está bien: el nombre, el cupo y la cartera de un cliente viven solo en clientes; si Sandra cambia la cartera de un cliente, todos sus pedidos lo ven de una vez. La decisión vive solo en aprobaciones.

Dónde falla:

- **Los usuarios están dos veces.** La tabla usuarios y la lista de personas en [src/lib/tablero.ts](src/lib/tablero.ts) repiten nombre, iniciales y rol. Si Marcela cambia de cargo, hay que cambiarlo en los dos lados.
- **Lo que aprueba cada usuario está dos veces.** El campo `aprueba` dice «Hasta COP 20 millones» en palabras, y la regla de verdad está en [src/lib/reglas.ts](src/lib/reglas.ts). Si el tope sube a 25 millones y solo se cambia la regla, la pantalla sigue diciendo 20.
- **Un cliente puede quedar dos veces.** «Agregar pedido» con un cliente nuevo no revisa si ya existe uno con ese nombre. Si alguien escribe «Industria Ejemplo E» como cliente nuevo, quedan dos fichas del mismo cliente, cada una con su cupo y su cartera. El candado «nombre único» lo frena a medias; el candado de verdad sería el número de NIT único (ver «Lo que falta»).

### 2. ¿Puedo guardar una cosa sin inventarme otra?

**No siempre: falla en dos puntos.**

- **Para crear un cliente hay que inventar `abiertosFuera`.** El formulario pide escribir a mano cuánta plata tiene el cliente en otros pedidos abiertos. Ese número debería salir de los pedidos mismos, pero esos pedidos (los ya aprobados y sin entregar) no existen como filas: solo existe su suma.
- **Para crear un pedido hay que inventar `horasEsperando`.** En la vida real nadie sabe «cuántas horas lleva»; se sabe cuándo se hizo el pedido. Hoy se escribe un número a mano.

Lo que está bien: un cliente sin cupo, sin plazo o sin NIT se puede guardar dejando el campo vacío, sin poner un cero falso. Y un pedido se puede guardar sin decisión.

### 3. Si borro una cosa, ¿pierdo otra que no quería borrar?

**No: ninguna persona borra nada desde la pantalla, y la base ya tiene los tres candados de abajo.** Lo único que el sistema borra solo es el cliente recién creado cuando su pedido no se pudo guardar (ver «Las cuatro acciones que escriben datos»): ese cliente todavía no tiene pedidos ni decisiones, así que con él no se pierde nada más.

- **Borrar un cliente** dejaría sus pedidos apuntando a nadie, y eso rompe la pantalla (`completar()` lanza un error). Candado: no se puede borrar un cliente que tenga pedidos.
- **Borrar un pedido** dejaría su decisión suelta, o se la lleva y se pierde quién aprobó qué. Candado: no se puede borrar un pedido que tenga decisión.
- **Borrar un usuario** haría que sus decisiones ya no digan quién las tomó. Candado: un usuario que ya decidió no se borra (la base lo impide); desactivarlo todavía no existe.

La regla general: **en este sistema no se borra, se marca.** Una decisión de crédito es un registro de quién aprobó qué y cuándo; perderla es perder la trazabilidad.

## Lo que falta

### Campos que hoy se guardan y deberían calcularse

| Campo | Hoy | Debería |
|---|---|---|
| pedidos.horasEsperando | Un número fijo | Guardar la **fecha y hora de creación** del pedido y calcular las horas contra la hora actual |
| clientes.abiertosFuera | Un número escrito a mano | Calcularse sumando los pedidos a crédito del cliente que no se han entregado ni cancelado. Para eso los pedidos ya aprobados tienen que estar como filas y tener un estado de entrega y cancelación |
| usuarios.iniciales | Escritas a mano | Sacarse del nombre |
| usuarios.aprueba | Texto que repite la regla | Desaparecer, o guardarse como un número (tope en millones) que la regla lea. Así la regla y la pantalla dicen lo mismo |
| clientes.tieneNit | Sí o no | Guardar **el NIT mismo** (vacío si falta) y calcular «tiene NIT» a partir de él. El NIT, además, sería el candado de cliente único |

### «Agregar pedido» no se guarda en una sola operación

Con un cliente nuevo, la app guarda primero la fila en **clientes** y después la fila en **pedidos**: son dos pasos separados. Si el segundo falla, la app borra el cliente que acaba de crear, pero si se cae justo en medio puede quedar un cliente sin pedido. Lo correcto es una función en la base que guarde las dos filas juntas: o quedan las dos, o ninguna. Pendiente: no está hecha.

Un campo que parece calculable pero **no** debe calcularse: `clientes.carteraVencida`. Podría salir de una tabla de facturas, pero la política dice que lo confirma Sandra. Es una decisión de una persona, y por eso se guarda.

### Preguntas sin regla escrita

Estas no son del diseño de datos; las pone el negocio. Hasta que alguien las decida, se muestran como pendientes:

- **¿Un pedido rechazado cuenta como abierto para el cupo?** Hoy el prototipo dice que no (`completar()` lo saca de la suma). El brief no lo dice.
- **¿Qué estados tiene un pedido después de aprobado?** Despachado, entregado, cancelado. Sin ellos no se puede calcular `abiertosFuera` (ver arriba). El brief deja eso por fuera.
- **¿Hay que guardar cuándo y a quién se envió el mensaje?** Hoy `mensajeEnviado` es solo sí o no. Si importa saber si se escribió a tiempo (antes de las 24 horas), hace falta la fecha.

## Qué no cubre

- Las reglas de quién aprueba y en qué orden → [BRIEF.md](BRIEF.md), sección 4, y [src/lib/reglas.ts](src/lib/reglas.ts).
- Cómo se ve cada tabla en pantalla → la página de datos del prototipo ([src/components/datos/ver-tablas.tsx](src/components/datos/ver-tablas.tsx)).
- Cómo montar la base de datos paso a paso: todavía no tiene guía propia. En una base nueva se aplican a mano, en orden, los tres archivos de [supabase/migrations/](supabase/migrations/) (001, 002 y 003).
- Cómo aplicar el archivo 003 (el ejemplo E-013) en Supabase → [supabase/guia-aplicar-003.md](supabase/guia-aplicar-003.md).
