// Los objetos: qué salen de las piñatas, qué hacen y quién manda. Fuera de línea manda tu carrera; en línea,
// la sala: el navegador solo pide usar y aplica lo que la sala le cuenta.
import { Azar, hacia, mezclar, topar } from './azar';
import { maneraDe, type Carro, type Suceso } from './carro';
import type { DatosMapa, Muestra, Pista } from './pista';

export const OBJETOS = [
	{ id: 'raspadura', nombre: 'Raspadura', que: 'Pura azúcar: sales disparado', cargado: 'El empujón dura casi el doble' },
	{ id: 'bola', nombre: 'Bola de raspao', que: 'Rueda, rebota y tumba al que agarre', cargado: 'Salen tres' },
	{ id: 'concolon', nombre: 'Concolón', que: 'El que lo pisa se queda pegado', cargado: 'Tapa todo el ancho' },
	{ id: 'talingo', nombre: 'Talingo', que: 'Le roba el objeto al de adelante', cargado: 'Salen dos, a los dos de adelante' },
	{ id: 'pintao', nombre: 'Sombrero pintao', que: 'Te cubre de un golpe', cargado: 'Te cubre de dos' },
	{ id: 'aguacero', nombre: 'Aguacero', que: 'Moja a los de adelante y los frena', cargado: 'Llueve por más rato' },
	{ id: 'diablo', nombre: 'Diablo rojo', que: 'Nadie te para y tumbas al que toques', cargado: 'Dura más' }
] as const;
export const O = { raspadura: 0, bola: 1, concolon: 2, talingo: 3, pintao: 4, aguacero: 5, diablo: 6, /** El de la pista: cada una trae el suyo. */ propio: 7 } as const;
/** Los siete de siempre y, de último, el de esa pista. */
export const objetosDe = (d: DatosMapa) => [...OBJETOS, d.propio];
/** Con esta marca un objeto sale cargado: cuesta los diez mangos. */
export const CARGADO = 8;
export const LLENO = 10, BOLSA = 2;
/** Segundos que dura cada cosa, y hasta cuándo no te pueden volver a golpear. */
export const DURA = { rueda: 0.85, trompo: 1.05, pegado: 1.35, mojado: 4.2, sombrero: 20, bus: 5, calma: 2.4, cangrejo: 3.2, vuela: 2.8, patina: 1.5, jala: 2.2 } as const;
export type Tipo = 'bola' | 'concolon' | 'talingo' | 'granos';
export const TIPOS: readonly Tipo[] = ['bola', 'concolon', 'talingo', 'granos'];
/** Algo suelto en la pista. */
export interface Cosa {
	id: number; que: Tipo; de: number; x: number; y: number; z: number; /** Dónde estaba en el tic anterior, para dibujarlo parejo. */ ax: number; ay: number; az: number;
	ruta: number; s: number; d: number; vs: number; vd: number; t: number; dura: number; blanco: number; lleva: number; vuelve: boolean;
}
/** Qué tan seguido sale cada objeto: pegado al primero, a media distancia y muy atrás. */
const PESOS: readonly (readonly [number, number, number])[] = [[0.13, 0.27, 0.2], [0.28, 0.25, 0.07], [0.33, 0.13, 0], [0, 0.15, 0.14], [0.26, 0.11, 0.03], [0, 0.09, 0.22], [0, 0, 0.34], [0, 0.17, 0.12]];
/** Cuenta la distancia y no el puesto: a dos metros del primero no te toca lo mismo que a cien. */
export const ATRAS = [0, 28, 75] as const;
const M: Muestra = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 };
export interface Donde { pista: Pista; carros: Carro[]; orden: number[]; t: number; abierto: boolean }

