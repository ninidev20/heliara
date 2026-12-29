import { expect, test } from 'bun:test';
import { Bot } from '../src/nucleo/bot';
import { Carrera } from '../src/nucleo/carrera';
import { DT, type Mando } from '../src/nucleo/carro';
import { Escuela, PASOS } from '../src/nucleo/escuela';
import { pistaDe } from '../src/nucleo/mapas';
import { ACCIONES, asignar, FABRICA, mapaDe, teclaDe, type Accion, type Teclas } from '../src/juego/teclas';

test('la escuela se termina corriendo, y toma como un minuto', () => {
	const T: number[] = [];
	for (let s = 1; s <= 5; s++) {
		const p = pistaDe('costa'), c = new Carrera(p, [{ nombre: 'Tú', piloto: 0, modelo: 0, quien: 'tu' }], s, 'normal', 99), k = c.carros[0], e = new Escuela(), b = new Bot(s, 'picante', 0, 0.95), vistos: number[] = [];
		while (!e.lista && c.t < 240) { const id = PASOS[e.paso].id, m: Mando = { ...b.decidir(p, k, c.carros, 0, c.abierto, DT, c) }; m.turbo = id === 'turbo'; m.usa = id === 'objeto' && k.bolsa.length > 0; c.avanzar(DT, new Map([[0, m]])); if (e.tic(c, k, DT)) vistos.push(e.paso); }
		expect(vistos).toEqual([0, 1, 2, 3, 4, 5, 6]); T.push(c.t);
	}
	console.log('escuela', T.map((t) => t.toFixed(0)).join(' ')); expect(Math.max(...T)).toBeLessThan(120);
});
test('las teclas: se cambian, se intercambian y ninguna acción se queda sin tecla', () => {
	let t: Teclas = {}; const todas = () => ACCIONES.map(([a]) => teclaDe(t, a));
	expect(new Set(todas()).size).toBe(ACCIONES.length);
	t = asignar(t, 'derrapa', 'KeyX'); expect([teclaDe(t, 'derrapa'), teclaDe(t, 'turbo')]).toEqual(['KeyX', 'Space']); expect(mapaDe(t).KeyX).toBe('derrapa'); expect(mapaDe(t).Space).toBe('turbo'); expect(new Set(todas()).size).toBe(ACCIONES.length);
	t = asignar(t, 'va', 'KeyF'); expect(mapaDe(t).KeyF).toBe('va'); expect(mapaDe(t).KeyW).toBeUndefined(); expect(mapaDe(t).ArrowUp).toBe('va');
	for (const malo of ['Escape', 'KeyP', 'Tab', 'MetaLeft', 'ArrowUp']) expect(asignar(t, 'turbo', malo)).toBe(t);
	t = asignar(asignar(t, 'derrapa', 'Space'), 'va', 'KeyW'); expect(t).toEqual({}); for (const a of Object.keys(FABRICA) as Accion[]) for (const c of FABRICA[a]) expect(mapaDe(t)[c]).toBe(a);
});
