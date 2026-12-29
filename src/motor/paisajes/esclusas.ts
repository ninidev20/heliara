// Las esclusas: un canal que se llena, un barco que sube con el agua, contenedores, grúas y un puente alto.
import { mezclar, suave } from '../../nucleo/azar';
import { ARCEN, vaivenDe, type Suelo } from '../../nucleo/pista';
import { Escenario, gente, LADO, m0, type Cerca } from '../escenario';
import { Forma } from '../forma';
import { remolcador } from '../modelos';

/** Medio ancho del canal y altura del muelle. */
const CANAL = 17, MUELLE = 3.9;
/** Cuánto sube el agua, y con ella el barco. */
const SUBE = 7;
const LATAS = [0xe8463a, 0x18a5ae, 0xffb21a, 0x3f6fd8, 0x4fae5c, 0xf4ece0, 0xe87a2c];
export class Esclusas extends Escenario {
	protected natural(x: number, z: number) {
		const r = this.p.ruta; let a = 0, b = 0;
		for (let i = 0; i < r.X.length; i += 9) { if (r.tramo[i].puente) continue; const d = (r.X[i] - x) ** 2 + (r.Z[i] - z) ** 2 + 60, w = 1 / (d * d); a += r.Y[i] * w; b += w; }
		return a / b - 0.1 + suave(138, 166, Math.max(Math.abs(z), Math.abs(x) * suave(24, 60, Math.abs(z)))) * (13 + Math.sin(x * 0.06) * 5 + Math.sin(z * 0.08 + 1) * 3);
	}
	protected override bajo(h: number) { return h; }
	/** El canal se labra de último: ni la calle ni el atajo le meten tierra. */
	protected override labra(_x: number, z: number, h: number, c: Cerca) { const a = Math.abs(z); return a < CANAL + 2.6 && (c.puente || c.l > c.w + ARCEN + 0.6) ? mezclar(-9.5, Math.min(h, MUELLE), suave(CANAL - 0.4, CANAL + 2.4, a)) : h; }
	protected override libre(x: number, z: number, r: number) { return Math.abs(z) > CANAL + 3.4 + r && super.libre(x, z, r); }
	protected override tinteOrilla(_ar: string) { return 0xc8c4cc; }
	protected override orilla(su: Suelo) { return su === 'piedra' ? 'piedrita' : 'pasto'; }
	protected suelo(me: number, cae: number, c: Cerca) { return me < 3 || cae > 3 ? 'roca' : this.patio(c.s) && c.l < 44 ? 'piedrita' : 'pasto'; }
	/** El patio de contenedores: el lado norte del canal. */
	private patio(s: number) { const f = s / this.p.largo; return f > 0.27 && f < 0.6; }
	/** Barandas amarillas y negras: se hunden cuando el barco llega arriba. */
	protected tapa(f: Forma, i: number, l: number) { f.de('metal').caja(0, 0.6, -l / 2, 0.22, 1.4, 0.22, 0x5a5478); f.de('liso').caja(0, 1.05, 0, 0.16, 0.36, l + 0.05, i % 2 ? 0xffc21a : 0x2c2240).caja(0, 0.5, 0, 0.12, 0.2, l + 0.05, i % 2 ? 0x2c2240 : 0xffc21a); }
	protected decorar() { this.muros(); this.barco(); this.compuertas(); this.puente(); this.contenedores(); this.gruas(); this.trafico(); this.pueblo(); this.monte(); }

