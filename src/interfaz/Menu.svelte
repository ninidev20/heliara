<script lang="ts">
	import { LEMA, NOMBRE } from '../config';
	import type { Nivel } from '../nucleo/bot';
	import { claveMarca, reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { CARROS, PILOTOS } from '../nucleo/pilotos';
	import Garaje from './Garaje.svelte';
	import Objetos from './Objetos.svelte';
	import Opciones from './Opciones.svelte';
	let { j }: { j: Juego } = $props();
	let ajustes = $state(false), objetos = $state(false), garaje = $state(false), codigo = $state('');
	const niveles: [Nivel, string][] = [['tranquilo', 'Tranquilo'], ['normal', 'Normal'], ['picante', 'Picante']];
	const marca = $derived(j.ajustes.marcas[claveMarca(j.ajustes.dificultad)]);
	const por: Record<string, string> = { apagado: 'Las carreras en línea ya están hechas, pero el servidor sigue apagado. Por ahora corres contra rivales del juego.', red: 'No se pudo entrar. Revisa tu conexión y prueba otra vez.', 'no-hay': 'Esa sala ya no existe. Pídele a tu amigo otro enlace.', llena: 'Esa sala está llena o ya está corriendo.', version: 'Hay una versión nueva. Recarga la página.', quieto: 'Saliste de la sala por estar quieto.' };
</script>

{#if garaje}<Garaje {j} cerrar={() => (garaje = false)} />{:else}
<main>
	<header>
		<svg class="sol" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="#ff7a1f" d="M7 0h2v2H7zM7 14h2v2H7zM0 7h2v2H0zM14 7h2v2h-2zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM5 3h6v1h1v1h1v6h-1v1h-1v1H5v-1H4v-1H3V5h1V4h1z" /><path fill="#ffc21a" d="M5 4h6v1h1v6h-1v1H5v-1H4V5h1z" /><path fill="#fff4dc" d="M5 5h3v1H6v2H5z" /></svg>
		<h1 class="borde">{NOMBRE}</h1>
		<p class="borde lema">{LEMA}</p>
	</header>
	<section>
		{#if j.listo < 0}<p class="nota">{j.listo === -1 ? 'Este navegador no deja dibujar en 3D (WebGL). Prueba con Firefox o Chrome al día.' : 'Se perdió la tarjeta de video. Recarga la página.'}</p>
		{:else}<button class="pieza sol correr" onclick={() => j.jugar()}>{j.listo === 1 ? 'Correr' : 'Armando la pista…'}</button>{/if}
		<div class="nivel" role="radiogroup" aria-label="Rivales">{#each niveles as [n, t] (n)}<button role="radio" aria-checked={j.ajustes.dificultad === n} class={{ si: j.ajustes.dificultad === n }} onclick={() => { j.ajustes.dificultad = n; j.guardar(); }}>{t}</button>{/each}</div>
		<div class="fila">
			<button class="pieza rojo" onclick={() => (garaje = true)}>Garaje</button>
			<button class="pieza mar" onclick={() => j.conectar('azar')}>Con gente</button>
			<button class="pieza mar" onclick={() => j.conectar('nueva')}>Con amigos</button>
			<button class="pieza" onclick={() => (objetos = true)}>Objetos</button>
			<button class="pieza" onclick={() => (ajustes = true)}>Ajustes</button>
		</div>
		{#if j.servidor}<form class="fila" onsubmit={(e) => { e.preventDefault(); if (codigo.length === 5) j.conectar(`sala/${codigo}`); }}><input id="codigo" placeholder="Código de sala" maxlength="5" autocomplete="off" autocapitalize="characters" aria-label="Código de sala" bind:value={() => codigo, (v) => (codigo = v.toUpperCase())} /><button class="pieza" disabled={codigo.length !== 5}>Entrar</button></form>{/if}
		{#if por[j.porque]}<p class="nota" role="status">{por[j.porque]}</p>
		{:else}<p class="borde pie">{PILOTOS[j.ajustes.piloto].nombre} en {CARROS[j.ajustes.modelo].nombre} · Costa Mangle · 3 vueltas{#if marca}<br>Tu marca: {reloj(marca.carrera)}, mejor vuelta {reloj(marca.vuelta)}{/if}</p>{/if}
	</section>
</main>
{/if}
{#if objetos}<div class="velo"><Objetos {j} cerrar={() => (objetos = false)} /></div>{/if}
{#if ajustes}<div class="velo"><Opciones {j} cerrar={() => (ajustes = false)} /></div>{/if}

<style>
	main { position: fixed; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: clamp(10px, 4vh, 34px); padding: var(--a) var(--d) var(--b) calc(var(--i) + clamp(0px, 4vw, 64px)); pointer-events: none; overflow: auto; }
	main > * { pointer-events: auto; max-width: 480px; }
	header { position: relative; }
	h1 { font-weight: 400; font-size: clamp(84px, min(17vw, 27vh), 178px); line-height: .8; letter-spacing: .01em; color: var(--crema); position: relative; text-shadow: -4px 0 var(--tinta), 4px 0 var(--tinta), 0 -4px var(--tinta), 0 4px var(--tinta), 4px 4px var(--tinta), -4px 4px var(--tinta), -4px -4px var(--tinta), 4px -4px var(--tinta), 0 8px var(--rojo), 4px 8px var(--rojo), -4px 8px var(--rojo), 0 12px var(--tinta), 4px 12px var(--tinta), -4px 12px var(--tinta); }
	.sol { position: absolute; width: clamp(96px, min(17vw, 28vh), 176px); left: -34px; top: -38%; }
	.lema { margin-top: 24px; font-size: clamp(21px, 2.4vw, 27px); max-width: 17em; }
	section { display: grid; gap: 14px; justify-items: start; }
	.correr { font-size: 44px; line-height: 1; min-height: 72px; padding: 8px 46px 14px; }
	.nivel { display: flex; background: var(--tinta); padding: 4px; } .nivel button { min-height: 44px; padding: 4px 16px 6px; font-size: 23px; color: #cfc4e4; } .nivel .si { background: var(--rojo); color: #fff; }
	.fila { display: flex; flex-wrap: wrap; gap: 14px; }
	input { width: 172px; min-height: 48px; padding: 4px 12px; background: var(--crema); color: var(--tinta); border: 4px solid var(--tinta); font-size: 22px; }
	.pie { font-size: 21px; } .nota { background: var(--tinta); padding: 10px 14px; font-size: 21px; max-width: 24em; }
	button:disabled { opacity: .55; }
	@media (max-height: 460px) { .lema, .pie { display: none; } main { gap: 22px; } section { gap: 10px; } .correr { min-height: 58px; font-size: 36px; } h1 { font-size: 92px; } }
	/* De pie: el nombre arriba, los botones abajo y el carro en medio. */
	@media (max-aspect-ratio: 1/1) { main { justify-content: space-between; align-items: center; padding: calc(var(--a) + 44px) var(--d) calc(var(--b) + 10px) var(--i); } header { text-align: center; } h1 { font-size: clamp(84px, 29vw, 170px); } .sol { left: 50%; translate: -50% 0; top: -52px; } .lema { margin: 22px auto 0; } section { justify-items: center; width: 100%; } .correr { width: min(100%, 330px); } .fila { justify-content: center; } .pie { text-align: center; } }
	@media (max-aspect-ratio: 1/1) and (max-height: 640px) { .lema, .pie { display: none; } .correr { min-height: 60px; font-size: 38px; } section { gap: 10px; } .fila { gap: 10px; } }
</style>
