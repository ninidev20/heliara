// Lo que viaja con la cuenta: juntar dos aparatos sin perder ni repetir nada, y quién puede correr qué en las salas.
import { expect, test } from 'bun:test';
(globalThis as any).localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; (globalThis as any).matchMedia = () => ({ matches: false });
const { leerAjustes } = await import('../src/juego/ajustes'), { empacar, juntar } = await import('../src/juego/avance');
import { empezarCopa } from '../src/nucleo/copas';
import { fantasmaDe, REGLAS } from '../src/nucleo/fantasma';
import { MAPAS, pistaDe } from '../src/nucleo/mapas';
import { VERSION } from '../src/red/cable';
import { Sala } from '../servidor/sala';
import { Vestibulo } from '../servidor/vestibulo';
type A = ReturnType<typeof leerAjustes>;
const nuevo = (x: Partial<A> = {}): A => ({ ...leerAjustes(), ...x }), viaja = (x: unknown) => JSON.parse(JSON.stringify(x));
/** Un aparato que guarda en la nube y trae lo que haya. */
const pasa = (a: A, nube: { d: unknown }, f: Record<string, string> = {}) => { if (nube.d) { const q = juntar(a, f, nube.d); Object.assign(a, q.ajustes); Object.assign(f, q.fantasmas); } nube.d = viaja(empacar(a, f)); };

test('dos aparatos suman lo que hizo cada uno, y sincronizar de más no cuenta doble', () => {
	const a = nuevo(), b = nuevo(), nube = { d: null as unknown }; expect(a.aparato).not.toBe(b.aparato);
	a.cuentas.carreras = 3; a.cuentas.pinatas = 10; pasa(a, nube); b.cuentas.carreras = 2; pasa(b, nube); expect(b.cuentas.carreras).toBe(5); expect(b.cuentas.pinatas).toBe(10);
	a.cuentas.carreras++; b.cuentas.carreras += 2; for (let i = 0; i < 4; i++) { pasa(a, nube); pasa(b, nube); } expect(a.cuentas.carreras).toBe(8); expect(b.cuentas).toEqual(a.cuentas);
	const c = nuevo(); pasa(c, nube); expect(c.cuentas).toEqual(a.cuentas);
});
test('quedan las mejores marcas de cada lado, y el fantasma va con su tiempo', () => {
	const costa = pistaDe('costa'), oro = fantasmaDe(costa, 0), plata = fantasmaDe(costa, 1), nube = { d: null as unknown }, fa: Record<string, string> = { costa: plata.guardar() }, fb: Record<string, string> = { costa: oro.guardar() };
	const a = nuevo({ marcas: { 'normal-luna': { carrera: 100, vuelta: 30 } }, retos: { x: 20 }, copas: { 'raspao-normal': 3 }, relojes: { costa: { v: REGLAS, t: plata.t, vueltas: [31, 0, 0, 0, 0, 0] } } }), b = nuevo({ marcas: { 'normal-luna': { carrera: 95, vuelta: 33 }, 'picante-luna': { carrera: 90, vuelta: 29 } }, retos: { x: 25 }, copas: { 'raspao-normal': 1 }, relojes: { costa: { v: REGLAS, t: oro.t, vueltas: [32, 28, 0, 0, 0, 0] } } });
	pasa(a, nube, fa); pasa(b, nube, fb); pasa(a, nube, fa);
	expect(a.marcas).toEqual({ 'normal-luna': { carrera: 95, vuelta: 30 }, 'picante-luna': { carrera: 90, vuelta: 29 } }); expect(a.retos.x).toBe(20); expect(a.copas['raspao-normal']).toBe(1);
	expect(a.relojes.costa).toEqual({ v: REGLAS, t: oro.t, vueltas: [31, 28, 0, 0, 0, 0] }); expect(fa.costa).toBe(oro.guardar());
	// Cabe en lo que la cuenta guarda, aun con las seis pistas.
	expect(JSON.stringify(empacar(a, Object.fromEntries(MAPAS.map((m) => [m.id, fa.costa])))).length).toBeLessThan(200_000);
});
test('la copa a medias y el carro son los del aparato más reciente', () => {
	const copa = empezarCopa('raspao', { nombre: 'Yo', piloto: 1, modelo: 1, quien: 'tu' }, 'normal', 5), nube = { d: null as unknown }, a = nuevo({ copa, piloto: 1, modelo: 3, tocado: 100 }), b = nuevo({ piloto: 4, tocado: 50, musica: 0.1 });
	pasa(a, nube); pasa(b, nube); expect(b.copa?.copa).toBe('raspao'); expect([b.piloto, b.modelo]).toEqual([1, 3]); expect(b.musica).toBe(0.1); b.copa = null; b.piloto = 2; b.tocado = 200; pasa(b, nube); pasa(a, nube); expect(a.copa).toBeNull(); expect(a.piloto).toBe(2);
});
test('lo dañado no rompe nada', () => {
	const a = nuevo({ marcas: { 'normal-luna': { carrera: 100, vuelta: 30 } } }); a.cuentas.carreras = 4;
	for (const malo of [null, 5, 'x', [], { marcas: 3, relojes: { costa: { v: REGLAS, t: -1 } }, hechas: { z: { carreras: 'mil', golpes: Infinity } }, copa: { gente: 1 }, luce: { piloto: 99, modelo: -1, pintura: 1.5 }, tocado: 9e12, fantasmas: { costa: 'no' }, copas: { a: 7 }, retos: { b: NaN } }]) { const q = juntar(viaja(a), {}, malo); expect(q.ajustes.marcas).toEqual(a.marcas); expect(q.ajustes.cuentas!.carreras).toBe(4); expect(q.ajustes.copa).toBeNull(); expect(q.ajustes.copas).toEqual({}); expect(q.fantasmas).toEqual({}); if (q.ajustes.piloto !== undefined) expect([q.ajustes.piloto, q.ajustes.modelo, q.ajustes.pintura]).toEqual([0, 0, 0]); }
});
test('en una sala se corre en otras pistas solo si todos tienen el juego completo', () => {
	const s = new Sala('ABCDE', true, 5, 3, ['costa']), entra = (todo: boolean) => { const p = s.entrar(() => {}, () => {}, todo); s.llega(p, JSON.stringify({ que: 'hola', v: VERSION, nombre: 'x', piloto: 3, modelo: 2, mapa: 'selva' })); return p; };
	const a = entra(true); expect(s.opciones).toHaveLength(6); expect(s.mapa).toBe('selva'); expect(a.piloto).toBe(3); s.llega(a, '{"que":"voto","n":4}'); expect(a.voto).toBe(4);
	const b = entra(false); expect(s.opciones).toEqual(['costa']); expect(s.mapa).toBe('costa'); expect(a.voto).toBe(-1); expect([b.piloto, b.modelo]).toEqual([0, 0]);
	s.llega(a, '{"que":"voto","n":4}'); s.llega(a, '{"que":"empezar"}'); expect(s.carrera!.pista.datos.id).toBe('costa'); s.carrera = null; s.salir(b); expect(s.opciones).toHaveLength(6);
});
test('quien compró cae con los suyos, o donde haya gente', () => {
	const v = new Vestibulo(() => 0), d = v.buscar(false), c = v.buscar(true); expect(c).toBe(d); v.cuenta(d, 6, false); const seis = v.buscar(true); expect(v.es(seis)).toBe(true); expect(v.buscar(false)).not.toBe(seis); expect(v.buscar(true)).toBe(seis); v.cuenta(seis, 2, true); expect(v.es(seis)).toBe(true); expect(v.buscar(true)).toBe(seis);
});
