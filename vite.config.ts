import { svelte } from '@sveltejs/vite-plugin-svelte';
import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig, type Plugin } from 'vite';
/** Mete el estilo y el código dentro de la página: un solo viaje a la red y ya se puede jugar. */
function enUnaPagina(): Plugin {
	return { name: 'heliara:en-una-pagina', apply: 'build', enforce: 'post', applyToEnvironment: (e) => e.name === 'client', generateBundle(_o, b) {
		const p = b['index.html']; if (p?.type !== 'asset') return; let h = String(p.source);
		for (const [n, a] of Object.entries(b)) { const t = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
			if (a.type === 'chunk' && a.isEntry) { h = h.replace(new RegExp(`<script[^>]*${t}[^>]*></script>`), '').replace('</body>', () => `<script>(()=>{"use strict";${a.code.replace(/<\/script/g, '<\\/script')}})()</script>\n</body>`); delete b[n]; }
			else if (n.endsWith('.css') && a.type === 'asset') { h = h.replace(new RegExp(`<link[^>]*${t}[^>]*>`), () => `<style>${a.source}</style>`); delete b[n]; } }
		p.source = h;
	} };
}
/** `nube`: la demo, para /heliara/. `nube-linea`: la demo con las salas encendidas. `nube-completa`: todo, con salas. */
const segun = (modo: string): Plugin => ({ name: 'heliara:modo', transformIndexHtml: (h) => { if (modo.startsWith('nube')) h = h.replace('name="heliara:cuenta" content=""', 'name="heliara:cuenta" content="/cuenta/api/"'); if (modo === 'nube-linea' || modo === 'nube-completa') h = h.replace('name="heliara:linea" content=""', 'name="heliara:linea" content="linea/"'); return modo === 'nube' || modo === 'nube-linea' ? h.replace('name="heliara:demo" content=""', 'name="heliara:demo" content="si"') : h; } });
export default defineConfig(({ mode }) => ({ base: './', plugins: [svelte(), segun(mode), enUnaPagina(), ...(mode.startsWith('nube') ? [cloudflare()] : [])], build: { target: 'es2022', modulePreload: false, assetsInlineLimit: 100000 } }));
