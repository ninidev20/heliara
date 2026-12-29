<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { CUPO } from '../nucleo/carrera';
	import { hayAmigos, invitarAmigos } from '../juego/amigos';
	import type { Juego } from '../juego/juego.svelte';
	import { acceso } from '../juego/acceso.svelte';
	import Gestos from './Gestos.svelte';
	import Voto from './Voto.svelte';
	let { j }: { j: Juego } = $props();
	let copiado = $state(false);
	const s = $derived(j.sala), enlace = $derived(`${location.origin}${location.pathname}#sala-${s?.codigo ?? ''}`), dijo = $derived((id: number) => j.dichos.find((d) => d.de === id)?.n ?? -1);
	async function mandar() { try { if (navigator.share) await navigator.share({ title: document.title, text: T('Corre conmigo'), url: enlace }); else { await navigator.clipboard.writeText(enlace); copiado = true; setTimeout(() => (copiado = false), 2000); } } catch { /* cerró la hoja de compartir */ } }
</script>

<div class="sala">
	<div class="caja">
		{#if !s}<h2>{T('Buscando sala…')}</h2>
		{:else}
			<div class="izq">
				<h2>{s.privada ? T('Tu sala') : T('Carrera con gente')}</h2>
				{#if s.privada}<div class="clave"><p>{T('Código')} <b class="codigo">{s.codigo}</b></p><button class="pieza mar" onclick={mandar}>{copiado ? T('Enlace copiado') : T('Mandar enlace')}</button>{#if hayAmigos()}<button class="pieza mar" onclick={() => invitarAmigos(mandar)}>{T('Invitar amigos')}</button>{/if}</div>{/if}
				<ul>{#each Array.from({ length: CUPO }, (_, i) => s.gente[i]) as g, i (i)}<li class={{ vacio: !g, yo: g?.yo, cayo: g?.cayo }}><span>{g?.nombre ?? T('Rival del juego, si nadie llega')}</span>{#if g?.cayo}<small>{T('sin señal')}</small>{:else if g && j.gesto(dijo(g.id))}<small class="dice">{T(j.gesto(dijo(g.id)))}</small>{/if}</li>{/each}</ul>
			</div>
			<div class="der">
				{#if s.corriendo}<p>{T('Están corriendo. Entras a la próxima.')}</p>{:else}<Voto {j} />{#if s.privada && acceso.completo && s.opciones.length === 1}<p>{T('Aquí se corre en Costa Mangle. Para votar otra pista, todos en la sala necesitan el juego completo.')}</p>{/if}{/if}
				{#if s.gente.length > 1}<Gestos {j} />{/if}
				{#if j.sinSenal}<p class="en">{T('Se fue la señal. Volviendo a entrar…')}</p>
				{:else if !s.corriendo}{#if s.privada}{#if s.jefe}<button class="pieza sol" onclick={() => j.linea?.empezar()}>{T('Empezar')}</button>{:else}<p>{T('Espera a que arranque quien hizo la sala.')}</p>{/if}{:else}<p class="en">{T('Arranca en {0} s', s.en ?? '…')}</p>{/if}{/if}
			</div>
		{/if}
		<button class="pieza salir" data-volver onclick={() => j.salir()}>{T('Salir')}</button>
	</div>
</div>

<style>
	.sala { position: fixed; inset: 0; display: flex; align-items: center; padding: var(--a) var(--d) var(--b) calc(var(--i) + 3vw); overflow: auto; }
	.caja { width: min(430px, 100%); margin-block: auto; background: var(--crema); color: var(--tinta); padding: 18px 22px 24px; display: grid; gap: 14px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); } .izq, .der { display: grid; gap: 12px; align-content: start; }
	.clave { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 14px; padding-right: 4px; } .clave .pieza { min-height: 44px; }
	h2 { font-weight: 400; font-size: 38px; line-height: 1; } .codigo { font-weight: 400; font-size: 34px; color: #b01f36; user-select: text; -webkit-user-select: text; margin-left: 8px; } ul { list-style: none; padding: 0; display: grid; gap: 4px; } li { background: var(--tinta); color: var(--crema); padding: 1px 12px 4px; display: flex; justify-content: space-between; gap: 8px; min-height: 31px; font-size: 20px; } .vacio { background: #e4d6be; color: #6a5a86; font-size: 19px; } .yo { background: var(--sol); color: var(--tinta); } .cayo { opacity: .6; } small { font-size: 19px; } .dice { background: var(--mar); color: #fff; padding: 0 8px 2px; margin-block: -2px; } .en { font-size: 28px; } .salir { justify-self: start; margin-left: 4px; }
	@media (max-height: 760px) and (min-aspect-ratio: 1/1) { .caja:has(.der) { width: min(760px, 100%); grid-template-columns: 1fr 1fr; gap: 10px 20px; } }
	@media (max-height: 460px) { .caja:has(.der) { padding: 10px 16px 16px; } .izq, .der { gap: 8px; } h2 { font-size: 30px; } li { padding: 1px 10px 3px; min-height: 28px; font-size: 19px; } .vacio { font-size: 17px; } .codigo { font-size: 30px; } .pieza { min-height: 42px; } }
</style>
