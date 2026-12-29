# Heliara

Carreras arcade en 3D y pixel art que cargan al instante en el navegador. Un juego de NiniDev20.

**Estado:** 0.12, en construcción y sin publicar. Seis pistas (Costa Mangle, Selva de niebla, Ciudad de noche, Cafetales del volcán, Las esclusas y Noche de carnaval), seis carros con manejo propio, siete objetos más uno propio de cada pista y una luna que, llena, cambia la pista. También hay tres copas, contrarreloj con fantasmas y medallas, eliminación y doce retos. Una escuela de un minuto enseña a correr, las teclas y los botones se acomodan a gusto, y sale en español o en inglés. Se puede correr solo, con amigos por enlace o con gente al azar; las salas están construidas, probadas en local y apagadas.

## Correrla

```sh
bun install
bun run dev        # jugar en local
bun run build      # deja todo en dist/index.html y falla si pasa de 200 KB con gzip
bun run check      # tipos
bun test pruebas   # reglas del juego y salas en línea
bun run objeto     # las salas dentro de Durable Objects, en local
```

## Cómo está armada

- `src/nucleo/`: el juego sin dibujos (pista, manejo, rivales, carrera). A 60 pasos por segundo y siempre igual con la misma semilla. Lo usan el navegador y el servidor.
- `src/motor/`: el dibujo, con WebGL propio y sin bibliotecas. Las texturas y los modelos se pintan con código.
- `src/juego/`: une todo: cámara, controles, sonido y ajustes.
- `src/interfaz/`: las pantallas, en Svelte.
- `src/red/` y `servidor/`: las carreras en línea.
- `pruebas/` y `herramientas/`: pruebas y el banco que juega el juego compilado y le saca fotos.

El roadmap hasta venderla está en [docs/PLAN.md](docs/PLAN.md).

## Encender las carreras en línea

Está apagado a propósito y espera el visto bueno de NiniDev20. `cloudflare.config.ts` es un borrador que todavía no se ha compilado ni desplegado con `cf`. Al publicar falta también dejar la página bajo `/heliara/`, como hace Pumzaka.

## Licencia

AGPL-3.0-or-later. La letra Jersey 15 usa la licencia SIL Open Font License 1.1.
