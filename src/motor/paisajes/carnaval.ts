// Noche de carnaval: calles con guirnaldas, tarimas, la plaza de la iglesia, una rueda de Chicago y un desfile que se mete a la pista.
import { mezclar, suave } from '../../nucleo/azar';
import { ARCEN, carrozaEn, type Suelo } from '../../nucleo/pista';
import { Escenario, gente, LADO, m0, type Cerca } from '../escenario';
import { Forma } from '../forma';

const FIESTA = [0xf0384a, 0xffc21a, 0x18b5ae, 0xff6ab0, 0x8f5fd6, 0x5fd06a, 0xff8a1f];
/** La iglesia de la plaza y la rueda de Chicago. */
const IGLESIA = [-112, -38] as const, RUEDA = [-34, 34] as const;
export class Carnaval extends Escenario {
	private hilos: { s: number; x: number; z: number }[] | null = null;
	/** Dónde va cada guirnalda: cruzan la calle de lado a lado. */
	private get guirnaldas() {
		if (this.hilos) return this.hilos; const p = this.p, r = p.ruta, l: { s: number; x: number; z: number }[] = [];
		for (let s = 12; s < r.largo - 8; s += 15) { if (Math.abs(s - p.luna) < 9 || p.pinatas.some((q) => Math.abs(q.s - s) < 4) || Math.abs(s - this.boca) < 12 || (s > p.sale - 13 && s < p.sale + 18) || (s > p.vuelve - 27 && s < p.vuelve + 10)) continue; const e = r.en(s, m0); l.push({ s, x: e.x, z: e.z }); }
		return (this.hilos = l);
	}
	private get boca() { return 0.462 * this.p.largo; }
	protected override get ventana(): [string, number] { return ['ventanaluz', 40]; }
	protected override charco(x: number, z: number) { let m = 0; for (const f of this.guirnaldas) { const d = (f.x - x) ** 2 + (f.z - z) ** 2; if (d < 144) m = Math.max(m, 1 - Math.sqrt(d) / 12); } return Math.round(m * Math.sqrt(m) * 120); }
	protected override libre(x: number, z: number, r: number) { return Math.hypot(x - IGLESIA[0], z - IGLESIA[1]) > 9 + r && Math.hypot(x - RUEDA[0], z - RUEDA[1]) > 11 + r && super.libre(x, z, r); }
	protected natural(x: number, z: number) {
		const r = this.p.ruta; let a = 0, b = 0; for (let i = 0; i < r.X.length; i += 9) { const d = (r.X[i] - x) ** 2 + (r.Z[i] - z) ** 2 + 60, w = 1 / (d * d); a += r.Y[i] * w; b += w; }
		return a / b - 0.1 + suave(136, 166, Math.max(Math.abs(x), Math.abs(z))) * (11 + Math.sin(x * 0.07) * 4 + Math.sin(z * 0.06 + 2) * 4);
	}
	protected override tinte(su: Suelo) { return su === 'piedra' ? 0xa090ac : 0xffffff; }
	protected override tinteOrilla(_a: string) { return 0xb8a8c0; }
	protected override orilla(_su: Suelo) { return 'piedrita'; }
	protected suelo(_me: number, cae: number, c: Cerca) { return cae > 3 ? 'roca' : c.a < 30 && c.l > 10 ? 'piedrita' : c.l < 17 ? 'piedrita' : 'pasto'; }
	/** Vallas de fiesta: se hunden cuando sale el desfile. */
	protected tapa(f: Forma, i: number, l: number) { f.de('metal').caja(0, 0.55, -l / 2, 0.16, 1.2, 0.16, 0xd8dce8); f.de('toldo').caja(0, 0.6, 0, 0.12, 0.8, l + 0.04, 0xffffff); f.con({ brillo: 80 }, () => f.de('liso').caja(0, 1.16, 0, 0.18, 0.18, l * 0.5, FIESTA[i % 7])); }
	protected decorar() { this.luces(); this.diablico(); this.plaza(); this.rueda(); this.tarimas(); this.casas(); this.puestos(); this.culecos(); this.desfile(); this.publico(); this.monte(); }

