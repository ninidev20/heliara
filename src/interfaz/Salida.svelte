<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { NOMBRE } from '../config';
	import { PLATAFORMA } from '../juego/cuenta.svelte';
	/** Pregunta antes de irse a la plataforma cuando hay algo que se pierde. */
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
</script>

<div class="lista" role="dialog" aria-label={T('¿Sales de {0}?', NOMBRE)}>
	<h2 class="borde">{T('¿Sales de {0}?', NOMBRE)}</h2>
	<p>{j.linea ? T('Vas a dejar la sala, y los demás siguen sin ti.') : j.modo === 'copa' ? T('Esta carrera se pierde, pero tu copa queda guardada donde ibas.') : T('Esta carrera se pierde. Lo que ya ganaste queda guardado.')}</p>
	<!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" data-volver onclick={cerrar}>{T('Quedarme')}</button>
	<a class="pieza rojo" href={PLATAFORMA.href} target={PLATAFORMA.fuera ? '_blank' : undefined} onclick={(e) => void j.irse(e)}>{T('Salir a NiniDev20')}</a>
</div>

<style>
	.lista { display: grid; gap: 18px; width: min(330px, 86vw); text-align: center; } h2 { font-weight: 400; font-size: clamp(44px, 9vmin, 64px); line-height: .9; color: var(--sol); }
	p { background: var(--tinta); padding: 10px 14px 13px; } a { text-decoration: none; }
	@media (max-height: 460px) { .lista { gap: 13px; } }
</style>
