import { expect, test } from 'bun:test';
import { DT, MANEJO, manejar, poner, carroNuevo, QUIETO, type Mando } from '../src/nucleo/carro';
import { Carrera, completar, type Inscrito } from '../src/nucleo/carrera';
import { COSTA } from '../src/nucleo/mapas/costa';
import { Pista } from '../src/nucleo/pista';
import { Bot } from '../src/nucleo/bot';
import { MAPAS, pistaDe } from '../src/nucleo/mapas';
const pista = new Pista(COSTA), va: Mando = { ...QUIETO, acelera: 1 };
const carro = (s = 0, d = 0) => { const c = carroNuevo(0, 'x', 0, 0, 'tu', pista.mangos.length); poner(pista, c, s, d); return c; };
const corre = (c: ReturnType<typeof carro>, seg: number, m: (t: number) => Mando, abierto = false) => { for (let t = 0; t < seg; t += DT) manejar(pista, c, m(t), DT, abierto); };
const partida = (semilla: number, nivel: 'tranquilo' | 'normal' | 'picante' = 'normal') => { const c = new Carrera(pista, completar([], semilla), semilla, nivel); while (!c.fin && c.t < 300) c.avanzar(DT, new Map()); return c; };

test('acelera hasta su tope y el turbo lo pasa', () => { const c = carro(10); corre(c, 3.5, () => va); expect(c.vel).toBeGreaterThan(24); expect(c.vel).toBeLessThanOrEqual(MANEJO.maxima + 0.01); c.tanque = 1; corre(c, 0.8, () => ({ ...va, turbo: true })); expect(c.vel).toBeGreaterThan(30); expect(c.tanque).toBeLessThan(0.75); });
test('derrapar dobla más que girar, y soltarlo da empujón y llena el tanque', () => {
	const a = carro(5, 6), b = carro(5, 6); for (const c of [a, b]) { corre(c, 1.6, () => va); c.tanque = 0; } const r = a.rumbo;
	corre(a, 0.5, () => ({ ...va, gira: -1 })); corre(b, 0.5, () => ({ ...va, gira: -1, derrapa: true })); expect(b.derrape).toBe(-1); expect(Math.abs(b.rumbo - r)).toBeGreaterThan(Math.abs(a.rumbo - r));
	corre(b, 0.35, () => ({ ...va, gira: -1, derrapa: true })); expect(b.nivel).toBeGreaterThan(0); corre(b, DT, () => va); expect(b.empuje).toBeGreaterThan(0); expect(b.tanque).toBeGreaterThan(0);
});
test('girar a la derecha lleva a la derecha', () => { const c = carro(20); corre(c, 1.2, () => va); const d = c.d; corre(c, 0.4, () => ({ ...va, gira: 1 })); expect(c.d).toBeGreaterThan(d); });
test('contra el muro se resbala: nunca se queda pegado ni se sale', () => { const c = carro(20); corre(c, 1.5, () => va); let tope = 0; for (let t = 0; t < 4; t += DT) { manejar(pista, c, { ...va, gira: 1 }, DT, false); tope = Math.max(tope, Math.abs(c.d)); } expect(tope).toBeLessThan(11); expect(c.vel).toBeGreaterThan(3); });
test('en reversa no se ganan vueltas', () => { const c = carro(5); c.prog = 5; corre(c, 6, () => ({ ...QUIETO, acelera: -1 })); expect(c.prog).toBeLessThan(0); });
test('la rampa hace volar y se cae otra vez en la pista', () => { const c = carro(pista.rampas[0] - 45), b = new Bot(1, 'picante', 0); let aire = 0; corre(c, 5, () => { aire = Math.max(aire, c.aire); return { ...b.decidir(pista, c, [c], 0, false, DT), derrapa: false }; }); expect(aire).toBeGreaterThan(0.45); expect(c.aire).toBe(0); });
test('fuera del asfalto se va más lento', () => { const c = carro(60, 9); c.vel = 20; corre(c, 0.7, () => va); expect(c.vel).toBeLessThan(MANEJO.maxima * 0.75); });
test('el atajo está cerrado hasta la última vuelta, y abierto ahorra metros', () => {
	const cruza = (abierto: boolean) => { const c = carro(pista.sale - 10); c.vel = 18; const r = pista.sale - 10, e = pista.atajo.en(12); c.rumbo = Math.atan2(e.x - c.x, e.z - c.z); void r; corre(c, 1, () => va, abierto); return c; };
	expect(cruza(false).ruta).toBe(0); expect(cruza(true).ruta).toBe(1); expect(pista.vuelve - pista.sale - pista.atajo.largo).toBeGreaterThan(20);
});
test('la misma semilla da la misma carrera', () => { const a = partida(7), b = partida(7); expect(a.carros.map((c) => c.llego)).toEqual(b.carros.map((c) => c.llego)); });
test('treinta carreras: todos llegan, nadie da vueltas de más y ningún puesto gana siempre', () => {
	const gana = new Map<number, number>();
	for (let s = 1; s <= 30; s++) { const c = partida(s, (['tranquilo', 'normal', 'picante'] as const)[s % 3]); expect(c.carros.every((q) => q.llego > 60 && q.llego < 165)).toBe(true); expect(c.carros.every((q) => q.vueltas === 3)).toBe(true); gana.set(c.orden[0], (gana.get(c.orden[0]) ?? 0) + 1); }
	expect(Math.max(...gana.values())).toBeLessThan(18);
}, 60_000);
test('quien recién aprende le gana al nivel tranquilo sin derrapar, y no al picante', () => {
	// Una persona sin práctica: sigue la pista, nunca derrapa, casi no usa el turbo y reacciona tarde.
	const novato = (nivel: 'tranquilo' | 'picante') => { let suma = 0; for (let s = 1; s <= 6; s++) { const l = completar([{ nombre: 'yo', piloto: 0, modelo: 0, quien: 'tu' }], s), c = new Carrera(pista, [...l.slice(1), l[0]], s, nivel), yo = c.carros[5], b = new Bot(s, 'normal', 0); let cola: Mando[] = [];
		while (!yo.llego && c.t < 300) { const m = b.decidir(pista, yo, c.carros, 0, false, DT); yo.ritmo = 1; cola.push({ ...m, derrapa: false, turbo: c.t % 20 < 1 }); if (cola.length > 9) cola = cola.slice(-9); c.avanzar(DT, new Map([[5, cola[0]]])); } suma += c.lugar(5); } return suma / 6; };
	const f = novato('tranquilo'), d = novato('picante'); console.log('puesto promedio del novato: tranquilo', f, 'picante', d); expect(f).toBeLessThan(4.2); expect(d).toBeGreaterThan(f);
}, 60_000);
test('el arranque perfecto da empujón y adelantarse lo castiga', () => { const g: Inscrito[] = completar([{ nombre: 'yo', piloto: 0, modelo: 0, quien: 'tu' }], 3), larga = (desde: number) => { const c = new Carrera(pista, g, 3); while (c.t < 0.7) c.avanzar(DT, new Map([[0, { ...va, turbo: c.t > desde && c.t < 0.05 }]])); return c.carros[0].vel; }; expect(larga(-0.5)).toBeGreaterThan(larga(9)); expect(larga(-3)).toBeLessThan(larga(9)); });
for (const d of MAPAS) test(`${d.nombre}: bien medida, y los rivales la corren completa`, () => {
	const p = pistaDe(d.id), r = p.ruta; let curva = 0, sube = 0, junto = 99;
	for (let i = 0; i < r.X.length; i++) { curva = Math.max(curva, Math.abs(r.K[i])); sube = Math.max(sube, Math.abs(r.Y[r.i(i + 1)] - r.Y[i]) / r.paso); if (i % 4 === 0) for (let j = i + 60; j < r.X.length - Math.max(0, 60 - i); j += 4) junto = Math.min(junto, Math.hypot(r.X[i] - r.X[j], r.Z[i] - r.Z[j])); }
	expect(p.largo).toBeGreaterThan(800); expect(p.largo).toBeLessThan(1250); expect(curva).toBeLessThan(0.09); expect(sube).toBeLessThan(0.13); expect(junto).toBeGreaterThan(26);
	const ahorra = p.vuelve - p.sale - p.atajo.largo; expect(ahorra).toBeGreaterThan(20); expect(ahorra).toBeLessThan(90); for (const s of p.rampas) for (let q = s - 20; q < s + 25; q += 5) expect(Math.abs(r.en(q).k)).toBeLessThan(0.035);
	let cambios = 0, atajos = 0; for (let s = 1; s <= 12; s++) { const c = new Carrera(p, completar([], s), s, (['tranquilo', 'normal', 'picante'] as const)[s % 3]); while (!c.fin && c.t < 300) { c.avanzar(DT, new Map()); for (const k of c.carros) for (const e of k.sucesos) { if (e.que === 'marea' && e.n) cambios++; if (e.que === 'atajo') atajos++; } } expect(c.carros.every((q) => q.vueltas === 3 && q.llego < 205)).toBe(true); }
	console.log(d.id, 'metros', p.largo.toFixed(0), 'ahorra', ahorra.toFixed(0), 'cambios por carrera', (cambios / 12).toFixed(2), 'pasadas por el atajo', (atajos / 12).toFixed(1)); expect(cambios / 12).toBeGreaterThan(0.3); expect(atajos / 12).toBeGreaterThan(1.5);
}, 60_000);
