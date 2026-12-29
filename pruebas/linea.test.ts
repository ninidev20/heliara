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
	console.log('objetos usados', a.usos, b.usos, '· golpes', a.golpes, b.golpes, '· sueltos a la vez', a.sueltas); expect(a.usos).toBeGreaterThan(12); expect(Math.abs(a.usos - b.usos)).toBeLessThan(3); /* Cuántos golpes y cosas sueltas hay en una sola carrera es suerte: aquí importa que los dos vean los mismos, y cuántos salen lo mide `objetos.test.ts`. */ expect(a.golpes).toBeGreaterThan(0); expect(Math.abs(a.golpes - b.golpes)).toBeLessThan(3); expect(a.sueltas).toBeGreaterThan(0);
	console.log('llegada', a.l.tabla.map((q) => q.t.toFixed(1)).join(' '), '· mayor salto de un rival en un tic', Math.max(a.peor, b.peor).toFixed(2), 'm · ping', (a.l.ping * 1000).toFixed(1), 'ms');
	const mio = a.c!.carros[a.yo].llego, suyo = a.l.tabla.find((q) => q.i === a.yo)!.t; expect(Math.abs(mio - suyo)).toBeLessThan(0.3); expect(Math.max(a.peor, b.peor)).toBeLessThan(2.2);
	a.l.empezar(); await duerme(500); expect(a.fin).toBe(false); expect(a.c!.t).toBeLessThan(0); a.irse(); b.irse();
}, 140_000);
test('desconocidos: caen juntos, arranca sola y se completa con rivales', async () => { const l = [new Cliente('azar', 'Uno'), new Cliente('azar', 'Dos')]; await duerme(400); expect(l[0].l.codigo).toBe(l[1].l.codigo); expect(l[0].l.en).toBeLessThanOrEqual(10); const t0 = performance.now(); while (!l.every((q) => q.c) && performance.now() - t0 < 14_000) await duerme(100); expect(l.every((q) => q.c!.carros.length === 6)).toBe(true); const tarde = new Cliente('azar', 'Tarde'); await duerme(300); expect(tarde.l.codigo).not.toBe(l[0].l.codigo); for (const q of [...l, tarde]) q.irse(); }, 30_000);
/** Una sala en memoria, sin red: lo que se le dice a cada quien queda en su lista. */
function enSala(privada: boolean, semilla = 5) {
	const s = new Sala('ABCDE', privada, semilla), une = (nombre: string, llave?: string) => { const oye: any[] = [], p = s.entrar((d) => { if (typeof d === 'string') oye.push(JSON.parse(d)); }, () => {}); s.llega(p, JSON.stringify({ que: 'hola', v: VERSION, nombre, piloto: 0, modelo: 0, mapa: 'selva', llave })); return { p, oye, di: (m: object) => s.llega(p, JSON.stringify(m)), u: (q: string) => oye.filter((m) => m.que === q).at(-1) }; };
	return { s, une, pasa: (t: number) => { for (let i = 0; i < t * 30; i++) s.pasar(1 / 30); } };
}
test('se vota la pista: gana la más votada, y sin votos corre la de quien abrió la sala', () => {
	const { s, une } = enSala(true), a = une('Ana'), b = une('Beto'), c = une('Caro'); expect(a.u('sala').opciones.length).toBe(6); const n = (m: string) => a.u('sala').opciones.indexOf(m);
	a.di({ que: 'voto', n: n('costa') }); b.di({ que: 'voto', n: n('ciudad') }); c.di({ que: 'voto', n: n('ciudad') }); c.di({ que: 'voto', n: 77 }); expect(a.u('sala').gente.map((g: any) => g.voto)).toEqual([n('costa'), n('ciudad'), n('ciudad')]);
	a.di({ que: 'empezar' }); expect(s.mapa).toBe('ciudad'); expect(b.u('larga').mapa).toBe('ciudad');
	const q = enSala(true), d = q.une('Dina'); d.di({ que: 'empezar' }); expect(q.s.mapa).toBe('selva');
	const z = enSala(false, 9), e = z.une('Eva'); expect(new Set(e.u('sala').opciones).size).toBe(3); e.di({ que: 'voto', n: 2 }); z.pasa(21); expect(e.u('larga').mapa).toBe(e.oye.find((m) => m.que === 'sala').opciones[2]);
});
test('los gestos llegan a todos, uno por vez y solo los de la lista', () => { const { une, pasa } = enSala(true), a = une('Ana'), b = une('Beto'); a.di({ que: 'gesto', n: 1 }); a.di({ que: 'gesto', n: 2 }); a.di({ que: 'gesto', n: 'hola' }); a.di({ que: 'gesto', n: 9 }); expect(b.oye.filter((m) => m.que === 'gesto')).toEqual([{ que: 'gesto', de: a.p.id, n: 1 }]); pasa(1.3); a.di({ que: 'gesto', n: 2 }); expect(b.u('gesto').n).toBe(2); });
test('si se va la señal: un rival sigue tu carro, y al volver con tu llave lo recuperas', () => {
	const { s, une, pasa } = enSala(true), a = une('Ana'), b = une('Beto'), llave = b.u('sala').llave; expect(a.oye.some((m) => JSON.stringify(m).includes(llave))).toBe(false);
	a.di({ que: 'empezar' }); const vivo = (q: typeof a) => q.di({ que: 'eco', t: 1 }), lugar = b.p.puesto; for (let i = 0; i < 6; i++) { pasa(1); vivo(a); vivo(b); }
	s.cortar(b.p); const c = s.carrera!.carros[lugar], x = c.prog; expect(c.quien).toBe('bot'); expect(a.u('sala').gente[1].cayo).toBe(true); for (let i = 0; i < 8; i++) { pasa(1); vivo(a); } expect(c.prog).toBeGreaterThan(x + 40);
	const ladron = une('Beto', 'otra-llave'); expect(ladron.u('sala').tu).not.toBe(b.p.id); const v = une('Beto', llave); expect(v.u('sala').tu).toBe(b.p.id); expect(c.quien).toBe('red'); expect(a.u('sala').gente[1].cayo).toBe(false); expect(s.gente.size).toBe(3);
	s.cortar(b.p); expect(c.quien).toBe('red');
	s.cortar(v.p); for (let i = 0; i < 22; i++) { pasa(1); vivo(a); vivo(ladron); } expect(s.gente.size).toBe(2); expect(une('Beto', llave).u('sala').tu).not.toBe(b.p.id);
});
test('quien vuelve cuando ya terminaron recibe la tabla', () => { const { s, une } = enSala(true), a = une('Ana'), b = une('Beto'), llave = b.u('sala').llave; a.di({ que: 'empezar' }); s.cortar(b.p); s.carrera!.fin = true; s.pasar(1 / 30); expect(b.u('fin')).toBeUndefined(); expect(une('Beto', llave).u('fin').tabla.length).toBe(6); });
test('con la red de verdad: se corta a media carrera, vuelve sola y termina', async () => {
	let cable: { cerrar(): void } | null = null, cortes = 0, vueltas = 0, mia: Carrera | null = null, tu = -1, tabla = 0; const con = (a: string) => (o: Parameters<ReturnType<typeof porCable>>[0]) => (cable = porCable(url + a)(o)) as ReturnType<ReturnType<typeof porCable>>;
	const l: Linea = new Linea(con('nueva'), { nombre: 'Ida', piloto: 0, modelo: 0, pintura: 0, mapa: 'costa' }, { sala: () => {}, larga: (p, s, t0, t, v, m) => { mia = new Carrera(pistaDe(m), p, s, 'normal', v); mia.t = t; tu = t0; }, fin: () => { tabla = l.tabla.length; }, cierra: () => { tabla = -1; }, corte: () => { cortes++; }, vuelve: () => { vueltas++; } }, undefined, (c) => con(`sala/${c}`));
	await duerme(250); l.empezar(); await duerme(6000); expect(tu).toBeGreaterThanOrEqual(0); cable!.cerrar(); await duerme(1500); expect([cortes, vueltas, l.cortada, l.estado]).toEqual([1, 1, false, 'corriendo']); const sala = [...srv.salas.values()].find((s) => s.codigo === l.codigo)!; l.despues(mia!, mia!.carros[tu]); await duerme(200); expect(sala.gente.size).toBe(1); expect(sala.carrera!.carros[tu].quien).toBe('red'); l.cerrar(); await duerme(300); expect(srv.salas.has(l.codigo)).toBe(false); expect(tabla).toBe(0);
}, 20_000);
test('una sala de la demo solo corre en lo que trae la demo', () => { const oye: any[] = [], s = new Sala('ABCDE', true, 3, undefined, ['costa']), p = s.entrar((d) => { if (typeof d === 'string') oye.push(JSON.parse(d)); }, () => {}); s.llega(p, JSON.stringify({ que: 'hola', v: VERSION, nombre: 'Ana', piloto: 0, modelo: 0, mapa: 'selva' })); s.llega(p, '{"que":"empezar"}'); expect(oye.find((m) => m.que === 'sala').opciones).toEqual(['costa']); expect(oye.find((m) => m.que === 'larga').mapa).toBe('costa'); });
