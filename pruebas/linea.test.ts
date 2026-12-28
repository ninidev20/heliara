// Carreras en línea de verdad: un servidor con WebSocket y varios clientes que corren con el mismo código del juego.
import { afterAll, expect, test } from 'bun:test';
import { Bot } from '../src/nucleo/bot';
import { DT } from '../src/nucleo/carro';
import { Carrera, type Inscrito } from '../src/nucleo/carrera';
import { pistaDe } from '../src/nucleo/mapas';
import { apodo, estadoDe, escribir, LARGO_ESTADO, leer, VERSION } from '../src/red/cable';
import { Linea, porCable } from '../src/red/linea';
import { abrir } from '../servidor/local';
import { Sala } from '../servidor/sala';
import { Vestibulo } from '../servidor/vestibulo';

const pista = pistaDe('costa'), srv = abrir(0, 2), url = `ws://localhost:${srv.puerto}/heliara/linea/`, duerme = (ms: number) => new Promise((r) => setTimeout(r, ms));
afterAll(() => srv.cerrar());
/** Una persona simulada: recibe la parrilla, corre en su propia pantalla y manda su carro. */
class Cliente {
	c: Carrera | null = null; en = ''; yo = -1; l: Linea; fin = false; usos = 0; golpes = 0; sueltas = 0; cerro = ''; peor = 0; private r: ReturnType<typeof setInterval> | null = null; private b = new Bot(Math.random() * 1e6, 'picante', 0);
	constructor(a: string, nombre: string, base = url, readonly mapa = 'costa') { this.l = new Linea(porCable(base + a), { nombre, piloto: 0, modelo: 0, pintura: 0, mapa }, { sala: () => {}, larga: (p: Inscrito[], s, tu, t, v, mapa) => { this.fin = false; this.en = mapa; this.c = new Carrera(pistaDe(mapa), p, s, 'normal', v); this.c.t = t; this.yo = tu; this.andar(); }, fin: () => { this.fin = true; this.parar(); }, cierra: (p) => { this.cerro = p; this.parar(); } }); }
	private andar() { let a = performance.now(), debe = 0; this.parar(); this.r = setInterval(() => { const t = performance.now(); debe += (t - a) / 1000; a = t; while (debe > DT) { debe -= DT; this.tic(); } }, 16); }
	private tic() { const c = this.c!, yo = c.carros[this.yo]; const antes = c.carros.map((q) => [q.x, q.z]); this.l.antes(c, DT); c.avanzar(DT, new Map([[this.yo, this.b.decidir(c.pista, yo, c.carros, 0, c.abierto, DT, c)]])); for (const q of c.carros) for (const e of q.sucesos) { if (e.que === 'usa') this.usos++; if (e.que === 'trompo' || e.que === 'pegado') this.golpes++; } this.sueltas = Math.max(this.sueltas, c.objetos.cosas.length); yo.ritmo = 1; if (c.t > 1) c.carros.forEach((q, i) => { if (i !== this.yo) this.peor = Math.max(this.peor, Math.hypot(q.x - antes[i][0], q.z - antes[i][1])); }); this.l.despues(c, yo); }
	parar() { if (this.r) clearInterval(this.r); this.r = null; }
	irse() { this.parar(); this.l.cerrar(); }
}

