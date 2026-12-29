<script lang="ts">
	import { hablar, nombreTecla, T } from '../juego/idioma.svelte';
	import { CUENTA, cuenta } from '../juego/cuenta.svelte';
	import type { Juego } from '../juego/juego.svelte';
	import { ACCIONES, asignar, reservada, teclaDe, type Accion } from '../juego/teclas';
	let { j, cerrar }: { j: Juego; cerrar: () => void } = $props();
	const calidades = [['auto', 'Automática'], ['alta', 'Alta'], ['baja', 'Ligera']] as const, partes = [['general', 'General'], ['controles', 'Controles'], ['ver', 'Ver mejor']] as const;
	const lenguas = [['auto', 'Como el aparato'], ['es', 'Español'], ['en', 'English']] as const;
	let parte = $state<'general' | 'controles' | 'ver'>('general'), espera = $state<Accion | null>(null);
	/** La próxima tecla que se toque queda en esa acción. Escape lo deja como estaba. */
	function oye(e: KeyboardEvent) { if (!espera) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code !== 'Escape' && reservada(e.code)) return; if (e.code !== 'Escape') { j.ajustes.teclas = asignar(j.ajustes.teclas, espera, e.code); j.guardar(); } espera = null; }
</script>

<svelte:window onkeydowncapture={oye} />
{#snippet dos(que: string, nota: string, valor: boolean, pon: (v: boolean) => void)}
	<div class="opcion"><p><b>{T(que)}</b>{#if nota}{T(nota)}{/if}</p><div class="tres" role="radiogroup" aria-label={T(que)}>{#each [true, false] as v (v)}<button role="radio" aria-checked={valor === v} class={{ si: valor === v }} onclick={() => { pon(v); j.guardar(); }}>{v ? T('Sí') : T('No')}</button>{/each}</div></div>
{/snippet}

<div class="caja" role="dialog" aria-label={T('Ajustes')}>
	<h2>{T('Ajustes')}</h2>
	<div class="tres partes" role="tablist">{#each partes as [p, t] (p)}<button role="tab" aria-selected={parte === p} class={{ si: parte === p }} onclick={() => (parte = p)}>{T(t)}</button>{/each}</div>
	{#if parte === 'general'}
		{#if cuenta.hay}<div class="cuenta"><p>{#if cuenta.nombre}<b>{cuenta.nombre}</b>{cuenta.guardado === 'mal' ? T('Ahora no se pudo guardar en tu cuenta. Tu avance sigue en este aparato.') : T('Tu avance se guarda en tu cuenta NiniDev20.')}{:else}{T('Con tu cuenta NiniDev20 guardas tu avance y lo sigues en otro aparato.')}{/if}</p><a class="pieza mar" href={CUENTA}>{cuenta.nombre ? T('Ver mi cuenta') : T('Iniciar sesión')}</a></div>{/if}
		<label for="nombre">{T('Tu nombre en la carrera')}</label><input id="nombre" maxlength="14" autocomplete="off" placeholder={T('Tú')} bind:value={j.ajustes.nombre} onchange={() => j.guardar()} />
		<label for="musica">{T('Música')}</label><input id="musica" type="range" min="0" max="1" step="0.05" bind:value={j.ajustes.musica} oninput={() => j.guardar()} />
		<label for="efectos">{T('Motor y efectos')}</label><input id="efectos" type="range" min="0" max="1" step="0.05" bind:value={j.ajustes.efectos} oninput={() => j.guardar()} />
		<span>{T('Dibujo')}</span><div class="tres">{#each calidades as [c, t] (c)}<button class={{ si: j.ajustes.calidad === c }} onclick={() => { j.ajustes.calidad = c; j.guardar(); }}>{T(t)}</button>{/each}</div>
		<span>{T('Idioma')}</span><div class="tres">{#each lenguas as [l, t] (l)}<button class={{ si: j.ajustes.idioma === l }} onclick={() => { j.ajustes.idioma = l; hablar(l); j.guardar(); }}>{T(t)}</button>{/each}</div>
		<p class="dato">{T('{0} cuadros por segundo · dibujo {1} · jugable en {2} s', j.medida.cuadros, T(j.medida.calidad), (j.medida.jugable / 1000).toFixed(1))}</p>
		<p class="dato"><a href="https://ninidev20.dev/privacidad" target="_blank">{T('Contamos cuánta gente juega, sin saber quién eres')}</a></p>
	{:else if parte === 'controles'}
		{#if j.aparato === 'tactil'}
			<p>{T('Arrastra el dedo para doblar. Deja puesto Derrapar en la curva y suéltalo al salir. Turbo quema el tanque de sol, y el dibujo usa tu objeto.')}</p>
			<span>{T('Los botones van a la')}</span><div class="tres"><button class={{ si: j.ajustes.zurdo }} onclick={() => { j.ajustes.zurdo = true; j.guardar(); }}>{T('Izquierda')}</button><button class={{ si: !j.ajustes.zurdo }} onclick={() => { j.ajustes.zurdo = false; j.guardar(); }}>{T('Derecha')}</button></div>
			<label for="dedos">{T('Tamaño de los botones')}</label><input id="dedos" type="range" min="0.8" max="1.25" step="0.05" bind:value={j.ajustes.dedos} oninput={() => j.guardar()} />
		{:else}
			{@render dos('Acelera solo', '', j.ajustes.solo, (v) => (j.ajustes.solo = v))}
			<ul>{#each ACCIONES as [a, t] (a)}<li><span>{T(t)}</span><button class={{ oye: espera === a }} aria-label={`${T(t)}: ${nombreTecla(teclaDe(j.ajustes.teclas, a))}`} onclick={() => (espera = espera === a ? null : a)}>{espera === a ? T('Toca una tecla…') : nombreTecla(teclaDe(j.ajustes.teclas, a))}</button></li>{/each}</ul>
			<p class="dato">{T('Las flechas también sirven para manejar.')} {T('Con un control: gatillo derecho o el botón de abajo para acelerar, gatillo izquierdo para frenar, botón de hombro derecho para derrapar, botón de la izquierda para el turbo y botón de arriba para el objeto.')}</p>
			{#if Object.keys(j.ajustes.teclas).length}<button class="pieza chica" onclick={() => { j.ajustes.teclas = {}; j.guardar(); }}>{T('Las de siempre')}</button>{/if}
		{/if}
	{:else}
		{@render dos('Cámara más quieta', 'Sin temblores, inclinación ni acercamientos.', j.ajustes.quieta, (v) => (j.ajustes.quieta = v))}
		{@render dos('Colores fáciles de distinguir', 'Las chispas del derrape van de azul a naranja y a blanco, y los rivales del mapita se ven más claros.', j.ajustes.contraste, (v) => (j.ajustes.contraste = v))}
		{@render dos('Ver los gestos de los demás', 'En las carreras con gente. Nadie puede escribirte: solo hay seis gestos.', j.ajustes.gestos, (v) => (j.ajustes.gestos = v))}
	{/if}
	<button class="pieza sol" data-volver onclick={cerrar}>{T('Listo')}</button>
</div>

<style>
	.caja { width: min(500px, 100%); background: var(--crema); color: var(--tinta); padding: 20px 24px 24px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 7px; max-height: 100%; overflow: auto; }
	h2, b { font-weight: 400; } h2 { font-size: 42px; line-height: 1; } label, .caja > span { margin-top: 5px; } button:focus-visible, input:focus-visible { outline-color: var(--rojo); }
	input:not([type=range]) { min-height: 46px; padding: 4px 10px; border: 4px solid var(--tinta); background: #fff; font-size: 22px; } input[type=range] { accent-color: var(--rojo); height: 34px; width: 100%; }
	.tres { display: flex; gap: 8px; } .tres button { flex: 1; min-height: 44px; border: 4px solid var(--tinta); } .tres .si { background: var(--tinta); color: var(--crema); } .partes { margin-bottom: 6px; } .partes .si { background: var(--rojo); }
	.cuenta { display: flex; align-items: center; gap: 14px; background: #ead9b8; padding: 8px 14px 12px; font-size: 20px; } .cuenta p { flex: 1; } .cuenta b { display: block; font-size: 25px; overflow-wrap: anywhere; } .cuenta .pieza { margin: 4px 0; padding-inline: 16px; }
	.opcion { display: grid; gap: 7px; margin: 8px 0; } .opcion b { display: block; font-size: 25px; } .opcion p { font-size: 20px; }
	ul { list-style: none; padding: 0; } li { display: flex; align-items: center; gap: 10px; padding: 3px 0; } li span { flex: 1; } li button { min-width: 132px; min-height: 44px; padding: 2px 10px 4px; border: 4px solid var(--tinta); background: #fff; } .oye { background: var(--sol) !important; }
	.dato { font-size: 18px; color: #6a5a86; } .dato a { color: inherit; } .pieza { justify-self: start; margin: 6px 0 0 4px; padding-inline: 30px; } .chica { min-height: 42px; }
</style>
