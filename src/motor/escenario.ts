// Levanta el mundo alrededor de una pista: terreno, calle, bordes, salida, arco de la luna y agua. Todo con código.
// Cada pista tiene su paisaje en `paisajes/`: ahí va la forma de la tierra y todo lo que la adorna.
import { Azar, mezclar, suave, topar } from '../nucleo/azar';
import { ARCEN, RAMPA, type Borde, type Muestra, type Pista, type Suelo } from '../nucleo/pista';
import { Forma } from './forma';
import { cuadroLetra, LETRERO } from './laminas';

export const LADO = 168;
const CELDA = 2.8, N = Math.ceil((LADO * 2) / CELDA) + 1, TROZO = 84;
export const m0: Muestra = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 };
export interface Cerca { /** Metros hasta el atajo. */ a: number; l: number; y: number; w: number; puente: boolean; selva: boolean; s: number }

export abstract class Escenario {
	/** El mapa partido en pedazos, para no dibujar lo que no se ve. */
	readonly trozos = new Map<string, Forma>();
	readonly cierre = new Forma();
	/** Lo que se mueve solo: barcos, grúas, locomotoras. `en` dice dónde va, según el reloj, cuánto cambió la pista y el tiempo de la carrera. */
	readonly moviles: { forma: Forma; en: (t: number, cambio: number, carrera: number) => [number, number, number, number, number?] }[] = [];
	/** De dónde sale humo: x, y, z, y si es algo caliente (0), el volcán (1) o una manguera (10 más hacia dónde apunta). */
	readonly humos: [number, number, number, number][] = [];
	readonly alturas = new Float32Array(N * N);
	protected z = new Azar(20261228);
	protected cercaV: Cerca[] = [];
	constructor(readonly p: Pista) {
		this.medirCerca(); this.terreno(); this.calle(); this.bordes(); this.salida(); this.arcoLuna(); this.decorar();
	}
	/** La tierra antes de meterle la calle. */
	protected abstract natural(x: number, z: number): number;
	/** Qué cuadro lleva el suelo a cierta altura, con cierta pendiente. */
	protected abstract suelo(me: number, cae: number, c: Cerca): string;
	protected abstract decorar(): void;
	/** Lo que tapa la entrada del atajo hasta que la pista cambia. */
	protected abstract tapa(f: Forma, i: number, l: number): void;
	/** El color que tiñe la calle y su orilla. */
	protected tinte(su: Suelo): number { return su === 'arena' ? 0xffe9c4 : su === 'tierra' ? 0xffdcc0 : 0xffffff; }
	protected tinteOrilla(_ar: string): number { return 0xffffff; }
	/** El cuadro de la calle y el de su orilla. */
	protected cara(su: Suelo, moja: boolean): string { return moja ? 'mojado' : su === 'piedra' ? 'piedrita' : su; }
	protected orilla(su: Suelo, selva: boolean): string { return su === 'arena' || su === 'tablas' ? 'arena' : selva ? 'tierra' : 'pasto'; }
	/** Cuánta luz de farol le cae a un punto de la calle. */
	protected charco(_x: number, _z: number): number { return 0; }
	/** El último retoque de la tierra, ya con la calle metida. */
	protected labra(_x: number, _z: number, h: number, _c: Cerca): number { return h; }
	/** La tierra debajo de un puente. */
	protected bajo(h: number): number { return Math.min(h, this.p.datos.agua[0] - 1.7); }
	protected get ventana(): [string, number] { return ['ventana', 0]; }
	/** Si el agua sigue hasta el horizonte. */
	protected get mar() { return false; }
	/** El pedazo al que le toca un punto. */
	en(x: number, z: number): Forma { const k = `${Math.floor((x + LADO) / TROZO)},${Math.floor((z + LADO) / TROZO)}`; let f = this.trozos.get(k); if (!f) this.trozos.set(k, (f = new Forma())); return f; }
	protected medirCerca() {
		const r = this.p.ruta, a = this.p.atajo;
		for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
			const x = i * CELDA - LADO, z = j * CELDA - LADO;
			let l = 1e9, b = 0;
			for (let q = 0; q < r.X.length; q += 2) { const d = (r.X[q] - x) ** 2 + (r.Z[q] - z) ** 2; if (d < l) { l = d; b = q; } }
			const t = r.tramo[b];
			this.cercaV.push({ a: 99, l: Math.sqrt(l), y: r.Y[b], w: r.W[b], puente: !!t.puente, selva: !!t.selva, s: b * r.paso });
			let h = this.natural(x, z);
			// Atajo: un lomo de arena apenas debajo del agua.
			let la = 1e9, ya = 0; for (let q = 0; q < a.X.length; q += 2) { const d = (a.X[q] - x) ** 2 + (a.Z[q] - z) ** 2; if (d < la) { la = d; ya = a.Y[q]; } }
			la = Math.sqrt(la);
			const c = this.cercaV[this.cercaV.length - 1]; c.a = la;
			if (!c.puente) { const orilla = c.w + ARCEN + 1.6; h = mezclar(c.y - 0.55, h, suave(orilla, orilla + 13, c.l)); }
			else h = this.bajo(h);
			if (la < 12 && c.l > c.w + 1) h = mezclar(ya - 0.12, h, suave(6.2, 11, la));
			else if (la < 7) h = Math.min(h, ya - 0.3);
			this.alturas[j * N + i] = this.labra(x, z, h, c);
		}
	}

	alto(x: number, z: number) { const u = topar((x + LADO) / CELDA, 0, N - 1.001), v = topar((z + LADO) / CELDA, 0, N - 1.001), i = Math.floor(u), j = Math.floor(v), a = this.alturas; return mezclar(mezclar(a[j * N + i], a[j * N + i + 1], u - i), mezclar(a[(j + 1) * N + i], a[(j + 1) * N + i + 1], u - i), v - j); }
	protected cercaDe(x: number, z: number) { return this.cercaV[topar(Math.round((z + LADO) / CELDA), 0, N - 1) * N + topar(Math.round((x + LADO) / CELDA), 0, N - 1)]; }
	/** Si hay campo para poner algo de radio r sin estorbar la calle ni el atajo. */
	protected libre(x: number, z: number, r: number) { const c = this.cercaDe(x, z); if (c.l < c.w + ARCEN + 0.8 + r) return false; const a = this.p.atajo.cerca(x, z), q = this.p.atajo.en(a.s, m0); return Math.hypot(q.x - x, q.z - z) > 8 + r; }

	protected terreno() {
		const a = this.alturas, nor = (i: number, j: number): [number, number, number] => { const g = (i: number, j: number) => a[topar(j, 0, N - 1) * N + topar(i, 0, N - 1)]; return [g(i - 1, j) - g(i + 1, j), CELDA * 2, g(i, j - 1) - g(i, j + 1)]; };
		for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
			const h = [a[j * N + i], a[j * N + i + 1], a[(j + 1) * N + i + 1], a[(j + 1) * N + i]], me = (h[0] + h[1] + h[2] + h[3]) / 4, cae = Math.max(...h) - Math.min(...h);
			if (this.mar && Math.max(...h) < -3.6) continue;
			const x = i * CELDA - LADO, z = j * CELDA - LADO, f = this.en(x, z), c = this.cercaDe(x, z);
			const que = this.suelo(me, cae, c);
			f.de(que); f.den = 13;
			const t = (h: number, x: number, z: number) => { const v = 0.93 + 0.07 * Math.sin(x * 0.13 + Math.sin(z * 0.09) * 2) + topar(h * 0.004, 0, 0.05), k = Math.round(topar(v, 0, 1) * 255); return que === 'pasto' && c.selva ? ((k * 0.84) << 16) | ((k * 0.95) << 8) | Math.round(k * 0.86) : (k << 16) | (k << 8) | k; };
			const e: [number, number, number][] = [[x, h[0], z], [x + CELDA, h[1], z], [x + CELDA, h[2], z + CELDA], [x, h[3], z + CELDA]], n = [nor(i, j), nor(i + 1, j), nor(i + 1, j + 1), nor(i, j + 1)], b = f.n;
			e.forEach((q, k) => f.vert(q[0], q[1], q[2], ...n[k], t(q[1], q[0], q[2]), q[0] * 13, q[2] * 13));
			// Se parte por la diagonal más corta, para que las lomas no queden con dientes.
			if (Math.abs(h[0] - h[2]) < Math.abs(h[1] - h[3])) f.i.push(b, b + 2, b + 1, b, b + 3, b + 2); else f.i.push(b, b + 3, b + 1, b + 1, b + 3, b + 2);
		}
	}
	/** Un punto a `d` metros de lado de la calle. */
	protected lado(s: number, d: number, y = 0, ruta = 0): [number, number, number] { const e = this.p.rutaDe(ruta).en(s, m0); return [e.x - e.tz * d, e.y + y, e.z + e.tx * d]; }
	protected piso(f: Forma, s0: number, s1: number, a: number, b: number, a2: number, b2: number, y: [number, number], c: number, den: number) {
		f.den = den; const n = f.n, u = (s: number, d: number) => [s * den, d * den] as const, v = (s: number, d: number, h: number) => { const q = this.lado(s, d, h), [i, j] = u(s, d); f.brillo = this.charco(q[0], q[2]); f.vert(q[0], q[1], q[2], 0, 1, 0, c, i, j); };
		v(s0, a, y[0]); v(s0, b, y[1]); v(s1, b2, y[1]); v(s1, a2, y[0]);
		f.brillo = 0; f.i.push(n, n + 1, n + 2, n, n + 2, n + 3);
	}
	protected calle() {
		const r = this.p.ruta, L = r.largo, n = Math.round(L / 2.05), ds = L / n;
		for (let i = 0; i < n; i++) {
			const s = i * ds, s1 = s + ds, e = r.en(s), e1 = r.en(s1), f = this.en(e.x, e.z), t = r.tramo[r.i(Math.round((s + ds / 2) / r.paso))], su = t.suelo as Suelo, w = e.w, w1 = e1.w, dur = su === 'asfalto';
			const blanco = 0xffffff, ar = this.orilla(su, !!t.selva);
			f.de(this.cara(su, !!t.moja)); this.piso(f, s, s1, -w, w, -w1, w1, [0.05, 0.05], this.tinte(su), su === 'tablas' ? 16 : 14);
			if (t.puente && dur) {
				// Viaducto: losa de concreto con sus columnas.
				const C = 0xb4aec8, g = 1.1; f.de('piedrita'); this.piso(f, s, s1, -w - ARCEN - 0.6, -w, -w1 - ARCEN - 0.6, -w1, [0.03, 0.05], C, 13); this.piso(f, s, s1, w, w + ARCEN + 0.6, w1, w1 + ARCEN + 0.6, [0.05, 0.03], C, 13);
				for (const k of [-1, 1]) { const a = this.lado(s, k * (w + ARCEN + 0.6), 0.03), b = this.lado(s1, k * (w1 + ARCEN + 0.6), 0.03), A: V = [a[0], a[1] - g, a[2]], B: V = [b[0], b[1] - g, b[2]]; k > 0 ? f.cara(A, B, b, a, 0x8a84a8) : f.cara(B, A, a, b, 0x8a84a8); }
				if (i % 9 === 0) { const y0 = this.alto(e.x, e.z), h = e.y - g - y0; if (h > 1) { f.en(e.x, y0 + h / 2, e.z, 0, Math.atan2(e.tx, e.tz), 0, () => f.caja(0, 0, 0, 3, h + 0.6, 1.6, 0x9a94b8).caja(0, h / 2, 0, w * 2 + 5, 0.9, 1.8, 0xa49ec0)); } }
				f.de('liso'); for (const k of [-1, 1]) this.piso(f, s, s1, k * (w - 0.55) - 0.1, k * (w - 0.55) + 0.1, k * (w1 - 0.55) - 0.1, k * (w1 - 0.55) + 0.1, [0.065, 0.065], 0xf4ecdc, 14); if (i % 4 < 2) this.piso(f, s, s1, -0.11, 0.11, -0.11, 0.11, [0.065, 0.065], 0xffd860, 14);
				continue;
			}
			if (t.puente || su === 'tablas') {
				// Entablado: sobresale un poco, con vigas y pilotes.
				f.de('tablas'); this.piso(f, s, s1, -w - ARCEN, -w, -w1 - ARCEN, -w1, [0.03, 0.05], 0xe6d2bc, 16); this.piso(f, s, s1, w, w + ARCEN, w1, w1 + ARCEN, [0.05, 0.03], 0xe6d2bc, 16);
				f.den = 16; for (const k of [-1, 1]) { const a = this.lado(s, k * (w + ARCEN), 0.03), b = this.lado(s1, k * (w1 + ARCEN), 0.03), g = 0.5, A: V = [a[0], a[1] - g, a[2]], B: V = [b[0], b[1] - g, b[2]]; k > 0 ? f.cara(A, B, b, a, 0xb08058) : f.cara(B, A, a, b, 0xb08058); if (i % 3 === 0 && !t.colgante) f.de('tronco').caja(a[0], a[1] - 2, a[2], 0.42, 4, 0.42, 0xffffff).de('tablas'); }
				continue;
			}
			for (const k of [-1, 1]) {
				const q = (a: number, b: number, a1: number, b1: number, y: [number, number], c: number, den: number) => (k > 0 ? this.piso(f, s, s1, a, b, a1, b1, y, c, den) : this.piso(f, s, s1, -b, -a, -b1, -a1, [y[1], y[0]], c, den));
				let o = 0;
				if (dur || (Math.abs(e.k) > 0.012 && !t.selva)) { o = 0.75; f.de('liso'); q(w, w + o, w1, w1 + o, [0.05, 0.14], (i >> 1) % 2 ? 0xfff6e2 : t.borde === 'muro' ? 0x18b5ae : 0xf0384a, 14); q(w + o, w + o + 0.06, w1 + o, w1 + o + 0.06, [0.14, 0.02], 0xb9a894, 14); }
				f.de(ar); const bl = blanco & this.tinteOrilla(ar); q(w + o, w + ARCEN + 1.2, w1 + o, w1 + ARCEN + 1.2, [0.02, -0.02], bl, 13); q(w + ARCEN + 1.2, w + ARCEN + 4, w1 + ARCEN + 1.2, w1 + ARCEN + 4, [-0.02, -1.3], bl, 13);
			}
			if (dur) { f.de('liso'); for (const k of [-1, 1]) this.piso(f, s, s1, k * (w - 0.55) - 0.1, k * (w - 0.55) + 0.1, k * (w1 - 0.55) - 0.1, k * (w1 - 0.55) + 0.1, [0.065, 0.065], 0xf4ecdc, 14); if (i % 4 < 2) this.piso(f, s, s1, -0.11, 0.11, -0.11, 0.11, [0.065, 0.065], 0xffd860, 14); }
		}
		for (const a of this.p.aceleradores) { const e = r.en(a.s), f = this.en(e.x, e.z), n = f.n; f.de('acelera'); const v = (s: number, d: number, U: number, V: number) => { const q = this.lado(a.s + s, a.d + d, 0.09); f.vert(q[0], q[1], q[2], 0, 1, 0, 0xffffff, U, V); }; f.con({ brillo: 46 }, () => { v(-2.4, -1.7, 0, 32); v(-2.4, 1.7, 32, 32); v(2.4, 1.7, 32, 0); v(2.4, -1.7, 0, 0); }); f.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
		for (const s of this.p.rampas) {
			const e = r.en(s), f = this.en(e.x, e.z), P = 6, w = RAMPA.ancho; f.den = 16;
			for (let i = 0; i < P; i++) { const a = i / P, b = (i + 1) / P, sa = s - RAMPA.largo + a * RAMPA.largo, sb = s - RAMPA.largo + b * RAMPA.largo, ha = a ** 1.4 * RAMPA.alto + 0.07, hb = b ** 1.4 * RAMPA.alto + 0.07; f.de('tablas'); f.cara(this.lado(sa, -w, ha), this.lado(sa, w, ha), this.lado(sb, w, hb), this.lado(sb, -w, hb), i % 2 ? 0xffe2b0 : 0xffffff); for (const k of [-1, 1]) { const A = this.lado(sa, k * w, ha), B = this.lado(sb, k * w, hb), C = this.lado(sb, k * w, -0.2), D = this.lado(sa, k * w, -0.2); k > 0 ? f.cara(D, C, B, A, 0xc89060) : f.cara(C, D, A, B, 0xc89060); } }
			const y = RAMPA.alto + 0.07; f.de('cuadros').cara(this.lado(s, w, -0.2), this.lado(s, -w, -0.2), this.lado(s, -w, y), this.lado(s, w, y), 0xffffff);
			for (const k of [-1, 1]) f.de('flecha').caja(...this.lado(s - 5, k * (w + 0.5), 0.9), 0.3, 1.2, 0.3, 0xffffff);
		}
	}
	protected bordes() {
		const r = this.p.ruta, L = r.largo, n = Math.round(L / 2.4), ds = L / n, p = this.p;
		for (const k of [-1, 1]) for (let i = 0; i < n; i++) {
			const s = i * ds, e = r.en(s), t = r.tramo[r.i(Math.round((s + ds / 2) / r.paso))], b = t.borde as Borde, puerta = k < 0 && ((s > p.sale - 9 && s < p.sale + 14) || (s > p.vuelve - 23 && s < p.vuelve + 6));
			const w = e.w + ARCEN + 0.25, w1 = r.en(s + ds).w + ARCEN + 0.25, a = this.lado(s, k * w), c = this.lado(s + ds, k * w1), f = puerta ? this.cierre : this.en(a[0], a[2]), dx = c[0] - a[0], dz = c[2] - a[2], l = Math.hypot(dx, dz), g = Math.atan2(dx, dz), x = (a[0] + c[0]) / 2, y = (a[1] + c[1]) / 2, z = (a[2] + c[2]) / 2, in_ = Math.atan2(-(c[1] - a[1]), l);
			f.en(x, y, z, in_, g, 0, () => {
				f.den = 18;
				if (puerta) { this.tapa(f, i, l); return; }
				if (b === 'muro') { f.de('piedrita').caja(0, 0.3, 0, 0.5, 0.9, l + 0.05, 0xffffff, { sinAbajo: true }); f.de('liso').caja(0, 0.8, 0, 0.66, 0.16, l + 0.05, i % 2 ? 0x18b5ae : 0xfff6e2, { sinAbajo: true }); }
				else if (b === 'cerca') { f.de('tronco').caja(0, 0.45, -l / 2, 0.24, 1.3, 0.24, 0xffffff, { sinAbajo: true }); for (const h of [0.5, 0.88]) f.de('tablas').caja(0, h, 0, 0.1, 0.18, l, 0xfff0dc); }
				else if (b === 'llantas') for (const q of [-l / 4, l / 4]) for (let h = 0; h < 3; h++) f.de('goma').en(0, 0.02 + h * 0.3, q, 0, 0, 0, () => f.torno([[0.54, 0], [0.61, 0.15], [0.54, 0.29], [0.28, 0.29]], (i + h) % 2 ? 0xffffff : [0xff5a6a, 0x5fe0d8, 0xffd24a][i % 3], 6, false));
				else if (b === 'baranda') { f.de('tronco').caja(0, 0.5, -l / 2, 0.2, 1.05, 0.2, 0xffffff); f.de('liso').caja(0, 0.96, 0, 0.12, 0.12, l, 0xfff6e2).caja(0, 0.55, 0, 0.07, 0.07, l, 0x18b5ae); }
			});
		}
		// Flechas por fuera de las curvas cerradas.
		for (let s = 0; s < L; s += 9) { const e = r.en(s, m0), k = r.en(s + 8, { ...m0 }).k; if (Math.abs(k) > 0.026) { const o = -Math.sign(k); if (o < 0 && ((s + 8 > p.sale - 9 && s + 8 < p.sale + 16) || (s + 8 > p.vuelve - 24 && s + 8 < p.vuelve + 8))) continue; const q = this.lado(s + 8, o * (r.en(s + 8).w + ARCEN + 1.3), 0), f = this.en(q[0], q[2]), g = Math.atan2(e.x - q[0], e.z - q[2]); f.en(q[0], q[1], q[2], 0, g, 0, () => { f.de('tronco').caja(0, 0.6, -0.1, 0.16, 1.6, 0.16, 0xffffff); const d = o < 0; f.de('flecha').cara(d ? [0.95, 0.9, 0] : [-0.95, 0.9, 0], d ? [-0.95, 0.9, 0] : [0.95, 0.9, 0], d ? [-0.95, 2.4, 0] : [0.95, 2.4, 0], d ? [0.95, 2.4, 0] : [-0.95, 2.4, 0], 0xffffff, true, true); }); } }
	}
	protected salida() {
		const e = this.p.ruta.en(0), g = Math.atan2(e.tx, e.tz), f = this.en(e.x, e.z), w = e.w + ARCEN + 1;
		f.en(e.x, e.y, e.z, 0, g, 0, () => {
			f.de('cuadros'); f.den = 16; f.cara([e.w, 0.075, -1], [-e.w, 0.075, -1], [-e.w, 0.075, 1], [e.w, 0.075, 1], 0xffffff);
			for (const k of [-1, 1]) { f.de('toldo').caja(k * w, 3.4, 0, 1.1, 7.2, 1.1, 0xffffff); f.de('liso').caja(k * w, 7.2, 0, 1.5, 0.5, 1.5, 0xffc21a); f.con({ brillo: 60 }, () => f.bola(k * w, 7.95, 0, 0.62, 0xffc21a)); }
			f.de('liso').caja(0, 6.1, 0, w * 2, 2.6, 0.7, 0xf0384a).caja(0, 7.45, 0, w * 2, 0.22, 0.9, 0xffc21a).caja(0, 4.75, 0, w * 2, 0.22, 0.9, 0xffc21a);
			// El letrero se lee desde los dos lados.
			const n = LETRERO.length, t = Math.min(2.2, (w * 2 - 1.6) / n);
			[...LETRERO].forEach((_l, i) => { f.deNumero(cuadroLetra(i)); for (const k of [-1, 1]) { const x = (i - (n - 1) / 2) * t, h = t / 2, Z = 0.37 * k, X = k > 0 ? x : -x, a = k > 0 ? h : -h; f.con({ brillo: 14 }, () => f.cara([X - a, 6.1 - h, Z], [X + a, 6.1 - h, Z], [X + a, 6.1 + h, Z], [X - a, 6.1 + h, Z], 0xffffff, true)); } });
			for (let i = 0; i < 3; i++) for (const k of [-1, 1]) f.con({ brillo: 10 }, () => f.de('farol').caja((i - 1) * 1.4, 4.2, -0.2 * k, 0.8, 0.8, 0.3, 0xffffff, { dibujos: { atras: 'farol' } }));
		});
		// Graderías con gente que brinca.
		for (const [s, k] of [[14, -1], [-30, -1], [30, 1]] as const) {
			const q = this.p.ruta.en(s, m0), a = Math.atan2(q.tx, q.tz), b = this.lado(s, k * (q.w + ARCEN + 1.8)), h = this.en(b[0], b[2]), z = this.z;
			h.en(b[0], b[1] - 0.2, b[2], 0, k < 0 ? a - Math.PI / 2 : a + Math.PI / 2, 0, () => {
				for (let i = 0; i < 3; i++) { h.den = 14; h.de('tablas').caja(0, 0.35 + i * 0.35, -0.5 - i * 1.1, 14, 0.7 + i * 0.7, 1.1, i % 2 ? 0xfff0dc : 0xffffff); for (let j = 0; j < 11; j++) if (z.n() < 0.86) h.con({ mece: -1 }, () => gente(h, z, (j - 5) * 1.22 + z.entre(-0.2, 0.2), 0.7 + i * 0.7, -0.5 - i * 1.1)); }
				h.de('toldo'); h.den = 12; h.cara([-7.4, 4.3, 0.6], [7.4, 4.3, 0.6], [7.4, 5.1, -4], [-7.4, 5.1, -4], 0xffffff, false, true); for (const x of [-7, 7]) h.de('tronco').caja(x, 2.4, -3.6, 0.22, 5, 0.22, 0xffffff);
			});
		}
		// Banderines de lado a lado.
		// De una cuerda entre dos palos cuelga cada fila de piñatas.
		for (const s of new Set(this.p.pinatas.map((q) => q.s))) { const q = this.p.ruta.en(s), w2 = q.w + ARCEN + 0.4, a = this.lado(s, -w2, 5.5), b = this.lado(s, w2, 5.5), h = this.en(q.x, q.z), g = Math.atan2(b[0] - a[0], b[2] - a[2]), l = Math.hypot(b[0] - a[0], b[2] - a[2]); for (const o of [a, b]) { h.de('tronco').caja(o[0], o[1] - 2.7, o[2], 0.24, 5.7, 0.24, 0xffe0c0); h.de('liso').caja(o[0], o[1] + 0.2, o[2], 0.34, 0.2, 0.34, 0xf0384a); } h.de('liso').en((a[0] + b[0]) / 2, 5.5 + q.y, (a[2] + b[2]) / 2, 0, g, 0, () => h.caja(0, 0, 0, 0.09, 0.09, l, 0x7a4a34)); }
		for (const s of [28, 62, 92, -46, -70]) { const q = this.p.ruta.en(s), w2 = q.w + ARCEN + 0.6, a = this.lado(s, -w2, 5.6), b = this.lado(s, w2, 5.6), h = this.en(q.x, q.z); for (const o of [a, b]) h.de('tronco').caja(o[0], o[1] - 2.8, o[2], 0.2, 5.8, 0.2, 0xffffff); const n2 = 18; for (let i = 0; i < n2; i++) { const t = (i + 0.5) / n2, t2 = t + 0.42 / n2, t1 = t - 0.42 / n2, y = (t: number) => mezclar(a[1], b[1], t) - Math.sin(t * Math.PI) * 1.1, P = (t: number, d: number): V => [mezclar(a[0], b[0], t), y(t) - d, mezclar(a[2], b[2], t)]; h.con({ mece: 3 }, () => h.de('banderin').cara(P(t1, 0.85), P(t2, 0.85), P(t2, 0), P(t1, 0), [0xf0384a, 0xffc21a, 0x18b5ae, 0xfff6e2, 0x8f5fd6][i % 5], true, true)); } }
	}
	/** El arco de la luna: dos columnas de piedra y una luna de cuadritos que alumbra. */
	protected arcoLuna() {
		const s = this.p.luna, e = this.p.ruta.en(s), g = Math.atan2(e.tx, e.tz), f = this.en(e.x, e.z), w = e.w + ARCEN + 0.9, D = ['..####..', '.###....', '###.....', '###.....', '###.....', '###....#', '.######.', '..####..'], t = 0.6;
		f.en(e.x, e.y, e.z, 0, g, 0, () => {
			f.den = 14;
			for (const k of [-1, 1]) { f.de('piedrita').caja(k * w, 0.4, 0, 1.7, 1.6, 1.7, 0xb9b2e0).caja(k * w, 3.4, 0, 1.1, 5.2, 1.1, 0xcfc8f0); f.de('liso').caja(k * w, 6.1, 0, 1.5, 0.4, 1.5, 0x5a4bb8); f.con({ brillo: 60 }, () => { f.caja(k * w, 6.6, 0, 0.7, 0.6, 0.7, 0xdfe8ff); for (let i = 0; i < 3; i++) for (const z of [-1, 1]) f.caja(k * w, 1.9 + i * 1.3, z * 0.56, 0.4, 0.4, 0.06, 0x9fd8ff); }); }
			const n = 11; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n, x = (a - 0.5) * 2 * w, y = 6 + Math.sin(a * Math.PI) * 1.5; f.de('piedrita').en(x, y, 0, 0, 0, Math.cos(a * Math.PI) * 0.42, () => f.caja(0, 0, 0, (2 * w) / n + 0.25, 0.55, 0.7, i % 2 ? 0xcfc8f0 : 0x8f83d8)); }
			f.con({ brillo: 90 }, () => { f.de('liso'); D.forEach((l, j) => [...l].forEach((c, i) => { if (c === '#') f.caja((i - 3.5) * t, 12.6 - j * t, 0, t, t, 0.6, (i + j) % 5 ? 0xfff6d8 : 0xe8dcb0); })); });
			// La raya que hay que cruzar.
			f.con({ brillo: 40 }, () => { f.de('liso'); for (let i = 0; i < 12; i++) if (i % 2) f.cara([-e.w + ((i + 1) / 12) * e.w * 2, 0.08, -0.45], [-e.w + (i / 12) * e.w * 2, 0.08, -0.45], [-e.w + (i / 12) * e.w * 2, 0.08, 0.45], [-e.w + ((i + 1) / 12) * e.w * 2, 0.08, 0.45], 0xbfd4ff); });
		});
	}
	protected casa(x: number, z: number, g: number, w: number, d: number, pisos: number, col: number, techo: number) {
		const f = this.en(x, z), y = Math.min(this.alto(x, z), this.alto(x + 2, z + 2), this.alto(x - 2, z - 2));
		f.en(x, y, z, 0, g, 0, () => {
			const b = 0.9, H = pisos * 2.9; f.den = 14;
			f.de('tronco'); for (const a of [-1, 1]) for (const c of [-1, 1]) f.caja(a * (w / 2 - 0.4), 0, c * (d / 2 - 0.4), 0.4, 3, 0.4, 0xffffff);
			f.de('tablas').caja(0, b, 0.6, w + 0.6, 0.24, d + 1.8, 0xffffff); f.de('tablilla').caja(0, b + H / 2, 0, w, H, d, col);
			const n = Math.max(2, Math.floor(w / 2.1)), Z = d / 2 + 0.03;
			for (let p = 0; p < pisos; p++) for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * (w / n), puerta = p === 0 && i === (n >> 1), Y = b + 0.1 + p * 2.9 + (puerta ? 0 : 0.75), h = puerta ? 2.3 : 1.6; f.con({ brillo: puerta ? 0 : this.ventana[1] }, () => f.de(puerta ? 'puerta' : this.ventana[0]).cara([X - 0.8, Y, Z], [X + 0.8, Y, Z], [X + 0.8, Y + h, Z], [X - 0.8, Y + h, Z], 0xffffff, true)); }
			for (const s of [1, -1]) f.con({ brillo: this.ventana[1] }, () => f.de(this.ventana[0]).cara([s * (w / 2 + 0.03), b + 0.85, s * 0.8], [s * (w / 2 + 0.03), b + 0.85, -s * 0.8], [s * (w / 2 + 0.03), b + 2.45, -s * 0.8], [s * (w / 2 + 0.03), b + 2.45, s * 0.8], 0xffffff, true));
			if (pisos > 1) { f.de('tablas').caja(0, b + 2.8, d / 2 + 0.7, w, 0.16, 1.4, 0xffffff); f.de('liso').caja(0, b + 3.6, d / 2 + 1.35, w, 0.1, 0.1, 0xfff6e2); for (let i = 0; i <= n * 2; i++) f.caja((i / (n * 2) - 0.5) * w, b + 3.2, d / 2 + 1.35, 0.08, 0.8, 0.08, 0xfff6e2); }
			// Techo de zinc a dos aguas.
			const T = b + H, a = 1.7, W = w / 2 + 0.6, D = d / 2 + (pisos > 1 ? 1.6 : 0.9);
			f.de('zinc'); f.den = 12; f.cara([-W, T - 0.1, D], [W, T - 0.1, D], [W, T + a, 0], [-W, T + a, 0], techo, false, true); f.cara([W, T - 0.1, -D], [-W, T - 0.1, -D], [-W, T + a, 0], [W, T + a, 0], techo, false, true);
			f.de('tablilla'); for (const s of [1, -1]) { const X = (s * w) / 2, i = f.n; f.vert(X, T, s * D * 0.9, s, 0, 0, col, 0, 40); f.vert(X, T, -s * D * 0.9, s, 0, 0, col, 90, 40); f.vert(X, T + a * 0.94, 0, s, 0, 0, col, 45, 0); f.i.push(i, i + 1, i + 2); }
		});
	}

	protected palmera(x: number, z: number, k: number) {
		const f = this.en(x, z), r = this.z, y = this.alto(x, z) - 0.2, g = r.entre(0, 6.28), cu = r.entre(0.05, 0.13), n = 5, h = 1.35 * k;
		let px = x, py = y, pz = z, a = 0; f.den = 14;
		for (let i = 0; i < n; i++) { const R = 0.27 * k * (1 - i * 0.1), qx = px + Math.sin(g) * Math.sin(a) * h, qz = pz + Math.cos(g) * Math.sin(a) * h, qy = py + Math.cos(a) * h; f.en(px, py, pz, a * Math.cos(g), 0, -a * Math.sin(g), () => f.de('tronco').torno([[R, -0.05], [R * 0.86, h + 0.06]], 0xffffff, 6)); px = qx; py = qy; pz = qz; a += cu; }
		f.con({ mece: 4 }, () => { for (let i = 0; i < 8; i++) { const b = (i / 8) * Math.PI * 2 + g, l = 2.5 * k * r.entre(0.85, 1.1), c = i % 2 ? 0xffffff : 0xe2f2c0, dx = Math.sin(b), dz = Math.cos(b), W = 0.62 * k, sx = dz * W, sz = -dx * W, P = (t: number, d: number, s: number): V => [px + dx * l * t + sx * s, py + d * k, pz + dz * l * t + sz * s];
			f.de('palma'); f.cara(P(0.98, -0.95, -1), P(0.98, -0.95, 1), P(0.5, 0.32, 1), P(0.5, 0.32, -1), c, true, true, [dx * 0.4, 1, dz * 0.4]); f.cara(P(0.55, 0.36, -1), P(0.55, 0.36, 1), P(0, 0.12, 1), P(0, 0.12, -1), c, true, true, [0, 1, 0.01]); } });
		for (let i = 0; i < 3; i++) f.de('liso').bola(px + Math.sin(i * 2.1) * 0.26, py - 0.14, pz + Math.cos(i * 2.1) * 0.26, 0.17 * k, 0x8a5a34, 1, 1, 6);
	}
	protected piedra(x: number, z: number, k: number) { const f = this.en(x, z), r = this.z; f.den = 13; f.en(x, this.alto(x, z) + k * 0.2, z, r.entre(-0.3, 0.3), r.entre(0, 6), r.entre(-0.3, 0.3), () => f.de('roca').caja(0, 0, 0, k * 1.7, k * 1.2, k * 1.4, 0xffffff, { afina: [0.62, 0.66] })); }
	protected arbol(x: number, z: number, k: number, alto: number) {
		const f = this.en(x, z), r = this.z, y = this.alto(x, z) - 0.3, c = r.de([0xffffff, 0xe6f4c8, 0xc8e8c0, 0xfff2b0]);
		f.den = 13; f.de('tronco').caja(x, y + alto / 2, z, 0.75 * k, alto, 0.75 * k, 0xffffff, { afina: [0.62, 0.62], sinAbajo: true });
		f.con({ mece: 2 }, () => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + x, R = i ? 1.5 * k : 0, s = (i ? 2.6 : 3.6) * k; f.en(x + Math.sin(a) * R, y + alto + (i ? r.entre(-0.6, 0.5) : 0.9 * k), z + Math.cos(a) * R, 0, a, 0, () => f.de('follaje').caja(0, 0, 0, s, s * 0.62, s, c, { afina: [0.68, 0.68] })); } });
	}

	/** El agua: cada vértice sabe a qué profundidad está el fondo, y de ahí salen la espuma y el color. */
	agua() {
		const v: number[] = [], i: number[] = [], P = 4, M = 164, nivel = this.p.datos.agua[0];
		const cuadro = (x: number, z: number, w: number, d: number) => { const h = (x: number, z: number) => (this.mar && (Math.abs(x) >= LADO - 2 || Math.abs(z) >= LADO - 2) ? -4.5 : this.alto(x, z)), a = [h(x, z), h(x + w, z), h(x + w, z + d), h(x, z + d)]; if (Math.min(...a) > nivel + 0.3) return; const n = v.length / 4; v.push(x, 0, z, a[0], x + w, 0, z, a[1], x + w, 0, z + d, a[2], x, 0, z + d, a[3]); i.push(n, n + 2, n + 1, n, n + 3, n + 2); };
		for (let z = -M; z < M; z += P) for (let x = -M; x < M; x += P) cuadro(x, z, P, P);
		if (this.mar) for (const [x, z, w, d] of [[-900, -900, 1800, 900 - M], [-900, M, 1800, 900 - M], [-900, -M, 900 - M, M * 2], [M, -M, 900 - M, M * 2]]) cuadro(x, z, w, d);
		return { v: new Float32Array(v), i: new Uint32Array(i) };
	}
}
export type V = [number, number, number];
export function gente(f: Forma, z: Azar, x: number, y: number, d: number) {
	const c = z.de([0xf0384a, 0x18b5ae, 0xffc21a, 0x8f5fd6, 0xff8a1f, 0x3f7df2]), p = z.de([0xffc822, 0x96583a, 0xc6b48e, 0x54be54, 0x9ea4d6, 0xf6e2c8]);
	f.den = 14; f.de('liso').caja(x, y + 0.35, d, 0.5, 0.7, 0.4, c, { afina: [0.8, 0.8] }).caja(x, y + 0.92, d, 0.5, 0.46, 0.46, p); for (const k of [-1, 1]) f.caja(x + k * 0.13, y + 0.98, d + 0.24, 0.09, 0.13, 0.03, 0x2c2240).caja(x + k * 0.18, y + 1.2, d, 0.13, 0.14, 0.1, p);
}
