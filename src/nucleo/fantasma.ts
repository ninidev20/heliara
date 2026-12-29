// Contrarreloj: el recorrido grabado de una carrera, para volver a verlo, y las tres medallas de cada pista.
import { corto, mezclar } from './azar';
import { Bot } from './bot';
import { Carrera, type Inscrito } from './carrera';
import { DT, type Carro, type Mando } from './carro';
import type { Pista } from './pista';

/** Sube cuando cambia el manejo o una pista: los tiempos y fantasmas de antes ya no se pueden comparar. */
export const REGLAS = 5;
/** Cada cuántos tics se guarda un punto: doce por segundo. */
export const CADA = 5;
const N = 5, METRO = 100, GRADO = 5000;
export interface Punto { x: number; y: number; z: number; rumbo: number; cruce: number; sol: boolean }

export class Fantasma {
	/** `parciales`: el reloj al cerrar cada vuelta. `d`: cinco números por punto. `corre`: cuánto se estira para que llegue en `t`. */
	constructor(readonly piloto: number, readonly modelo: number, readonly pintura: number, readonly t: number, readonly parciales: number[], readonly d: Int16Array, readonly corre = 1) {}
	get tics() { return (this.d.length / N - 1) * CADA; }
	/** Dónde iba en el tic `n` contando desde el «ya». Devuelve si todavía no había llegado. */
	en(n: number, o: Punto): boolean {
		const f = Math.max(0, (n * this.corre) / CADA), ultimo = this.d.length / N - 1, a = Math.min(Math.floor(f), ultimo), b = Math.min(a + 1, ultimo), t = Math.min(1, f - a), d = this.d, i = a * N, j = b * N;
		o.x = mezclar(d[i], d[j], t) / METRO; o.y = mezclar(d[i + 1], d[j + 1], t) / METRO; o.z = mezclar(d[i + 2], d[j + 2], t) / METRO;
		o.rumbo = d[i + 3] / 10000 + corto((d[j + 3] - d[i + 3]) / 10000) * t; o.cruce = mezclar(d[i + 4] >> 1, d[j + 4] >> 1, t) / GRADO; o.sol = !!(d[i + 4] & 1);
		return f < ultimo;
	}
	guardar(): string {
		const u = new Uint8Array(this.d.buffer, this.d.byteOffset, this.d.byteLength); let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode(...u.subarray(i, i + 4096));
		return JSON.stringify({ v: REGLAS, p: this.piloto, m: this.modelo, c: this.pintura, t: this.t, q: this.parciales, d: btoa(s) });
	}
	static leer(s: string | null): Fantasma | null {
		try { const o = JSON.parse(s ?? ''); if (o.v !== REGLAS || !(o.t > 0)) return null; const b = atob(o.d), u = Uint8Array.from(b, (c) => c.charCodeAt(0)); if (!u.length || u.length % (N * 2)) return null; return new Fantasma(o.p, o.m, o.c, o.t, o.q, new Int16Array(u.buffer)); } catch { return null; }
	}
}
/** Va anotando por dónde pasa un carro. Se le avisa una vez por tic desde el «ya». */
export class Grabadora {
	tics = 0; readonly parciales: number[] = []; private l: number[] = [];
	tic(c: Carro) { if (this.tics++ % CADA === 0) this.punto(c); }
	/** `m`: metros de más hacia adelante. */
	private punto(c: Carro, m = 0) { this.l.push(Math.round((c.x + Math.sin(c.rumbo) * m) * METRO), Math.round(c.y * METRO), Math.round((c.z + Math.cos(c.rumbo) * m) * METRO), Math.round(corto(c.rumbo) * 10000), Math.round(c.cruce * GRADO) * 2 + (c.quemando || c.empuje > 0 ? 1 : 0)); }
	/** Cierra la grabación en el tic en que llega a la meta. Si no toca punto, pone el que sigue donde caería. */
	cerrar(c: Carro, pintura = 0) { const r = (this.tics - 1) % CADA; if (r) this.punto(c, c.vel * (CADA - r) * DT); return new Fantasma(c.piloto, c.modelo, pintura, c.llego, [...this.parciales], Int16Array.from(this.l)); }
}

export const MEDALLAS = [{ nombre: 'Oro', color: '#ffc21a' }, { nombre: 'Plata', color: '#c9d3ea' }, { nombre: 'Bronce', color: '#d8854a' }] as const;
/** La medalla que gana ese tiempo: 0 oro, 1 plata, 2 bronce, 3 ninguna. */
export const medallaDe = (p: Pista, t: number | undefined) => { const n = t ? p.datos.medallas.findIndex((m) => t < m + 0.005) : -1; return n < 0 ? 3 : n; };
/** Corre una contrarreloj con un piloto del juego. Así se miden los tiempos de las medallas y salen sus fantasmas. */
export function solo(p: Pista, quien: Omit<Inscrito, 'quien'>, ritmo: number, semilla: number): Fantasma {
	const c = new Carrera(p, [{ ...quien, quien: 'tu' }], semilla, 'normal', 3, false), k = c.carros[0], b = new Bot(semilla, 'picante', 0, ritmo), g = new Grabadora(), m = new Map<number, Mando>();
	while (!k.llego && c.t < 400) { m.set(0, b.decidir(p, k, c.carros, 0, c.abierto, DT, c)); c.avanzar(DT, m); if (c.t >= 0) { g.tic(k); if (k.sucesos.some((q) => q.que === 'vuelta')) g.parciales.push(k.desde); } }
	g.parciales.push(k.llego); return g.cerrar(k);
}
const hechos = new Map<string, Fantasma>(), RITMO = [1, 0.935, 0.865];
/** El fantasma de una medalla: corre de verdad y se estira apenas para llegar justo en su tiempo. */
export function fantasmaDe(p: Pista, n: number): Fantasma {
	const k = `${p.datos.id}${n}`; let f = hechos.get(k);
	if (!f) { const t = p.datos.medallas[n], corre = (r: number) => solo(p, { nombre: MEDALLAS[n].nombre, piloto: [0, 1, 5][n], modelo: 0 }, r, 7 + n); let r = RITMO[n], q = corre(r); for (let i = 0; i < 3 && Math.abs(q.t / t - 1) > 0.012; i++) q = corre((r = Math.min(1, r * (q.t / t) ** 0.8))); hechos.set(k, (f = new Fantasma(q.piloto, q.modelo, [5, 0, 1][n], t, q.parciales.map((v) => (v * t) / q.t), q.d, q.t / t))); }
	return f;
}
