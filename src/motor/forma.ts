// Moldea piezas 3D con código. Cada cara lleva un cuadro de la lámina de pixel art y un color que lo tiñe.
import { cuadro } from './laminas';
import { giroXYZ, por, type M4 } from './mates';

/** Números por vértice: x y z, nx ny nz, r g b, u v, cuadro, hueso, brillo, vaivén. */
export const CAMPOS = 15;
type V3 = readonly [number, number, number];
export interface Caras { frente?: string; atras?: string; izq?: string; der?: string; arriba?: string; abajo?: string }

export class Forma {
	v: number[] = [];
	i: number[] = [];
	private m: M4[] = [];
	private c = 0;
	/** Píxeles por metro. */
	den = 24;
	hueso = 0;
	brillo = 0;
	/** Cuánto lo mueve el viento (positivo) o brinca (negativo). */
	mece = 0;
	get n() { return this.v.length / CAMPOS; }

	en(x: number, y: number, z: number, rx: number, ry: number, rz: number, f: () => void) { const a = giroXYZ(x, y, z, rx, ry, rz), b = this.m[this.m.length - 1]; this.m.push(b ? por(b, a) : a); f(); this.m.pop(); return this; }
	con(o: { hueso?: number; brillo?: number; mece?: number; den?: number }, f: () => void) { const a = { hueso: this.hueso, brillo: this.brillo, mece: this.mece, den: this.den }; Object.assign(this, o); f(); Object.assign(this, a); return this; }
	de(n: string) { this.c = cuadro(n); return this; }
	deNumero(n: number) { this.c = n; return this; }

	vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: number, u: number, v: number) {
		const m = this.m[this.m.length - 1];
		if (m) [x, y, z, nx, ny, nz] = [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[0] * nx + m[4] * ny + m[8] * nz, m[1] * nx + m[5] * ny + m[9] * nz, m[2] * nx + m[6] * ny + m[10] * nz];
		const l = Math.hypot(nx, ny, nz) || 1;
		this.v.push(x, y, z, nx / l, ny / l, nz / l, (c >> 16) & 255, (c >> 8) & 255, c & 255, u, v, this.c, this.hueso, this.brillo, this.mece);
		return this.n - 1;
	}
	/** Cuatro esquinas: abajo izquierda, abajo derecha, arriba derecha, arriba izquierda. `entero` ajusta el cuadro a la cara. */
	cara(a: V3, b: V3, c: V3, d: V3, col: number, entero = false, doble = false, normal?: V3) {
		const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
		const n = normal ?? ([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]] as const);
		const U = entero ? 32 : Math.hypot(...u) * this.den, V = entero ? 32 : Math.hypot(...w) * this.den;
		for (const s of doble ? [1, -1] : [1]) {
			const q = normal ? 1 : s, i = this.vert(a[0], a[1], a[2], n[0] * q, n[1] * q, n[2] * q, col, 0, V);
			this.vert(b[0], b[1], b[2], n[0] * q, n[1] * q, n[2] * q, col, U, V); this.vert(c[0], c[1], c[2], n[0] * q, n[1] * q, n[2] * q, col, U, 0); this.vert(d[0], d[1], d[2], n[0] * q, n[1] * q, n[2] * q, col, 0, 0);
			this.i.push(...(s > 0 ? [i, i + 1, i + 2, i, i + 2, i + 3] : [i, i + 2, i + 1, i, i + 3, i + 2]));
		}
		return this;
	}
	/** Caja centrada en x y z. `afina` encoge la tapa; `dibujos` cambia el cuadro de una cara y lo ajusta entero (en blanco). */
	caja(x: number, y: number, z: number, w: number, h: number, d: number, c: number, o: { afina?: [number, number]; corre?: number; dibujos?: Caras; sinAbajo?: boolean } = {}) {
		const [ax, az] = o.afina ?? [1, 1], k = o.corre ?? 0, X = w / 2, Y = h / 2, Z = d / 2;
		const p = (sx: number, sy: number, sz: number): V3 => [x + sx * X * (sy > 0 ? ax : 1), y + sy * Y, z + sz * Z * (sy > 0 ? az : 1) + (sy > 0 ? k : 0)];
		const base = this.c, l: [keyof Caras, V3, V3, V3, V3][] = [
			['frente', p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)], ['atras', p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)],
			['izq', p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)], ['der', p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)],
			['arriba', p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)], ['abajo', p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)]];
		for (const [n, a, b, e, f] of l) { if (n === 'abajo' && o.sinAbajo) continue; const g = o.dibujos?.[n]; if (g) this.de(g); this.cara(a, b, e, f, g ? 0xffffff : c, !!g); this.c = base; }
		return this;
	}
	/** Gira un perfil [radio, altura] alrededor del eje Y. */
	torno(perfil: readonly (readonly [number, number])[], c: number, lados = 10, liso = true, ax = 1, az = 1) {
		let alto = 0;
		for (let s = 0; s < perfil.length - 1; s++) {
			const [r0, y0] = perfil[s], [r1, y1] = perfil[s + 1], L = Math.hypot(r1 - r0, y1 - y0), base = this.n;
			const nr = (a: number) => { if (!liso) return [y1 - y0, r0 - r1]; const p = perfil[Math.max(0, a - 1)], q = perfil[Math.min(perfil.length - 1, a + 1)]; return [q[1] - p[1], p[0] - q[0]]; };
			const n0 = nr(s), n1 = nr(s + 1), R = Math.max(r0, r1);
			for (let k = 0; k <= lados; k++) {
				const f = (k / lados) * Math.PI * 2, x = Math.cos(f), z = Math.sin(f), u = f * R * this.den;
				this.vert(x * r0 * ax, y0, z * r0 * az, (x * n0[0]) / ax, n0[1], (z * n0[0]) / az, c, u, alto * this.den); this.vert(x * r1 * ax, y1, z * r1 * az, (x * n1[0]) / ax, n1[1], (z * n1[0]) / az, c, u, (alto + L) * this.den);
			}
			for (let k = 0; k < lados; k++) { const a = base + k * 2; this.i.push(a, a + 1, a + 3, a, a + 3, a + 2); }
			alto += L;
		}
		return this;
	}
	bola(x: number, y: number, z: number, r: number, c: number, ay = 1, az = 1, lados = 10) { const n = Math.max(4, Math.round(lados * 0.6)), p: [number, number][] = []; for (let k = 0; k <= n; k++) { const f = -Math.PI / 2 + (Math.PI * k) / n; p.push([Math.max(0.001, Math.cos(f) * r), Math.sin(f) * r * ay]); } return this.en(x, y, z, 0, 0, 0, () => this.torno(p, c, lados, true, 1, az)); }
	/** Dos láminas cruzadas: matas, flores y helechos. */
	cruz(x: number, y: number, z: number, w: number, h: number, c: number, giro = 0) { for (const a of [giro, giro + Math.PI / 2]) { const dx = (Math.cos(a) * w) / 2, dz = (Math.sin(a) * w) / 2; this.cara([x - dx, y, z - dz], [x + dx, y, z + dz], [x + dx, y + h, z + dz], [x - dx, y + h, z - dz], c, true, true, [0, 1, 0.01]); } return this; }
}
