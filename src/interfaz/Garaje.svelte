<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { onMount } from 'svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { acceso } from '../juego/acceso.svelte';
	import { ganada } from '../juego/ajustes';
	import Candado from './Candado.svelte';
	import { CARROS, PILOTOS, PINTURAS } from '../nucleo/pilotos';
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
	const a = $derived(j.ajustes), carro = $derived(CARROS[a.modelo]), piloto = $derived(PILOTOS[a.piloto]), pinta = $derived(PINTURAS[a.pintura]), mia = $derived(ganada(a, a.pintura)), suyo = $derived(acceso.piloto(a.piloto)), carroSuyo = $derived(acceso.modelo(a.modelo));
	onMount(() => { j.enGaraje = true; return () => { j.enGaraje = false; }; });
	/** De 1 a 5 cuadritos: se comparan entre carros, no contra un número. */
	const nivel = (v: number, de: number, hasta: number) => Math.round(1 + 4 * Math.min(1, Math.max(0, (v - de) / (hasta - de))));
	const barras = $derived([['Velocidad', nivel(carro.m.tope, 0.989, 1.0105)], ['Arranque', nivel(carro.m.acelera, 0.72, 1.35)], ['Giro', nivel(carro.m.gira, 0.92, 1.08)], ['Peso', nivel(carro.m.peso, 0.65, 1.7)]] as [string, number][]);
	function listo() { if (!mia) j.escoger('pintura', 0); if (!suyo) j.escoger('piloto', 0); if (!carroSuyo) j.escoger('modelo', 0); cerrar(); }
</script>

<div class="garaje">
	<div class="caja" role="dialog" aria-label={T('Garaje')}>
		<div class="gira"><button aria-label={T('Piloto anterior')} onclick={() => j.escoger('piloto', a.piloto - 1)}>‹</button><p><b>{#if !suyo}<Candado /> {/if}{piloto.nombre}</b><span>{T(piloto.que)}</span></p><button aria-label={T('Piloto siguiente')} onclick={() => j.escoger('piloto', a.piloto + 1)}>›</button></div>
		<div class="gira"><button aria-label={T('Carro anterior')} onclick={() => j.escoger('modelo', a.modelo - 1)}>‹</button><p><b>{#if !carroSuyo}<Candado /> {/if}{carro.nombre}</b></p><button aria-label={T('Carro siguiente')} onclick={() => j.escoger('modelo', a.modelo + 1)}>›</button></div>
		<p class="mana">{suyo && carroSuyo ? T(carro.mana) : T('Con candado: viene en el juego completo. Puedes mirarlo.')}</p>
		<dl>{#each barras as [n, v] (n)}<div><dt>{T(n)}</dt><dd aria-label={T('{0} de 5', v)}>{#each { length: 5 } as _, i (i)}<i class={{ si: i < v }}></i>{/each}</dd></div>{/each}</dl>
		<div class="tarros" role="radiogroup" aria-label={T('Pintura')}>{#each PINTURAS as p, i (p.id)}<button role="radio" aria-checked={a.pintura === i} aria-label={T(p.nombre)} class={{ si: a.pintura === i, cerrada: !ganada(a, i), fabrica: p.color === null }} style:--c={p.color === null ? '' : `#${p.color.toString(16).padStart(6, '0')}`} onclick={() => j.escoger('pintura', i)}></button>{/each}</div>
		<p class="pinta"><b>{T(pinta.nombre)}</b>{#if !mia && pinta.pide} · {T(pinta.como)} ({T('{0} de {1}', a.cuentas[pinta.pide[0]], pinta.pide[1])}){/if}</p>
		<button data-volver class="pieza sol" onclick={listo}>{T('Listo')}</button>
	</div>
</div>

<style>
	.garaje { position: fixed; inset: 0; display: flex; align-items: center; padding: var(--a) var(--d) var(--b) calc(var(--i) + clamp(0px, 3vw, 48px)); overflow: auto; }
	.caja { width: min(400px, 100%); margin-block: auto; background: var(--crema); color: var(--tinta); padding: 14px 18px 20px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 9px; }
	b { font-weight: 400; } .gira { display: grid; grid-template-columns: 52px 1fr 52px; align-items: center; background: var(--tinta); color: var(--crema); } .gira button { height: 54px; font-size: 44px; line-height: 0; padding-bottom: 10px; background: var(--rojo); } .gira p { text-align: center; line-height: .95; } .gira b { font-size: 31px; display: block; } .gira span { font-size: 19px; color: #cfc4e4; }
	.mana { font-size: 21px; min-height: 2.3em; display: grid; align-items: center; } dl { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 18px; font-size: 20px; } dl div { display: flex; justify-content: space-between; align-items: center; } dd { margin: 0; display: flex; gap: 3px; } dd i { width: 11px; height: 16px; background: #dccdb0; } dd .si { background: var(--mar); }
	.tarros { display: grid; grid-template-columns: repeat(6, 1fr); gap: 7px; margin-top: 3px; } .tarros button { height: 44px; background: var(--c); border: 4px solid var(--tinta); position: relative; } .fabrica { background: linear-gradient(135deg, #f0384a 0 33%, #ffd23a 33% 66%, #3f7df2 66%) !important; } .tarros .si { outline: 4px solid var(--rojo); outline-offset: 0; } .cerrada::after { content: ''; position: absolute; left: 50%; top: 50%; width: 16px; height: 13px; margin: -3px 0 0 -8px; background: var(--tinta); } .cerrada::before { content: ''; position: absolute; left: 50%; top: 50%; width: 6px; height: 7px; margin: -11px 0 0 -6px; border: 3px solid var(--tinta); border-bottom: 0; box-sizing: content-box; }
	.pinta { font-size: 20px; } .pieza { justify-self: start; margin: 2px 0 0 4px; padding-inline: 34px; }
	@media (max-aspect-ratio: 1/1) { .garaje { align-items: flex-end; justify-content: center; } .caja { margin-block: auto 0; } }
	@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .caja { gap: 6px; padding: 10px 14px 14px; } .gira { grid-template-columns: 46px 1fr 46px; } .gira button { height: 44px; } .gira b { font-size: 26px; } .gira span { font-size: 17px; } .mana { font-size: 19px; min-height: 0; } dl, .pinta { font-size: 18px; } dl { column-gap: 12px; } dd { gap: 2px; } dd i { width: 9px; } .tarros button { height: 36px; } .pieza { min-height: 44px; } }
	@media (max-height: 460px) { .garaje { align-items: flex-start; } .caja { width: 372px; gap: 5px; padding: 8px 12px 12px; } .gira button { height: 40px; } .gira p { display: flex; gap: 10px; align-items: baseline; justify-content: center; } .gira b { font-size: 25px; } .mana { font-size: 18px; min-height: 0; } dl, .pinta { font-size: 18px; } .tarros button { height: 32px; } .pieza { min-height: 42px; } }
</style>
