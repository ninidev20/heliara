// Una pista es una ruta cerrada y, si el mapa lo tiene, un atajo que se abre en la última vuelta.
// Todo se mide en metros a lo largo (s) y de lado (d, positivo a la derecha de quien corre).
import { mezclar, topar } from './azar';

export type Suelo = 'asfalto' | 'tablas' | 'tierra' | 'arena' | 'piedra';
export type Borde = 'muro' | 'cerca' | 'llantas' | 'baranda' | 'nada';
/** Punto de control: dónde está, a qué altura, medio ancho, y desde ahí qué suelo y qué borde lleva. */
export interface Punto { x: number; z: number; y: number; w?: number; suelo?: Suelo; borde?: Borde; puente?: boolean; /** Un puente que cuelga de sogas, sin pilotes. */ colgante?: boolean; selva?: boolean; /** Mojada: el timón responde tarde, pero el derrape carga más rápido. */ moja?: boolean }
/** Lo que se dice cuando cambia la pista. */
export interface Voz { ultima: string; tu: string; tuQue: string; otro: string; cierra: string; atajo: string; llena: string }
export interface DatosMapa {
	id: string; nombre: string; lugar: string; voz: Voz;
	/** Altura del agua antes y después del cambio. */
	agua: [number, number];
	/** El objeto que solo sale en esta pista. */
	propio: { id: 'cangrejo' | 'hormigas' | 'paraguas' | 'cafe' | 'remolcador' | 'culeco'; nombre: string; que: string; cargado: string; /** Su número en `Icono.svelte`. */ dibujo: number };
	/** Cuando cambia la pista cae ceniza: toda la vuelta resbala como mojada. */
	ceniza?: boolean;
	/** Qué cambia en la última vuelta. */
	cambio: string;
	puntos: Punto[];
	atajo: Punto[];
	/** Aceleradores y mangos: en qué parte de la vuelta (0 a 1) y de qué lado. */
	aceleradores: [number, number][];
	mangos: [number, number][];
	/** Filas de piñatas: en qué parte de la vuelta cruzan la pista. */
	pinatas: number[];
	/** Rampas: en qué parte de la vuelta terminan. */
	rampas: number[];
	/** Contenedores colgados que cruzan la pista de lado a lado: en qué parte de la vuelta, y con cuánto desfase. */
	gruas?: [number, number][];
	/** Carrozas que avanzan despacio: dónde empiezan y de qué lado. Van por la orilla y, con el cambio, por la calle. */
	carrozas?: [number, number][];
	/** Contrarreloj: segundos para el oro, la plata y el bronce. */
	medallas: [number, number, number];
	/** El arco de la luna: pasar por él con la luna llena cambia la pista. */
	luna: number;
	/** Qué tan rápido crece la luna aquí: más donde su arco está al principio de la vuelta. */
	crece?: number;
}
/** Lo que hay entre el asfalto y el borde. */
export const ARCEN = 3;
export const RAMPA = { largo: 9, alto: 1.9, ancho: 4.6 };
export interface Muestra { x: number; y: number; z: number; tx: number; tz: number; w: number; k: number }

