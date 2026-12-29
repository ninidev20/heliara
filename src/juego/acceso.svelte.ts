// La demo y el juego completo. En la demo se puede mirar todo, pero correr solo en lo que dice `DEMO`.
import { DEMO } from '../config';
import { CARROS, PILOTOS } from '../nucleo/pilotos';
import { RETOS } from '../nucleo/retos';
const v = $state({ completo: document.querySelector<HTMLMetaElement>('meta[name="heliara:demo"]')?.content !== 'si' });
export const acceso = {
	get completo() { return v.completo; },
	mapa: (id: string) => v.completo || (DEMO.mapas as readonly string[]).includes(id),
	piloto: (i: number) => v.completo || (DEMO.pilotos as readonly string[]).includes(PILOTOS[i]?.id),
	modelo: (i: number) => v.completo || (DEMO.carros as readonly string[]).includes(CARROS[i]?.id),
	reto: (i: number) => acceso.mapa(RETOS[i]?.mapa ?? ''),
	/** Lo llamará la compra, cuando exista y NiniDev20 la encienda. */
	abrir() { v.completo = true; }
};
