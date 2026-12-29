# La cuenta y la compra

Las dos viven en `ninidev20.dev/cuenta` (repo `ninidev20.dev`), igual que las de Noctara. Aquí solo se le pregunta quién juega y se le guarda el avance. **Vender está apagado:** mientras Heliara no esté en el catálogo de allá, el panel dice «Muy pronto», sin precio.

## Qué hace el juego

| Archivo | Qué hace |
|---|---|
| `src/juego/cuenta.svelte.ts` | Pregunta quién es, si compró y a cuánto se vende. Guarda el avance |
| `src/juego/avance.ts` | Qué viaja y cómo se juntan dos aparatos sin perder ni contar doble |
| `src/juego/acceso.svelte.ts` | Qué se puede correr. Sin señal le cree 30 días a la última respuesta |
| `servidor/obrero.ts` | En las salas, le pregunta a la cuenta si quien entra compró. Al navegador no le cree |

- Viajan marcas, tiempos con su fantasma, medallas, copas, lo que abre las pinturas y con qué corres. El sonido, las teclas y el idioma son de cada aparato.
- Si entra otra persona en el mismo aparato, ve su avance y no el de antes.
- Con gente, quien compró cae con otros que compraron y corren en las seis pistas; si no hay nadie ahí, va donde haya gente. En una sala con alguien de la demo se corre en Costa Mangle.
- El código es abierto, así que alguien podría quitar el candado para correr a solas. Se vende la comodidad y el apoyo, no un cerrojo.

## Encenderla, con visto bueno de NiniDev20

1. En la tienda: un paquete para Heliara, de un solo cobro.
2. En el repo `ninidev20.dev`, `src/lib/cuenta/catalogo.ts`: agregar `heliara` con `jugar: '/heliara/'`. Con eso ya se guarda el avance. Para vender va también `venta`, con el número del paquete; con `pronto: true` se ve en la biblioteca y no se cobra.
3. Una compra de prueba, abrirla en otro aparato, devolverla y ver que se cierra.

**Falta:** regalar una copia. Le toca a la tienda, para que sirva en todos los juegos.
