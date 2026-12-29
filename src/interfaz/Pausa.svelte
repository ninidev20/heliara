<script lang="ts">
	import { T } from '../juego/idioma.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import Opciones from './Opciones.svelte';
	import Salida from './Salida.svelte';
	let { j }: { j: Juego } = $props();
	let ver = $state<'' | 'ajustes' | 'salida'>('');
</script>

<!-- Escape lo atiende el foco del menú, igual que en las demás hojas. -->
<svelte:window onkeydown={(e) => { if (e.code === 'KeyP' && !e.repeat && !ver) { e.preventDefault(); j.seguir(); } }} />
<div class="velo">
	{#if ver === 'ajustes'}<Opciones {j} cerrar={() => (ver = '')} />
	{:else if ver === 'salida'}<Salida {j} cerrar={() => (ver = '')} />
	{:else}<div class="lista"><h2 class="borde">{T('Pausa')}</h2><!-- svelte-ignore a11y_autofocus --><button autofocus class="pieza sol" data-volver onclick={() => j.seguir()}>{T('Seguir')}</button>{#if !j.linea && j.modo !== 'copa'}<button class="pieza" onclick={() => j.jugar()}>{T('Empezar otra vez')}</button>{/if}<button class="pieza" onclick={() => (ver = 'ajustes')}>{T('Ajustes')}</button><button class="pieza" onclick={() => j.salir()}>{j.modo === 'copa' ? T('Seguir otro día') : T('Salir al menú')}</button><button class="pieza" onclick={() => (ver = 'salida')}>{T('Salir a NiniDev20')}</button></div>{/if}
</div>

<style>.lista { display: grid; gap: 18px; width: min(300px, 86vw); } h2 { font-weight: 400; font-size: 84px; line-height: .9; text-align: center; } .pieza { font-size: 26px; min-height: 54px; } @media (max-height: 460px) { .lista { grid-template-columns: 1fr 1fr; width: min(520px, 90vw); } h2 { grid-column: 1/-1; font-size: 60px; } }</style>
