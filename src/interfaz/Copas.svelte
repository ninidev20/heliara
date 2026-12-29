<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { COPAS, copaDe, vaEn } from '../nucleo/copas';
	import { pistaDe } from '../nucleo/mapas';
	import { PILOTOS } from '../nucleo/pilotos';
	import Medalla from './Medalla.svelte';
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
	const niveles = [['tranquilo', 'Tranquilo'], ['normal', 'Normal'], ['picante', 'Picante']] as const, a = $derived(j.ajustes.copa);
</script>

<div class="caja" role="dialog" aria-label={T('Copas')}>
	<h2>{T('Copas')}</h2>
	{#if a}<div class="copa sigue"><h3>{T(copaDe(a.copa).nombre)}</h3><p>{T('Vas por la carrera {0} de {1}, con {2} puntos.', vaEn(a) + 1, copaDe(a.copa).mapas.length, a.puntos[0])}</p><div class="botones"><button class="pieza sol" onclick={() => j.seguirCopa()}>{T('Seguir')}</button><button class="pieza" onclick={() => j.dejarCopa()}>{T('Dejarla')}</button></div></div>{/if}
	{#each COPAS as c (c.id)}<div class="copa"><h3>{T(c.nombre)}</h3><p>{c.mapas.map((m) => T(pistaDe(m).datos.nombre)).join(', ')}</p>
		<ul>{#each niveles as [n, t] (n)}<li><Medalla n={(j.ajustes.copas[`${c.id}-${n}`] ?? 4) - 1} lado={34} /><span>{T(t)}</span></li>{/each}</ul>
		{#if !a}<button class="pieza sol" onclick={() => j.nuevaCopa(c.id)}>{T('Correr en {0}', T(niveles.find((q) => q[0] === j.ajustes.dificultad)?.[1] ?? ''))}</button>{/if}</div>{/each}
	<p class="sub">{T('Cada carrera da puntos: 10, 7, 5, 3, 2 y 1. Si te sales, la copa se guarda.')}</p>
	<details><summary>{T('Tus rivales')}</summary><ul class="genios">{#each PILOTOS as p, i (p.id)}{#if i !== j.ajustes.piloto}<li><i style:background={p.color}></i><b>{p.nombre}</b> {T(p.genio)}</li>{/if}{/each}</ul></details>
	<button data-volver class="pieza" onclick={cerrar}>{T('Volver')}</button>
</div>

<style>
	.caja { width: min(480px, 100%); background: var(--crema); color: var(--tinta); padding: 16px 20px 20px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 11px; max-height: 100%; overflow: auto; font-size: 20px; }
	h2, h3, b { font-weight: 400; } h2 { font-size: 40px; line-height: 1; } h3 { font-size: 28px; line-height: 1; } ul { list-style: none; margin: 0; padding: 0; }
	.copa { background: #ead9b8; padding: 11px 14px 15px; display: grid; gap: 8px; justify-items: start; } .sigue { background: #ffe39a; } .copa ul { display: flex; flex-wrap: wrap; gap: 6px 18px; } .copa li { display: flex; align-items: center; gap: 6px; } .botones { display: flex; gap: 18px; } .copa .pieza { margin: 3px 4px; }
	.sub { font-size: 18px; color: #6a5a86; } summary { cursor: pointer; padding: 6px 0; } .genios li { padding: 3px 0; } .genios i { display: inline-block; width: 16px; height: 16px; margin-right: 8px; vertical-align: -1px; box-shadow: 0 0 0 3px var(--tinta); } .genios b { font-size: 22px; } .caja > .pieza { justify-self: start; margin: 4px; }
	@media (max-height: 460px) { .caja { width: min(620px, 100%); gap: 7px; padding: 10px 14px 14px; font-size: 18px; } h2 { font-size: 30px; } h3 { font-size: 24px; } .pieza { min-height: 42px; } }
</style>
