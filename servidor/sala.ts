// Una sala: gente esperando, carrera y revancha. No sabe de sockets ni de reloj: recibe mensajes, avanza
// cuando le dicen y entrega lo que hay que mandar. Así se prueba entera sin red y corre igual en un Durable Object.
import { Azar } from '../src/nucleo/azar';
import { DT, MANEJO, ubicar, limites } from '../src/nucleo/carro';
import { Carrera, completar, CUPO, VUELTAS, type Inscrito } from '../src/nucleo/carrera';
import { MAPAS, pistaDe } from '../src/nucleo/mapas';
import { apodo, ENVIOS, escribirFoto, LARGO_ESTADO, leer, sano, VERSION, type DelServidor, type Puesto } from '../src/red/cable';

export type Mandar = (d: string | ArrayBuffer) => void;
export interface Persona { id: number; nombre: string; piloto: number; modelo: number; pintura: number; mandar: Mandar; echar: () => void; /** Su puesto en la carrera de ahora, o -1. */ puesto: number; ultimo: number; trampas: number; callado: number; /** Cuándo bajó la marea por última vez. */ marea: number }
/** Lo que espera una sala abierta antes de arrancar: más si estás solo, para dar tiempo a que llegue alguien. */
export const ESPERA_SOLO = 20, ESPERA_JUNTOS = 10, REVANCHA = 15;
const CALLADO = 25;

export class Sala {
	readonly gente = new Map<number, Persona>();
	carrera: Carrera | null = null;
	/** Segundos para arrancar en una sala abierta. */
	en: number | null = null;
	/** Con amigos la escoge quien abre la sala; con desconocidos va rotando. */
	mapa: string;
	private n = 0; private debe = 0; private reparte = 0; private avisado = -1; private puestos: Puesto[] = []; private z: Azar;
	/** Se llama cuando cambia si cabe más gente, para que el vestíbulo lo sepa. */
	cambia: () => void = () => {};
	constructor(readonly codigo: string, readonly privada: boolean, semilla: number, readonly vueltas = VUELTAS) { this.z = new Azar(semilla); this.mapa = MAPAS[privada ? 0 : this.z.entero(MAPAS.length)].id; }
	get cabe() { return !this.carrera && this.gente.size < CUPO; }
	get jefe() { return Math.min(...this.gente.keys(), Infinity); }

