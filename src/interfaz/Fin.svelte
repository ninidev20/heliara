<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { PILOTOS } from '../nucleo/pilotos';
	import Gestos from './Gestos.svelte';
	import Voto from './Voto.svelte';
	import MasJuegos from './MasJuegos.svelte';
	let { j }: { j: Juego } = $props();
	const esperar = $derived(!!j.sala && (j.sala.gente.length < 2 || j.sala.gente.some((p) => p.cayo)));
	const elimina = $derived(j.modo === 'elimina');
	const yo = $derived(j.tabla.findIndex((q) => q.yo) + 1);
	const titulo = $derived(T(yo === 1 ? '¡Ganaste!' : yo <= 3 ? '¡Al podio!' : elimina ? 'Quedaste fuera' : 'Buena carrera'));
	// A quien le fue mal se le ofrece bajarle a los rivales, sin que tenga que buscarlo en el menú.
	const suave = $derived(!j.linea && yo >= 5 && j.ajustes.dificultad !== 'tranquilo' ? (j.ajustes.dificultad === 'picante' ? 'normal' : 'tranquilo') : null);
</script>

<div class="fin">
	<div class="tabla">
		<h2 class="borde">{titulo}</h2>
		{#if j.hud.marca}<p class="marca">{T(j.hud.marca)}</p>{/if}
		{#if j.hud.gano}<p class="marca gano">{T('Pintura nueva en el Garaje: {0}', j.hud.gano)}</p>{/if}
		<ol>{#each j.tabla as q, i (i)}<li class={{ yo: q.yo }} style:--k={i}><b>{i + 1}</b><i style:background={PILOTOS[q.piloto].color}></i><span>{q.nombre}{#if j.linea && j.dichoDe(q.nombre)}<em>{T(j.dichoDe(q.nombre))}</em>{/if}</span><time>{elimina ? (i ? (q.t ? T('salió en {0}', reloj(q.t).slice(0, 4)) : T('corriendo')) : T('aguantó')) : q.t ? reloj(q.t) : T('corriendo')}</time></li>{/each}</ol>
		{#if !elimina}<p class="mejor">{T('Tu mejor vuelta: {0}', reloj(j.yo.mejor))}</p>{/if}
		{#if j.linea}<div class="junto"><Voto {j} /><Gestos {j} /></div>{/if}
		<div class="botones">
			{#if j.linea}<p class="borde">{j.sala?.privada ? (j.sala.jefe ? '' : T('Espera a que quien hizo la sala dé la revancha')) : T('Otra carrera en {0} s', j.sala?.en ?? '…')}</p>{#if j.sala?.privada && j.sala.jefe}<button class="pieza sol" disabled={esperar} onclick={() => j.linea?.empezar()}>{esperar ? T('Esperando a tus amigos…') : T('Revancha')}</button>{/if}
			{:else}<!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" onclick={() => j.jugar()}>{T('Revancha')}</button>{#if suave}<button class="pieza mar" onclick={() => { j.ajustes.dificultad = suave; j.guardar(); j.jugar(); }}>{T('Con rivales más suaves')}</button>{/if}{/if}
			<button data-volver class="pieza" onclick={() => j.salir()}>{T('Menú')}</button><MasJuegos {j} callado />
		</div>
	</div>
</div>

<style>
	.junto { background: var(--crema); color: var(--tinta); padding: 10px 12px 12px; margin-top: 12px; display: grid; gap: 9px; } em { font-style: normal; background: var(--mar); color: #fff; padding: 0 7px 2px; margin-left: 8px; }
	.fin { position: fixed; inset: 0; display: flex; align-items: center; justify-content: flex-start; padding: var(--a) var(--d) var(--b) calc(var(--i) + 3vw); overflow: auto; }
	.tabla { width: min(450px, 100%); margin-block: auto; } h2 { font-weight: 400; font-size: clamp(58px, 11vmin, 96px); line-height: .85; color: var(--sol); margin-bottom: 18px; }
	.marca { display: inline-block; background: var(--rojo); padding: 4px 12px 6px; margin-bottom: 10px; font-size: 24px; } .gano { background: var(--mar); }
	ol { list-style: none; padding: 0; display: grid; gap: 5px; } li { display: grid; grid-template-columns: 30px 24px 1fr auto; align-items: center; gap: 10px; background: #2c2240e0; padding: 5px 14px 8px; font-size: 26px; animation: entra .3s steps(6) both; animation-delay: calc(var(--k) * 60ms); } li b { font-weight: 400; color: var(--sol); } li i { width: 22px; height: 22px; } time { font-variant-numeric: tabular-nums; } .yo { background: var(--sol); color: var(--tinta); } .yo b { color: var(--tinta); }
	@keyframes entra { from { transform: translateX(-70px); opacity: 0; } }
	.mejor { background: #2c2240e0; display: inline-block; padding: 4px 14px 7px; margin-top: 8px; font-size: 23px; }
	.botones { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; margin: 20px 4px 6px; } .sol { font-size: 34px; min-height: 60px; padding-inline: 34px; }
	@media (max-aspect-ratio: 1/1) { .fin { justify-content: center; align-items: flex-end; } .tabla { margin-block: auto 0; } }
	@media (max-aspect-ratio: 1/1) and (max-height: 640px) { h2 { margin-bottom: 10px; } .marca { font-size: 20px; margin-bottom: 7px; } li { font-size: 21px; padding-block: 1px 4px; } ol { gap: 3px; } .mejor { font-size: 19px; padding-block: 2px 5px; } .botones { margin-top: 13px; gap: 12px 16px; } .sol { font-size: 27px; min-height: 50px; } }
	@media (max-height: 460px) { h2 { font-size: 46px; margin-bottom: 8px; } li { font-size: 21px; padding-block: 1px 4px; } ol { gap: 3px; } .mejor { display: none; } .botones { margin-top: 12px; } .sol { min-height: 48px; font-size: 27px; } }
</style>
