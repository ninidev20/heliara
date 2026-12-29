<script lang="ts">
	import { enIngles, T, terminacion } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { acabada, copaDe, posiciones, PUNTOS, vaEn } from '../nucleo/copas';
	import { pistaDe } from '../nucleo/mapas';
	import { PILOTOS } from '../nucleo/pilotos';
	import MasJuegos from './MasJuegos.svelte';
	let { j }: { j: Juego } = $props();
	const c = $derived(j.corrida), copa = $derived(c ? copaDe(c.copa) : null), ya = $derived(!!c && acabada(c)), yo = $derived(c ? (c.lugares[0].at(-1) ?? 6) : 6), sigue = $derived(c && copa && !ya ? T(pistaDe(copa.mapas[vaEn(c)]).datos.nombre) : '');
</script>

{#if c && copa}<div class="fin">
	<div class="tabla">
		<h2 class="borde">{yo === 1 ? T('¡Ganaste!') : T('Llegaste {0}.º', `${yo}${enIngles() ? terminacion(yo) : ''}`)}</h2>
		<p class="marca">{ya ? T('{0}: así quedó', T(copa.nombre)) : T('{0}: carrera {1} de {2}', T(copa.nombre), vaEn(c), copa.mapas.length)}</p>
		{#if j.hud.gano}<p class="marca gano">{T('Pintura nueva en el Garaje: {0}', j.hud.gano)}</p>{/if}
		<ol>{#each posiciones(c) as i, l (i)}<li class={{ yo: i === 0 }} style:--k={l}><b>{l + 1}</b><i style:background={PILOTOS[c.gente[i].piloto].color}></i><span>{c.gente[i].nombre}</span><small>+{PUNTOS[(c.lugares[i].at(-1) ?? 6) - 1]}</small><strong>{c.puntos[i]}</strong></li>{/each}</ol>
		<div class="botones"><!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" onclick={() => (ya ? j.podio() : j.jugar())}>{ya ? T('Al podio') : T('A {0}', sigue)}</button><button data-volver class="pieza" onclick={() => j.salir()}>{ya ? T('Menú') : T('Seguir otro día')}</button><MasJuegos {j} callado /></div>
	</div>
</div>{/if}

<style>
	.fin { position: fixed; inset: 0; display: flex; align-items: center; padding: var(--a) var(--d) var(--b) calc(var(--i) + 3vw); overflow: auto; }
	.tabla { width: min(450px, 100%); margin-block: auto; } h2 { font-weight: 400; font-size: clamp(50px, 10vmin, 88px); line-height: .85; color: var(--sol); margin-bottom: 14px; }
	.marca { display: inline-block; background: var(--tinta); padding: 4px 12px 6px; margin: 0 8px 8px 0; font-size: 22px; } .gano { background: var(--mar); }
	ol { list-style: none; padding: 0; display: grid; gap: 5px; } li { display: grid; grid-template-columns: 30px 24px 1fr auto 44px; align-items: center; gap: 10px; background: #2c2240e0; padding: 5px 14px 8px; font-size: 26px; animation: entra .3s steps(6) both; animation-delay: calc(var(--k) * 60ms); } b, strong { font-weight: 400; } li b { color: var(--sol); } li i { width: 22px; height: 22px; } small { font-size: 21px; color: #b8f0d8; } strong { text-align: right; font-size: 30px; line-height: .8; } .yo { background: var(--sol); color: var(--tinta); } .yo b, .yo small { color: var(--tinta); }
	@keyframes entra { from { transform: translateX(-70px); opacity: 0; } }
	.botones { display: flex; flex-wrap: wrap; gap: 14px 18px; margin: 20px 4px 6px; } .sol { font-size: 29px; min-height: 58px; padding-inline: 26px; }
	@media (max-aspect-ratio: 1/1) { .fin { justify-content: center; align-items: flex-end; } .tabla { margin-block: auto 0; } }
	@media (max-aspect-ratio: 1/1) and (max-height: 700px) { li { font-size: 22px; padding-block: 2px 5px; } .sol { font-size: 24px; min-height: 48px; padding-inline: 18px; } .botones { margin-top: 14px; } }
	@media (max-height: 460px) { h2 { font-size: 40px; margin-bottom: 6px; } .marca { font-size: 18px; margin-bottom: 5px; padding: 2px 10px 4px; } li { font-size: 19px; padding-block: 0 3px; } ol { gap: 2px; } small { font-size: 17px; } strong { font-size: 22px; } .botones { margin-top: 10px; } .pieza { min-height: 42px; } .sol { font-size: 23px; } }
</style>
