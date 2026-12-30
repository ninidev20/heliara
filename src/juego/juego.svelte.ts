// El director: une la carrera, el dibujo, los controles y el sonido. La interfaz solo lee `hud` y llama funciones.
import { empezoPartida } from './latido';
import { corto, hacia, mezclar, topar } from '../nucleo/azar';
import { carroNuevo, DT, MANEJO, poner, QUIETO, type Carro, type Mando } from '../nucleo/carro';
import { Carrera, completar, type Inscrito } from '../nucleo/carrera';
import { fantasmaDe, Grabadora, medallaDe, MEDALLAS, REGLAS, type Fantasma, type Punto } from '../nucleo/fantasma';
import { acabada, anotar, copaDe, empezarCopa, parrilla, posiciones, vaEn, type Corrida } from '../nucleo/copas';
import { medallaReto, RETOS, Vigia, type Reto } from '../nucleo/retos';
import { MAPAS, pistaDe } from '../nucleo/mapas';
import { PILOTOS, PINTURAS, type Cuenta } from '../nucleo/pilotos';
import type { Pista, Muestra } from '../nucleo/pista';
import { escala, giroXYZ, inversa, mirando, por, type M4 } from '../motor/mates';
import { bola, cajon, cangrejo, carroCompleto, concolon, diabloRojo, EJES, ESCAPES, granos, H, HUESOS, mango, nube, paraguas, pinata, remolcador, sombrero, talingo } from '../motor/modelos';
import { CARGADO, DURA, O, objetosDe } from '../nucleo/objetos';
import { paisajeDe } from '../motor/paisajes';
import { Pintor, Quads, type Camara, type Figura, type Malla } from '../motor/pintor';
import { GESTOS } from '../red/cable';
import { Linea, porCable } from '../red/linea';
import { claveMarca, cuanto, fantasmasDe, ganada, guardarAjustes, guardarFantasma, leerAjustes, leerFantasma, ponerFantasmas, respaldar, sinAvance, tiemposDe, type Ajustes } from './ajustes';
import { empacar, juntar } from './avance';
import { cuenta, mirar, sincronizar } from './cuenta.svelte';
import { Chispas, NIVEL, NIVEL_CLARO, TONOS } from './chispas';
import { Controles, type Aparato } from './controles';
import { Sonido } from './sonido';
import { enIngles, hablar, nombreTecla, T, terminacion } from './idioma.svelte';
import { acceso } from './acceso.svelte';
import { Escuela, PASOS } from '../nucleo/escuela';
import { Foco } from './foco';
import { teclaDe, type Accion } from './teclas';

export type Pantalla = 'menu' | 'sala' | 'carrera' | 'pausa' | 'fin' | 'podio' | 'espera';
/** Lo que se dibuja de un carro entre dos tics, y lo que solo es para verse. */
interface Visto { x: number; y: number; z: number; rumbo: number; cruce: number; rueda: number; cabeza: number; ladea: number; alza: number; sol: number; figura: Figura; malla: Malla; /** De 0 a 1 mientras es bus. */ bus: number }
const IDS = MAPAS.map((m) => m.id);
const m1: Muestra = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 }, A = new Float32Array(16), B = new Float32Array(16);

