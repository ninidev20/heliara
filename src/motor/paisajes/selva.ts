// Selva de niebla: ceibas, piedras grabadas, un puente que cuelga sobre el río y La Abuela, la rana de piedra.
import { mezclar, suave, topar } from '../../nucleo/azar';
import { ARCEN, type Suelo } from '../../nucleo/pista';
import { Escenario, gente, LADO, m0, type Cerca, type V } from '../escenario';
import type { Forma } from '../forma';

const RIO: readonly (readonly [number, number])[] = [[-4, -62], [-34, -44], [-76, -30], [-118, -36], [-178, -24]];
/** Dónde está La Abuela. A su alrededor no crece nada que la tape. */
const ABUELA = [60, -101] as const;
export class Selva extends Escenario {
	protected override libre(x: number, z: number, r: number) { const dx = x - ABUELA[0], dz = z - ABUELA[1]; return Math.hypot(dx, dz) > 9.5 + r && !(dx > -4 && dx < 46 && Math.abs(dz + dx * 0.22) < 9 + r) && super.libre(x, z, r); }
	/** La loma sale de la misma pista: donde la calle sube, el cerro sube con ella. */
	protected natural(x: number, z: number) {
		const r = this.p.ruta; let a = 0, b = 0, cerca = 1e9;
		for (let i = 0; i < r.X.length; i += 7) { const d = (r.X[i] - x) ** 2 + (r.Z[i] - z) ** 2 + 30, w = 1 / (d * d); a += r.Y[i] * w; b += w; cerca = Math.min(cerca, d); }
		const lejos = suave(12, 44, Math.sqrt(cerca)), orilla = Math.max(Math.abs(x), Math.abs(z));
		let h = a / b + lejos * (Math.sin(x * 0.07 + 1) * Math.cos(z * 0.06) * 3.4 + Math.sin(x * 0.15 + z * 0.1) * 1.4 + 1.5);
		// Alrededor, cerros: la selva no se acaba, se pierde en la niebla.
		h += suave(128, 162, orilla) * (20 + Math.sin(x * 0.06) * 5 + Math.sin(z * 0.075 + 2) * 5) * suave(8, 26, Math.sqrt(cerca));
		const [d, antes] = this.rio(x, z);
		return mezclar(-1.6, h, suave(5, antes ? 8 : 19, d));
	}
	/** Metros hasta el río, y si queda detrás de la cascada. */
	private rio(x: number, z: number): [number, boolean] {
		let m = 1e9, antes = false;
		for (let i = 0; i < RIO.length - 1; i++) { const [ax, az] = RIO[i], [bx, bz] = RIO[i + 1], dx = bx - ax, dz = bz - az, t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), u = topar(t, 0, 1), d = Math.hypot(ax + dx * u - x, az + dz * u - z) + Math.sin(x * 0.2 + z * 0.17) * 1.2; if (d < m) { m = d; antes = i === 0 && t < 0.02; } }
		return [m, antes];
	}
	protected override tinte(su: Suelo) { return su === 'tierra' ? 0xc89c84 : su === 'piedra' ? 0xa9b09a : 0xf0e0cc; }
	protected override tinteOrilla(ar: string) { return ar === 'tierra' ? 0xb89478 : 0xffffff; }
	protected suelo(me: number, cae: number, c: Cerca) { return c.a < 4.6 ? 'tierra' : cae > 3.4 ? 'roca' : me < 2.5 && c.l > 11 ? 'piedrita' : c.l < 12 ? 'tierra' : 'pasto'; }
	/** Raíces enredadas: se hunden cuando se abre el sendero. */
	protected tapa(f: Forma, i: number, l: number) { for (const [x, h, g] of [[-0.3, 2.1, 0.3], [0.25, 1.6, -0.35], [0, 2.5, 0.12]] as const) f.de('tronco').en(x, 0, (x * l) / 1.2, g, i * 1.3, g, () => f.caja(0, h / 2 - 0.3, 0, 0.3, h, 0.3, 0xb08a68, { afina: [0.5, 0.5] })); f.de('mata').cruz(0, 0, 0, 1.6, 1.3, 0xffffff, i); f.de('tronco').caja(0, 0.9, 0, 0.2, 0.2, l * 1.2, 0x9a7858); }
	protected decorar() { this.puente(); this.cascada(); this.abuela(); this.ranchos(); this.grabados(); this.techo(); this.monte(); }

	private puente() {
		const r = this.p.ruta, t = r.tramo; let a = -1, b = -1; for (let i = 0; i < r.n; i++) if (t[i].colgante) { if (a < 0) a = i; b = i; }
		const A = a * r.paso, B = b * r.paso, n = 26;
		for (const s of [A - 1, B + 1]) { const e = r.en(s, m0), g = Math.atan2(e.tx, e.tz), w = e.w + ARCEN + 0.7, f = this.en(e.x, e.z); f.en(e.x, e.y, e.z, 0, g, 0, () => { f.den = 14; for (const k of [-1, 1]) { f.de('tronco').caja(k * w, 3.4, 0, 0.9, 9, 0.9, 0xffffff); f.de('liso').caja(k * w, 7.4, 0, 1.1, 0.4, 1.1, 0x18b5ae); f.con({ brillo: 70 }, () => f.caja(k * w, 8.2, 0, 0.5, 0.6, 0.5, 0xffd86a)); } f.de('tronco').caja(0, 7, 0, w * 2, 0.55, 0.55, 0xffffff); }); }
		// Las sogas: hacen panza en el medio y de ellas cuelga cada tabla.
		const y = (u: number) => 7 - Math.sin(u * Math.PI) * 5.2;
		for (const k of [-1, 1]) for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, s = mezclar(A, B, u), z = mezclar(A, B, v), wa = r.en(s, m0).w + ARCEN + 0.5, wb = r.en(z).w + ARCEN + 0.5, P = this.lado(s, k * wa, y(u)), Q = this.lado(z, k * wb, y(v)), f = this.en(P[0], P[2]), dx = Q[0] - P[0], dy = Q[1] - P[1], dz = Q[2] - P[2], h = Math.hypot(dx, dz); f.den = 14; f.en((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, (P[2] + Q[2]) / 2, Math.atan2(-dy, h), Math.atan2(dx, dz), 0, () => f.de('tronco').caja(0, 0, 0, 0.22, 0.22, Math.hypot(h, dy) + 0.1, 0xe8d0a0)); if (y(u) > 1.1) f.de('tronco').caja(P[0], P[1] - y(u) / 2, P[2], 0.08, y(u), 0.08, 0xe8d0a0); }
	}
	private cascada() {
		const [x, z] = RIO[0], g = Math.atan2(-30, 18), cx = x + 2.2, cz = z - 1.3, top = this.alto(x + 12, z - 7), f = this.en(cx, cz); f.den = 10;
		f.en(cx, 0, cz, 0, g, 0, () => {
			for (const [w, Z, c, b] of [[6.2, 0, 0xd8f4ff, 26], [3.6, 0.35, 0xffffff, 50], [1.4, 0.6, 0xffffff, 70]] as const) f.con({ brillo: b }, () => f.de('hielo').caja(0, (top + 1) / 2, Z, w, top - 1, 0.5, c));
			f.de('roca'); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) f.caja(k * (4.6 + this.z.entre(0, 1.4)), 1.5 + i * (top / 4), -0.6, 4, top / 3, 4, 0xe0e6e0, { afina: [0.8, 0.8] });
			for (let i = 0; i < 9; i++) f.de('piedrita').bola(this.z.entre(-5, 5), 1.4, this.z.entre(1.5, 5), this.z.entre(0.6, 1.4), 0xb8c4c0, 0.8, 1, 7);
		});
	}
	/** La Abuela: una rana de piedra, con musgo y ojos que alumbran. Mira a quien viene bajando. */
	private abuela() {
		const [x, z] = ABUELA, f = this.en(x, z), y = this.alto(x, z) - 0.6, P = 0xf0f4e4, M = 0x86b060; f.den = 7;
		f.en(x, y, z, 0, 1.25, 0, () => {
			f.de('piedrita').caja(0, 0.8, 0, 15, 2.4, 13, 0xd8d4c4, { afina: [0.92, 0.92] }); f.de('roca').caja(0, 5, -0.8, 8.6, 6.6, 8, P, { afina: [0.8, 0.72] }).caja(0, 9.4, 1.4, 8, 4, 6.4, P, { afina: [0.92, 0.86] });
			for (const k of [-1, 1]) { f.de('roca').caja(k * 5, 4, -1.4, 3.4, 4.6, 6, P, { afina: [0.7, 0.8] }).caja(k * 3.6, 3.6, 3.6, 1.7, 4.4, 1.7, P).caja(k * 3.9, 2.3, 5, 2.8, 0.8, 2.4, P).caja(k * 2.5, 12, 1.8, 2.5, 2.5, 2.5, P, { afina: [0.86, 0.86] }); f.con({ brillo: 80 }, () => f.de('liso').caja(k * 2.5, 12.1, 3.12, 1.6, 1.6, 0.2, 0xffc21a)); f.de('liso').caja(k * 2.5, 12.1, 3.26, 0.5, 1.3, 0.1, 0x2c2240); }
			f.de('liso').caja(0, 8.6, 4.55, 6, 0.4, 0.3, 0x5a6058); f.de('follaje').caja(0, 11.5, 0, 5, 0.5, 4.6, M).caja(-2.4, 8.2, -4.4, 3, 0.6, 2, M).caja(3.4, 6.4, -1, 2.6, 0.5, 4, M).caja(0, 2.05, -4.6, 9, 0.4, 3, M);
			f.con({ brillo: 34 }, () => espiral(f, 0, 5.4, 3.36, 0.34));
			f.con({ mece: 5 }, () => { for (const k of [-3.4, 0.4, 3]) f.de('liana').cara([k - 1.2, 5.4, 4.75], [k + 1.2, 5.4, 4.75], [k + 1.2, 8.3, 4.75], [k - 1.2, 8.3, 4.75], 0xffffff, true, true, [0, 0.6, 0.8]); });
		});
	}
	/** Piedras grandes con espirales grabadas, al borde del camino. */
	private grabados() {
		const r = this.p.ruta; for (const [f0, k] of [[0.045, -1], [0.19, 1], [0.315, 1], [0.44, 1], [0.6, 1], [0.76, 1], [0.92, 1]] as const) { const s = f0 * r.largo, e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 3.6)); if (!this.libre(q[0], q[2], 0.8)) continue; const f = this.en(q[0], q[2]), g = Math.atan2(e.x - q[0], e.z - q[2]) + 0.25; f.den = 12; f.en(q[0], this.alto(q[0], q[2]), q[2], 0, g, 0, () => { f.de('roca').caja(0, 1.5, 0, 4, 4.2, 2.6, 0xd0ccc0, { afina: [0.7, 0.6] }); f.de('follaje').caja(0, 3.6, 0, 2.6, 0.3, 1.5, 0x9ac070); f.con({ brillo: 26 }, () => f.en(0, 0.05, 0.5, -0.12, 0, 0, () => espiral(f, 0, 1.7, 0.72, 0.17))); }); }
	}
	private ranchos() {
		const z = this.z, r = this.p.ruta;
		for (const [s, k] of [[-52, -1], [52, -1], [74, -1], [-18, 1], [6, 1], [46, 1], [-70, 1]] as const) { const e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 7.4)); if (!this.libre(q[0], q[2], 3)) continue; const f = this.en(q[0], q[2]), g = Math.atan2(e.x - q[0], e.z - q[2]); f.den = 14; f.en(q[0], this.alto(q[0], q[2]), q[2], 0, g, 0, () => {
			for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; f.de('tronco').caja(Math.cos(a) * 2.7, 1.5, Math.sin(a) * 2.7, 0.26, 3.4, 0.26, 0xffffff); }
			f.de('tablas').caja(0, 0.5, 0, 5.6, 0.24, 5.6, 0xffffff); f.de('tablilla').torno([[4.1, 2.6], [3.4, 3.4], [1.5, 5], [0.05, 5.9]], 0xe0b45c, 10, false); f.torno([[0.05, 2.75], [4.05, 2.58]], 0x9a6e3a, 10, false);
			f.con({ brillo: 70 }, () => f.de('liso').caja(0, 2.3, 0, 0.4, 0.5, 0.4, 0xffd86a)); f.con({ mece: -1 }, () => { gente(f, z, -0.9, 0.62, 1.2); gente(f, z, 0.8, 0.62, 1.4); });
		}); }
	}
	/** Ramas y lianas que se cierran sobre el camino. */
	private techo() {
		const r = this.p.ruta, z = this.z;
		for (let s = 0; s < r.largo; s += 9) {
			const e = r.en(s, m0), t = r.tramo[r.i(Math.round(s / r.paso))]; if (t.puente || s < 60 || s > r.largo - 50 || Math.abs(s - this.p.luna) < 14 || this.p.rampas.some((q) => s > q - 14 && s < q + 34)) continue;
			for (const k of [-1, 1]) { const q = this.lado(s + z.entre(-2, 2), k * (e.w + ARCEN + 2.4 + z.entre(0, 2))); if (this.libre(q[0], q[2], 0.4) && z.n() < 0.7) this.arbol(q[0], q[2], z.entre(1.3, 1.9), z.entre(8, 11.5)); }
			if (z.n() < 0.5) { const o = z.entre(-1, 1) * e.w, l = this.lado(s + 3, o, z.entre(6.4, 7.4)), f = this.en(l[0], l[2]), u = r.en(s, m0), dx = -u.tz * 1.5, dz = u.tx * 1.5; f.con({ mece: 5 }, () => f.de('liana').cara([l[0] - dx, l[1] - 1, l[2] - dz], [l[0] + dx, l[1] - 1, l[2] + dz], [l[0] + dx, l[1] + 3, l[2] + dz], [l[0] - dx, l[1] + 3, l[2] - dz], 0xffffff, true, true, [0, 1, 0.01])); }
		}
	}
	/** Ceiba: tronco gris con aletas y la copa muy arriba. */
	private ceiba(x: number, z: number, k: number) {
		const f = this.en(x, z), r = this.z, y = this.alto(x, z) - 0.5, H = 17 * k; f.den = 9;
		f.en(x, y, z, 0, r.entre(0, 6), 0, () => {
			f.de('tronco').torno([[1.5 * k, 0], [1.15 * k, 4 * k], [0.95 * k, H]], 0xe4e0d4, 8, false);
			for (let i = 0; i < 5; i++) f.en(0, 0, 0, 0, (i / 5) * 6.283, 0, () => f.de('tronco').caja(0, 1.9 * k, 1.9 * k, 0.4 * k, 4.6 * k, 2.4 * k, 0xd8d2c4, { afina: [0.7, 0.16], corre: -0.95 * k }));
			f.con({ mece: 1 }, () => { for (let i = 0; i < 6; i++) { const a = i * 1.05, R = i ? 4.4 * k : 0; f.en(Math.cos(a) * R, H + (i % 2) * 1.2 * k, Math.sin(a) * R, 0, a, 0, () => f.de('follaje').caja(0, 0, 0, 6 * k, 2.5 * k, 6 * k, r.de([0xd8ecc0, 0xb8dcb0, 0xf0f4c4]), { afina: [0.7, 0.7] })); } });
		});
	}
	/** Un árbol para verlo de lejos: tronco y dos matas de hojas. */
	private bulto(x: number, z: number, k: number, h: number) { const f = this.en(x, z), y = this.alto(x, z) - 0.3, c = this.z.de([0xffffff, 0xe6f4c8, 0xc8e8c0]); f.den = 10; f.de('tronco').caja(x, y + h / 2, z, 0.8 * k, h, 0.8 * k, 0xffffff, { sinAbajo: true }); f.de('follaje').caja(x, y + h + 0.6 * k, z, 4.6 * k, 2.5 * k, 4.6 * k, c, { afina: [0.66, 0.66] }).caja(x + k, y + h - 0.7 * k, z - k, 3 * k, 1.7 * k, 3 * k, c, { afina: [0.7, 0.7] }); }
	private hongos(x: number, z: number) { const f = this.en(x, z), r = this.z, y = this.alto(x, z); for (let i = 0; i < 3; i++) { const h = r.entre(0.25, 0.6), a = r.entre(-0.6, 0.6), b = r.entre(-0.6, 0.6); f.den = 20; f.de('liso').caja(x + a, y + h / 2, z + b, 0.12, h, 0.12, 0xf4ead8); f.con({ brillo: 60 }, () => f.caja(x + a, y + h, z + b, 0.44, 0.2, 0.44, r.de([0x5ff2e6, 0x8be0ff, 0xb59cff]), { afina: [0.5, 0.5] })); } }
	private monte() {
		const z = this.z, r = this.p.ruta; let grandes = 0;
		for (let i = 0; i < 2600; i++) {
			const x = z.entre(-LADO + 8, LADO - 8), q = z.entre(-LADO + 8, LADO - 8), h = this.alto(x, q), c = this.cercaDe(x, q); if (h < 2.7 || !this.libre(x, q, 0.4)) continue;
			const t = z.n(), lejos = c.l > 30;
			if (grandes < 34 && t < 0.05) { if (this.libre(x, q, 4)) { this.ceiba(x, q, z.entre(0.8, 1.15)); grandes++; } }
			else if (t < (c.l > 48 ? 0.3 : 0.36)) { if (this.libre(x, q, 2.4)) { if (c.l > 34) this.bulto(x, q, z.entre(1.1, 1.8), z.entre(4, 8.5)); else this.arbol(x, q, z.entre(1, 1.7), z.entre(4, 8.5)); } }
			else if (t < 0.42) this.piedra(x, q, z.entre(0.5, 1.6));
			else if (t < 0.49 && !lejos) this.hongos(x, q);
			else if (!lejos) { const s = z.entre(1, 2.2), f = this.en(x, q); f.con({ mece: 2 }, () => f.de(t < 0.8 ? 'helecho' : t < 0.88 ? 'heliconia' : 'mata').cruz(x, h - 0.12, q, s * 1.2, s, 0xe0f0dc, z.n() * 3)); }
		}
		for (let s = 0; s < r.largo; s += 2.3) for (const k of [-1, 1]) { const t = r.tramo[r.i(Math.round(s / r.paso))]; if (t.puente || z.n() < 0.3) continue; const q = this.lado(s + z.entre(-1, 1), k * (r.en(s, m0).w + ARCEN + 1 + z.entre(0, 2.2))); if (!this.libre(q[0], q[2], -0.3)) continue; const f = this.en(q[0], q[2]), h = this.alto(q[0], q[2]), a = z.entre(0.9, 1.7); if (h < 2) continue; f.con({ mece: 2 }, () => f.de(z.de(['helecho', 'helecho', 'mata', 'heliconia'])).cruz(q[0], h + 0.05, q[2], a * 1.2, a, 0xe8f4e0, z.n() * 3)); }
	}
}
/** Una espiral de cuadritos, como las que hay grabadas en las piedras de por aquí. */
function espiral(f: Forma, x: number, y: number, z: number, t: number) {
	const D: [number, number][] = [[0, 0]]; let a = 0, b = 0, l = 1; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, 0]]) { for (let i = 0; i < l * 2; i++) { a += dx; b += dy; D.push([a, b]); } if (dy) l++; }
	f.de('liso'); for (const [i, j] of D) f.caja(x + (i - 0.5) * t, y + (j - 0.5) * t, z, t, t, t * 0.6, 0xfff0c8);
}
export type { V };
