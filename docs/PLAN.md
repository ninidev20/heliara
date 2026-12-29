# Heliara: roadmap hasta venderla

Carreras arcade en 3D y pixel art, con animales de por aquí en carros hechos con lo que había en la casa. Se juega en el navegador, con teclado, dedos o control. Demo gratis y un solo pago de US$4.99 que desbloquea todo.

**Lo que la hace distinta:** la pista cambia mientras corres. En la última vuelta cae el sol y se abre otro camino. Y si derrapas bien, llenas la luna y puedes cambiarla antes que nadie.

## Por qué vale 4.99

Una demo dice si el juego gusta. Lo que se paga es todo esto, terminado, sin anuncios, sin compras adentro y sin DLC pendiente:

| | Demo gratis | Juego completo |
|---|---|---|
| Pistas | Costa Mangle | 6, cada una con su cambio y su atajo |
| Pilotos | Rita | 6 |
| Carros | El Raspao | 6, con manejo y maña propios |
| Pinturas | De fábrica | 12, que se ganan jugando |
| Objetos | Los 7 y el de Costa Mangle | Los 7, más uno propio de cada pista |
| Modos | Carrera | Carrera, copas, contrarreloj con fantasma, eliminación y retos |
| Con gente | Costa Mangle, con amigos o desconocidos | Todas las pistas |
| Horas (estimado, por medir) | Media hora | De 6 a 10 solo, y lo que quieran con amigos |

**Terminada** quiere decir que está todo lo de esta tabla y que nada se cae. No necesita seguir creciendo para valer lo que cuesta.

## Decidido

- Se llama Heliara. 3D con pixel art. Seis mapas, seis pilotos y seis carros. Rivales del juego, amigos y desconocidos.
- Con objetos que se consiguen en el camino, para más caos y risas con amigos.
- Demo gratis con un mapa, un personaje, un vehículo y carreras ilimitadas. Pago único.
- En línea con Durable Objects de Cloudflare.
- Carga al instante: menos de 200 KB en el primer viaje. Lo que no hace falta para empezar llega después.
- Identidad propia, sin personajes, pistas ni nombres de otras marcas.
- Cobrar espera el visto bueno de NiniDev20. Publicar la demo con salas ya lo tiene; una vez conectada, cada fusión a `main` se publica sola.

### Decisiones de diseño tomadas en el camino

Son del desarrollo, no de NiniDev20, y se cambian si al jugar no gustan:

- **El piloto es apariencia; el carro es el que cambia el manejo.** Así nadie pierde por escoger al animal que le gusta.
- **Los seis carros están parejos.** Se midió con cientos de carreras entre rivales y una prueba lo vigila.
- **La luna llena cambia la pista.** Crece al soltar derrapes. Llena, se gasta al pasar por el arco de la luna. Si la pista ya cambió, da un empujón. La idea de provocar cambios en la pista viene de Split/Second.
- **La demo juega en línea** en Costa Mangle, para que siempre haya gente en el lobby.
- **Las pinturas se ganan, no se venden.**
- De otros juegos se toma la idea, nunca los objetos ni los nombres: guardar dos objetos y mandarlos adelante o atrás (Blur), juntar frutas para potenciarlos (Crash Team Racing).

## El contenido

### Las seis pistas

| Pista | Cómo es | Qué cambia con la luna y en la última vuelta | Objeto propio |
|---|---|---|---|
| Costa Mangle ✅ | Pueblo de playa, loma y laguna | Baja la marea y se abre la laguna | Cangrejo: se te sube al volante |
| Selva de niebla | Cerro, río y puentes colgantes | Se cierra la niebla y las luciérnagas marcan un sendero | Hormigas arrieras: se llevan los mangos |
| Ciudad de noche | Avenidas, mercado y techos | Cae el aguacero y se corre por los techos | Paraguas: salta y planea |
| Cafetales del volcán | Bajadas largas y secaderos | La ceniza cierra la bajada y abre el túnel del beneficio | Saco de café: rueda cuesta abajo |
| Las esclusas | Barcos, grúas y contenedores | Se llena la esclusa y se cruza por encima de un barco | Remolcador: jala al de adelante |
| Noche de carnaval | La pista final, entre carrozas | Salen los culecos y el camino cambia por donde pasan | Culeco: moja a todo el que pase |

### Los carros

