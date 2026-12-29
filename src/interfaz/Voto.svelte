<script lang="ts">
	// Votar la próxima pista. Los cuadritos son los votos que lleva cada una.
	import { T } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { pistaDe } from '../nucleo/mapas';
	let { j }: { j: Juego } = $props();
	const s = $derived(j.sala), mio = $derived(s?.gente.find((g) => g.yo)?.voto ?? -1);
</script>

{#if s && !s.corriendo && s.opciones.length > 1}<div class="voto"><p>{T('Voten la pista')}</p>
	<ul>{#each s.opciones as id, i (id)}<li><button class={{ si: mio === i }} aria-pressed={mio === i} onclick={() => j.linea?.votar(i)}><span>{T(pistaDe(id).datos.nombre)}</span><i>{#each s.gente.filter((g) => g.voto === i) as g (g.id)}<u class={{ yo: g.yo }}></u>{/each}</i></button></li>{/each}</ul></div>{/if}

<style>
	p { font-size: 20px; margin-bottom: 5px; } ul { list-style: none; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } button { width: 100%; min-height: 48px; padding: 3px 10px 5px; background: var(--tinta); color: var(--crema); text-align: left; font-size: 19px; line-height: 1; display: flex; align-items: center; justify-content: space-between; gap: 6px; } .si { background: var(--mar); } i { display: flex; flex-wrap: wrap; gap: 3px; max-width: 42px; } u { width: 11px; height: 11px; background: var(--crema); } .yo { background: var(--sol); }
</style>
