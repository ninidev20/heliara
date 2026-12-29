// Un rival mira un poco adelante en la trazada y pide lo mismo que pediría una persona.
import { Azar, corto, topar } from './azar';
import type { Carrera } from './carrera';
import { MANEJO, maneraDe, type Carro, type Mando } from './carro';
import { BOLSA, O } from './objetos';
import { carrozaEn, DESFILE, vaivenDe, type Muestra, type Pista } from './pista';

/** El genio de cada piloto, por su número: cuánto cambia su ritmo y qué tan pronto suelta sus objetos. */
const GENIO = [{ pega: 1 }, { pega: 0.45, ritmo: -0.004 }, { pega: 1, ritmo: 0.004, firme: true }, { pega: 1, duerme: true }, { pega: 1, atajo: true, nivel: 3 }, { pega: 1, confia: true }] as const satisfies readonly { pega: number; ritmo?: number; firme?: boolean; duerme?: boolean; atajo?: boolean; nivel?: number; confia?: boolean }[];

/** `ritmo`: a qué parte del tope corre el más rápido, y `riega`, lo que pierde cada uno de los que siguen: así siempre hay
 *  alguien de tu tamaño con quien pelear. Quien le saca ventaja a la persona afloja un `mide`avo por metro, hasta `afloja`;
 *  quien se le queda atrás aprieta igual, hasta `aprieta`. Los cuida `pruebas/justo.test.ts`. */
export const NIVELES = {
	tranquilo: { ritmo: 0.81, riega: 0.042, mide: 220, afloja: 0.26, aprieta: 0.02 },
	normal: { ritmo: 0.905, riega: 0.042, mide: 260, afloja: 0.24, aprieta: 0.02 },
	picante: { ritmo: 0.9915, riega: 0.0085, mide: 900, afloja: 0.055, aprieta: 0.06 }
} as const;
export type Nivel = keyof typeof NIVELES;
const M: Muestra = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 };

