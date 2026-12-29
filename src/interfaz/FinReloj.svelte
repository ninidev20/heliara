<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { cuanto, reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { MEDALLAS } from '../nucleo/fantasma';
	import Medalla from './Medalla.svelte';
	import MasJuegos from './MasJuegos.svelte';
	let { j }: { j: Juego } = $props();
	const h = $derived(j.hecho), titulo = $derived(!h ? '' : T(h.nueva ? `¡Medalla de ${MEDALLAS[h.medalla].nombre.toLowerCase()}!` : h.dif !== null && h.dif < 0 ? '¡Te ganaste!' : h.dif === null ? '¡Buen comienzo!' : 'Buena carrera'));
	const falta = $derived(h && h.medalla > 0 ? { t: h.t - j.pista.datos.medallas[h.medalla - 1], n: T(MEDALLAS[h.medalla - 1].nombre.toLowerCase()) } : null);
</script>

{#if h}<div class="fin">
	<div class="tabla">
		<h2 class="borde">{titulo}</h2>
		<div class="hoja"><Medalla n={h.medalla} lado={84} /><div><time class="t">{reloj(h.t)}</time><p>{h.dif === null ? T('Tu primer tiempo en {0}', T(j.pista.datos.nombre)) : h.dif < 0 ? T('{0} s más rápido que tu fantasma', cuanto(-h.dif)) : T('A {0} s de tu fantasma', cuanto(h.dif))}</p></div></div>
		<ol>{#each h.vueltas as v, i (i)}<li class={{ yo: i === h.mejor }}><span>{T('Vuelta {0}', i + 1)}</span><time>{reloj(v)}</time></li>{/each}</ol>
		{#if h.nuevaVuelta}<p class="nota mar">{T('Tu mejor vuelta con este carro')}</p>{/if}
		{#if falta}<p class="nota">{T('Te faltan {0} s para la de {1}', cuanto(Math.max(0.01, falta.t)), falta.n)}</p>{/if}
		<div class="botones"><!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" onclick={() => j.jugar()}>{T('Otra vez')}</button><button data-volver class="pieza" onclick={() => j.salir()}>{T('Menú')}</button><MasJuegos {j} callado /></div>
	</div>
</div>{/if}

<style>
	.fin { position: fixed; inset: 0; display: flex; align-items: center; padding: var(--a) var(--d) var(--b) calc(var(--i) + 3vw); overflow: auto; }
	.tabla { width: min(450px, 100%); margin-block: auto; } h2 { font-weight: 400; font-size: clamp(48px, 9vmin, 84px); line-height: .85; color: var(--sol); margin-bottom: 18px; } time { font-variant-numeric: tabular-nums; }
	.hoja { display: flex; align-items: center; gap: 16px; background: #2c2240e0; padding: 12px 16px 14px; margin-bottom: 6px; font-size: 21px; line-height: 1.05; } .t { font-size: 60px; line-height: .9; }
	ol { list-style: none; padding: 0; display: grid; gap: 4px; } li { display: flex; justify-content: space-between; background: #2c2240e0; padding: 4px 16px 7px; font-size: 25px; } .yo { background: var(--sol); color: var(--tinta); }
	.nota { display: inline-block; background: var(--rojo); padding: 4px 12px 6px; margin: 8px 8px 0 0; font-size: 22px; } .mar { background: var(--mar); }
	.botones { display: flex; flex-wrap: wrap; gap: 18px; margin: 20px 4px 6px; } .sol { font-size: 34px; min-height: 60px; padding-inline: 34px; }
	@media (max-aspect-ratio: 1/1) { .fin { justify-content: center; align-items: flex-end; } .tabla { margin-block: auto 0; } }
	@media (max-aspect-ratio: 1/1) and (max-height: 700px) { h2 { font-size: 42px; margin-bottom: 10px; } .hoja { padding: 6px 12px 8px; gap: 12px; } .hoja > :global(svg) { width: 50px; height: 60px; } .t { font-size: 46px; } li { font-size: 21px; padding-block: 1px 4px; } .nota { font-size: 19px; margin-top: 5px; padding-block: 2px 4px; } .botones { margin-top: 14px; } .sol { font-size: 28px; min-height: 50px; } }
	@media (max-height: 460px) { h2 { font-size: 40px; margin-bottom: 8px; } .hoja { padding: 6px 14px; } .hoja > :global(svg) { height: 56px; width: 47px; } .t { font-size: 44px; } ol { grid-template-columns: repeat(3, 1fr); } li { font-size: 19px; padding-inline: 10px; } .nota { font-size: 19px; } .botones { margin-top: 12px; } .sol { min-height: 48px; font-size: 27px; } }
</style>
