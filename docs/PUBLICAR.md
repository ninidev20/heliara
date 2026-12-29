# Publicar en ninidev20.dev/heliara

Sale la demo: Costa Mangle a solas, con amigos por enlace o con gente al azar. Lo demás se mira con candado y dice «Muy pronto», sin precio.

En la cuenta de Cloudflare de NiniDev20, **Workers & Pages → Create → Import a repository**, y elegir `ninidev20/heliara`:

| Campo | Valor |
|---|---|
| Nombre del Worker | `heliara` |
| Rama de producción | `main` |
| Build command | `bun run build:cf` |
| Deploy command | `bunx cf deploy --prebuilt` |

`--prebuilt` sube justo lo que armó `build:cf`. Sin eso, `cf deploy` compila otra vez en modo normal; hoy igual sale la demo, porque reusa lo de `build:cf`, pero no hay que depender de eso.

No lleva secretos ni variables: las rutas, las salas y lo que trae la demo están en `cloudflare.config.ts`. Desde ahí, **cada fusión a `main` se publica sola**. Al publicar se cortan las salas abiertas; quien iba corriendo sigue contra rivales del juego.

## Revisar al terminar

1. Que abra `ninidev20.dev/heliara` y se corra a solas.
2. Que `ninidev20.dev/heliara/linea/estado` diga «bien».
3. Con amigos: hacer una sala y entrar con el enlace desde otro aparato, en otra red.
4. Con gente: dos aparatos que busquen a la vez caen en la misma carrera.

## Otras versiones

`build:cf` arma `nube-linea`. Para sacar otra se cambia el modo ahí:

- `nube`: la demo con las salas apagadas.
- `nube-completa`: las seis pistas para todo el mundo, con salas.

`bun run nube`, `nube:linea` y `nube:completa` ensayan cada una sin subir nada.
