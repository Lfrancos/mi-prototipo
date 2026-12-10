# Tablero de crédito · Ferremax (prototipo)

Un tablero para aprobar pedidos a crédito. Muestra quién tiene que aprobar cada pedido, en qué paso va y por qué.

**Es un prototipo con base de datos (Supabase).** Puedes mover tarjetas, aprobar, rechazar y crear pedidos, y **lo que cambies se queda aunque recargues**. Los datos son de ejemplo, inventados.

## Cómo tenerlo en tu computador

### Lo que necesitas antes

- [Node.js](https://nodejs.org) 20 o más nuevo (la versión «LTS»).
- [Git](https://git-scm.com/downloads).
- Una cuenta en [GitHub](https://github.com).

### 1. Haz tu propia copia en GitHub («fork»)

Así tienes un repositorio tuyo, donde puedes cambiar lo que quieras sin tocar el original.

1. Entra a <https://github.com/Lfrancos/mi-prototipo>.
2. Arriba a la derecha, botón **Fork** → **Create fork**.
3. Ahora tienes `https://github.com/TU-USUARIO/mi-prototipo`.

### 2. Bájala a tu computador («clonar»)

En la terminal (en Windows, PowerShell):

```bash
git clone https://github.com/TU-USUARIO/mi-prototipo.git
cd mi-prototipo
```

Cambia `TU-USUARIO` por tu usuario de GitHub.

Luego pásate a la versión de la sesión. Es fija: no cambia aunque el original siga avanzando.

```bash
git remote add original https://github.com/Lfrancos/mi-prototipo.git
git fetch original tag sesion-2
git switch -c mi-trabajo sesion-2
git push -u origin mi-trabajo
```

Trabajas en tu rama `mi-trabajo`.

### 3. Ábrelo

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. `npm install` solo se hace la primera vez.

Para que lea y guarde en la base, crea un archivo `.env.local` en la carpeta del proyecto con dos líneas (los valores salen de tu proyecto en Supabase → Project Settings → API):

```
SUPABASE_URL=...
SUPABASE_SECRET_KEY=...
```

No lleves estas claves a GitHub: `.env.local` ya está en `.gitignore`.

### 4. Guarda tus cambios en tu GitHub

Cuando cambies algo y quieras guardarlo:

```bash
git add .
git commit -m "Qué cambié, en pocas palabras"
git push
```

Se sube a tu copia, no al original.

> **Solo quiero mirarlo, sin GitHub:** en la página del repositorio, botón verde **Code** → **Download ZIP**. Descomprime la carpeta, ábrela en la terminal y sigue el paso 3. Así no puedes guardar cambios en GitHub.

## Qué hay en pantalla

| Menú | Qué muestra |
|---|---|
| **Tablero** | Los pedidos en 4 columnas: Falta un dato → Aprobar → Aprobados / Rechazados. Arrastra una tarjeta para aprobarla o rechazarla. |
| **Datos** | Las 4 tablas de donde sale todo, y cómo se conectan. |
| **Reglas** | De dónde sale cada decisión. Todo viene de [BRIEF.md](BRIEF.md). |

## Las 4 tablas

```
clientes 1 ──< pedidos 1 ──o aprobaciones >── 1 usuarios
```

| Tabla | Qué guarda | Archivo |
|---|---|---|
| `usuarios` | Quién decide: Sandra, Marcela, Andrés. | [src/lib/tablas/usuarios.ts](src/lib/tablas/usuarios.ts) |
| `clientes` | Cupo, plazo, NIT, cartera vencida. Un cliente, una fila. | [src/lib/tablas/clientes.ts](src/lib/tablas/clientes.ts) |
| `pedidos` | Cada pedido, con `clienteId` para saber de quién es. | [src/lib/tablas/pedidos.ts](src/lib/tablas/pedidos.ts) |
| `aprobaciones` | Quién aprobó o rechazó qué pedido, y cuándo. Empieza vacía. | [src/lib/tablas/aprobaciones.ts](src/lib/tablas/aprobaciones.ts) |

Los archivos tienen la forma de cada tabla. Las filas viven en la base de datos y se crean con [supabase/migrations/001_primeras_tablas.sql](supabase/migrations/001_primeras_tablas.sql); el ejemplo número 13 (E-013) lo agrega [supabase/migrations/003_ejemplo_e_013.sql](supabase/migrations/003_ejemplo_e_013.sql). Todos los datos son inventados.

## Dónde está cada cosa

```
src/
  lib/
    tablas/        ← la forma de las 4 tablas
    base/          ← la conexión a Supabase (solo servidor) y la traducción de nombres de campo
    datos.ts       ← lo que el servidor lee de la base para armar las páginas
    acciones.ts    ← las 4 acciones que escriben en la base (Server Actions)
    memoria.ts     ← entrega las tablas a las pantallas y muestra lo que se está guardando
    reglas.ts      ← las reglas del brief (quién aprueba, qué falta)
    tablero.ts     ← en qué columna cae cada pedido
  app/             ← las páginas: /, /datos, /reglas, /pedido/[id], /pedido/nuevo
  components/      ← lo que se ve
```

## La base de datos

El prototipo ya está conectado a Supabase. Lo que muevas se queda aunque recargues.

- **Leer:** `src/lib/datos.ts` lee las 4 tablas en el servidor y se las pasa a las pantallas, que siguen usando `useTablas()` y `completar()`. Lo leído se guarda en caché con la etiqueta «tablas».
- **Escribir:** las 4 acciones (`decidir`, `cambiarCartera`, `marcarEnviado`, `crearPedido`) son Server Actions en `src/lib/acciones.ts`. Cada una escribe en la base y limpia la caché, así el dato nuevo se ve de una vez.
- **Los id** los pone la base (por ejemplo `E-014`, `C-014`, `A-001`). La fecha de cada decisión, también.
- **Las claves** viven solo en el servidor (`.env.local`). El navegador nunca habla directo con la base.
- **Si la base rechaza algo** (por ejemplo, decidir dos veces el mismo pedido), la pantalla muestra un mensaje claro y la tarjeta vuelve a su lugar.

Las pantallas y las reglas no cambiaron.
