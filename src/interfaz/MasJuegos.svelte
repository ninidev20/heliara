<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { PLATAFORMA } from '../juego/cuenta.svelte';
	import nini from './nini.webp';
	import Salida from './Salida.svelte';
	/** `callado`: al terminar una carrera, donde lo primero es volver a correr. */
	let { j, callado = false }: { j: Juego; callado?: boolean } = $props();
	let pregunta = $state(false);
</script>

<a class={callado ? 'callado' : 'pieza'} href={PLATAFORMA.href} target={PLATAFORMA.fuera ? '_blank' : undefined} onclick={(e) => { if (j.linea) { e.preventDefault(); pregunta = true; } else void j.irse(e); }}><img src={nini} width="32" height="32" alt="NiniDev20" />{T('Más juegos')}</a>
{#if pregunta}<div class="velo"><Salida {j} cerrar={() => (pregunta = false)} /></div>{/if}

<style>
	a { font-size: 22px; text-decoration: none; white-space: nowrap; } img { border-radius: 50%; flex: none; }
	.pieza { min-height: 44px; padding: 3px 12px 6px 8px; gap: 8px; }
	.callado { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 2px 12px 4px 6px; background: #2c2240e0; color: var(--crema); } .callado:hover { background: var(--tinta); } .callado img { width: 26px; height: 26px; }
	.velo { z-index: 3; }
	@media (max-width: 400px) { .pieza { font-size: 19px; padding: 3px 9px 6px 6px; gap: 6px; } .pieza img { width: 28px; height: 28px; } }
</style>
