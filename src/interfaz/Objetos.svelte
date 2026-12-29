<script lang="ts">
	import { LLENO, objetosDe } from '../nucleo/objetos';
	import type { Juego } from '../juego/juego.svelte';
	import Luna from './Luna.svelte';
	import Icono, { MANGO } from './Icono.svelte';
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
</script>

<div class="caja" role="dialog" aria-label="Objetos">
	<h2>Objetos</h2>
	<p>Rompe las piñatas. Guardas dos y {j.aparato === 'tactil' ? 'los usas con el botón del dibujo; si arrastras el botón hacia abajo, sale para el otro lado' : 'los usas con E o con Z; si frenas a la vez, sale para el otro lado'}.</p>
	<ul>{#each objetosDe(j.pista.datos) as o, i (o.id)}<li><Icono n={'dibujo' in o ? o.dibujo : i} lado={44} /><div><b>{o.nombre}{#if i === 7}<small> solo en {j.pista.datos.nombre}</small>{/if}</b><span>{o.que}.</span><i>Cargado: {o.cargado.charAt(0).toLowerCase() + o.cargado.slice(1)}.</i></div></li>{/each}
		<li><Icono n={MANGO} lado={44} /><div><b>Mangos</b><span>Junta {LLENO} y tu próximo objeto sale cargado.</span></div></li>
		<li><Luna k={1} lado={44} /><div><b>La luna</b><span>Crece cada vez que sueltas un derrape. Cuando está llena, pasa por el arco de la luna: la pista cambia y se abre el atajo por un rato.</span><i>Si ya estaba abierto, te da un empujón.</i></div></li></ul>
	<button class="pieza sol" onclick={cerrar}>Listo</button>
</div>

<style>
	small { font-size: 18px; color: #b01f36; }
	.caja { width: min(560px, 100%); background: var(--crema); color: var(--tinta); padding: 20px 22px 24px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 10px; max-height: 100%; overflow: auto; font-size: 20px; }
	h2 { font-weight: 400; font-size: 42px; line-height: 1; } ul { list-style: none; padding: 0; } li + li { margin-top: 10px; } li { display: flex; gap: 12px; align-items: flex-start; } li > :global(svg) { flex: none; }
	li b, li span, li i { display: block; } b { font-weight: 400; font-size: 25px; line-height: 1; } i { font-style: normal; color: #6a5a86; } .pieza { justify-self: start; margin: 6px 0 0 4px; padding-inline: 30px; }
</style>
