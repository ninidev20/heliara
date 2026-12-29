<script lang="ts">
	// Mitad izquierda: arrastrar para doblar. Derecha: derrapar y turbo. Se acelera solo.
	import { onMount } from 'svelte';
	import type { Juego } from '../juego/juego.svelte';
	import Icono from './Icono.svelte';
	import { LLENO } from '../nucleo/objetos';
	let { j }: { j: Juego } = $props();
	let zona: HTMLDivElement;
	onMount(() => j.controles.pantalla(zona));
	const h = $derived(j.hud), nivel = ['#fff4dc', '#5ff2e6', '#ff8a3a', '#ffc21a'];
</script>

<div class="zona" bind:this={zona} role="application" aria-label="Controles táctiles">
	{#if j.timon}<div class="riel" style:left="{j.timon.x}px" style:top="{j.timon.y}px"><i style:transform="translateX({j.timon.dx}px)"></i></div>
	{:else}<div class="riel quieto"><i></i></div>{/if}
	<button class="derrapa" data-b="derrapa" style:--c={nivel[h.nivel]}>Derrapar</button>
	<button class={['turbo', { hay: h.tanque > 0.1, quema: h.quemando }]} data-b="turbo" style:--t="{h.tanque * 100}%"><span>Turbo</span></button>
	{#if j.modo === 'carrera'}<button class={['objeto', { hay: h.bolsa.length, cargada: h.frutas >= LLENO }]} data-b="objeto" aria-label="Usar objeto">{#if h.rueda && !h.bolsa.length}<Icono n={h.rueda - 1} lado={60} />{:else if h.bolsa.length}<Icono n={h.bolsa[0]} lado={60} />{/if}{#if h.bolsa.length > 1 || (h.rueda && h.bolsa.length)}<i><Icono n={h.rueda ? h.rueda - 1 : h.bolsa[1]} lado={26} /></i>{/if}</button>{/if}
	<button class="frena" data-b="frena" aria-label="Frenar">Freno</button>
	<button class="pausa" data-b="pausa" aria-label="Pausa">II</button>
</div>

<style>
	.zona { position: fixed; inset: 0; touch-action: none; }
	button { position: absolute; display: grid; place-items: center; touch-action: none; color: var(--crema); border: 5px solid var(--tinta); background: #2c2240b0; }
	.riel { position: absolute; width: 168px; height: 60px; margin: -30px 0 0 -84px; background: #2c224070; border: 4px solid #fff4dcb0; pointer-events: none; } .riel i { position: absolute; left: 55px; top: 0; width: 50px; height: 52px; background: var(--crema); border: 5px solid var(--tinta); }
	.quieto { left: calc(var(--i) + 96px); top: auto; bottom: calc(var(--b) + 26px); margin: 0 0 0 -84px; opacity: .72; }
	.derrapa { right: calc(var(--d) + 6px); bottom: calc(var(--b) + 6px); width: 124px; height: 124px; font-size: 27px; background: #f0384ad8; box-shadow: inset 0 0 0 7px var(--c); } .derrapa:active { background: #c81f38; }
	.turbo { right: calc(var(--d) + 146px); bottom: calc(var(--b) + 6px); width: 94px; height: 94px; font-size: 25px; background: linear-gradient(to top, var(--sol) var(--t), #2c2240c8 var(--t)); } .turbo span { background: var(--tinta); padding: 2px 9px 4px; } .turbo:not(.hay) { opacity: .75; } .quema { box-shadow: 0 0 0 6px var(--naranja); }
	.objeto { right: calc(var(--d) + 146px); bottom: calc(var(--b) + 112px); width: 90px; height: 90px; background: #fff4dc66; } .objeto.hay { background: var(--crema); } .objeto.hay.cargada { background: var(--sol); } .objeto:active { scale: .94; } .objeto i { position: absolute; left: -24px; top: -14px; width: 38px; height: 38px; display: grid; place-items: center; background: var(--crema); border: 4px solid var(--tinta); }
	.frena { right: calc(var(--d) + 6px); bottom: calc(var(--b) + 146px); width: 76px; height: 52px; font-size: 21px; }
	.pausa { left: 50%; translate: -50% 0; top: var(--a); width: 52px; height: 48px; font-size: 22px; }
	@media (max-aspect-ratio: 1/1) { .derrapa { width: 112px; height: 112px; font-size: 25px; } .turbo { right: calc(var(--d) + 6px); bottom: calc(var(--b) + 132px); } .turbo { width: 88px; height: 88px; } .objeto { right: calc(var(--d) + 6px); bottom: calc(var(--b) + 232px); width: 88px; height: 88px; } .frena { right: calc(var(--d) + 106px); bottom: calc(var(--b) + 132px); width: 66px; height: 48px; } }
</style>