export class Ruta {
	readonly n: number;
	readonly paso: number;
	readonly X: Float32Array; readonly Y: Float32Array; readonly Z: Float32Array; readonly TX: Float32Array; readonly TZ: Float32Array; readonly W: Float32Array;
	/** Curvatura con signo: positiva dobla a la derecha. */
	readonly K: Float32Array;
	/** La trazada: por dónde conviene ir, de lado. */
	readonly L: Float32Array;
	readonly tramo: Punto[] = [];
	readonly largo: number;
	constructor(puntos: Punto[], readonly cerrada: boolean) {
		const m = puntos.length, P = (i: number) => (cerrada ? puntos[((i % m) + m) % m] : puntos[topar(i, 0, m - 1)]);
		const fino: { x: number; y: number; z: number; w: number; q: Punto; s: number }[] = [];
		let suelo: Punto = { x: 0, z: 0, y: 0, w: 6, suelo: 'asfalto', borde: 'cerca' }, s = 0;
		const PARTES = 40, tramos = cerrada ? m : m - 1;
		for (let i = 0; i < tramos; i++) {
			const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
			suelo = { ...suelo, puente: false, selva: false, colgante: false, moja: false, ...b };
			// Tangentes según la distancia entre puntos: así no se hacen nudos donde están juntos.
			const l0 = Math.hypot(b.x - a.x, b.z - a.z) || 1, l1 = Math.hypot(c.x - b.x, c.z - b.z) || 1, l2 = Math.hypot(d.x - c.x, d.z - c.z) || 1;
			const tan = (f: 'x' | 'y' | 'z'): [number, number] => [((b[f] - a[f]) / l0 * l1 + (c[f] - b[f]) / l1 * l0) / (l0 + l1) * l1, ((c[f] - b[f]) / l1 * l2 + (d[f] - c[f]) / l2 * l1) / (l1 + l2) * l1];
			const T = { x: tan('x'), y: tan('y'), z: tan('z') };
			for (let q = 0; q < PARTES + (!cerrada && i === tramos - 1 ? 1 : 0); q++) {
				const t = q / PARTES, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2];
				const v = (f: 'x' | 'y' | 'z') => h[0] * b[f] + h[1] * T[f][0] + h[2] * c[f] + h[3] * T[f][1];
				const p = { x: v('x'), y: v('y'), z: v('z'), w: mezclar(b.w ?? 6, c.w ?? 6, t), q: suelo, s: 0 }, u = fino[fino.length - 1];
				if (u) s += Math.hypot(p.x - u.x, p.z - u.z);
				p.s = s;
				fino.push(p);
			}
		}
		if (cerrada) { const u = fino[fino.length - 1], p = fino[0]; s += Math.hypot(p.x - u.x, p.z - u.z); fino.push({ ...p, s }); }
		this.largo = s;
		this.n = Math.round(s);
		this.paso = s / this.n;
		const total = cerrada ? this.n : this.n + 1, A = () => new Float32Array(total);
		this.X = A(); this.Y = A(); this.Z = A(); this.TX = A(); this.TZ = A(); this.W = A(); this.K = A(); this.L = A();
		for (let i = 0, j = 0; i < total; i++) {
			const e = Math.min(s, i * this.paso);
			while (j < fino.length - 2 && fino[j + 1].s < e) j++;
			const a = fino[j], b = fino[j + 1], t = topar((e - a.s) / (b.s - a.s || 1), 0, 1);
			this.X[i] = mezclar(a.x, b.x, t); this.Y[i] = mezclar(a.y, b.y, t); this.Z[i] = mezclar(a.z, b.z, t); this.W[i] = mezclar(a.w, b.w, t); this.tramo.push(a.q);
		}
		for (let i = 0; i < total; i++) {
			const a = this.i(i - 1), b = this.i(i + 1), dx = this.X[b] - this.X[a], dz = this.Z[b] - this.Z[a], l = Math.hypot(dx, dz) || 1;
			this.TX[i] = dx / l; this.TZ[i] = dz / l;
		}
		const k0 = A();
		for (let i = 0; i < total; i++) { const a = this.i(i - 2), b = this.i(i + 2); k0[i] = (this.TX[a] * this.TZ[b] - this.TZ[a] * this.TX[b]) / (4 * this.paso); }
		for (let i = 0; i < total; i++) { let v = 0; for (let q = -3; q <= 3; q++) v += k0[this.i(i + q)]; this.K[i] = v / 7; }
		this.trazar();
	}
	/** Número de muestra válido, dando la vuelta si la ruta es cerrada. */
	i(i: number) { const n = this.X?.length ?? 0; return this.cerrada ? ((i % n) + n) % n : topar(i, 0, n - 1); }
	/** Estira una liga por dentro de la pista: sale la trazada que menos dobla. */
	private trazar() {
		const n = this.L.length, px = new Float32Array(n), pz = new Float32Array(n);
		for (let v = 0; v < 260; v++) {
			for (let i = 0; i < n; i++) { px[i] = this.X[i] - this.TZ[i] * this.L[i]; pz[i] = this.Z[i] + this.TX[i] * this.L[i]; }
			for (let i = 0; i < n; i++) {
				const a = this.i(i - 6), b = this.i(i + 6), mx = (px[a] + px[b]) / 2 - this.X[i], mz = (pz[a] + pz[b]) / 2 - this.Z[i], t = this.W[i] - 2.1;
				this.L[i] = topar(mezclar(this.L[i], mx * -this.TZ[i] + mz * this.TX[i], 0.45), -t, t);
			}
		}
	}
	en(s: number, o: Muestra = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 }): Muestra {
		const f = s / this.paso, a = Math.floor(f), t = f - a, i = this.i(a), j = this.i(a + 1);
		o.x = mezclar(this.X[i], this.X[j], t); o.y = mezclar(this.Y[i], this.Y[j], t); o.z = mezclar(this.Z[i], this.Z[j], t);
		const x = mezclar(this.TX[i], this.TX[j], t), z = mezclar(this.TZ[i], this.TZ[j], t), l = Math.hypot(x, z) || 1;
		o.tx = x / l; o.tz = z / l; o.w = mezclar(this.W[i], this.W[j], t); o.k = mezclar(this.K[i], this.K[j], t);
		return o;
	}
	linea(s: number) { const f = s / this.paso, a = Math.floor(f); return mezclar(this.L[this.i(a)], this.L[this.i(a + 1)], f - a); }
	/** Metro de la ruta más cercano a (x, z). Busca cerca de `s`; sin `s`, en toda la ruta. */
	cerca(x: number, z: number, s?: number): { s: number; d: number } {
		const n = this.X.length;
		let m = 0, l = Infinity;
		const de = s === undefined ? 0 : Math.round(s / this.paso) - 14, a = s === undefined ? n - 1 : de + 28;
		for (let q = de; q <= a; q++) { const i = this.i(q), e = (this.X[i] - x) ** 2 + (this.Z[i] - z) ** 2; if (e < l) { l = e; m = q; } }
		if (!this.cerrada) m = topar(m, 0, n - 1);
		const i = this.i(m), dx = x - this.X[i], dz = z - this.Z[i], al = topar(dx * this.TX[i] + dz * this.TZ[i], -2, 2);
		let r = m * this.paso + al;
		if (this.cerrada) r = ((r % this.largo) + this.largo) % this.largo; else r = topar(r, 0, this.largo);
		const c = this.en(r, CERCA);
		return { s: r, d: (x - c.x) * -c.tz + (z - c.z) * c.tx };
	}
}
const CERCA: Muestra = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 };

