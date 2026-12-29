// Cómo se maneja. Las mismas reglas para ti, para los rivales y para el servidor.
// El carro avanza hacia `rumbo`; al derrapar, lo que se cruza es la carrocería (`cruce`).
import { corto, hacia, topar } from './azar';
import { ARCEN, type Muestra, type Pista } from './pista';
import { CARROS } from './pilotos';

export const DT = 1 / 60;
export const MANEJO = {
	maxima: 26, acelera: 13, frena: 30, reversa: 7, roce: 6,
	gira: 1.62, /** Derrape: lo que dobla solo y lo que le suma o quita el timón. */ derrapa: 0.98, ajusta: 0.86,
	/** Segundos de derrape para cada nivel, y lo que regala cada uno: empujón y tanque. */
	niveles: [0.5, 1.15, 2], empujon: [0.5, 0.95, 1.5], llena: [0.13, 0.26, 0.42], /** Lo que crece la luna con cada nivel. */ luna: [0.05, 0.12, 0.25],
	quema: 0.4, turbo: 1.32, gravedad: 30, brinco: 3.1,
	/** Objetos: tope de bus, pegado al concolón y bajo el aguacero. */
	bus: 1.4, pega: 0.5, jala: 1.46, moja: 0.86, /** Planeando con el paraguas: qué tan alto y qué tan rápido. */ plan: 2.7, planea: 1.14,
	/** En lo mojado: cuánto le hace caso al timón, cuánto dobla y qué tan rápido carga el derrape. */
	resbala: 0.5, abre: 0.88, chapotea: 1.35
} as const;
/** Lo que pide quien maneja. */
export interface Mando { acelera: number; gira: number; derrapa: boolean; turbo: boolean; /** Usar el objeto, y si va para el otro lado. */ usa?: boolean; atras?: boolean }
export const QUIETO: Mando = { acelera: 0, gira: 0, derrapa: false, turbo: false };
export type Suceso = 'brinco' | 'nivel' | 'empujon' | 'turbo' | 'muro' | 'choque' | 'cae' | 'pirueta' | 'mango' | 'acelerador' | 'vuelta' | 'meta' | 'vacio' | 'atajo'
	| 'rompe' | 'pinata' | 'objeto' | 'fruta' | 'usa' | 'trompo' | 'pegado' | 'mojado' | 'tapa' | 'robado' | 'diste' | 'robo' | 'llena' | 'marea' | 'cangrejo' | 'vuela' | 'patina' | 'jala' | 'jalado' | 'cajon' | 'culeco' | 'chorro' | 'fuera';