	entrar(mandar: Mandar, echar: () => void): Persona {
		const p: Persona = { id: ++this.n, nombre: '', piloto: 0, modelo: 0, pintura: 0, mandar, echar, puesto: -1, ultimo: 0, trampas: 0, callado: 0, marea: -99 };
		return p;
	}
	llega(p: Persona, d: string | ArrayBuffer) {
		p.callado = 0;
		if (typeof d !== 'string') { this.mueve(p, d); return; }
		if (d.length > 400) return;
		let m: { que?: unknown; v?: unknown; nombre?: unknown; piloto?: unknown; modelo?: unknown; pintura?: unknown; mapa?: unknown; t?: unknown; atras?: unknown };
		try { m = JSON.parse(d); } catch { return; }
		if (!m || typeof m !== 'object') return;
		if (m.que === 'hola' && !this.gente.has(p.id)) {
			if (m.v !== VERSION) { this.decir(p, { que: 'no', por: 'version' }); p.echar(); return; }
			if (this.gente.size >= CUPO || (this.carrera && !this.privada)) { this.decir(p, { que: 'no', por: 'llena' }); p.echar(); return; }
			const n = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < 6 ? (v as number) : 0);
			let nombre = apodo(m.nombre) || `Piloto ${p.id}`; while ([...this.gente.values()].some((q) => q.nombre === nombre)) nombre = `${nombre.slice(0, 11)} ${p.id}`;
			Object.assign(p, { nombre, piloto: n(m.piloto), modelo: n(m.modelo), pintura: n(m.pintura) });
			if (this.privada && !this.gente.size && MAPAS.some((q) => q.id === m.mapa)) this.mapa = m.mapa as string;
			this.gente.set(p.id, p);
			if (!this.privada) this.en = this.gente.size === 1 ? ESPERA_SOLO : this.gente.size >= CUPO ? Math.min(this.en ?? 4, 4) : Math.min(this.en ?? ESPERA_JUNTOS, ESPERA_JUNTOS);
			this.contar(); this.cambia();
		} else if (m.que === 'empezar') { if (this.gente.has(p.id) && this.privada && !this.carrera && p.id === this.jefe) this.largar(); }
		else if (m.que === 'usa') { const r = this.carrera, c = p.puesto >= 0 ? r?.carros[p.puesto] : null; if (r && c && !r.fin && c.quien === 'red') r.objetos.usar(r, c, m.atras === true); }
		// La luna la lleva cada navegador; la sala revisa que esté junto al arco y que no abuse.
		else if (m.que === 'marea') { const r = this.carrera, c = p.puesto >= 0 ? r?.carros[p.puesto] : null; if (r && c && !r.fin && c.quien === 'red' && Math.abs(c.s - r.pista.luna) < 45 && r.t - p.marea > 18) { p.marea = r.t; r.bajar(c); } }
		else if (m.que === 'eco' && typeof m.t === 'number') this.decir(p, { que: 'eco', t: m.t });
	}
	/** Quien se va deja su carro a un bot, para no dañarle la carrera a los demás. */
	salir(p: Persona) {
		if (!this.gente.delete(p.id)) return;
		if (this.carrera && p.puesto >= 0) { const c = this.carrera.carros[p.puesto]; if (!c.llego) { c.quien = 'bot'; this.carrera.hacerBot(c); this.puestos[p.puesto].de = -1; } }
		if (!this.gente.size) { this.carrera = null; this.en = null; }
		this.contar(); this.cambia();
	}
	private decir(p: Persona, m: DelServidor) { p.mandar(JSON.stringify(m)); }
	private contar() { const g = [...this.gente.values()].map(({ id, nombre, piloto, modelo, pintura }) => ({ id, nombre, piloto, modelo, pintura })); for (const p of this.gente.values()) this.decir(p, { que: 'sala', codigo: this.codigo, privada: this.privada, mapa: this.mapa, tu: p.id, jefe: this.jefe, gente: g, en: this.en === null ? null : Math.ceil(this.en), corriendo: !!this.carrera }); }
	private largar() {
		const semilla = this.z.entero(2 ** 31), l = [...this.gente.values()], en: Inscrito[] = l.map((p) => ({ nombre: p.nombre, piloto: p.piloto, modelo: p.modelo, pintura: p.pintura, quien: 'red' }));
		const todos = completar(en, semilla), orden = this.z.mezcla(todos.map((_q, i) => i));
		this.carrera = new Carrera(pistaDe(this.mapa), orden.map((i) => todos[i]), semilla, 'normal', this.vueltas); this.carrera.objetos.anota = true;
		this.puestos = orden.map((i) => ({ nombre: todos[i].nombre, piloto: todos[i].piloto, modelo: todos[i].modelo, pintura: todos[i].pintura ?? 0, de: l[i]?.id ?? -1 }));
		for (const p of l) { p.puesto = this.puestos.findIndex((q) => q.de === p.id); p.ultimo = -99; p.trampas = 0; p.marea = -99; }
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
		for (const p of [...this.gente.values()]) if ((p.callado += dt) > CALLADO && this.carrera) { this.decir(p, { que: 'no', por: 'quieto' }); p.echar(); this.salir(p); }
		const r = this.carrera;
		if (!r) { if (this.en !== null && this.gente.size) { this.en -= dt; if (this.en <= 0) this.largar(); else if (Math.ceil(this.en) !== this.avisado) { this.avisado = Math.ceil(this.en); this.contar(); } } return; }
		this.debe = Math.min(this.debe + dt, 0.5);
		while (this.debe >= DT && !r.fin) { this.debe -= DT; r.avanzar(DT, new Map()); }
		// Lo que pasó con los objetos se cuenta de una vez; dónde andan va en cada foto.
		if (r.objetos.cuentos.length) { const l = r.objetos.cuentos; r.objetos.cuentos = []; for (const p of this.gente.values()) this.decir(p, { que: 'pasa', l }); }
		if ((this.reparte += dt) >= 1 / ENVIOS || r.fin) { this.reparte = 0; const f = escribirFoto(r.t, r.abierto, r.carros, r.objetos.cosas); for (const p of this.gente.values()) p.mandar(f); }
		if (r.fin) {
			for (const p of this.gente.values()) { this.decir(p, { que: 'fin', tabla: r.orden.map((i) => ({ i, t: r.carros[i].llego })), otra: REVANCHA }); p.puesto = -1; }
			if (!this.privada) this.mapa = MAPAS[(MAPAS.findIndex((q) => q.id === this.mapa) + 1) % MAPAS.length].id;
			this.carrera = null; this.en = this.privada ? null : REVANCHA; this.avisado = -1; this.contar(); this.cambia();
		}
	}
}
