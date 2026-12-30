<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import { onMount } from 'svelte';
	import { NOMBRE } from '../config';
	import { conAmigos, miSala, oirAmigos } from '../juego/amigos';
	import { CUPO } from '../nucleo/carrera';
	import { Juego } from '../juego/juego.svelte';
	import Completo from './Completo.svelte';
	import Fin from './Fin.svelte';
	import FinCopa from './FinCopa.svelte';
	import FinReloj from './FinReloj.svelte';
	import FinReto from './FinReto.svelte';
	import FinEscuela from './FinEscuela.svelte';
	import Hud from './Hud.svelte';
	import Menu from './Menu.svelte';
	import Pausa from './Pausa.svelte';
	import Podio from './Podio.svelte';
	import Sala from './Sala.svelte';
	import Tactil from './Tactil.svelte';
	let lienzo: HTMLCanvasElement, j = $state.raw<Juego | null>(null);
	onMount(() => {
		document.title = NOMBRE;
		j = new Juego(lienzo);
		if (location.hash === '#prueba') (window as unknown as { heliara: Juego }).heliara = j;
		// El enlace de un amigo trae el código de su sala.
		const m = location.hash.match(/^#sala-([A-Z0-9]{5})$/); if (m) { j.quien = 'amigos'; if (j.servidor) j.conectar(`sala/${m[1]}`); }
		else if (conAmigos()) { j.quien = 'amigos'; j.conectar('nueva'); }
		void oirAmigos();
	});
	// Tus amigos de NiniDev20 pueden entrar mientras haya sala.
	$effect(() => { const s = j?.sala; miSala(s?.privada && s.codigo ? { codigo: s.codigo, gente: s.gente.length, caben: CUPO } : null); });
</script>

<canvas bind:this={lienzo} aria-label={T('Pista de carreras')}></canvas>
{#if j}
	{#if j.pantalla === 'menu'}<Menu {j} />
	{:else if j.pantalla === 'sala'}<Sala {j} />
	{:else if j.pantalla === 'fin'}{#if j.modo === 'reloj'}<FinReloj {j} />{:else if j.modo === 'copa'}<FinCopa {j} />{:else if j.modo === 'reto'}<FinReto {j} />{:else if j.modo === 'escuela'}<FinEscuela {j} />{:else}<Fin {j} />{/if}
	{:else if j.pantalla === 'podio'}<Podio {j} />
	{:else if j.pantalla === 'espera'}<div class="velo"><p class="arma">{T('Armando {0}…', T(j.pista.datos.nombre))}</p></div>
	{:else}
		<Hud {j} />
		{#if j.aparato === 'tactil' && j.pantalla === 'carrera'}<Tactil {j} />{/if}
		{#if j.pantalla === 'pausa'}<Pausa {j} />{/if}
	{/if}
{/if}

{#if j?.muestra}<Completo cerrar={() => (j!.muestra = false)} />{/if}

<style>.arma { font-size: 34px; }</style>
