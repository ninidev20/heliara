import { expect, test } from 'bun:test';
import { Bot } from '../src/nucleo/bot';
import { Carrera } from '../src/nucleo/carrera';
import { DT } from '../src/nucleo/carro';
import { Fantasma, fantasmaDe, Grabadora, medallaDe, MEDALLAS, solo, type Punto } from '../src/nucleo/fantasma';
import { Chispas } from '../src/juego/chispas';
import { MAPAS, pistaDe } from '../src/nucleo/mapas';
import { CARROS } from '../src/nucleo/pilotos';

test('el fantasma repite la carrera, y sigue igual después de guardarlo', () => {
	const p = pistaDe('costa'), c = new Carrera(p, [{ nombre: 'yo', piloto: 2, modelo: 4, quien: 'tu' }], 3, 'normal', 3, false), k = c.carros[0], b = new Bot(3, 'picante', 0, 1), g = new Grabadora(), real: number[][] = [], o = {} as Punto;
	expect(c.carros.length).toBe(1);
	while (!k.llego) { c.avanzar(DT, new Map([[0, b.decidir(p, k, c.carros, 0, c.abierto, DT, c)]])); if (c.t >= 0) { g.tic(k); real.push([k.x, k.y, k.z]); } }
	const f = g.cerrar(k, 3), l = Fantasma.leer(f.guardar())!; expect(l.t).toBe(k.llego); expect([l.piloto, l.modelo, l.pintura]).toEqual([2, 4, 3]); expect(f.guardar().length).toBeLessThan(20_000);
	let lejos = 0; real.forEach((r, n) => { l.en(n, o); lejos = Math.max(lejos, Math.hypot(o.x - r[0], o.z - r[2])); }); console.log('lo más que se aparta el fantasma', lejos.toFixed(3), 'm; pesa', f.guardar().length); expect(lejos).toBeLessThan(0.4);
	expect(l.en(real.length - 20, o)).toBe(true); expect(l.en(real.length + 20, o)).toBe(false);
	expect(Fantasma.leer(f.guardar().replace('"v":', '"v":9'))).toBeNull(); expect(Fantasma.leer('nada')).toBeNull(); expect(Fantasma.leer(null)).toBeNull();
});
for (const d of MAPAS) test(`${d.nombre}: las medallas van de menos a más y el oro sale con cualquier carro`, () => {
	const p = pistaDe(d.id), [oro, plata, bronce] = d.medallas; expect(oro).toBeLessThan(plata); expect(plata).toBeLessThan(bronce);
	expect([medallaDe(p, oro), medallaDe(p, oro + 0.01), medallaDe(p, bronce), medallaDe(p, bronce + 0.01), medallaDe(p, undefined)]).toEqual([0, 1, 2, 3, 3]);
	const t = CARROS.map((_c, m) => Array.from({ length: 12 }, (_x, s) => solo(p, { nombre: '', piloto: 0, modelo: m }, 1, s + 1).t)); console.log(d.nombre, 'oro', oro, '· a todo dar', t.map((q) => Math.min(...q).toFixed(1)).join(' '));
	for (const q of t) expect(Math.min(...q)).toBeLessThan(oro); // Sale...
	const facil = Array.from({ length: 12 }, (_x, s) => solo(p, { nombre: '', piloto: 0, modelo: 0 }, 0.95, s + 1).t); expect(Math.min(...facil)).toBeGreaterThan(oro); // ...pero no manejando a medias.
	MEDALLAS.forEach((_m, n) => { const f = fantasmaDe(p, n), o = {} as Punto; expect(f.t).toBe(d.medallas[n]); expect(Math.abs(f.corre - 1)).toBeLessThan(0.025); expect(f.en(Math.floor(f.t / DT) - 12, o)).toBe(true); expect(f.en(Math.ceil(f.t / DT) + 12, o)).toBe(false); expect(f.parciales.length).toBe(3); });
}, 30_000);
test('las huellas empiezan de cero en la revancha', () => {
	const ch = new Chispas(); for (let v = 0; v < 2; v++) { for (let i = 0; i < 30; i++) ch.huella(1, i, 0, 0, 0, 1, true); ch.avanzar(0.1); ch.limpiar(); }
	ch.huella(1, 0, 0, 0, 0, 1, true); ch.huella(1, 1, 0, 0, 0, 1, true); expect(() => ch.avanzar(0.1)).not.toThrow();
});
for (const d of MAPAS) test(`${d.nombre}: entrar y salir del atajo no hace saltar el carro`, () => {
	const p = pistaDe(d.id); let salto = 0;
	for (let s = 1; s <= 10; s++) { const c = new Carrera(p, [{ nombre: '', piloto: 0, modelo: s % 6, quien: 'tu' }], s, 'normal', 3, false), k = c.carros[0], b = new Bot(s, 'picante', 0, 0.9 + (s % 5) * 0.025); while (!k.llego) { const x = k.x, z = k.z; c.avanzar(DT, new Map([[0, b.decidir(p, k, c.carros, 0, c.abierto, DT, c)]])); salto = Math.max(salto, Math.hypot(k.x - x, k.z - z)); } }
	expect(salto).toBeLessThan(1);
});
