<script lang="ts">
	// Seis gestos y nada más: aquí no se escribe, para que jugar con desconocidos sea tranquilo.
	import { T } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { GESTOS } from '../red/cable';
	let { j, listo }: { j: Juego; listo?: () => void } = $props();
</script>

<div class="gestos" role="group" aria-label={T('Gestos')}>{#each GESTOS as g, i (g)}<button onclick={() => { j.linea?.gesto(i); listo?.(); }}>{T(g)}</button>{/each}</div>

<style>.gestos { display: flex; flex-wrap: wrap; gap: 6px; } button { min-height: 44px; padding: 3px 11px 5px; background: var(--crema); color: var(--tinta); border: 4px solid var(--tinta); font-size: 19px; } button:active { background: var(--sol); }</style>
