<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { pistaDe } from '../nucleo/mapas';
	import { acceso } from '../juego/acceso.svelte';
	import Candado from './Candado.svelte';
	import { medallaReto, RETOS } from '../nucleo/retos';
	import Medalla from './Medalla.svelte';
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
</script>

<div class="caja" role="dialog" aria-label={T('Retos')}>
	<div class="alto"><h2>{T('Retos')}</h2><button data-volver class="pieza" onclick={cerrar}>{T('Volver')}</button></div>
	<ul>{#each RETOS as r, i (r.id)}<li><button disabled={j.listo !== 1} onclick={() => j.retar(i)}><Medalla n={medallaReto(r, j.ajustes.retos[r.id])} lado={40} /><span><b>{#if !acceso.reto(i)}<Candado /> {/if}{T(r.nombre)}</b>{T(r.que)}.<small>{T(pistaDe(r.mapa).datos.nombre)} · {j.ajustes.retos[r.id] ? T('tu marca {0}', reloj(j.ajustes.retos[r.id])) : T('oro en {0}', reloj(r.tiempos[0]))}</small></span></button></li>{/each}</ul>
</div>

<style>
	.caja { width: min(820px, 100%); background: var(--crema); color: var(--tinta); padding: 14px 18px 18px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 10px; max-height: 100%; overflow: auto; font-size: 19px; }
	.alto { display: flex; justify-content: space-between; align-items: center; } h2, b { font-weight: 400; } h2 { font-size: 38px; line-height: 1; } ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr)); gap: 8px; }
	li button { width: 100%; height: 100%; display: flex; align-items: center; gap: 12px; text-align: left; background: #ead9b8; color: var(--tinta); padding: 8px 12px 10px; line-height: 1.02; } li button > :global(svg) { flex: none; } li button:hover, li button:focus-visible { background: #ffe39a; } li button:disabled { opacity: .55; } b { display: block; font-size: 24px; } small { display: block; font-size: 17px; color: #6a5a86; margin-top: 3px; }
	@media (max-height: 460px) { .caja { padding: 8px 12px 12px; gap: 6px; font-size: 17px; } h2 { font-size: 28px; } .pieza { min-height: 40px; } b { font-size: 21px; } small { font-size: 16px; } ul { gap: 6px; } }
</style>
