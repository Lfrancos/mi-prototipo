BRIEF PARA CLAUDE CODE
Prototipo: bandeja de aprobación de crédito de Ferremax

Todo lo que dice «SUPUESTO» no está escrito en los documentos de la empresa:
es una decisión provisional para poder construir. No lo trates como regla.

1. EL NEGOCIO EN TRES LÍNEAS
- Ferremax S.A.S. es una empresa ficticia de un curso. Distribuye materiales
  eléctricos y repuestos industriales, con bodega en Bogotá, Medellín y Cali.
- El 83% de sus pedidos es a crédito. Un pedido pasa por: el vendedor lo toma,
  se aprueba el crédito, bodega lo alista, se despacha y se entrega.
- Su fuga de dinero más grande son los pedidos grandes a crédito que el cliente
  cancela; el motivo más registrado es la demora en la aprobación de crédito.
(Fuentes: «Quiénes somos», «Fugas de dinero».)

2. EL USUARIO Y EL PROBLEMA
- Usuario: Sandra Beltrán, de Administración y cartera. Aprueba el crédito de
  pedidos hasta COP 20 millones y confirma si un cliente tiene facturas
  vencidas. (Fuente: «Equipo y responsabilidades».)
- Qué necesita: que toda solicitud tenga respuesta en 24 horas y que cada
  pedido llegue a quien le toca aprobarlo.
- Problema: los pedidos de más de COP 20 millones esperaban 148 horas la
  aprobación, y el 36% de los pedidos de hasta COP 20 millones pasaba por la
  bandeja del gerente sin ser suyos. (Fuente: «Flujo del pedido a crédito».)
- SUPUESTO: Sandra es «quien revisa la bandeja». La política no da el nombre.

3. EL RECORRIDO (uno solo)
Sandra abre la bandeja. Ve los pedidos pendientes ordenados, con a quién le
toca cada uno, cuántas horas lleva y qué hay que hacer. Toma el primer pedido
que le toca a ella y lo aprueba o lo rechaza. El aprobado sale de la bandeja y
aparece en la cola de alistamiento de su sede.

Tabla «¿Quién decide?»
(Regla = siempre da lo mismo. IA = interpreta. Persona = aprueba.)

 #  Paso                                         Decide    De dónde sale
 1  Entra a la bandeja el pedido a crédito con   Regla     Skill revisar-
    solicitud, sin aprobación y sin cancelar                aprobaciones-credito
 2  Si al cliente le falta cupo o NIT: ni se     Regla     Política de aprobación
    aprueba ni se rechaza; se pide el dato al               de crédito. Quién lo
    vendedor                                                pide: SIN REGLA ESCRITA
 3  Excepción «se pasa del cupo»                 Regla     Política de aprobación
                                                            de crédito
 4  Excepción «sin plazo»                        Regla     Política de aprobación
                                                            de crédito
 5  Excepción «cartera vencida»                  Persona   Política de aprobación
    (la confirma Sandra Beltrán)                            de crédito
 6  A quién le toca aprobar                      Regla     Política de aprobación
                                                            de crédito
 7  Orden de la bandeja                          Regla     Política de aprobación
                                                            de crédito (Propuesta
                                                            sin confirmar)
 8  Marcar el pedido que pasó 24 horas, y el     Regla     Política de aprobación
    de más de COP 20 millones que pasó 48                   de crédito
 9  Redactar el borrador del mensaje para        IA        SIN REGLA ESCRITA
    quien debe aprobar                                      (SUPUESTO)
10  Enviar el mensaje; a las 48 horas, llamar    Persona   Política de aprobación
    al gerente y avisarle al vendedor                       de crédito
11  Aprobar o rechazar                           Persona   Política de aprobación
                                                            de crédito. Criterio
                                                            para rechazar: SIN
                                                            REGLA ESCRITA
12  El pedido aprobado entra a la cola de        Regla     Cola de alistamiento
    alistamiento de su sede                                 en bodega
13  Qué pasa con el pedido rechazado             —         SIN REGLA ESCRITA

