<script lang="ts">
	import { T, terminacion } from '../juego/idioma.svelte';
	import { reloj } from '../juego/ajustes';
	import type { Juego } from '../juego/juego.svelte';
	import { LLENO } from '../nucleo/objetos';
	import Icono, { MANGO } from './Icono.svelte';
	import Luna from './Luna.svelte';
	import Medalla from './Medalla.svelte';
	import { PASOS } from '../nucleo/escuela';
	import { Ruta } from '../nucleo/pista';
	let { j }: { j: Juego } = $props();
	const h = $derived(j.hud), solo = $derived(j.modo === 'reloj'), tactil = $derived(j.aparato === 'tactil'), pr = $derived(j.modo === 'reto' ? j.prueba : null), meta0 = $derived(pr ? [0, 1, 2].find((i) => h.t < pr.tiempos[i]) ?? 3 : 3);
	const linea = (r: Ruta) => { let s = ''; for (let i = 0; i < r.X.length; i += 6) s += `${s ? 'L' : 'M'}${r.X[i].toFixed(0)} ${r.Z[i].toFixed(0)}`; return s; };
	const vuelta = $derived(linea(j.pista.ruta) + 'Z'), atajo = $derived(linea(j.pista.atajo)), meta = $derived(j.pista.ruta.en(0)), arco = $derived(j.pista.ruta.en(j.pista.luna));
	/** El mapita se ajusta a lo que mida cada pista. */
	const caja = $derived.by(() => { const r = j.pista.ruta, x = Math.min(...r.X) - 16, z = Math.min(...r.Z) - 16; return `${x} ${z} ${Math.max(...r.X) + 16 - x} ${Math.max(...r.Z) + 16 - z}`; });
	const CELDAS = 10;
	const consejos = $derived(['', T('Justo antes del ¡ya!, deja puesto {0}', j.boton('turbo')), T('En la curva, deja puesto {0} mientras doblas', j.boton('derrapa')), T('¡Eso! Suéltalo y sales disparado'), T('{0} quema el sol del tanque', j.boton('turbo')), '']);
	const paso = $derived(j.clase ? PASOS[Math.min(h.paso, PASOS.length - 1)] : null);
	/** Cómo se hace cada paso, con los botones que de verdad está usando. */
	const como = $derived.by(() => { if (!paso) return ''; const q = j.aparato; switch (paso.id) {
		case 'mangos': return q === 'tactil' ? T('El carro acelera solo. Arrastra un dedo para doblar.') : q === 'control' ? T('Acelera con el gatillo derecho y dobla con la palanca.') : T('Acelera con {0} y dobla con {1} y {2}.', j.boton('va'), j.boton('izq'), j.boton('der'));
		case 'derrape': return T('En la curva, deja puesto {0} mientras doblas. Cuando salgan chispas, suéltalo.', j.boton('derrapa'));
		case 'turbo': return T('Los mangos y los derrapes llenan tu tanque de sol. Deja puesto {0}.', j.boton('turbo'));
		case 'pinata': return T('Pásale por encima: adentro viene un objeto.');
		case 'objeto': return q === 'tactil' ? T('Toca su dibujo. Si lo arrastras hacia abajo, sale para el otro lado.') : T('Toca {0}. Si frenas a la vez, sale para el otro lado.', j.boton('objeto'));
		case 'luna': return T('Tus derrapes llenan la luna. Esta ya está llena: búscala en el mapita.');
		default: return T('La marea bajó. Sigue la raya amarilla del mapita.'); } });
</script>

