<script lang="ts" module>
	// Dibujitos de los objetos, de 12 × 12, escritos letra por letra.
	const T: Record<string, string> = { k: '#2c2240', r: '#f0384a', w: '#fff4dc', y: '#ffc21a', o: '#ff7a1f', b: '#6e3c28', c: '#d2914c', g: '#a9b4d6', a: '#4cc4ee', m: '#5b4f92', v: '#3fae4c' };
	const D = [
		'............/...bbbbbb.../..bccccccb../..bcwccccb../.bccccccccb./.bcwccccccb./.bccccccccb./bccwccccccccb/bcccccccccccb/bbbbbbbbbbbb',
		'....kkkk..../..kkrrrrkk../.krrwrrrrrk./.krwrrrrrrk./krrrrrrrrrrk/krrrrrrrrrrk/kwrrwrrwrrwk/kwwrwwrwwwwk/.kwwwwwwwwk./.kwwwwwwwwk./..kkwwwwkk../....kkkk....',
		'............/............/...kkkkkk.../.kkcyccyckk./kcyccwccycck/kyccyccwccyk/kcwccyccycck/kkcyccycccck/.kkkcccckkk./...kkkkkk...',
		'............/....kkk...../...kkykk..../oookkkkk..../..okkkkkk..k/....kmmmkkkk/....kmmmmkkk/.....kmmkk../......kk..../.....o.o....',
		'............/....kk.kk.../...kwwkwwk../...kwwwwwk../...kwwwwwk../...kkkkkkk../...krrrrrk../.kkkkkkkkkkk/kwwwwwwwwwwk/.kwkwkwkwwk./..kkkkkkkk..',
		'....kkkk..../..kkggggkk../.kggwggggkk./kggggggggggk/kggggggggggk/.kkkkkkkkkk./..a..a..a.../..a..a..a..a/.....a.....a/.a..a...a.../.a......a...',
		'............/.kkkkkkkkkk./.krrrrrrrrk./.kaaaaaaaak./.kawaaaawak./.kaaaaaaaak./kkrryrryrrkk/.kryyryyryk./.kwrkkkkrwk./.krrkkkkrrk./.kkkkkkkkkk./..kk....kk..',
		'............/.rr......rr./r.r.kk.k.r.r/rr.kwkwk..rr/.r..k.k...r./..rrrrrrrr../.rrrwrrwrrr./.rrkrrrrkrr./r.rrrkkrrr.r/.r.rrrrrr.r./r..r.rr.r..r/............',
		'............/.vvv..vv..../vvvvvvvvvv../.vvvvvvvvvv./..vvvvvvvv../...k.vvv..../..kk...kk.k./.kbbk.kbbkk./kbbbbkbbkbbk/.kbbk.kk.kk./k.k.k.k.k.k./............',
		'............/......vv..../.....bvvv.../...kkkbkk.../..kyyyyook../.kywyyyook../.kyyyyoook../.kyyyoorok../..kyooorrk../..kkooorkk../....kkkk....',
		'.....kk...../...kkrrkk.../..kryyrryk../.kryywwyyrk./krryywwyyrrk/kkkkkkkkkkkk/.....kk...../.....kk...../.....kk...../.....kk.k.../.....kk.k.../......kk....',
		'....kkkk..../...kccccrk../...krrrrk.../..kkcccckk../.kccccccccc./kccccrrccccc/kcccrkkrcccc/kcccrkkrcccc/kccccrrccccc/.kcccccccck./..kkkkkkkk../.r..r...r.r.',
		'......kk..../......rr..../...kkkkkk.../...kwwwwk.../...kwakak.../...kwwwwk.k./kk.kkkkkkkkk/krrrrrrrrrrk/kwwwwwwwwwk./.krrrrrrrk../aakkkkkkkaa./.aa.aaa.aa..',
		'............/..a..a...a../.a..a..a..a./..kkk..a..../.kaawk...a../.kaaakkkkk../.kaaakrrrrk./.kaaakrrrrkk/.kkkkkrrrrk./...kk.kkkkk./...kk......./..kkkk......'
	].map((d) => d.split('/').flatMap((f, y) => { const l: { x: number; y: number; w: number; c: string }[] = []; for (let x = 0; x < f.length; x++) { const u = l[l.length - 1]; if (f[x] === '.') continue; if (u && u.x + u.w === x && u.c === T[f[x]]) u.w++; else l.push({ x, y, w: 1, c: T[f[x]] }); } return l; }));
	export const MANGO = 9;
</script>
<script lang="ts">
	let { n, lado = 48 }: { n: number; lado?: number } = $props();
</script>
<svg width={lado} height={lado} viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">{#each D[n] ?? [] as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height="1" fill={r.c} />{/each}</svg>
<style>svg { display: block; }</style>