test('un estado sobrevive el viaje', () => { const c = new Carrera(pista, [{ nombre: 'a', piloto: 0, modelo: 0, quien: 'tu' }], 1).carros[0]; Object.assign(c, { vel: 21.5, cruce: -0.4, derrape: -1, nivel: 2, quemando: true, rumbo: -2.1 }); const b = new ArrayBuffer(LARGO_ESTADO); escribir(new DataView(b), 0, estadoDe(c, 12.5)); const e = leer(new DataView(b), 0); expect(e.t).toBe(12.5); expect(e.x).toBeCloseTo(c.x, 3); expect(e.rumbo).toBeCloseTo(-2.1, 3); expect(e.vel).toBeCloseTo(21.5, 2); expect([e.derrape, e.nivel, e.fuego]).toEqual([-1, 2, true]); });
test('los nombres se limpian', () => { expect(apodo('  <b>Ñoño</b>  ')).toBe('bÑoñob'); expect(apodo('x'.repeat(99)).length).toBe(14); expect(apodo(5)).toBe(''); });
test('el vestíbulo junta a la gente en la sala más llena y nunca pasa del cupo', () => { let t = 0; const v = new Vestibulo(() => t), l = Array.from({ length: 7 }, () => v.buscar()); expect(new Set(l.slice(0, 6)).size).toBe(1); expect(l[6]).not.toBe(l[0]); v.cuenta(l[0], 2, true); expect(v.buscar()).toBe(l[0]); v.cuenta(l[0], 3, false); expect(v.buscar()).not.toBe(l[0]); t = 200_000; const n = v.buscar(); expect([l[0], l[6]]).not.toContain(n); });
test('la sala no le cree a quien se teletransporta ni a la basura', () => {
	const s = new Sala('ABCDE', true, 5), p = s.entrar(() => {}, () => {}); s.llega(p, JSON.stringify({ que: 'hola', v: VERSION, nombre: 'Tramposo', piloto: 0, modelo: 0 })); s.llega(p, '{"que":"empezar"}'); expect(s.carrera).not.toBeNull();
	for (let i = 0; i < 150; i++) s.pasar(1 / 30); const c = s.carrera!.carros[p.puesto], x = c.x, m = pista.ruta.en(400), b = new ArrayBuffer(LARGO_ESTADO); escribir(new DataView(b), 0, { ...estadoDe(c, s.carrera!.t), x: m.x, z: m.z }); s.llega(p, b); expect(c.x).toBe(x);
	s.llega(p, new ArrayBuffer(3)); s.llega(p, '{'); s.llega(p, 'null'); escribir(new DataView(b), 0, { ...estadoDe(c, 5), x: NaN }); s.llega(p, b); expect(Number.isFinite(c.x)).toBe(true);
});
test('la sala baja la marea solo a quien está junto al arco, y no dos veces seguidas', () => {
	const s = new Sala('ABCDE', true, 5), oye: string[] = [], p = s.entrar((d) => { if (typeof d === 'string') oye.push(d); }, () => {}); s.llega(p, JSON.stringify({ que: 'hola', v: VERSION, nombre: 'Luna', piloto: 2, modelo: 4, pintura: 99 })); expect(p.pintura).toBe(0); s.llega(p, '{"que":"empezar"}');
	for (let i = 0; i < 400; i++) s.pasar(1 / 30); const r = s.carrera!, c = r.carros[p.puesto], marea = '{"que":"marea"}'; expect(c.modelo).toBe(4);
	c.s = 10; r.abierto = false; r.cerrara = -1; s.llega(p, marea); expect(r.abierto).toBe(false);
	c.s = pista.luna; s.llega(p, marea); expect(r.abierto).toBe(true); s.pasar(1 / 30); expect(oye.some((m) => m.includes('"marea",1'))).toBe(true); r.abierto = false; r.cerrara = -1; s.llega(p, marea); expect(r.abierto).toBe(false);
});
test('amigos por código: carrera completa, uno se va a la mitad, revancha', async () => {
	const a = new Cliente('nueva', 'Ana', url, 'selva'); await duerme(200); expect(a.l.codigo).toHaveLength(5);
	const b = new Cliente(`sala/${a.l.codigo}`, 'Beto'), c = new Cliente(`sala/${a.l.codigo}`, 'Ana'), nadie = new Cliente('sala/ZZZZZ', 'Nadie'); await duerme(250);
	expect(nadie.cerro).toBe('no-hay'); expect(a.l.gente.length).toBe(3); expect(new Set(a.l.gente.map((g) => g.nombre)).size).toBe(3);
	b.l.empezar(); await duerme(120); expect(b.c).toBeNull(); a.l.empezar(); await duerme(9000);
	expect([a, b, c].every((q) => q.c && q.c.carros.length === 6 && q.en === 'selva')).toBe(true);
	// Los tres ven lo mismo: el carro de Beto está casi en el mismo lugar en todas las pantallas.
	const en = (q: Cliente) => q.c!.carros[b.yo].prog; expect(Math.abs(en(a) - en(b))).toBeLessThan(9); expect(Math.abs(en(a) - en(c))).toBeLessThan(6);
	// Los objetos también: los tres saben qué lleva cada quien.
	const lleva = (q: Cliente) => q.c!.carros.map((k) => k.bolsa.join('')).join('|'); let iguales = 0; for (let i = 0; i < 20; i++) { await duerme(100); if (lleva(a) === lleva(b) && lleva(a) === lleva(c)) iguales++; } expect(iguales).toBeGreaterThan(16);
	c.irse(); await duerme(400); expect(a.l.gente.length).toBe(2);
	const t0 = performance.now(); while (!(a.fin && b.fin) && performance.now() - t0 < 110_000) await duerme(250);
	expect(a.fin && b.fin).toBe(true); expect(a.l.tabla).toEqual(b.l.tabla); expect(a.l.tabla.length).toBe(6);
	console.log('objetos usados', a.usos, b.usos, '· golpes', a.golpes, b.golpes, '· sueltos a la vez', a.sueltas); expect(a.usos).toBeGreaterThan(12); expect(Math.abs(a.usos - b.usos)).toBeLessThan(3); expect(a.golpes).toBeGreaterThan(2); expect(Math.abs(a.golpes - b.golpes)).toBeLessThan(3); expect(a.sueltas).toBeGreaterThan(1);
	console.log('llegada', a.l.tabla.map((q) => q.t.toFixed(1)).join(' '), '· mayor salto de un rival en un tic', Math.max(a.peor, b.peor).toFixed(2), 'm · ping', (a.l.ping * 1000).toFixed(1), 'ms');
	const mio = a.c!.carros[a.yo].llego, suyo = a.l.tabla.find((q) => q.i === a.yo)!.t; expect(Math.abs(mio - suyo)).toBeLessThan(0.3); expect(Math.max(a.peor, b.peor)).toBeLessThan(2.2);
	a.l.empezar(); await duerme(500); expect(a.fin).toBe(false); expect(a.c!.t).toBeLessThan(0); a.irse(); b.irse();
}, 140_000);
test('desconocidos: caen juntos, arranca sola y se completa con rivales', async () => { const l = [new Cliente('azar', 'Uno'), new Cliente('azar', 'Dos')]; await duerme(400); expect(l[0].l.codigo).toBe(l[1].l.codigo); expect(l[0].l.en).toBeLessThanOrEqual(10); const t0 = performance.now(); while (!l.every((q) => q.c) && performance.now() - t0 < 14_000) await duerme(100); expect(l.every((q) => q.c!.carros.length === 6)).toBe(true); const tarde = new Cliente('azar', 'Tarde'); await duerme(300); expect(tarde.l.codigo).not.toBe(l[0].l.codigo); for (const q of [...l, tarde]) q.irse(); }, 30_000);