	private muros() {
		for (let x = -LADO; x < LADO; x += 7) for (const k of [-1, 1]) {
			const X = x + 3.5, f = this.en(X, k * CANAL); f.den = 8; f.de('piedrita').caja(X, MUELLE / 2 - 5, k * (CANAL + 0.9), 7.02, MUELLE + 10, 2.4, 0xd8d0cc); f.de('liso').caja(X, MUELLE + 0.06, k * (CANAL + 0.9), 7.02, 0.16, 2.5, (x / 7) & 1 ? 0xf4ecdc : 0xe8dcc8);
			f.de('liso').caja(X, 1.7, k * (CANAL - 0.34), 7.02, 0.5, 0.08, 0xffc21a); f.den = 12; f.de('goma').caja(X, 0.4, k * (CANAL - 0.5), 1, 2.6, 0.5, 0xffffff);
			if ((x / 7) & 1) f.de('metal').caja(X, MUELLE + 0.5, k * (CANAL + 1.5), 0.6, 0.9, 0.6, 0x5a5478, { afina: [1.3, 1.3] });
		}
		// Rieles de las locomotoras.
		for (const k of [-1, 1]) for (let x = -96; x < 118; x += 6) { const f = this.en(x, k * 21); if (this.cercaDe(x + 3, k * 21).l < 10 || this.cercaDe(x, k * 21).a < 9) continue; f.den = 12; f.de('metal').caja(x + 3, MUELLE + 0.12, k * 20.2, 6, 0.14, 0.18, 0x8a84a8).caja(x + 3, MUELLE + 0.12, k * 21.6, 6, 0.14, 0.18, 0x8a84a8); }
	}
	/** El barco va más abajo hasta que se llena la esclusa: su cubierta es el atajo. */
	private barco() {
		const f = new Forma(), a = this.p.atajo, L = a.largo, z = this.z, A = 0xd8402f, W = 0xf4ece0; f.den = 9;
		const p = (s: number, d: number, y: number): [number, number, number] => { const e = a.en(s, m0); return [e.x - e.tz * d, e.y + y, e.z + e.tx * d]; };
		// Cubierta y planchas de subida, siguiendo el atajo.
		for (let s = 0; s < L; s += 2.5) { const b = Math.min(L, s + 2.5), en = Math.abs(a.en(s + 1.2, m0).z) < CANAL - 1, w = en ? 7.4 : 6.8; f.den = 14; f.de(en ? 'metal' : 'tablas').cara(p(s, -w, 0.03), p(s, w, 0.03), p(b, w, 0.03), p(b, -w, 0.03), en ? ((s / 2.5) & 3 ? 0x9c5a4c : 0xaa6656) : 0xffffff); f.de('liso'); for (const k of [-1, 1]) if (Math.abs(this.p.ruta.cerca(p(s, k * w, 0)[0], p(s, k * w, 0)[2]).d) > 6.4 + ARCEN) f.cara(p(s, k * w - 0.35, 0.07), p(s, k * w + 0.35, 0.07), p(b, k * w + 0.35, 0.07), p(b, k * w - 0.35, 0.07), (s / 2.5) & 1 ? 0xffc21a : 0x2c2240); for (const k of [-1, 1]) f.cara(...((k > 0 ? [p(b, w, -0.7), p(s, w, -0.7), p(s, w, 0.03), p(b, w, 0.03)] : [p(s, -w, -0.7), p(b, -w, -0.7), p(b, -w, 0.03), p(s, -w, 0.03)]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]), 0x8a4a3c, false, true); }
		// Casco: de proa a popa, a lo largo del canal.
		f.den = 7; const Y = 4.6; f.de('liso').caja(-32, Y - 3.6, 0, 72, 7.2, 19, A).caja(-32, Y - 6.4, 0, 72.4, 1.8, 19.2, 0x5a2430).caja(-32, Y - 0.2, 0, 72.6, 0.5, 19.6, 0x8a4c42); for (const [x, w, d] of [[7, 6, 15], [12, 4, 9]] as const) f.caja(x, Y - 3.4, 0, w, 6.8, d, A).caja(x, Y + 0.1, 0, w, 0.5, d + 0.4, W);
		// Contenedores a los lados, que hacen de pared, y la torre de mando con túnel.
		for (let x = -60; x < -4; x += 6.7) for (const k of [-1, 1]) { const c = a.cerca(x, k * 12); if (Math.abs(c.d) < 8.6) continue; for (let h = 0; h < 1 + z.entero(3); h++) lata(f, x, Y + 0.3 + h * 2.55, k * 11.2, 0, z.de(LATAS)); }
		{ const s = 74, e = a.en(s, m0), g = Math.atan2(e.tx, e.tz); f.en(e.x, e.y, e.z, 0, g, 0, () => { f.den = 10; for (const k of [-1, 1]) f.de('liso').caja(k * 9, 4, 0, 3, 8, 6, W); f.caja(0, 9.6, 0, 21, 3.6, 6, W).caja(0, 12.6, -0.4, 13, 2.6, 4.6, W).caja(0, 14.1, -0.4, 13.8, 0.4, 5.4, A); f.con({ brillo: 26 }, () => { for (const q of [1, -1]) { f.caja(0, 10, q * 3.03, 18, 1, 0.1, 0x7fd4f2); } f.caja(0, 12.8, 1.96, 12, 1.1, 0.1, 0x7fd4f2).caja(0, 12.8, -2.76, 12, 1.1, 0.1, 0x7fd4f2); }); f.de('liso').caja(3.6, 16, -1, 2.4, 3.6, 2.4, A).caja(3.6, 17, -1, 2.5, 0.8, 2.5, W); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) f.caja(-8 + i * 2, 7.6, q * 3.05, 1, 0.5, 0.08, i % 2 ? 0x2c2240 : 0xffc21a); }); }
		this.moviles.push({ forma: f, en: (t, c) => [0, -SUBE * (1 - c * c * (3 - 2 * c)) + Math.sin(t * 0.8) * 0.06 * (1 - c), 0, 0] });
	}
	/** Las hojas de acero que cierran la cámara. */
	private compuertas() {
		for (const X of [22, -84, 116, 141]) for (const k of [-1, 1]) { const f = this.en(X, k * 8); f.den = 9; f.en(X, 0, k * CANAL, 0, k * 0.34, 0, () => { f.de('metal').caja(0, -2.4, -k * 9, 1.6, 9.6, 18.4, 0x6a7a94); for (let i = 0; i < 5; i++) f.caja(-0.9, -6 + i * 2, -k * 9, 0.3, 0.4, 18.2, 0x8a9ab4); f.de('liso').caja(0, 2.6, -k * 9, 2, 0.2, 18.2, 0xffc21a); if (X !== 22) for (const q of [-1, 1]) f.caja(q * 0.9, 3.3, -k * 9, 0.08, 0.1, 18.2, 0xf4ecdc); }); }
	}
	/** Dos arcos de acero sobre el puente alto. */
	private puente() {
		const r = this.p.ruta, t = r.tramo; let a = -1, b = -1; for (let i = Math.round(r.n * 0.55); i < r.n; i++) if (t[i].puente) { if (a < 0) a = i; b = i; }
		const A = a * r.paso + 3, B = b * r.paso + 4, n = 16, C = 0x5fa8b8;
		for (const k of [-1, 1]) for (let i = 0; i < n; i++) { const y = (u: number) => 0.6 + Math.sin(u * Math.PI) * 13, u = i / n, v = (i + 1) / n, s = mezclar(A, B, u), q = mezclar(A, B, v), P = this.lado(s, k * (r.en(s, m0).w + ARCEN + 1), y(u)), Q = this.lado(q, k * (r.en(q, m0).w + ARCEN + 1), y(v)), f = this.en(P[0], P[2]), dx = Q[0] - P[0], dy = Q[1] - P[1], dz = Q[2] - P[2], h = Math.hypot(dx, dz); f.den = 9; f.en((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, (P[2] + Q[2]) / 2, Math.atan2(-dy, h), Math.atan2(dx, dz), 0, () => f.de('metal').caja(0, 0, 0, 0.9, 1.1, Math.hypot(h, dy) + 0.3, C)); if (i) f.de('metal').caja(P[0], P[1] - y(u) / 2, P[2], 0.24, y(u), 0.24, 0x8ac8d0); if (k > 0 && y(u) > 8.4 && i % 2) { const R = this.lado(s, -(r.en(s, m0).w + ARCEN + 1), y(u)), g = Math.atan2(R[0] - P[0], R[2] - P[2]); f.en((P[0] + R[0]) / 2, P[1], (P[2] + R[2]) / 2, 0, g, 0, () => f.caja(0, 0, 0, 0.5, 0.5, Math.hypot(R[0] - P[0], R[2] - P[2]), C)); } }
	}
	private contenedores() {
		const z = this.z, r = this.p.ruta, L = r.largo;
		for (let s = 0.275 * L; s < 0.7 * L; s += 7.4) for (const k of [-1, 1]) for (let d = 0; d < 3; d++) {
			const e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 4.4 + d * 7.6)), c = this.cercaDe(q[0], q[2]); if (r.tramo[r.i(Math.round(s / r.paso))].puente || !this.libre(q[0], q[2], 3) || c.l < e.w + ARCEN + 4 + d * 7 || this.p.gruas.some((g) => Math.abs(g.s - s) < 9 && !d) || Math.abs(s - this.p.luna) < 7 || z.n() < 0.22 || Math.max(...[[5, 5], [-5, 5], [5, -5], [-5, -5]].map(([a, b]) => Math.abs(this.alto(q[0] + a, q[2] + b) - this.alto(q[0], q[2])))) > 1.2) continue;
			const y = this.alto(q[0], q[2]) - 0.15, f = this.en(q[0], q[2]), g = Math.atan2(e.tx, e.tz) + Math.PI / 2; for (let h = 0; h < 1 + z.entero(d ? 4 : 2); h++) lata(f, q[0], y + h * 2.55, q[2], g, z.de(LATAS));
		}
	}
	/** Grúas de pórtico a caballo sobre la pista: el contenedor que cargan va y viene. */
	private gruas() {
		const r = this.p.ruta;
		for (const { s, fase } of this.p.gruas) {
			const e = r.en(s, m0), g = Math.atan2(e.tx, e.tz), w = e.w + ARCEN + 3.4, f = this.en(e.x, e.z), nx = -e.tz, nz = e.tx, x = e.x, y = e.y, z = e.z, C = 0xffa21a; f.den = 10;
			f.en(x, y, z, 0, g, 0, () => { for (const k of [-1, 1]) { for (const q of [-2.2, 2.2]) f.de('metal').caja(k * w, 5.6, q, 0.8, 12, 0.8, C); f.caja(k * w, 1, 0, 1, 0.8, 5.4, 0x5a5478).caja(k * w, 7.4, 0, 0.5, 0.5, 4.4, C); } for (const q of [-2.2, 2.2]) f.caja(0, 11.8, q, w * 2 + 5, 1, 0.8, C); f.de('liso'); for (let i = 0; i < 10; i++) f.caja((i - 4.5) * (w / 5), 12.4, 2.2, w / 5.2, 0.3, 0.84, i % 2 ? 0x2c2240 : 0xffc21a); });
			// Raya en el piso: aquí se mira para arriba.
			f.con({ brillo: 12 }, () => f.en(x, y, z, 0, g, 0, () => { f.de('liso'); for (let i = 0; i < 14; i++) if (i % 2) { const a = -e.w + (i / 14) * e.w * 2, b = a + e.w / 7; for (const q of [-3.4, 3]) f.cara([b, 0.08, q], [a, 0.08, q], [a, 0.08, q + 0.5], [b, 0.08, q + 0.5], 0xffc21a); } }));
			const h = new Forma(); lata(h, 0, 0.35, 0, 0, LATAS[Math.round(fase) % 7], 4.4); h.den = 10; h.de('liso').caja(0, 3.1, 0, 2.6, 0.24, 4.6, 0xffc21a); h.de('metal').caja(0, 11.6, 0, 2.4, 1, 3.6, 0x5a5478); for (const a of [-0.9, 0.9]) for (const b of [-1.6, 1.6]) h.caja(a, 7.2, b, 0.08, 8, 0.08, 0x2c2240);
			this.moviles.push({ forma: h, en: (_t, _c, t) => { const d = vaivenDe(fase, t); return [x + nx * d, y, z + nz * d, g]; } });
		}
	}
	/** Remolcadores que pasan bajo el puente, un carguero a lo lejos y las locomotoras que jalan el barco. */
	private trafico() {
		const agua = (c: number) => mezclar(this.p.datos.agua[0], this.p.datos.agua[1], c), t1 = remolcador();
		const ida = (t: number, a: number, b: number, dura: number): [number, number] => { const u = ((t / dura) % 2 + 2) % 2, v = u < 1 ? u : 2 - u; return [mezclar(a, b, v * v * (3 - 2 * v)), u < 1 ? 1 : -1]; };
		const grande = new Forma(); { const f = grande, A = 0x2f6fb8; f.den = 6; f.de('liso').caja(0, 2.4, 0, 13, 6.4, 46, A, { afina: [1.06, 1.05] }).caja(0, -0.4, 0, 13.1, 1.4, 45, 0xd8402f).caja(0, 5.8, 0, 14, 0.5, 48, 0xf4ece0).caja(0, 9.4, -18, 11, 7, 6, 0xf4ece0).caja(0, 14, -18, 3, 3, 3, A); f.con({ brillo: 24 }, () => f.de('liso').caja(0, 11.6, -14.95, 9.6, 1, 0.1, 0x7fd4f2)); for (let i = 0; i < 5; i++) for (const k of [-1, 0, 1]) for (let h = 0; h < 1 + this.z.entero(3); h++) lata(f, k * 4.2, 6 + h * 2.55, -9.6 + i * 7, 0, this.z.de(LATAS)); }
		const escala = (f: Forma, k: number) => { const g = new Forma(); g.v = [...f.v]; g.i = f.i; for (let i = 0; i < g.v.length; i += 15) for (let q = 0; q < 3; q++) g.v[i + q] *= k; return g; };
		const tug = escala(t1, 2.5); this.moviles.push({ forma: tug, en: (t, c) => { const [x, d] = ida(t, -95, -162, 26); return [x, agua(c) - 0.5 + Math.sin(t * 1.4) * 0.12, 6 * d, -d * 1.5708]; } }, { forma: grande, en: (t, c) => { const [x] = ida(t + 9, 300, 172, 60); return [x, agua(c) - 1, 0, -1.5708]; } });
		// La mula: locomotora eléctrica que acompaña al barco.
		const m = new Forma(); m.den = 12; m.de('liso').caja(0, 0.9, 0, 2, 1, 5.2, 0xd8dce8).caja(0, 0.3, 0, 2.1, 0.4, 5.4, 0x2c2240); for (const k of [-1, 1]) { m.caja(0, 1.9, k * 1.9, 1.8, 1.1, 1.2, 0xd8dce8); m.con({ brillo: 26 }, () => m.caja(0, 2, k * 2.52, 1.5, 0.6, 0.06, 0x7fd4f2)); } m.de('liso').caja(0, 1.6, 0, 1.2, 0.5, 1.6, 0xffc21a);
		this.moviles.push({ forma: m, en: (t) => { const [x] = ida(t, -56, -6, 21); return [x, MUELLE + 0.1, 20.9, 1.5708]; } }, { forma: m, en: (t) => { const [x] = ida(t + 6, 40, 98, 24); return [x, MUELLE + 0.1, 20.9, 1.5708]; } });
	}
	/** El edificio de control, casas de zinc y miradores con gente. */
	private pueblo() {
		const z = this.z, r = this.p.ruta, L = r.largo;
		{ const x = 46, q = 44, y = this.alto(x, q); if (this.libre(x, q, 9)) { const f = this.en(x, q); f.den = 12; f.en(x, y, q, 0, Math.PI, 0, () => { f.de('tablilla').caja(0, 3.6, 0, 26, 7.4, 9, 0xfff0d8); f.de('liso').caja(0, 7.5, 0, 27.6, 0.4, 10.6, 0xf4ecdc); f.de('zinc').torno([[19, 7.7], [0.02, 11.8]], 0xc8503c, 4, false, 0.78, 0.36); f.de('tablilla').caja(0, 11.6, 0, 6, 5, 6, 0xfff0d8); f.de('zinc').torno([[5.2, 14.1], [0.02, 17.4]], 0xc8503c, 4, false); for (const k of [1, -1]) { for (let i = 0; i < 10; i++) for (const h of [1.2, 4.6]) f.de('ventana').cara([k * (-11.4 + i * 2.5) - k * 0.75, h, k * 4.53], [k * (-11.4 + i * 2.5) + k * 0.75, h, k * 4.53], [k * (-11.4 + i * 2.5) + k * 0.75, h + 1.8, k * 4.53], [k * (-11.4 + i * 2.5) - k * 0.75, h + 1.8, k * 4.53], 0xffffff, true); f.con({ brillo: 20 }, () => f.de('liso').caja(0, 12.4, k * 3.03, 4.6, 1.5, 0.08, 0x7fd4f2)); } }); } }
		const cs = [0xfff0d0, 0xf2b8a0, 0x9fd0d8, 0xf0d890, 0xb8d8a8], ts = [0xb8503c, 0x4a8a8a, 0xc0643c];
		for (let s = -100; s < 0.24 * L; s += 13.5) for (const k of [-1, 1]) { const S = (s + L) % L, e = r.en(S, m0), d = z.entre(6, 7.4), q = this.lado(S, k * (e.w + ARCEN + 6 + d / 2)); if (Math.abs(s) < 36 || z.n() < 0.24 || !this.libre(q[0], q[2], 5) || this.cercaDe(q[0], q[2]).l < e.w + ARCEN + 7) continue; this.casa(q[0], q[2], Math.atan2(e.x - q[0], e.z - q[2]), z.entre(7.6, 9.8), d, z.n() < 0.4 ? 2 : 1, z.de(cs), z.de(ts)); }
		// Gente mirando el barco desde el muelle.
		for (let i = 0; i < 26; i++) { const x = -58 + i * 3.1 + z.entre(-0.5, 0.5), f = this.en(x, 24); if (this.cercaDe(x, 24).l > 12) f.con({ mece: -1 }, () => gente(f, z, x, this.alto(x, 24.4), 24.4)); }
	}
	private monte() {
		const z = this.z, r = this.p.ruta;
		for (let s = 6; s < r.largo; s += 12) { const t = r.tramo[r.i(Math.round(s / r.paso))]; if (t.puente || this.patio(s)) continue; for (const k of [-1, 1]) { const e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 2.8)); if (this.libre(q[0], q[2], 0.5) && z.n() < 0.7) this.palmera(q[0], q[2], z.entre(0.95, 1.3)); } }
		for (let i = 0; i < 1100; i++) { const x = z.entre(-LADO + 6, LADO - 6), q = z.entre(-LADO + 6, LADO - 6), c = this.cercaDe(x, q), h = this.alto(x, q); if (h < 2.6 || !this.libre(x, q, 1.4) || (this.patio(c.s) && c.l < 40 && q < 0)) continue; const t = z.n(); if (t < (c.l > 34 ? 0.24 : 0.1)) this.arbol(x, q, z.entre(1, 1.6), z.entre(3.4, 6)); else if (t < 0.42) this.palmera(x, q, z.entre(1, 1.4)); else if (c.l < 34) { const f = this.en(x, q), a = z.entre(0.9, 1.6); f.con({ mece: 2 }, () => f.de(z.de(['mata', 'mata', 'heliconia', 'helecho'])).cruz(x, h - 0.05, q, a * 1.2, a, 0xf0ffe0, z.n() * 3)); } }
	}
}
/** Un contenedor: caja de zinc corrugado con sus puertas. */
function lata(f: Forma, x: number, y: number, z: number, g: number, c: number, l = 6.2) { f.en(x, y + 1.25, z, 0, g, 0, () => { f.con({ den: 11 }, () => { f.de('zinc').caja(0, 0, 0, 2.5, 2.5, l, c); f.de('metal'); for (const k of [-1, 1]) f.caja(k * 0.5, 0, l / 2 + 0.03, 0.08, 2.2, 0.06, 0xd8dce8); }); }); }

