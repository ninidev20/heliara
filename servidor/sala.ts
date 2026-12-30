// Una sala: gente esperando, carrera y revancha. No sabe de sockets ni de reloj: recibe mensajes, avanza
// cuando le dicen y entrega lo que hay que mandar. Así se prueba entera sin red y corre igual en un Durable Object.
import { Azar } from '../src/nucleo/azar';
import { DT, MANEJO, ubicar, limites } from '../src/nucleo/carro';
import { Carrera, completar, CUPO, VUELTAS, type Inscrito } from '../src/nucleo/carrera';
import { MAPAS, pistaDe } from '../src/nucleo/mapas';
import { apodo, CALMA, ENVIOS, escribirFoto, GESTOS, GUARDA, LARGO_ESTADO, leer, sano, VERSION, type DelServidor, type Puesto } from '../src/red/cable';

export type Mandar = (d: string | ArrayBuffer) => void;
export interface Persona { id: number; nombre: string; piloto: number; modelo: number; pintura: number; mandar: Mandar; echar: () => void; /** Su puesto en la carrera de ahora, o -1. */ puesto: number; ultimo: number; trampas: number; callado: number; /** Cuándo bajó la marea por última vez. */ marea: number; voto: number; gesto: number; llave: string; /** Segundos desde que se le fue la señal, o -1. */ cayo: number; /** La conexión que vale ahora: quien vuelve trae otra. */ con: Persona; /** Si esta conexión es de alguien que ya estaba. */ es: Persona | null; /** El final que se perdió por estar sin señal. */ perdio: string; /** Si tiene el juego completo, según su cuenta. */ todo: boolean }
/** Lo que espera una sala abierta antes de arrancar: más si estás solo, para dar tiempo a que llegue alguien. */
export const ESPERA_SOLO = 20, ESPERA_JUNTOS = 10, REVANCHA = 15;
/** Sin saber nada de alguien: corriendo, su carro lo sigue un rival; esperando, se le guarda el puesto. */
const CALLADO = 6, CALLADO_SALA = 25;
const llaveNueva = () => crypto.randomUUID();

const TODAS: readonly string[] = MAPAS.map((m) => m.id);

export class Sala {
	readonly gente = new Map<number, Persona>();
	/** Si ya entró alguien alguna vez: una sala recién hecha todavía no está vacía. */
	usada = false;
	carrera: Carrera | null = null;
	/** Segundos para arrancar en una sala abierta. */
	en: number | null = null;
	/** Con amigos la escoge quien abre la sala; con desconocidos va rotando. */
	mapa: string;
	/** Pistas por las que se puede votar. Con desconocidos, tres; con amigos, todas. */
	opciones: string[] = [];
	private reloj = 0;
	private n = 0; private debe = 0; private reparte = 0; private avisado = -1; private puestos: Puesto[] = []; private z: Azar;
	/** Se llama cuando cambia si cabe más gente, para que el vestíbulo lo sepa. */
	cambia: () => void = () => {};
	constructor(readonly codigo: string, readonly privada: boolean, semilla: number, readonly vueltas = VUELTAS, /** Pistas que puede correr cualquiera. Las demás, solo si todos en la sala tienen el juego completo. */ private demo: readonly string[] = TODAS) { this.pistas = demo; this.z = new Azar(semilla); this.mapa = demo[0]; this.sortear(); }
	/** Las que se corren con la gente que hay ahora. */
	private pistas: readonly string[];
	private revisar() { const l = this.gente.size && [...this.gente.values()].every((p) => p.todo) ? TODAS : this.demo; if (l.length === this.pistas.length) return; this.pistas = l; if (!l.includes(this.mapa)) this.mapa = l[0]; if (!this.carrera) this.sortear(); }
	private sortear() { this.opciones = this.privada || this.pistas.length < 4 ? [...this.pistas] : this.z.mezcla(this.pistas.filter((m) => m !== this.mapa || !this.n)).slice(0, 3); for (const p of this.gente.values()) p.voto = -1; }
	/** La que lleva más votos. En un empate, al azar entre las empatadas; sin votos, la de quien abrió la sala o cualquiera de las tres. */
	private ganadora() { const v = this.opciones.map((_m, i) => [...this.gente.values()].filter((p) => p.voto === i && p.cayo < 0).length), m = Math.max(...v); if (!m) return this.privada ? this.mapa : this.opciones[this.z.entero(this.opciones.length)]; const l = this.opciones.filter((_q, i) => v[i] === m); return l[this.z.entero(l.length)]; }
	private get presentes() { return [...this.gente.values()].filter((p) => p.cayo < 0); }
	get cabe() { return !this.carrera && this.gente.size < CUPO; }
	get jefe() { return Math.min(...(this.presentes.length ? this.presentes : [...this.gente.values()]).map((p) => p.id), Infinity); }

