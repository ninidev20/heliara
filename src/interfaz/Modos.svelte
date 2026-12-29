<script lang="ts">
	import type { Juego } from '../juego/juego.svelte';
	import { medallaReto, RETOS } from '../nucleo/retos';
	import Medalla from './Medalla.svelte';
	let { j, cerrar, abre }: { j: Juego; cerrar: () => void; abre: (q: 'copas' | 'reloj' | 'retos') => void } = $props();
	const ganados = $derived(RETOS.filter((r) => medallaReto(r, j.ajustes.retos[r.id]) < 3).length);
</script>

<div class="caja" role="dialog" aria-label="Modos">
	<h2>Modos</h2>
	<button class="modo" onclick={() => abre('copas')}><Medalla n={0} lado={44} /><span><b>Copas</b>Varias pistas seguidas, con puntos y podio.{j.ajustes.copa ? ' Tienes una a medias.' : ''}</span></button>
	<button class="modo" onclick={() => abre('reloj')}><Medalla n={1} lado={44} /><span><b>Contrarreloj</b>A solas contra tu fantasma.</span></button>
	<button class="modo" disabled={j.listo !== 1} onclick={() => j.eliminar()}><Medalla n={2} lado={44} /><span><b>Eliminación</b>Cada 25 segundos sale el último. En {j.pista.datos.nombre}.</span></button>
	<button class="modo" onclick={() => abre('retos')}><Medalla n={ganados ? 0 : 3} lado={44} /><span><b>Retos</b>Doce pruebas cortas. Llevas {ganados}.</span></button>
	<button class="pieza" onclick={cerrar}>Volver</button>
</div>

<style>
	.caja { width: min(470px, 100%); background: var(--crema); color: var(--tinta); padding: 16px 20px 20px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 11px; max-height: 100%; overflow: auto; font-size: 20px; }
	h2, b { font-weight: 400; } h2 { font-size: 40px; line-height: 1; } b { display: block; font-size: 28px; line-height: .95; } .modo { display: flex; align-items: center; gap: 14px; text-align: left; background: #ead9b8; color: var(--tinta); padding: 9px 14px 11px; line-height: 1.05; } .modo > :global(svg) { flex: none; } .modo:hover, .modo:focus-visible { background: #ffe39a; } .modo:disabled { opacity: .55; } .pieza { justify-self: start; margin: 4px; }
	@media (max-height: 460px) { .caja { width: min(680px, 100%); grid-template-columns: 1fr 1fr; gap: 9px; padding: 10px 14px 14px; font-size: 17px; } h2 { grid-column: 1 / -1; font-size: 30px; } b { font-size: 24px; } .modo { padding: 6px 10px 8px; gap: 9px; min-width: 0; } .pieza { min-height: 42px; } }
</style>
