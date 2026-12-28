<script lang="ts">
	// La luna del marcador: se va llenando de derecha a izquierda, en cuadritos.
	let { k, lado = 48 }: { k: number; lado?: number } = $props();
	const F = [4, 8, 10, 10, 12, 12, 12, 12, 10, 10, 8, 4];
	const filas = $derived(F.map((w, y) => { const x = 6 - w / 2, lleno = Math.round(w * Math.min(1, k)); return { y, x, w, a: x + w - lleno, lleno }; }));
</script>
<svg width={lado} height={lado} viewBox="-1 -1 14 14" shape-rendering="crispEdges" aria-hidden="true">
	{#each filas as f (f.y)}<rect x={f.x - 1} y={f.y - 0.5} width={f.w + 2} height="2" fill="#2c2240" />{/each}
	<rect x="3" y="-1" width="6" height="14" fill="#2c2240" />
	{#each filas as f (f.y)}<rect x={f.x} y={f.y} width={f.w} height="1" fill="#574f8e" />{#if f.lleno}<rect x={f.a} y={f.y} width={f.lleno} height="1" fill="#fff4dc" />{/if}{/each}
	{#if k > 0.55}<rect x="7" y="3" width="2" height="2" fill="#dccfae" /><rect x="8" y="7" width="1" height="1" fill="#dccfae" />{/if}{#if k >= 1}<rect x="3" y="6" width="2" height="2" fill="#dccfae" />{/if}
</svg>
<style>svg { display: block; }</style>
