// Cafetales del volcán: terrazas de café, una finca con su taza gigante y un volcán que despierta al final.
import { mezclar, suave, topar } from '../../nucleo/azar';
import { ARCEN, type Suelo } from '../../nucleo/pista';
import { Escenario, gente, LADO, m0, type Cerca } from '../escenario';
import type { Forma } from '../forma';

/** El volcán: su centro, hasta dónde llega la falda y el radio del cráter. */
const V = { x: -110, z: -112, r: 78, boca: 11, alto: 60 } as const;
type Ruta = readonly (readonly [number, number])[];
/** Por dónde baja la lava. La primera pasa debajo del puente y sigue por la zanja del atajo. */
const COLADAS: readonly Ruta[] = [[[-111, -99], [-113, -76], [-122, -54], [-124, -34], [-119, -12], [-113, 5]], [[-97, -112], [-76, -104], [-62, -92], [-54, -88]], [[-104, -101], [-90, -80], [-84, -58], [-74, -46]]];
/** La taza de la finca. */
const TAZA = [22, 88] as const;
export class Cafetal extends Escenario {
	/** Metros hasta el centro de una colada. */
	private aLava(x: number, z: number, l: Ruta) { let m = 1e9; for (let i = 0; i < l.length - 1; i++) { const [ax, az] = l[i], [bx, bz] = l[i + 1], dx = bx - ax, dz = bz - az, u = topar(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); m = Math.min(m, Math.hypot(ax + dx * u - x, az + dz * u - z)); } return m; }
	protected override libre(x: number, z: number, r: number) { return Math.hypot(x - TAZA[0], z - TAZA[1]) > 13 + r && COLADAS.every((l) => this.aLava(x, z, l) > 5 + r) && super.libre(x, z, r); }
	protected natural(x: number, z: number) {
		const r = this.p.ruta; let a = 0, b = 0, cerca = 1e9;
		for (let i = 0; i < r.X.length; i += 7) { const d = (r.X[i] - x) ** 2 + (r.Z[i] - z) ** 2 + 40, w = 1 / (d * d); a += r.Y[i] * w; b += w; cerca = Math.min(cerca, d); }
		const l = Math.sqrt(cerca), orilla = Math.max(Math.abs(x), Math.abs(z)), dv = Math.hypot(x - V.x, z - V.z);
		let h = a / b + suave(16, 50, l) * (Math.sin(x * 0.06 + 2) * Math.cos(z * 0.055 + 1) * 4 + 2);
		h += suave(130, 164, orilla) * (15 + Math.sin(x * 0.05) * 5 + Math.sin(z * 0.06 + 1) * 5) * suave(9, 28, l);
		// Terrazas: la loma sube por escalones, y en cada uno va una hilera de matas.
		const q = h / 2.3, t = Math.floor(q); h = mezclar(h, (t + suave(0.62, 1, q - t)) * 2.3, suave(14, 24, l) * 0.9);
		if (dv < V.r) { const k = 1 - dv / V.r; h += V.alto * k ** 1.75 + Math.sin(Math.atan2(z - V.z, x - V.x) * 11) * 1.5 * suave(0.05, 0.4, k); if (dv < V.boca) h -= (V.boca - dv) * 1.3; }
		const c = COLADAS[0], d = this.aLava(x, z, c); if (dv > 30) h -= 4.6 * (1 - suave(3.4, 8.5, d)); else h -= 1.6 * (1 - suave(3, 6, d));
		return h;
	}
	protected override bajo(h: number) { return h - 1.1; }
	protected override tinte(su: Suelo) { return su === 'tierra' ? 0xb49c98 : su === 'piedra' ? 0xc4b4ac : 0xf4e8e0; }
	protected override tinteOrilla(ar: string) { return ar === 'tierra' ? 0xb89888 : 0xffffff; }
	protected suelo(_me: number, cae: number, c: Cerca) { return c.a < 13 && c.a > 5 ? 'roca' : c.a <= 5 ? 'tierra' : cae > 4.2 ? 'roca' : cae > 1.5 && c.l > 13 ? 'tierra' : 'pasto'; }
	/** Peñas que tapan la zanja: se hunden cuando el volcán despierta. */
	protected tapa(f: Forma, i: number, l: number) { f.de('roca').en(0, 0.75, 0, 0.1, i * 0.7, 0, () => f.caja(0, 0, 0, 1.5, 2.2 + (i % 3) * 0.5, l * 1.25, 0xe0d0cc, { afina: [0.7, 0.72] })); f.con({ brillo: 30 }, () => f.de('liso').caja(0.62, 0.5, 0, 0.08, 0.16, l * 0.7, 0xff7a2a)); }
	protected decorar() { this.boca(); this.zanja(); this.taza(); this.finca(); this.patios(); this.matas(); this.monte(); }

