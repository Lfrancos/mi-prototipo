@AGENTS.md

# mi-prototipo

Lee [BRIEF.md](BRIEF.md) antes de hacer cualquier cambio. Es el contexto de este proyecto.

- Los datos de ejemplo viven en 4 tablas de la base de datos (Supabase: usuarios, clientes, pedidos, aprobaciones), creadas por `supabase/migrations/001_primeras_tablas.sql`. Sus tipos están en `src/lib/tablas/`. Se marcan en pantalla como «datos de ejemplo».
- El prototipo tiene base de datos: los cambios se guardan en Supabase y no se borran al recargar. La conexión vive solo en el servidor (`src/lib/base/`, con `server-only`); el navegador nunca habla con la base. Se lee en `src/lib/datos.ts` y se escribe con las Server Actions de `src/lib/acciones.ts`. Los nombres snake_case ↔ camelCase se traducen solo en `src/lib/base/traducir.ts`. Sin localStorage y sin otros sistemas externos.
- Un dato vive en una sola tabla. Para juntar tablas se usa `completar()` en `src/lib/tablas/index.ts`.
- No inventes reglas que el brief no trae. Lo que falte se muestra en pantalla como pendiente.
