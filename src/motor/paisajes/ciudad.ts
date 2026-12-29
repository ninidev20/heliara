// Ciudad de noche: torres con ventanas prendidas, bahía, viaducto, casco viejo y un mercado que abre cuando se va la luz.
import { mezclar, suave, topar } from '../../nucleo/azar';
import { ARCEN, type Suelo } from '../../nucleo/pista';
import { Escenario, gente, LADO, m0, type Cerca } from '../escenario';
import type { Forma } from '../forma';

/** Con este brillo una luz es de vela: no se apaga con la ciudad. */
const VELA = 255;
export class Ciudad extends Escenario {
	private palos: { x: number; z: number; y: number; g: number }[] | null = null;
	protected override get mar() { return true; }
	protected override get ventana(): [string, number] { return ['ventanaluz', 40]; }
	/** Los faroles van alternados. En el viaducto, en la baranda. */
	private get faroles() {
		if (this.palos) return this.palos;
		const r = this.p.ruta, l: { x: number; z: number; y: number; g: number }[] = []; let i = 0;
		for (let s = 9; s < r.largo - 6; s += 21, i++) { const k = i % 2 ? 1 : -1, e = r.en(s, m0), p = this.p; if (Math.abs(s - p.luna) < 7 || (k < 0 && ((s > p.sale - 12 && s < p.sale + 17) || (s > p.vuelve - 26 && s < p.vuelve + 9)))) continue; const q = this.lado(s, k * (e.w + ARCEN + 0.9)); l.push({ x: q[0], z: q[2], y: q[1], g: Math.atan2(e.x - q[0], e.z - q[2]) }); }
		return (this.palos = l);
	}
	protected override charco(x: number, z: number) { let m = 0; for (const f of this.faroles) { const dx = f.x + Math.sin(f.g) * 2.4 - x, dz = f.z + Math.cos(f.g) * 2.4 - z, d = dx * dx + dz * dz; if (d < 196) m = Math.max(m, 1 - Math.sqrt(d) / 14); } return Math.round(m * Math.sqrt(m) * 150); }
	protected natural(x: number, z: number) {
		const r = this.p.ruta; let a = 0, b = 0;
		for (let i = 0; i < r.X.length; i += 9) { if (r.tramo[i].puente) continue; const d = (r.X[i] - x) ** 2 + (r.Z[i] - z) ** 2 + 60, w = 1 / (d * d); a += r.Y[i] * w; b += w; }
		return mezclar(a / b - 0.1, -4.6, suave(126, 133, z));
	}
	protected override bajo(h: number) { return h; }
	protected override tinte(su: Suelo) { return su === 'piedra' ? 0xb8b0c4 : 0xffffff; }
	protected override tinteOrilla(_ar: string) { return 0xa49cb8; }
	protected override orilla(_su: Suelo) { return 'piedrita'; }
	/** Aceras cerca de la calle; más allá, manzanas y uno que otro parque. */
	protected suelo(me: number, cae: number, c: Cerca) { return cae > 2.6 || me < 0.4 ? 'roca' : c.l < 34 || c.a < 26 ? 'piedrita' : Math.sin(c.s * 0.021) > 0.55 ? 'pasto' : 'asfalto'; }
	/** El portón del mercado: cortina de zinc que se hunde cuando se va la luz. */
	protected tapa(f: Forma, i: number, l: number) { f.de('zinc').caja(0, 1.35, 0, 0.2, 2.7, l + 0.06, i % 2 ? 0x18b5ae : 0x6fd8d0); f.de('liso').caja(0, 2.8, 0, 0.36, 0.24, l + 0.06, 0xffc21a).caja(0, 0.12, 0, 0.36, 0.24, l + 0.06, 0xffc21a); }
	protected decorar() { this.alumbrado(); this.mercado(); this.casco(); this.puestos(); this.torres(); this.bahia(); this.jardines(); }

