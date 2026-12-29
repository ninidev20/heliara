<script lang="ts">
	import type { Juego } from '../juego/juego.svelte';
	import Opciones from './Opciones.svelte';
	let { j }: { j: Juego } = $props();
	let ver = $state(false);
</script>

<svelte:window onkeydown={(e) => { if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { e.preventDefault(); if (ver) ver = false; else j.seguir(); } }} />
<div class="velo">
	{#if ver}<Opciones {j} cerrar={() => (ver = false)} />
	{:else}<div class="lista"><h2 class="borde">Pausa</h2><!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" onclick={() => j.seguir()}>Seguir</button>{#if !j.linea && j.modo !== 'copa'}<button class="pieza" onclick={() => j.jugar()}>Empezar otra vez</button>{/if}<button class="pieza" onclick={() => (ver = true)}>Ajustes</button><button class="pieza" onclick={() => j.salir()}>{j.modo === 'copa' ? 'Seguir otro día' : 'Salir al menú'}</button></div>{/if}
</div>

<style>.lista { display: grid; gap: 18px; width: min(300px, 86vw); } h2 { font-weight: 400; font-size: 84px; line-height: .9; text-align: center; } .pieza { font-size: 26px; min-height: 54px; } @media (max-height: 460px) { .lista { grid-template-columns: 1fr 1fr; width: min(520px, 90vw); } h2 { grid-column: 1/-1; font-size: 60px; } }</style>
