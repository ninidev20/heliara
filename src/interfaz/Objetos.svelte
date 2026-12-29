<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { LLENO, objetosDe } from '../nucleo/objetos';
	import type { Juego } from '../juego/juego.svelte';
	import Luna from './Luna.svelte';
	import Icono, { MANGO } from './Icono.svelte';
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
</script>

<div class="caja" role="dialog" aria-label={T('Objetos')}>
	<h2>{T('Objetos')}</h2>
	<p>{T('Rompe las piñatas. Guardas dos y {0}.', j.aparato === 'tactil' ? T('los usas con el botón del dibujo; si arrastras el botón hacia abajo, sale para el otro lado') : j.aparato === 'control' ? T('los usas con el botón de arriba; si frenas a la vez, sale para el otro lado') : T('los usas con {0}; si frenas a la vez, sale para el otro lado', j.boton('objeto')))}</p>
	<ul>{#each objetosDe(j.pista.datos) as o, i (o.id)}<li><Icono n={'dibujo' in o ? o.dibujo : i} lado={44} /><div><b>{T(o.nombre)}{#if i === 7}<small> {T('solo en {0}', T(j.pista.datos.nombre))}</small>{/if}</b><span>{T(o.que)}.</span><i>{T('Cargado: {0}.', T(o.cargado).charAt(0).toLowerCase() + T(o.cargado).slice(1))}</i></div></li>{/each}
		<li><Icono n={MANGO} lado={44} /><div><b>{T('Mangos')}</b><span>{T('Junta {0} y tu próximo objeto sale cargado.', LLENO)}</span></div></li>
		<li><Luna k={1} lado={44} /><div><b>{T('La luna')}</b><span>{T('Crece cada vez que sueltas un derrape. Cuando está llena, pasa por el arco de la luna: la pista cambia y se abre el atajo por un rato.')}</span><i>{T('Si ya estaba abierto, te da un empujón.')}</i></div></li></ul>
	<button data-volver class="pieza sol" onclick={cerrar}>{T('Listo')}</button>
</div>

<style>
	small { font-size: 18px; color: #b01f36; }
	.caja { width: min(560px, 100%); background: var(--crema); color: var(--tinta); padding: 20px 22px 24px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 10px; max-height: 100%; overflow: auto; font-size: 20px; }
	h2 { font-weight: 400; font-size: 42px; line-height: 1; } ul { list-style: none; padding: 0; } li + li { margin-top: 10px; } li { display: flex; gap: 12px; align-items: flex-start; } li > :global(svg) { flex: none; }
	li b, li span, li i { display: block; } b { font-weight: 400; font-size: 25px; line-height: 1; } i { font-style: normal; color: #6a5a86; } .pieza { justify-self: start; margin: 6px 0 0 4px; padding-inline: 30px; }
</style>
