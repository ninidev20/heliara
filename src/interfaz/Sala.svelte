<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { CUPO } from '../nucleo/carrera';
	import type { Juego } from '../juego/juego.svelte';
	let { j }: { j: Juego } = $props();
	let copiado = $state(false);
	const s = $derived(j.sala), enlace = $derived(`${location.origin}${location.pathname}#sala-${s?.codigo ?? ''}`);
	async function mandar() { try { if (navigator.share) await navigator.share({ title: document.title, text: T('Corre conmigo'), url: enlace }); else { await navigator.clipboard.writeText(enlace); copiado = true; setTimeout(() => (copiado = false), 2000); } } catch { /* cerró la hoja de compartir */ } }
</script>

<div class="sala">
	<div class="caja">
		{#if !s}<h2>{T('Buscando sala…')}</h2>
		{:else}
			<h2>{s.privada ? T('Tu sala') : T('Carrera con gente')}</h2>
			<p>{T('En {0}', T(s.mapa))}</p>
			{#if s.privada}<p>{T('Código')} <b class="codigo">{s.codigo}</b></p><button class="pieza mar" onclick={mandar}>{copiado ? T('Enlace copiado') : T('Mandar enlace')}</button>{/if}
			<ul>{#each { length: CUPO } as _, i (i)}<li class={{ vacio: !s.gente[i], yo: s.gente[i]?.yo }}>{s.gente[i]?.nombre ?? T('Rival del juego, si nadie llega')}</li>{/each}</ul>
			{#if s.corriendo}<p>{T('Están corriendo. Entras a la próxima.')}</p>
			{:else if s.privada}{#if s.jefe}<button class="pieza sol" onclick={() => j.linea?.empezar()}>{T('Empezar')}</button>{:else}<p>{T('Espera a que arranque quien hizo la sala.')}</p>{/if}
			{:else}<p class="en">{T('Arranca en {0} s', s.en ?? '…')}</p>{/if}
		{/if}
		<button class="pieza" onclick={() => j.salir()}>{T('Salir')}</button>
	</div>
</div>

<style>
	.sala { position: fixed; inset: 0; display: flex; align-items: center; padding: var(--a) var(--d) var(--b) calc(var(--i) + 3vw); overflow: auto; }
	.caja { width: min(420px, 100%); margin-block: auto; background: var(--crema); color: var(--tinta); padding: 20px 24px 26px; display: grid; gap: 14px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); } h2 { font-weight: 400; font-size: 42px; line-height: 1; } .codigo { font-weight: 400; font-size: 44px; color: #b01f36; user-select: text; -webkit-user-select: text; margin-left: 8px; } ul { list-style: none; padding: 0; display: grid; gap: 4px; } li { background: var(--tinta); color: var(--crema); padding: 5px 12px 8px; } .vacio { background: #e4d6be; color: #6a5a86; } .yo { background: var(--sol); color: var(--tinta); } .en { font-size: 30px; }
</style>
