# Tablero de crédito · Ferremax (prototipo)

Un tablero para aprobar pedidos a crédito. Muestra quién tiene que aprobar cada pedido, en qué paso va y por qué.

**Es un prototipo.** No tiene base de datos. Puedes mover tarjetas, aprobar, rechazar y crear pedidos, pero **si recargas la página, todo vuelve al inicio**. Es a propósito.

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
git fetch original tag sesion-1
git switch -c mi-trabajo sesion-1
git push -u origin mi-trabajo
```

Trabajas en tu rama `mi-trabajo`.

### 3. Ábrelo

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. `npm install` solo se hace la primera vez.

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

Todos los datos son inventados.

## Dónde está cada cosa

```
src/
  lib/
    tablas/        ← las 4 tablas, con datos de ejemplo
    memoria.ts     ← donde viven los cambios mientras la página está abierta
    datos.ts       ← lo que el servidor lee para armar las páginas
    reglas.ts      ← las reglas del brief (quién aprueba, qué falta)
    tablero.ts     ← en qué columna cae cada pedido
  app/             ← las páginas: /, /datos, /reglas, /pedido/[id], /pedido/nuevo
  components/      ← lo que se ve
```

## Cuando llegue la base de datos

Solo cambian dos archivos:

- `src/lib/memoria.ts`: cada acción (aprobar, crear pedido…) escribe en la base de datos en vez de en la memoria.
- `src/lib/datos.ts`: lee de la base de datos en vez de los archivos de ejemplo.

Las tablas ya tienen la forma que tendrán en la base de datos. Las pantallas y las reglas no cambian. Ahí, lo que muevas se queda aunque recargues.
