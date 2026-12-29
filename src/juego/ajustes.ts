import type { Nivel } from '../nucleo/bot';
import type { Lengua } from './idioma.svelte';
import type { Teclas } from './teclas';
import { sana, type Corrida } from '../nucleo/copas';
import { Fantasma, REGLAS } from '../nucleo/fantasma';
import { PINTURAS, type Cuenta } from '../nucleo/pilotos';
/** Contrarreloj en una pista: el mejor tiempo y la mejor vuelta con cada carro (0 si no hay). */
export interface Tiempos { v: number; t: number; vueltas: number[] }
export interface Ajustes { dificultad: Nivel; musica: number; efectos: number; calidad: 'auto' | 'alta' | 'baja'; nombre: string; /** Mejor carrera y mejor vuelta, por dificultad. */ marcas: Record<string, { carrera: number; vuelta: number }>; visto: boolean; /** Contrarreloj, por pista. */ relojes: Record<string, Tiempos>; /** La copa que dejó a medias. */ copa: Corrida | null; /** El mejor lugar en cada copa y dificultad: 1, 2 o 3. */ copas: Record<string, number>; /** La mejor marca en cada reto. */ retos: Record<string, number>; /** Si ya usó un objeto alguna vez. */ uso: boolean; /** La pista escogida. */ mapa: string; /** Con qué corre. */ piloto: number; modelo: number; pintura: number; /** Lo que lleva hecho: de aquí salen las pinturas. */ cuentas: Record<Cuenta, number>; /** Si ya bajó la marea alguna vez. */ luna: boolean; idioma: Lengua; teclas: Teclas; /** Botones de dedo a la izquierda, y su tamaño. */ zurdo: boolean; dedos: number; /** Acelera sin tener la tecla puesta. */ solo: boolean; /** Menos movimiento de cámara. */ quieta: boolean; /** Colores que se distinguen sin ver bien el rojo o el verde. */ contraste: boolean; /** Si ya pasó por la escuela. */ escuela: boolean; /** Si muestra los gestos de los demás. */ gestos: boolean }
const CERO: Record<Cuenta, number> = { carreras: 0, ganadas: 0, dorados: 0, pinatas: 0, mareas: 0, copas: 0, trofeos: 0, oros: 0, golpes: 0 };
/** Si esa pintura ya está ganada. */
export const ganada = (a: Ajustes, i: number) => { const p = PINTURAS[i]?.pide; return !!PINTURAS[i] && (!p || a.cuentas[p[0]] >= p[1]); };
const CLAVE = 'heliara.ajustes', BASE: Ajustes = { dificultad: 'normal', musica: 0.5, efectos: 0.8, calidad: 'auto', nombre: '', marcas: {}, relojes: {}, copa: null, copas: {}, retos: {}, visto: false, uso: false, mapa: 'costa', piloto: 0, modelo: 0, pintura: 0, cuentas: CERO, luna: false, idioma: 'auto', teclas: {}, zurdo: false, dedos: 1, solo: false, quieta: false, contraste: false, escuela: false, gestos: true };
export function leerAjustes(): Ajustes { const quieta = matchMedia('(prefers-reduced-motion: reduce)').matches; try { const a = JSON.parse(localStorage.getItem(CLAVE) ?? '{}'); return { ...BASE, quieta, ...a, teclas: { ...(a.teclas ?? {}) }, marcas: { ...(a.marcas ?? {}) }, relojes: { ...(a.relojes ?? {}) }, copa: sana(a.copa), copas: { ...(a.copas ?? {}) }, retos: { ...(a.retos ?? {}) }, cuentas: { ...CERO, ...(a.cuentas ?? {}) } }; } catch { return { ...BASE, quieta, teclas: {}, marcas: {}, relojes: {}, copas: {}, retos: {}, cuentas: { ...CERO } }; } }
export function guardarAjustes(a: Ajustes) { try { localStorage.setItem(CLAVE, JSON.stringify(a)); } catch { /* sin guardar también se juega */ } }
/** Cuando cambian las reglas, las marcas empiezan de nuevo: las viejas no se pueden comparar. */
export const claveMarca = (d: Nivel, mapa: string) => (mapa === 'costa' ? `${d}-luna` : `${d}-${mapa}`);
export const reloj = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
export const cuanto = (t: number) => t.toFixed(2);
/** Los tiempos de una pista, si son de estas mismas reglas. */
export const tiemposDe = (a: Ajustes, mapa: string): Tiempos | undefined => { const t = a.relojes[mapa]; return t?.v === REGLAS ? t : undefined; };
const caja = (mapa: string) => `heliara.fantasma.${mapa}`;
export function leerFantasma(mapa: string) { try { return Fantasma.leer(localStorage.getItem(caja(mapa))); } catch { return null; } }
export function guardarFantasma(mapa: string, f: Fantasma) { try { localStorage.setItem(caja(mapa), f.guardar()); } catch { /* sin guardar también se juega */ } }
