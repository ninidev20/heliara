<script lang="ts">
	import { onMount } from 'svelte';
	import { enIngles, T } from '../juego/idioma.svelte';
	import { cuantaGente } from '../juego/latido';
	import { LEMA, NOMBRE } from '../config';
	import type { Nivel } from '../nucleo/bot';
	import { claveMarca, reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { CARROS, PILOTOS } from '../nucleo/pilotos';
	import { acceso } from '../juego/acceso.svelte';
	import { CUENTA, cuenta } from '../juego/cuenta.svelte';
	import Candado from './Candado.svelte';
	import Copas from './Copas.svelte';
	import Garaje from './Garaje.svelte';
	import MasJuegos from './MasJuegos.svelte';
	import Modos from './Modos.svelte';
	import Objetos from './Objetos.svelte';
	import Opciones from './Opciones.svelte';
	import Reloj from './Reloj.svelte';
	import Retos from './Retos.svelte';
	let { j }: { j: Juego } = $props();
	let ajustes = $state(false), objetos = $state(false), garaje = $state(false), modo = $state<'' | 'modos' | 'copas' | 'reloj' | 'retos'>(''), codigo = $state('');
	let gente = $state(''); onMount(async () => { gente = await cuantaGente(enIngles() ? 'en' : 'es'); });
	const quienes = [['solo', 'Solo'], ['amigos', 'Con amigos'], ['gente', 'Con gente']] as const;
	const fuera = $derived(j.quien !== 'solo' && !j.servidor);
	const niveles: [Nivel, string][] = [['tranquilo', 'Tranquilo'], ['normal', 'Normal'], ['picante', 'Picante']];
	const marca = $derived(j.ajustes.marcas[claveMarca(j.ajustes.dificultad, j.pista.datos.id)]);
	const por: Record<string, string> = { apagado: 'Las carreras en línea ya están hechas, pero el servidor sigue apagado. Por ahora corres contra rivales del juego.', red: 'No se pudo entrar. Revisa tu conexión y prueba otra vez.', 'no-hay': 'Esa sala ya no existe. Pídele a tu amigo otro enlace.', cupo: 'Por hoy se llenó el cupo de carreras en línea. Se abre otra vez a las 7 de la noche, hora de Panamá.', llena: 'Esa sala está llena o ya está corriendo.', version: 'Hay una versión nueva. Recarga la página.', quieto: 'Saliste de la sala por estar quieto.' };
</script>

{#if garaje}<Garaje {j} cerrar={() => (garaje = false)} />{:else}
<main>
	<header>
		<svg class="astro" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="#ff7a1f" d="M7 0h2v2H7zM7 14h2v2H7zM0 7h2v2H0zM14 7h2v2h-2zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM5 3h6v1h1v1h1v6h-1v1h-1v1H5v-1H4v-1H3V5h1V4h1z" /><path fill="#ffc21a" d="M5 4h6v1h1v6h-1v1H5v-1H4V5h1z" /><path fill="#fff4dc" d="M5 5h3v1H6v2H5z" /></svg>
		<h1 class="borde">{NOMBRE}</h1>
		<p class="borde lema">{T(LEMA)}</p>
	</header>
	<section>
		<div class="arranca">
		{#if j.listo < 0}<p class="nota">{j.listo === -1 ? T('Este navegador no deja dibujar en 3D (WebGL). Prueba con Firefox o Chrome al día.') : T('Se perdió la tarjeta de video. Recarga la página.')}</p>
		{:else}<div class="quien" role="radiogroup" aria-label={T('Con quién corres')}>{#each quienes as [q, t] (q)}<button role="radio" aria-checked={j.quien === q} class={{ si: j.quien === q }} onclick={() => { j.quien = q; j.porque = ''; }}>{T(t)}</button>{/each}</div>
			<button class="pieza sol correr" disabled={fuera || (j.quien === 'amigos' && j.listo !== 1)} onclick={() => (j.quien === 'solo' ? j.correr() : j.conectar(j.quien === 'amigos' ? 'nueva' : 'azar'))}>{j.quien === 'amigos' ? T('Hacer una sala') : j.quien === 'gente' ? T('Buscar carrera') : j.listo === 1 ? T('Correr') : T('Armando la pista…')}</button>{/if}
		{#if j.quien !== 'gente'}{#if j.quien === 'amigos'}<span>{T('Elige la pista antes de crear la sala')}</span>{/if}<div class="pista"><button aria-label={T('Pista anterior')} disabled={j.listo !== 1} onclick={() => j.irA(j.mapa - 1)}>‹</button><p><b>{#if !acceso.mapa(j.pista.datos.id)}<Candado /> {/if}{T(j.pista.datos.nombre)}</b><span>{T(j.pista.datos.lugar)}</span></p><button aria-label={T('Pista siguiente')} disabled={j.listo !== 1} onclick={() => j.irA(j.mapa + 1)}>›</button></div>{/if}
		</div>
		{#if j.quien === 'solo'}<div class="nivel" role="radiogroup" aria-label={T('Rivales')}>{#each niveles as [n, t] (n)}<button role="radio" aria-checked={j.ajustes.dificultad === n} class={{ si: j.ajustes.dificultad === n }} onclick={() => { j.ajustes.dificultad = n; j.guardar(); }}>{T(t)}</button>{/each}</div>
		{:else if fuera}<p class="nota">{T(por.apagado)}</p>
		{:else if j.quien === 'amigos'}<form class="fila" onsubmit={(e) => { e.preventDefault(); if (codigo.length === 5) j.conectar(`sala/${codigo}`); }}><input id="codigo" placeholder={T('Código de sala')} maxlength="5" autocomplete="off" autocapitalize="characters" aria-label={T('Código de sala')} bind:value={() => codigo, (v) => (codigo = v.toUpperCase())} /><button class="pieza" disabled={codigo.length !== 5}>{T('Entrar')}</button></form>
		{:else}<p class="nota">{T('Hasta seis por carrera, y entre todos votan la pista. Si falta gente, la completan rivales del juego.')}</p>{/if}
		<div class="fila">
			{#if !j.ajustes.escuela && !j.ajustes.visto}<button class="pieza sol" onclick={() => j.escuela()}>{T('Aprende en un minuto')}</button>{/if}
			<button class="pieza rojo" onclick={() => (modo = 'modos')}>{T('Modos')}</button>
			<button class="pieza rojo" onclick={() => (garaje = true)}>{T('Garaje')}</button>
			<button class="pieza" onclick={() => (objetos = true)}>{T('Objetos')}</button>
			{#if !acceso.completo}<button class="pieza mar" onclick={() => (j.muestra = true)}>{T('El juego completo')}</button>{/if}
			<button class="pieza" onclick={() => (ajustes = true)}>{T('Ajustes')}</button>
		</div>
		{#if por[j.porque]}<p class="nota" role="status">{T(por[j.porque])}</p>
		{:else}<p class="borde pie">{T('{0} en {1} · 3 vueltas', PILOTOS[j.ajustes.piloto].nombre, CARROS[j.ajustes.modelo].nombre)}{#if marca}<br>{T('Tu marca: {0}, mejor vuelta {1}', reloj(marca.carrera), reloj(marca.vuelta))}{/if}{#if gente}<br>{gente}{/if}</p>{/if}
	</section>
</main>
<nav class="esquina"><MasJuegos {j} />{#if cuenta.hay}<a class="pieza mar entra" href={CUENTA} aria-label={cuenta.nombre ? T('Tu cuenta: {0}', cuenta.nombre) : undefined}><span>{cuenta.nombre || T('Iniciar sesión')}</span></a>{/if}</nav>
{/if}
{#if objetos}<div class="velo"><Objetos {j} cerrar={() => (objetos = false)} /></div>{/if}
{#if modo}<div class="velo">{#if modo === 'modos'}<Modos {j} cerrar={() => (modo = '')} abre={(q) => (modo = q)} />{:else if modo === 'copas'}<Copas {j} cerrar={() => (modo = 'modos')} />{:else if modo === 'reloj'}<Reloj {j} cerrar={() => (modo = 'modos')} />{:else}<Retos {j} cerrar={() => (modo = 'modos')} />{/if}</div>{/if}
{#if ajustes}<div class="velo"><Opciones {j} cerrar={() => (ajustes = false)} /></div>{/if}

<style>
	main { position: fixed; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: clamp(10px, 4vh, 34px); padding: var(--a) var(--d) var(--b) calc(var(--i) + clamp(0px, 4vw, 64px)); pointer-events: none; overflow: auto; }
	main > * { pointer-events: auto; max-width: 480px; }
	header { position: relative; }
	h1 { width: max-content; font-weight: 400; font-size: clamp(84px, min(17vw, 27vh), 178px); line-height: .8; letter-spacing: .01em; color: var(--crema); position: relative; text-shadow: -4px 0 var(--tinta), 4px 0 var(--tinta), 0 -4px var(--tinta), 0 4px var(--tinta), 4px 4px var(--tinta), -4px 4px var(--tinta), -4px -4px var(--tinta), 4px -4px var(--tinta), 0 8px var(--rojo), 4px 8px var(--rojo), -4px 8px var(--rojo), 0 12px var(--tinta), 4px 12px var(--tinta), -4px 12px var(--tinta); }
	.astro { position: absolute; width: clamp(96px, min(17vw, 28vh), 176px); left: -34px; top: -38%; }
	.lema { margin-top: 24px; font-size: clamp(21px, 2.4vw, 27px); max-width: 17em; }
	section { display: grid; gap: 14px; justify-items: start; }
	.correr { font-size: 44px; line-height: 1; min-height: 72px; padding: 8px 46px 14px; }
	.quien { display: flex; width: min(100%, 372px); } .quien button { flex: 1; min-height: 46px; padding: 4px 6px 7px; background: var(--tinta); color: #cfc4e4; font-size: 22px; box-shadow: inset 0 -5px 0 #0003; } .quien .si { background: var(--mar); color: #fff; }
	.pista { display: grid; grid-template-columns: 48px 1fr 48px; align-items: center; width: min(100%, 372px); background: var(--tinta); } .pista button { height: 52px; font-size: 42px; line-height: 0; padding-bottom: 10px; background: var(--mar); } .pista p { text-align: center; line-height: .95; } .pista b { display: block; font-weight: 400; font-size: 28px; } .pista span { font-size: 18px; color: #cfc4e4; }
	.nivel { display: flex; background: var(--tinta); padding: 4px; } .nivel button { min-height: 44px; padding: 4px 16px 6px; font-size: 23px; color: #cfc4e4; } .nivel .si { background: var(--rojo); color: #fff; }
	.fila { display: flex; flex-wrap: wrap; gap: 14px; } .arranca { display: grid; gap: 16px; justify-items: start; width: 100%; }
	input { width: 172px; min-height: 48px; padding: 4px 12px; background: var(--crema); color: var(--tinta); border: 4px solid var(--tinta); font-size: 22px; }
	.pie { font-size: 21px; } .nota { background: var(--tinta); padding: 10px 14px; font-size: 21px; max-width: 24em; }
	.esquina { position: fixed; top: calc(var(--a) + 4px); right: calc(var(--d) + 4px); display: flex; gap: 14px; } .entra { min-width: 0; min-height: 44px; padding: 3px 14px 6px; font-size: 22px; text-decoration: none; } .entra span { max-width: 9em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	button:disabled { opacity: .55; }
	@media (max-height: 460px) { .lema, .pie, .pista span { display: none; } .pista button { height: 40px; } main { gap: 16px; } main > section { max-width: 620px; } .arranca { display: grid; grid-template-columns: auto auto; align-items: center; justify-content: start; gap: 9px 16px; } .quien { grid-column: 1 / -1; width: 372px; } .quien button { min-height: 40px; } .pista { width: 270px; } .nota { font-size: 18px; padding: 6px 12px 8px; } .fila { gap: 11px; } .fila .pieza { min-height: 42px; padding: 3px 13px 6px; } section { gap: 11px; } .correr { min-height: 58px; font-size: 36px; } h1 { font-size: 80px; } }
	/* De pie: el nombre arriba, los botones abajo y el carro en medio. */
	@media (max-aspect-ratio: 1/1) { main { justify-content: space-between; align-items: center; padding: calc(var(--a) + 56px) var(--d) calc(var(--b) + 10px) var(--i); } header { text-align: center; } h1 { margin-inline: auto; font-size: clamp(84px, 29vw, 170px); } .astro { left: 50%; translate: -50% 0; top: -52px; } .lema { margin: 22px auto 0; } section, .arranca { justify-items: center; width: 100%; } .correr { width: min(100%, 330px); } .fila { justify-content: center; } .pie { text-align: center; } }
	@media (max-aspect-ratio: 1/1) and (max-height: 640px) { .lema, .pie, .pista span { display: none; } .quien button { min-height: 42px; font-size: 19px; } .nota { font-size: 18px; } .pista button { height: 42px; } .correr { min-height: 54px; font-size: 34px; } section, .arranca { gap: 11px; } .fila { gap: 10px; width: 100%; } .fila .pieza { flex: 1 1 auto; min-height: 42px; padding: 2px 6px 5px; font-size: 19px; } }
	/* De pie, un botón en cada esquina y el sol debajo de los dos. */
	@media (max-aspect-ratio: 1/1) { .esquina { left: calc(var(--i) + 4px); justify-content: space-between; } } @media (max-aspect-ratio: 1/1) and (min-height: 641px) { main { padding-top: calc(var(--a) + 104px); } }
	@media (max-width: 400px) { .entra { font-size: 19px; padding-inline: 9px; } }
</style>
