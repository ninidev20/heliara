// Tu lado de una carrera en línea. Tu carro lo manejas tú y se mueve al instante; a los demás se les ve
// un pelo atrás, siempre entre dos fotos de la sala, para que anden parejo.
import { corto, mezclar, topar } from '../nucleo/azar';
import { ubicar, type Carro } from '../nucleo/carro';
import type { Carrera, Inscrito } from '../nucleo/carrera';
import { ENVIOS, escribir, estadoDe, LARGO_ESTADO, leerFoto, VERSION, type DelServidor, type Estado, type Gente, type Puesto, type Suelta } from './cable';
import type { Cosa } from '../nucleo/objetos';

export interface Enchufe { enviar(d: string | ArrayBuffer): void; cerrar(): void }
export interface Oidos { abre(): void; llega(d: string | ArrayBuffer): void; cierra(): void }
export type Conectar = (o: Oidos) => Enchufe;
export interface Avisos {
	sala(): void;
	larga(parrilla: Inscrito[], semilla: number, tu: number, t: number, vueltas: number, mapa: string): void;
	fin(): void;
	cierra(por: string): void;
	/** Se fue la señal en plena sala: se está tratando de volver. */
	corte?(): void;
	vuelve?(): void;
	gesto?(de: number, n: number): void;
}
/** Cada cuánto se intenta volver, en segundos. Entre todos caben en lo que la sala guarda el puesto. */
const INTENTOS = [0.4, 1.5, 3, 4, 5];
/** Cuánto atrás se ve a los demás, en segundos. */
const ATRAS = 0.13;

export class Linea {
	estado: 'conectando' | 'sala' | 'corriendo' | 'fin' | 'cerrada' = 'conectando';
	codigo = ''; mapa = ''; privada = false; tu = -1; jefe = -1; en: number | null = null; corriendo = false; gente: Gente[] = []; opciones: string[] = [];
	/** Sin señal, mientras se intenta volver. */
	cortada = false; private llave = ''; private intento = 0; private vez = 0; private late: ReturnType<typeof setInterval>;
	/** Ida y vuelta, en segundos. */
	ping = 0;
	private e: Enchufe; private puestos: Puesto[] = []; private fotos: { t: number; carros: Estado[]; abierto: boolean; cosas: Suelta[] }[] = []; private pasos: Carrera['llegaron'] = [];
	private falta = 0; private ecos = 0; private yo = -1; private salto = 0; private ahora: () => number;
	constructor(conectar: Conectar, private saludo: { nombre: string; piloto: number; modelo: number; pintura: number; mapa: string }, private avisos: Avisos, ahora: () => number = () => performance.now() / 1000, /** Cómo volver a la sala si se corta. */ private otra?: (codigo: string) => Conectar) {
		this.ahora = ahora; this.e = this.enchufar(conectar);
		this.late = setInterval(() => { if (this.estado !== 'cerrada' && this.estado !== 'conectando' && !this.cortada) this.decir({ que: 'eco', t: this.ahora() }); }, 5000);
	}
	private enchufar(c: Conectar) {
		const n = ++this.vez, mia = () => n === this.vez;
		return c({ abre: () => { if (mia()) this.decir({ que: 'hola', v: VERSION, ...this.saludo, ...(this.llave ? { llave: this.llave } : {}) }); }, llega: (d) => { if (mia()) { if (typeof d === 'string') this.oir(d); else this.foto(d); } }, cierra: () => { if (mia()) this.corte(); } });
	}
	private corte() {
		if (this.estado === 'cerrada') return;
		if (!this.otra || !this.llave || this.intento >= INTENTOS.length) { this.acabar('red'); return; }
		if (!this.cortada) { this.cortada = true; this.avisos.corte?.(); }
		setTimeout(() => { if (this.estado !== 'cerrada') this.e = this.enchufar(this.otra!(this.codigo)); }, INTENTOS[this.intento++] * 1000);
	}
	votar(n: number) { this.decir({ que: 'voto', n }); }
	gesto(n: number) { this.decir({ que: 'gesto', n }); }
	private decir(m: object) { this.e.enviar(JSON.stringify(m)); }
	empezar() { this.decir({ que: 'empezar' }); }
	cerrar() { if (this.estado === 'cerrada') return; this.decir({ que: 'chao' }); this.estado = 'cerrada'; clearInterval(this.late); this.e.cerrar(); }
	private acabar(por: string) { if (this.estado === 'cerrada') return; this.estado = 'cerrada'; clearInterval(this.late); this.e.cerrar(); this.avisos.cierra(por); }
	esBot(i: number) { return this.puestos[i]?.de === -1; }
	private oir(s: string) {
		let m: DelServidor; try { m = JSON.parse(s); } catch { return; }
		if (m.que === 'sala') { Object.assign(this, { codigo: m.codigo, mapa: m.mapa, privada: m.privada, tu: m.tu, jefe: m.jefe, gente: m.gente, en: m.en, corriendo: m.corriendo, opciones: m.opciones, llave: m.llave }); if (this.cortada) { this.cortada = false; this.intento = 0; this.fotos = []; this.avisos.vuelve?.(); } if (this.estado === 'conectando') this.estado = 'sala'; this.avisos.sala(); }
		else if (m.que === 'larga') {
			this.puestos = m.parrilla; this.fotos = []; this.pasos = []; this.estado = 'corriendo'; this.yo = m.parrilla.findIndex((p) => p.de === this.tu); this.salto = 0;
			this.avisos.larga(m.parrilla.map((p, i) => ({ nombre: p.nombre, piloto: p.piloto, modelo: p.modelo, pintura: p.pintura, quien: i === this.yo ? 'tu' : 'red' })), m.semilla, this.yo, m.t, m.vueltas, m.mapa);
		} else if (m.que === 'pasa') this.pasos.push(...m.l);
		else if (m.que === 'fin') { this.estado = 'fin'; this.tabla = m.tabla; this.avisos.fin(); }
		else if (m.que === 'eco') { const p = this.ahora() - m.t; this.ping = this.ping ? mezclar(this.ping, p, 0.2) : p; }
		else if (m.que === 'gesto') this.avisos.gesto?.(m.de, m.n);
		else if (m.que === 'no') this.acabar(this.cortada && m.por !== 'version' ? 'red' : m.por);
	}
	tabla: { i: number; t: number }[] = [];
	private foto(b: ArrayBuffer) { const f = leerFoto(b); if (!f) return; const u = this.fotos[this.fotos.length - 1]; if (u && f.t <= u.t) return; this.fotos.push(f); if (this.fotos.length > 12) this.fotos.shift(); }