| Carro | Su maña | En qué paga |
|---|---|---|
| El Raspao | Sale con más de medio tanque | Parejo en todo: es el de la demo |
| El Cayuco | Fuera de la pista casi no se frena | Es liviano |
| La Chivita | En los choques mueve a los demás | Arranca lento y dobla poco |
| La Nevera | Los golpes y la lluvia le duran la mitad | Es la de menos tope |
| La Paila | Sus derrapes la lanzan más lejos | Si no derrapas, no luce |
| El Huacal | Cada mango le llena el doble | Todos la empujan |

### Los objetos

Salen de piñatas. Se guardan dos. Con diez mangos, el próximo sale **cargado**.

| Objeto | Qué hace | Cargado |
|---|---|---|
| Raspadura | Sales disparado | Dura casi el doble |
| Bola de raspao | Rueda, rebota y tumba, adelante o atrás | Salen tres |
| Concolón | Pega al que lo pisa | Tapa todo el ancho |
| Talingo | Le roba el objeto al de adelante | Salen dos |
| Sombrero pintao | Cubre de un golpe | Cubre de dos |
| Aguacero | Moja y frena a los de adelante | Dura más |
| Diablo rojo | Te vuelves bus y tumbas al que toques | Dura más |

Lo que toca depende de los metros que te lleva el primero. Ninguno busca al primero y después de un golpe hay unos segundos de calma.

## Etapas

Cada una termina con una versión que se juega, con sus pruebas pasando, y se fusiona sola. Si algo no se siente bien al jugarla, se arregla antes de seguir.

### ✅ 0.1 · Una pista que se siente bien
Motor propio, Costa Mangle, derrape, turbo, cinco rivales, final y revancha. Salas en línea construidas y apagadas.

### ✅ 0.2 · Objetos
Siete objetos para ti y para los rivales, con ayuda a quien va atrás.

### ✅ 0.3 · Garaje y luna
**Entra:** escoger piloto, carro y pintura; seis carros con maña; seis pinturas que se ganan; la luna, su arco y la marea que baja antes de tiempo.
**Está lista cuando:** ningún carro gana de más, los rivales también usan la luna y las salas la entienden.

### ✅ 0.4 · Selva de niebla
**Entra:** la segunda pista completa, con su niebla y su sendero; escoger pista en el menú; que cada pista cargue lo suyo sin alargar la entrada; música propia por pista; las hormigas arrieras y, en Costa Mangle, el cangrejo.
**Está lista cuando:** se corre entera en teléfono y computadora sin quitar cuadros frente a Costa Mangle, y la primera carga sigue bajo 200 KB.

### ✅ 0.5 · Contrarreloj y medallas
**Entra:** correr solo contra tu fantasma y contra tres fantasmas del juego (bronce, plata y oro) por pista, de uno en uno: sale el de la próxima medalla que falta; la mejor vuelta de cada carro; pantalla de récords.
**Está lista cuando:** el fantasma repite tu carrera exacta y la medalla de oro cuesta, pero sale.

### ✅ 0.6 · Ciudad de noche
**Entra:** la tercera pista: de noche, con bahía, viaducto, casco viejo y mercado; se va la luz y se abre el portón del mercado; el piso mojado resbala, pero el derrape carga más rápido; el paraguas, que te deja planear.
**Está lista cuando:** se distingue la pista de noche en un teléfono con poco brillo.

### ✅ 0.7 · Copas
**Entra:** la primera copa, de tres pistas, con puntos, podio y celebración; rivales con carácter (Toño juega sucio, Chela no perdona, Bolo se confía, Lalo despierta al final, Yuya vive derrapando y Rita va pareja); seis pinturas más. Las otras dos copas entraron en la 0.10.
**Está lista cuando:** una copa se puede dejar a medias y seguir otro día.

### ✅ 0.8 · Cafetales del volcán
**Entra:** la cuarta pista: se sube entre cafetales hasta la falda del volcán y se baja con tres saltos. Cuando el volcán despierta cae ceniza y toda la vuelta resbala, aunque el derrape carga más rápido, y se abre una zanja con lava a los lados. Su objeto es el saco de café, que riega granos: quien los pisa patina.

### ✅ 0.9 · Las esclusas
**Entra:** la quinta pista: muelle, patio de contenedores y un puente alto sobre el canal. Dos grúas cargan contenedores que van y vienen a la altura del carro: hay que pasar por el otro lado. Cuando la esclusa se llena, el barco sube con el agua y su cubierta es el atajo. Su objeto es el remolcador, que te engancha al de adelante: tú aceleras y él frena.

