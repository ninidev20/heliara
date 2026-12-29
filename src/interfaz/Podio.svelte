<script lang="ts">
	import { enIngles, T, terminacion } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { copaDe, posiciones } from '../nucleo/copas';
	import Medalla from './Medalla.svelte';
	import MasJuegos from './MasJuegos.svelte';
	let { j }: { j: Juego } = $props();
	const c = $derived(j.corrida), l = $derived(c ? posiciones(c) : []), yo = $derived(l.indexOf(0) + 1);
</script>

{#if c}<main>
	<header><h2 class="borde">{T(yo === 1 ? '¡Campeón!' : yo <= 3 ? '¡Al podio!' : 'Será la próxima')}</h2><p class="borde">{T('{0} · {1} puntos, {2}.º lugar', T(copaDe(c.copa).nombre), c.puntos[0], `${yo}${enIngles() ? terminacion(yo) : ''}`)}</p></header>
	<footer><ol>{#each l.slice(0, 3) as i, n (i)}<li class={{ yo: i === 0 }}><Medalla {n} lado={36} />{c.gente[i].nombre}</li>{/each}</ol>
		<!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" onclick={() => j.salir()}>{T('Listo')}</button><div><MasJuegos {j} callado /></div></footer>
</main>{/if}

<style>
	main { position: fixed; inset: 0; display: flex; flex-direction: column; justify-content: space-between; align-items: center; text-align: center; padding: var(--a) var(--d) var(--b) var(--i); pointer-events: none; } main > * { pointer-events: auto; }
	h2 { font-weight: 400; font-size: clamp(58px, 14vmin, 130px); line-height: .85; color: var(--sol); } header p { font-size: clamp(22px, 4vmin, 32px); margin-top: 12px; }
	ol { list-style: none; padding: 0; margin: 0 0 14px; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; } li { display: flex; align-items: center; gap: 8px; background: #2c2240e0; padding: 5px 14px 7px; font-size: 24px; } .yo { background: var(--sol); color: var(--tinta); }
	.sol { font-size: 30px; min-height: 56px; padding-inline: 40px; margin-bottom: 6px; }
	@media (max-height: 460px) { h2 { font-size: 50px; } header p { margin-top: 4px; } li { font-size: 19px; padding-block: 1px 3px; } ol { margin-bottom: 9px; } .sol { min-height: 44px; font-size: 24px; } }
</style>
