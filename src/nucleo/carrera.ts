// Una carrera completa, sin saber de pantallas ni de red. La misma corre en el navegador, en las pruebas y en el servidor.
import { Azar, hacia, topar } from './azar';
import { Bot, type Nivel } from './bot';
import { carroNuevo, chocar, empujar, manejar, maneraDe, poner, QUIETO, type Carro, type Mando, type Suceso } from './carro';
import { carrozaEn, DESFILE, vaivenDe, type Muestra, type Pista } from './pista';
import { LLENO, Objetos, pasarEfectos } from './objetos';
import { PILOTOS } from './pilotos';

export const CUPO = 6;
export const VUELTAS = 3;
export const CUENTA = 3.6;
/** Lo que se espera a los demás cuando ya llegó la primera persona. */
export const ESPERA = 30;
/** Segundos que queda abierto el atajo cuando alguien baja la marea antes de tiempo. */
export const MAREADA = 13;
export interface Inscrito { nombre: string; piloto: number; modelo: number; pintura?: number; quien: Carro['quien'] }

export class Carrera {
	readonly carros: Carro[] = [];
	readonly bots = new Map<number, Bot>();
	/** Segundos desde el «ya». En la cuenta es negativo. */
	t = -CUENTA;
	fin = false;
	/** El atajo se abre un rato cuando alguien baja la marea, y se queda abierto desde que empieza la última vuelta. */
	abierto = false; ultima = false;
	/** Hasta cuándo dura abierto y quién lo abrió. */
	cerrara = -1; abrio = -1;
	/** De 0 a 1: cuánto ha cambiado ya la pista. */
	cambio = 0;
	/** Quién va primero, segundo... por número de carro. */
	orden: number[] = [];
	readonly objetos: Objetos;
	/** En línea decide la sala: aquí solo se pide usar, y lo que pasó llega en `llegaron`. */
	manda = true;
	pide: { atras: boolean } | null = null; pideMarea = false;
	llegaron: [number, Suceso, number][] = [];
	/** Cuándo sale el próximo, en eliminación. */
	corte = 0;
	private cierra = Infinity;
	private z: Azar;
	/** Qué tan rápido le toca ser a cada rival: cambia en cada carrera, para que no gane siempre el mismo. */
	private turnos: number[];
	/** Desde cuándo pide turbo cada quien en la salida, para el arranque perfecto. */
	private arranque = new Map<number, number>();
	constructor(readonly pista: Pista, gente: Inscrito[], readonly semilla: number, readonly dificultad: Nivel = 'normal', readonly vueltas = VUELTAS, private conObjetos = true, /** Cada cuántos segundos sale el último. Cero: no sale nadie. */ readonly elimina = 0) {
		this.corte = elimina;
		this.z = new Azar(semilla); this.turnos = new Azar(semilla ^ 0x5bd1e995).mezcla(gente.slice(0, CUPO).flatMap((g, i) => (g.quien === 'bot' ? [i] : []))); this.objetos = new Objetos(semilla);
		gente.slice(0, CUPO).forEach((g, i) => {
			const c: Carro = carroNuevo(i, g.nombre, g.piloto, g.modelo, g.quien, pista.mangos.length, pista.pinatas.length);
			poner(pista, c, -5 - i * 3.1, i % 2 ? 2.5 : -2.5);
			c.prog = -5 - i * 3.1;
			this.carros.push(c);
			if (g.quien === 'bot') this.hacerBot(c);
		});
		this.orden = this.carros.map((c) => c.id);
	}
	/** Un carro sin dueño lo toma un bot: rivales de relleno, quien se desconectó y quien ya llegó. */
	hacerBot(c: Carro) { this.bots.set(c.id, new Bot(this.semilla ^ (c.id * 7919 + 13), this.dificultad, c.quien === 'bot' ? this.turnos.indexOf(c.id) : 2, undefined, c.quien === 'bot' ? c.piloto : 0)); }
	vuelta(c: Carro) { return topar(Math.floor(c.prog / this.pista.largo) + 1, 1, this.vueltas); }
	lugar(id: number) { return this.orden.indexOf(id) + 1; }

