<script lang="ts">
	// Lo que trae el juego completo. El precio y si ya se puede comprar los dice la cuenta: mientras no se venda, «Muy pronto».
	import { T } from '../juego/idioma.svelte';
	import { acceso } from '../juego/acceso.svelte';
	import { COMPRAR, CUENTA, cuenta } from '../juego/cuenta.svelte';
	import { NOMBRE } from '../config';
	let { cerrar }: { cerrar: () => void } = $props();
	const trae = ['Seis pistas, y cada una cambia distinto', 'Seis pilotos y seis carros', 'Tres copas y doce retos', 'Las seis pistas también con gente y con amigos'];
	const venta = $derived(!!cuenta.precio && !cuenta.pronto);
</script>

<div class="velo"><div class="caja" role="dialog" aria-label={T('El juego completo')}>
	{#if acceso.completo}
		<h2>{T('¡{0} es tuyo!', NOMBRE)}</h2><p>{T('Ya están abiertas las seis pistas, los pilotos, los carros, las copas y los retos.')}</p>
	{:else}
		<h2>{T('El juego completo')}</h2>
		<p>{T('Eso viene en {0} completo:', NOMBRE)}</p>
		<ul>{#each trae as q (q)}<li>{T(q)}</li>{/each}</ul>
		{#if venta}<p>{T('Un solo pago de {0}, sin suscripción. Queda en tu cuenta y lo abres en cualquier aparato.', cuenta.precio)}</p>
			<a class="pieza sol" href={COMPRAR}>{T('Comprar')}</a>
			{#if !cuenta.nombre}<p class="nota">{T('¿Ya lo compraste?')} <a href={CUENTA}>{T('Entra a tu cuenta')}</a></p>{/if}
		{:else}<p><b>{T('Muy pronto.')}</b> {T('Mientras, Costa Mangle es tuya: corre solo, con amigos o con gente.')}</p>{/if}
	{/if}
	<button class={['pieza', !venta && 'sol']} data-volver onclick={cerrar}>{venta && !acceso.completo ? T('Ahora no') : T('Listo')}</button>
</div></div>

<style>
	.caja { width: min(440px, 100%); background: var(--crema); color: var(--tinta); padding: 20px 24px 24px; box-shadow: 0 0 0 5px var(--tinta), 0 9px 0 5px var(--rojo); display: grid; gap: 12px; max-height: 100%; overflow: auto; } h2, b { font-weight: 400; } h2 { font-size: 40px; line-height: 1; } b { color: #b01f36; } ul { list-style: none; padding: 0; display: grid; gap: 6px; } li { background: #ead9b8; padding: 5px 12px 8px; } .pieza { justify-self: start; margin: 4px; padding-inline: 30px; } .nota a { color: #b01f36; }
</style>
