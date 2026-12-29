import { expect, test } from 'bun:test';
import { Carrera } from '../src/nucleo/carrera';
import { DT } from '../src/nucleo/carro';
import { acabada, anotar, COPAS, copaDe, empezarCopa, parrilla, posiciones, PUNTOS, sana, vaEn } from '../src/nucleo/copas';
import { MAPAS, pistaDe } from '../src/nucleo/mapas';
import { PILOTOS } from '../src/nucleo/pilotos';
const yo = { nombre: 'Tú', piloto: 2, modelo: 1, pintura: 3, quien: 'tu' as const };

test('los puntos se suman, el empate lo gana quien llegó mejor de último y quien va ganando sale atrás', () => {
	let c = empezarCopa('raspao', yo, 'normal', 5); expect(new Set(c.gente.map((g) => g.piloto)).size).toBe(6); expect(parrilla(c)).toEqual([1, 2, 3, 4, 5, 0]);
	c = anotar(c, [0, 1, 2, 3, 4, 5]); expect(c.puntos).toEqual([...PUNTOS]); expect(vaEn(c)).toBe(1); expect(parrilla(c)).toEqual([5, 4, 3, 2, 1, 0]);
	c = anotar(c, [1, 0, 2, 3, 4, 5]); expect(c.puntos.slice(0, 2)).toEqual([17, 17]); expect(posiciones(c)[0]).toBe(1); expect(acabada(c)).toBe(false);
	c = anotar(c, [2, 0, 1, 3, 4, 5]); expect(acabada(c)).toBe(true); expect(posiciones(c).slice(0, 3)).toEqual([0, 1, 2]);
});
test('una copa a medias se guarda y vuelve igual; una dañada o acabada no', () => {
	const c = anotar(empezarCopa('raspao', yo, 'picante', 9), [3, 0, 1, 2, 4, 5]), v = sana(JSON.parse(JSON.stringify(c))); expect(v).toEqual(c); expect(vaEn(v!)).toBe(1);
	for (const m of [null, 7, {}, { ...c, copa: 'otra' }, { ...c, puntos: [1] }, { ...c, lugares: [[1], [], [], [], [], []] }, anotar(anotar(c, [0, 1, 2, 3, 4, 5]), [0, 1, 2, 3, 4, 5])]) expect(sana(m)).toBeNull();
});
test('hay una copa por cada tres pistas y una grande con las seis', () => { expect(new Set(COPAS.slice(0, 2).flatMap((c) => c.mapas)).size).toBe(6); expect([...COPAS[2].mapas].sort()).toEqual([...new Set(MAPAS.map((m) => m.id))].sort()); });
test('las copas se corren enteras y ningún genio gana de más', () => {
	const suma = [0, 0, 0, 0, 0, 0], gana = [0, 0, 0, 0, 0, 0]; let n = 0;
	for (const q of COPAS) for (let s = 1; s <= (q.mapas.length > 3 ? 4 : 8); s++) {
		let c = empezarCopa(q.id, { ...yo, piloto: s % 6, modelo: (s * 5) % 6, quien: 'bot' as never }, 'normal', s * 31);
		while (!acabada(c)) { const f = parrilla(c), w = new Carrera(pistaDe(copaDe(c.copa).mapas[vaEn(c)]), f.map((i) => c.gente[i]), s * 7 + vaEn(c)); while (!w.fin && w.t < 300) w.avanzar(DT, new Map()); expect(w.fin).toBe(true); c = anotar(c, w.orden.map((i) => f[i])); }
		posiciones(c).forEach((i, l) => { suma[c.gente[i].piloto] += l + 1; if (!l) gana[c.gente[i].piloto]++; }); n++;
	}
	console.log('lugar promedio en la copa', PILOTOS.map((p, i) => `${p.nombre} ${(suma[i] / n).toFixed(2)} (${gana[i]})`).join(' · ')); for (const q of suma) { expect(q / n).toBeGreaterThan(2.2); expect(q / n).toBeLessThan(4.8); }
}, 60_000);