En pantalla, cada paso muestra quién lo decide con una forma, no con un color:
■ Regla, ◆ IA, ● Humano. (Fuente: «Design system».)

4. LAS REGLAS ESCRITAS QUE APLICAN
De «Política de aprobación de crédito»:
- Hasta COP 20 millones aprueba Marcela Ríos o Sandra Beltrán, la que esté.
- Más de COP 20 millones aprueba Andrés Molina. Un pedido grande es el que
  pasa ese tope. Un pedido de COP 20 millones exactos es «hasta».
- Van a Andrés Molina sin importar el monto:
  a) Se pasa del cupo: el pedido, sumado a los otros pedidos a crédito
     abiertos del cliente, supera su cupo. Un pedido está abierto cuando no se
     ha entregado ni se ha cancelado.
  b) Cartera vencida: el cliente tiene facturas vencidas. Lo confirma Sandra
     Beltrán.
  c) Sin plazo: el cliente no tiene plazo de crédito en el maestro de clientes.
- Toda solicitud se responde en 24 horas.
- A las 24 horas sin respuesta, quien revisa la bandeja le escribe al que
  debe aprobar.
- A las 48 horas, si el pedido vale más de COP 20 millones, se llama a Andrés
  Molina y se le avisa al vendedor.
- Orden de la bandeja: primero los pedidos que le tocan a Andrés Molina;
  después, los que más llevan esperando.
- Si el cliente no tiene cupo o NIT en el maestro, el pedido no se aprueba ni
  se rechaza. Se le pide el dato al vendedor.
- Aprobar solo lo hace una persona. Ningún sistema aprueba, rechaza ni cambia
  un cupo.
De «Cola de alistamiento en bodega»:
- Entran a la cola los pedidos a crédito ya aprobados que no se han
  despachado ni cancelado. Cada sede tiene su propia cola.
- La fecha comprometida es la fecha del pedido más 72 horas.
Regla nueva del caso (NO sale de «Política de aprobación de crédito» ni de
ningún otro documento de la empresa; la decidió Lorenzo Franco Serna, dueño
del caso, el 2026-12-09):
- Marca de 3 días: toda solicitud sin decisión que cumple 72 horas esperando
  se resalta en el tablero. Con 72 horas exactas ya se resalta; con 71, no.
- Aplica a todas las que siguen esperando: las que le tocan a Andrés Molina,
  las que le tocan a Sandra Beltrán o Marcela Ríos y las que tienen un dato
  faltante. Un pedido aprobado o rechazado nunca se resalta.
- Solo marca. No cambia qué hay que hacer (siguen las reglas de 24 y 48
  horas), ni el orden de la bandeja, ni a quién le toca aprobar.
- No es la «fecha comprometida» de la cola de alistamiento (fecha del pedido
  más 72 horas). Esa habla de la entrega de un pedido ya aprobado; esta
  marca cuenta las horas que una solicitud lleva sin decisión.
Segunda decisión del caso (NO sale de ningún documento de la empresa; la
decidió Lorenzo Franco Serna el 2026-12-10, plan docs/plans/whatsapp-andres.md):
- Andrés Molina decide por WhatsApp. Cuando un pedido le toca a él (al
  crearlo, o cuando Sandra lo pide desde el detalle), le llega un WhatsApp
  con la ficha del pedido y el cupo. Responde 1 para aprobar o 2 para
  rechazar. La decisión queda a nombre de Andrés, «por WhatsApp».
- Sigue valiendo «aprobar solo lo hace una persona»: el sistema solo anota
  lo que Andrés respondió, y antes revisa que el pedido le toque a él y
  siga sin decisión.
- El mensaje sale del celular de Lorenzo. El celular de Andrés se cambia en
  la pantalla «WhatsApp» (en clase, el de quien hace de Andrés).
Tercera decisión del caso (NO sale de ningún documento de la empresa; la
decidió Lorenzo Franco Serna el 2026-12-10, plan docs/plans/orden-bodega.md):
- La cola de alistamiento de cada sede se ordena sola: vencidos primero;
  después por fecha comprometida (fecha del pedido + 72 horas), la más
  cercana primero; el mismo día, primero el de mayor valor.
