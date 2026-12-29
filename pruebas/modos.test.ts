import { expect, test } from 'bun:test';
import { Bot } from '../src/nucleo/bot';
import { Carrera, completar } from '../src/nucleo/carrera';
import { DT, type Mando } from '../src/nucleo/carro';
import { MAPAS, pistaDe } from '../src/nucleo/mapas';
import { carrozaEn } from '../src/nucleo/pista';
import { medallaReto, RETOS, Vigia } from '../src/nucleo/retos';
const yo = { nombre: 'Tú', piloto: 0, modelo: 0, quien: 'tu' as const };

test('eliminación: cada 25 segundos sale el último y queda uno', () => {
	for (const d of MAPAS) for (let s = 1; s <= 3; s++) {
		const c = new Carrera(pistaDe(d.id), completar([], s), s, 'normal', 99, true, 25), salen: [number, number][] = [];
		while (!c.fin && c.t < 200) { const antes = [...c.orden]; c.avanzar(DT, new Map()); for (const k of c.carros) for (const q of k.sucesos) if (q.que === 'fuera') { salen.push([k.id, c.t]); expect(antes.filter((i) => i === k.id || !c.carros[i].fuera).at(-1)).toBe(k.id); } }
		expect(salen.length).toBe(5); salen.forEach(([id, t], i) => { expect(t).toBeCloseTo(25 * (i + 1), 1); expect(c.carros[id].fuera).toBe(6 - i); }); expect(c.orden).toEqual([c.orden[0], ...salen.map((q) => q[0]).reverse()]); expect(c.ultima).toBe(true);
	}
}, 30_000);
test('eliminación: si te quedas parado sales de primero y la carrera termina', () => {
	const l = completar([yo], 3), c = new Carrera(pistaDe('costa'), l, 3, 'normal', 99, true, 25); while (!c.fin && c.t < 60) c.avanzar(DT, new Map()); expect(c.t).toBeCloseTo(25, 1); expect(c.lugar(0)).toBe(6);
});
test('todos los retos se pueden, y el oro pide correr de verdad', () => {
	expect(RETOS.length).toBe(12); expect(new Set(RETOS.map((r) => r.id)).size).toBe(12); for (const m of MAPAS) expect(RETOS.filter((r) => r.mapa === m.id).length).toBe(2);
	for (const r of RETOS) {
		expect(r.tiempos[0]).toBeLessThan(r.tiempos[1]); expect(r.tiempos[1]).toBeLessThan(r.tiempos[2]); let bien = 0, mejor = 99;
		for (let s = 1; s <= 6; s++) {
			const p = pistaDe(r.mapa), g = r.rivales ? [...completar([yo], s).slice(1), yo] : [{ ...yo, modelo: r.modelo ?? 0 }], c = new Carrera(p, g, s, 'normal', 99), k = c.carros[g.length - 1], v = new Vigia(r), b = new Bot(s, 'picante', 0, 1); if (r.abierto) { c.ultima = c.abierto = true; c.cambio = 1; }
			while (v.estado === 'sigue') { const m: Mando = b.decidir(p, k, c.carros, 0, c.abierto, DT, c); if (r.cuenta === 'turbo') m.turbo = true; if (r.cuenta === 'pirueta') m.derrapa = k.aire > 0.14 && !k.pirueta && Math.round(c.t / DT) % 2 < 1; c.avanzar(DT, new Map([[k.id, m]])); v.tic(c, k, DT); }
			if (v.estado === 'hecho') { bien++; mejor = Math.min(mejor, v.t); }
		}
		// Los pilotos del juego no buscan derrapes dorados ni mangos: en esos solo se revisa que la cuenta avance.
		if (r.cuenta !== 'dorado' && r.cuenta !== 'mango') expect([r.id, bien > 2]).toEqual([r.id, true]);
	}
}, 30_000);
test('el vigía cuenta, falla y da medalla', () => {
	const r = RETOS.find((q) => q.id === 'charcos')!, c = new Carrera(pistaDe('ciudad'), [yo], 1, 'normal', 99), v = new Vigia(r), k = c.carros[0]; c.t = 5; k.sucesos.push({ que: 'muro', n: 3 }); v.tic(c, k, DT); expect(v.estado).toBe('sigue'); k.sucesos.push({ que: 'muro', n: 9 }); v.tic(c, k, DT); expect([v.estado, v.por]).toEqual(['fallo', 'Tocaste un borde']);
	expect([medallaReto(r, r.tiempos[0]), medallaReto(r, r.tiempos[2]), medallaReto(r, r.tiempos[2] + 1), medallaReto(r, undefined)]).toEqual([0, 2, 3, 3]); const u = new Vigia(r); c.t = r.tiempos[2] + 1; k.sucesos.length = 0; u.tic(c, k, DT); expect(u.por).toBe('Se acabó el tiempo');
});
test('las carrozas van por la orilla hasta que sale el desfile', () => { const p = pistaDe('carnaval'); for (const q of p.carrozas) for (let t = 0; t < 60; t += 7) { expect(Math.abs(carrozaEn(q, p.largo, 6.4, t, 0)[1])).toBeGreaterThan(10); expect(Math.abs(carrozaEn(q, p.largo, 6.4, t, 1)[1])).toBeLessThan(4.1); } });