/** De lado, dónde cuelga cada piñata de una fila. */
const FILA = [-4.5, -1.5, 1.5, 4.5];
/** De lado, por dónde va el contenedor de una grúa en el segundo `t`. Es igual para todos. */
export const vaivenDe = (fase: number, t: number) => Math.sin(t * 0.85 + fase) * 8.4;
/** Por dónde va una carroza: metros de la vuelta y de lado. */
export const DESFILE = 4.2;
export const carrozaEn = (q: { s: number; lado: number }, L: number, w: number, t: number, cambio: number): [number, number] => { const c = cambio * cambio * (3 - 2 * cambio); return [(((q.s + DESFILE * Math.max(0, t)) % L) + L) % L, q.lado * (w + 4.6) * (1 - c) + (q.lado * 2.4 + Math.sin(t * 0.35 + q.s) * 1.6) * c]; };
export class Pista {
	readonly ruta: Ruta;
	readonly atajo: Ruta;
	/** Metros de la vuelta donde el atajo sale y donde vuelve. */
	readonly sale: number; readonly vuelve: number;
	readonly aceleradores: { s: number; d: number }[];
	readonly mangos: { s: number; d: number }[];
	readonly rampas: number[]; readonly gruas: { s: number; fase: number }[]; readonly carrozas: { s: number; lado: number }[];
	/** Metro de la vuelta donde está el arco de la luna. */
	readonly luna: number;
	readonly pinatas: { s: number; d: number }[];
	constructor(readonly datos: DatosMapa) {
		this.ruta = new Ruta(datos.puntos, true);
		this.atajo = new Ruta(datos.atajo, false);
		const a = datos.atajo[0], b = datos.atajo[datos.atajo.length - 1];
		this.sale = this.ruta.cerca(a.x, a.z).s;
		this.vuelve = this.ruta.cerca(b.x, b.z).s;
		const pon = ([f, d]: [number, number]) => ({ s: f * this.ruta.largo, d });
		this.aceleradores = datos.aceleradores.map(pon);
		this.mangos = datos.mangos.map(pon);
		this.pinatas = datos.pinatas.flatMap((f) => FILA.map((d) => ({ s: f * this.ruta.largo, d })));
		this.luna = datos.luna * this.ruta.largo;
		this.rampas = datos.rampas.map((f) => f * this.ruta.largo); this.gruas = (datos.gruas ?? []).map(([f, fase]) => ({ s: f * this.ruta.largo, fase })); this.carrozas = (datos.carrozas ?? []).map(([f, lado]) => ({ s: f * this.ruta.largo, lado }));
	}
	get largo() { return this.ruta.largo; }
	rutaDe(n: number) { return n ? this.atajo : this.ruta; }
	/** Pasa un metro del atajo a su metro de la vuelta, para comparar quién va adelante. */
	aVuelta(ruta: number, s: number) { return ruta ? this.sale + (s / this.atajo.largo) * (this.vuelve - this.sale) : s; }
	/** Altura del suelo, con las rampas. */
	alto(ruta: number, s: number, d: number) {
		const y = this.rutaDe(ruta).en(s, ALTO).y;
		if (!ruta && Math.abs(d) < RAMPA.ancho) for (const r of this.rampas) { const f = s - (r - RAMPA.largo); if (f > 0 && f < RAMPA.largo) return y + (f / RAMPA.largo) ** 1.4 * RAMPA.alto; }
		return y;
	}
}
const ALTO: Muestra = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 };
