import { expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { LEMA } from '../src/config';
import { ACCIONES } from '../src/juego/teclas';
import { COPAS } from '../src/nucleo/copas';
import { PASOS } from '../src/nucleo/escuela';
import { MAPAS, pistaDe } from '../src/nucleo/mapas';
import { objetosDe } from '../src/nucleo/objetos';
import { CARROS, PILOTOS, PINTURAS } from '../src/nucleo/pilotos';
import { RETOS } from '../src/nucleo/retos';
import { EN } from '../src/textos/en';
/** Nombres propios: se dicen igual en los dos idiomas. */
const IGUAL = new Set(['Raspadura', 'Concolón', 'Talingo', 'Diablo rojo', 'Culeco', 'Mango', 'Veranera', 'Luna', 'Oro', 'Heliconia']);
const archivos = ['src/interfaz', 'src/juego'].flatMap((d) => readdirSync(d).map((f) => `${d}/${f}`)).filter((f) => /\.(svelte|ts)$/.test(f));
/** Las frases entre comillas de cada llamada a T(...), también si escoge entre varias. */
function frases(s: string) {
	const r: string[] = [];
	for (const m of s.matchAll(/\bT\(/g)) { let i = m.index + 2, n = 1; const de = i; while (n && i < s.length) { const c = s[i]; if (c === "'") { let k = i + 1; while (s[k] !== "'") k += s[k] === '\\' ? 2 : 1; i = k; } else if (c === '(') n++; else if (c === ')') n--; i++; } for (const q of s.slice(de, i - 1).matchAll(/'((?:[^'\\]|\\.)*)'/g)) r.push(q[1]); }
	return r;
}
/** Listas de frases que se pintan con una variable. */
const frasesDe = (f: string) => [...readFileSync(f, 'utf8').match(/trae = \[(.*?)\]/s)![1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const datos = () => [LEMA, ...MAPAS.flatMap((m) => [m.nombre, m.lugar, m.voz.ultima, m.voz.tu, m.voz.tuQue, `¡{0} ${m.voz.otro}`, m.voz.cierra, m.voz.atajo, m.voz.llena, ...objetosDe(pistaDe(m.id).datos).flatMap((o) => [o.nombre, o.que, o.cargado])]), ...PILOTOS.flatMap((p) => [p.que, p.genio]), ...CARROS.map((c) => c.mana), ...PINTURAS.flatMap((p) => [p.nombre, p.como]), ...COPAS.map((c) => c.nombre), ...RETOS.flatMap((r) => [r.nombre, r.que]), ...PASOS.map((p) => p.que), ...ACCIONES.map((a) => a[1]), ...frasesDe('src/interfaz/Completo.svelte')];

test('todo lo que se lee está en inglés', () => {
	const usadas = new Set([...archivos.flatMap((f) => frases(readFileSync(f, 'utf8'))), ...datos()].filter((q) => /\p{L}{2}/u.test(q))), clave = /^[a-z]+$/;
	const faltan = [...usadas].filter((q) => !(q in EN) && !IGUAL.has(q) && !clave.test(q)); expect(faltan).toEqual([]);
});
test('cada frase lleva los mismos huecos en los dos idiomas', () => { for (const [es, en] of Object.entries(EN)) { const h = (s: string) => [...s.matchAll(/\{\d\}/g)].map((q) => q[0]).sort().join(); expect([es, h(en)]).toEqual([es, h(es)]); expect(en.trim()).toBe(en); } });
test('nada quedó escrito a mano en la interfaz', () => {
	const sueltas: string[] = [];
	for (const f of archivos.filter((q) => q.endsWith('.svelte'))) {
		const s = readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, ''); let t = '', n = 0;
		for (const c of s) { if (c === '{') n++; else if (c === '}') { n--; t += '¤'; } else if (!n) t += c; }
		for (const q of t.matchAll(/>([^<]*\p{L}{2,}[^<]*)</gu)) if (!/^(\s|km\/h|II)*$/.test(q[1].replace(/¤/g, ''))) sueltas.push(`${f}: ${q[1].trim()}`);
		for (const q of t.matchAll(/(?:aria-label|placeholder)="([^"]*\p{L}{2}[^"]*)"/gu)) sueltas.push(`${f}: ${q[1]}`);
	}
	expect(sueltas).toEqual([]);
});