### ✅ 0.10 · Noche de carnaval y los otros modos
**Entra:** la sexta pista, con la calle pasando por la boca de un diablico, cinco carrozas que se meten a la pista cuando sale el desfile y la plaza como atajo; el culeco, que moja y empuja a quien tengas cerca; eliminación (cada 25 segundos sale el último); doce retos cortos, dos por pista, con medallas; y dos copas más, una de ellas con las seis pistas.
**Está lista cuando:** las seis pistas tienen un cambio distinto de verdad y todas se ganan con cualquier carro. El oro de contrarreloj sale con los seis carros en las seis pistas.

### 🟡 0.11 · Con gente de verdad (lista, por publicar)
**Pedido de NiniDev20 (28 de diciembre de 2026):** que se pueda jugar solo, con amigos o con gente al azar, como en Pumzaka.
**Entra:** encender las salas, con visto bueno; amigos por enlace, lobby de desconocidos, escoger pista por votación, gestos rápidos sin chat escrito, reconexión si se cae la señal.
**Está lista cuando:** dos aparatos reales en redes distintas terminan cinco carreras seguidas viendo lo mismo, y hay un aviso claro si se acaba el cupo gratis del día.
**Cómo quedó:** el menú pregunta con quién corres. Con amigos se entra por enlace o código y se vota entre todas las pistas; con gente se vota entre tres. Hay seis gestos y ningún chat escrito, y se pueden esconder. A quien pierde la señal se le guarda el puesto 20 segundos y un rival maneja su carro mientras tanto. Todo esto son decisiones propuestas, salvo jugar solo, con amigos o con gente, que lo pidió NiniDev20.
**Lo que aguanta el cupo gratis de Cloudflare, calculado:** cada persona manda unos 16 mensajes por segundo y cada 20 cuentan como una solicitud. Una carrera de seis personas gasta unas 500 de las 100 000 del día, así que alcanza para unas 200 carreras llenas o unas 600 de a dos. Se renueva a las 7 de la noche, hora de Panamá.
**Visto bueno:** NiniDev20 dijo que sí a publicarla el 29 de diciembre de 2026. Sale la demo con las salas encendidas; el cobro sigue apagado.
**Falta:** conectarla en Cloudflare ([pasos](PUBLICAR.md)) y probar con dos aparatos reales en redes distintas.

### ✅ 0.12 · Que se sienta terminada
**Entra:**
- Tutorial de un minuto que se juega, no que se lee.
- Sonido y música revisados de oído, con mezcla por pista y volumen aparte.
- Opciones: cambiar teclas, tamaño y lado de los botones táctiles, menos movimiento de cámara, colores para daltonismo.
- Rendimiento medido en un teléfono modesto y en una computadora sin tarjeta de video: 60 cuadros como meta y 30 como piso.
- Firefox, Chrome, Safari, y control de consola.
- Inglés completo, escogido solo según el navegador.

**Está lista cuando:** alguien que nunca la vio termina su primera carrera sin ayuda.
**Falta, con gente y aparatos de verdad:** revisar el sonido de oído, medir un teléfono modesto, probar un control en la mano y ver a alguien nuevo terminar su primera carrera.

### 🟡 0.13 · Cuenta y compra (construida y apagada)
**Ya está:** la demo sabe qué deja correr; el avance se guarda en la cuenta y en el aparato; la compra abre el juego, se recupera en otro aparato y una devolución lo cierra; las salas le preguntan a la cuenta quién compró. Detalles en [CUENTA.md](CUENTA.md). Se probó con el código real de la cuenta y pagos simulados, sin tienda ni dinero.
**En vivo desde la 0.13.0**, sin vender nada. **0.13.1:** rivales más parejos con la gente: en Tranquilo y Normal cada uno corre a un paso distinto, quién es el más rápido cambia en cada carrera y, si te fue mal, el final ofrece rivales más suaves. Lo mide `pruebas/justo.test.ts` con una persona fingida. **0.13.2:** «Iniciar sesión» a la vista en el menú. **0.13.3:** se llega a los demás juegos: «Más juegos» con el logo en el menú y al terminar, y «Salir a NiniDev20» en la pausa, que pregunta antes si se pierde una carrera o una sala. **0.13.4:** si alguien no arranca, quien sale justo detrás se le resbala por un lado en vez de quedarse trancado.
**Falta:** regalar una copia y una compra de prueba de verdad. Que baste con que un amigo compre para correr juntos en las seis pistas es una idea sin decidir: hoy todos lo necesitan.
**Entra:** entrar con la cuenta NiniDev20, guardar el avance en la cuenta y en el aparato, desbloquear con la compra, regalar una copia, recuperar la compra en otro aparato. El pago va por la misma tienda que Noctara.
**Está lista cuando:** una compra de prueba desbloquea, se recupera en otro aparato y nadie sin compra pasa de la demo. Queda apagado hasta el visto bueno.