export class Juego {
	pantalla = $state<Pantalla>('menu');
	/** De 0 a 1 mientras se levanta la pista. El menú ya se puede tocar desde antes. */
	listo = $state(0);
	aparato = $state<Aparato>('teclado');
	ajustes = $state<Ajustes>(leerAjustes());
	hud = $state({ lugar: 1, total: 6, vuelta: 1, vueltas: 3, t: 0, tanque: 0, vel: 0, cuenta: 0, quemando: false, nivel: 0, sale: 0, hace: 0, paso: 0, bien: false, alReves: false, aviso: '', aviso2: '', avisoN: 0, abierto: false, atajo: false, marca: '', consejo: 0, bolsa: [] as number[], rueda: 0, frutas: 0, bus: 0, mojado: false, sombrero: 0, luna: 0, gano: '', dice: '', diceQue: '', diceN: 0 });
	puntos = $state.raw<{ x: number; z: number; c: string; yo: boolean }[]>([]);
	tabla = $state.raw<{ nombre: string; piloto: number; t: number; yo: boolean; bot: boolean }[]>([]);
	/** Contrarreloj: solo contra fantasmas. Copa: varias pistas seguidas. */
	modo = $state<'carrera' | 'reloj' | 'copa' | 'elimina' | 'reto' | 'escuela'>('carrera');
	/** La clase que se está dando, si está en la escuela. */
	clase = $state.raw<Escuela | null>(null);
	/** El reto que se está corriendo, quién lleva la cuenta y cómo salió. */
	prueba = $state.raw<Reto | null>(null); private vigia: Vigia | null = null; logro = $state.raw<{ bien: boolean; t: number; por: string; nueva: boolean } | null>(null);
	/** La copa que se está corriendo, y a quién le toca cada carro de la parrilla. */
	corrida = $state.raw<Corrida | null>(null); private filas: number[] = [];
	/** Contra qué corre en contrarreloj: la próxima medalla, si le falta alguna. */
	reto = $state.raw<{ n: number; nombre: string; t: number } | null>(null);
	/** Cómo salió la última contrarreloj. */
	hecho = $state.raw<{ t: number; medalla: number; nueva: boolean; dif: number | null; vueltas: number[]; mejor: number; nuevaVuelta: boolean } | null>(null);
	timon = $state.raw<{ x: number; y: number; dx: number } | null>(null);
	/** Para saber cuánto tarda en un aparato que no tenemos a mano. */
	medida = $state({ menu: 0, jugable: 0, cuadros: 0, calidad: '' });
	/** Partida en línea, si la hay. */
	linea = $state.raw<Linea | null>(null);
	/** La pista de ahora. Se cambia con `irA`. */
	pista = $state.raw<Pista>(pistaDe('costa'));
	private aire = paisajeDe('costa').aire;
	/** En un teléfono de pie, el panel del garaje tapa la mitad de abajo: el carro sube. */
	enGaraje = false;
	readonly controles: Controles;
	readonly sonido = new Sonido();
	carrera!: Carrera;
	yo!: Carro;
	private pintor!: Pintor; private modelos: Malla[] = []; private mango!: Malla; private piezas!: Record<'pinata' | 'bola' | 'concolon' | 'arriba' | 'abajo' | 'sombrero' | 'nube' | 'bus' | 'cangrejo' | 'paraguas' | 'granos' | 'remolcador', Malla> & { cajones: Malla[] };
	private vistos: Visto[] = [];
	private chispas = new Chispas();
	private cola = new Quads(1400); private suelo = new Quads(600);
	private cam = { x: 0, y: 20, z: 0, giro: 0, y0: 0, fov: 1, tiembla: 0, atras: 0 };
	private reloj = 0; private debe = 0; private antes = 0; private semilla = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
	private humos: readonly [number, number, number, number][] = [];
	private get tonos() { return this.ajustes.contraste ? NIVEL_CLARO : NIVEL; }
	private foco = new Foco(() => this.pantalla !== 'carrera', () => this.controles.usa('control'));
	private tarde = 0; private avisoHasta = 0; private escala = 1; private lentos = 0; private rapidos = 0; private pedido = false; private espera = 0;
	private k = 1; private diceHasta = 0; private explicados = new Set<number>(); private contados = 0; private desdeCuenta = 0;
	constructor(private lienzo: HTMLCanvasElement) {
		this.controles = new Controles({ pausa: () => this.pausar(), habla: (n) => { if (!this.linea) return; if (n < 0) this.hablando = !this.hablando; else this.linea.gesto(n); }, volver: () => this.volver(), aparato: (a) => (this.aparato = a), timon: (p) => (this.timon = p) });
		this.huella = this.seña(); this.aplicar(); this.aparato = this.controles.aparato; this.pista = pistaDe(this.ajustes.mapa);
		Object.assign(this.sonido.volumen, { musica: this.ajustes.musica, efectos: this.ajustes.efectos });
		document.addEventListener('visibilitychange', () => { this.sonido.callar(document.hidden); if (document.hidden && this.pantalla === 'carrera' && !this.linea) this.pausar(); if (document.hidden) { if (this.subida) void this.subir(); } else if (this.pantalla === 'menu') void this.verCuenta(); });
		this.nueva();
		void this.levantar();
	}
	/** Levanta la pista por partes, para que el menú responda mientras tanto. */
	private async levantar() {
		const t0 = performance.now(), aire = () => new Promise((r) => setTimeout(r, 0));
		this.medida.menu = Math.round(t0);
		await aire();
		const gl = this.lienzo.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }) as WebGLRenderingContext | null;
		if (!gl) { this.listo = -1; return; }
		this.lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.listo = -2; });
		this.pintor = new Pintor(gl); this.listo = 0.2; const info = gl.getExtension('WEBGL_debug_renderer_info'); this.sinTarjeta = /swiftshader|llvmpipe|software|basic render/i.test(String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))); await aire();
		this.mango = this.pintor.malla(mango()); const h = (f: Parameters<Pintor['malla']>[0]) => this.pintor.malla(f);
		this.piezas = { pinata: h(pinata()), bola: h(bola()), concolon: h(concolon()), arriba: h(talingo(true)), abajo: h(talingo(false)), sombrero: h(sombrero()), nube: h(nube()), bus: h(diabloRojo()), cangrejo: h(cangrejo()), paraguas: h(paraguas()), granos: h(granos()), remolcador: h(remolcador()), cajones: [0, 1, 2].map((n) => h(cajon(n, CAJON[n]))) };
		this.ponerCalidad(); await this.poner(); this.medida.jugable = Math.round(performance.now());
		if (this.pedido) this.jugar();
		requestAnimationFrame(this.cuadro);
		// La cuenta va de última: nadie espera por ella para jugar.
		setTimeout(() => void this.verCuenta(), 300);
	}
	/** Arma la pista de ahora. Se hace en el aparato, con código: cambiar de pista no descarga nada. */
	private async poner() {
		const aire = () => new Promise((r) => setTimeout(r, 0)), q = this.pista, L = paisajeDe(q.datos.id); this.listo = 0.3; await aire();
		const e = L.hace(q); this.humos = e.humos; this.listo = 0.6; await aire(); if (q !== this.pista) return;
		this.pintor.vaciar(); this.aire = L.aire;
		for (const f of e.trozos.values()) this.pintor.mundo.push(this.pintor.malla(f));
		this.pintor.cierre = this.pintor.malla(e.cierre); this.pintor.moviles = e.moviles.map((q) => ({ malla: this.pintor.malla(q.forma), en: q.en })); const a = e.agua(); this.pintor.ponerAgua(a.v, a.i); this.listo = 0.8; await aire(); if (q !== this.pista) return;
		this.alturaDe = (x, z) => e.alto(x, z);
		this.pintor.hornearSombra(); this.vestir(); this.sonido.tema = q.datos.id; this.listo = 1;
	}
	/** Cambia de pista. `n` es su puesto en la lista, dando la vuelta. */
	async irA(n: number) {
		const d = MAPAS[(n + MAPAS.length) % MAPAS.length]; if (d.id === this.pista.datos.id || (this.listo !== 1 && this.listo < 0.3)) return;
		this.ajustes.mapa = d.id; this.grabar(); this.pista = pistaDe(d.id); this.nueva(); this.ponerCamara(true); await this.poner();
		if (this.pedido && this.listo === 1) this.jugar();
	}
	get mapa() { return MAPAS.findIndex((m) => m.id === this.pista.datos.id); }
	private alturaDe: (x: number, z: number) => number = () => 0;
	/** Computadora que dibuja con el procesador: arranca ligero en vez de descubrirlo a mitad de la carrera. */
	private sinTarjeta = false;
	private ponerCalidad() { const c = this.ajustes.calidad, movil = matchMedia('(pointer: coarse)').matches; const lerdo = c === 'auto' && this.sinTarjeta, fino = c === 'alta' || (c === 'auto' && !movil && !lerdo); if (this.pintor.fino !== fino) this.pintor.calidad(fino); this.escala = c === 'baja' ? 0.7 : lerdo ? 0.5 : 1; this.chispas.tope = fino ? 700 : 320; this.medida.calidad = fino ? 'alta' : 'ligera'; }
	/** Una malla por cada pareja de piloto y carro que corre. */
	private hechos = new Map<string, Malla>();
	private vestir() {
		this.vistos = this.todos.map((c) => { const k = `${c.piloto},${c.modelo},${this.pinturas[c.id] ?? 0}`; let m = this.hechos.get(k); if (!m) this.hechos.set(k, (m = this.pintor.malla(carroCompleto(c.piloto, c.modelo, PINTURAS[this.pinturas[c.id] ?? 0]?.color ?? null)))); return { x: c.x, y: c.y, z: c.z, rumbo: c.rumbo, cruce: 0, rueda: 0, cabeza: 0, ladea: 0, alza: 0, sol: 0, malla: m, bus: 0, figura: { malla: m, huesos: new Float32Array(16 * HUESOS), sol: 0 } }; });
	}

	// ── Lo que llaman los botones ────────────────────────────────────────────────────────────────
	private pinturas: number[] = [];
	/** Cambia de piloto, carro o pintura y lo muestra enseguida en la pista. */
	escoger(que: 'piloto' | 'modelo' | 'pintura', n: number) { const total = que === 'pintura' ? PINTURAS.length : 6; this.ajustes[que] = (n + total) % total; if (this.linea || this.pantalla !== 'menu') return; this.guardar(); this.nueva(); }
	/** La pintura que lleva puesta, si ya se la ganó. */
	private get puesta() { return ganada(this.ajustes, this.ajustes.pintura) ? this.ajustes.pintura : 0; }
	private sumar(que: Cuenta, fin = false) { if (this.yo.llego && !fin) return; const antes = PINTURAS.map((_p, i) => ganada(this.ajustes, i)); this.ajustes.cuentas[que]++; PINTURAS.forEach((p, i) => { if (!antes[i] && ganada(this.ajustes, i)) this.hud.gano += (this.hud.gano ? ', ' : '') + T(p.nombre); }); }
	private nueva(gente0?: Inscrito[], semilla?: number, tu = -1, vueltas?: number) {
		this.semilla = semilla ?? (this.semilla * 48271 + 11) >>> 0;
		// Sales de último: se gana adelantando.
		const pr = this.modo === 'reto' && !gente0 ? this.prueba : null, clase = this.modo === 'escuela' && !gente0 && this.pantalla !== 'menu', solo = (this.modo === 'reloj' && !gente0) || !!(pr && !pr.rivales) || clase; this.clase = clase ? new Escuela() : null; this.vigia = pr ? new Vigia(pr) : null;
		const copa = this.modo === 'copa' && !gente0 ? this.corrida : null; if (copa) this.filas = parrilla(copa);
		const gente = gente0 ?? (copa ? this.filas.map((i) => copa.gente[i]) : null) ?? (() => { const l = completar([{ nombre: this.ajustes.nombre || T('Tú'), ...(this.pantalla === 'menu' ? { piloto: this.ajustes.piloto, modelo: this.ajustes.modelo } : { ...this.conQue, ...(pr?.modelo === undefined ? {} : { modelo: pr.modelo }) }), pintura: this.pantalla === 'menu' ? this.ajustes.pintura : this.puesta, quien: 'tu' }], this.semilla); return solo ? [l[0]] : [...l.slice(1), l[0]]; })();
		this.pinturas = gente.map((g) => g.pintura ?? 0);
		this.carrera = new Carrera(this.pista, gente, this.semilla, copa?.dificultad ?? this.ajustes.dificultad, vueltas ?? (pr || clase || this.modo === 'elimina' ? 99 : undefined), !solo || !!pr || clase, this.modo === 'elimina' && !gente0 ? 25 : 0);
		if (pr?.abierto) { this.carrera.ultima = this.carrera.abierto = true; this.carrera.cambio = 1; }
		this.yo = tu >= 0 ? this.carrera.carros[tu] : (this.carrera.carros.find((c) => c.quien === 'tu') ?? this.carrera.carros[0]);
		this.almas = []; this.fantasmas = []; this.reto = null; if (this.modo === 'reloj' && solo) this.llamar();
		this.previos = this.todos.map(foto); this.chispas.limpiar(); this.tarde = 0; this.contados = -1; this.contada = false; this.debe = 0; this.avisoHasta = 0; this.hud.aviso = ''; this.hud.dice = ''; this.hud.gano = ''; this.espera = 0;
		if (this.pintor && this.listo === 1) this.vestir();
	}
	private previos: Foto[] = [];
	private graba = new Grabadora(); private fantasmas: Fantasma[] = [];
	/** Los fantasmas se mueven y se dibujan como carros, pero no chocan ni cuentan. */
	private almas: Carro[] = [];
	private get todos() { return this.almas.length ? [...this.carrera.carros, ...this.almas] : this.carrera.carros; }
	get tiempos() { return tiemposDe(this.ajustes, this.pista.datos.id); }
	/** Trae a la salida tu fantasma y el de la próxima medalla. */
	private llamar() {
		const mio = this.tiempos ? leerFantasma(this.pista.datos.id) : null, n = medallaDe(this.pista, this.tiempos?.t) - 1;
		this.graba = new Grabadora(); this.grabado = null; this.sobra = 0; this.parcial = ''; this.fantasmas = mio ? [mio] : []; if (n >= 0) { this.fantasmas.push(fantasmaDe(this.pista, n)); this.reto = { n, nombre: MEDALLAS[n].nombre, t: this.pista.datos.medallas[n] }; }
		this.almas = this.fantasmas.map((f, i) => carroNuevo(1 + i, f === mio ? T('Tú') : T(MEDALLAS[n].nombre), f.piloto, f.modelo, 'bot', 0)); this.fantasmas.forEach((f, i) => { this.pinturas[1 + i] = f.pintura; }); this.penar(0);
	}
	/** Pone cada fantasma donde iba en ese tic. */
	private penar(n: number) { this.fantasmas.forEach((f, i) => { const c = this.almas[i], sigue = f.en(n, PU), dx = PU.x - c.x, dz = PU.z - c.z; c.vel = n ? Math.min(60, Math.hypot(dx, dz) / DT) : 0; c.x = PU.x; c.y = PU.y; c.z = PU.z; c.rumbo = PU.rumbo; c.cruce = PU.cruce; c.quemando = PU.sol && sigue; c.llego = sigue ? 0 : f.t; }); }
	correr() { this.modo = 'carrera'; this.jugar(); }
	contrarreloj() { this.modo = 'reloj'; this.jugar(); }
	eliminar() { this.modo = 'elimina'; this.jugar(); }
	retar(i: number) { this.prueba = RETOS[i]; this.modo = 'reto'; this.jugar(); }
	/** La escuela siempre es en la primera pista, a solas. */
	escuela() { this.modo = 'escuela'; this.jugar(); }
	/** Cómo se llama el botón de cada cosa en el aparato que se está usando. */
	boton(a: Accion) { return this.aparato === 'tactil' && (a === 'turbo' || a === 'derrapa') ? T(a === 'turbo' ? 'Turbo' : 'Derrapar') : this.aparato === 'control' ? ({ turbo: 'X', derrapa: 'RB', objeto: 'Y' } as Partial<Record<Accion, string>>)[a] ?? '' : nombreTecla(teclaDe(this.ajustes.teclas, a)); }
	/** Lo que se quiere correr ahora, ¿viene en lo que esta persona tiene? */
	private get abierta() { return this.modo === 'copa' ? !this.corrida || copaDe(this.corrida.copa).mapas.every(acceso.mapa) : acceso.mapa(this.modo === 'escuela' ? 'costa' : this.modo === 'reto' && this.prueba ? this.prueba.mapa : this.pista.datos.id); }
	jugar() {
		this.sonido.abrir(); if (!this.abierta) { this.muestra = true; this.pedido = false; if (this.pantalla === 'menu') this.modo = 'carrera'; return; }
		if (this.listo !== 1) { this.pedido = true; return; }
		// En copa y en los retos, primero hay que estar en la pista que toca.
		if ((this.modo === 'copa' && this.corrida) || (this.modo === 'reto' && this.prueba) || this.modo === 'escuela') { const id = this.modo === 'escuela' ? 'costa' : this.modo === 'copa' ? copaDe(this.corrida!.copa).mapas[vaEn(this.corrida!)] : this.prueba!.mapa; if (id !== this.pista.datos.id) { this.pedido = true; this.pantalla = 'espera'; void this.irA(MAPAS.findIndex((m) => m.id === id)); return; } }
		this.pedido = false; if (this.pantalla === 'menu') this.pantalla = 'espera'; this.nueva(); this.empezar();
	}
	nuevaCopa(id: string) { const a = this.ajustes; this.semilla = (this.semilla * 48271 + 11) >>> 0; this.corrida = empezarCopa(id, { nombre: a.nombre || T('Tú'), ...this.conQue, pintura: this.puesta, quien: 'tu' }, a.dificultad, this.semilla); this.guardarCopa(); this.modo = 'copa'; this.jugar(); }
	seguirCopa() { if (!this.ajustes.copa) return; this.corrida = $state.snapshot(this.ajustes.copa) as Corrida; this.modo = 'copa'; this.jugar(); }
	dejarCopa() { this.corrida = null; this.guardarCopa(); }
	private guardarCopa() { this.ajustes.copa = this.corrida && !acabada(this.corrida) ? this.corrida : null; this.grabar(); }
	/** Los tres primeros de la copa, en sus cajones, frente a la meta. */
	podio() {
		const c = this.corrida; if (!c) return; const l = posiciones(c); this.modo = 'carrera'; this.nueva([...l.slice(0, 3), ...l.slice(3)].map((i) => c.gente[i])); this.pantalla = 'podio'; this.sonido.prisa = 1; this.sonido.efecto('meta');
		const e = this.pista.ruta.en(16, m1), g = Math.atan2(e.tx, e.tz);
		this.carrera.carros.forEach((q, i) => { const d = i < 3 ? [0, -3.6, 3.6][i] : (i - 4) * 4.4, s = i < 3 ? 0 : 7; q.x = e.x - e.tz * d + e.tx * s; q.z = e.z + e.tx * d + e.tz * s; q.y = e.y + (i < 3 ? CAJON[i] : 0); q.rumbo = g + Math.PI + (i < 3 ? 0 : (4 - i) * 0.2); q.llego = i < 3 ? 1 : 0; });
		this.previos = this.todos.map(foto); this.vestir();
	}
	private empezar() {
		empezoPartida();
		if (!this.linea && this.pinturas[this.yo.id] !== this.puesta) { this.pinturas[this.yo.id] = this.puesta; this.vestir(); }
	 this.pantalla = 'carrera'; this.controles.activo = true; this.controles.soltar(); this.sonido.suena = true; this.sonido.prisa = 1; this.hud.vuelta = 1; this.ponerCamara(true); }
	/** Dirección del servidor de carreras. Vacía mientras esté apagado. */
	readonly servidor = document.querySelector<HTMLMetaElement>('meta[name="heliara:linea"]')?.content ?? '';
	sala = $state.raw<{ mapa: string; codigo: string; privada: boolean; jefe: boolean; en: number | null; corriendo: boolean; opciones: string[]; gente: { id: number; nombre: string; yo: boolean; voto: number; cayo: boolean }[] } | null>(null);
	porque = $state('');
	/** Si está abierta la hoja que cuenta lo que trae el juego completo. */
	muestra = $state(false);
	/** El piloto y el carro con que de verdad corre: en la demo no todos están. */
	private get conQue() { const a = this.ajustes; return { piloto: acceso.piloto(a.piloto) ? a.piloto : 0, modelo: acceso.modelo(a.modelo) ? a.modelo : 0 }; }
	/** Con quién quiere correr, según el menú. */
	quien = $state<'solo' | 'amigos' | 'gente'>('solo');
	/** Lo último que dijo cada quien, un ratito. */
	dichos = $state.raw<{ k: number; de: number; nombre: string; n: number }[]>([]); private nDicho = 0; hablando = $state(false); sinSenal = $state(false);
	gesto(n: number): string { return GESTOS[n] ?? ''; }
	dichoDe(nombre: string) { const d = this.dichos.find((q) => q.nombre === nombre); return d ? this.gesto(d.n) : ''; }
	/** Entra a una carrera con otra gente: 'azar', 'nueva' o 'sala/CÓDIGO'. */
	conectar(a: string) {
		if (!this.servidor) { this.porque = 'apagado'; return; }
		this.modo = 'carrera'; this.sonido.abrir(); this.linea?.cerrar(); this.sala = null; this.porque = ''; this.dichos = []; this.hablando = this.sinSenal = false; this.pantalla = 'sala'; const cable = (q: string) => porCable(new URL(this.servidor + q, location.href).href.replace(/^http/, 'ws'));
		const l: Linea = new Linea(cable(a), { nombre: this.ajustes.nombre, ...this.conQue, pintura: this.puesta, mapa: this.pista.datos.id }, {
			sala: () => { this.sala = { mapa: pistaDe(l.mapa).datos.nombre, codigo: l.codigo, privada: l.privada, jefe: l.jefe === l.tu, en: l.en, corriendo: l.corriendo, opciones: l.opciones, gente: l.gente.map((g) => ({ id: g.id, nombre: g.nombre, yo: g.id === l.tu, voto: g.voto, cayo: g.cayo })) }; },
			larga: (p, semilla, tu, t, vueltas, mapa) => { void (async () => { if (tu < 0) return; if (mapa !== this.pista.datos.id) { this.pista = pistaDe(mapa); this.nueva(p, semilla, tu, vueltas); await this.poner(); if (this.linea !== l) return; } this.nueva(p, semilla, tu, vueltas); this.carrera.t = t; this.empezar(); })(); },
			fin: () => { const c = this.carrera; for (const q of l.tabla) c.carros[q.i].llego = q.t; c.orden = l.tabla.map((q) => q.i); c.fin = true; if (this.pantalla === 'carrera' || this.pantalla === 'pausa') this.terminar(); else this.hacerTabla(); },
			// Mientras vuelve la señal, los demás los sigue moviendo este aparato.
			corte: () => { this.sinSenal = true; if (l.estado === 'corriendo' && !this.carrera.fin) for (const c of this.carrera.carros) if (c !== this.yo && !c.llego) { c.quien = 'bot'; this.carrera.hacerBot(c); } },
			vuelve: () => { this.sinSenal = false; for (const c of this.carrera.carros) if (c !== this.yo && c.quien === 'bot') { c.quien = 'red'; this.carrera.bots.delete(c.id); } if (this.pantalla === 'carrera') this.avisar(T('¡Volviste!'), '', 1.2); },
			gesto: (de, n) => { const g = l.gente.find((q) => q.id === de); if (!g || !this.ajustes.gestos) return; const k = ++this.nDicho; this.dichos = [...this.dichos.filter((d) => d.de !== de), { k, de, nombre: g.nombre, n }].slice(-4); setTimeout(() => (this.dichos = this.dichos.filter((d) => d.k !== k)), 2600); },
			cierra: (por) => { if (this.linea !== l) return; if (l.privada && (this.pantalla === 'carrera' || this.pantalla === 'pausa')) { this.salir(); this.sala = null; this.porque = por; return; } if (por === 'red' && this.pantalla === 'sala') void this.preguntar(); this.linea = null; this.sala = null; this.sinSenal = this.hablando = false; this.porque = por; if (this.pantalla === 'sala' || this.pantalla === 'fin') this.pantalla = 'menu'; else if (this.pantalla === 'carrera' || this.pantalla === 'pausa') this.soloBots(); }
		}, undefined, (codigo) => cable(`sala/${codigo}`));
		this.linea = l;
	}
	/** No se pudo entrar: puede ser la conexión, o que se llenó el cupo gratis del día. */
	private async preguntar() { try { const r = await fetch(new URL(`${this.servidor}estado`, location.href)); if (!r.ok && (r.status === 429 || /1027/.test(await r.text())) && this.porque === 'red') this.porque = 'cupo'; } catch { /* es la conexión */ } }
	/** Si se cae la conexión, la carrera sigue: los demás pasan a ser rivales de relleno. */
	private soloBots() { for (const c of this.carrera.carros) if (c !== this.yo) { c.quien = 'bot'; this.carrera.hacerBot(c); } this.carrera.manda = true; this.avisar(T('Se cayó la conexión'), T('Sigues contra rivales del juego'), 3); }
	pausar() { if (this.pantalla !== 'carrera' || this.yo.llego) return; this.pantalla = 'pausa'; this.controles.activo = !!this.linea; this.controles.soltar(); this.sonido.suena = false; this.sonido.seguir(0, false, false, false); }
	seguir() { if (this.pantalla !== 'pausa') return; this.pantalla = 'carrera'; this.controles.activo = true; this.sonido.abrir(); this.sonido.suena = true; }
	salir() { this.linea?.cerrar(); this.linea = null; this.sinSenal = this.hablando = false; this.modo = 'carrera'; this.corrida = null; this.pantalla = 'menu'; this.nueva(); this.controles.activo = false; this.sonido.suena = false; this.sonido.seguir(0, false, false, false); }
	private yendo = false;
	/** Se va a la plataforma en la misma pestaña. Guarda antes lo que falte, sin hacer esperar más de segundo y medio. */
	async irse(e: MouseEvent) {
		const a = e.currentTarget as HTMLAnchorElement, va = a.href; if (a.target || e.ctrlKey || e.metaKey || e.shiftKey) return;
		e.preventDefault(); if (this.yendo) return; this.yendo = true; this.grabar();
		// Así, si vuelve con el botón de atrás, encuentra el menú y no una carrera a medias.
		if (this.pantalla !== 'menu') this.salir(); if (this.subida) await Promise.race([this.subir(), new Promise((r) => setTimeout(r, 1500))]);
		this.yendo = false; location.assign(va);
	}
	/** Vuelve a la pista, mirando hacia adelante. */
	volver() { const c = this.yo, pr = c.prog; if (this.carrera.t < 0 || c.llego) return; poner(this.pista, c, this.pista.aVuelta(c.ruta, c.s), 0); c.prog = pr; }
	private aplicar() { const a = this.ajustes; hablar(a.idioma); this.controles.poner($state.snapshot(a.teclas), a.zurdo, a.solo); }
	guardar() { this.grabar(); this.aplicar(); Object.assign(this.sonido.volumen, { musica: this.ajustes.musica, efectos: this.ajustes.efectos }); this.sonido.nivelar(); if (this.listo === 1) this.ponerCalidad(); }
	/** Guarda en el aparato y, si cambió el avance y hay cuenta, también allá: como mucho una vez por minuto. */
	private grabar() {
		const f = this.seña(); if (f !== this.huella) { this.ajustes.tocado = Date.now(); this.huella = f; if (cuenta.nombre && !this.subida) this.subida = window.setTimeout(() => void this.subir(), Math.max(1500, this.subio + 60_000 - Date.now())); }
		guardarAjustes($state.snapshot(this.ajustes) as Ajustes);
	}
	get precio() { return cuenta.precio; } get quienJuega() { return cuenta.nombre; } get completo() { return acceso.completo; }
	private huella = ''; private subida = 0; private subio = 0; private miro = 0; private mirando = false;
	private seña() { return JSON.stringify({ ...empacar($state.snapshot(this.ajustes) as Ajustes, {}), tocado: 0 }); }
	private avance() { return empacar($state.snapshot(this.ajustes) as Ajustes, fantasmasDe(IDS)); }
	private junta(n: unknown) { const antes = [this.ajustes.piloto, this.ajustes.modelo, this.ajustes.pintura].join(), q = juntar($state.snapshot(this.ajustes) as Ajustes, fantasmasDe(IDS), n); Object.assign(this.ajustes, q.ajustes); ponerFantasmas(q.fantasmas); this.huella = this.seña(); guardarAjustes($state.snapshot(this.ajustes) as Ajustes); if (this.listo === 1 && this.pantalla === 'menu' && !this.linea && antes !== [this.ajustes.piloto, this.ajustes.modelo, this.ajustes.pintura].join()) this.nueva(); }
	private async subir(leyendo?: boolean) { clearTimeout(this.subida); this.subida = 0; this.subio = Date.now(); await sincronizar((n) => this.junta(n), () => JSON.stringify(this.avance()), leyendo); }
	/** Pregunta por la cuenta: al abrir, y al volver a la pestaña por si acaba de entrar o de comprar. */
	async verCuenta() {
		if (this.mirando || Date.now() - this.miro < 4000) return; this.mirando = true; this.miro = Date.now();
		try {
			const antes = cuenta.nombre, quien = await mirar(); if (!quien) return;
			// Entró otra persona en el mismo aparato: su avance es el de su cuenta, no el de quien jugaba antes.
			if (this.ajustes.dueno && this.ajustes.dueno !== quien) { respaldar($state.snapshot(this.ajustes) as Ajustes); Object.assign(this.ajustes, sinAvance(this.ajustes, IDS)); this.nueva(); }
			const cambio = this.ajustes.dueno !== quien; this.ajustes.dueno = quien; this.huella = this.seña(); guardarAjustes($state.snapshot(this.ajustes) as Ajustes); if (cambio || !antes || this.subida) await this.subir(cambio || !antes);
		} finally { this.mirando = false; }
	}
	avisar(a: string, b = '', dura = 2.2) { this.hud.aviso = a; this.hud.aviso2 = b; this.hud.avisoN++; this.avisoHasta = this.reloj + dura; }

	/** Una línea corta sobre objetos: no tapa la pista como un aviso. */
	private decir(a: string, b = '', dura = 2) { const h = this.hud; h.dice = a; h.diceQue = b; h.diceN++; this.diceHasta = this.reloj + dura; }

	// ── Cada cuadro ──────────────────────────────────────────────────────────────────────────────
	private cuadro = (ms: number) => {
		requestAnimationFrame(this.cuadro);
		const dt = Math.min(0.1, Math.max(0, (ms - this.antes) / 1000)); this.antes = ms; this.foco.tic(dt);
		if (this.listo !== 1 || document.hidden) return;
		this.medir(dt);
		const quieto = this.pantalla === 'menu' || this.pantalla === 'sala' || this.pantalla === 'podio' || this.pantalla === 'espera' || (this.pantalla === 'pausa' && !this.linea);
		if (this.pantalla !== 'pausa') this.reloj += dt;
		if (!quieto) {
			this.debe += dt;
			while (this.debe >= DT) { this.debe -= DT; this.tic(); }
		}
		this.mover(quieto ? 1 : this.debe / DT, this.pantalla === 'pausa' ? 0 : dt);
		this.pintar(dt);
		this.contar();
	};
	private porSegundo = 60;
	private medir(dt: number) {
		this.porSegundo = mezclar(this.porSegundo, 1 / Math.max(dt, 0.001), 0.04); this.medida.cuadros = Math.round(this.porSegundo);
		if (this.ajustes.calidad !== 'auto' || this.pantalla !== 'carrera') return;
		// Si el aparato no alcanza, primero baja la nitidez; si aún así no llega, la luz.
		if (dt > 1 / 42) { this.lentos += dt > 1 / 28 ? 3 : 1; this.rapidos = 0; } else { this.lentos = Math.max(0, this.lentos - 0.5); this.rapidos++; }
		if (this.lentos > 45) { this.lentos = 0; if (this.escala > (this.sinTarjeta ? 0.36 : 0.6)) this.escala -= this.sinTarjeta ? 0.07 : 0.14; else if (this.pintor.fino) { this.pintor.calidad(false); this.medida.calidad = 'ligera'; this.escala = 0.8; } }
	}
	private tic() {
		const c = this.carrera, yo = this.yo, l = this.linea;
		this.previos = this.todos.map(foto);
		const m = this.pantalla === 'carrera' ? this.controles.leer() : QUIETO, mandos = new Map<number, Mando>([[yo.id, m]]);
		this.controles.usado();
		l?.antes(c, DT);
		const abierto = c.abierto, ultima = c.ultima;
		c.avanzar(DT, mandos);
		l?.despues(c, yo);
		if (this.modo === 'reloj' && c.t >= 0) { if (!yo.llego || yo.sucesos.some((q) => q.que === 'meta')) this.anotar(yo); this.penar(this.graba.tics - 1 + this.sobra); if (yo.llego) this.sobra++; }
		for (const k of c.carros) this.sucesos(k);
		if (this.vigia && this.pantalla === 'carrera') { this.vigia.tic(c, yo, DT); if (this.vigia.estado !== 'sigue') { this.espera += DT; if (this.espera > 1.1) this.terminar(); } }
		if (this.clase && this.pantalla === 'carrera') { if (this.clase.tic(c, yo, DT)) this.sonido.efecto('llena'); if (this.clase.lista) { this.espera += DT; if (this.espera > 1.2) this.terminar(); } }
		if (!ultima && c.ultima) this.avisar(T(this.modo === 'elimina' ? '¡Quedan dos!' : '¡Última vuelta!'), T(this.pista.datos.voz.ultima), 3.6);
		else if (abierto && !c.abierto) this.decir(T(this.pista.datos.voz.cierra), T('El atajo se cerró.'), 2);
		const n = Math.ceil(-c.t);
		if (c.t < 0 && n !== this.contados && n <= 3) { this.contados = n; this.sonido.efecto('cuenta'); } else if (c.t >= 0 && this.contados !== 0) { this.contados = 0; this.desdeCuenta = this.reloj; this.sonido.efecto('ya'); }
		if (yo.llego && this.pantalla !== 'fin') { this.espera += DT; if (this.espera > 2.6) this.terminar(); }
		if (this.pantalla === 'fin' && c.fin && this.modo === 'carrera') this.hacerTabla();
	}
	private contada = false;
	/** Tics corridos después de llegar: los fantasmas que venían atrás siguen. */
	private sobra = 0;
	private anotar(yo: Carro) {
		this.graba.tic(yo); const v = yo.sucesos.some((q) => q.que === 'vuelta'), g = this.graba.parciales; if (!v && !yo.llego) return;
		g.push(yo.llego || yo.desde); if (yo.llego) { this.grabado = this.graba.cerrar(yo, this.pinturas[yo.id]); return; }
		const con = this.fantasmas[0]?.parciales[g.length - 1], d = con ? yo.desde - con : 0, de = this.reto && this.fantasmas.length === 1 ? T('el fantasma de {0}', T(this.reto.nombre.toLowerCase())) : T('tu fantasma');
		this.parcial = con ? T(d < 0 ? 'Vas adelante de {0} por {1} s' : 'Vas detrás de {0} por {1} s', de, cuanto(Math.abs(d))) : '';
	}
	private parcial = ''; private grabado: Fantasma | null = null;
	/** Cierra una contrarreloj: tiempo, medalla, mejor vuelta del carro y, si te ganaste, fantasma nuevo. */
	private cerrarReloj() {
		const yo = this.yo, id = this.pista.datos.id, antes = this.tiempos, g = this.graba, vueltas = g.parciales.map((t, i) => t - (g.parciales[i - 1] ?? 0)), corta = Math.min(...vueltas), m0 = medallaDe(this.pista, antes?.t), m1 = medallaDe(this.pista, yo.llego), de = [...(antes?.vueltas ?? [0, 0, 0, 0, 0, 0])], nuevaVuelta = !!antes && (!de[yo.modelo] || corta < de[yo.modelo]);
		if (!de[yo.modelo] || corta < de[yo.modelo]) de[yo.modelo] = corta;
		if (this.grabado && (!antes || yo.llego < antes.t)) guardarFantasma(id, this.grabado);
		this.ajustes.relojes[id] = { v: REGLAS, t: Math.min(yo.llego, antes?.t ?? Infinity), vueltas: de }; this.ajustes.visto = true;
		this.hecho = { t: yo.llego, medalla: m1, nueva: m1 < m0, dif: antes ? yo.llego - antes.t : null, vueltas, mejor: vueltas.indexOf(corta), nuevaVuelta };
		if (m1 === 0 && m0 > 0) this.sumar('oros', true);
		this.grabar();
	}
	private terminar() {
		this.controles.activo = false; this.sonido.prisa = 1;
		if (this.modo === 'copa' && this.corrida) {
			// Los puntos salen de la tabla: a quien viene corriendo todavía se le calcula su llegada.
			this.carrera.cerrar(); const c = anotar(this.corrida, this.carrera.orden.map((i) => this.filas[i])); this.corrida = c; this.contada = true; this.sumar('carreras', true); if (c.lugares[0].at(-1) === 1) this.sumar('ganadas', true);
			if (acabada(c)) { const l = posiciones(c).indexOf(0) + 1, k = `${c.copa}-${c.dificultad}`; this.sumar('copas', true); if (l === 1) this.sumar('trofeos', true); if (l <= 3) this.ajustes.copas[k] = Math.min(l, this.ajustes.copas[k] ?? 9); }
			this.ajustes.visto = true; this.guardarCopa(); this.pantalla = 'fin'; return;
		}
		if (this.clase) { this.ajustes.escuela = this.ajustes.visto = this.ajustes.uso = this.ajustes.luna = true; this.grabar(); this.sonido.efecto('meta'); this.pantalla = 'fin'; return; }
		if (this.modo === 'reloj') { this.cerrarReloj(); this.pantalla = 'fin'; return; }
		if (this.modo === 'reto' && this.vigia && this.prueba) {
			const v = this.vigia, bien = v.estado === 'hecho', antes = this.ajustes.retos[this.prueba.id], nueva = bien && (!antes || v.t < antes), oro = bien && medallaReto(this.prueba, v.t) === 0 && medallaReto(this.prueba, antes) > 0;
			if (nueva) this.ajustes.retos[this.prueba.id] = v.t; if (oro) this.sumar('oros', true); this.logro = { bien, t: v.t, por: v.por, nueva }; this.ajustes.visto = true; this.grabar(); this.sonido.efecto(bien ? 'meta' : 'vacio'); this.pantalla = 'fin'; return;
		}
		if (this.modo === 'elimina') { this.pantalla = 'fin'; this.hud.marca = ''; if (!this.contada) { this.contada = true; this.sumar('carreras', true); if (this.carrera.lugar(this.yo.id) === 1) this.sumar('ganadas', true); this.ajustes.visto = true; this.grabar(); } this.hacerTabla(); return; }
		this.pantalla = 'fin';
		const yo = this.yo, k = claveMarca(this.ajustes.dificultad, this.pista.datos.id), m = this.ajustes.marcas[k];
		this.hud.marca = '';
		if (!this.linea) { if (!m || yo.llego < m.carrera) this.hud.marca = m ? '¡Tu mejor carrera!' : 'Primera marca guardada'; else if (yo.mejor < m.vuelta) this.hud.marca = '¡Tu mejor vuelta!'; this.ajustes.marcas[k] = { carrera: Math.min(m?.carrera ?? Infinity, yo.llego), vuelta: Math.min(m?.vuelta ?? Infinity, yo.mejor) }; this.ajustes.visto = true; }
		if (!this.contada) { this.contada = true; this.sumar('carreras', true); if (this.carrera.lugar(yo.id) === 1) this.sumar('ganadas', true); this.grabar(); }
		this.hacerTabla();
	}
	hacerTabla() { const c = this.carrera; this.tabla = c.orden.map((id) => { const k = c.carros[id]; return { nombre: k.nombre, piloto: k.piloto, t: k.llego, yo: k === this.yo, bot: k.quien === 'bot' || (!!this.linea && !!this.linea.esBot(id)) }; }); }

	/** En tu primera carrera, un consejo a la vez: el siguiente sale cuando haces lo que pide el anterior. */
	private aconsejar() {
		const h = this.hud, q = this.yo;
		if (this.ajustes.visto || q.llego || this.vigia || this.clase) { h.consejo = 0; return; }
		if (this.carrera.t < 0) h.consejo = 1;
		else if (h.consejo === 1 && this.carrera.t > 3) h.consejo = 2;
		else if (h.consejo === 2 && q.nivel > 0) h.consejo = 3;
		else if (h.consejo === 3 && !q.derrape) h.consejo = q.tanque > 0.12 ? 4 : 3;
		else if (h.consejo === 4 && q.quemando) h.consejo = 5;
	}

	private sucesos(c: Carro) {
		const yo = c === this.yo, ch = this.chispas, cerca = Math.hypot(c.x - this.yo.x, c.z - this.yo.z), z = (a: number) => (Math.random() - 0.5) * a, S = this.sonido;
		for (const { que, n } of c.sucesos) if (que === 'usa') this.lanza(c, n, yo, cerca); else if (que === 'diste' || que === 'robo') { const v = this.carrera.carros[n]; if (yo && v) { this.sumar('golpes'); S.efecto('diste'); this.decir(T(que === 'robo' ? '¡Tu talingo le robó a {0}!' : '¡Le diste a {0}!', v.nombre), '', 1.6); } else if (v === this.yo) this.decir(T(que === 'robo' ? '¡El talingo de {0} te robó!' : '¡Te agarró {0}!', c.nombre), '', 1.8); }
		for (const { que, n } of c.sucesos) {
			if (que === 'marea') {
				S.efecto('marea'); const a = this.pista.ruta.en(this.pista.luna, m1);
				for (let i = 0; i < 40; i++) ch.pon(a.x + z(12), a.y + 8 + z(3), a.z + z(12), z(5), z(3), z(5), 1.5, 0.12, i % 3 ? TONOS.blanco : TONOS.agua, { cae: 1.5, tipo: 2 });
				if (n) { if (yo) { this.avisar(T(this.pista.datos.voz.tu), T(this.pista.datos.voz.tuQue), 2.6); this.ajustes.luna = true; this.sumar('mareas'); } else this.decir(T(`¡{0} ${this.pista.datos.voz.otro}`, c.nombre), T('El atajo está abierto por un rato.'), 2.4); } else if (yo) this.decir(T('¡Empujón de luna!'), '', 1.4);
			} else if (yo && que === 'llena') this.decir(T('¡Luna llena!'), this.ajustes.luna ? '' : T(this.pista.datos.voz.llena), this.ajustes.luna ? 1.4 : 4);
			else if (yo && que === 'empujon' && n === 3 && this.yo.derrape === 0 && this.carrera.t > 1) this.sumar('dorados');
			else if (yo && que === 'rompe') this.sumar('pinatas');
		}
		if (cerca > 70) return;
		for (const { que, n } of c.sucesos) {
			if (yo && que !== 'usa' && que !== 'marea' && que !== 'diste' && que !== 'fruta') { if (que !== 'muro' || n > 5) S.efecto(que === 'atajo' ? 'mango' : que, n); }
			if (que === 'empujon' || que === 'acelerador' || que === 'turbo') { if (yo) this.cam.tiembla = Math.max(this.cam.tiembla, 0.18); for (let i = 0; i < 14; i++) ch.pon(c.x, c.y + 0.5, c.z, z(5), Math.random() * 3, z(5), 0.4, 0.1, this.tonos[que === 'empujon' ? n : 3], { cae: 8 }); }
			else if (que === 'choque' || que === 'muro') { if (yo) this.cam.tiembla = Math.max(this.cam.tiembla, topar(n / 40, 0.05, 0.4)); for (let i = 0; i < 9; i++) ch.pon(c.x + z(1), c.y + 0.6, c.z + z(1), z(7), Math.random() * 4, z(7), 0.45, 0.07, TONOS.sol, { cae: 14, tipo: 2 }); }
			else if (que === 'cae') { if (yo) this.cam.tiembla = Math.max(this.cam.tiembla, 0.22); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28; ch.pon(c.x + Math.cos(a), c.y + 0.15, c.z + Math.sin(a), Math.cos(a) * 4, 0.7, Math.sin(a) * 4, 0.5, 0.35, TONOS.polvo, { tipo: 1, crece: 1.2, a: 0.7 }); } }
			else if (que === 'mango') for (let i = 0; i < 8; i++) ch.pon(c.x, c.y + 0.9, c.z, z(4) + Math.sin(c.rumbo) * c.vel * 0.7, 1 + Math.random() * 3, z(4) + Math.cos(c.rumbo) * c.vel * 0.7, 0.45, 0.09, TONOS.sol, { cae: 6, tipo: 2 });
			else if (que === 'rompe') { const p = this.pista.pinatas[n], e = this.pista.ruta.en(p.s, m1), x = e.x - e.tz * p.d, y = e.y + 1.2, w = e.z + e.tx * p.d; if (yo || cerca < 40) for (let i = 0; i < (yo ? 46 : 16); i++) ch.pon(x + z(0.6), y + z(0.6), w + z(0.6), z(9) + Math.sin(c.rumbo) * c.vel * 0.55, Math.random() * 6, z(9) + Math.cos(c.rumbo) * c.vel * 0.55, 1.1, 0.11, Object.values(TONOS)[[0, 1, 3, 4, 8, 9][i % 6]], { cae: 9 }); }
			else if (que === 'objeto' && yo) { const o = objetosDe(this.pista.datos)[n], ya = this.explicados.has(n); this.explicados.add(n); const como = this.aparato === 'tactil' ? T('Toca su dibujo.') : this.aparato === 'control' ? T('Usa el botón de arriba.') : T('Úsalo con {0}.', this.boton('objeto')); this.decir(T(o.nombre), this.ajustes.uso ? (ya ? '' : `${T(o.que)}.`) : `${T(o.que)}. ${como}`, this.ajustes.uso ? (ya ? 1.1 : 3) : 4.5); }
			else if (que === 'trompo' || que === 'pegado') { if (yo) this.cam.tiembla = 0.45; for (let i = 0; i < 22; i++) ch.pon(c.x + z(1), c.y + 0.7, c.z + z(1), z(9), 1 + Math.random() * 5, z(9), 0.7, 0.13, que === 'pegado' ? (i % 2 ? TONOS.sol : TONOS.arena) : (i % 3 ? TONOS.rosa : TONOS.blanco), { cae: 13 }); }
			else if (que === 'cangrejo') { if (yo) this.decir(T('¡Un cangrejo en el volante!'), '', 1.6); for (let i = 0; i < 12; i++) ch.pon(c.x + z(1), c.y + 1.3, c.z + z(1), z(5), 1 + Math.random() * 3, z(5), 0.5, 0.09, TONOS.naranja, { cae: 10 }); }
			else if (que === 'fuera') { for (let i = 0; i < 46; i++) ch.pon(c.x + z(2), c.y + 0.8, c.z + z(2), z(9), 2 + Math.random() * 6, z(9), 1, 0.3, i % 2 ? TONOS.humo : TONOS.sol, { tipo: i % 2 ? 1 : 0, crece: 1.5, cae: i % 2 ? 0 : 9 }); if (yo) this.avisar(T('Quedaste fuera'), T('Lugar {0} de {1}', n, this.carrera.carros.length), 2.4); else this.decir(T('Sale {0}', c.nombre), T('Quedan {0}', n - 1), 2); S.efecto('vacio'); }
			else if (que === 'culeco') { const R = n ? 24 : 14; if (yo) this.cam.tiembla = 0.3; for (let i = 0; i < 70; i++) { const a = (i / 70) * 6.283, v = R * (0.7 + Math.random() * 0.5); ch.pon(c.x, c.y + 1.4, c.z, Math.sin(a) * v, 4 + Math.random() * 4, Math.cos(a) * v, 0.95, 0.24, i % 3 ? TONOS.agua : TONOS.blanco, { cae: 10 }); } }
			else if (que === 'chorro') { if (yo) this.decir(T('¡Te agarró el culeco!'), '', 1.4); }
			else if (que === 'jala') { for (let i = 0; i < 20; i++) ch.pon(c.x + z(2), c.y + 0.3, c.z + z(2), z(7), 1 + Math.random() * 3, z(7), 0.6, 0.12, i % 2 ? TONOS.blanco : TONOS.agua, { cae: 9 }); }
			else if (que === 'jalado') { if (yo) this.decir(T('¡Te engancharon con un remolcador!'), '', 1.5); for (let i = 0; i < 12; i++) ch.pon(c.x + z(1), c.y + 0.8, c.z + z(1), z(5), 1 + Math.random() * 3, z(5), 0.5, 0.09, TONOS.sol, { cae: 9 }); }
			else if (que === 'cajon') { if (yo) { this.cam.tiembla = 0.5; this.decir(T(n ? '¡Cuidado con la carroza!' : '¡Cuidado con los contenedores!'), '', 1.5); } for (let i = 0; i < 18; i++) ch.pon(c.x + z(1), c.y + 0.8, c.z + z(1), z(9), 1 + Math.random() * 4, z(9), 0.5, 0.09, i % 2 ? TONOS.sol : TONOS.naranja, { cae: 12 }); }
			else if (que === 'patina') { if (yo) this.decir(T('¡Pisaste los granos!'), '', 1.4); for (let i = 0; i < 16; i++) ch.pon(c.x + z(1.4), c.y + 0.2, c.z + z(1.4), z(6), 1 + Math.random() * 3, z(6), 0.6, 0.09, i % 3 ? TONOS.cafe : TONOS.arena, { cae: 10 }); }
			else if (que === 'vuela') { for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.28; ch.pon(c.x, c.y + 0.3, c.z, Math.cos(a) * 4, 0.6, Math.sin(a) * 4, 0.6, 0.3, TONOS.blanco, { tipo: 1, crece: 1.4, a: 0.6 }); } }
			else if (que === 'robado' && n === O.propio) { if (yo) this.decir(T('¡Las hormigas se llevaron tus mangos!'), '', 1.8); for (let i = 0; i < 16; i++) ch.pon(c.x + z(2), c.y + 0.5, c.z + z(2), z(3), 1 + Math.random() * 2, z(3), 0.8, 0.1, i % 2 ? TONOS.sol : TONOS.verde, { cae: 5 }); }
			else if (que === 'tapa') { if (yo) this.decir(T('¡El sombrero te cubrió!'), '', 1.4); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.28; ch.pon(c.x, c.y + 1.7, c.z, Math.cos(a) * 6, 2, Math.sin(a) * 6, 0.5, 0.1, i % 2 ? TONOS.blanco : TONOS.polvo, { cae: 8 }); } }
			else if (que === 'vuelta' && yo) { if (!this.carrera.ultima) this.avisar(T('Vuelta {0}', n), this.modo === 'reloj' ? this.parcial : ''); else if (this.modo === 'reloj') this.avisar(T('¡Última vuelta!'), this.parcial, 3.6); this.sonido.prisa = n >= this.carrera.vueltas ? 1.16 : 1; }
			else if (que === 'atajo' && yo) this.avisar(T(this.pista.datos.voz.atajo), '', 1.6);
			else if (que === 'pirueta' && yo) this.avisar(T('¡Pirueta!'), '', 1);
			else if (que === 'meta') { for (let i = 0; i < (yo ? 120 : 24); i++) ch.pon(c.x + z(9), c.y + 3 + Math.random() * 5, c.z + z(9), z(4), Math.random() * 2, z(4), 2.4, 0.1, Object.values(TONOS)[i % 5], { cae: 2.4 }); if (yo) this.avisar(this.modo === 'reloj' ? T('¡Meta!') : this.carrera.lugar(c.id) === 1 ? T('¡Ganaste!') : T('¡Llegaste {0}.º!', `${this.carrera.lugar(c.id)}${enIngles() ? terminacion(this.carrera.lugar(c.id)) : ''}`), '', 3); }
		}
	}

	private lanza(c: Carro, n: number, yo: boolean, cerca: number) {
		const o = n & 7, S = this.sonido;
		if (o === O.diablo) { S.efecto('bus', topar(1 - cerca / 90, 0, 1)); if (yo) this.avisar(T('¡Diablo rojo!'), '', 1.3); }
		else if (yo) S.efecto(o === O.raspadura ? 'acelerador' : o === O.talingo ? 'talingo' : o === O.aguacero ? 'mojado' : o === O.pintao ? 'objeto' : 'lanza');
		if (o === O.raspadura && yo) this.cam.tiembla = Math.max(this.cam.tiembla, 0.22);
		if (o === O.aguacero && !yo && this.yo.mojado > 3) this.decir(T('¡{0} mandó un aguacero!', c.nombre), '', 1.8);
		if (yo && !this.ajustes.uso) { this.ajustes.uso = true; this.grabar(); }
		if (yo && n & CARGADO) this.decir(T('¡Va cargado!'), '', 1.2);
	}
	/** Pone cada carro entre los dos últimos tics y le mueve los huesos. */
	private mover(k: number, dt: number) {
		const c = this.carrera, ch = this.chispas; this.k = k;
		this.todos.forEach((q, i) => {
			const a = this.previos[i] ?? foto(q), v = this.vistos[i], alma = i >= c.carros.length; if (!v) return;
			const salto = Math.abs(q.x - a.x) + Math.abs(q.z - a.z) > 6, u = salto ? 1 : k;
			v.x = mezclar(a.x, q.x, u); v.y = mezclar(a.y, q.y, u); v.z = mezclar(a.z, q.z, u); v.rumbo = a.rumbo + corto(q.rumbo - a.rumbo) * u; v.cruce = mezclar(a.cruce, q.cruce, u);
			const fx = Math.sin(v.rumbo), fz = Math.cos(v.rumbo), vel = q.vel, corre = c.t > 0;
			v.rueda += (vel * dt) / 0.33; v.cabeza = hacia(v.cabeza, -q.timon * 0.5 - q.derrape * 0.25, 8, dt); v.ladea = hacia(v.ladea, q.derrape * 0.1 + q.timon * 0.05, 7, dt); v.sol = hacia(v.sol, q.quemando ? 1 : q.empuje > 0 ? 0.7 : 0, 9, dt);
			const y1 = this.pista.alto(q.ruta, q.s + 1.4, q.d), y0 = this.pista.alto(q.ruta, Math.max(0, q.s - 1.4), q.d), sube = alma ? (vel > 5 ? topar(Math.atan2((q.y - a.y) / DT, vel), -0.35, 0.35) : 0) : Math.abs(y1 - y0) < 1.6 ? Math.atan2(y1 - y0, 2.8) : 0;
			v.alza = hacia(v.alza, q.aire > 0.1 ? topar(q.vy * 0.035, -0.35, 0.3) : sube, q.aire > 0.1 ? 5 : 14, dt);
			const vibra = corre || i === 0 ? Math.sin(this.reloj * 43 + i * 2) * 0.008 * (1 + Math.min(1, vel / 20)) : Math.sin(this.reloj * 34 + i) * 0.012;
			v.bus = hacia(v.bus, q.bus > 0 ? 1 : 0, 12, dt); v.figura.malla = q.bus > 0 ? this.piezas?.bus ?? v.malla : v.malla;
			const gira = q.trompo > 0 ? ((q.trompo - k * DT) / DURA.trompo) ** 1.6 * Math.PI * 4 * (q.id % 2 ? 1 : -1) : 0;
			const h = v.figura.huesos, giro = v.rumbo - v.cruce + gira + (q.pirueta ? q.pirueta * Math.PI * 2 * (q.id % 2 ? 1 : -1) : 0), base = giroXYZ(v.x, v.y + 0.06 + vibra, v.z, -v.alza, giro, v.ladea, A);
			h.set(base, 0);
			const dobla = -q.timon * 0.42 + v.cruce * 0.5, hueso = (n: number, rx: number, ry: number, rz: number, dy = 0) => { const e = EJES[n]; h.set(por(base, giroXYZ(e[0], e[1] + dy, e[2], rx, ry, rz, B)), n * 16); };
			for (let r = 0; r < 4; r++) { const e = EJES[1 + r], g = r < 2 ? dobla : 0; h.set(por(base, por(giroXYZ(e[0], e[1] - vibra, e[2], 0, g, 0), giroXYZ(0, 0, 0, v.rueda % 6.2832, 0, 0, B))), (1 + r) * 16); }
			const fest = q.llego ? Math.abs(Math.sin(this.reloj * 9 + i)) * 0.12 : 0;
			hueso(H.cuerpo, 0.05 + vel * 0.003, 0, -v.ladea * 1.6 - q.timon * 0.1, fest); hueso(H.cabeza, -v.alza * 0.5 + 0.02, v.cabeza, -v.ladea * 1.2 - q.timon * 0.1, fest + Math.sin(this.reloj * 12 + i) * 0.006); hueso(H.brazos, 0, 0, q.timon * 0.5, fest);
			hueso(H.cuelga, 0.1 + Math.min(1, vel / 26) * 0.5 + Math.sin(this.reloj * 17 + i) * 0.1, Math.sin(this.reloj * 13 + i) * 0.14 + q.timon * 0.3, 0, fest);
			v.figura.sol = v.sol;
			if (alma) { const l = Math.hypot(v.x - this.vistos[this.yo.id].x, v.z - this.vistos[this.yo.id].z); v.figura.alma = q.llego ? 1 : 0.3 + 0.58 * topar(1 - (l - 2) / 5, 0, 1); return; }
			if (!dt || !corre) return;
			// Aguacero encima, concolón pegado a las llantas y polvo de bus.
			if (q.mojado > 0) for (let r = 0; r < 3; r++) if (Math.random() < 50 * dt) ch.pon(v.x + rnd(1.3) + fx * vel * 0.12, v.y + 3.5, v.z + rnd(1.3) + fz * vel * 0.12, fx * vel, -13, fz * vel, 0.26, 0.026, TONOS.agua, { largo: 0.7, a: 0.85 });
			if (q.pegado > 0 && Math.random() < 30 * dt) ch.pon(v.x + rnd(0.8), v.y + 0.2, v.z + rnd(0.8), rnd(2), 2 + Math.random() * 2, rnd(2), 0.5, 0.1, TONOS.arena, { cae: 12 });
			if (q.bus > 0 && Math.random() < 60 * dt) ch.pon(v.x - fx * 1.9 + rnd(0.8), v.y + 0.3, v.z - fz * 1.9 + rnd(0.8), rnd(2), 1.4, rnd(2), 0.7, 0.4, TONOS.humo, { tipo: 1, crece: 2, a: 0.5 });
			// Humo, chispas y huellas.
			const cx = Math.sin(giro), cz = Math.cos(giro), lado = (s: number, atras: number, alto: number) => [v.x + cz * s * 0.64 - cx * atras, v.y + alto, v.z - cx * s * 0.64 - cz * atras] as const, tierra = q.ruta === 1 || this.pista.ruta.tramo[Math.round(q.s) % this.pista.ruta.n]?.suelo !== 'asfalto' || Math.abs(q.d) > 7, suelo = q.aire < 0.05;
			const da = (n: number) => Math.random() < n * dt;
			for (const s of [1, -1]) {
				const p = lado(s, 0.7, 0.09);
				ch.huella(q.id * 2 + (s > 0 ? 1 : 0), p[0], p[1] + 0.02, p[2], cz, -cx, !!q.derrape && suelo && !tierra);
				if (q.derrape && suelo) { if (da(34)) ch.pon(p[0], p[1] + 0.1, p[2], -fx * 2 + rnd(1.5), 0.8 + Math.random(), -fz * 2 + rnd(1.5), 0.55, 0.26, tierra ? TONOS.polvo : TONOS.humo, { tipo: 1, crece: 2.2, a: 0.5 }); if (q.nivel && da(60)) ch.pon(p[0], p[1] + 0.05, p[2], fx * vel * 0.45 + rnd(5), 1.5 + Math.random() * 3.5, fz * vel * 0.45 + rnd(5), 0.32, 0.07 + q.nivel * 0.012, this.tonos[q.nivel], { cae: 12, tipo: 2 }); }
				else if (tierra && suelo && vel > 10 && da(16)) ch.pon(p[0], p[1] + 0.1, p[2], rnd(1.5), 0.9, rnd(1.5), 0.6, 0.3, q.ruta === 1 ? TONOS.agua : TONOS.polvo, { tipo: 1, crece: 2, a: 0.42 });
			}
			if (v.sol > 0.2) for (const e of ESCAPES) if (da(75)) { const x = v.x + cz * e[0] + cx * e[2], z = v.z - cx * e[0] + cz * e[2]; ch.pon(x, v.y + e[1], z, fx * vel * 0.55 + rnd(1), rnd(1), fz * vel * 0.55 + rnd(1), 0.2 + Math.random() * 0.14, 0.17, Math.random() < 0.5 ? TONOS.sol : TONOS.naranja, { tipo: 2, crece: -0.7 }); }
			if (q === this.yo && (v.sol > 0.5 || q.rebufo > 0.6) && da(46)) { const s = Math.random() < 0.5 ? 1 : -1, l = 2.4 + Math.random() * 4, f = 8 + Math.random() * 10; ch.pon(v.x + fx * f + fz * l * s, v.y + 0.4 + Math.random() * 3.6, v.z + fz * f - fx * l * s, -fx * 26, 0, -fz * 26, 0.36, 0.022, v.sol > 0.5 ? TONOS.sol : TONOS.blanco, { largo: 2.6, a: 0.55, tipo: 2 }); }
		});
		ch.avanzar(dt);
		this.tarde = hacia(this.tarde, c.ultima ? 1 : c.abierto ? this.aire.medio : 0, c.ultima ? 0.16 : 0.5, dt);
	}

	private ponerCamara(ya = false) {
		const v = this.vistos[this.yo.id], k = this.cam; if (!v) return;
		k.giro = v.rumbo; k.y0 = v.y; if (ya) { k.fov = 0; k.atras = 0; }
	}
	private camara(dt: number): Camara {
		const k = this.cam, v = this.vistos[this.yo.id], alto = this.lienzo.height > this.lienzo.width, base = alto ? 1.22 : 0.98;
		if (this.pantalla === 'podio') { const e = this.pista.ruta.en(16, m1), g = Math.atan2(e.tx, e.tz) + Math.PI + Math.sin(this.reloj * 0.35) * 0.42, d = alto ? 17 : 9.4; return { x: e.x + Math.sin(g) * d, y: e.y + 3.4, z: e.z + Math.cos(g) * d, ax: e.x, ay: e.y + (alto ? 1.5 : 1.2), az: e.z, ladeo: 0, fov: alto ? 1.05 : 0.9 }; }
		if (this.pantalla === 'menu' || this.pantalla === 'sala' || this.pantalla === 'espera') {
			// El carro del menú queda libre de los botones: a la derecha si la pantalla es ancha, arriba si es alta.
			const g = v.rumbo + 2.55 + Math.sin(this.reloj * 0.22) * 0.5, q = this.enGaraje && alto ? (this.lienzo.clientHeight < 700 ? 2.5 : 1) : 0, d = alto ? 6.6 + q * 0.9 : 5.2, x = v.x + Math.sin(g) * -d, z = v.z + Math.cos(g) * -d, rx = -(v.z - z) / d, rz = (v.x - x) / d, c = alto ? 0 : -1.75;
			return { x, y: v.y + 1.7, z, ax: v.x + rx * c, ay: v.y + (alto ? 0.35 - q : 0.72), az: v.z + rz * c, ladeo: 0, fov: alto ? 1 : 0.82 };
		}
		const q = this.yo, rapido = topar(q.vel / MANEJO.maxima, 0, 1.4), quieta = this.ajustes.quieta, intro = this.carrera.t < -0.9 && !quieta ? topar((-this.carrera.t - 0.9) / 2.7, 0, 1) : 0;
		k.giro += corto(v.rumbo - v.cruce * 0.32 - k.giro) * (1 - Math.exp(-6.5 * dt));
		k.y0 = hacia(k.y0, v.y, q.aire > 0.1 ? 5 : 11, dt); k.fov = hacia(k.fov, v.sol * 0.2 + rapido * 0.07, 5, dt); k.tiembla = hacia(k.tiembla, 0, 7, dt); k.atras = hacia(k.atras, v.sol * 0.9 + v.bus * 2.6, 4, dt); if (quieta) { k.fov = k.tiembla = 0; k.atras = v.bus * 2.6; }
		const fin = q.llego ? this.reloj * 0.4 : 0, atras = this.controles.mirandoAtras && !q.llego ? Math.PI : 0, e = intro * intro * (3 - 2 * intro), g = k.giro + atras + fin + e * 1.9, d = (alto ? 7.2 : 5.9) + k.atras + e * 2.4, s = k.tiembla * 0.5, fx = Math.sin(g), fz = Math.cos(g);
		const x = v.x - fx * d + rnd(s), z = v.z - fz * d + rnd(s), y = Math.max(k.y0 + (alto ? 3.3 : 2.55) + v.bus * 1.5 - e * 0.6 + rnd(s), this.alturaDe(x, z) + 0.7);
		return { x, y, z, ax: v.x + fx * 4.2 * (1 - e), ay: k.y0 + 1.05, az: v.z + fz * 4.2 * (1 - e), ladeo: quieta ? 0 : -v.cruce * 0.06, fov: base + k.fov };
	}
	private pintar(dt: number) {
		const l = this.lienzo, dpr = Math.min(devicePixelRatio || 1, this.pintor.fino ? 2 : 1.5) * this.escala, tope = this.pintor.fino ? 2560 : 1440, k = Math.min(dpr, tope / Math.max(l.clientWidth, l.clientHeight, 1)), w = Math.max(2, Math.round(l.clientWidth * k)), h = Math.max(2, Math.round(l.clientHeight * k));
		if (l.width !== w || l.height !== h) { l.width = w; l.height = h; }
		this.pintor.ancho = w; this.pintor.alto = h;
		const c = this.carrera, cam = this.camara(dt), V = inversa(mirando(cam.x, cam.y, cam.z, cam.ax, cam.ay, cam.az, cam.ladeo));
		this.cola.n = this.suelo.n = 0;
		// Sombra redonda debajo de cada carro: dice a qué altura vuela.
		for (const q of c.carros) { const v = this.vistos[q.id]; if (!v || q.fuera || (this.pantalla === 'podio' && q.id < 3)) continue; const y = this.pista.alto(q.ruta, q.s, q.d) + 0.085, s = 1.25 + (v.y - y) * 0.1, fx = Math.sin(v.rumbo - v.cruce), fz = Math.cos(v.rumbo - v.cruce), a = s, b = s * 1.35; this.suelo.pon([v.x - fz * a - fx * b, y, v.z + fx * a - fz * b, v.x + fz * a - fx * b, y, v.z - fx * a - fz * b, v.x + fz * a + fx * b, y, v.z - fx * a + fz * b, v.x - fz * a + fx * b, y, v.z + fx * a + fz * b], 0.05, 0.03, 0.1, topar(0.62 - (v.y - y) * 0.12, 0.15, 0.62), 1); }
		if (this.aire.bichos) this.luciernagas(cam);
		if (dt) this.humear(cam);
		this.chispas.pintar(this.cola, this.suelo, [V[0], V[1], V[2]], [V[4], V[5], V[6]]);
		const mangos: { malla: Malla; m: M4 }[] = [];
		this.pista.mangos.forEach((q, i) => { if (this.yo.mangos[i] > 0) return; const e = this.pista.ruta.en(q.s, m1), x = e.x - e.tz * q.d, z = e.z + e.tx * q.d; if (Math.hypot(x - cam.x, z - cam.z) < 130) mangos.push({ malla: this.mango, m: giroXYZ(x, e.y + 1 + Math.sin(this.reloj * 3 + i) * 0.12, z, 0, this.reloj * 2.4 + i * 0.5, 0.2) }); });
		const T = this.reloj, P = this.piezas, pon = (malla: Malla, x: number, y: number, z: number, rx: number, ry: number, rz: number, e = 1) => { const m = giroXYZ(x, y, z, rx, ry, rz); mangos.push({ malla, m: e === 1 ? m : escala(m, e) }); };
		if (this.pantalla !== 'menu' && this.pantalla !== 'podio' && this.modo !== 'reloj') this.pista.pinatas.forEach((q, i) => { const f = this.yo.pinatas[i]; if (f > 0.35) return; const e = this.pista.ruta.en(q.s, m1), x = e.x - e.tz * q.d, z = e.z + e.tx * q.d; if (Math.hypot(x - cam.x, z - cam.z) < 150) pon(P.pinata, x, e.y + 1.25 + Math.sin(T * 2 + i) * 0.05, z, 0, Math.atan2(e.tx, e.tz) + Math.sin(T * 1.6 + i * 1.7) * 0.5, Math.sin(T * 2.1 + i) * 0.07, f > 0 ? 1 - f / 0.35 : 1); });
		if (this.pantalla === 'podio') { const e = this.pista.ruta.en(16, m1), g = Math.atan2(e.tx, e.tz) + Math.PI; [0, -3.6, 3.6].forEach((d, i) => pon(P.cajones[i], e.x - e.tz * d, e.y, e.z + e.tx * d, 0, g, 0)); if (dt && Math.random() < 0.5) this.chispas.pon(e.x + rnd(9), e.y + 9, e.z + rnd(9), rnd(1.5), -1, rnd(1.5), 3.4, 0.11, Object.values(TONOS)[Math.floor(Math.random() * 5)], { cae: 1.2 }); }
		for (const q of c.objetos.cosas) {
			const x = mezclar(q.ax, q.x, this.k), y = mezclar(q.ay, q.y, this.k), z = mezclar(q.az, q.z, this.k), g = Math.atan2(q.x - q.ax, q.z - q.az);
			if (Math.hypot(x - cam.x, z - cam.z) > 160) continue;
			if (q.que === 'bola') { pon(P.bola, x, y, z, T * 13, g, 0); if (dt && Math.random() < 0.6) this.chispas.pon(x + rnd(0.3), y - 0.3, z + rnd(0.3), rnd(1), 0.5, rnd(1), 0.5, 0.13, Math.random() < 0.6 ? TONOS.rosa : TONOS.blanco, { cae: 3 }); }
			else if (q.que === 'concolon' || q.que === 'granos') pon(q.que === 'granos' ? P.granos : P.concolon, x, y, z, 0, q.id * 1.3, 0);
			else pon(Math.floor(T * 9) % 2 ? P.arriba : P.abajo, x, y, z, 0, g, 0, 1.35);
		}
		for (const q of c.carros) { const v = this.vistos[q.id]; if (!v) continue; if (q.sombrero && !(q.bus > 0)) for (let i = 0; i < q.sombrero; i++) pon(P.sombrero, v.x, v.y + 2.02 + i * 0.34 + Math.sin(T * 4) * 0.05, v.z, 0.08, T * 2.6 + i, 0, q.sombra < 2 && Math.sin(T * 24) > 0 ? 0.001 : 1.25); if (q.jala > 0) { const g = q.rumbo, fx = Math.sin(g), fz = Math.cos(g), D = 4.1; pon(P.remolcador, v.x + fx * D, v.y + 0.25 + Math.sin(T * 9) * 0.07, v.z + fz * D, Math.sin(T * 7) * 0.05, g, 0); if (dt) for (const k of [-1, 1]) this.chispas.pon(v.x + fx * D + fz * k * 0.8, v.y + 0.15, v.z + fz * D - fx * k * 0.8, fz * k * 4, 1.6, -fx * k * 4, 0.4, 0.14, Math.random() < 0.5 ? TONOS.blanco : TONOS.agua, { cae: 7 }); } if (q.vuela > 0 && !(q.bus > 0)) pon(P.paraguas, v.x, v.y + 1.5, v.z, Math.sin(T * 3) * 0.08, v.rumbo + Math.sin(T * 1.3) * 0.3, Math.sin(T * 2.3) * 0.1, Math.min(1, q.vuela * 3)); if (q.cangrejo > 0) pon(P.cangrejo, v.x + Math.sin(v.rumbo - v.cruce) * 0.42, v.y + 1.02 + Math.abs(Math.sin(T * 9)) * 0.08, v.z + Math.cos(v.rumbo - v.cruce) * 0.42, 0, v.rumbo - v.cruce + Math.PI + Math.sin(T * 13) * 0.3, 0, 1.15); if (q.mojado > 0) pon(P.nube, v.x, v.y + 4.1, v.z, 0, T * 0.4, 0, 1.1); }
		this.pintor.pintar({ camara: cam, t: this.reloj, figuras: this.vistos.filter((v, i) => !this.todos[i]?.fuera && (v.figura.alma ?? 0) < 1).map((v) => v.figura), mangos, agua: mezclar(this.pista.datos.agua[0], this.pista.datos.agua[1], c.cambio), cambio: c.cambio, carrera: c.t, aire: this.aire, tarde: this.tarde, faro: this.faro(), suelo: this.suelo, chispas: this.cola });
	}
	private faro() { const v = this.vistos[this.yo.id], g = v.rumbo - v.cruce; return { x: v.x, y: v.y + 1.1, z: v.z, dx: Math.sin(g), dz: Math.cos(g) }; }
	/** De día casi no se ven. Con la niebla marcan la orilla y, sobre todo, el sendero. */
	/** El humo de la pista, y la ceniza cuando el volcán está despierto. */
	private humear(cam: Camara) {
		const ch = this.chispas, t = this.tarde;
		if (this.aire.fuegos) this.cohetes(cam);
		for (const [x, y, z, gr] of this.humos) {
			if (gr > 5) { if (Math.hypot(x - cam.x, z - cam.z) < 90) for (let i = 0; i < 2; i++) { const a = gr - 10 + rnd(0.7), v = 7 + Math.random() * 4; ch.pon(x + rnd(1), y, z + rnd(1), Math.sin(a) * v, 5 + Math.random() * 2, Math.cos(a) * v, 1.5, 0.16, Math.random() < 0.5 ? TONOS.agua : TONOS.blanco, { cae: 9, a: 0.8 }); } continue; }
			if (!gr) { if (Math.random() < 0.12) ch.pon(x + rnd(5), y, z + rnd(5), rnd(0.5), 1.6, rnd(0.5), 4, 1.5, TONOS.blanco, { tipo: 1, crece: 2, a: 0.22 }); continue; }
			if (Math.random() < 0.1 + t * 0.3) ch.pon(x + rnd(6), y, z + rnd(6), 2 + rnd(2), 5 + t * 12, 2 + rnd(2), 6, 7 + t * 9, t > 0.3 ? TONOS.ceniza : TONOS.blanco, { tipo: 1, crece: 1.6, a: 0.32 + t * 0.4 });
			if (t > 0.25) for (let i = 0; i < 2; i++) if (Math.random() < t * 0.6) ch.pon(x + rnd(5), y, z + rnd(5), rnd(22), 16 + Math.random() * 20, rnd(22), 3.2, 0.9, Math.random() < 0.5 ? TONOS.naranja : TONOS.sol, { cae: 13 });
		}
		if (this.aire.ceniza && t > 0.15) for (let i = 0; i < 3; i++) if (Math.random() < t) { const a = Math.random() * 6.283, r = 4 + Math.random() * 22; ch.pon(cam.x + Math.cos(a) * r, cam.y + 2 + Math.random() * 7, cam.z + Math.sin(a) * r, 1 + rnd(1.4), -2.2, rnd(1.4), 3, 0.05 + Math.random() * 0.05, Math.random() < 0.06 ? TONOS.naranja : TONOS.copo, { a: 0.9 }); }
	}
	/** Fuegos artificiales a lo lejos; con el desfile en la calle, más, y papelillo. */
	private cohetes(cam: Camara) {
		const ch = this.chispas, t = this.tarde, L = Object.values(TONOS).slice(0, 5);
		if (Math.random() < 0.012 + t * 0.03) { const a = Math.atan2(cam.ax - cam.x, cam.az - cam.z) + rnd(1.3), r = 70 + Math.random() * 70, x = cam.x + Math.sin(a) * r, z = cam.z + Math.cos(a) * r, y = cam.y + 24 + Math.random() * 26, c = L[Math.floor(Math.random() * 5)], n = this.pintor.fino ? 46 : 24; for (let i = 0; i < n; i++) { const u = Math.random() * 6.283, w = Math.random() * 2 - 1, q = Math.sqrt(1 - w * w), v = 9 + Math.random() * 3; ch.pon(x, y, z, Math.cos(u) * q * v, w * v, Math.sin(u) * q * v, 1.5, 0.55, i % 5 ? c : TONOS.blanco, { cae: 3.4, tipo: 2 }); } }
		if (Math.random() < t * 0.9) { const a = Math.random() * 6.283, r = 3 + Math.random() * 16; ch.pon(cam.x + Math.cos(a) * r, cam.y + 5, cam.z + Math.sin(a) * r, rnd(1.5), -1.6, rnd(1.5), 3.4, 0.09, L[Math.floor(Math.random() * 5)]); }
	}
	private luciernagas(cam: Camara) {
		const t = this.reloj, brilla = (r: number, s: number, d: number, i: number, a: number) => {
			const e = this.pista.rutaDe(r).en(s, m1), u = i * 2.4, x = e.x - e.tz * d + Math.sin(t * 0.7 + u) * 0.8, y = e.y + 1.1 + Math.sin(t * 0.9 + u * 1.7) * 0.7 + (i % 3) * 0.5, z = e.z + e.tx * d + Math.cos(t * 0.6 + u) * 0.8, l = Math.hypot(x - cam.x, z - cam.z); if (l > 95 || l < 2) return;
			const k = a * (0.55 + 0.45 * Math.sin(t * 3 + u * 3)); this.chispas.pon(x, y, z, 0, 0, 0, 0.02, 0.09 + l * 0.0042, r ? TONOS.sol : TONOS.verde, { tipo: 2, a: k }); this.chispas.pon(x, y, z, 0, 0, 0, 0.02, 0.6 + l * 0.008, r ? TONOS.naranja : TONOS.verde, { tipo: 1, a: k * 0.34 });
		};
		const L = this.pista.largo, s0 = this.yo.ruta ? this.pista.aVuelta(1, this.yo.s) : this.yo.s, a = 0.25 + this.tarde * 0.75;
		for (let i = -2; i < 22; i++) { const s = (Math.floor(s0 / 5) + i) * 5; for (const k of [-1, 1]) brilla(0, ((s % L) + L) % L, k * (this.pista.ruta.en(s, m1).w + 3.6), (s / 5 | 0) * 2 + k + 1, a); }
		if (this.carrera.abierto) for (let i = 0; i * 4 < this.pista.atajo.largo; i++) for (const k of [-1, 1]) brilla(1, i * 4, k * 4.4, i * 2 + k + 1, 1);
	}
	private cada = 0; private reves = 0;
	/** Pasa a la interfaz lo que se ve, unas veinte veces por segundo. */
	private contar() {
		const c = this.carrera, q = this.yo, h = this.hud, enCarrera = this.pantalla === 'carrera';
		this.sonido.seguir(q.vel, !!q.derrape && !q.aire, q.quemando || q.empuje > 0, enCarrera);
		if (this.cada++ % 3) return;
		h.lugar = c.lugar(q.id); h.total = c.carros.length; h.vuelta = c.vuelta(q); h.vueltas = c.vueltas; h.t = q.llego || Math.max(0, c.t); h.tanque = q.tanque; h.vel = Math.round(Math.abs(q.vel) * 4.6); h.quemando = q.quemando; h.nivel = q.nivel; h.abierto = c.abierto; h.atajo = q.ruta === 1; h.sale = c.elimina && c.t >= 0 && !c.fin ? Math.max(0, Math.ceil(c.corte - c.t)) : 0; if (this.vigia) h.hace = this.vigia.va; if (this.clase) { h.paso = Math.min(this.clase.paso, PASOS.length - 1); h.hace = this.clase.va; h.bien = this.clase.bien > 0 || this.clase.lista; }
		const dib = (n: number) => (n === O.propio ? this.pista.datos.propio.dibujo : n); if (h.bolsa.length !== q.bolsa.length || h.bolsa.some((v, i) => v !== dib(q.bolsa[i]))) h.bolsa = q.bolsa.map(dib); h.rueda = q.rueda > 0 ? 1 + dib(Math.floor(this.reloj * 11) % 8) : 0; h.frutas = q.frutas; h.bus = q.bus; h.mojado = q.mojado > 0; h.sombrero = q.sombrero; h.luna = q.luna;
		if (h.dice && this.reloj > this.diceHasta) h.dice = '';
		h.cuenta = c.t < 0 ? Math.min(3, Math.ceil(-c.t)) : this.reloj - this.desdeCuenta < 0.9 && !q.llego ? -1 : 0;
		if (h.aviso && this.reloj > this.avisoHasta) h.aviso = '';
		this.aconsejar();
		const e = this.pista.rutaDe(q.ruta).en(q.s, m1), mal = Math.sin(q.rumbo) * e.tx + Math.cos(q.rumbo) * e.tz < -0.35 && q.vel > 4; this.reves = mal ? this.reves + 1 : 0; h.alReves = this.reves > 14;
		this.puntos = this.todos.filter((k) => !k.fuera && (k.quien !== 'bot' || !this.almas.includes(k) || !k.llego)).map((k) => ({ x: k.x, z: k.z, c: PILOTOS[k.piloto].color, yo: k === q }));
	}
}
/** Alto de los cajones del podio. */
const CAJON = [1.7, 1.1, 0.7];
interface Foto { x: number; y: number; z: number; rumbo: number; cruce: number }
const PU: Punto = { x: 0, y: 0, z: 0, rumbo: 0, cruce: 0, sol: false };
const foto = (c: Carro): Foto => ({ x: c.x, y: c.y, z: c.z, rumbo: c.rumbo, cruce: c.cruce }), rnd = (a: number) => (Math.random() - 0.5) * 2 * a;
