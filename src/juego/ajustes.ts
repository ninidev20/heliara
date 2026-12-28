import type { Nivel } from '../nucleo/bot';
import { PINTURAS, type Cuenta } from '../nucleo/pilotos';
export interface Ajustes { dificultad: Nivel; musica: number; efectos: number; calidad: 'auto' | 'alta' | 'baja'; nombre: string; /** Mejor carrera y mejor vuelta, por dificultad. */ marcas: Record<string, { carrera: number; vuelta: number }>; visto: boolean; /** Si ya usó un objeto alguna vez. */ uso: boolean; /** La pista escogida. */ mapa: string; /** Con qué corre. */ piloto: number; modelo: number; pintura: number; /** Lo que lleva hecho: de aquí salen las pinturas. */ cuentas: Record<Cuenta, number>; /** Si ya bajó la marea alguna vez. */ luna: boolean }
const CERO: Record<Cuenta, number> = { carreras: 0, ganadas: 0, dorados: 0, pinatas: 0, mareas: 0 };
/** Si esa pintura ya está ganada. */
export const ganada = (a: Ajustes, i: number) => { const p = PINTURAS[i]?.pide; return !!PINTURAS[i] && (!p || a.cuentas[p[0]] >= p[1]); };
const CLAVE = 'heliara.ajustes', BASE: Ajustes = { dificultad: 'normal', musica: 0.5, efectos: 0.8, calidad: 'auto', nombre: '', marcas: {}, visto: false, uso: false, mapa: 'costa', piloto: 0, modelo: 0, pintura: 0, cuentas: CERO, luna: false };
export function leerAjustes(): Ajustes { try { const a = JSON.parse(localStorage.getItem(CLAVE) ?? '{}'); return { ...BASE, ...a, marcas: { ...(a.marcas ?? {}) }, cuentas: { ...CERO, ...(a.cuentas ?? {}) } }; } catch { return { ...BASE, marcas: {}, cuentas: { ...CERO } }; } }
export function guardarAjustes(a: Ajustes) { try { localStorage.setItem(CLAVE, JSON.stringify(a)); } catch { /* sin guardar también se juega */ } }
/** Cuando cambian las reglas, las marcas empiezan de nuevo: las viejas no se pueden comparar. */
export const claveMarca = (d: Nivel, mapa: string) => (mapa === 'costa' ? `${d}-luna` : `${d}-${mapa}`);
export const reloj = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
