// Lo que viaja de un aparato a otro con la cuenta: marcas, tiempos, medallas, copas y con qué corres. Los ajustes
// (sonido, teclas, idioma, dibujo) se quedan en cada aparato. Juntar dos veces lo mismo no cambia nada.
import { sana, type Corrida } from '../nucleo/copas';
import { Fantasma, REGLAS } from '../nucleo/fantasma';
import { MAPAS } from '../nucleo/mapas';
import { PINTURAS, type Cuenta } from '../nucleo/pilotos';
import { CERO, type Ajustes, type Tiempos } from './ajustes';

type Cuentas = Record<Cuenta, number>;
export interface Avance { marcas: Ajustes['marcas']; relojes: Ajustes['relojes']; copas: Ajustes['copas']; retos: Ajustes['retos']; /** Lo hecho en cada aparato: así dos que jugaron sin señal se suman sin contar nada dos veces. */ hechas: Record<string, Cuentas>; copa: Corrida | null; luce: { piloto: number; modelo: number; pintura: number }; sabe: { visto: boolean; uso: boolean; luna: boolean; escuela: boolean }; fantasmas: Record<string, string>; /** Cuándo cambió por última vez: la copa a medias y el carro son los del aparato más reciente. */ tocado: number }

const CUENTAS = Object.keys(CERO) as Cuenta[], obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const mas = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : 0);
/** El menor de dos tiempos, sin contar los que faltan. */
const menor = (a: unknown, b: unknown) => { const x = mas(a), y = mas(b); return x && y ? Math.min(x, y) : x || y; };
const claves = (a: object, b: object) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => k.length < 40 && k !== '__proto__').slice(0, 200);
const cuentasDe = (x: unknown): Cuentas => Object.fromEntries(CUENTAS.map((k) => [k, Math.floor(mas(obj(x)[k]))])) as Cuentas;
/** Lo hecho en este aparato: el total menos lo que vino de los otros. */
function propias(a: Ajustes): Cuentas { const c = { ...a.cuentas }; for (const o of Object.values(a.otros)) for (const k of CUENTAS) c[k] = Math.max(0, c[k] - o[k]); return c; }

export const empacar = (a: Ajustes, fantasmas: Record<string, string>): Avance => ({ marcas: a.marcas, relojes: a.relojes, copas: a.copas, retos: a.retos, hechas: { ...a.otros, [a.aparato]: propias(a) }, copa: a.copa, luce: { piloto: a.piloto, modelo: a.modelo, pintura: a.pintura }, sabe: { visto: a.visto, uso: a.uso, luna: a.luna, escuela: a.escuela }, fantasmas, tocado: a.tocado });

/** Junta lo de aquí con lo de la cuenta, quedándose con lo mejor de cada lado. No le cree a nada que venga dañado. */
export function juntar(a: Ajustes, mios: Record<string, string>, llega: unknown): { ajustes: Partial<Ajustes>; fantasmas: Record<string, string> } {
	const n = obj(llega), marcas: Ajustes['marcas'] = {}, relojes: Ajustes['relojes'] = {}, copas: Ajustes['copas'] = {}, retos: Ajustes['retos'] = {}, fantasmas = { ...mios };
	const nm = obj(n.marcas), nr = obj(n.relojes), nc = obj(n.copas), nt = obj(n.retos), nf = obj(n.fantasmas);
	for (const k of claves(a.marcas, nm)) { const x = obj(a.marcas[k]), y = obj(nm[k]), carrera = menor(x.carrera, y.carrera); if (carrera) marcas[k] = { carrera, vuelta: menor(x.vuelta, y.vuelta) || Infinity }; }
	for (const k of claves(a.copas, nc)) { const v = menor(a.copas[k], nc[k]); if (v >= 1 && v <= 3) copas[k] = Math.round(v); }
	for (const k of claves(a.retos, nt)) { const v = menor(a.retos[k], nt[k]); if (v) retos[k] = v; }
	for (const { id } of MAPAS) {
		const x = a.relojes[id], q = obj(nr[id]), y: Tiempos | undefined = q.v === REGLAS && mas(q.t) ? { v: REGLAS, t: mas(q.t), vueltas: Array.from({ length: 6 }, (_, i) => mas((q.vueltas as number[] | undefined)?.[i])) } : undefined, vale = x?.v === REGLAS ? x : undefined;
		if (!y) { if (x) relojes[id] = x; continue; }
		relojes[id] = vale ? { v: REGLAS, t: Math.min(vale.t, y.t), vueltas: y.vueltas.map((v, i) => menor(v, vale.vueltas[i])) } : y;
		// El fantasma va con su tiempo.
		const f = typeof nf[id] === 'string' && nf[id].length < 60_000 ? Fantasma.leer(nf[id]) : null; if (f && (!vale || y.t < vale.t || !mios[id])) fantasmas[id] = nf[id] as string;
	}
	const otros: Ajustes['otros'] = {}, nh = obj(n.hechas), mio = propias(a);
	for (const k of claves(a.otros, nh)) { const x = cuentasDe(a.otros[k]), y = cuentasDe(nh[k]), m = Object.fromEntries(CUENTAS.map((c) => [c, Math.max(x[c], y[c])])) as Cuentas; if (k === a.aparato) for (const c of CUENTAS) mio[c] = Math.max(mio[c], y[c]); else otros[k] = m; }
	const cuentas = { ...mio }; for (const o of Object.values(otros)) for (const c of CUENTAS) cuentas[c] += o[c];
	const tocado = mas(n.tocado), nuevo = tocado > a.tocado, l = obj(n.luce), s = obj(n.sabe), de = (x: unknown, tope: number) => (Number.isInteger(x) && (x as number) >= 0 && (x as number) < tope ? (x as number) : 0);
	return { fantasmas, ajustes: { marcas, relojes, copas, retos, otros, cuentas, copa: nuevo ? sana(n.copa) : a.copa, ...(nuevo ? { piloto: de(l.piloto, 6), modelo: de(l.modelo, 6), pintura: de(l.pintura, PINTURAS.length) } : {}), visto: a.visto || s.visto === true, uso: a.uso || s.uso === true, luna: a.luna || s.luna === true, escuela: a.escuela || s.escuela === true, tocado: Math.max(tocado, a.tocado) } };
}