<div class={['hud', { tactil, contraste: j.ajustes.contraste, clase: !!paso, zurdo: j.ajustes.zurdo }]} style:--e={j.ajustes.dedos}>
	{#if paso}<div class={['leccion', { bien: h.bien }]} role="status"><small>{h.bien ? T('¡Bien!') : T('Paso {0} de {1}', h.paso + 1, PASOS.length)}</small><b>{T(paso.que)}</b><p>{como}</p><div class="barra"><i style:width="{Math.min(1, h.hace / paso.n) * 100}%"></i></div></div>{/if}
	{#if paso}<!-- la escuela no lleva puesto -->
	{:else if pr}<div class="reto borde"><Medalla n={meta0} lado={56} /><div><small>{T(pr.nombre)}</small><b>{Math.floor(h.hace)}/{pr.n}</b></div></div>
	{:else if solo}<div class="reto borde">{#if j.reto}<Medalla n={j.reto.n} lado={56} /><div><small>{T(j.reto.nombre)}</small><b>{reloj(j.reto.t)}</b></div>{:else}<Medalla n={0} lado={56} /><div><small>{T('Tu tiempo')}</small><b>{reloj(j.tiempos?.t ?? 0)}</b></div>{/if}</div>
	{:else}<div class="lugar borde" data-l={h.lugar}><b>{h.lugar}</b><i>{terminacion(h.lugar)}</i><small>{T('de {0}', h.total)}</small></div>{/if}
	<div class="vuelta borde">{#if paso}<b>{T('Escuela')}</b>{:else if pr}<b>{meta0 < 3 ? T('Hasta {0}', reloj(pr.tiempos[meta0])) : T('Tiempo')}</b>{:else if j.modo === 'elimina'}<b class={{ ultima: h.lugar > 1 && j.puntos.length === h.lugar }}>{h.sale ? T('Sale el último en {0}', h.sale) : T('Eliminación')}</b>{:else if h.vuelta === h.vueltas}<b class="ultima">{T('Última vuelta')}</b>{:else}<b>{T('Vuelta {0}/{1}', h.vuelta, h.vueltas)}</b>{/if}<span>{reloj(h.t)}</span></div>
	<svg class="mapa" viewBox={caja} aria-hidden="true"><path d={vuelta} class="o" /><path d={vuelta} class="c" />{#if h.abierto}<path d={atajo} class="t" />{/if}<rect x={arco.x - 9} y={arco.z - 9} width="18" height="18" fill={h.luna >= 1 ? '#fff4dc' : '#8f83d8'} stroke="#2c2240" stroke-width="5" /><rect x={meta.x - 3} y={meta.z - 12} width="6" height="24" fill="#2c2240" />
		{#each j.puntos.filter((p) => !p.yo) as p, i (i)}<rect x={p.x - 7} y={p.z - 7} width="14" height="14" fill={j.ajustes.contraste ? '#ffffff' : p.c} stroke="#2c2240" stroke-width={j.ajustes.contraste ? 6 : 4} />{/each}
		{#each j.puntos.filter((p) => p.yo) as p (0)}<rect x={p.x - 11} y={p.z - 11} width="22" height="22" fill="#f0384a" stroke="#fff4dc" stroke-width="6" />{/each}</svg>
	{#if !tactil}
		{#if h.nivel}<div class="rayas" aria-hidden="true">{#each [1, 2, 3] as n (n)}<i class={{ si: h.nivel >= n }}></i>{/each}</div>{/if}
		<div class={['tanque', { quema: h.quemando }]} aria-label={T('Tanque de sol')}><span class="borde">{h.vel}<small> km/h</small></span><div>{#each { length: CELDAS } as _, i (i)}<i class={{ si: h.tanque * CELDAS > i + 0.3, medio: h.tanque * CELDAS > i && h.tanque * CELDAS <= i + 0.3 }}></i>{/each}</div></div>
	{/if}
	{#if !tactil && !solo}<div class={['bolsa', { cargada: h.frutas >= LLENO }]} aria-label={T('Objetos')}><div class="uno">{#if h.rueda && !h.bolsa.length}<Icono n={h.rueda - 1} lado={60} />{:else if h.bolsa.length}<Icono n={h.bolsa[0]} lado={60} />{/if}</div><div class="dos">{#if h.rueda && h.bolsa.length === 1}<Icono n={h.rueda - 1} lado={32} />{:else if h.bolsa.length > 1}<Icono n={h.bolsa[1]} lado={32} />{/if}</div></div>{/if}
	{#if !solo}<div class={['frutas', 'borde', { llena: h.frutas >= LLENO }]}><Icono n={MANGO} lado={34} />{h.frutas}<small>/{LLENO}</small></div>{/if}
	<div class={['luna', { llena: h.luna >= 1 }]} aria-label={T('Luna')}><Luna k={h.luna} lado={52} /></div>
	{#if j.linea}<ul class="dichos">{#each j.dichos as d (d.k)}<li><b>{d.nombre}</b> {T(j.gesto(d.n))}</li>{/each}</ul>{/if}
	{#if j.sinSenal}<p class="senal">{T('Se fue la señal. Volviendo a entrar…')}</p>{/if}
	{#if h.mojado}<div class="agua"></div>{/if}
	{#if h.dice && !paso && !h.aviso && !h.alReves}{#key h.diceN}<p class="dice borde"><b>{h.dice}</b>{#if h.diceQue}<span>{h.diceQue}</span>{/if}</p>{/key}{/if}
	{#if h.cuenta}{#key h.cuenta}<div class={['cuenta', { ya: h.cuenta < 0 }]}>{h.cuenta < 0 ? T('¡Ya!') : h.cuenta}</div>{/key}{/if}
	{#if h.alReves}<div class="aviso borde rojo"><b>{T('¡Vas al revés!')}</b></div>
	{:else if h.aviso && !paso}{#key h.avisoN}<div class="aviso borde"><b>{h.aviso}</b>{#if h.aviso2}<span>{h.aviso2}</span>{/if}</div>{/key}{/if}
	{#if consejos[h.consejo] && !h.aviso && !h.dice}<p class="consejo">{consejos[h.consejo]}</p>{/if}
</div>

<style>
	.hud { position: fixed; inset: 0; pointer-events: none; }
	b, i { font-weight: 400; font-style: normal; }
	.lugar { position: absolute; left: var(--i); top: var(--a); line-height: .78; white-space: nowrap; } .lugar b { font-size: clamp(82px, 17vmin, 136px); } .lugar i { font-size: clamp(38px, 7vmin, 60px); } .lugar small { font-size: 26px; margin-left: 6px; }
	.reto { position: absolute; left: var(--i); top: var(--a); display: flex; align-items: center; gap: 10px; line-height: .95; } .reto small { display: block; font-size: 22px; } .reto b { font-size: 34px; font-variant-numeric: tabular-nums; }
	.lugar[data-l='1'] b, .lugar[data-l='1'] i { color: var(--sol); }
	.vuelta { position: absolute; right: var(--d); top: var(--a); text-align: right; display: grid; font-size: 28px; line-height: 1; } .vuelta b { font-size: 32px; } .ultima { color: var(--sol); } .vuelta span { font-variant-numeric: tabular-nums; }
	.mapa { position: absolute; right: var(--d); top: calc(var(--a) + 78px); width: clamp(104px, 21vmin, 172px); overflow: visible; }
	.mapa path { fill: none; stroke-linejoin: round; } .o { stroke: #2c2240; stroke-width: 24; } .c { stroke: #fff4dc; stroke-width: 12; } .t { stroke: #ffc21a; stroke-width: 11; stroke-dasharray: 14 9; }
	.tanque { position: absolute; right: var(--d); bottom: var(--b); text-align: right; font-size: 52px; line-height: 1; } .tanque small { font-size: 24px; } .tanque div { display: flex; gap: 4px; margin-top: 8px; padding: 5px; background: var(--tinta); } .tanque i { width: 19px; height: 26px; background: #574878; } .tanque .medio { background: #a8702c; } .tanque .si { background: var(--sol); box-shadow: inset 0 -7px 0 var(--naranja), inset 0 4px 0 #fff0b0; } .quema .si { animation: arde .12s steps(2) infinite; }
	@keyframes arde { 50% { background: #fff4dc; } }
	.cuenta { position: absolute; left: 0; right: 0; top: 24%; text-align: center; font-size: clamp(150px, 40vmin, 300px); line-height: .8; color: var(--crema); text-shadow: -6px 0 var(--tinta), 6px 0 var(--tinta), 0 -6px var(--tinta), 0 6px var(--tinta), 6px 6px var(--tinta), -6px 6px var(--tinta), 6px -6px var(--tinta), -6px -6px var(--tinta), 0 14px var(--rojo); animation: cae .85s steps(9) both; } .ya { color: var(--sol); }
	@keyframes cae { from { transform: scale(1.7); opacity: 0; } 25% { transform: none; opacity: 1; } 80% { opacity: 1; } to { opacity: 0; } }
	.aviso { position: absolute; left: 12px; right: 12px; top: 25%; text-align: center; display: grid; gap: 8px; animation: entra .25s steps(5) both; } .aviso b { font-size: clamp(46px, 10vmin, 84px); line-height: .9; color: var(--sol); } .aviso span { font-size: clamp(24px, 4.4vmin, 34px); } .rojo b { color: #ff8b8f; }
	@keyframes entra { from { transform: translateX(-60px); opacity: 0; } }
	.consejo { position: absolute; left: 0; right: 0; margin: 0 auto; bottom: calc(var(--b) + 12px); background: var(--tinta); padding: 8px 16px 10px; font-size: 25px; max-width: min(92vw, 520px); width: max-content; text-align: center; }
	.tactil .consejo { bottom: auto; top: 30%; }
	.bolsa { position: absolute; left: 50%; translate: -50% 0; top: var(--a); display: flex; align-items: flex-end; } .bolsa > div { background: var(--crema); border: 5px solid var(--tinta); display: grid; place-items: center; } .uno { width: 84px; height: 84px; box-shadow: inset 0 -7px 0 #2c224026; } .dos { width: 50px; height: 50px; margin-left: -5px; } .cargada > .uno { background: var(--sol); animation: brilla .5s steps(2) infinite; }
	@keyframes brilla { 50% { background: #ffe27a; } }
	.frutas { position: absolute; left: var(--i); top: calc(var(--a) + clamp(76px, 15vmin, 120px)); display: flex; align-items: center; gap: 6px; font-size: 32px; line-height: 1; } .frutas small { font-size: 22px; } .llena { color: var(--sol); }
	.luna { position: absolute; left: var(--i); top: calc(var(--a) + clamp(120px, 21vmin, 172px)); } .luna.llena { animation: sube .6s steps(3) infinite alternate; }
	@keyframes sube { to { transform: translateY(-6px) scale(1.12); } }
	.dice { position: absolute; left: 12px; right: 12px; top: 24%; text-align: center; display: grid; gap: 4px; animation: entra .2s steps(4) both; } .dice b { font-size: clamp(32px, 6vmin, 50px); line-height: .95; color: var(--sol); } .dice span { font-size: clamp(22px, 3.6vmin, 29px); }
	.rayas { position: absolute; right: var(--d); bottom: calc(var(--b) + 104px); display: flex; gap: 6px; } .rayas i { width: 26px; height: 14px; background: #574878; box-shadow: 0 0 0 4px var(--tinta); } .rayas .si { background: var(--crema); }
	.dichos { position: absolute; left: var(--i); top: calc(var(--a) + clamp(180px, 30vmin, 250px)); list-style: none; padding: 0; display: grid; gap: 5px; justify-items: start; } .dichos li { background: var(--tinta); padding: 3px 10px 5px; font-size: 20px; } .dichos b { color: var(--sol); } .senal { position: absolute; left: 0; right: 0; margin: 0 auto; width: max-content; max-width: 92vw; bottom: calc(var(--b) + 64px); background: var(--rojo); padding: 7px 14px 9px; }
	.tactil .senal { bottom: auto; top: 40%; }
	.leccion { position: absolute; left: 0; right: 0; margin: 0 auto; bottom: calc(var(--b) + 10px); width: min(470px, 92vw); background: var(--tinta); padding: 10px 18px 16px; line-height: 1.05; } .leccion small { font-size: 18px; color: #cfc4e4; } .leccion b { display: block; font-size: 32px; line-height: .95; color: var(--sol); } .leccion p { font-size: 22px; margin-top: 5px; } .barra { height: 10px; background: #574878; margin-top: 10px; } .barra i { display: block; height: 100%; background: var(--sol); } .bien { box-shadow: inset 0 0 0 5px var(--mar); } .bien small { color: #7ff0e4; } .bien .barra i { background: var(--mar); }
	.tactil .leccion { bottom: auto; top: calc(var(--a) + 60px); left: calc(var(--i) + 70px); right: auto; margin: 0; width: min(420px, calc(100vw - 104px - 246px * var(--e))); } .tactil.zurdo .leccion { left: auto; right: calc(var(--d) + clamp(104px, 22vmin, 184px)); width: min(420px, calc(100vw - 144px - 246px * var(--e))); }
	@media (max-width: 900px) { .hud:not(.tactil) .leccion { margin: 0; left: var(--i); right: auto; } }
	.agua { position: absolute; inset: 0; background: linear-gradient(#2c5a9a66, #2c5a9a1c 60%); }
	@media (max-aspect-ratio: 1/1) { .leccion { bottom: auto; top: calc(var(--a) + 214px); width: min(400px, 92vw); } .hud.tactil .leccion { left: 0; right: 0; margin: 0 auto; top: calc(var(--a) + 214px); width: min(400px, 92vw); } .frutas { top: calc(var(--a) + 118px); } .luna { top: calc(var(--a) + 160px); } .dice { top: 27%; } .consejo { bottom: auto; top: 27%; font-size: 22px; } .lugar small { display: block; margin: 12px 0 0 2px; } }
	@media (max-height: 460px) { .dichos { top: calc(var(--a) + 150px); } .dichos li { font-size: 17px; } .leccion { width: 330px; padding: 6px 12px 10px; } .leccion b { font-size: 25px; } .leccion p { font-size: 18px; margin-top: 2px; } .leccion small { font-size: 16px; } .barra { height: 7px; margin-top: 6px; } .frutas { top: calc(var(--a) + 66px); font-size: 27px; } .luna { top: calc(var(--a) + 100px); scale: .85; transform-origin: left top; } .dice { top: 17%; } .bolsa { scale: .8; transform-origin: top; } .mapa { top: calc(var(--a) + 66px); width: 92px; } .lugar b { font-size: 74px; } .aviso { top: 18%; } .cuenta { top: 18%; } .tactil .consejo { top: 34%; font-size: 22px; } }
	/* Teléfono chico de pie: la clase se queda arriba, entre la pausa y los botones. */
	@media (max-aspect-ratio: 1/1) and (max-height: 700px) { .hud.tactil .leccion { left: var(--i); right: auto; margin: 0; top: calc(var(--a) + 54px); width: calc(100vw - 136px); padding: 5px 9px 8px; } .leccion b { font-size: 21px; } .leccion p { font-size: 16px; margin-top: 2px; } .leccion small { font-size: 15px; } .barra { height: 6px; margin-top: 5px; } .clase .frutas, .clase .luna { display: none; } }
	@media (max-width: 380px) { .reto { gap: 5px; } .reto > :global(svg) { width: 32px; height: 38px; } .reto small { font-size: 18px; } .reto b { font-size: 24px; } }
	@media (max-width: 350px) { .vuelta { font-size: 22px; } .vuelta b { font-size: 26px; } .mapa { width: 92px; top: calc(var(--a) + 62px); } }
</style>
