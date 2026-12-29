// Que nadie nuevo llegue siempre de último: carreras enteras con una persona fingida que maneja con teclas.
import { expect, test } from 'bun:test';
import { Azar, corto } from '../src/nucleo/azar';
import type { Nivel } from '../src/nucleo/bot';
import { Carrera, completar } from '../src/nucleo/carrera';
import { DT, type Mando } from '../src/nucleo/carro';
import { pistaDe } from '../src/nucleo/mapas';

/** `tarda`: segundos en reaccionar. `ve`: metros que mira adelante. `zona`: qué tan torcido va antes de corregir. `derrapa` y `turbo`:
 *  qué tanto se acuerda de usarlos. `olvida`: segundos que carga un objeto. */
const GENTE = { nueva: { tarda: 0.3, ve: 9, zona: 0.16, derrapa: 0, turbo: 0.3, olvida: 5 }, media: { tarda: 0.22, ve: 11, zona: 0.1, derrapa: 0.5, turbo: 0.7, olvida: 2.5 } };
function lugares(quien: keyof typeof GENTE, nivel: Nivel, mapa: string, n: number) {
	const g = GENTE[quien], p = pistaDe(mapa), M = { x: 0, y: 0, z: 0, tx: 0, tz: 1, w: 6, k: 0 };
	return Array.from({ length: n }, (_, i) => {
		const z = new Azar(1000 + i * 77), c = new Carrera(p, completar([{ nombre: 'yo', piloto: 0, modelo: 0, quien: 'tu' }], 500 + i), 900 + i * 31, nivel), yo = c.carros.find((k) => k.quien === 'tu')!, cola: number[] = [];
		let carga = 0, drift = false, prende = false, cambia = 0, derrapa = false, hasta = 0;
		while (!c.fin && !yo.llego && c.t < 400) {
			const s = yo.s + g.ve + yo.vel * 0.25, q = p.rutaDe(yo.ruta).en(yo.ruta ? s : s % p.largo, M); cola.push(-corto(Math.atan2(q.x - yo.x, q.z - yo.z) - yo.rumbo));
			const ve = cola.length > g.tarda * 60 ? cola.shift()! : 0; if ((cambia -= DT) < 0) { cambia = 1.5; prende = z.n() < g.turbo; drift = z.n() < g.derrapa; }
			if (!derrapa && drift && Math.abs(ve) > 0.45 && yo.vel > 16) { derrapa = true; hasta = c.t + 0.75; } if (derrapa && (c.t > hasta || ve * yo.derrape < -0.1)) derrapa = false;
			carga = yo.bolsa.length && carga <= g.olvida + 0.05 ? carga + DT : 0;
			const m: Mando = { acelera: 1, gira: Math.abs(ve) < g.zona ? 0 : Math.sign(ve), derrapa, turbo: prende && Math.abs(ve) < 0.15 && yo.tanque > 0.3, usa: carga > g.olvida }; c.avanzar(DT, new Map([[yo.id, m]]));
		}
		return c.lugar(yo.id);
	});
}
const media = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
test('en Tranquilo, quien apenas empieza no queda de último; en Normal, quien ya le agarró la maña pelea el podio', () => {
	const nueva = ['costa', 'esclusas'].flatMap((m) => lugares('nueva', 'tranquilo', m, 5)), ya = ['costa', 'ciudad'].flatMap((m) => lugares('media', 'normal', m, 5));
	console.log('nueva en Tranquilo', media(nueva), nueva.join(' '), '· media en Normal', media(ya), ya.join(' '));
	expect(media(nueva)).toBeLessThan(5); expect(nueva.filter((l) => l === 6).length).toBeLessThan(4);
	expect(media(ya)).toBeLessThan(4.2); expect(media(ya)).toBeGreaterThan(1.7); expect(ya.some((l) => l <= 3)).toBe(true);
}, 60_000);