### 1.0 · A la venta
**Entra:** página de venta con el juego jugable arriba, capturas y preguntas; política de compra clara (ventas finales, salvo lo que la ley exija); reel vertical; ficha en la sala de juegos; prueba final con jugadores de verdad.
**Está lista cuando:** NiniDev20 da el visto bueno para publicar y cobrar.

## Lo que se cuida en todas las etapas

- **Peso:** la primera carga no pasa de 200 KB con gzip. La construcción falla si se pasa.
- **Reglas:** mismas reglas para ti, los rivales y el servidor, y la misma semilla da la misma carrera.
- **Justicia:** quien va atrás tiene chance, sin castigar al primero. Se mide en cada etapa.
- **Aparatos:** cada pantalla se revisa a 320, 390, 844 y 1280 de ancho.
- **Honestidad:** lo que no se ha probado en un aparato real se dice.

## Medidas de hoy (0.12)

- Primera carga: 160 KB con gzip, con las seis pistas y los dos idiomas adentro.
- La revisión de GitHub abre el juego compilado en Chromium, Firefox y WebKit: menús, escuela, carrera y opciones, en computadora y en tres tamaños de teléfono, sin errores ni botones montados.
- En esas máquinas, que no tienen tarjeta de video, se puede jugar entre 0,5 y 1,5 segundos después de abrir.
- Contrarreloj: un fantasma guardado pesa 14 KB en el aparato y se aparta de tu recorrido 5 cm como mucho. El oro pide 1:28 en Costa Mangle y 1:54 en Selva de niebla; a todo dar, un piloto del juego lo logra con los seis carros por entre medio segundo y tres segundos. Falta ver cuánto le cuesta a una persona.
- En 20 copas entre rivales, los pilotos quedan en promedio entre el lugar 2,6 y el 4,4. Quien recién aprende y no derrapa termina de segundo o tercero en Tranquilo.
- Noche de carnaval: 1007 metros, y la plaza ahorra 87. Carrera de unos 1:42.
- Los tiempos de los retos salen de pilotos del juego; falta ver cuánto le cuestan a una persona.
- Las esclusas: 1010 metros y un barco que ahorra 86. Carrera de unos 1:45.
- Cafetales del volcán: 1090 metros, tres saltos y una zanja que ahorra 81 metros. Carrera de unos 1:50.
- Ciudad de noche: 1113 metros, y su atajo ahorra 69. Con la ciudad apagada, la calle se marca con ojos de gato, velas y los faros del carro. Falta verla en un teléfono con poco brillo.
- Selva de niebla: 1091 metros contra 905 de Costa Mangle; una carrera dura cerca de dos minutos. Su atajo ahorra 68 metros y el de Costa Mangle, 41. En las dos, alguien abre el atajo con la luna casi una vez por carrera.
- La selva dibuja cerca de 20 por ciento más triángulos que la costa. Falta medir los cuadros en un teléfono real.
- En 72 carreras entre rivales, los seis carros quedan en promedio entre el puesto 3,3 y el 3,7. Alguien baja la marea antes de tiempo casi una vez por carrera.
- El último de la primera vuelta terminó en promedio en el puesto 3,7 con objetos y en el 4,5 sin ellos (medido en 0.2).
- Sin probar: teléfono real, control, sonido de oído y dos aparatos en línea.

## En línea, con números

- Una sala es un Durable Object para seis personas. Los puestos vacíos los llenan rivales del juego.
- Cada quien mueve su propio carro sin esperar a la red. La sala revisa velocidad, bordes y orden de la pista, decide los objetos y es la que baja la marea.
- Con el plan gratis de Cloudflare alcanza, **por cálculo y no por prueba**, para unas 200 carreras de seis personas al día, compartidas con Pumzaka. Pasado el límite, lo en línea deja de conectar hasta el día siguiente; contra rivales sigue igual.
- Límites leídos el 28 de diciembre de 2026 en https://developers.cloudflare.com/durable-objects/platform/pricing/
