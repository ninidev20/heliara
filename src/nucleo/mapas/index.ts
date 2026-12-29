// Las pistas del juego, en el orden del menú.
import { Pista, type DatosMapa } from '../pista';
import { CAFETAL } from './cafetal';
import { COSTA } from './costa';
import { CARNAVAL } from './carnaval';
import { CIUDAD } from './ciudad';
import { ESCLUSAS } from './esclusas';
import { SELVA } from './selva';
export const MAPAS: readonly DatosMapa[] = [COSTA, SELVA, CIUDAD, CAFETAL, ESCLUSAS, CARNAVAL];
const hechas = new Map<string, Pista>();
/** La pista ya medida. Se mide una vez y se guarda. */
export function pistaDe(id: string): Pista { const d = MAPAS.find((m) => m.id === id) ?? COSTA; let p = hechas.get(d.id); if (!p) hechas.set(d.id, (p = new Pista(d))); return p; }
