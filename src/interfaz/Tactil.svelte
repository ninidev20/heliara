<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	// Mitad izquierda: arrastrar para doblar. Derecha: derrapar y turbo. Se acelera solo.
	import { onMount } from 'svelte';
	import type { Juego } from '../juego/juego.svelte';
	import Gestos from './Gestos.svelte';
	import Icono from './Icono.svelte';
	import { LLENO } from '../nucleo/objetos';
	let { j }: { j: Juego } = $props();
	let zona: HTMLDivElement;
	onMount(() => j.controles.pantalla(zona));
	const h = $derived(j.hud), nivel = $derived(j.ajustes.contraste ? ['#8f83d8', '#3a7dff', '#ff8a1a', '#ffffff'] : ['#fff4dc', '#5ff2e6', '#ff8a3a', '#ffc21a']);
</script>

<div class={['zona', { zurdo: j.ajustes.zurdo }]} bind:this={zona} role="application" aria-label={T('Controles táctiles')} style:--e={j.ajustes.dedos}>
	{#if j.timon}<div class="riel" style:left="{j.timon.x}px" style:top="{j.timon.y}px"><i style:transform="translateX({j.timon.dx}px)"></i></div>
	{:else}<div class="riel quieto"><i></i></div>{/if}
	<div class="mano">
	<button class="derrapa" data-b="derrapa" style:--c={nivel[h.nivel]}>{T('Derrapar')}<i class="rayas">{#each [1, 2, 3] as n (n)}<u class={{ si: h.nivel >= n }}></u>{/each}</i></button>
	<button class={['turbo', { hay: h.tanque > 0.1, quema: h.quemando }]} data-b="turbo" style:--t="{h.tanque * 100}%"><span>{T('Turbo')}</span></button>
	{#if j.modo !== 'reloj'}<button class={['objeto', { hay: h.bolsa.length, cargada: h.frutas >= LLENO }]} data-b="objeto" aria-label={T('Usar objeto')}>{#if h.rueda && !h.bolsa.length}<Icono n={h.rueda - 1} lado={60} />{:else if h.bolsa.length}<Icono n={h.bolsa[0]} lado={60} />{/if}{#if h.bolsa.length > 1 || (h.rueda && h.bolsa.length)}<i><Icono n={h.rueda ? h.rueda - 1 : h.bolsa[1]} lado={26} /></i>{/if}</button>{/if}
	<button class="frena" data-b="frena" aria-label={T('Frenar')}>{T('Freno')}</button>
	</div>
	{#if j.linea}<button class="habla" data-b="habla" aria-label={T('Gestos')}>¡!</button>{/if}
	<button class="pausa" data-b="pausa" aria-label={T('Pausa')}>II</button>
</div>

{#if j.hablando}<div class="eleccion"><Gestos {j} listo={() => (j.hablando = false)} /></div>{/if}

<style>
	.zona { position: fixed; inset: 0; touch-action: none; }
	button { position: absolute; display: grid; place-items: center; touch-action: none; color: var(--crema); border: 5px solid var(--tinta); background: #2c2240b0; }
	.riel { position: absolute; width: 168px; height: 60px; margin: -30px 0 0 -84px; background: #2c224070; border: 4px solid #fff4dcb0; pointer-events: none; } .riel i { position: absolute; left: 55px; top: 0; width: 50px; height: 52px; background: var(--crema); border: 5px solid var(--tinta); }
	.quieto { left: calc(var(--i) + 96px); top: auto; bottom: calc(var(--b) + 26px); margin: 0 0 0 -84px; opacity: .72; }
	.mano { position: absolute; right: var(--d); bottom: var(--b); width: 0; height: 0; transform: scale(var(--e)); }
	/* De zurdo todo pasa al otro lado, en espejo. */
	.zurdo .mano { right: auto; left: var(--i); direction: rtl; } .zurdo .quieto { left: auto; right: calc(var(--d) + 96px); margin: 0 -84px 0 0; }
	.rayas { display: flex; gap: 5px; position: absolute; bottom: 17px; } .rayas u { width: 15px; height: 9px; background: #2c224080; } .rayas .si { background: var(--c); box-shadow: 0 0 0 2px var(--tinta); }
	.derrapa { inset-inline-end: 6px; bottom: 6px; width: 124px; height: 124px; font-size: 27px; background: #f0384ad8; box-shadow: inset 0 0 0 7px var(--c); } .derrapa:active { background: #c81f38; }
	.turbo { inset-inline-end: 146px; bottom: 6px; width: 94px; height: 94px; font-size: 25px; background: linear-gradient(to top, var(--sol) var(--t), #2c2240c8 var(--t)); } .turbo span { background: var(--tinta); padding: 2px 9px 4px; } .turbo:not(.hay) { opacity: .75; } .quema { box-shadow: 0 0 0 6px var(--naranja); }
	.objeto { inset-inline-end: 146px; bottom: 112px; width: 90px; height: 90px; background: #fff4dc66; } .objeto.hay { background: var(--crema); } .objeto.hay.cargada { background: var(--sol); } .objeto:active { scale: .94; } .objeto i { position: absolute; left: -24px; top: -14px; width: 38px; height: 38px; display: grid; place-items: center; background: var(--crema); border: 4px solid var(--tinta); }
	.frena { inset-inline-end: 6px; bottom: 146px; width: 76px; height: 52px; font-size: 21px; }
	.pausa { left: 50%; translate: -50% 0; top: var(--a); width: 52px; height: 48px; font-size: 22px; }
	.habla { left: 50%; translate: -50% 0; top: calc(var(--a) + 56px); width: 52px; height: 48px; font-size: 24px; }
	.eleccion { position: fixed; left: 0; right: 0; margin: 0 auto; top: calc(var(--a) + 112px); width: min(330px, 94vw); background: var(--tinta); padding: 10px; }
	@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .mano { transform: scale(min(var(--e), 1)); } }
	@media (max-aspect-ratio: 1/1) { .derrapa { width: 112px; height: 112px; font-size: 25px; } .turbo { inset-inline-end: 6px; bottom: 132px; } .turbo { width: 88px; height: 88px; } .objeto { inset-inline-end: 6px; bottom: 232px; width: 88px; height: 88px; } .frena { inset-inline-end: 106px; bottom: 132px; width: 66px; height: 48px; } }
</style>
