import type { Nivel } from '../nucleo/bot';
export interface Ajustes { dificultad: Nivel; musica: number; efectos: number; calidad: 'auto' | 'alta' | 'baja'; nombre: string; /** Mejor carrera y mejor vuelta, por dificultad. */ marcas: Record<string, { carrera: number; vuelta: number }>; visto: boolean; /** Si ya usó un objeto alguna vez. */ uso: boolean }
const CLAVE = 'heliara.ajustes', BASE: Ajustes = { dificultad: 'normal', musica: 0.5, efectos: 0.8, calidad: 'auto', nombre: '', marcas: {}, visto: false, uso: false };
export function leerAjustes(): Ajustes { try { const a = JSON.parse(localStorage.getItem(CLAVE) ?? '{}'); return { ...BASE, ...a, marcas: { ...(a.marcas ?? {}) } }; } catch { return { ...BASE, marcas: {} }; } }
export function guardarAjustes(a: Ajustes) { try { localStorage.setItem(CLAVE, JSON.stringify(a)); } catch { /* sin guardar también se juega */ } }
/** Las marcas de cuando no había objetos se guardan aparte: no se pueden comparar. */
export const claveMarca = (d: Nivel) => `${d}-objetos`;
export const reloj = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