export class Bot {
	private z: Azar;
	/** Se corre un poco de la trazada, para que no vayan todos en fila. */
	private gusto: number; private meta = 0; private cambia = 0; private suelta = 0; private atorado = 0;
	private va = false; private nivel = 2;
	/** Segundos que piensa antes de usar lo que lleva. */
	private piensa = 1.5; private ve = new Map<number, boolean>();
	readonly ritmo: number; private banda: { mide: number; afloja: number; aprieta: number };
	readonly demora: number;
	private g: { pega: number; ritmo?: number; firme?: boolean; duerme?: boolean; atajo?: boolean; nivel?: number; confia?: boolean };
	/** `fijo`: a qué parte del tope corre, sin tomar en cuenta la dificultad. */
	/** `turno`: qué tan rápido le tocó ser en esta carrera; el cero es el más rápido. */
	constructor(semilla: number, dificultad: Nivel, turno: number, fijo?: number, piloto = 0) {
		this.z = new Azar(semilla); this.g = GENIO[piloto] ?? GENIO[0];
		this.gusto = this.z.entre(-1.6, 1.6); this.banda = NIVELES[dificultad];
		this.ritmo = NIVELES[dificultad].ritmo - turno * NIVELES[dificultad].riega + this.z.entre(-0.006, 0.006); if (fijo) this.ritmo = fijo;
		this.demora = this.z.entre(0.02, 0.4);
		this.va = this.z.n() < 0.6 || !!fijo || !!this.g.atajo; if (this.g.firme) this.demora = 0.04;
	}
	/** `brecha`: metros que le lleva a la persona (positivo si va adelante). */
	decidir(p: Pista, c: Carro, otros: Carro[], brecha: number, abierto: boolean, dt: number, w?: Carrera): Mando {
		// Ayuda mutua: quien se escapa afloja un poco y quien se queda aprieta.
		const G = this.g; let k0 = G.ritmo ?? 0; if (w && G.duerme) k0 += w.ultima ? 0.014 : c.prog < p.largo ? -0.02 : 0; if (w && G.confia) k0 += w.orden[0] === c.id ? -0.022 : 0.006;
		c.ritmo = (this.ritmo + k0) * (1 - topar(brecha / this.banda.mide, -this.banda.aprieta, this.banda.afloja));
		const L = p.largo, r = p.rutaDe(c.ruta), ve = Math.max(6, 4.5 + c.vel * 0.42);
		if ((this.cambia -= dt) < 0) { this.cambia = this.z.entre(1.2, 3); this.meta = this.z.entre(-1.5, 1.5) * (G.firme ? 0.3 : 1); }
		this.gusto += (this.meta - this.gusto) * dt * 0.8;
		let ruta = c.ruta, s = c.s + ve;
		if (abierto && (this.va || w?.abrio === c.id) && !c.ruta && s > p.sale - 2 && s < p.sale + 26) { ruta = 1; s = Math.max(4, s - p.sale + 2); }
		else if (c.ruta && s > p.atajo.largo - 3) { s = p.vuelve + (s - p.atajo.largo) + 5; ruta = 0; }
		const q = p.rutaDe(ruta), e = q.en(ruta ? s : s % L, M);
		let d = topar(q.linea(s) + this.gusto, -e.w + 1.5, e.w - 1.5);
		// No se le monta a quien tiene justo adelante.
		for (const o of otros) if (o !== c && o.ruta === c.ruta) { const l = o.prog - c.prog, h = o.d - c.d; if (l > 0.5 && l < 8 && Math.abs(h) < 2.1 && c.vel > o.vel - 1) d = topar(d + (h > 0 ? -2.4 : 2.4) * (1 - l / 9), -e.w + 1.3, e.w - 1.3); }
		if (w) d = topar(this.buscar(w, p, c, ruta, d), -e.w + 1.2, e.w - 1.2);
		const x = e.x - e.tz * d, z = e.z + e.tx * d, falta = -corto(Math.atan2(x - c.x, z - c.z) - c.rumbo);
		const quiere = falta * 3.1; // Radianes por segundo hacia la derecha.
		let k = 0, kl = 0;
		for (let i = 2; i <= 6; i++) k += r.en(c.s + i * 3.2, M).k / 5;
		for (let i = 0; i < 6; i++) kl = Math.max(kl, Math.abs(r.en(c.s + i * 6, M).k));
		const kg = maneraDe(c.modelo).gira, m: Mando = { acelera: 1, gira: 0, derrapa: false, turbo: false }, dobla = Math.abs(k) * c.vel;
		if (c.derrape) {
			const a = quiere * c.derrape;
			this.suelta = a < 0.28 || (c.nivel >= this.nivel && a < 0.8) ? this.suelta + dt : 0;
			m.derrapa = this.suelta < 0.07 && a > -0.2;
			m.gira = topar((quiere - c.derrape * MANEJO.derrapa) / (MANEJO.ajusta * kg), -1, 1);
			if (!m.derrapa) { this.nivel = G.nivel ?? 1 + this.z.entero(3); this.suelta = 0; }
		} else {
			m.gira = topar(quiere / (MANEJO.gira * kg * (1 - 0.3 * Math.min(1, c.vel / MANEJO.maxima))), -1, 1);
			if (dobla > 0.62 && Math.abs(quiere) > 0.55 && Math.sign(quiere) === Math.sign(k) && c.vel > 14 && !c.aire) { m.derrapa = true; m.gira = Math.sign(k); }
		}
		if (dobla > 1.75) m.acelera = 0.4;
		m.turbo = kl < 0.02 && (c.quemando || c.tanque > 0.45) && Math.abs(falta) < 0.25;
		if (w) this.objeto(w, c, m, kl, dt);
		// Si se quedó trabado, vuelve a la pista.
		this.atorado = c.vel < 3 ? this.atorado + dt : 0;
		return m;
	}
	/** Se arrima a la piñata que le quede mejor y le saca el cuerpo al concolón, si lo ve. */
	private buscar(w: Carrera, p: Pista, c: Carro, ruta: number, d: number) {
		const L = p.largo;
		if (!ruta && c.bolsa.length < BOLSA && c.rueda <= 0) { let m = 99; p.pinatas.forEach((q, i) => { const l = ((q.s - c.s) % L + L) % L; if (l < 34 && c.pinatas[i] <= 0 && Math.abs(q.d - c.d) < m) { m = Math.abs(q.d - c.d); d = q.d; } }); }
		if (!ruta) for (const g of p.gruas) { const l = g.s - c.s; if (l < 0 || l > 34) continue; const x = vaivenDe(g.fase, w.t + l / Math.max(9, c.vel)); if (Math.abs(x - d) < 3.4) d = x + (x > 0 ? -3.8 : 3.8); }
		if (!ruta) for (const g of p.carrozas) { const q0 = carrozaEn(g, L, 6.4, w.t, w.cambio), l = ((q0[0] - c.s) % L + L) % L; if (l > 60) continue; const tt = l / Math.max(6, c.vel - DESFILE), x = carrozaEn(g, L, 6.4, w.t + tt, w.cambio)[1]; if (Math.abs(x - d) < 4.2) d = x + (x > 0 ? -4.9 : 4.9); }
		for (const q of w.objetos.cosas) if ((q.que === 'concolon' || q.que === 'granos') && q.ruta === ruta) {
			const l = ((q.s - c.s) % L + L) % L; if (l > 24) continue;
			let ve = this.ve.get(q.id); if (ve === undefined) this.ve.set(q.id, (ve = this.z.n() < 0.35 + this.ritmo * 0.4)); if (this.ve.size > 60) this.ve.clear();
			if (ve && Math.abs(q.d - d) < 2) d = q.d + (d >= q.d ? 2.3 : -2.3);
		}
		return d;
	}
	/** Usa lo que lleva cuando sirve de algo, y no se ensaña: a quien golpearon hace poco lo deja respirar. */
	private objeto(w: Carrera, c: Carro, m: Mando, kl: number, dt: number) {
		if (!c.bolsa.length || c.bus > 0 || w.t < 6) { this.piensa = Math.max(this.piensa, 0.5); return; }
		if ((this.piensa -= dt) > 0) return;
		const o = c.bolsa[0], a = (min: number, max: number) => w.carros.find((k) => { const l = k.prog - c.prog; return k !== c && !k.llego && l > min && l < max && k.ruta === c.ruta && k.tregua <= 0; }), viejo = this.piensa < -7;
		let si = false, atras = false;
		if (o === O.raspadura) si = kl < 0.024;
		else if (o === O.bola) { const k = a(5, 34), q = a(-14, -3); if (k && Math.abs(k.d - c.d) < 2.6) si = true; else if (q && Math.abs(q.d - c.d) < 2) si = atras = true; }
		else if (o === O.concolon) si = !!a(-22, -3);
		else if (o === O.pintao) si = !c.sombrero;
		else if (o === O.propio) si = w.pista.datos.propio.id === 'culeco' ? !!a(-13, 13) : w.pista.datos.propio.id === 'cafe' ? !!a(-26, -3) : w.pista.datos.propio.id === 'paraguas' ? kl < 0.03 : w.orden[0] !== c.id;
		else si = true;
		if (si || viejo) { m.usa = true; m.atras = atras; this.piensa = this.z.entre(1.2, 4) * this.g.pega; }
	}
	get perdido() { return this.atorado > 2.2; }
	listo() { this.atorado = 0; }
}
