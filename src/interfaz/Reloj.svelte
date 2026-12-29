<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { medallaDe, MEDALLAS } from '../nucleo/fantasma';
	import { CARROS, PILOTOS } from '../nucleo/pilotos';
	import Medalla from './Medalla.svelte';
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
	const p = $derived(j.pista), mio = $derived(j.tiempos), m = $derived(medallaDe(p, mio?.t));
</script>

<div class="caja" role="dialog" aria-label={T('Contrarreloj')}>
	<h2>{T('Contrarreloj')}</h2>
	<div class="gira"><button aria-label={T('Pista anterior')} disabled={j.listo !== 1} onclick={() => j.irA(j.mapa - 1)}>‹</button><b>{T(p.datos.nombre)}</b><button aria-label={T('Pista siguiente')} disabled={j.listo !== 1} onclick={() => j.irA(j.mapa + 1)}>›</button></div>
	<ul class="medallas">{#each MEDALLAS as q, i (q.nombre)}<li class={{ si: m <= i }}><Medalla n={m <= i ? i : 3} lado={46} /><span>{T(q.nombre)}</span><time>{reloj(p.datos.medallas[i])}</time></li>{/each}</ul>
	{#if mio}<p class="mio">{T('Tu mejor tiempo:')} <b>{reloj(mio.t)}</b></p>
		<p class="sub">{T('Mejor vuelta con cada carro')}</p>
		<ul class="carros">{#each CARROS as c, i (c.id)}<li class={{ va: i === j.ajustes.modelo }}><span>{c.nombre}</span><time>{mio.vueltas[i] ? reloj(mio.vueltas[i]) : '–'}</time></li>{/each}</ul>
	{:else}<p class="mio">{T('Tres vueltas sin rivales ni objetos. Corres contra el fantasma de la próxima medalla y, desde la segunda vez, también contra el tuyo.')}</p>{/if}
	<div class="botones"><button class="pieza sol" disabled={j.listo !== 1} onclick={() => j.contrarreloj()}>{j.listo === 1 ? T('A correr') : T('Armando la pista…')}</button><button data-volver class="pieza" onclick={cerrar}>{T('Volver')}</button></div>
	<p class="sub">{T('Corres con {0} en {1}. Se cambia en el Garaje.', PILOTOS[j.ajustes.piloto].nombre, CARROS[j.ajustes.modelo].nombre)}</p>
</div>

<style>
	.caja { width: min(470px, 100%); background: var(--crema); color: var(--tinta); padding: 16px 20px 18px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 10px; max-height: 100%; overflow: auto; font-size: 21px; }
	h2, b { font-weight: 400; } h2 { font-size: 40px; line-height: 1; } ul { list-style: none; padding: 0; margin: 0; }
	.gira { display: grid; grid-template-columns: 52px 1fr 52px; align-items: center; text-align: center; background: var(--tinta); color: var(--crema); font-size: 29px; } .gira button { height: 48px; font-size: 42px; line-height: 0; padding-bottom: 10px; background: var(--mar); }
	.medallas { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .medallas li { display: grid; justify-items: center; gap: 2px; background: #ead9b8; padding: 8px 2px 6px; line-height: 1; } .medallas .si { background: #ffe39a; } time { font-variant-numeric: tabular-nums; } .medallas time { font-size: 24px; }
	.mio b { font-size: 28px; } .sub { font-size: 18px; color: #6a5a86; } .carros { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 16px; font-size: 19px; } .carros li { display: flex; justify-content: space-between; } .va { background: #ead9b8; box-shadow: 0 0 0 3px #ead9b8; }
	.botones { display: flex; gap: 18px; margin: 4px; } .botones .sol { font-size: 28px; padding-inline: 28px; } button:disabled { opacity: .55; }
	@media (max-height: 460px) { .caja { width: min(640px, 100%); gap: 6px; padding: 8px 14px 12px; font-size: 18px; } h2 { display: none; } .gira button { height: 38px; } .gira { font-size: 25px; } .medallas li { grid-template-columns: auto 1fr; justify-items: start; column-gap: 8px; padding: 4px 8px; } .medallas li > :global(svg) { grid-row: span 2; height: 34px; } .carros { grid-template-columns: repeat(3, 1fr); font-size: 17px; } .mio b { font-size: 22px; } .botones .pieza { min-height: 42px; } .sub { font-size: 16px; } }
	@media (max-height: 640px) and (max-aspect-ratio: 1/1) { .caja { gap: 7px; padding: 10px 14px 14px; font-size: 19px; } h2 { font-size: 32px; } .medallas { gap: 5px; } .medallas time { font-size: 21px; } .gira { font-size: 25px; } }
</style>