/** Cambia un carro según lo que le pasó. Es lo único que toca sus efectos, aquí y en línea. */
export function aplicar(c: Carro, que: Suceso, n: number) {
	const k = maneraDe(c.modelo).aguanta, quita = (o: number) => { const i = c.bolsa.indexOf(o); if (i >= 0) c.bolsa.splice(i, 1); };
	if (que === 'pinata') c.rueda = DURA.rueda;
	else if (que === 'objeto') { c.rueda = 0; if (c.bolsa.length < BOLSA) c.bolsa.push(n); }
	else if (que === 'fruta') c.frutas = topar(n, 0, LLENO);
	else if (que === 'usa') {
		const o = n & 7, mas = !!(n & CARGADO); quita(o); if (mas) c.frutas = 0;
		if (o === O.raspadura) { if (c.quien === 'red') return; c.empuje = Math.max(c.empuje, mas ? 2.7 : 1.5); c.vel = Math.max(c.vel, 24); }
		else if (o === O.pintao) { c.sombrero = mas ? 2 : 1; c.sombra = DURA.sombrero; }
		else if (o === O.diablo) { c.bus = DURA.bus + (mas ? 2 : 0); c.trompo = c.pegado = c.mojado = c.cangrejo = c.vuela = c.patina = 0; c.derrape = c.nivel = c.carga = 0; }
	} else if (que === 'trompo') { c.vuela = c.jala = 0; c.trompo = DURA.trompo * k; c.vel *= 0.45; c.derrape = c.nivel = c.carga = c.empuje = 0; c.quemando = false; c.calma = DURA.trompo + DURA.calma; c.tregua = 7; }
	else if (que === 'pegado') { c.pegado = DURA.pegado * k; c.vel *= 0.6; c.derrape = c.nivel = c.carga = c.empuje = 0; c.calma = DURA.pegado + DURA.calma; c.tregua = 7; }
	else if (que === 'mojado') { c.mojado = (DURA.mojado + n) * k; }
	else if (que === 'cangrejo') { c.cangrejo = DURA.cangrejo * k; c.derrape = c.nivel = c.carga = 0; }
	else if (que === 'vuela') { c.vuela = DURA.vuela + n; c.derrape = c.nivel = c.carga = 0; c.pegado = c.mojado = c.cangrejo = c.patina = 0; }
	else if (que === 'jala') { c.jala = DURA.jala + n; c.vel = Math.max(c.vel, 24); c.pegado = c.mojado = c.patina = 0; }
	else if (que === 'chorro') { c.lado = n * 8; c.vel *= 0.8; c.derrape = c.nivel = c.carga = 0; c.calma = 1; }
	else if (que === 'jalado') { c.vel *= 0.68; c.empuje = c.jala = 0; c.quemando = false; c.derrape = c.nivel = c.carga = 0; }
	else if (que === 'patina') { c.patina = DURA.patina * k; c.vel *= 0.82; c.derrape = c.nivel = c.carga = 0; c.quemando = false; c.calma = DURA.patina + 1; }
	else if (que === 'tapa') { c.sombrero = Math.max(0, c.sombrero - 1); c.calma = Math.max(c.calma, 1); }
	else if (que === 'robado') { if (n !== O.propio) quita(n); }
	else if (que === 'marea') { c.luna = 0; if (c.quien !== 'red') c.empuje = Math.max(c.empuje, n ? 0.8 : 1.8); }
}
/** El tiempo de los efectos corre igual para todos. */
export function pasarEfectos(c: Carro, dt: number) {
	for (const k of ['trompo', 'pegado', 'mojado', 'bus', 'cangrejo', 'vuela', 'patina', 'jala', 'calma', 'sombra', 'tregua', 'rueda'] as const) if (c[k] > 0) c[k] = Math.max(0, c[k] - dt);
	if (!c.sombra) c.sombrero = 0;
}

export class Objetos {
	cosas: Cosa[] = [];
	/** Lo que hay que contarle a los demás en línea. Lo vacía la sala. */
	cuentos: [number, Suceso, number][] = [];
	anota = false;
	private n = 0; private z: Azar; private bus = -99; private agua = -99;
	constructor(semilla: number) { this.z = new Azar(semilla ^ 0x5bd1e995); }
	pasa(c: Carro, que: Suceso, n = 0) { aplicar(c, que, n); c.sucesos.push({ que, n }); if (this.anota) this.cuentos.push([c.id, que, n]); }