export interface Carro {
	id: number; nombre: string; piloto: number; modelo: number;
	/** A quien lo maneja una persona, un bot, o llega por la red. */
	quien: 'tu' | 'bot' | 'red';
	x: number; y: number; z: number; rumbo: number; vel: number;
	/** Empujón de lado por un golpe. */
	lado: number; vy: number; aire: number;
	/** El timón, ya suavizado, y cuánto va cruzada la carrocería. */
	timon: number; cruce: number;
	/** -1 izquierda, 1 derecha, 0 si no derrapa. */
	derrape: number; carga: number; nivel: number; pedido: boolean;
	tanque: number; /** De nueva (0) a llena (1): crece derrapando. */ luna: number; /** Segundos de empujón que le quedan. */ empuje: number; quemando: boolean;
	pirueta: number; rebufo: number; torpe: number;
	/** Ajuste de tope: dificultad y ayuda a quien va atrás. */
	ritmo: number;
	ruta: number; s: number; d: number;
	/** Metros corridos desde la meta; antes de cruzarla la primera vez es negativo. */
	prog: number;
	llego: number; /** Mejor vuelta y cuándo empezó esta. */ mejor: number; desde: number; vueltas: number;
	mangos: Float32Array;
	/** Objetos: segundos para que cada piñata vuelva a salirle, lo que lleva, los mangos juntados y lo que falta para saber qué le tocó. */
	pinatas: Float32Array; bolsa: number[]; frutas: number; rueda: number;
	/** Segundos que le quedan de cada efecto. `sombrero` cuenta golpes; `sombra`, cuánto le dura. */
	trompo: number; pegado: number; mojado: number; bus: number; /** Con un cangrejo en el volante. */ cangrejo: number; /** Colgado del paraguas. */ vuela: number; /** Sobre los granos de café. */ patina: number; /** Lo va jalando un remolcador. */ jala: number; /** En eliminación: en qué lugar quedó al salir. Cero si sigue. */ fuera: number; sombrero: number; sombra: number; calma: number; /** Mientras dure, los rivales del juego no le apuntan. */ tregua: number;
	/** Si ya tenía pedido usar en el tic anterior. */
	usaba: boolean;
	sucesos: { que: Suceso; n: number }[];
}
export function carroNuevo(id: number, nombre: string, piloto: number, modelo: number, quien: Carro['quien'], mangos: number, pinatas = 0): Carro {
	return { id, nombre, piloto, modelo, quien, x: 0, y: 0, z: 0, rumbo: 0, vel: 0, lado: 0, vy: 0, aire: 0, timon: 0, cruce: 0, derrape: 0, carga: 0, nivel: 0, pedido: false, tanque: maneraDe(modelo).tanque, luna: 0, empuje: 0, quemando: false, pirueta: 0, rebufo: 0, torpe: 0, ritmo: 1, ruta: 0, s: 0, d: 0, prog: 0, llego: 0, mejor: 0, desde: 0, vueltas: 0, mangos: new Float32Array(mangos), pinatas: new Float32Array(pinatas), bolsa: [], frutas: 0, rueda: 0, trompo: 0, pegado: 0, mojado: 0, bus: 0, cangrejo: 0, vuela: 0, patina: 0, jala: 0, fuera: 0, sombrero: 0, sombra: 0, calma: 0, tregua: 0, usaba: false, sucesos: [] };
}
/** Las cualidades del carro que lleva. */
export const maneraDe = (modelo: number) => (CARROS[modelo] ?? CARROS[0]).m;
const M: Muestra = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 };
/** Pone el carro en un punto de la vuelta, mirando hacia adelante. */
export function poner(p: Pista, c: Carro, s: number, d: number) {
	const r = p.ruta, m = r.en(s, M);
	c.ruta = 0; c.s = ((s % r.largo) + r.largo) % r.largo; c.d = d;
	c.x = m.x - m.tz * d; c.z = m.z + m.tx * d; c.y = p.alto(0, c.s, d); c.rumbo = Math.atan2(m.tx, m.tz);
	c.vel = c.lado = c.vy = c.aire = c.timon = c.cruce = c.derrape = c.carga = c.nivel = c.empuje = c.pirueta = c.torpe = 0; c.quemando = false;
}
/** Averigua en qué parte de la pista va y cuánto avanzó. Escoge solo entre la vuelta y el atajo. */
export function ubicar(p: Pista, c: Carro, abierto: boolean) {
	const antes = p.aVuelta(c.ruta, c.s), L = p.largo;
	let q = p.rutaDe(c.ruta).cerca(c.x, c.z, c.s);
	if (abierto || c.ruta) {
		const s = c.ruta ? p.aVuelta(1, q.s) : q.s, zona = s > p.sale - 12 && s < p.vuelve + 12;
		if (zona) {
			const otra = 1 - c.ruta, o = p.rutaDe(otra), e = o.cerca(c.x, c.z), W = (r: number, s: number) => p.rutaDe(r).en(s, M).w;
			const punta = otra ? e.s > 1 && e.s < o.largo - 1 : true;
			// Se cambia de camino solo cuando el otro le queda claramente mejor.
			if (punta && Math.abs(p.aVuelta(otra, e.s) - s) < 60 && Math.abs(e.d) - W(otra, e.s) < Math.abs(q.d) - W(c.ruta, q.s) - 0.4) { c.ruta = otra; q = e; if (otra) c.sucesos.push({ que: 'atajo', n: 0 }); }
			else if (c.ruta && (q.s >= o.largo * 9 || q.s >= p.atajo.largo - 0.5 || q.s <= 0.5)) { c.ruta = 0; q = p.ruta.cerca(c.x, c.z, p.aVuelta(1, q.s)); }
		}
	}
	c.s = q.s; c.d = q.d;
	let a = p.aVuelta(c.ruta, c.s) - antes;
	if (a > L / 2) a -= L; else if (a < -L / 2) a += L;
	c.prog += a;
}
/** Hasta dónde se puede ir de lado antes del borde. Donde el atajo está abierto no hay borde de ese lado. */
export function limites(p: Pista, c: Carro, abierto: boolean): [number, number] {
	const w = p.rutaDe(c.ruta).en(c.s, M).w;
	if (c.ruta) { const l = p.atajo.largo; return c.s < 14 || c.s > l - 14 ? [-99, 99] : [-w - 2, w + 2]; }
	const lim = w + ARCEN - 1;
	if (abierto && ((c.s > p.sale - 8 && c.s < p.sale + 14) || (c.s > p.vuelve - 22 && c.s < p.vuelve + 6))) return [-99, lim];
	return [-lim, lim];
}
export function empujar(c: Carro, n: number, k = 1) { c.empuje = Math.max(c.empuje, MANEJO.empujon[n] * k); }

