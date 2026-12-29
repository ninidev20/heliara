<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import MasJuegos from './MasJuegos.svelte';
	let { j }: { j: Juego } = $props();
</script>

<div class="fin"><div class="tabla">
	<h2 class="borde">{T('¡Ya sabes correr!')}</h2>
	<p>{T('Eso es todo lo que hace falta. Lo demás es practicar las curvas.')}</p>
	<div class="botones"><!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" onclick={() => j.correr()}>{T('Mi primera carrera')}</button><button class="pieza" data-volver onclick={() => j.salir()}>{T('Menú')}</button><MasJuegos {j} callado /></div>
</div></div>

<style>
	.fin { position: fixed; inset: 0; display: flex; align-items: center; padding: var(--a) var(--d) var(--b) calc(var(--i) + 3vw); } .tabla { width: min(470px, 100%); }
	h2 { font-weight: 400; font-size: clamp(46px, 9vmin, 84px); line-height: .85; color: var(--sol); margin-bottom: 18px; } p { background: #2c2240e0; padding: 12px 18px 14px; font-size: 23px; }
	.botones { display: flex; flex-wrap: wrap; gap: 18px; margin: 22px 4px 6px; } .sol { font-size: 30px; min-height: 60px; padding-inline: 28px; }
	@media (max-aspect-ratio: 1/1) { .fin { justify-content: center; align-items: flex-end; } }
</style>
