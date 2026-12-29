// Teclado, dedos o control de consola: todo termina en el mismo Mando.
import { topar } from '../nucleo/azar';
import type { Mando } from '../nucleo/carro';
import { mapaDe, type Teclas } from './teclas';

export type Aparato = 'teclado' | 'tactil' | 'control';
export type Boton = 'derrapa' | 'turbo' | 'frena' | 'pausa' | 'objeto' | 'habla';
/** Cuánto hay que correr el dedo para doblar a fondo. */
export const RECORRIDO = 58;

export class Controles {
	aparato: Aparato = matchMedia('(pointer: coarse)').matches ? 'tactil' : 'teclado';
	activo = false;
	/** Lo que la persona escogió en Ajustes. */
	zurdo = false; solo = false; private mapa = mapaDe({});
	poner(t: Teclas, zurdo: boolean, solo: boolean) { this.mapa = mapaDe(t); this.zurdo = zurdo; this.solo = solo; }
	private abajo = new Set<string>(); private toque = new Set<string>();
	private quita: (() => void)[] = [];
	private dedos = new Map<number, { que: 'timon' | Boton; x: number; y: number; y1: number }>();
	private timon = 0; private antes: boolean[] = [];
	constructor(private avisa: { pausa(): void; /** Un gesto, o -1 para abrir la lista. */ habla(n: number): void; volver(): void; aparato(a: Aparato): void; timon(p: { x: number; y: number; dx: number } | null): void }) {
		const en = (t: string, f: (e: never) => void, q: EventTarget = window, o?: AddEventListenerOptions) => { q.addEventListener(t, f as EventListener, o); this.quita.push(() => q.removeEventListener(t, f as EventListener, o)); };
		en('keydown', (e: KeyboardEvent) => {
			if (!this.activo || (e.target as HTMLElement)?.tagName === 'INPUT') return;
			if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) this.avisa.pausa(); return; }
			const g = /^(?:Digit|Numpad)([1-6])$/.exec(e.code), k = this.mapa[e.code]; if (g && !k) { if (!e.repeat) this.avisa.habla(+g[1] - 1); return; } if (!k || e.ctrlKey || e.metaKey) return;
			e.preventDefault(); if (k === 'volver') { if (!e.repeat) this.avisa.volver(); return; } this.usa('teclado'); this.abajo.add(k); if (!e.repeat) this.toque.add(k);
		});
		en('keyup', (e: KeyboardEvent) => { const k = this.mapa[e.code]; if (k) this.abajo.delete(k); });
		en('blur', () => this.soltar());
	}
	/** Los dedos se leen como toques: al avisar que son nuestros, ni la página ni la app se quedan con el arrastre. */
	pantalla(z: HTMLElement) {
		const q: (() => void)[] = [], en = (t: string, f: (e: never) => void) => { const o = { passive: false }; z.addEventListener(t, f as EventListener, o); q.push(() => z.removeEventListener(t, f as EventListener)); };
		const toque = (f: (id: number, x: number, y: number) => void) => (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); for (const d of e.changedTouches) f(d.identifier, d.clientX, d.clientY); };
		en('touchstart', toque((i, x, y) => this.pone(i, x, y))); en('touchmove', toque((i, x, y) => this.mueve(i, x, y))); en('touchend', toque((i) => this.quitaDedo(i))); en('touchcancel', toque((i) => this.quitaDedo(i)));
		// El puntero solo cuenta si de verdad no llegan toques.
		const puntero = (f: (e: PointerEvent) => void) => (e: PointerEvent) => { if (!('ontouchstart' in window) || e.pointerType === 'mouse') f(e); };
		en('pointerdown', puntero((e) => { try { z.setPointerCapture(e.pointerId); } catch { /* sigue igual */ } this.pone(e.pointerId, e.clientX, e.clientY); })); en('pointermove', puntero((e) => { if (e.buttons) this.mueve(e.pointerId, e.clientX, e.clientY); })); en('pointerup', puntero((e) => this.quitaDedo(e.pointerId))); en('pointercancel', puntero((e) => this.quitaDedo(e.pointerId)));
		en('contextmenu', (e: Event) => e.preventDefault());
		return () => { q.forEach((f) => f()); this.soltar(); };
	}
	private origen = { x: 0, y: 0 };
	private pone(id: number, x: number, y: number) {
		if (!this.activo) return;
		this.usa('tactil');
		const b = (document.elementFromPoint(x, y) as Element | null)?.closest<HTMLElement>('[data-b]')?.dataset.b as Boton | undefined;
		if (b) { if (b === 'pausa') { this.avisa.pausa(); return; } if (b === 'habla') { this.avisa.habla(-1); return; } this.dedos.set(id, { que: b, x, y, y1: y }); if (b !== 'objeto') this.toque.add(b); return; }
		if ((this.zurdo ? innerWidth - x : x) > innerWidth * 0.55 || [...this.dedos.values()].some((d) => d.que === 'timon')) return;
		this.dedos.set(id, { que: 'timon', x, y, y1: y }); this.origen = { x, y }; this.timon = 0; this.avisa.timon({ x, y, dx: 0 });
	}
	private mueve(id: number, x: number, y = 0) {
		const d = this.dedos.get(id); if (d) d.y1 = y;
		if (!d || d.que !== 'timon') return;
		let dx = x - this.origen.x;
		// El centro sigue al dedo si se pasa: devolverse responde al instante.
		if (Math.abs(dx) > RECORRIDO) { this.origen.x = x - Math.sign(dx) * RECORRIDO; dx = Math.sign(dx) * RECORRIDO; }
		const k = dx / RECORRIDO; this.timon = Math.abs(k) < 0.08 ? 0 : Math.sign(k) * Math.min(1, ((Math.abs(k) - 0.08) / 0.82) ** 1.25);
		this.avisa.timon({ x: this.origen.x, y: this.origen.y, dx });
	}
	private quitaDedo(id: number) { const d = this.dedos.get(id); this.dedos.delete(id);
		// El objeto sale al levantar el dedo: si se arrastró hacia abajo, va para el otro lado.
		if (d?.que === 'objeto') { this.toque.add('objeto'); if (d.y1 - d.y > 22) this.toque.add('alreves'); }
		 if (d?.que === 'timon') { this.timon = 0; this.avisa.timon(null); } }
	soltar() { this.abajo.clear(); this.toque.clear(); this.dedos.clear(); this.timon = 0; this.avisa.timon(null); }
	usa(a: Aparato) { if (a !== this.aparato) { this.aparato = a; this.avisa.aparato(a); } }
	mirandoAtras = false;
	leer(): Mando {
		if (!this.activo) return { acelera: 0, gira: 0, derrapa: false, turbo: false };
		const k = (n: string) => this.abajo.has(n) || this.toque.has(n), hay = (b: Boton) => [...this.dedos.values()].some((d) => d.que === b) || this.toque.has(b);
		const m: Mando = { acelera: (k('va') ? 1 : 0) - (k('frena') ? 1 : 0), gira: (k('der') ? 1 : 0) - (k('izq') ? 1 : 0), derrapa: k('derrapa'), turbo: k('turbo'), usa: k('objeto'), atras: k('frena') || k('atras') || k('alreves') };
		this.mirandoAtras = this.abajo.has('atras');
		// Con los dedos se acelera solo.
		if (this.aparato === 'tactil') { m.acelera = hay('frena') ? -1 : 1; m.gira = topar(m.gira + this.timon, -1, 1); m.derrapa ||= hay('derrapa'); m.turbo ||= hay('turbo'); }
		else if (this.solo) m.acelera = k('frena') ? -1 : 1;
		const c = typeof navigator.getGamepads === 'function' ? [...navigator.getGamepads()].find((g) => g && g.buttons.length >= 10) : null;
		if (c) {
			const b = c.buttons.map((q) => q.pressed || q.value > 0.3), x = c.axes[0] ?? 0, eje = Math.abs(x) < 0.13 ? 0 : (x - Math.sign(x) * 0.13) / 0.87;
			if (b.some(Boolean) || eje) this.usa('control');
			if (this.aparato === 'control') { m.acelera = Math.max(m.acelera, b[0] || b[7] ? 1 : 0) - (b[6] || b[1] ? (this.solo ? 2 : 1) : 0); m.gira = topar(m.gira + eje + (b[15] ? 1 : 0) - (b[14] ? 1 : 0), -1, 1); m.derrapa ||= b[5]; m.usa ||= b[3] || b[12]; m.atras ||= b[6] || b[1] || b[11]; m.turbo ||= b[2] || b[4]; this.mirandoAtras ||= b[11]; if (b[9] && !this.antes[9]) this.avisa.pausa(); }
			this.antes = b;
		}
		return m;
	}
	/** Los toques cortos valen hasta que un tic los usa. */
	usado() { this.toque.clear(); }
	cerrar() { this.quita.forEach((f) => f()); }
}