- La herramienta solo ordena. Alistar y despachar lo hace Nelson.
De «Design system» (solo lo necesario para la pantalla):
- Un estado nunca va solo en color: símbolo y palabra («! Vencido»,
  «✓ Aprobado»). «Rechazado» va en negro, no en rojo.
- El amarillo suave (#FBF6C2) marca solo la fila que le toca a quien mira.
- Colores: fondo #FAFAF7, tarjetas #FFFFFF, texto #141413, vencido #B3261E
  sobre #F9E2DF, aviso #A8520C sobre #FBEBDD, aprobado #1B7340 sobre #E3F1E8.
- Letra: Schibsted Grotesk (si no, Arial); cifras y números de pedido en
  Geist Mono (si no, Consolas). Esquinas de 4 px.

5. ROLES Y ESTADOS
Roles (nombres ficticios del caso):
- Sandra Beltrán, Administración y cartera: la única persona que usa el
  prototipo. Aprueba hasta COP 20 millones y confirma la cartera vencida.
- Marcela Ríos, jefa de operaciones: también aprueba hasta COP 20 millones.
  Solo aparece como nombre.
- Andrés Molina, gerente general: aprueba más de COP 20 millones y las
  excepciones. Solo aparece como nombre; Sandra no puede aprobar por él.
- Vendedor asignado: a quien se le pide el dato que falta y a quien se le
  avisa a las 48 horas. Solo aparece como nombre.
Estados del pedido (SUPUESTO: los documentos no traen una lista de estados):
- Esperando aprobación · en plazo (menos de 24 horas)
- Esperando aprobación · pasó 24 horas
- Esperando aprobación · pasó 48 horas (solo más de COP 20 millones)
- Esperando aprobación · pasó 3 días (72 horas o más, cualquier monto; regla
  nueva del 2026-12-09, ver sección 4). Reemplaza en pantalla a «pasó 24
  horas» o «pasó 48 horas». En «Falta un dato» se suma a ese estado.
- Falta un dato (sin cupo o sin NIT)
- Aprobado → en cola de alistamiento de su sede
- Rechazado (sale de la bandeja; no pasa nada más)

6. REGISTROS DE EJEMPLO (INVENTADOS · no son datos de ninguna empresa)
Fecha de corte simulada y fija: la app calcula todo contra «horas esperando».
Valores en millones de COP. «Otros abiertos» = otros pedidos a crédito
abiertos del mismo cliente.

ID     Cliente (EJEMPLO)        Sede      Valor  Cupo  Otros    Plazo  NIT  Cartera  Horas
                                                       abiertos               vencida  esperando
E-001  Constructora Ejemplo A   Bogotá     4,2    30     5      30 d   sí   no        6
E-002  Eléctricos Ejemplo B     Medellín  12,5    40    10      30 d   sí   no       30
E-003  Minera Ejemplo C         Cali      48,0   120    20      45 d   sí   no       20
E-004  Constructora Ejemplo D   Bogotá    85,0   200    30      45 d   sí   no       52
E-005  Industria Ejemplo E      Medellín   9,0    15     8      30 d   sí   no       10
E-006  Contratista Ejemplo F    Cali       3,1    25     0      30 d   sí   sí       26
E-007  Industria Ejemplo G      Bogotá     6,8    20     0      —      sí   no        3
E-008  Contratista Ejemplo H    Medellín   7,5    —      0      30 d   sí   no       15
E-009  Constructora Ejemplo I   Cali       2,2    10     0      30 d   —    no       40
E-010  Minera Ejemplo J         Bogotá    20,0    60     0      45 d   sí   no       12
E-011  Eléctricos Ejemplo K     Medellín   1,6    10     2      30 d   sí   no       47
E-012  Industria Ejemplo L      Cali      18,0    50    30      30 d   sí   no        2
E-013  Minera Ejemplo M         Cali      32,0   100     0      45 d   sí   no       80
(E-013 se agregó el 2026-12-09 para que la marca de 3 días tenga un ejemplo.)

Resultado esperado con estos datos:
- Le tocan a Andrés Molina, en este orden: E-013 (monto; pasó 3 días: se
  resalta; como vale más de COP 20 millones y pasó 48 horas: llamarlo y
  avisar al vendedor), E-004 (monto; pasó 48 horas: llamarlo y avisar al
  vendedor), E-006 (cartera vencida; pasó 24 horas), E-003 (monto), E-005
  (9 + 8 = 17, supera el cupo de 15), E-007 (sin plazo).
- Le tocan a Sandra Beltrán o Marcela Ríos, en este orden: E-011 (pasó 24
  horas), E-002 (pasó 24 horas), E-010, E-001, E-012 (18 + 30 = 48, no supera
  el cupo de 50).
- Falta un dato: E-008 (sin cupo) y E-009 (sin NIT). No se pueden aprobar ni
  rechazar; la pantalla dice «pedir el dato al vendedor».
  SUPUESTO: van en un bloque aparte, debajo de la bandeja.
- Se resalta por la marca de 3 días: solo E-013 (80 horas). E-004, con 52
  horas, no se resalta.

7. LO QUE HACE LA PANTALLA
- Una sola pantalla: la bandeja, con tres bloques (le toca a Andrés Molina,
  le toca a Sandra o Marcela, falta un dato) y un bloque pequeño «Cola de
  alistamiento» por sede, que empieza vacío.
- Cada fila: pedido, cliente, sede, valor, horas esperando, estado, a quién
  le toca y por qué (la regla que aplicó y el documento de donde sale).
- Botones «Aprobar» y «Rechazar» solo en los pedidos que le tocan a Sandra.
  En los demás no existen.
- Sandra puede cambiar «cartera vencida» de un cliente; la bandeja se
  recalcula.
- En los pedidos que pasaron 24 horas: botón «Ver borrador del mensaje».
  SUPUESTO: el borrador es un texto de plantilla marcado «◆ IA · borrador»;
  no llama a ningún modelo ni envía nada. Sandra lo copia y marca «enviado».

8. QUÉ QUEDA POR FUERA
- Conexión a SAP, correo o cualquier sistema real. (WhatsApp entró el
  2026-12-10, solo para que Andrés decida: ver sección 4.)
- Datos reales o sensibles. (Inicio de sesión y permisos por persona
  entraron el 2026-12-10, decisión de Lorenzo: docs/plans/permisos.md.)
- Las vistas de Marcela Ríos y de los vendedores. (Andrés, bodega y un
  cliente de ejemplo tienen la suya desde el 2026-12-10.)
- Ordenar la cola de alistamiento, despachar y entregar.
- El aviso al cliente, cartera y cobro, cambios de cupo.
- Qué pasa después de un rechazo y con qué criterio se rechaza: no está
  escrito; el prototipo solo cambia el estado.

9. SUPUESTOS TÉCNICOS
- SUPUESTO: aplicación web que corre en local, con los 13 registros en un
  archivo dentro del proyecto. Sin base de datos. Usa Next.js si no hay razón
  para otra cosa.
- Los cambios viven en memoria: al recargar, vuelve al estado inicial.
- Todo en español.

10. CÓMO SE PRUEBA
Otra persona, sin ayuda y sin leer este brief, debe poder:
1. Decir cuál es el primer pedido que le toca a Sandra (E-011) y aprobarlo.
2. Ver que E-011 salió de la bandeja y apareció en la cola de Medellín.
3. Decir por qué no puede aprobar E-005 (se pasa del cupo; le toca a Andrés
   Molina).
4. Decir qué hay que hacer con E-004 (llamar a Andrés Molina y avisarle al
   vendedor) y con E-008 (pedirle el cupo al vendedor).
Pasa la prueba si lo logra en menos de cinco minutos y cada respuesta sale
de lo que dice la pantalla.