	avanzar(dt: number, mandos: Map<number, Mando>) {
		const p = this.pista, antes = this.t, total = this.vueltas * p.largo;
		for (const c of this.carros) c.sucesos.length = 0;
		for (const [i, que, n] of this.llegaron) this.objetos.pasa(this.carros[i], que, n);
		this.llegaron = [];
		this.t += dt;
		if (this.t < 0) {
			for (const c of this.carros) { const m = mandos.get(c.id); if (m?.turbo) { if (!this.arranque.has(c.id)) this.arranque.set(c.id, this.t); } else this.arranque.delete(c.id); }
			this.ordenar();
			return;
		}
		if (antes < 0) for (const [id, t] of this.arranque) { const c = this.carros[id]; if (t > -0.75) { empujar(c, 1); c.sucesos.push({ que: 'empujon', n: 2 }); } else if (t < -1.6) { c.torpe = 0.9; c.sucesos.push({ que: 'vacio', n: 0 }); } }
		const guia = Math.max(...this.carros.filter((c) => c.quien !== 'bot').map((c) => c.prog), this.carros.some((c) => c.quien !== 'bot') ? -Infinity : this.carros[0].prog);
		for (const c of this.carros) {
			if (c.fuera) continue;
			pasarEfectos(c, dt);
			if (this.conObjetos) { if (this.manda) this.objetos.recoger(this, c, dt); else if (c.quien === 'tu') this.objetos.romper(this, c, dt); }
			if (c.quien === 'red' && !this.bots.has(c.id)) { if (this.manda) this.recoger(c, dt); this.revisar(c, total); continue; }
			const b = this.bots.get(c.id);
			let m = mandos.get(c.id) ?? QUIETO;
			if (b) { m = this.t < b.demora ? QUIETO : b.decidir(p, c, this.carros, c.quien === 'bot' && !c.llego ? c.prog - guia : 0, this.abierto, dt, this); if (c.llego) { m = { ...m, turbo: false, acelera: Math.min(m.acelera, 0.62) }; } }
			if (c.torpe > 0) m = { ...m, acelera: Math.min(m.acelera, 0.25) };
			if (m.usa && !c.usaba) { if (this.manda) this.objetos.usar(this, c, !!m.atras); else if (c.quien === 'tu') this.pide = { atras: !!m.atras }; }
			c.usaba = !!m.usa;
			this.rebufar(c, dt);
			const sc = c.s;
			manejar(p, c, m, dt, this.abierto);
			if (!c.ruta && (p.gruas.length || p.carrozas.length)) this.esquivar(c);
			// Con la luna llena, pasar por su arco cambia la pista.
			if (c.luna >= 1 && !c.ruta && !c.llego && sc < p.luna && c.s >= p.luna && c.s - sc < 20) { if (this.manda) this.bajar(c); else if (c.quien === 'tu') this.pideMarea = true; }
			this.recoger(c, dt);
			this.revisar(c, total);
			if (b?.perdido) { const pr = c.prog; poner(p, c, p.aVuelta(c.ruta, c.s), 0); c.prog = pr; b.listo(); }
		}
		for (let i = 0; i < this.carros.length; i++) for (let j = i + 1; j < this.carros.length; j++) {
			if (this.carros[i].fuera || this.carros[j].fuera) continue;
			const f = chocar(this.carros[i], this.carros[j]);
			if (f > 2) { this.carros[i].sucesos.push({ que: 'choque', n: f }); this.carros[j].sucesos.push({ que: 'choque', n: f }); }
		}
		if (this.manda) this.objetos.avanzar(this, dt);
		// No se cierra encima de quien va por dentro.
		this.abierto = this.ultima || this.t < this.cerrara || (this.abierto && this.carros.some((c) => c.ruta === 1));
		this.cambio = hacia(this.cambio, this.abierto ? 1 : 0, 0.55, dt);
		// Después del final los carros siguen rodando, pero la tabla ya no cambia.
		if (this.fin) return;
		this.ordenar();
		if (this.elimina) { if (this.t >= this.corte) this.sacar(); return; }
		// Termina cuando llegaron todas las personas, o un rato después de la primera.
		const gente = this.carros.filter((c) => c.quien !== 'bot');
		if (gente.length && gente.every((c) => c.llego)) this.cierra = Math.min(this.cierra, this.t + 0.5);
		if (this.t >= this.cierra || this.carros.every((c) => c.llego)) this.cerrar();
	}
	/** Baja la marea antes de tiempo. Si ya está abajo, la luna llena regala un empujón. */
	bajar(c: Carro) {
		if (!this.abierto) { this.cerrara = this.t + MAREADA; this.abierto = true; this.abrio = c.id; this.objetos.pasa(c, 'marea', 1); } else { this.objetos.pasa(c, 'marea', 0); }
	}
	/** El contenedor que cuelga de la grúa empuja a quien agarre. */
	private esquivar(c: Carro) {
		if (c.calma > 0 || c.bus > 0 || c.vuela > 0 || c.llego) return;
		for (const g of this.pista.gruas) {
			if (Math.abs(c.s - g.s) > 2.3) continue; const l = c.d - vaivenDe(g.fase, this.t); if (Math.abs(l) > 2.3) continue;
			const va = vaivenDe(g.fase, this.t + 0.1) > vaivenDe(g.fase, this.t) ? 1 : -1; c.vel *= 0.55; c.lado = va * 6; c.derrape = c.nivel = c.carga = c.empuje = c.jala = 0; c.quemando = false; c.calma = 1.6; c.sucesos.push({ que: 'cajon', n: 0 }); return;
		}
		const p = this.pista, L = p.largo; for (const q of p.carrozas) {
			const [s, d] = carrozaEn(q, L, p.ruta.en(c.s).w, this.t, this.cambio), l = ((c.s - s + L * 1.5) % L) - L / 2; if (Math.abs(l) > 4.2 || Math.abs(c.d - d) > 2.5) continue;
			// Por detrás frena; de lado, rebota.
			c.vel = Math.min(c.vel, Math.max(DESFILE + 2, c.vel * 0.5)); c.lado = (c.d > d ? 1 : -1) * 7; c.derrape = c.nivel = c.carga = c.empuje = c.jala = 0; c.quemando = false; c.calma = 1.2; c.sucesos.push({ que: 'cajon', n: 1 }); return;
		}
	}
	private rebufar(c: Carro, dt: number) {
		let hay = false;
		const fx = Math.sin(c.rumbo), fz = Math.cos(c.rumbo);
		for (const o of this.carros) if (o !== c && c.vel > 17) { const dx = o.x - c.x, dz = o.z - c.z, a = dx * fx + dz * fz; if (a > 2.5 && a < 13 && Math.abs(dx * fz - dz * fx) < 1.5) hay = true; }
		c.rebufo = topar(c.rebufo + (hay ? dt * 1.1 : -dt * 1.6), 0, 1);
	}
	private recoger(c: Carro, dt: number) {
		if (c.ruta) return;
		const p = this.pista, L = p.largo, cerca = (s: number, r: number) => { const a = Math.abs(c.s - s); return Math.min(a, L - a) < r; };
		p.mangos.forEach((q, i) => { if (c.mangos[i] > 0) c.mangos[i] -= dt; else if (cerca(q.s, 1.3) && Math.abs(c.d - q.d) < 1.7 && c.aire < 0.4) { c.mangos[i] = 7; c.tanque = Math.min(1, c.tanque + maneraDe(c.modelo).mango); c.sucesos.push({ que: 'mango', n: i }); if (this.manda && this.conObjetos && c.frutas < LLENO) this.objetos.pasa(c, 'fruta', c.frutas + 1); } });
		if (!c.aire && c.quien !== 'red') for (const q of p.aceleradores) if (cerca(q.s, 2.2) && Math.abs(c.d - q.d) < 2.1 && c.empuje < 0.75) { c.empuje = 0.95; c.vel = Math.max(c.vel, 24); c.sucesos.push({ que: 'acelerador', n: 0 }); }
	}
	/** Vueltas y llegada. */
	private revisar(c: Carro, total: number) {
		if (this.fin) return;
		const n = Math.floor(c.prog / this.pista.largo);
		if (c.llego || n <= c.vueltas) return;
		if (c.vueltas === 0 && n >= 1 || n > c.vueltas) {
			const tardo = this.t - c.desde;
			if (n >= 1) c.mejor = c.mejor ? Math.min(c.mejor, tardo) : tardo;
			c.desde = this.t; c.vueltas = n;
			if (c.prog >= total) { this.llegar(c, this.t); return; }
			c.sucesos.push({ que: 'vuelta', n: n + 1 });
			if (n + 1 >= this.vueltas) this.ultima = this.abierto = true;
		}
	}
	llegar(c: Carro, t: number) {
		c.llego = t; c.sucesos.push({ que: 'meta', n: 0 });
		if (c.quien !== 'bot') { this.cierra = Math.min(this.cierra, this.t + ESPERA); if (c.quien === 'tu') this.hacerBot(c); }
	}
	/** Sale el que va de último. Cuando quedan dos, la pista cambia; cuando queda uno, ganó. */
	private sacar() {
		this.corte += this.elimina; const vivos = this.orden.map((i) => this.carros[i]).filter((c) => !c.fuera), c = vivos[vivos.length - 1]; if (vivos.length < 2) return;
		c.fuera = vivos.length; c.llego = this.t; c.vel = 0; this.bots.delete(c.id); c.sucesos.push({ que: 'fuera', n: vivos.length });
		if (vivos.length === 3) this.ultima = this.abierto = true;
		if (vivos.length === 2) { vivos[0].llego = this.t; vivos[0].sucesos.push({ que: 'meta', n: 0 }); this.ordenar(); this.fin = true; return; }
		if (this.carros.some((k) => k.quien !== 'bot') && this.carros.every((k) => k.quien === 'bot' || k.fuera)) { this.ordenar(); this.fin = true; }
	}
	private ordenar() { this.orden = [...this.carros].sort((a, b) => this.elimina ? a.fuera - b.fuera || b.prog - a.prog : (a.llego || Infinity) - (b.llego || Infinity) || b.prog - a.prog || a.id - b.id).map((c) => c.id); }
	/** A quien todavía viene corriendo se le calcula cuándo habría llegado. */
	cerrar() {
		if (this.fin) return;
		const total = this.vueltas * this.pista.largo;
		for (const id of this.orden) { const c = this.carros[id]; if (!c.llego) c.llego = this.t + Math.max(0.05, (total - c.prog) / 24); }
		this.ordenar();
		this.fin = true;
	}
}
/** Rivales al azar para completar el cupo, sin repetir piloto ni carro mientras se pueda. */
export function completar(gente: Inscrito[], semilla: number, cupo = CUPO): Inscrito[] {
	const z = new Azar(semilla), libres = (de: 'piloto' | 'modelo') => z.mezcla([0, 1, 2, 3, 4, 5].filter((i) => !gente.some((g) => g[de] === i))), P = libres('piloto'), C = libres('modelo'), r = [...gente];
	while (r.length < cupo) { const piloto = P.pop() ?? z.entero(6); r.push({ nombre: PILOTOS[piloto].nombre, piloto, modelo: C.pop() ?? z.entero(6), quien: 'bot' }); }
	return r;
}
export type { Muestra };
