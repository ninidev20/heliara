// Lo que viaja entre el navegador y la sala. Lo que se dice pocas veces va en JSON; los carros, en binario.
import type { Carro, Suceso } from '../nucleo/carro';
import { TIPOS, type Cosa } from '../nucleo/objetos';

export const VERSION = 7;
/** Cuántas veces por segundo se manda el carro propio y cuántas reparte la sala. */
export const ENVIOS = 15;
export interface Gente { id: number; nombre: string; piloto: number; modelo: number; pintura: number; /** Por cuál de las `opciones` vota, o -1. */ voto: number; /** Se le fue la señal y se le guarda el puesto. */ cayo: boolean }
/** Lo que se le puede decir a alguien que no se conoce. No hay chat escrito, a propósito. */
export const GESTOS = ['¡Hola!', '¡Buena!', '¡Ay!', '¡Gracias!', '¡Cuidado!', '¡Otra!'] as const;
/** Cuánto se le guarda el puesto a quien se le cae la señal, y cada cuánto se puede mandar un gesto. */
export const GUARDA = 20, CALMA = 1.2;
export interface Puesto { nombre: string; piloto: number; modelo: number; pintura: number; /** Número de la persona que lo maneja, o -1 si es un rival de relleno. */ de: number }
export type DelNavegador = { que: 'hola'; v: number; nombre: string; piloto: number; modelo: number; pintura: number; /** La pista que quiere quien abre la sala. */ mapa: string; /** Para volver a su puesto si se cayó la señal. */ llave?: string } | { que: 'empezar' } | { que: 'voto'; n: number } | { que: 'gesto'; n: number } | { que: 'chao' } | { que: 'usa'; atras: boolean } | { que: 'marea' } | { que: 'eco'; t: number };
export type DelServidor =
	| { que: 'sala'; codigo: string; privada: boolean; mapa: string; tu: number; jefe: number; gente: Gente[]; /** Segundos para arrancar; null si espera al jefe. */ en: number | null; corriendo: boolean; /** Pistas por las que se vota. */ opciones: string[]; /** Solo la sabe quien la recibe. */ llave: string }
	| { que: 'gesto'; de: number; n: number }
	| { que: 'larga'; mapa: string; semilla: number; parrilla: Puesto[]; vueltas: number; t: number }
	| { que: 'pasa'; /** Carro, qué le pasó y con qué. */ l: [number, Suceso, number][] }
	| { que: 'fin'; tabla: { i: number; t: number }[]; otra: number }
	| { que: 'eco'; t: number }
	| { que: 'no'; por: 'llena' | 'version' | 'no-hay' | 'quieto' | 'cupo' };

export interface Estado { i: number; t: number; x: number; y: number; z: number; rumbo: number; vel: number; cruce: number; timon: number; derrape: number; nivel: number; fuego: boolean; aire: boolean; llego: number }
export const LARGO_ESTADO = 30;
export function escribir(d: DataView, o: number, e: Estado) {
	d.setUint8(o, e.i); d.setUint8(o + 1, (e.derrape + 1) | (e.nivel << 2) | (e.fuego ? 16 : 0) | (e.aire ? 32 : 0));
	d.setFloat32(o + 2, e.t); d.setFloat32(o + 6, e.x); d.setFloat32(o + 10, e.y); d.setFloat32(o + 14, e.z);
	d.setInt16(o + 18, Math.round((e.rumbo / Math.PI) * 32000)); d.setInt16(o + 20, Math.round(e.vel * 200)); d.setInt8(o + 22, Math.round(e.cruce * 100)); d.setInt8(o + 23, Math.round(e.timon * 100)); d.setFloat32(o + 24, e.llego);
}
export function leer(d: DataView, o: number): Estado {
	const b = d.getUint8(o + 1);
	return { i: d.getUint8(o), derrape: (b & 3) - 1, nivel: (b >> 2) & 3, fuego: !!(b & 16), aire: !!(b & 32), t: d.getFloat32(o + 2), x: d.getFloat32(o + 6), y: d.getFloat32(o + 10), z: d.getFloat32(o + 14), rumbo: (d.getInt16(o + 18) / 32000) * Math.PI, vel: d.getInt16(o + 20) / 200, cruce: d.getInt8(o + 22) / 100, timon: d.getInt8(o + 23) / 100, llego: d.getFloat32(o + 24) };
}
export const estadoDe = (c: Carro, t: number): Estado => ({ i: c.id, t, x: c.x, y: c.y, z: c.z, rumbo: c.rumbo, vel: c.vel, cruce: c.cruce, timon: c.timon, derrape: c.derrape, nivel: c.nivel, fuego: c.quemando || c.empuje > 0, aire: c.aire > 0.05, llego: c.llego });
export const sano = (e: Estado) => [e.t, e.x, e.y, e.z, e.rumbo, e.vel, e.llego].every(Number.isFinite) && Math.abs(e.x) < 400 && Math.abs(e.z) < 400 && Math.abs(e.y) < 80;
/** Algo suelto en la pista, visto desde lejos: basta con saber qué es y dónde va. */
export interface Suelta { id: number; que: Cosa['que']; x: number; y: number; z: number }
const LARGO_COSA = 8;
/** Una foto de la carrera: reloj, si el atajo está abierto, todos los carros y lo que anda suelto. */
export function escribirFoto(t: number, abierto: boolean, carros: Carro[], cosas: Cosa[] = []): ArrayBuffer {
	const fin = 6 + carros.length * LARGO_ESTADO, b = new ArrayBuffer(fin + cosas.length * LARGO_COSA), d = new DataView(b);
	d.setFloat32(0, t); d.setUint8(4, abierto ? 1 : 0); d.setUint8(5, carros.length);
	carros.forEach((c, i) => escribir(d, 6 + i * LARGO_ESTADO, estadoDe(c, t)));
	cosas.forEach((c, i) => { const o = fin + i * LARGO_COSA; d.setUint8(o, c.id); d.setUint8(o + 1, TIPOS.indexOf(c.que)); d.setInt16(o + 2, Math.round(c.x * 60)); d.setInt16(o + 4, Math.round(c.y * 60)); d.setInt16(o + 6, Math.round(c.z * 60)); });
	return b;
}
export function leerFoto(b: ArrayBuffer): { t: number; abierto: boolean; carros: Estado[]; cosas: Suelta[] } | null {
	if (b.byteLength < 6) return null;
	const d = new DataView(b), n = d.getUint8(5), fin = 6 + n * LARGO_ESTADO, q = (b.byteLength - fin) / LARGO_COSA; if (q < 0 || !Number.isInteger(q)) return null;
	return { t: d.getFloat32(0), abierto: d.getUint8(4) === 1, carros: Array.from({ length: n }, (_v, i) => leer(d, 6 + i * LARGO_ESTADO)), cosas: Array.from({ length: q }, (_v, i) => { const o = fin + i * LARGO_COSA; return { id: d.getUint8(o), que: TIPOS[d.getUint8(o + 1)] ?? 'bola', x: d.getInt16(o + 2) / 60, y: d.getInt16(o + 4) / 60, z: d.getInt16(o + 6) / 60 }; }) };
}
/** Apodos cortos y sin rarezas; vacío si no queda nada. */
export const apodo = (n: unknown) => (typeof n === 'string' ? n.normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14) : '');
/** Códigos de sala sin letras que se confundan. */
export const CODIGO = /^[A-HJ-NP-Z2-9]{5}$/;