	/** Antes de cada tic: pone a los demás donde van y ajusta el reloj con el de la sala. */
	antes(c: Carrera, dt: number) {
		c.manda = false; if (this.cortada) return; c.llegaron.push(...this.pasos.filter(([i]) => c.carros[i])); this.pasos = [];
		const u = this.fotos[this.fotos.length - 1]; if (!u) return;
		const debe = u.t + this.ping / 2 - c.t;
		if (Math.abs(debe) > 0.5) c.t += debe; else c.t += topar(debe, -0.002, 0.002);
		if (u.abierto && c.t > 0) { c.cerrara = Math.max(c.cerrara, c.t + 0.4); c.abierto = true; }
		const t = c.t - ATRAS;
		let a = u, b = u;
		for (let i = this.fotos.length - 1; i > 0; i--) if (this.fotos[i - 1].t <= t) { a = this.fotos[i - 1]; b = this.fotos[i]; break; }
		const k = b.t > a.t ? topar((t - a.t) / (b.t - a.t), 0, 1) : 1, sobra = topar(t - b.t, 0, 0.25);
		for (const q of c.carros) {
			if (q.id === this.yo) continue;
			const x = a.carros[q.id], y = b.carros[q.id]; if (!x || !y) continue;
			q.rumbo = x.rumbo + corto(y.rumbo - x.rumbo) * k; q.vel = mezclar(x.vel, y.vel, k);
			q.x = mezclar(x.x, y.x, k) + Math.sin(q.rumbo) * q.vel * sobra; q.z = mezclar(x.z, y.z, k) + Math.cos(q.rumbo) * q.vel * sobra; q.y = mezclar(x.y, y.y, k);
			q.cruce = mezclar(x.cruce, y.cruce, k); q.timon = y.timon; q.derrape = y.derrape; q.nivel = y.nivel; q.quemando = y.fuego; q.aire = y.aire ? 0.2 : 0;
			ubicar(c.pista, q, c.abierto);
			if (y.llego && !q.llego) q.llego = y.llego;
		}
		// Lo suelto se dibuja con el mismo retraso que los demás carros.
		c.objetos.cosas = b.cosas.map((y): Cosa => { const x = a.cosas.find((q) => q.id === y.id && q.que === y.que) ?? y, v = c.objetos.cosas.find((q) => q.id === y.id), px = mezclar(x.x, y.x, k), py = mezclar(x.y, y.y, k), pz = mezclar(x.z, y.z, k); return { ...y, x: px, y: py, z: pz, ax: v?.x ?? px, ay: v?.y ?? py, az: v?.z ?? pz, de: -1, ruta: 0, s: 0, d: 0, vs: 0, vd: 0, t: 0, dura: 1, blanco: -1, lleva: -1, vuelve: false }; });
		void dt;
	}
	/** Después de cada tic: manda tu carro. */
	despues(c: Carrera, yo: Carro) {
		if (this.estado !== 'corriendo' || this.cortada) { c.pide = null; c.pideMarea = false; return; }
		if (c.pide) { this.decir({ que: 'usa', ...c.pide }); c.pide = null; }
		if (c.pideMarea) { this.decir({ que: 'marea' }); c.pideMarea = false; }
		if (++this.salto % Math.round(60 / ENVIOS) === 0) { const b = new ArrayBuffer(LARGO_ESTADO); escribir(new DataView(b), 0, estadoDe(yo, c.t)); this.e.enviar(b); }
		if (this.salto % 90 === 1) this.decir({ que: 'eco', t: this.ahora() });
	}
}
/** Un WebSocket de verdad. */
export const porCable = (url: string): Conectar => (o) => {
	const w = new WebSocket(url); w.binaryType = 'arraybuffer'; let cola: (string | ArrayBuffer)[] = [];
	w.onopen = () => { o.abre(); cola.forEach((d) => w.send(d)); cola = []; }; w.onmessage = (e) => o.llega(e.data); w.onclose = () => o.cierra(); w.onerror = () => {};
	return { enviar: (d) => { if (w.readyState === 1) w.send(d); else if (w.readyState === 0) cola.push(d); }, cerrar: () => w.close() };
};
