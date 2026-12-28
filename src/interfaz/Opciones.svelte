<script lang="ts">
	import type { Juego } from '../juego/juego.svelte';
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
	const calidades = [['auto', 'Automática'], ['alta', 'Alta'], ['baja', 'Ligera']] as const;
</script>

<div class="caja" role="dialog" aria-label="Ajustes">
	<h2>Ajustes</h2>
	<label for="nombre">Tu nombre en la carrera</label><input id="nombre" maxlength="14" autocomplete="off" placeholder="Tú" bind:value={j.ajustes.nombre} onchange={() => j.guardar()} />
	<label for="musica">Música</label><input id="musica" type="range" min="0" max="1" step="0.05" bind:value={j.ajustes.musica} oninput={() => j.guardar()} />
	<label for="efectos">Motor y efectos</label><input id="efectos" type="range" min="0" max="1" step="0.05" bind:value={j.ajustes.efectos} oninput={() => j.guardar()} />
	<span>Dibujo</span><div class="tres">{#each calidades as [c, t] (c)}<button class={{ si: j.ajustes.calidad === c }} onclick={() => { j.ajustes.calidad = c; j.guardar(); }}>{t}</button>{/each}</div>
	<dl>
		{#if j.aparato === 'tactil'}<dt>Izquierda</dt><dd>Arrastra el dedo para doblar</dd><dt>Derrapar</dt><dd>Déjalo puesto en la curva y suéltalo</dd><dt>Turbo</dt><dd>Quema el tanque de sol</dd><dt>Dibujo</dt><dd>Usa el objeto</dd>
		{:else}<dt>Flechas o WASD</dt><dd>Acelerar, frenar y doblar</dd><dt>Espacio</dt><dd>Derrapar; en el aire, pirueta</dd><dt>X o Shift</dt><dd>Turbo</dd><dt>E o Z</dt><dd>Usar el objeto</dd><dt>C</dt><dd>Mirar atrás</dd><dt>R</dt><dd>Volver a la pista</dd>{/if}
	</dl>
	<p class="dato">{j.medida.cuadros} cuadros por segundo · dibujo {j.medida.calidad} · jugable en {(j.medida.jugable / 1000).toFixed(1)} s</p>
	<button class="pieza sol" onclick={cerrar}>Listo</button>
</div>

<style>
	.caja { width: min(480px, 100%); background: var(--crema); color: var(--tinta); padding: 20px 24px 24px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 7px; max-height: 100%; overflow: auto; }
	h2 { font-weight: 400; font-size: 42px; line-height: 1; } label, span { margin-top: 5px; }
	input:not([type=range]) { min-height: 46px; padding: 4px 10px; border: 4px solid var(--tinta); background: #fff; font-size: 22px; } input[type=range] { accent-color: var(--rojo); height: 34px; width: 100%; }
	.tres { display: flex; gap: 8px; } .tres button { flex: 1; min-height: 44px; border: 4px solid var(--tinta); } .tres .si { background: var(--tinta); color: var(--crema); }
	dl { display: grid; grid-template-columns: max-content 1fr; gap: 3px 14px; margin-top: 10px; font-size: 20px; } dt { color: #b01f36; } dd { margin: 0; } .dato { font-size: 18px; color: #6a5a86; } .pieza { justify-self: start; margin: 6px 0 0 4px; padding-inline: 30px; }
</style>
