<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { cuanto, reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { MEDALLAS } from '../nucleo/fantasma';
	import { acceso } from '../juego/acceso.svelte';
	import { medallaReto, RETOS } from '../nucleo/retos';
	import Medalla from './Medalla.svelte';
	import MasJuegos from './MasJuegos.svelte';
	let { j }: { j: Juego } = $props();
	const r = $derived(j.prueba), v = $derived(j.logro), m = $derived(r && v?.bien ? medallaReto(r, v.t) : 3), i = $derived(r ? RETOS.indexOf(r) : 0);
</script>

{#if r && v}<div class="fin"><div class="tabla">
	<h2 class="borde">{T(v.bien ? `¡Medalla de ${MEDALLAS[Math.min(m, 2)].nombre.toLowerCase()}!` : 'Casi, casi')}</h2>
	<div class="hoja"><Medalla n={m} lado={84} /><div><b>{T(r.nombre)}</b>{#if v.bien}<time>{reloj(v.t)}</time>{#if v.nueva}<p>{T('Tu mejor marca')}</p>{/if}{#if m > 0}<p>{T('Te faltan {0} s para la de {1}', cuanto(Math.max(0.01, v.t - r.tiempos[m - 1])), T(MEDALLAS[m - 1].nombre.toLowerCase()))}</p>{/if}{:else}<p>{T(v.por)}.</p><p>{T(r.que)}.</p>{/if}</div></div>
	<div class="botones"><!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" onclick={() => (v.bien && m === 0 && i < RETOS.length - 1 && acceso.reto(i + 1) ? j.retar(i + 1) : j.jugar())}>{v.bien && m === 0 && i < RETOS.length - 1 && acceso.reto(i + 1) ? T('El que sigue') : T('Otra vez')}</button><button data-volver class="pieza" onclick={() => j.salir()}>{T('Menú')}</button><MasJuegos {j} callado /></div>
</div></div>{/if}

<style>
	.fin { position: fixed; inset: 0; display: flex; align-items: center; padding: var(--a) var(--d) var(--b) calc(var(--i) + 3vw); overflow: auto; } .tabla { width: min(470px, 100%); margin-block: auto; }
	h2, b { font-weight: 400; } h2 { font-size: clamp(46px, 9vmin, 84px); line-height: .85; color: var(--sol); margin-bottom: 18px; } .hoja { display: flex; align-items: center; gap: 18px; background: #2c2240e0; padding: 14px 18px 16px; font-size: 22px; line-height: 1.05; } b { display: block; font-size: 30px; } time { display: block; font-size: 56px; line-height: .9; font-variant-numeric: tabular-nums; } p { margin-top: 5px; }
	.botones { display: flex; flex-wrap: wrap; gap: 18px; margin: 22px 4px 6px; } .sol { font-size: 32px; min-height: 60px; padding-inline: 32px; }
	@media (max-aspect-ratio: 1/1) { .fin { justify-content: center; align-items: flex-end; } .tabla { margin-block: auto 0; } } @media (max-height: 460px) { h2 { font-size: 40px; margin-bottom: 9px; } .hoja { padding: 8px 14px 10px; font-size: 19px; } .hoja > :global(svg) { height: 60px; } b { font-size: 24px; } time { font-size: 42px; } .botones { margin-top: 13px; } .sol { min-height: 48px; font-size: 26px; } }
</style>