/** Un tic de manejo. */
export function manejar(p: Pista, c: Carro, m: Mando, dt: number, abierto: boolean) {
	const J = MANEJO, K = maneraDe(c.modelo), dice = (que: Suceso, n = 0) => c.sucesos.push({ que, n });
	const loco = c.trompo > 0, bus = c.bus > 0, plan = c.vuela > 0 && !bus, g = topar(topar(m.gira, -1, 1) * (c.cangrejo > 0 ? 0.62 : 1) + (c.cangrejo > 0 ? Math.sin(c.cangrejo * 6.5) * 0.6 : 0) + (c.patina > 0 ? Math.sin(c.patina * 9) * 0.7 : 0), -1, 1) * (loco ? 0.2 : 1), ac = loco ? 0 : topar(m.acelera, -1, 1), v0 = c.vel, volando = c.aire > 0 && !plan, moja = !c.ruta && !c.aire && (c.patina > 0 || (abierto && !!p.datos.ceniza) || !!p.ruta.tramo[p.ruta.i(Math.round(c.s / p.ruta.paso))].moja);
	c.timon = hacia(c.timon, g, (Math.abs(g) < Math.abs(c.timon) ? 16 : 11) * (moja ? J.resbala : 1), dt);
	const w = p.rutaDe(c.ruta).en(c.s, M).w, fuera = Math.abs(c.d) > w + 0.4, rapido = Math.abs(v0) / J.maxima;

	// Derrape: empieza al pedirlo mientras se dobla y termina al soltarlo.
	const puede = !loco && !bus && !plan && c.pegado <= 0 && c.patina <= 0, nuevo = m.derrapa && !c.pedido && puede;
	if (nuevo && c.aire > 0.12 && !c.pirueta && c.vy > -9) { c.pirueta = 0.01; dice('pirueta'); }
	if (nuevo && !volando && v0 > 9) { c.vy = J.brinco; c.aire = 0.001; dice('brinco'); }
	c.pedido = m.derrapa;
	if (m.derrapa && puede && !c.derrape && v0 > 9 && Math.abs(c.timon) > 0.22 && c.aire < 0.3 && c.torpe <= 0) { c.derrape = Math.sign(c.timon); c.carga = 0; c.nivel = 0; }
	if (c.derrape) {
		if (!m.derrapa || c.vel < 7) {
			if (c.nivel && c.vel >= 7) {
				empujar(c, c.nivel - 1, K.empuje); c.tanque = Math.min(1, c.tanque + J.llena[c.nivel - 1]); dice('empujon', c.nivel);
				if (c.luna < 1) { c.luna = Math.min(1, c.luna + J.luna[c.nivel - 1] * (p.datos.crece ?? 1)); if (c.luna > 0.995) { c.luna = 1; dice('llena'); } }
			}
			c.derrape = 0; c.carga = 0; c.nivel = 0;
		} else if (!volando) {
			c.carga += dt * K.carga * (moja ? J.chapotea : 1) * (0.7 + 0.65 * Math.max(0, c.timon * c.derrape));
			if (c.nivel < 3 && c.carga >= J.niveles[c.nivel]) { c.nivel++; dice('nivel', c.nivel); }
		}
	}
	// Turbo del tanque: se quema mientras se deja puesto.
	if (m.turbo && (c.quemando ? c.tanque > 0 : c.tanque > 0.1) && c.torpe <= 0 && !loco && !bus) {
		if (!c.quemando) dice('turbo');
		c.quemando = true; c.tanque = Math.max(0, c.tanque - J.quema * dt);
	} else { if (c.quemando && c.tanque <= 0) dice('vacio'); c.quemando = false; }
	c.empuje = Math.max(0, c.empuje - dt);
	c.torpe = Math.max(0, c.torpe - dt);
	const fuerte = (c.quemando || c.empuje > 0 || c.jala > 0 || bus) && !loco;

	// Velocidad.
	let tope = J.maxima * K.tope * c.ritmo * (bus ? J.bus : c.jala > 0 ? J.jala : fuerte ? J.turbo : 1) * (plan ? J.planea : 1) * (c.pegado > 0 ? J.pega : 1) * (c.mojado > 0 && !bus ? J.moja : 1) * (c.derrape ? 0.975 : 1) * (1 + 0.09 * c.rebufo);
	if (fuera && !volando && !bus && !plan) tope *= fuerte ? Math.max(0.85, K.tierra) : K.tierra;
	if (!volando) {
		if (ac > 0 || fuerte) { const t = tope * (fuerte ? 1 : ac); if (c.vel < t) c.vel = Math.min(t, c.vel + Math.min(J.acelera * K.acelera, (t - c.vel) * 1.7 + 0.8) * (fuerte ? 2.7 : 1) * dt); }
		else if (ac < 0) c.vel = Math.max(-J.reversa, c.vel - (c.vel > 0.5 ? J.frena : J.acelera) * -ac * dt);
		else c.vel -= Math.sign(c.vel) * Math.min(Math.abs(c.vel), J.roce * dt);
		if (c.vel > tope) c.vel = Math.max(tope, c.vel - (fuera || c.pegado > 0 ? 30 : 11) * dt);
	}
	// Dirección.
	const agarre = Math.min(1, Math.abs(c.vel) / 6) * (1 - 0.3 * Math.min(1, rapido)) * (volando ? 0.35 : 1);
	const giro = c.derrape ? c.derrape * J.derrapa + c.timon * J.ajusta * K.gira : c.timon * J.gira * K.gira * agarre * (moja ? J.abre : 1) * Math.sign(c.vel || 1);
	c.rumbo = corto(c.rumbo - giro * dt);
	c.cruce = hacia(c.cruce, c.derrape ? c.derrape * (0.42 + 0.2 * c.timon * c.derrape) : c.timon * 0.09 * Math.min(1, rapido), c.derrape ? 9 : 7, dt);
	c.lado = hacia(c.lado, 0, 6, dt);
	const fx = Math.sin(c.rumbo), fz = Math.cos(c.rumbo);
	c.x += (fx * c.vel - fz * c.lado) * dt;
	c.z += (fz * c.vel + fx * c.lado) * dt;
	const y0 = p.alto(c.ruta, c.s, c.d);
	ubicar(p, c, abierto);

	// Bordes: se resbala a lo largo, nunca se queda pegado.
	const [a, b] = limites(p, c, abierto);
	if (c.d < a || c.d > b) {
		const borde = c.d < a ? a : b, pasa = Math.abs(c.d - borde), l = pasa > 0.55 ? c.d - Math.sign(c.d) * 0.32 : borde, /* Entre dos caminos se vuelve de a poco, sin saltos. */ e = p.rutaDe(c.ruta).en(c.s, M), n = Math.sign(c.d);
		c.x = e.x - e.tz * l; c.z = e.z + e.tx * l;
		const r = corto(Math.atan2(e.tx, e.tz) - c.rumbo), va = Math.sin(r) * n; // Positivo si va contra el borde.
		c.d = l;
		if (va > 0.02 && c.vel > 0) {
			const duro = va * c.vel;
			c.vel *= 1 - Math.min(0.6, va * 0.75);
			c.rumbo = corto(c.rumbo + Math.sin(r) * Math.min(1, 0.35 + va));
			c.lado = -n * Math.min(5, 1.5 + duro * 0.25);
			if (duro > 5) { c.derrape = 0; c.carga = 0; c.nivel = 0; dice('muro', duro); }
		} else if (c.vel < 0) c.vel *= 0.9;
	}
	// Altura.
	const y = p.alto(c.ruta, c.s, c.d);
	if (plan) { c.y = hacia(c.y, y + J.plan, 5, dt); c.vy = 0; c.aire = 0.5; c.pirueta = 0; }
	else if (c.aire > 0) {
		c.vy -= J.gravedad * dt; c.y += c.vy * dt; c.aire += dt;
		if (c.pirueta) c.pirueta = Math.min(1, c.pirueta + dt * 2.6);
		if (c.y <= y) { if (c.pirueta > 0.4) empujar(c, 1); if (c.aire > 0.3) dice('cae', c.aire); c.y = y; c.vy = 0; c.aire = 0; c.pirueta = 0; }
	} else {
		const baja = (y - y0) / dt;
		// Si el suelo se va de golpe (la punta de la rampa), se vuela con lo que se traía subiendo.
		if (y0 - y > 0.45) { c.aire = 0.001; c.vy = Math.max(6.5, Math.min(11, Math.abs(c.vel) * 0.31)); c.y = y0; } else { c.y = y; c.vy = topar(baja, -4, 4); }
		c.vy = c.aire ? c.vy : 0;
	}
}
/** Dos carros no caben en el mismo lugar. Quien llega por la red no se mueve de aquí: se mueve allá. */
export function chocar(a: Carro, b: Carro): number {
	const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), R = a.bus > 0 || b.bus > 0 ? 2.7 : 2.05;
	if (l >= R || Math.abs(a.y - b.y) > 1.5) return 0;
	const nx = l > 0.01 ? dx / l : 1, nz = l > 0.01 ? dz / l : 0, sobra = R - l;
	const vx = (c: Carro) => Math.sin(c.rumbo) * c.vel - Math.cos(c.rumbo) * c.lado, vz = (c: Carro) => Math.cos(c.rumbo) * c.vel + Math.sin(c.rumbo) * c.lado;
	const cierre = (vx(a) - vx(b)) * nx + (vz(a) - vz(b)) * nz, fuerza = Math.max(0, cierre) * 0.55 + 1.6;
	const mueve = (c: Carro, o: Carro, s: number, parte: number, ventaja: number) => {
		c.x += nx * s * sobra * parte; c.z += nz * s * sobra * parte;
		const lado = (-Math.cos(c.rumbo) * nx + Math.sin(c.rumbo) * nz) * s, frente = (Math.sin(c.rumbo) * nx + Math.cos(c.rumbo) * nz) * s;
		c.lado = topar(c.lado + lado * fuerza * ventaja, -8, 8); c.vel += topar(frente * fuerza * 0.5 * ventaja, -4, 2);
		// Contra uno parado, de frente y sin espacio, se resbala por el lado que tenga más cerca: nadie se queda trancado en la salida.
		if (frente < -0.7 && Math.abs(o.vel) < 3 && Math.abs(c.vel) < 14) c.lado = topar(c.lado + (Math.abs(lado) > 0.02 ? Math.sign(lado) : c.d > 0 ? -1 : 1) * 2.2, -5, 5);
	};
	const fa = a.quemando || a.empuje > 0 || a.bus > 0, fb = b.quemando || b.empuje > 0 || b.bus > 0, ra = a.quien === 'red', rb = b.quien === 'red';
	// El pesado se mueve menos y mueve más.
	const pa = Math.sqrt(maneraDe(b.modelo).peso / maneraDe(a.modelo).peso);
	if (!ra) mueve(a, b, -1, rb ? 1 : 0.5, a.bus > 0 ? 0.05 : (fa && !fb ? 0.4 : fb && !fa ? 1.5 : 1) * pa);
	if (!rb) mueve(b, a, 1, ra ? 1 : 0.5, b.bus > 0 ? 0.05 : (fb && !fa ? 0.4 : fa && !fb ? 1.5 : 1) / pa);
	return Math.max(0.1, cierre);
}
