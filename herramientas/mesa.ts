// Corre el juego YA COMPILADO sin navegador: una página de mentira, un WebGL de verdad por software y un
// reloj que se mueve a mano. (La idea viene de Pumzaka.) Se usa con `bun run mesa archivo.mts`.
import crear from 'gl';
import sharp from 'sharp';
import { Window } from 'happy-dom';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
export async function abrir(w: number, h: number, tactil = false) {
	const win = new Window({ url: 'https://juego.prueba/#prueba', width: w, height: h, settings: { disableCSSFileLoading: true, disableJavaScriptFileLoading: true } } as never) as unknown as Record<string, any>;
	const html = readFileSync('dist/index.html', 'utf8'), gl = crear(w, h, { preserveDrawingBuffer: true, antialias: true }) as any, errores: unknown[] = [];
	win.document.head.innerHTML = `<meta name="heliara:demo" content="${process.env.DEMO ?? ''}"><meta name="heliara:cuenta" content="${process.env.CUENTA ?? ''}">`; win.document.body.innerHTML = '<div id="app"></div>';
	let cola: ((t: number) => void)[] = [], ahora = 0;
	// Dibujar por software es lo lento: entre foto y foto se puede jugar sin pintar.
	let pinta = true; for (const k of ['drawElements', 'drawArrays']) { const f = gl[k].bind(gl); gl[k] = (...a: unknown[]) => { if (pinta) f(...a); }; }
	win.HTMLCanvasElement.prototype.getContext = (t: string) => (t === 'webgl' ? gl : null);
	Object.defineProperty(win.HTMLElement.prototype, 'clientWidth', { get: () => w, configurable: true }); Object.defineProperty(win.HTMLElement.prototype, 'clientHeight', { get: () => h, configurable: true });
	win.HTMLElement.prototype.setPointerCapture = () => {};
	win.matchMedia = (q: string) => ({ matches: q.includes('coarse') ? tactil : false, addEventListener() {} });
	win.requestAnimationFrame = (f: (t: number) => void) => cola.push(f);
	if (tactil) win.ontouchstart = null;
	for (const [k, v] of [['language', process.env.LENGUA ?? 'es-PA'], ['languages', [process.env.LENGUA ?? 'es-PA']]] as const) Object.defineProperty(win.navigator, k, { value: v, configurable: true });
	for (const k of ['window', 'document', 'navigator', 'location', 'history', 'localStorage', 'HTMLElement', 'Element', 'Node', 'Text', 'Comment', 'Event', 'CustomEvent', 'KeyboardEvent', 'MouseEvent', 'matchMedia', 'requestAnimationFrame', 'HTMLCanvasElement', 'HTMLInputElement', 'HTMLMediaElement', 'SVGElement', 'getComputedStyle', 'DocumentFragment', 'HTMLTemplateElement', 'MutationObserver', 'customElements', 'addEventListener', 'removeEventListener', 'innerWidth', 'innerHeight'])
		Object.defineProperty(globalThis, k, { value: k === 'window' ? win : typeof win[k] === 'function' && /^(add|remove|get|match|request)/.test(k) ? win[k].bind(win) : win[k], configurable: true, writable: true });
	(globalThis as any).devicePixelRatio = 1;
	process.on('unhandledRejection', (e) => errores.push(e));
	const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n'), f = join(mkdtempSync(join(tmpdir(), 'hel-')), 'juego.mjs');
	writeFileSync(f, js.replace(/<\\\/script/g, '</script'));
	await import(f);
	for (let i = 0; i < 400 && win.heliara?.listo !== 1; i++) await new Promise((r) => setTimeout(r, 20));
	return {
		win, gl, errores, pintar(si: boolean) { pinta = si; }, get j() { return win.heliara; },
		async pasar(seg: number, cada?: (t: number) => void, hz = 60) { for (let i = 0; i < seg * hz; i++) { cada?.(i / hz); const q = cola; cola = []; ahora += 1000 / hz; for (const g of q) g(ahora); if (i % 20 === 0) await new Promise((r) => setTimeout(r, 0)); } },
		tecla(c: string, abajo = true) { win.dispatchEvent(new win.KeyboardEvent(abajo ? 'keydown' : 'keyup', { code: c, bubbles: true })); },
		toque(t: string, id: number, x: number, y: number, en?: string) { win.document.elementFromPoint = () => (en ? win.document.querySelector(`[data-b="${en}"]`) : win.document.querySelector('.zona')); const e = new win.Event(t, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'changedTouches', { value: [{ identifier: id, clientX: x, clientY: y }] }); win.document.querySelector('.zona').dispatchEvent(e); },
		boton(t: string) { const b = [...win.document.querySelectorAll('button')].find((q: any) => q.textContent.trim() === t || q.getAttribute('aria-label') === t) as any; if (!b) throw new Error('No hay botón ' + t); b.click(); },
		texto: () => win.document.getElementById('app').textContent.replace(/\s+/g, ' '),
		html: () => win.document.getElementById('app').innerHTML as string,
		async foto(ruta: string) { const d = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); for (let i = 3; i < d.length; i += 4) d[i] = 255; await sharp(Buffer.from(d), { raw: { width: w, height: h, channels: 4 } }).flip().jpeg({ quality: 88 }).toFile(ruta); }
	};
}
