// El aire de cada pista y quién la levanta.
import type { Pista } from '../../nucleo/pista';
import type { Escenario } from '../escenario';
import { Cafetal } from './cafetal';
import { Carnaval } from './carnaval';
import { Ciudad } from './ciudad';
import { Costa } from './costa';
import { Esclusas } from './esclusas';
import { Selva } from './selva';
type C = readonly [number, number, number];
/** Colores de día y al caer el sol, y qué tan espesa es la niebla: metros, tope y cuánto sube por el cielo. */
export interface Ambiente { alto: [C, C]; bajo: [C, C]; luz: [C, C]; niebla: [C, C]; /** Cuánto cambia el aire si la pista cambia antes de la última vuelta. */ medio: number; /** Luciérnagas por el atajo y por la orilla. */ bichos?: boolean; /** De noche: cielo oscuro, edificios con luces al fondo y el carro alumbra. `faro`: cuánto, antes y después del apagón. */ noche?: boolean; /** Con el cambio se va la luz. */ apaga?: boolean; /** Fuegos artificiales y papelillo. */ fuegos?: boolean; faro?: [number, number]; /** Al cambiar cae ceniza: lo que mira hacia arriba se pone gris y llueven copos. */ ceniza?: boolean }
const PAISAJES: Record<string, { hace: (p: Pista) => Escenario; aire: Ambiente }> = {
	costa: { hace: (p) => new Costa(p), aire: { alto: [[0.02, 0.2, 0.66], [0.12, 0.1, 0.36]], bajo: [[0.4, 0.73, 0.92], [1, 0.42, 0.2]], luz: [[1.42, 1.2, 0.86], [1.38, 0.66, 0.3]], niebla: [[0.0017, 0.66, 0], [0.0017, 0.66, 0]], medio: 0.45 } },
	selva: { hace: (p) => new Selva(p), aire: { alto: [[0.1, 0.4, 0.52], [0.05, 0.09, 0.24]], bajo: [[0.5, 0.74, 0.62], [0.2, 0.36, 0.42]], luz: [[1.24, 1.16, 0.78], [0.42, 0.62, 0.82]], niebla: [[0.0085, 0.92, 0.75], [0.03, 0.97, 0.95]], medio: 0.85, bichos: true } },
	ciudad: { hace: (p) => new Ciudad(p), aire: { alto: [[0.035, 0.045, 0.17], [0.008, 0.02, 0.08]], bajo: [[0.3, 0.17, 0.4], [0.05, 0.1, 0.24]], luz: [[0.34, 0.42, 0.72], [0.5, 0.68, 1.02]], niebla: [[0.0024, 0.8, 0], [0.0024, 0.8, 0]], medio: 1, noche: true, apaga: true, faro: [0.5, 1.5] } },
	cafetal: { hace: (p) => new Cafetal(p), aire: { alto: [[0.05, 0.26, 0.66], [0.05, 0.042, 0.055]], bajo: [[0.62, 0.8, 0.9], [0.4, 0.17, 0.09]], luz: [[1.36, 1.22, 0.94], [0.86, 0.5, 0.34]], niebla: [[0.0026, 0.7, 0], [0.005, 0.8, 0.3]], medio: 0.9, ceniza: true } },
	esclusas: { hace: (p) => new Esclusas(p), aire: { alto: [[0.03, 0.24, 0.6], [0.06, 0.12, 0.34]], bajo: [[0.55, 0.78, 0.86], [1, 0.6, 0.28]], luz: [[1.4, 1.22, 0.9], [1.42, 0.86, 0.42]], niebla: [[0.0019, 0.68, 0], [0.0022, 0.7, 0]], medio: 0.6 } },
	carnaval: { hace: (p) => new Carnaval(p), aire: { alto: [[0.025, 0.022, 0.12], [0.05, 0.012, 0.13]], bajo: [[0.24, 0.1, 0.32], [0.46, 0.13, 0.27]], luz: [[0.36, 0.36, 0.68], [0.46, 0.36, 0.62]], niebla: [[0.0022, 0.8, 0], [0.0022, 0.8, 0]], medio: 0.8, noche: true, fuegos: true, faro: [0.35, 0.35] } }
};
export const paisajeDe = (id: string) => PAISAJES[id] ?? PAISAJES.costa;