	/** Una cinta de lava pegada al suelo. */
	private cinta(l: Ruta, ancho: number) {
		for (let i = 0; i < l.length - 1; i++) { const [ax, az] = l[i], [bx, bz] = l[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 2.6), dx = (bx - ax) / L, dz = (bz - az) / L; for (let j = 0; j < n; j++) { const P = (u: number, k: number): [number, number, number] => { const x = mezclar(ax, bx, u) - dz * k * ancho, z = mezclar(az, bz, u) + dx * k * ancho; return [x, this.alto(x, z) + 0.42, z]; }, a = j / n - 0.03, b = (j + 1) / n + 0.03, f = this.en(ax + (bx - ax) * a, az + (bz - az) * a); f.den = 10; f.de('lava').cara(P(a, 1), P(b, 1), P(b, -1), P(a, -1), 0xffffff, false, true, [0, 1, 0.01]); } }
	}
	private boca() {
		const f = this.en(V.x, V.z), y = this.alto(V.x + 7, V.z) + 0.6; f.den = 10; f.de('lava').torno([[8.4, y - 0.1], [0.01, y]], 0xffffff, 12, false); void f;
		this.cinta(COLADAS[0], 2.7); this.cinta(COLADAS[1], 2); this.cinta(COLADAS[2], 1.7);
		this.humos.push([V.x, this.alto(V.x + V.boca, V.z) + 1, V.z, 1]);
		const z = this.z; for (let i = 0; i < 46; i++) { const a = z.n() * 6.283, d = z.entre(V.boca + 1, 60), x = V.x + Math.cos(a) * d, q = V.z + Math.sin(a) * d; if (this.libre(x, q, 1.4) && Math.abs(x) < LADO - 4 && Math.abs(q) < LADO - 4) this.piedra(x, q, z.entre(0.8, 2.6)); }
	}
	/** La zanja del atajo: lava a los lados y paredes de piedra vieja, rajadas. */
	private zanja() {
		const a = this.p.atajo, z = this.z, L = a.largo;
		for (let s = 6; s < L - 8; s += 2.4) for (const k of [-1, 1]) {
			const q = this.lado(s, k * 7.4, 0, 1), c = this.p.ruta.cerca(q[0], q[2]), f = this.en(q[0], q[2]); if (Math.abs(c.d) < 6.2 + ARCEN + 2.2) continue;
			f.den = 10; f.de('lava'); const A = this.lado(s, k * 6.1, 0.02, 1), B = this.lado(s + 2.5, k * 6.1, 0.02, 1), C = this.lado(s + 2.5, k * 8.7, 0.02, 1), D = this.lado(s, k * 8.7, 0.02, 1); f.cara(A, B, C, D, 0xffffff, false, true, [0, 1, 0.01]);
			f.de('piedrita').en(...this.lado(s, k * 5.8, 0, 1), 0, z.n() * 6, 0, () => f.caja(0, 0, 0, 0.8, 0.7, 1.3, 0x8a7c84, { afina: [0.7, 0.7] }));
			if (Math.abs(c.d) < 6.2 + ARCEN + 6) continue; const w = this.lado(s, k * 10.6, 0, 1), h = z.entre(2.6, 5), g = this.en(w[0], w[2]); g.den = 10; g.en(w[0], w[1] + h / 2 - 1, w[2], 0, z.entre(-0.4, 0.4) + Math.atan2(q[0] - w[0], q[2] - w[2]), 0, () => { g.de('roca').caja(0, 0, 0, 3.4, h, 3, 0xb0a0a4, { afina: [0.78, 0.7] }); if (z.n() < 0.5) g.de('lava').caja(z.entre(-0.6, 0.6), -h * 0.12, 1.42, 0.26, h * 0.5, 0.2, 0xffffff); });
		}
	}
	/** Una taza de peltre del tamaño de una casa, con su plato y su café. */
	private taza() {
		const [x, z] = TAZA, f = this.en(x, z), y = this.alto(x, z) - 0.2, B = 0x2f6fd0, W = 0xf6f6ff; f.den = 9;
		f.en(x, y, z, 0, 0, 0, () => {
			f.de('piedrita').torno([[10.6, 0], [10.4, 0.9], [0.01, 0.9]], 0xd8c8b8, 16, false); f.de('liso').torno([[5, 0.9], [9.2, 1.7], [9.4, 1.95], [5, 1.3]], W, 18, false).torno([[9.2, 1.7], [9.55, 1.85], [9.3, 2.02]], B, 18, false);
			f.torno([[3.7, 1.3], [4.9, 2.6], [5.4, 5.5], [5.7, 9]], W, 18, false).torno([[5.7, 9], [5.98, 9.15], [5.98, 9.5], [5.4, 9.5], [5.2, 8.6]], B, 18, false).torno([[5.35, 8.7], [0.01, 8.75]], 0x5a3018, 18, false);
			for (const [a, b, c, h] of [[6.4, 7.6, 2, 0.9], [7.7, 5.9, 0.9, 3.6], [6.3, 4, 2.4, 0.9]]) f.caja(a, b, 0, c, h, 0.9, B);
			// Una hoja y dos granos, pintados al frente.
			f.con({ brillo: 10 }, () => { f.en(0, 5.6, 5.42, -0.06, 0, 0, () => { f.caja(-1.35, -0.9, 0.05, 2.1, 2.5, 0.3, 0xe03a3a, { afina: [0.7, 1] }).caja(1.35, -0.5, 0.05, 2.1, 2.5, 0.3, 0xe03a3a, { afina: [0.7, 1] }).caja(-1.7, -0.6, 0.22, 0.4, 1, 0.06, 0xff9a8a).caja(1, -0.2, 0.22, 0.4, 1, 0.06, 0xff9a8a).caja(-1.5, 1.6, 0.05, 2.7, 1, 0.3, 0x3fae4c, { afina: [0.6, 1] }).caja(1.5, 2, 0.05, 2.7, 1, 0.3, 0x3fae4c, { afina: [0.6, 1] }); }); });
			for (let i = 0; i < 5; i++) f.con({ mece: -1 }, () => gente(f, this.z, -6 + i * 3 - 0.4, 0.9, 9.6));
		});
		this.humos.push([x, y + 9.4, z, 0]);
	}
	private finca() {
		const r = this.p.ruta, L = r.largo, z = this.z, cs = [0xfff0d0, 0xf2c8a0, 0x9fd0d8, 0xf0d890, 0xe8b0a0], ts = [0xb8503c, 0x4a8a7a, 0xc0643c];
		for (const [s, k] of [[-58, 1], [-38, 1], [48, 1], [70, 1], [92, 1], [112, 1], [-84, 1], [-100, -1], [L * 0.3, 1], [L * 0.385, -1], [L * 0.6, 1], [L * 0.665, 1]] as const) { const e = r.en((s + L) % L, m0), d = z.entre(6, 7.4), q = this.lado((s + L) % L, k * (e.w + ARCEN + 6 + d / 2)); if (this.libre(q[0], q[2], 4)) this.casa(q[0], q[2], Math.atan2(e.x - q[0], e.z - q[2]), z.entre(7.6, 10), d, z.n() < 0.35 ? 2 : 1, z.de(cs), z.de(ts)); }
		// Sacos apilados, y uno que otro con una carretilla de cerezas.
		for (let i = 0; i < 26; i++) { const s = ((i * 41.3) % (L - 40)) + 20, k = i % 2 ? 1 : -1, e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 2.6)); if (r.tramo[r.i(Math.round(s / r.paso))].puente || !this.libre(q[0], q[2], 0.6)) continue; const f = this.en(q[0], q[2]); f.den = 14; f.en(q[0], this.alto(q[0], q[2]), q[2], 0, Math.atan2(e.x - q[0], e.z - q[2]), 0, () => { if (i % 3) { for (const [a, b] of [[-0.75, 0.35], [0.75, 0.35], [0, 1.02]]) f.de('piedrita').caja(a, b, 0, 1.4, 0.72, 0.95, 0xf4d8a4, { afina: [0.86, 0.82] }); f.de('liso').caja(0, 1.05, 0.48, 0.5, 0.3, 0.04, 0xb8503c); } else { f.de('huacal').caja(0, 0.6, 0, 1.9, 0.9, 1.3, 0xffffff); f.de('manchas').caja(0, 1.08, 0, 1.7, 0.2, 1.1, 0xe8322e, { afina: [0.8, 0.8] }); f.con({ mece: -1 }, () => gente(f, z, 1.7, 0, 0)); } }); }
	}
	/** Patios de secado: losas grandes con el café extendido en surcos. */
	private patios() {
		const r = this.p.ruta, L = r.largo, z = this.z;
		for (const [f0, k] of [[0.075, -1], [0.955, -1], [0.2, 1], [0.625, -1]] as const) { const s = f0 * L, e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 13)); if (!this.libre(q[0], q[2], 7)) continue; const y = Math.max(...[[-6, -5], [6, -5], [6, 5], [-6, 5], [0, 0]].map(([a, b]) => this.alto(q[0] + a, q[2] + b))), f = this.en(q[0], q[2]); f.den = 12; f.en(q[0], y, q[2], 0, Math.atan2(e.x - q[0], e.z - q[2]), 0, () => { f.de('piedrita').caja(0, -1, 0, 15, 2.5, 11, 0xe8dccc); for (let i = 0; i < 6; i++) f.de('manchas').caja(-6 + i * 2.4, 0.34, 0, 1.7, 0.2, 9.4, [0xc88a4c, 0xd84038, 0xe0b070][i % 3], { afina: [0.7, 0.96] }); f.con({ mece: -1 }, () => { gente(f, z, -3.6, 0.25, 3.4); gente(f, z, 3.4, 0.25, -2); }); }); }
	}
	/** Hileras de cafetos, con sus cerezas. */
	private matas() {
		const z = this.z; let n = 0;
		for (let a = -LADO; a < LADO; a += 4.4) for (let b = -LADO; b < LADO; b += 2.6) {
			const x = a * 0.94 - b * 0.34, q = a * 0.34 + b * 0.94; if (Math.abs(x) > LADO - 6 || Math.abs(q) > LADO - 6 || n > 2900) continue; const c = this.cercaDe(x, q);
			if (c.l > 33 || c.l < c.w + ARCEN + 3 || Math.sin(x * 0.045 + 1) + Math.sin(q * 0.05 + 2.2) < -0.45 || Math.hypot(x - V.x, q - V.z) < 62 || !this.libre(x, q, 0.9)) continue;
			const h = this.alto(x, q); if (Math.abs(this.alto(x + 1.5, q) - h) + Math.abs(this.alto(x, q + 1.5) - h) > 1.3) continue;
			const k = z.entre(1.7, 2.3), f = this.en(x, q); n++; f.con({ mece: 1 }, () => f.de('cafeto').cruz(x, h - 0.1, q, k * 1.15, k, z.de([0xffffff, 0xe8f4d8, 0xfff4e0]), z.n() * 3));
		}
	}
	private cipres(x: number, z: number, k: number) { const f = this.en(x, z), y = this.alto(x, z) - 0.3; f.den = 11; f.de('tronco').caja(x, y + 0.8 * k, z, 0.5 * k, 1.8 * k, 0.5 * k, 0xffffff); f.en(x, y, z, 0, this.z.n() * 6, 0, () => f.con({ mece: 1 }, () => f.de('follaje').torno([[1.5 * k, 1.2 * k], [1.25 * k, 3 * k], [0.7 * k, 6 * k], [0.02, 8.4 * k]], this.z.de([0xb8d8b0, 0xa0c8a8, 0xd0e4b8]), 5, false))); }
	private monte() {
		const z = this.z, r = this.p.ruta;
		for (let i = 0; i < 1050; i++) {
			const x = z.entre(-LADO + 6, LADO - 6), q = z.entre(-LADO + 6, LADO - 6), c = this.cercaDe(x, q), dv = Math.hypot(x - V.x, q - V.z); if (dv < 44 || !this.libre(x, q, 1.8)) continue;
			const t = z.n(), lejos = c.l > 38;
			if (t < (lejos ? 0.56 : 0.1)) this.cipres(x, q, z.entre(0.9, lejos ? 1.9 : 1.4)); else if (!lejos && t < 0.17) this.arbol(x, q, z.entre(1, 1.6), z.entre(3.4, 6)); else if (t < 0.24 && !lejos) this.piedra(x, q, z.entre(0.5, 1.4));
		}
		// Flores de tierra fría en la orilla.
		for (let s = 0; s < r.largo; s += 2.1) for (const k of [-1, 1]) { const t = r.tramo[r.i(Math.round(s / r.paso))]; if (t.puente || z.n() < 0.42) continue; const q = this.lado(s + z.entre(-1, 1), k * (r.en(s, m0).w + ARCEN + 1.2 + z.entre(0, 1.8))); if (!this.libre(q[0], q[2], -0.4)) continue; const f = this.en(q[0], q[2]), a = z.entre(0.7, 1.2); f.con({ mece: 2 }, () => f.de(Math.sin(s * 0.03) > 0.1 ? 'flores' : 'mata').cruz(q[0], this.alto(q[0], q[2]) + 0.03, q[2], a * 1.3, a, Math.sin(s * 0.03) > 0.1 ? z.de([0xffffff, 0xffd0e8, 0xd8d0ff]) : 0xf0ffe0, z.n() * 3)); }
	}
}