	entrar(mandar: Mandar, echar: () => void, todo = this.demo.length === TODAS.length): Persona {
		const p = { id: ++this.n, nombre: '', piloto: 0, modelo: 0, pintura: 0, mandar, echar, puesto: -1, ultimo: 0, trampas: 0, callado: 0, marea: -99, voto: -1, gesto: -9, llave: llaveNueva(), cayo: -1, es: null, perdio: '', todo } as unknown as Persona;
		p.con = p; return p;
	}
	llega(c: Persona, d: string | ArrayBuffer) {
		const p = c.es ?? c; if (p.con !== c) return;
		p.callado = 0; if (p.cayo >= 0) this.volver(p);
		if (typeof d !== 'string') { this.mueve(p, d); return; }
		if (d.length > 400) return;
		let m: { que?: unknown; v?: unknown; nombre?: unknown; piloto?: unknown; modelo?: unknown; pintura?: unknown; mapa?: unknown; t?: unknown; atras?: unknown; n?: unknown; llave?: unknown };
		try { m = JSON.parse(d); } catch { return; }
		if (!m || typeof m !== 'object') return;
		if (m.que === 'hola' && !this.gente.has(p.id)) {
			if (m.v !== VERSION) { this.decir(p, { que: 'no', por: 'version' }); p.echar(); return; }
			const q = typeof m.llave === 'string' ? [...this.gente.values()].find((k) => k.llave === m.llave) : undefined;
			if (q) { const echar = q.echar; q.con = p; q.mandar = p.mandar; q.echar = p.echar; q.callado = 0; p.es = q; echar(); this.volver(q); return; }
			if (this.gente.size >= CUPO || (this.carrera && !this.privada)) { this.decir(p, { que: 'no', por: 'llena' }); p.echar(); return; }
			const n = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < 6 ? (v as number) : 0);
			let nombre = apodo(m.nombre) || `Piloto ${p.id}`; while ([...this.gente.values()].some((q) => q.nombre === nombre)) nombre = `${nombre.slice(0, 11)} ${p.id}`;
			Object.assign(p, { nombre, piloto: p.todo ? n(m.piloto) : 0, modelo: p.todo ? n(m.modelo) : 0, pintura: n(m.pintura) });
			this.gente.set(p.id, p); this.usada = true; this.revisar();
			if (this.privada && this.gente.size === 1 && this.pistas.includes(m.mapa as string)) this.mapa = m.mapa as string;
			if (!this.privada) this.en = this.gente.size === 1 ? ESPERA_SOLO : this.gente.size >= CUPO ? Math.min(this.en ?? 4, 4) : Math.min(this.en ?? ESPERA_JUNTOS, ESPERA_JUNTOS);
			this.contar(); this.cambia();
		} else if (m.que === 'empezar') { if (this.gente.has(p.id) && this.privada && !this.carrera && p.id === this.jefe) {
			// En una revancha no quitar el asiento de quien se está reconectando.
			if (this.puestos.length && (this.presentes.length < 2 || this.presentes.length !== this.gente.size)) return;
			this.largar();
		} }
		else if (m.que === 'chao') this.salir(c);
		else if (m.que === 'voto') { if (this.gente.has(p.id) && !this.carrera && Number.isInteger(m.n) && (m.n as number) >= 0 && (m.n as number) < this.opciones.length) { p.voto = p.voto === m.n ? -1 : (m.n as number); this.contar(); } }
		else if (m.que === 'gesto') { if (this.gente.has(p.id) && Number.isInteger(m.n) && (m.n as number) >= 0 && (m.n as number) < GESTOS.length && this.reloj - p.gesto >= CALMA) { p.gesto = this.reloj; for (const q of this.presentes) this.decir(q, { que: 'gesto', de: p.id, n: m.n as number }); } }
		else if (m.que === 'usa') { const r = this.carrera, c = p.puesto >= 0 ? r?.carros[p.puesto] : null; if (r && c && !r.fin && c.quien === 'red') r.objetos.usar(r, c, m.atras === true); }
		// La luna la lleva cada navegador; la sala revisa que esté junto al arco y que no abuse.
		else if (m.que === 'marea') { const r = this.carrera, c = p.puesto >= 0 ? r?.carros[p.puesto] : null; if (r && c && !r.fin && c.quien === 'red' && Math.abs(c.s - r.pista.luna) < 45 && r.t - p.marea > 18) { p.marea = r.t; r.bajar(c); } }
		else if (m.que === 'eco' && typeof m.t === 'number') this.decir(p, { que: 'eco', t: m.t });
	}
	/** Se cayó la conexión: su carro lo sigue un rival y se le guarda el puesto un rato. */
	cortar(c: Persona) {
		const p = c.es ?? c; if (p.con !== c || !this.gente.has(p.id) || p.cayo >= 0) return;
		p.cayo = 0; this.soltar(p); this.contar();
	}
	private soltar(p: Persona) { const r = this.carrera, c = p.puesto >= 0 ? r?.carros[p.puesto] : null; if (r && c && !c.llego) { c.quien = 'bot'; r.hacerBot(c); } }
	/** Volvió la señal: recupera su carro donde vaya, o el final que se perdió. */
	private volver(p: Persona) {
		p.cayo = -1; const r = this.carrera, c = p.puesto >= 0 ? r?.carros[p.puesto] : null; if (r && c && !c.llego) { c.quien = 'red'; r.bots.delete(c.id); p.trampas = 0; }
		this.contar(); if (p.perdio) { p.mandar(p.perdio); p.perdio = ''; }
	}
	/** Quien se va deja su carro a un bot, para no dañarle la carrera a los demás. */
	salir(q: Persona) {
		const p = q.es ?? q; if (p.con !== q && q.es) return;
		if (!this.gente.delete(p.id)) return;
		this.soltar(p); if (this.carrera && p.puesto >= 0) this.puestos[p.puesto].de = -1;
		if (!this.gente.size) { this.carrera = null; this.en = null; }
		this.revisar();
		this.contar(); this.cambia();
	}
	private decir(p: Persona, m: DelServidor) { p.mandar(JSON.stringify(m)); }
	private contar() { const g = [...this.gente.values()].map(({ id, nombre, piloto, modelo, pintura, voto, cayo }) => ({ id, nombre, piloto, modelo, pintura, voto, cayo: cayo >= 0 })); for (const p of this.presentes) this.decir(p, { que: 'sala', codigo: this.codigo, privada: this.privada, mapa: this.mapa, tu: p.id, jefe: this.jefe, gente: g, en: this.en === null ? null : Math.ceil(this.en), corriendo: !!this.carrera, opciones: this.opciones, llave: p.llave }); }
	private largar() {
		this.mapa = this.ganadora(); const semilla = this.z.entero(2 ** 31), l = this.presentes, en: Inscrito[] = l.map((p) => ({ nombre: p.nombre, piloto: p.piloto, modelo: p.modelo, pintura: p.pintura, quien: 'red' }));
		const todos = completar(en, semilla), orden = this.z.mezcla(todos.map((_q, i) => i));
		this.carrera = new Carrera(pistaDe(this.mapa), orden.map((i) => todos[i]), semilla, 'normal', this.vueltas); this.carrera.objetos.anota = true;
		this.puestos = orden.map((i) => ({ nombre: todos[i].nombre, piloto: todos[i].piloto, modelo: todos[i].modelo, pintura: todos[i].pintura ?? 0, de: l[i]?.id ?? -1 }));
		for (const p of this.gente.values()) { p.puesto = -1; p.perdio = ''; } for (const p of l) { p.puesto = this.puestos.findIndex((q) => q.de === p.id); p.ultimo = -99; p.trampas = 0; p.marea = -99; }
		this.en = null; this.debe = 0; this.avisado = -1;
		for (const p of l) this.decir(p, { que: 'larga', mapa: this.mapa, semilla, parrilla: this.puestos, vueltas: this.vueltas, t: this.carrera.t });
		this.cambia();
	}
	/** El navegador dice dónde va su carro; la sala solo le cree si pudo haber llegado ahí. */
	private mueve(p: Persona, d: ArrayBuffer) {
		const r = this.carrera; if (!r || p.puesto < 0 || d.byteLength !== LARGO_ESTADO || r.fin) return;
		const e = leer(new DataView(d), 0), c = r.carros[p.puesto];
		if (!sano(e) || r.t < 0 || c.quien !== 'red') return;
		const t = Math.min(r.t, Math.max(r.t - 0.5, e.t)), paso = p.ultimo < 0 ? t + 0.3 : t - p.ultimo; if (paso <= 0) return;
		const lejos = Math.hypot(e.x - c.x, e.z - c.z), puede = MANEJO.maxima * MANEJO.turbo * 1.2 * paso + 2.5;
		const antes = { x: c.x, z: c.z, s: c.s, d: c.d, ruta: c.ruta, prog: c.prog };
		if (lejos > puede) { if (++p.trampas > 40) { this.decir(p, { que: 'no', por: 'quieto' }); p.echar(); } return; }
		Object.assign(c, { x: e.x, y: e.y, z: e.z, rumbo: e.rumbo, vel: Math.max(-MANEJO.reversa, Math.min(MANEJO.maxima * 1.45, e.vel)), cruce: e.cruce, timon: e.timon, derrape: e.derrape, nivel: e.nivel, quemando: e.fuego, aire: e.aire ? 0.2 : 0 });
		ubicar(r.pista, c, r.abierto);
		const [a, b] = limites(r.pista, c, r.abierto);
		// Fuera de los bordes no se avanza: por ahí no hay pista.
		if (c.d < a - 1.5 || c.d > b + 1.5) { Object.assign(c, antes); p.trampas++; return; }
		p.ultimo = t; if (p.trampas > 0) p.trampas -= 0.25;
	}
	/** Pasa el tiempo. Se llama unas treinta veces por segundo mientras haya gente. */
	pasar(dt: number) {
		this.reloj += dt;
		for (const p of [...this.gente.values()]) {
			p.callado += dt;
			if (p.cayo < 0) { if (p.callado > (this.carrera && p.puesto >= 0 ? CALLADO : CALLADO_SALA)) this.cortar(p.con); }
			else if ((p.cayo += dt) > GUARDA) { this.decir(p, { que: 'no', por: 'quieto' }); p.echar(); this.salir(p.con); }
		}
		const r = this.carrera;
		if (!r) { if (this.en !== null && this.gente.size) { this.en -= dt; if (this.en <= 0) this.largar(); else if (Math.ceil(this.en) !== this.avisado) { this.avisado = Math.ceil(this.en); this.contar(); } } return; }
		this.debe = Math.min(this.debe + dt, 0.5);
		while (this.debe >= DT && !r.fin) { this.debe -= DT; r.avanzar(DT, new Map()); }
		// Lo que pasó con los objetos se cuenta de una vez; dónde andan va en cada foto.
		if (r.objetos.cuentos.length) { const l = r.objetos.cuentos; r.objetos.cuentos = []; for (const p of this.presentes) this.decir(p, { que: 'pasa', l }); }
		if ((this.reparte += dt) >= 1 / ENVIOS || r.fin) { this.reparte = 0; const f = escribirFoto(r.t, r.abierto, r.carros, r.objetos.cosas); for (const p of this.presentes) p.mandar(f); }
		if (r.fin) {
			const fin = JSON.stringify({ que: 'fin', tabla: r.orden.map((i) => ({ i, t: r.carros[i].llego })), otra: REVANCHA } satisfies DelServidor);
			for (const p of this.gente.values()) { if (p.cayo < 0) p.mandar(fin); else if (p.puesto >= 0) p.perdio = fin; p.puesto = -1; }
			this.carrera = null; this.sortear(); this.en = this.privada ? null : REVANCHA; this.avisado = -1; this.contar(); this.cambia();
		}
	}
}
