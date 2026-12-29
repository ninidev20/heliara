// Alguien que no arranca no puede dejar trancado a quien sale detrás: se le resbala por un lado.
import { expect, test } from 'bun:test';
import { Carrera, completar } from '../src/nucleo/carrera';
import { DT } from '../src/nucleo/carro';
import { pistaDe } from '../src/nucleo/mapas';

/** Segundos que tarda en pasarlo quien va derecho, contra un carro parado delante, a `hueco` metros y corrido `corre` a un lado. */
function pasa(hueco: number, corre: number, quien: 'red' | 'bot') {
	const p = pistaDe('costa'), c = new Carrera(p, completar([{ nombre: 'parado', piloto: 0, modelo: 0, quien: 'tu' }, { nombre: 'yo', piloto: 0, modelo: 0, quien: 'tu' }], 7), 11, 'normal'), q = c.carros.find((k) => k.nombre === 'parado')!, yo = c.carros.find((k) => k.nombre === 'yo')!;
	for (const k of c.carros) if (k !== q && k !== yo) k.fuera = true; c.t = 0.001; q.quien = quien; if (quien === 'bot') c.bots.delete(q.id);
	const sx = Math.sin(q.rumbo), cx = Math.cos(q.rumbo), pon = (k: typeof q, a: number, b: number) => { k.x += sx * a - cx * b; k.z += cx * a + sx * b; }; yo.x = q.x; yo.z = q.z; yo.y = q.y; yo.rumbo = q.rumbo; yo.s = q.s; yo.d = q.d; yo.prog = q.prog; pon(yo, -hueco, corre);
	const f = [q.x, q.z]; while (c.t < 15) { c.avanzar(DT, new Map([[yo.id, { acelera: 1, gira: 0, derrapa: false, turbo: false, usa: false }]])); if (quien === 'red') { [q.x, q.z] = f; q.vel = q.lado = 0; } if ((yo.x - q.x) * sx + (yo.z - q.z) * cx > 2.2) return c.t; }
	return 99;
}
test('un carro parado delante no tranca a nadie en la salida', () => {
	const t = [2.1, 3, 4, 5, 6, 7, 8, 9].flatMap((h) => [-0.6, -0.1, -0.05, -0.02, 0, 0.01, 0.02, 0.04, 0.08, 0.15, 0.3, 1].map((x) => pasa(h, x, 'red'))); console.log('segundos en pasar', t.map((q) => q.toFixed(1)).join(' ')); expect(Math.max(...t)).toBeLessThan(3);
});