	private alumbrado() {
		for (const p of this.faroles) { const f = this.en(p.x, p.z); f.den = 14; f.en(p.x, p.y, p.z, 0, p.g, 0, () => {
			f.de('metal').caja(0, 3.1, 0, 0.2, 6.4, 0.2, 0x6a628c).caja(0, 0.3, 0, 0.5, 0.7, 0.5, 0x544c78).caja(0, 6.2, 1.1, 0.14, 0.14, 2.4, 0x6a628c); f.de('liso').caja(0, 6.12, 2.3, 0.6, 0.2, 0.9, 0x544c78);
			f.con({ brillo: 84 }, () => f.de('liso').caja(0, 5.95, 2.3, 0.5, 0.16, 0.8, 0xffdf9a)); }); }
		// Ojos de gato: con la ciudad apagada marcan por dónde va la calle.
		const r = this.p.ruta; for (let s = 0; s < r.largo; s += 5.2) for (const k of [-1, 1]) { const e = r.en(s, m0), q = this.lado(s, k * (e.w + 0.35), 0.1), f = this.en(q[0], q[2]); f.con({ brillo: VELA }, () => f.de('liso').caja(q[0], q[1], q[2], 0.24, 0.14, 0.24, k < 0 ? 0xffb43c : 0xffe9c0)); }
	}
	/** Nave de zinc sobre el atajo, con puestos y velas. */
	private mercado() {
		const a = this.p.atajo, z = this.z, L = a.largo;
		for (let s = 8; s < L - 6; s += 3.4) for (const k of [-1, 1]) { const q = this.lado(s, k * 5.5, 0.05, 1), f = this.en(q[0], q[2]); f.de('tronco'); f.den = 16; f.caja(q[0], q[1] + 0.32, q[2], 0.34, 0.5, 0.34, 0xffffff); f.con({ brillo: VELA }, () => { f.de('liso').caja(q[0], q[1] + 0.72, q[2], 0.16, 0.34, 0.16, 0xffd070).caja(q[0], q[1] + 0.97, q[2], 0.1, 0.2, 0.1, 0xfff0c0); }); }
		for (let s = 30; s < L - 26; s += 9) {
			const e = a.en(s, m0), g = Math.atan2(e.tx, e.tz), c = this.p.ruta.cerca(e.x, e.z); if (Math.abs(c.d) < 21) continue; const f = this.en(e.x, e.z);
			f.en(e.x, e.y, e.z, 0, g, 0, () => {
				f.den = 12; for (const k of [-1, 1]) { f.de('tronco').caja(k * 8.6, 2.8, 0, 0.4, 6, 0.4, 0xd8c4b0); f.de('zinc').cara(k > 0 ? [0, 7.6, 4.7] : [-9.4, 5.6, 4.7], k > 0 ? [9.4, 5.6, 4.7] : [0, 7.6, 4.7], k > 0 ? [9.4, 5.6, -4.7] : [0, 7.6, -4.7], k > 0 ? [0, 7.6, -4.7] : [-9.4, 5.6, -4.7], 0xc85a5a, false, true); }
				f.de('tronco').caja(0, 5.5, 0, 17.6, 0.3, 0.3, 0xd8c4b0); f.con({ brillo: VELA }, () => { for (const x of [-4.5, 0, 4.5]) f.de('liso').caja(x, 4.9, 0, 0.36, 0.5, 0.36, [0xff9a5a, 0xffd070, 0x7ad8d0][(x / 4.5 + 1) | 0]); });
				for (const k of [-1, 1]) f.en(k * 7.3, 0, 2, 0, k * -1.57, 0, () => { f.den = 14; f.de('huacal').caja(0, 0.65, 0, 3.4, 1.2, 1.4, 0xffffff, { dibujos: { arriba: 'mangos' } }); f.de('toldo').cara([-1.9, 2.6, 1.2], [1.9, 2.6, 1.2], [1.9, 3.1, -1.1], [-1.9, 3.1, -1.1], z.de([0xffffff, 0xd8f4ff, 0xfff0b8]), false, true); f.con({ mece: -1 }, () => gente(f, z, 0.3, 0.1, -1.1)); });
			});
		}
	}
	/** Casas de balcón, pegaditas, entre el viaducto y el parque. */
	private casco() {
		const z = this.z, r = this.p.ruta, L = r.largo, cs = [0xe8b8a0, 0x9fc8d8, 0xf0d890, 0xc8b0e0, 0xa8d8b0, 0xf0a8a8], ts = [0xb85a4a, 0x5a8a94, 0x9a8ab0];
		for (const [de, a, k, sep] of [[0.435, 0.7, 1, 11.5], [0.45, 0.71, -1, 11.5], [0.72, 0.86, 1, 12.5], [0.93, 0.985, 1, 12]] as const) for (let s = de * L; s < a * L; s += sep) { const e = r.en(s, m0), w = z.entre(7.6, 9.4), d = z.entre(6, 7), q = this.lado(s, k * (e.w + ARCEN + 5.6 + d / 2)); if (!this.libre(q[0], q[2], 4.4)) continue; this.casa(q[0], q[2], Math.atan2(e.x - q[0], e.z - q[2]), w, d, z.n() < 0.7 ? 2 : 1, z.de(cs), z.de(ts)); }
	}
	private puestos() {
		const z = this.z, r = this.p.ruta, L = r.largo;
		for (const [f0, k] of [[0.055, -1], [0.075, -1], [0.095, -1], [0.51, 1], [0.545, -1], [0.585, 1], [0.64, -1], [0.95, 1], [0.965, -1]] as const) { const s = f0 * L, e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 2.6)); if (!this.libre(q[0], q[2], 0.5)) continue; const f = this.en(q[0], q[2]); f.en(q[0], this.alto(q[0], q[2]), q[2], 0, Math.atan2(e.x - q[0], e.z - q[2]), 0, () => {
			f.den = 14; f.de('huacal').caja(0, 0.7, 0, 3.2, 1.2, 1.3, 0xffffff, { dibujos: { arriba: 'mangos' } }); for (const x of [-1.6, 1.6]) for (const c of [-0.9, 0.9]) f.de('tronco').caja(x, 1.5, c, 0.13, 3.2, 0.13, 0xffffff); f.con({ brillo: 22 }, () => f.de('toldo').cara([-2, 2.8, 1.5], [2, 2.8, 1.5], [2, 3.5, -1.3], [-2, 3.5, -1.3], z.de([0xffffff, 0xd8f4ff, 0xfff0b8]), false, true));
			f.con({ brillo: 80 }, () => { for (let i = 0; i < 5; i++) f.de('liso').caja(-1.8 + i * 0.9, 2.62, 1.5, 0.18, 0.22, 0.18, [0xffd86a, 0xff7a6a, 0x7af0e0][i % 3]); }); f.con({ mece: -1 }, () => gente(f, z, 0.4, 0.1, -1.2)); }); }
	}
	/** Una torre: cajas con ventanas, azotea con tanque de agua o antena, y a veces un letrero de neón. */
	private torre(x: number, z: number, w: number, d: number, h: number) {
		const f = this.en(x, z), r = this.z, y = this.alto(x, z) - 0.5, t = r.de(['torreA', 'torreB', 'torreC']), c = r.de([0xffffff, 0xf0d8ff, 0xd8e8ff, 0xffe0d8]); f.den = 5;
		f.con({ brillo: 38 }, () => f.de(t).caja(x, y + h / 2, z, w, h, d, c, { sinAbajo: true })); f.de('piedrita').caja(x, y + h + 0.1, z, w + 0.4, 0.4, d + 0.4, 0x6a628c);
		if (h > 24) f.con({ brillo: 38 }, () => f.de(t).caja(x, y + h + h * 0.11, z, w * 0.66, h * 0.22, d * 0.66, c, { sinAbajo: true }));
		if (r.n() < 0.5) { f.den = 12; f.de('zinc').en(x + w * 0.2, y + h * (h > 24 ? 1.22 : 1) + 0.2, z, 0, 0, 0, () => f.torno([[1, 0], [1, 1.8], [0.01, 2.3]], 0x8fa8d8, 8, false)); }
		else { const T = y + h * (h > 24 ? 1.22 : 1); f.de('metal').caja(x, T + 2.4, z, 0.16, 4.8, 0.16, 0x8a84a8); f.con({ brillo: 88 }, () => f.de('liso').caja(x, T + 4.9, z, 0.4, 0.4, 0.4, 0xff4a4a)); }
	}
	private torres() {
		const z = this.z; const T = this.p.ruta;
		// La torre que da vueltas: se ve desde todo el circuito.
		{ const x = 22, q = -40, f = this.en(x, q), y = this.alto(x, q); if (this.libre(x, q, 7)) { f.den = 5; for (let i = 0; i < 22; i++) f.en(x, y + 1.2 + i * 2.4, q, 0, i * 0.115, 0, () => { f.con({ brillo: 40 }, () => f.de(i % 3 ? 'torreA' : 'torreB').caja(0, 0, 0, 10, 2.1, 10, 0xb8ffe8)); f.de('liso').caja(0, 1.15, 0, 10.5, 0.24, 10.5, 0x4ab8a8); }); f.con({ brillo: 90 }, () => f.de('liso').caja(x, y + 56, q, 0.6, 4, 0.6, 0xff4a4a)); } }
		for (let gz = -150; gz < 122; gz += 15) for (let gx = -152; gx < 156; gx += 15) {
			const x = gx + z.entre(-2, 2), q = gz + z.entre(-2, 2), c = this.cercaDe(x, q), w = z.entre(7.5, 11), d = z.entre(7.5, 11), R = Math.hypot(w, d) / 2; if (q > 118 - R || !this.libre(x, q, R + 1.2) || Math.hypot(x - 22, q + 40) < 16) continue;
			// Cerca de la calle, bajitas; atrás, altas. Junto al viaducto no tapan la vista.
			const lejos = topar((c.l - 16) / 50, 0, 1), alto = z.entre(7, 13) + lejos * z.entre(6, 30); if (z.n() < 0.1) continue; this.torre(x, q, w, d, alto);
			if (c.l < 30 && z.n() < 0.7) { const e = T.en(c.s, m0); this.neon(x, q, Math.atan2(e.x - x, e.z - q), Math.max(w, d) / 2 + 0.6, z.entre(5, 7)); }
		}
	}
	/** Letrero de cuadritos que alumbra. */
	private neon(x: number, z: number, g: number, r: number, alto: number) {
		const D = [['..##...#', '.####.##', '########', '.####.##', '..##...#'], ['.####...', '.#####.', '.####.#', '.#####.', '.####...', '#######.'], ['...#...', '..###..', '#######', '.#####.', '.##.##.', '#.....#'], ['..###..', '.#####.', '#######', '#######', '.#####.', '..###..']], q = this.z.de(D), c = this.z.de([0xff4a8a, 0x3af0e0, 0xffc23a, 0x9a7aff]), f = this.en(x, z), t = 0.5, G = Math.round(g / (Math.PI / 2)) * (Math.PI / 2), px = x + Math.sin(G) * r, pz = z + Math.cos(G) * r;
		f.den = 14; f.en(px, this.alto(x, z) + alto, pz, 0, G, 0, () => { f.de('liso').caja(0, 0, -0.2, 5.4, 4.2, 0.2, 0x2c2240); f.con({ brillo: 86 }, () => q.forEach((l, j) => [...l].forEach((s, i) => { if (s === '#') f.caja((i - l.length / 2 + 0.5) * t, ((q.length - 1) / 2 - j) * t, 0, t * 0.9, t * 0.9, 0.16, c); }))); });
	}
	/** El puente grande a lo lejos, sobre el agua, y lanchas con su luz. */
	private bahia() {
		const f = this.en(0, 160), z = this.z; f.den = 6;
		const n = 34, X = (i: number) => mezclar(-150, 150, i / n), A = (i: number) => { const u = topar((i / n - 0.25) / 0.5, 0, 1); return 13 + Math.sin(u * Math.PI) * 19; };
		for (let i = 0; i < n; i++) { const x = (X(i) + X(i + 1)) / 2, w = 300 / n + 0.2, a = A(i), b = A(i + 1); f.de('metal').caja(x, 12, 236, w, 0.9, 5, 0x5a5484); if (i > 7 && i < 26) { f.en(x, (a + b) / 2, 236, 0, 0, Math.atan2(b - a, w), () => f.caja(0, 0, 0, Math.hypot(w, b - a) + 0.3, 1.3, 2, 0x7a74a8)); f.caja(x, (12 + a) / 2, 236, 0.35, Math.max(0.4, a - 12), 0.35, 0x7a74a8); f.con({ brillo: 88 }, () => f.de('liso').caja(x, (a + b) / 2 + 1, 235, 0.7, 0.7, 0.7, 0xffe0a0)); } if (i % 2 === 0) f.con({ brillo: 80 }, () => f.de('liso').caja(x, 13.4, 233.5, 0.6, 0.6, 0.6, 0xffc870)); if (i % 6 === 1) f.de('piedrita').caja(x, 5, 236, 3, 14, 4, 0x6a648c); }
		for (const [x, q, g] of [[-90, 142, 0.4], [-30, 150, 1.2], [40, 144, 2.6], [96, 139, 0.8], [140, 128, 2]] as const) { const h = this.en(x, q); h.en(x, 0.1, q, 0, g, 0, () => { h.den = 14; h.de('tablas').caja(0, 0, 0, 1.6, 0.8, 6, z.de([0x7fd9d0, 0xff9f8a, 0xffe08a]), { afina: [1.3, 1.14] }); h.de('tronco').caja(0, 1.4, 0, 0.12, 2.6, 0.12, 0xffffff); h.con({ brillo: VELA }, () => h.de('liso').caja(0, 2.8, 0, 0.3, 0.34, 0.3, 0xffd070)); }); }
	}
	/** Palmeras de la avenida, parques y matas en las aceras. */
	private jardines() {
		const z = this.z, r = this.p.ruta;
		for (let s = 4; s < r.largo; s += 13) { const t = r.tramo[r.i(Math.round(s / r.paso))]; if (t.puente || t.suelo === 'piedra') continue; for (const k of [-1, 1]) { const e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 2.8)); if (this.libre(q[0], q[2], 0.5) && this.alto(q[0], q[2]) > 0.8 && z.n() < 0.75) this.palmera(q[0], q[2], z.entre(0.95, 1.25)); } }
		for (let i = 0; i < 900; i++) { const x = z.entre(-LADO + 10, LADO - 12), q = z.entre(-LADO + 10, 120), h = this.alto(x, q), c = this.cercaDe(x, q), parque = c.l >= 34 && c.a >= 26 && Math.sin(c.s * 0.021) > 0.55; if (h < 0.9 || !this.libre(x, q, 1)) continue; if (parque && z.n() < 0.3) this.arbol(x, q, z.entre(0.9, 1.3), z.entre(3, 5)); else if (c.l < c.w + ARCEN + 5 && z.n() < 0.5) { const f = this.en(x, q), a = z.entre(0.8, 1.3); f.con({ mece: 2 }, () => f.de(z.de(['mata', 'heliconia', 'helecho'])).cruz(x, h, q, a, a, 0xc8d0e8, z.n() * 3)); } }
	}
}
