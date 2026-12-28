// Costa Mangle: casas de colores, palmeras, el mar y El Mangón.
import { mezclar, suave, topar } from '../../nucleo/azar';
import { ARCEN } from '../../nucleo/pista';
import { Escenario, gente, m0, type Cerca, type V } from '../escenario';
import type { Forma } from '../forma';

export class Costa extends Escenario {
	protected override get mar() { return true; }
	protected suelo(me: number, cae: number, c: Cerca) { return cae > 3.1 ? 'roca' : me < 1.02 || (c.s > this.p.ruta.largo * 0.71 && c.l < 20 && me < 2.6) ? 'arena' : c.selva && c.l < 17 ? 'tierra' : 'pasto'; }
	/** Una soga con boyas. */
	protected tapa(f: Forma, i: number, l: number) { f.de('liso').bola(0, 0.42, 0, 0.42, i % 2 ? 0xf0384a : 0xfff6e2, 1, 1, 8).caja(0, 0.42, l / 2, 0.08, 0.08, l, 0xfff6e2); }
	protected decorar() { this.pueblo(); this.playa(); this.monte(); this.adornos(); }
	/** La isla antes de meterle la calle. */
	protected natural(x: number, z: number) {
		const on = Math.sin(x * 0.045) * 3 + Math.sin(z * 0.06 + 2) * 3, orilla = Math.min(117 - z + on * 0.7, x + 176 + on, 164 - x + on, z + 166);
		const loma = topar(-z / 150 + 0.18, 0, 1) * 13 + Math.sin(x * 0.05 + 1) * Math.cos(z * 0.045) * 3.2 + Math.sin(x * 0.11) * Math.sin(z * 0.13) * 1.3;
		let h = mezclar(-4.5, 1.1 + Math.max(0, loma) * suave(8, 60, orilla), suave(-10, 12, orilla));
		// Cerro del fondo, para que la selva tenga espalda.
		h += 17 * suave(-105, -160, z) * suave(150, 60, Math.abs(x)) * suave(0, 12, orilla);
		// La laguna y su boca al mar.
		const e = Math.hypot((x + 117) / 37, (z - 13) / 66); h = mezclar(-1.95, h, suave(0.66, 1, e));
		const u = topar((z - 40) / 90, 0, 1), cx = -114 - 14 * u; if (z > 30) h = mezclar(-2, h, suave(9, 19, Math.abs(x - cx)));
		return h;
	}
	private pueblo() {
		const z = this.z, cs = [0xffd66b, 0xff8f8a, 0x7fd9d0, 0xa9d86e, 0xffb27a, 0x9fb4ff, 0xf7a8d8], ts = [0xe8574a, 0x4aa79a, 0xd8d4e4, 0xf0a03c], r = this.p.ruta, L = r.largo;
		for (const [de, a, k, sep] of [[-112, 120, -1, 10.5], [128, 205, 1, 13], [560, 640, -1, 14], [575, 700, 1, 13]] as const) for (let s: number = de; s < a; s += sep + z.entre(0, 2)) {
			for (const fondo of [0, 13]) { const e = r.en(s + fondo * 0.4, m0), w = z.entre(6.4, 8.8), d = z.entre(5.6, 7), q = this.lado(s + fondo * 0.4, k * (e.w + ARCEN + 8.6 + d / 2 + fondo)); if (!this.libre(q[0], q[2], 5) || this.alto(q[0], q[2]) < 0.8 || (de === -112 && Math.abs(s - 14) < 10 && !fondo) || (de === -112 && Math.abs(s + 30) < 10 && !fondo)) continue; const ee = r.en(s + fondo * 0.4, m0), g = Math.atan2(ee.x - q[0], ee.z - q[2]); this.casa(q[0], q[2], g, w, d, z.n() < 0.45 || fondo ? 2 : 1, z.de(cs), z.de(ts)); }
		}
		// Puestos de fruta y de raspao.
		for (const [s, k] of [[48, -1], [58, -1], [-58, -1], [-76, -1], [112, 1], [L * 0.66, 1]] as const) { const e = r.en(s, m0), a = Math.atan2(e.tx, e.tz), q = this.lado(s, k * (e.w + ARCEN + 2.6)), f = this.en(q[0], q[2]); if (k > 0 && !this.libre(q[0], q[2], 0.6)) continue; f.en(q[0], this.alto(q[0], q[2]), q[2], 0, k < 0 ? a - Math.PI / 2 : a + Math.PI / 2, 0, () => { f.den = 14; f.de('huacal').caja(0, 0.7, 0, 3.2, 1.2, 1.3, 0xffffff, { dibujos: { arriba: 'mangos' } }); for (const x of [-1.6, 1.6]) for (const c of [-0.9, 0.9]) f.de('tronco').caja(x, 1.5, c, 0.13, 3.2, 0.13, 0xffffff); f.de('toldo').cara([-2, 2.8, 1.5], [2, 2.8, 1.5], [2, 3.5, -1.3], [-2, 3.5, -1.3], z.de([0xffffff, 0xd8f4ff, 0xfff0b8]), false, true); f.con({ mece: -1 }, () => gente(f, z, 0.4, 0.1, -1.2)); }); }
	}
	private playa() {
		const z = this.z, cs = [0xf0384a, 0x18b5ae, 0xffc21a, 0x8f5fd6];
		for (let i = 0; i < 260; i++) {
			const x = z.entre(-160, 158), q = z.entre(-150, 128), h = this.alto(x, q);
			if (h < 0.35 || h > 1.5 || !this.libre(x, q, 1.6)) continue;
			const f = this.en(x, q), t = z.n();
			if (t < 0.2 && q > 90) f.en(x, h, q, z.entre(-0.12, 0.12), z.entre(0, 6), z.entre(-0.12, 0.12), () => { f.den = 14; f.de('tronco').caja(0, 1.3, 0, 0.1, 2.7, 0.1, 0xffffff); f.de('toldo').en(0, 2.1, 0, 0, 0, 0, () => f.torno([[1.75, 0], [1.1, 0.42], [0.02, 0.72]], z.de([0xffffff, 0xfff0b8, 0xd0f6ff]), 10, false).torno([[0.02, 0.7], [1.1, 0.4], [1.75, 0]], 0xd8c0b0, 10, false)); f.de('liso').caja(1.3, 0.18, 0, 0.9, 0.12, 2, z.de(cs)); });
			else if (t < 0.28 && q > 80) f.en(x, h + 0.25, q, 0, z.entre(0, 6), 0.06, () => { f.den = 14; f.de('tablas').caja(0, 0, 0, 1.1, 0.6, 4, z.de([0x7fd9d0, 0xff9f8a, 0xffe08a]), { afina: [1.25, 1.12] }).caja(0, 0.32, 0, 1.12, 0.05, 3.9, 0x6a4a3c); });
			else if (t < 0.6) this.palmera(x, q, z.entre(0.85, 1.25)); else if (t < 0.75) this.piedra(x, q, z.entre(0.4, 1.1)); else f.de('mata').cruz(x, h - 0.1, q, z.entre(1, 1.8), z.entre(0.7, 1.3), 0xfff0b0, z.n() * 3);
		}
		// Cayucos amarrados en el agua.
		for (const [x, q, g] of [[-60, 118, 0.4], [-20, 122, 1.4], [28, 121, 2.7], [70, 118, 0.9], [-126, 0, 0.3], [-108, -8, 2.2]] as const) { const f = this.en(x, q); f.en(x, 0.05, q, 0, g, 0, () => { f.den = 14; f.de('tablas').caja(0, 0, 0, 1.2, 0.7, 5, z.de([0x7fd9d0, 0xff9f8a, 0xffe08a]), { afina: [1.3, 1.14] }); }); }
	}
	private monte() {
		const z = this.z, r = this.p.ruta;
		// Árboles altos que se cierran sobre el camino de tierra.
		for (let s = r.largo * 0.31; s < r.largo * 0.555; s += 7.5) for (const k of [-1, 1]) { const w = r.en(s).w, q = this.lado(s + z.entre(-2, 2), k * (w + ARCEN + 2.2 + z.entre(0, 1.5))); if (!this.libre(q[0], q[2], 0.4)) continue; this.arbol(q[0], q[2], z.entre(1.5, 1.95), z.entre(8.6, 11)); if (z.n() < 0.6) { const l = this.lado(s + 3, k * (w + ARCEN - 0.6), z.entre(5.8, 6.8)), f = this.en(l[0], l[2]), e = r.en(s, m0); f.con({ mece: 5 }, () => f.de('liana').cara([l[0] - e.tz * 1.3, l[1] - 0.6, l[2] + e.tx * 1.3], [l[0] + e.tz * 1.3, l[1] - 0.6, l[2] - e.tx * 1.3], [l[0] + e.tz * 1.3, l[1] + 2.4, l[2] - e.tx * 1.3], [l[0] - e.tz * 1.3, l[1] + 2.4, l[2] + e.tx * 1.3], 0xffffff, true, true, [0, 1, 0.01])); } }
		for (let i = 0; i < 1500; i++) {
			const x = z.entre(-158, 156), q = z.entre(-158, 100), h = this.alto(x, q), c = this.cercaDe(x, q);
			if (h < 1.35 || !this.libre(x, q, 0.4)) continue;
			const f = this.en(x, q), t = z.n(), denso = c.selva || q < -60, lejos = c.l > 26;
			if (t < (denso ? 0.42 : 0.16)) { if (this.libre(x, q, 2.6)) this.arbol(x, q, z.entre(0.9, 1.5), z.entre(3.2, 6)); }
			else if (t < (denso ? 0.47 : 0.24)) { if (this.libre(x, q, 1.6)) this.palmera(x, q, z.entre(0.9, 1.3)); }
			else if (t < 0.52) this.piedra(x, q, z.entre(0.4, 1.3));
			else if (!lejos) { const s = z.entre(0.9, 1.7); f.con({ mece: 2 }, () => f.de(t < 0.64 ? 'heliconia' : t < 0.82 ? 'helecho' : 'mata').cruz(x, h - 0.12, q, s * 1.1, s, 0xffffff, z.n() * 3)); }
		}
		// Matas pegadas al borde de la calle.
		for (let s = 0; s < r.largo; s += 2.6) for (const k of [-1, 1]) { const t = r.tramo[r.i(Math.round(s / r.paso))]; if (t.borde === 'baranda' || t.puente || z.n() < 0.35) continue; const q = this.lado(s + z.entre(-1, 1), k * (r.en(s).w + ARCEN + 1 + z.entre(0, 2))); if (!this.libre(q[0], q[2], -0.3)) continue; const f = this.en(q[0], q[2]), h = this.alto(q[0], q[2]), a = z.entre(0.8, 1.4); if (h < 0.6) continue; f.con({ mece: 2 }, () => f.de(t.suelo === 'arena' ? 'mata' : z.de(['mata', 'mata', 'helecho', 'heliconia'])).cruz(q[0], Math.max(h, 0) + 0.1, q[2], a * 1.1, a, 0xffffff, z.n() * 3)); }
	}
	private adornos() {
		// El Mangón: el mango gigante con gafas de sol que se ve desde medio mapa.
		const r = this.p.ruta, s = r.largo * 0.183, q = this.lado(s, -(r.en(s).w + ARCEN + 8)), f = this.en(q[0], q[2]), y = this.alto(q[0], q[2]);
		f.den = 8; f.en(q[0], y, q[2], 0, Math.atan2(-q[0] + 150, 120 - q[2]), 0, () => {
			f.de('piedrita').torno([[4.4, -0.5], [4.4, 0.9], [3.8, 0.9], [3.8, 0.7], [0.01, 0.7]], 0xffffff, 14, false);
			f.en(0, 5.2, 0, 0, 0, 0.16, () => { f.de('liso').bola(0, 0, 0, 4, 0xffb428, 1.14, 0.88, 18); f.bola(1.1, 0.9, 0.2, 3.35, 0xff7a3c, 1.1, 0.9, 16); f.de('tronco').caja(0.2, 4.9, 0, 0.5, 1.4, 0.5, 0xffffff); f.de('liso').en(1.6, 5.4, 0, 0, 0, -0.35, () => f.caja(0, 0, 0, 3, 0.16, 1.3, 0x4fbf4a, { afina: [0.8, 0.8] }));
				for (const k of [-1, 1]) f.de('liso').caja(k * 1.35, 0.9, 3.35, 2.1, 1.35, 0.5, 0x2c2240, { afina: [1.1, 1] }).caja(k * 1.35 - 0.45, 1.2, 3.63, 0.5, 0.28, 0.06, 0xffffff); f.caja(0, 1.25, 3.5, 1, 0.3, 0.4, 0x2c2240); f.caja(0, -1.3, 3.42, 2.2, 0.32, 0.3, 0x7a2434).caja(-1.2, -1.1, 3.4, 0.32, 0.4, 0.3, 0x7a2434).caja(1.2, -1.1, 3.4, 0.32, 0.4, 0.3, 0x7a2434); });
		});
	}
}