	/** Cuántos metros le faltan para el primero. */
	private brecha(w: Donde, c: Carro) { return Math.max(0, w.carros[w.orden[0]].prog - c.prog); }
	sacar(w: Donde, c: Carro): number {
		const g = this.brecha(w, c), a = g < ATRAS[1] ? 0 : 1, k = topar((g - ATRAS[a]) / (ATRAS[a + 1] - ATRAS[a]), 0, 1);
		const p = PESOS.map((q, i) => {
			if (i === O.diablo && w.t - this.bus < 14 || i === O.aguacero && (w.t - this.agua < 11 || w.orden[0] === c.id) || (i === O.talingo || i === O.propio) && w.orden[0] === c.id) return 0;
			return mezclar(q[a], q[a + 1], k) * (c.bolsa.includes(i) ? 0.25 : 1);
		});
		let r = this.z.n() * p.reduce((x, y) => x + y, 0);
		for (let i = 0; i < p.length; i++) if ((r -= p[i]) <= 0 && p[i] > 0) { if (i === O.diablo) this.bus = w.t; return i; }
		return O.raspadura;
	}
	/** `true` si el golpe entró. Quien acaba de sufrir uno, o ya llegó, tiene un rato de calma. */
	golpear(c: Carro, que: 'trompo' | 'pegado' | 'mojado' | 'cangrejo' | 'patina' | 'jalado' | 'chorro', n = 0, de?: Carro): boolean {
		if (c.llego || c.bus > 0 || (que === 'mojado' ? c.vuela > 0 : c.calma > 0)) return false;
		if (c.sombrero > 0) { this.pasa(c, 'tapa'); return false; }
		this.pasa(c, que, n); if (de && de !== c) this.pasa(de, 'diste', c.id);
		if (que !== 'mojado' && que !== 'cangrejo' && que !== 'patina' && que !== 'jalado' && que !== 'chorro' && c.frutas) this.pasa(c, 'fruta', c.frutas - 3 < 0 ? 0 : c.frutas - 3);
		return true;
	}
	private pon(w: Donde, c: Carro, que: Tipo, o: Partial<Cosa>) {
		const e: Cosa = { id: (this.n = (this.n % 250) + 1), que, de: c.id, x: c.x, y: c.y + 1, z: c.z, ax: c.x, ay: c.y + 1, az: c.z, ruta: c.ruta, s: c.s, d: c.d, vs: 0, vd: 0, t: 0, dura: 5, blanco: -1, lleva: -1, vuelve: false, ...o };
		if (que !== 'talingo') { this.ubicar(w.pista, e); e.ax = e.x; e.ay = e.y; e.az = e.z; }
		this.cosas.push(e);
		const mias = this.cosas.filter((q) => q.que === 'concolon' || q.que === 'granos'); if (mias.length > 24) this.cosas.splice(this.cosas.indexOf(mias[0]), 1);
	}
	private ubicar(p: Pista, e: Cosa) {
		if (!e.ruta) e.s = ((e.s % p.largo) + p.largo) % p.largo;
		else if (e.s > p.atajo.largo - 0.5) { e.s = p.vuelve + 0.5; e.ruta = 0; } else if (e.s < 0.5) { e.s = p.sale; e.ruta = 0; }
		const m = p.rutaDe(e.ruta).en(e.s, M), b = m.w + 1.6;
		if (Math.abs(e.d) > b) { e.d = Math.sign(e.d) * b; e.vd = -e.vd; }
		e.x = m.x - m.tz * e.d; e.z = m.z + m.tx * e.d; e.y = p.alto(e.ruta, e.s, e.d) + (e.que === 'bola' ? 0.55 : 0.08);
	}
	/** Usa lo primero de la bolsa. `atras` lo manda para el otro lado. */
	usar(w: Donde, c: Carro, atras: boolean) {
		if (!c.bolsa.length || c.trompo > 0 || c.llego || w.t < 0 || c.bus > 0) return;
		const o = c.bolsa[0], mas = c.frutas >= LLENO, m = w.pista.rutaDe(c.ruta).en(c.s, M);
		this.pasa(c, 'usa', o | (mas ? CARGADO : 0));
		if (o === O.bola) {
			// Sale hacia donde apunta la trompa, medido contra la pista: así también sirve en las curvas.
			const lado = topar(Math.cos(c.rumbo) * m.tx - Math.sin(c.rumbo) * m.tz, -0.35, 0.35);
			for (const q of mas ? [-1, 0, 1] : [0]) { const v = atras ? -20 : 27 + Math.max(12, c.vel * 0.55); this.pon(w, c, 'bola', { s: c.s + (atras ? -2.6 : 2.6), d: c.d + q * 0.9, vs: v, vd: (atras ? 0 : lado * v) + q * 5, dura: 3.4 }); }
		} else if (o === O.concolon) for (const q of mas ? [-3.4, 0, 3.4] : [0]) this.pon(w, c, 'concolon', { s: c.s + (atras ? 22 : -3.2), d: mas ? q : c.d, dura: 45 });
		else if (o === O.talingo) { const i = w.orden.indexOf(c.id), l = w.orden.slice(0, i).reverse().map((k) => w.carros[k]).filter((k) => !k.llego), con = [...l.filter((k) => k.bolsa.length), ...l.filter((k) => !k.bolsa.length)]; for (const k of con.slice(0, mas ? 2 : 1)) this.pon(w, c, 'talingo', { y: c.y + 2.4, blanco: k.id, dura: 9 }); }
		else if (o === O.propio) this.propio(w, c, mas);
		else if (o === O.aguacero) { this.agua = w.t; for (const k of w.carros) if (k !== c && k.prog > c.prog) this.golpear(k, 'mojado', mas ? 2 : 0); }
	}
	/** El objeto de la pista. */
	private propio(w: Donde, c: Carro, mas: boolean) {
		if (w.pista.datos.propio.id === 'paraguas') { this.pasa(c, 'vuela', mas ? 2 : 0); return; }
		// El saco se abre por detrás y deja un reguero. Los granos se quedan ahí: patina todo el que pase.
		if (w.pista.datos.propio.id === 'cafe') { for (let i = 0; i < (mas ? 6 : 3); i++) this.pon(w, c, 'granos', { s: c.s - 3.4 - (mas ? Math.floor(i / 3) * 7 : i * 4), d: mas ? (i % 3 - 1) * 3.6 : c.d + [0, 1.5, -1.5][i], dura: 16 }); return; }
		const l = w.orden.slice(0, w.orden.indexOf(c.id)).reverse().map((k) => w.carros[k]).filter((k) => !k.llego);
		if (w.pista.datos.propio.id === 'culeco') {
			this.pasa(c, 'culeco', mas ? 1 : 0); for (const k of w.carros) { if (k === c || k.llego) continue; const x = k.x - c.x, z = k.z - c.z, r = Math.hypot(x, z); if (r > (mas ? 26 : 15) || Math.abs(k.y - c.y) > 5) continue; if (this.golpear(k, 'mojado', 0, c)) this.golpear(k, 'chorro', x * -Math.cos(k.rumbo) + z * Math.sin(k.rumbo) > 0 ? 1 : -1); }
			return;
		}
		if (w.pista.datos.propio.id === 'remolcador') { this.pasa(c, 'jala', mas ? 1.4 : 0); if (l[0]) this.golpear(l[0], 'jalado', 0, c); }
		else if (w.pista.datos.propio.id === 'cangrejo') for (const k of l.slice(0, mas ? 2 : 1)) this.golpear(k, 'cangrejo', 0, c);
		else {
			// Las hormigas vuelven con lo que encuentren; siempre traen algo.
			let trae = mas ? 4 : 2;
			for (const k of l) { const q = Math.min(k.frutas, mas ? 4 : 2); if (!q) continue; if (k.sombrero > 0) { this.pasa(k, 'tapa'); continue; } this.pasa(k, 'fruta', k.frutas - q); this.pasa(k, 'robado', O.propio); trae += q; }
			this.pasa(c, 'fruta', Math.min(LLENO, c.frutas + trae));
		}
	}
	/** Rompe la piñata que toque. Lo hace cada pantalla, para que se vea al instante. */
	romper(w: Donde, c: Carro, dt: number): boolean {
		const p = w.pista, L = p.largo; let si = false;
		if (!c.ruta && !c.llego) p.pinatas.forEach((q, i) => {
			if (c.pinatas[i] > 0) { c.pinatas[i] -= dt; return; }
			const a = Math.abs(c.s - q.s);
			if (Math.min(a, L - a) > 1.7 || Math.abs(c.d - q.d) > 1.45 || c.y > p.alto(0, c.s, c.d) + 1.8) return;
			c.pinatas[i] = 5; c.sucesos.push({ que: 'rompe', n: i }); si = true;
		});
		return si;
	}
	/** Con la bolsa llena, la piñata da dos mangos. */
	recoger(w: Donde, c: Carro, dt: number) {
		if (this.romper(w, c, dt)) { if (c.bolsa.length < BOLSA && c.rueda <= 0 && c.bus <= 0) this.pasa(c, 'pinata'); else if (c.frutas < LLENO) this.pasa(c, 'fruta', c.frutas + 2); }
		else if (c.rueda > 0 && c.rueda <= dt * 1.5) this.pasa(c, 'objeto', this.sacar(w, c));
	}
	/** Mueve lo que anda suelto y reparte los golpes. */
	avanzar(w: Donde, dt: number) {
		const p = w.pista;
		for (const e of this.cosas) {
			e.t += dt; e.ax = e.x; e.ay = e.y; e.az = e.z;
			if (e.que === 'talingo') { this.volar(w, e, dt); continue; }
			if (e.vs) { e.s += e.vs * dt; e.d += e.vd * dt; this.ubicar(p, e); }
			const r = e.que === 'bola' ? 1.55 : 1.5;
			for (const c of w.carros) {
				if (c.id === e.de && e.t < (e.que === 'bola' ? 0.6 : 1.2)) continue;
				const R = c.bus > 0 ? 2.2 : r;
				if (Math.hypot(c.x - e.x, c.z - e.z) > R || c.y - e.y > 1.1 || e.y - c.y > 1.9 || c.llego) continue;
				this.golpear(c, e.que === 'bola' ? 'trompo' : e.que === 'granos' ? 'patina' : 'pegado', 0, w.carros[e.de]);
				if (e.que === 'granos') continue;
				e.dura = 0; break;
			}
			// Una bola se lleva el concolón que encuentre.
			if (e.que === 'bola' && e.dura) for (const q of this.cosas) if ((q.que === 'concolon' || q.que === 'granos') && q.dura && Math.hypot(q.x - e.x, q.z - e.z) < 1.4) q.dura = e.dura = 0;
		}
		this.cosas = this.cosas.filter((e) => e.t < e.dura);
		// El bus no pide permiso.
		for (const c of w.carros) if (c.bus > 0) for (const k of w.carros) if (k !== c && !(k.bus > 0) && Math.hypot(k.x - c.x, k.z - c.z) < 3 && Math.abs(k.y - c.y) < 2) this.golpear(k, 'trompo', 0, c);
	}
	private volar(w: Donde, e: Cosa, dt: number) {
		const a = w.carros[e.vuelve ? e.de : e.blanco], dx = a.x - e.x, dz = a.z - e.z, l = Math.hypot(dx, dz) || 1, v = Math.min(l, 56 * dt);
		e.x += (dx / l) * v; e.z += (dz / l) * v; e.y = hacia(e.y, a.y + 1.6 + Math.min(9, l * 0.2), 9, dt);
		if (l > 2.2) return;
		if (e.vuelve) { e.dura = 0; if (e.lleva >= 0 && a.bolsa.length < BOLSA) this.pasa(a, 'objeto', e.lleva); else this.pasa(a, 'fruta', a.frutas + 4); return; }
		if (a.llego || a.bus > 0) { e.dura = 0; return; }
		if (a.sombrero > 0) { this.pasa(a, 'tapa'); e.dura = 0; return; }
		if (a.bolsa.length && a.bolsa[0] !== O.propio) { e.lleva = a.bolsa[0]; this.pasa(a, 'robado', e.lleva); } else if (a.frutas) { this.pasa(a, 'robado', 7); this.pasa(a, 'fruta', a.frutas - 4); } else { e.dura = 0; return; }
		this.pasa(w.carros[e.de], 'robo', a.id);
		e.vuelve = true; e.dura = e.t + 6;
	}
}
