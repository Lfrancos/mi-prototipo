# WhatsApp: Andrés aprueba respondiendo un mensaje

> **Plan status:** 🚧 construido y probado por Lorenzo de punta a punta (2026-12-10) en `feat/whatsapp-andres`. Sin merge: Lorenzo pidió guardarlo en la rama, sin pasar a `main` por ahora.

## Qué es

Mostrar en clase la mitad del flujo que Lorenzo quiere: Sandra crea en la app un pedido que le toca
a Andrés Molina; a Andrés le llega un WhatsApp con la ficha y el cupo; responde «1» (o «aprobado») y
la tarjeta cambia sola en el tablero, sin recargar. Se toma de Ferremax S09 (repositorio
`Lfrancos/ferremax-s09`, spec 0011): Baileys, un programa aparte que manda los avisos que la app deja en
la base, y el texto con la ficha. Lo nuevo frente a S09: aquí la respuesta de WhatsApp sí se lee y se
guarda (en S09 se simulaba).

## Decisiones de Lorenzo (2026-12-10, en el chat)

1. **Construir y aplicar sin pasos extra.** «Esto es un prototipo, aquí no hay nada sensible.» Claude
   puede cambiar la base (migración 004, aplicada por Claude el 2026-12-10) y tocar las áreas sensibles de
   este plan (esquema, escrituras, reglas de quién decide) sin pedir otra aprobación. Prioridad: que
   funcione lo antes posible.
2. **Los mensajes salen del celular de Lorenzo** (no hay segundo número). Se acepta el riesgo de que
   WhatsApp bloquee el número por usar una conexión no oficial.
3. **El celular de Andrés se cambia en vivo** en la pantalla «WhatsApp», para que en clase le llegue a
   quien haga de Andrés (p. ej. Fabi): «me llegó, ponme uno».
4. **El mensaje lleva el cupo**, como el de S09: valor, cupo, abiertos, cuánto le queda, plazo, cartera,
   por qué le toca y cuánto lleva.

5. **Conectar desde la pantalla** (pedido el mismo día): botón «Conectar», el QR en la pantalla «WhatsApp», «✓ Conectado» y botón «Desconectar». Migración 005.
6. **Para la demostración** (pedido el mismo día): botón «⚡ Pedido rápido para Andrés» que crea de una un pedido de ejemplo que le toca a él (y sale el WhatsApp); la tarjeta dice si el WhatsApp salió y a qué hora, y quién decidió por WhatsApp y a qué hora; el detalle trae el historial (el mensaje que salió y lo que respondió Andrés). Migración 006. También el botón «Prender WhatsApp» cuando el programa está apagado.

## Lo que Claude decidió (técnico, una línea cada una)

- La pantalla no habla con el programa: deja la orden en `whatsapp_estado.orden` y el programa la lee cada 1,5 s; el QR viaja en `whatsapp_estado.qr`. «Desconectar» cierra la sesión en WhatsApp y borra las llaves.

- El programa corre en el computador de Lorenzo (`npm run whatsapp`): Vercel no puede tener una conexión prendida todo el tiempo.
- Baileys 7.2.0 (ya estable; maneja los contactos que WhatsApp identifica con @lid), sin `printQRInTerminal`: el QR lo dibuja `qrcode` en la terminal y en `.whatsapp-qr.png`.
- Respuestas válidas: 1 / «aprob…» / «apruebo» y 2 / «rechaz…». «Sí», «ok» y «no» no cuentan, para que «no sé, déjame ver» no rechace.
- Solo se lee el chat del celular de Andrés; lo que Lorenzo escribe a otros se ignora (salvo el chat «Tú» si Andrés = su propio número).
- El pedido de la respuesta: el aviso citado; si no, el que nombre («1 E-014»); si no, el último aviso sin decisión.
- El programa vuelve a leer la base y revisa las mismas reglas del tablero antes de guardar (`sePuedePedirAAndres`).
- El tablero se refresca solo cada 4 s (`RefrescoSolo`), y el programa llama `/api/refrescar` para limpiar la caché.
- El programa escribe en la base sin pasar por `src/lib/acciones.ts`: ver D-003.
- Mensajes temporales: si el chat con Andrés los tiene, el programa manda con el mismo temporizador (si no, WhatsApp le muestra «quizás usa una versión antigua»). Lo aprende de los chats y mensajes, lo guarda en `.whatsapp-sesion/temporales.json`; si aún no lo sabe, toma el que Andrés usa por defecto.
- Pedido rápido: COP 25 M (pasa el tope de 20 M; le toca a Andrés solo por monto), 0 horas, para el cliente de ejemplo con cupo, NIT y plazo que tenga más cupo libre.
- «Prender WhatsApp» lanza el programa como proceso aparte desde la app local (`src/lib/programa-whatsapp.ts`); en Vercel no se puede y lo dice. El programa escribe en `.whatsapp.log`.
- Los avisos viajan con las tablas del tablero (`Tablas.avisos`, misma caché); el programa llama `/api/refrescar` también al mandar o fallar un aviso.

## Cómo probarlo (Lorenzo)

1. En la terminal: `npm run whatsapp` (el programa queda esperando).
2. Abrir la app, menú «WhatsApp», pulsar «Conectar WhatsApp» y escanear el QR que aparece ahí (WhatsApp › Dispositivos vinculados › Vincular un dispositivo). Debe decir «✓ Conectado». Poner el celular de quien hace de Andrés. «Desconectar» desvincula el celular.
3. «⚡ Pedido rápido para Andrés» en el tablero (o «Agregar pedido» de más de COP 20 millones). La tarjeta dice «… WhatsApp a Andrés en camino» y luego «✓ WhatsApp enviado a Andrés · hora».
4. Al celular de Andrés llega la ficha. Responder «1».
5. En unos segundos la tarjeta pasa sola a «Aprobados» con «✓ Aprobó Andrés Molina por WhatsApp · hora». El detalle trae el «Historial de WhatsApp».

## Fuera de este plan

- Avisos a Sandra, Marcela, vendedor o bodega; recordatorios; motivo escrito al decidir (S09 lo pedía).
- Tener el programa prendido en un servidor (Railway en S09).

## Phase Log

- 2026-12-10 · Construido en una sesión (Claude): migración 004 aplicada, app, programa y pruebas (`src/lib/whatsapp.test.ts`). `npm test`, `npm run lint` y `npx tsc --noEmit` pasan. Probado en local: el botón deja el aviso en la base y la pantalla se actualiza sola tras `/api/refrescar`. Falta la prueba con WhatsApp real.
- 2026-12-10 · Lorenzo lo probó de punta a punta con WhatsApp real. Pidió dejarlo en la rama, sin merge a `main`.
- 2026-12-10 · Lorenzo vio «Este mensaje no desaparecerá» en el chat de Andrés (mensajes temporales activos). El programa ahora manda con el temporizador del chat.
