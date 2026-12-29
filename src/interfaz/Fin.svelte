<script lang="ts">
	import { reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { PILOTOS } from '../nucleo/pilotos';
	let { j }: { j: Juego } = $props();
	const elimina = $derived(j.modo === 'elimina');
	const yo = $derived(j.tabla.findIndex((q) => q.yo) + 1);
	const titulo = $derived(yo === 1 ? '¡Ganaste!' : yo <= 3 ? '¡Al podio!' : elimina ? 'Quedaste fuera' : 'Buena carrera');
</script>

<div class="fin">
	<div class="tabla">
		<h2 class="borde">{titulo}</h2>
		{#if j.hud.marca}<p class="marca">{j.hud.marca}</p>{/if}
		{#if j.hud.gano}<p class="marca gano">Pintura nueva en el Garaje: {j.hud.gano}</p>{/if}
		<ol>{#each j.tabla as q, i (i)}<li class={{ yo: q.yo }} style:--k={i}><b>{i + 1}</b><i style:background={PILOTOS[q.piloto].color}></i><span>{q.nombre}</span><time>{elimina ? (i ? (q.t ? `salió en ${reloj(q.t).slice(0, 4)}` : 'corriendo') : 'aguantó') : q.t ? reloj(q.t) : 'corriendo'}</time></li>{/each}</ol>
		{#if !elimina}<p class="mejor">Tu mejor vuelta: {reloj(j.yo.mejor)}</p>{/if}
		<div class="botones">
			{#if j.linea}<p class="borde">{j.sala?.privada ? (j.sala.jefe ? '' : 'Espera a que quien hizo la sala dé la revancha') : `Otra carrera en ${j.sala?.en ?? '…'} s`}</p>{#if j.sala?.privada && j.sala.jefe}<button class="pieza sol" onclick={() => j.linea?.empezar()}>Revancha</button>{/if}
			{:else}<!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" onclick={() => j.jugar()}>Revancha</button>{/if}
			<button class="pieza" onclick={() => j.salir()}>Menú</button>
		</div>
	</div>
</div>

<style>
	.fin { position: fixed; inset: 0; display: flex; align-items: center; justify-content: flex-start; padding: var(--a) var(--d) var(--b) calc(var(--i) + 3vw); overflow: auto; }
	.tabla { width: min(450px, 100%); margin-block: auto; } h2 { font-weight: 400; font-size: clamp(58px, 11vmin, 96px); line-height: .85; color: var(--sol); margin-bottom: 18px; }
	.marca { display: inline-block; background: var(--rojo); padding: 4px 12px 6px; margin-bottom: 10px; font-size: 24px; } .gano { background: var(--mar); }
	ol { list-style: none; padding: 0; display: grid; gap: 5px; } li { display: grid; grid-template-columns: 30px 24px 1fr auto; align-items: center; gap: 10px; background: #2c2240e0; padding: 5px 14px 8px; font-size: 26px; animation: entra .3s steps(6) both; animation-delay: calc(var(--k) * 60ms); } li b { font-weight: 400; color: var(--sol); } li i { width: 22px; height: 22px; } time { font-variant-numeric: tabular-nums; } .yo { background: var(--sol); color: var(--tinta); } .yo b { color: var(--tinta); }
	@keyframes entra { from { transform: translateX(-70px); opacity: 0; } }
	.mejor { background: #2c2240e0; display: inline-block; padding: 4px 14px 7px; margin-top: 8px; font-size: 23px; }
	.botones { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; margin: 20px 4px 6px; } .sol { font-size: 34px; min-height: 60px; padding-inline: 34px; }
	@media (max-aspect-ratio: 1/1) { .fin { justify-content: center; align-items: flex-end; } .tabla { margin-block: auto 0; } }
	@media (max-height: 460px) { h2 { font-size: 46px; margin-bottom: 8px; } li { font-size: 21px; padding-block: 1px 4px; } ol { gap: 3px; } .mejor { display: none; } .botones { margin-top: 12px; } .sol { min-height: 48px; font-size: 27px; } }
</style>
