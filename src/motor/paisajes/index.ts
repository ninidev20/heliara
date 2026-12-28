// El aire de cada pista y quién la levanta.
import type { Pista } from '../../nucleo/pista';
import type { Escenario } from '../escenario';
import { Costa } from './costa';
import { Selva } from './selva';
type C = readonly [number, number, number];
/** Colores de día y al caer el sol, y qué tan espesa es la niebla: metros, tope y cuánto sube por el cielo. */
export interface Ambiente { alto: [C, C]; bajo: [C, C]; luz: [C, C]; niebla: [C, C]; /** Cuánto cambia el aire si la pista cambia antes de la última vuelta. */ medio: number; /** Luciérnagas por el atajo y por la orilla. */ bichos?: boolean }
const PAISAJES: Record<string, { hace: (p: Pista) => Escenario; aire: Ambiente }> = {
	costa: { hace: (p) => new Costa(p), aire: { alto: [[0.02, 0.2, 0.66], [0.12, 0.1, 0.36]], bajo: [[0.4, 0.73, 0.92], [1, 0.42, 0.2]], luz: [[1.42, 1.2, 0.86], [1.38, 0.66, 0.3]], niebla: [[0.0017, 0.66, 0], [0.0017, 0.66, 0]], medio: 0.45 } },
	selva: { hace: (p) => new Selva(p), aire: { alto: [[0.1, 0.4, 0.52], [0.05, 0.09, 0.24]], bajo: [[0.5, 0.74, 0.62], [0.2, 0.36, 0.42]], luz: [[1.24, 1.16, 0.78], [0.42, 0.62, 0.82]], niebla: [[0.0085, 0.92, 0.75], [0.03, 0.97, 0.95]], medio: 0.85, bichos: true } }
};
export const paisajeDe = (id: string) => PAISAJES[id] ?? PAISAJES.costa;
