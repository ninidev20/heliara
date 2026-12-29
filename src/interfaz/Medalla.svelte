<script lang="ts">
	// Medalla de 10 × 12 cuadritos. `n`: 0 oro, 1 plata, 2 bronce, 3 vacía.
	let { n, lado = 40 }: { n: number; lado?: number } = $props();
	const C = [['#ffc21a', '#fff0b0', '#d98a12'], ['#c9d3ea', '#ffffff', '#8d9bc4'], ['#d8854a', '#ffc08a', '#9a5228'], ['#57497a', '#6a5b90', '#463a66']], c = $derived(C[n] ?? C[3]);
</script>
<svg width={(lado * 10) / 12} height={lado} viewBox="0 0 10 12" shape-rendering="crispEdges" aria-hidden="true">
	<path d="M1 0h3v4H1zM6 0h3v4H6zM3 3h4v2H3z" fill={n > 2 ? '#463a66' : '#f0384a'} /><path d="M2 4h6v1h1v1h1v4H9v1H8v1H2v-1H1v-1H0V6h1V5h1z" fill="#2c2240" /><path d="M3 5h4v1h1v1h1v2H8v1H7v1H3v-1H2V9H1V7h1V6h1z" fill={c[0]} /><path d="M3 6h2v1H3v2H2V7h1z" fill={c[1]} /><path d="M7 7h1v2H7v1H4V9h3z" fill={c[2]} />
</svg>
<style>svg { display: block; flex: none; }</style>