	private luces() {
		for (const { s } of this.guirnaldas) {
			const r = this.p.ruta, e = r.en(s), w = e.w + ARCEN + 0.8, a = this.lado(s, -w, 6.6), b = this.lado(s, w, 6.6), f = this.en(e.x, e.z); f.den = 14;
			for (const o of [a, b]) { f.de('tronco').caja(o[0], o[1] - 3.3, o[2], 0.26, 6.9, 0.26, 0xb8a0b8); f.con({ brillo: 80 }, () => f.de('liso').caja(o[0], o[1] + 0.2, o[2], 0.5, 0.5, 0.5, 0xffe0a0)); }
			const n = 15; f.con({ brillo: 96, mece: 2 }, () => { for (let i = 1; i < n; i++) { const t = i / n; f.de('liso').caja(mezclar(a[0], b[0], t), mezclar(a[1], b[1], t) - Math.sin(t * Math.PI) * 1.3 - 0.2, mezclar(a[2], b[2], t), 0.3, 0.36, 0.3, FIESTA[(i + (s | 0)) % 7]); } });
			const g = Math.atan2(b[0] - a[0], b[2] - a[2]); f.con({ mece: 2 }, () => f.de('liso').en((a[0] + b[0]) / 2, a[1] - 0.95, (a[2] + b[2]) / 2, 0, g, 0, () => f.caja(0, 0, 0, 0.05, 0.05, w * 1.3, 0x5a4a6a)));
		}
	}
	/** La boca del diablico: una máscara enorme, y la calle pasa entre los dientes. */
	private diablico() {
		const s = this.boca, e = this.p.ruta.en(s), g = Math.atan2(e.tx, e.tz) + Math.PI, W = e.w + ARCEN + 1.6, f = this.en(e.x, e.z), R = 0xe02c3c, N = 0x2c1c30, Y = 0xffc21a; f.den = 8;
		f.en(e.x, e.y, e.z, 0, g, 0, () => {
			for (const k of [-1, 1]) {
				f.de('escama').caja(k * (W + 1.6), 4.2, 0, 4.4, 9.4, 4.4, R, { afina: [0.9, 0.9] }); f.de('liso').caja(k * (W + 0.6), 0.9, 2.3, 1.4, 1.6, 0.6, Y).caja(k * (W + 2.6), 7.4, 2.3, 1.6, 1.6, 0.5, Y);
				f.en(k * (W + 0.4), 17.6, -0.6, 0, 0, k * -0.5, () => f.de('liso').torno([[1.9, -1], [1.6, 2], [1, 5.4], [0.02, 8.6]], N, 8, false)); f.con({ brillo: 60 }, () => f.en(k * (W + 0.4), 17.6, -0.6, 0, 0, k * -0.5, () => { for (const y of [1, 3, 4.8]) f.de('liso').torno([[1.95 - y * 0.17, y], [1.95 - y * 0.17, y + 0.5]], Y, 8, false); }));
				f.de('liso').caja(k * 4.6, 14.6, 2.6, 4.6, 3.4, 1, 0xfff4dc).caja(k * 4.6, 17, 3, 5.4, 1, 1.4, N, { corre: 0 }); f.con({ brillo: 92 }, () => f.de('liso').caja(k * 4.2, 14.5, 3.2, 2.2, 2.4, 0.4, 0x3aff8a)); f.de('liso').caja(k * 4.2, 14.5, 3.45, 0.8, 1.8, 0.2, N);
				f.en(k * (W + 3.6), 12.4, 0, 0, 0, k * -0.35, () => f.de('liso').caja(0, 0, 0, 3, 3.6, 1, 0x18b5ae, { afina: [0.3, 1] }));
			}
			f.de('escama').caja(0, 13.4, 0, W * 2 + 7, 9.4, 4.6, R, { afina: [0.86, 0.9] }); f.de('liso').caja(0, 11.6, 2.9, 3.4, 2.6, 1.8, 0xff6a3a, { afina: [0.6, 0.6] }).caja(0, 19, 0, W * 1.4, 2.4, 3.6, N, { afina: [0.7, 0.8] });
			for (let i = 0; i < 9; i++) { const x = (i - 4) * ((W * 2) / 9); f.de('liso').en(x, 8.7, 1.4, Math.PI, 0, 0, () => f.torno([[W / 9.5, 0], [0.04, i % 2 ? 1.4 : 2.3]], 0xfff4dc, 6, false)); f.con({ brillo: 84 }, () => f.de('liso').caja(x, 9.3, 2.5, 0.7, 0.5, 0.3, FIESTA[i % 7])); }
			for (let i = 0; i < 11; i++) f.con({ mece: 3 }, () => f.de('liso').en((i - 5) * 2.1, 20.2, -0.4, 0, 0, (i - 5) * -0.12, () => f.caja(0, 1.8, 0, 1.3, 4.4, 0.3, FIESTA[i % 7], { afina: [0.4, 1] })));
		});
	}
	private plaza() {
		const [x, z] = IGLESIA, f = this.en(x, z), y = this.alto(x, z) - 0.3, W = 0xfff4e4, g = 1.05; f.den = 12;
		f.en(x, y, z, 0, g, 0, () => {
			f.de('piedrita').caja(0, 0.3, 2, 13, 0.7, 19, 0xd8ccd8); f.de('tablilla').caja(0, 4.4, -1, 8.6, 8, 13, W); f.de('zinc').cara([-5, 8.3, 6], [0, 11.6, 6], [0, 11.6, -8], [-5, 8.3, -8], 0xc85a4a, false, true).cara([0, 11.6, 6], [5, 8.3, 6], [5, 8.3, -8], [0, 11.6, -8], 0xc85a4a, false, true);
			for (const k of [-1, 1]) { f.de('tablilla').caja(k * 4.4, 6.6, 6.4, 3.4, 13, 3.4, W); f.de('zinc').torno([[2.6, 13.1], [0.02, 17]], 0xc85a4a, 4, false); f.en(k * 4.4, 0, 6.4, 0, 0.785, 0, () => f.de('zinc').torno([[2.7, 13.1], [0.02, 17.2]], 0xc85a4a, 4, false)); f.con({ brillo: 80 }, () => f.de('liso').caja(k * 4.4, 11, 8.14, 1.2, 1.8, 0.1, 0xffe0a0).caja(k * 4.4, 17.6, 6.4, 0.2, 1.4, 0.2, 0xffe0a0).caja(k * 4.4, 17.7, 6.4, 0.8, 0.2, 0.2, 0xffe0a0)); }
			f.de('puerta').cara([-1.3, 0.6, 6.05], [1.3, 0.6, 6.05], [1.3, 4.4, 6.05], [-1.3, 4.4, 6.05], 0xffffff, true); f.con({ brillo: 88 }, () => { f.de('liso').caja(0, 7, 5.55, 2, 2, 0.1, 0x7ad8ff).caja(0, 7, 5.6, 0.3, 2, 0.1, 0xffe0a0).caja(0, 7, 5.6, 2, 0.3, 0.1, 0xffe0a0); });
		});
		// Alrededor de la plaza, bancas, faroles bajitos y banderines sobre el atajo.
		const a = this.p.atajo; for (let s = 10; s < a.largo - 8; s += 9) { const e = a.en(s, m0), c = this.p.ruta.cerca(e.x, e.z); if (Math.abs(c.d) < 17) continue; const w = 6.4, A = this.lado(s, -w, 5, 1), B = this.lado(s, w, 5, 1), h = this.en(e.x, e.z); h.den = 14; for (const o of [A, B]) { h.de('tronco').caja(o[0], o[1] - 2.5, o[2], 0.22, 5.2, 0.22, 0xb8a0b8); h.con({ brillo: 86 }, () => h.de('liso').caja(o[0], o[1] + 0.3, o[2], 0.6, 0.6, 0.6, 0xffd890)); } h.con({ mece: 3 }, () => { for (let i = 0; i < 12; i++) { const t = i / 12, u = (i + 0.84) / 12, Y = (t: number) => 5 - Math.sin(t * Math.PI) * 0.9 + e.y, P = (t: number, d: number): [number, number, number] => [mezclar(A[0], B[0], t), Y(t) - d, mezclar(A[2], B[2], t)]; h.con({ brillo: 40 }, () => h.de('banderin').cara(P(t, 0.8), P(u, 0.8), P(u, 0), P(t, 0), FIESTA[(i + (s | 0)) % 7], true, true)); } }); }
	}
	private rueda() {
		const [x, z] = RUEDA, y = this.alto(x, z), f = this.en(x, z), g = 0.5, H = 13.4, R = 11; f.den = 10;
		f.en(x, y, z, 0, g, 0, () => { f.de('piedrita').caja(0, 0.2, 0, 12, 0.8, 8, 0xc8b8d0); for (const k of [-1, 1]) for (const q of [-1, 1]) f.en(q * 2.9, H / 2, k * 2.3, 0, 0, q * 0.42, () => f.de('metal').caja(0, 0, 0, 0.7, H * 1.09, 0.7, 0x8f5fd6)); f.con({ mece: -1 }, () => { for (let i = 0; i < 6; i++) gente(f, this.z, -5 + i * 2, 0.6, 4.6); }); });
		const h = new Forma(); h.den = 10; const n = 12; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, L = (2 * Math.PI * R) / n; for (const k of [-1, 1]) { h.en(0, 0, k * 1.6, 0, 0, a, () => { h.de('metal').caja(0, R / 2, 0, 0.26, R, 0.2, 0xd8c8f0); h.con({ brillo: 90 }, () => { for (let j = 1; j < 5; j++) h.de('liso').caja(0, j * 2.4, k * 0.16, 0.42, 0.42, 0.16, FIESTA[(i + j) % 7]); }); }); h.en(0, 0, k * 1.6, 0, 0, a + Math.PI / n, () => { h.de('metal').caja(0, R * 0.966, 0, L, 0.32, 0.3, 0xff6ab0); }); } h.con({ brillo: 34 }, () => h.de('liso').caja(-Math.sin(a) * R, Math.cos(a) * R, 0, 2.1, 1.9, 2.4, FIESTA[i % 7], { afina: [1.1, 1] })); } h.con({ brillo: 90 }, () => h.de('liso').caja(0, 0, 0, 2, 2, 4, 0xffc21a));
		this.moviles.push({ forma: h, en: (t) => [x, y + H, z, g, t * 0.22] });
	}
	/** Tarimas con pantalla, bocinas y gente bailando. */
	private tarimas() {
		const r = this.p.ruta, L = r.largo, z = this.z;
		for (const [f0, k] of [[0.075, -1], [0.2, 1], [0.385, 1], [0.575, -1], [0.93, 1]] as const) {
			const s = f0 * L, e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 9)); if (!this.libre(q[0], q[2], 5)) continue; const f = this.en(q[0], q[2]), y = Math.max(this.alto(q[0], q[2]), this.alto(q[0] + 4, q[2]), this.alto(q[0], q[2] + 4)) - 0.1; f.den = 12;
			f.en(q[0], y, q[2], 0, Math.atan2(e.x - q[0], e.z - q[2]), 0, () => {
				f.de('tablas').caja(0, 0.8, 0, 13, 1.8, 7, 0xffffff); f.de('toldo').caja(0, 0.75, 3.56, 13, 1.5, 0.1, 0xffffff); for (const x of [-6.6, 6.6]) for (const d of [-3, 3]) f.de('metal').caja(x, 4.8, d, 0.4, 8, 0.4, 0xc8c0d8); f.caja(0, 8.8, 3, 13.6, 0.5, 0.5, 0xc8c0d8).caja(0, 8.8, -3, 13.6, 0.5, 0.5, 0xc8c0d8);
				f.con({ brillo: 60 }, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) f.de('liso').caja((i - 4) * 1.15, 2.7 + j * 1.15, -2.9, 1.08, 1.08, 0.2, FIESTA[(i * j + i + j + (k > 0 ? 2 : 0)) % 7]); });
				for (const x of [-5.4, 5.4]) for (let j = 0; j < 3; j++) { f.de('liso').caja(x, 2.7 + j * 1.9, 1.4, 1.9, 1.8, 1.6, 0x2c2240); f.con({ brillo: 30 }, () => f.de('liso').caja(x, 2.7 + j * 1.9, 2.24, 1.2, 1.2, 0.08, 0x6a5a8a)); }
				f.con({ brillo: 96 }, () => { for (let i = 0; i < 7; i++) f.de('liso').caja((i - 3) * 1.9, 8.4, 3.1, 0.7, 0.5, 0.5, FIESTA[i]); }); f.con({ mece: -1 }, () => { for (let i = 0; i < 5; i++) gente(f, z, (i - 2) * 1.7, 1.7, 0.6 + (i % 2)); });
			});
		}
	}
	private casas() {
		const z = this.z, r = this.p.ruta, L = r.largo, cs = [0xf0a0a8, 0x9fd0d8, 0xf6dc90, 0xc8b0e8, 0xa8dcb0, 0xf8c090], ts = [0xb8503c, 0x5a7a9a, 0x9a6ab0];
		for (const k of [-1, 1]) for (let s = 40; s < L - 34; s += 11) { const e = r.en(s, m0), w = z.entre(7.4, 9.2), d = z.entre(6, 7), q = this.lado(s, k * (e.w + ARCEN + 7.4 + d / 2)); if (Math.abs(s - this.boca) < 13 || z.n() < 0.1 || !this.libre(q[0], q[2], 4.2) || this.cercaDe(q[0], q[2]).l < e.w + ARCEN + 7) continue; if ([0.075, 0.2, 0.385, 0.575, 0.93].some((f, i) => Math.abs(f * L - s) < 14 && [-1, 1, 1, -1, 1][i] === k)) continue; this.casa(q[0], q[2], Math.atan2(e.x - q[0], e.z - q[2]), w, d, z.n() < 0.45 ? 2 : 1, z.de(cs), z.de(ts)); }
	}
	private puestos() {
		const z = this.z, r = this.p.ruta, L = r.largo;
		for (let i = 0; i < 17; i++) { const s = 24 + i * (L / 17.6), k = i % 2 ? 1 : -1, e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 2.8)); if (Math.abs(s - this.boca) < 11 || !this.libre(q[0], q[2], 0.8)) continue; const f = this.en(q[0], q[2]); f.den = 14; f.en(q[0], this.alto(q[0], q[2]), q[2], 0, Math.atan2(e.x - q[0], e.z - q[2]), 0, () => { f.de('huacal').caja(0, 0.7, 0, 3, 1.2, 1.3, 0xffffff, { dibujos: { arriba: i % 3 ? 'mangos' : 'parrilla' } }); for (const x of [-1.5, 1.5]) f.de('tronco').caja(x, 1.5, -0.8, 0.13, 3.2, 0.13, 0xffffff); f.con({ brillo: 34 }, () => f.de('toldo').cara([-1.9, 2.6, 1.4], [1.9, 2.6, 1.4], [1.9, 3.3, -1.2], [-1.9, 3.3, -1.2], z.de([0xffffff, 0xd8f4ff, 0xffe0f0]), false, true)); f.con({ brillo: 90 }, () => { for (let j = 0; j < 4; j++) f.de('liso').caja(-1.4 + j * 0.93, 2.45, 1.4, 0.2, 0.24, 0.2, FIESTA[(i + j) % 7]); }); f.con({ mece: -1 }, () => gente(f, z, 0.3, 0.1, -1.1)); }); }
	}
	/** Cisternas que mojan a todo el mundo. */
	private culecos() {
		const r = this.p.ruta, L = r.largo, z = this.z;
		for (const [f0, k] of [[0.135, -1], [0.335, -1], [0.71, 1], [0.885, -1]] as const) { const s = f0 * L, e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + 5)); if (!this.libre(q[0], q[2], 2)) continue; const f = this.en(q[0], q[2]), y = this.alto(q[0], q[2]), g = Math.atan2(e.x - q[0], e.z - q[2]); f.den = 14; f.en(q[0], y, q[2], 0, g, 0, () => { f.de('metal').en(0, 2.1, 0, 0, 0, Math.PI / 2, () => f.torno([[0.02, -3.2], [1.3, -3], [1.3, 3], [0.02, 3.2]], 0x7fd4f2, 10, false)); f.de('liso').caja(0, 0.8, 0, 7, 0.4, 2, 0x2c2240).caja(4.4, 1.5, 0, 1.8, 2, 2.2, 0xe8463a).caja(4.6, 2, 0, 1.6, 0.8, 2.24, 0x7fd4f2); for (const x of [-2.4, -1.2, 4.2]) for (const d of [-0.9, 0.9]) f.de('goma').caja(x, 0.5, d, 1, 1, 0.4, 0xffffff); f.con({ mece: -1 }, () => { gente(f, z, -1.4, 3.4, 0); gente(f, z, 1, 3.4, 0); }); }); this.humos.push([q[0], y + 4.4, q[2], 10 + g]); }
	}
	/** Cinco carrozas: el sol, la rana, la corona, el talingo y la luna. */
	private desfile() {
		const r = this.p.ruta, L = r.largo; this.p.carrozas.forEach((q, i) => {
			const f = new Forma(), C = FIESTA[(i * 2 + 1) % 7], D = FIESTA[(i * 3 + 3) % 7]; f.den = 12;
			f.de('toldo').caja(0, 0.75, 0, 3.8, 1.3, 7.6, 0xffffff); f.de('liso').caja(0, 1.5, 0, 4, 0.24, 7.8, C).caja(0, 2, -1.6, 2.8, 0.9, 3.4, D); for (const x of [-1.6, 1.6]) for (const d of [-2.6, 2.6]) f.de('goma').caja(x, 0.3, d, 0.6, 0.7, 0.9, 0xffffff);
			f.con({ brillo: 96 }, () => { for (let j = 0; j < 9; j++) for (const k of [-1, 1]) f.de('liso').caja(k * 2.02, 1.5, -3.6 + j * 0.9, 0.16, 0.3, 0.3, FIESTA[(i + j) % 7]); for (let j = 0; j < 5; j++) for (const k of [-1, 1]) f.caja(-1.6 + j * 0.8, 1.5, k * 3.92, 0.3, 0.3, 0.16, FIESTA[(i + j + 2) % 7]); });
			f.con({ brillo: 42 }, () => { f.de('liso'); if (i === 0) { f.bola(0, 5, -1.6, 1.7, 0xffc21a, 1, 1, 10); for (let j = 0; j < 8; j++) f.en(0, 5, -1.6, 0, 0, (j / 8) * 6.283, () => f.caja(0, 2.6, 0, 0.7, 1.5, 0.5, 0xff8a1f, { afina: [0.2, 1] })); }
				else if (i === 1) { f.caja(0, 3.9, -1.5, 3, 2.2, 2.8, 0x5fd06a, { afina: [0.8, 0.8] }).caja(0, 3.4, 0, 2.4, 0.2, 0.1, 0x2c2240); for (const k of [-1, 1]) f.bola(k * 0.9, 5.3, -1, 0.62, 0xfff4dc, 1, 1, 8).caja(k * 0.9, 5.3, -0.4, 0.4, 0.6, 0.1, 0x2c2240); }
				else if (i === 2) { f.caja(0, 3.4, -1.6, 3, 1.3, 3, 0xffc21a, { afina: [1.12, 1.12] }); for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.283; f.caja(Math.cos(a) * 1.5, 4.9, -1.6 + Math.sin(a) * 1.5, 0.5, 1.7, 0.5, 0xffc21a, { afina: [0.2, 0.2] }).bola(Math.cos(a) * 1.5, 5.8, -1.6 + Math.sin(a) * 1.5, 0.26, FIESTA[j % 7], 1, 1, 6); } }
				else if (i === 3) { f.caja(0, 3.8, -1.6, 1.8, 2.2, 3, 0x3a3468, { afina: [0.8, 0.9] }).bola(0, 5.4, -0.4, 0.9, 0x3a3468, 1, 1, 8).caja(0, 5.3, 0.8, 0.4, 0.4, 1.4, 0xffc21a, { afina: [0.4, 1] }); for (const k of [-1, 1]) { f.caja(k * 0.5, 5.7, 0.3, 0.3, 0.3, 0.3, 0xffe07a); f.en(k * 1.2, 4.2, -1.8, 0, 0, k * -0.9, () => f.caja(0, 1.2, 0, 0.3, 2.8, 2, 0x5a4bb8, { afina: [1, 0.4] })); } }
				else { const M = ['..###.', '.##...', '##....', '##....', '.##...', '..###.']; M.forEach((l, j) => [...l].forEach((c, m) => { if (c === '#') f.caja((m - 2.5) * 0.7, 6.6 - j * 0.7, -1.6, 0.7, 0.7, 0.7, 0xfff0c8); })); } });
			for (const [x, d] of [[-1, 1.6], [1, 1.6], [0, 2.9]] as const) gente(f, this.z, x, 1.6, d);
			for (let j = 0; j < 9; j++) f.de('liso').en((j - 4) * 0.42, 2.4, -3.6, -0.3, 0, (j - 4) * -0.16, () => f.caja(0, 1.7, 0, 0.6, 3, 0.12, FIESTA[(i + j) % 7], { afina: [0.5, 1] }));
			this.moviles.push({ forma: f, en: (_t, cambio, t) => { const [s, d] = carrozaEn(q, L, r.en(q.s, m0).w, t, cambio), e = r.en(s, m0); return [e.x - e.tz * d, e.y + 0.05, e.z + e.tx * d, Math.atan2(e.tx, e.tz)]; } });
		});
	}
	private publico() {
		const r = this.p.ruta, z = this.z; for (let i = 0; i < 250; i++) { const s = z.entre(0, r.largo), k = z.n() < 0.5 ? 1 : -1, e = r.en(s, m0), q = this.lado(s, k * (e.w + ARCEN + z.entre(6.4, 7.6))); if (Math.abs(s - this.boca) < 9 || !this.libre(q[0], q[2], 0)) continue; const f = this.en(q[0], q[2]); f.con({ mece: -1 }, () => gente(f, z, q[0], this.alto(q[0], q[2]), q[2])); }
	}
	private monte() {
		const z = this.z; for (let i = 0; i < 900; i++) { const x = z.entre(-LADO + 6, LADO - 6), q = z.entre(-LADO + 6, LADO - 6), c = this.cercaDe(x, q); if (c.l < 23 || !this.libre(x, q, 1.6) || this.alto(x, q) < 1) continue; if (z.n() < 0.3) this.arbol(x, q, z.entre(1, 1.6), z.entre(3.4, 6.4)); else if (z.n() < 0.16) this.palmera(x, q, z.entre(1.1, 1.5)); }
	}
}
