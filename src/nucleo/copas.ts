// Copas: varias pistas seguidas, con puntos. Se puede dejar a medias: todo el estado cabe en unas líneas.
import { completar, type Inscrito } from './carrera';
import type { Nivel } from './bot';
import { MAPAS } from './mapas';

export interface Copa { id: string; nombre: string; mapas: readonly string[] }
export const COPAS: readonly Copa[] = [{ id: 'raspao', nombre: 'Copa Raspao', mapas: ['costa', 'selva', 'ciudad'] }, { id: 'tambor', nombre: 'Copa Tambor', mapas: ['cafetal', 'esclusas', 'carnaval'] }, { id: 'heliara', nombre: 'Gran Copa Heliara', mapas: ['costa', 'cafetal', 'ciudad', 'esclusas', 'selva', 'carnaval'] }];
export const PUNTOS = [10, 7, 5, 3, 2, 1] as const;
export interface Corrida {
	copa: string; dificultad: Nivel; semilla: number;
	/** Los seis de toda la copa. El primero eres tú. */
	gente: Inscrito[];
	/** Puntos de cada uno, y en qué lugar llegó en cada carrera ya corrida. */
	puntos: number[]; lugares: number[][];
}
export const copaDe = (id: string) => COPAS.find((c) => c.id === id) ?? COPAS[0];
export function empezarCopa(id: string, yo: Inscrito, dificultad: Nivel, semilla: number): Corrida { return { copa: id, dificultad, semilla, gente: completar([yo], semilla), puntos: [0, 0, 0, 0, 0, 0], lugares: [[], [], [], [], [], []] }; }
/** En qué carrera va, contando desde cero. */
export const vaEn = (c: Corrida) => c.lugares[0].length;
export const acabada = (c: Corrida) => vaEn(c) >= copaDe(c.copa).mapas.length;
/** `orden`: quién llegó primero, segundo... por su número en la copa. */
export function anotar(c: Corrida, orden: readonly number[]): Corrida {
	const puntos = [...c.puntos], lugares = c.lugares.map((l) => [...l]); orden.forEach((i, l) => { puntos[i] += PUNTOS[l] ?? 0; lugares[i].push(l + 1); }); return { ...c, puntos, lugares };
}
/** Cómo va la copa. El empate lo gana quien llegó mejor en la última carrera. */
export const posiciones = (c: Corrida): number[] => [0, 1, 2, 3, 4, 5].sort((a, b) => c.puntos[b] - c.puntos[a] || (c.lugares[a].at(-1) ?? 9) - (c.lugares[b].at(-1) ?? 9) || a - b);
/** La salida: en la primera sales de último; después, quien va ganando sale atrás. */
export const parrilla = (c: Corrida): number[] => (vaEn(c) ? posiciones(c).reverse() : [1, 2, 3, 4, 5, 0]);
/** Una copa guardada se vuelve a abrir solo si está sana. */
export function sana(c: unknown): Corrida | null {
	const q = c as Corrida | null; try { return q && COPAS.some((k) => k.id === q.copa) && copaDe(q.copa).mapas.every((m) => MAPAS.some((d) => d.id === m)) && q.gente.length === 6 && q.puntos.length === 6 && q.lugares.length === 6 && q.lugares.every((l) => l.length === q.lugares[0].length) && !acabada(q) ? q : null; } catch { return null; }
}
