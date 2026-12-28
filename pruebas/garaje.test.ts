import { expect, test } from 'bun:test';
import { chocar, DT, manejar, poner, QUIETO, type Mando } from '../src/nucleo/carro';
import { Carrera, completar, MAREADA } from '../src/nucleo/carrera';
import { COSTA } from '../src/nucleo/mapas/costa';
import { CARROS, PINTURAS } from '../src/nucleo/pilotos';
import { Pista } from '../src/nucleo/pista';
const pista = new Pista(COSTA), va: Mando = { ...QUIETO, acelera: 1 }, N = (id: string) => CARROS.findIndex((c) => c.id === id);
const mesa = (modelos: number[] = [0, 1, 2, 3, 4, 5]) => { const c = new Carrera(pista, modelos.map((modelo, i) => ({ nombre: `${i}`, piloto: i, modelo, quien: 'bot' })), 4); c.t = 5; c.bots.clear(); c.carros.forEach((k, i) => { poner(pista, k, 20 + i * 40, 0); k.prog = k.s; k.pinatas.fill(99); k.mangos.fill(99); }); return c; };
const pasa = (c: Carrera, seg: number, m = new Map<number, Mando>()) => { const l: string[] = []; for (let t = 0; t < seg; t += DT) { c.avanzar(DT, m); for (const k of c.carros) for (const e of k.sucesos) l.push(`${k.id}:${e.que}:${e.n}`); } return l; };

test('cada carro tiene su maña', () => {
	const en = (id: string, s: number, d: number, seg: number) => { const c = mesa([N(id)]).carros[0]; poner(pista, c, s, d); for (let t = 0; t < seg; t += DT) manejar(pista, c, va, DT, false); return c; };
	expect(en('huacal', 5, 0, 1).vel).toBeGreaterThan(en('chivita', 5, 0, 1).vel + 3);
	expect(en('cayuco', 5, 9, 2.4).vel).toBeGreaterThan(en('raspao', 5, 9, 2.4).vel + 4);
	const g = mesa([N('nevera'), N('raspao')]); for (const c of g.carros) g.objetos.golpear(c, 'trompo'); expect(g.carros[0].trompo).toBeCloseTo(g.carros[1].trompo / 2, 3);
	expect(mesa([N('raspao')]).carros[0].tanque).toBeGreaterThan(0.5);
});
test('en un choque el pesado mueve al liviano', () => { const c = mesa([N('chivita'), N('huacal')]).carros; for (const [i, d] of [[0, -0.9], [1, 0.9]]) poner(pista, c[i], 60, d); c[0].lado = 3; chocar(c[0], c[1]); expect(Math.abs(c[1].lado)).toBeGreaterThan(Math.abs(c[0].lado - 3) * 1.6); });
test('la luna crece al soltar un derrape, y llena baja la marea por un rato', () => {
	const c = mesa(), k = c.carros[0], arco = pista.luna; poner(pista, k, arco - 20, 0); k.prog = k.s; k.vel = 24; k.luna = 0.9; const m = new Map([[0, va]]);
	expect(pasa(c, 1.4, m).some((e) => e.includes('marea'))).toBe(false); expect(c.abierto).toBe(false);
	poner(pista, k, arco - 20, 0); k.vel = 24; k.luna = 1; const l = pasa(c, 1.4, m); expect(l).toContain('0:marea:1'); expect(k.luna).toBe(0); expect(c.abierto).toBe(true); expect(c.ultima).toBe(false);
	pasa(c, MAREADA); expect(c.abierto).toBe(false);
});
test('el atajo no se cierra encima de quien va por dentro', () => { const c = mesa(), k = c.carros[0], e = pista.atajo.en(40); c.abierto = true; c.cerrara = c.t + 0.1; Object.assign(k, { ruta: 1, s: 40, d: 0, x: e.x, y: e.y, z: e.z, rumbo: Math.atan2(e.tx, e.tz), vel: 18 }); pasa(c, 1.5, new Map([[0, va]])); expect(c.abierto).toBe(true); k.ruta = 0; poner(pista, k, 100, 0); pasa(c, 0.1); expect(c.abierto).toBe(false); });
test('en la última vuelta la luna llena da un empujón', () => { const c = mesa(), k = c.carros[0]; c.ultima = c.abierto = true; poner(pista, k, pista.luna - 6, 0); k.vel = 20; k.luna = 1; expect(pasa(c, 0.5, new Map([[0, va]]))).toContain('0:marea:0'); expect(k.empuje).toBeGreaterThan(1); });
test('las pinturas se ganan con metas alcanzables y ninguna se repite', () => { expect(new Set(PINTURAS.map((p) => p.color)).size).toBe(PINTURAS.length); expect(PINTURAS.slice(1).every((p) => p.pide && p.pide[1] <= 40)).toBe(true); });
test('ningún carro es mejor que los demás: los seis terminan en puestos parecidos', () => {
	const T = 72, puesto = CARROS.map(() => 0); let mareas = 0;
	for (let s = 1; s <= T; s++) { const c = new Carrera(pista, completar([], s * 31), s * 31, s % 2 ? 'normal' : 'picante'); while (!c.fin && c.t < 200) { c.avanzar(DT, new Map()); for (const k of c.carros) for (const e of k.sucesos) if (e.que === 'marea' && e.n) mareas++; } c.orden.forEach((id, i) => { puesto[c.carros[id].modelo] += (i + 1) / T; }); }
	console.log('puesto promedio', CARROS.map((c, i) => `${c.id} ${puesto[i].toFixed(2)}`).join(' · '), '· mareas por carrera', (mareas / T).toFixed(2));
	expect(Math.min(...puesto)).toBeGreaterThan(2.75); expect(Math.max(...puesto)).toBeLessThan(4.25); expect(mareas / T).toBeGreaterThan(0.4); expect(mareas / T).toBeLessThan(2);
}, 60_000);
