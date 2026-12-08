# mi-prototipo

Lee [BRIEF.md](BRIEF.md) antes de hacer cualquier cambio. Es el contexto de este proyecto.

- Los datos de ejemplo viven en 4 tablas en `src/lib/tablas/` (usuarios, clientes, pedidos, aprobaciones) y se marcan en pantalla como «datos de ejemplo».
- Los cambios viven en la memoria de la página (`src/lib/memoria.ts`): al recargar, todo vuelve al inicio. Es a propósito: muestra que es un prototipo. Sin base de datos, sin localStorage, sin escribir archivos en el servidor y sin sistemas externos.
- Un dato vive en una sola tabla. Para juntar tablas se usa `completar()` en `src/lib/tablas/index.ts`.
- No inventes reglas que el brief no trae. Lo que falte se muestra en pantalla como pendiente.
