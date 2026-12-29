// Doce retos cortos. Cada uno pide hacer algo un número de veces; la medalla sale de lo que tardes.
import type { Carrera } from './carrera';
import type { Carro } from './carro';

export type Cuenta = 'mango' | 'rompe' | 'pirueta' | 'dorado' | 'turbo' | 'diste' | 'marea' | 'limpia' | 'intacta' | 'vuelta' | 'gana';
export interface Reto {
	id: string; nombre: string; que: string; mapa: string; cuenta: Cuenta; n: number;
	/** Segundos para oro, plata y bronce. Pasado el bronce, se acaba. */
	tiempos: [number, number, number];
	/** Con rivales y sus objetos, o a solas. */
	rivales?: boolean;
	/** El carro que toca. Sin esto, el tuyo. */
	modelo?: number;
	/** La pista empieza ya cambiada. */
	abierto?: boolean;
}
export const RETOS: readonly Reto[] = [
	{ id: 'cosecha', nombre: 'La cosecha', que: 'Recoge 15 mangos', mapa: 'costa', cuenta: 'mango', n: 15, tiempos: [26, 34, 46] },
	{ id: 'pinatero', nombre: 'Piñatero', que: 'Rompe 7 piñatas', mapa: 'costa', cuenta: 'rompe', n: 7, tiempos: [44, 54, 72] },
	{ id: 'dorado', nombre: 'Dorado puro', que: 'Suelta 4 derrapes dorados', mapa: 'selva', cuenta: 'dorado', n: 4, tiempos: [34, 46, 65] },
	{ id: 'quema', nombre: 'Quema de sol', que: 'Quema el turbo por 8 segundos en total', mapa: 'selva', cuenta: 'turbo', n: 8, tiempos: [52, 62, 78] },
	{ id: 'charcos', nombre: 'Sobre mojado', que: 'Da una vuelta sin tocar un borde', mapa: 'ciudad', cuenta: 'limpia', n: 1, tiempos: [40, 44, 54] },
	{ id: 'lunero', nombre: 'Lunero', que: 'Llena la luna, pasa por su arco y apaga la ciudad', mapa: 'ciudad', cuenta: 'marea', n: 1, tiempos: [62, 78, 100] },
	{ id: 'voladora', nombre: 'La voladora', que: 'Cae de 3 rampas haciendo pirueta', mapa: 'cafetal', cuenta: 'pirueta', n: 3, tiempos: [31, 38, 60] },
	{ id: 'ceniza', nombre: 'Lluvia de ceniza', que: 'Da una vuelta con el volcán despierto, en La Nevera', mapa: 'cafetal', cuenta: 'vuelta', n: 1, tiempos: [36, 39, 46], modelo: 3, abierto: true },
	{ id: 'grua', nombre: 'Ojo con la grúa', que: 'Da dos vueltas sin que te toque un contenedor', mapa: 'esclusas', cuenta: 'intacta', n: 2, tiempos: [68, 74, 86] },
	{ id: 'punteria', nombre: 'Puntería', que: 'Dale a 3 rivales con objetos', mapa: 'esclusas', cuenta: 'diste', n: 3, tiempos: [50, 75, 110], rivales: true },
	{ id: 'desfile', nombre: 'Entre carrozas', que: 'Da una vuelta con el desfile en la calle, sin chocar una carroza', mapa: 'carnaval', cuenta: 'intacta', n: 1, tiempos: [32.5, 36, 44], abierto: true },
	{ id: 'ultimo', nombre: 'De último a primero', que: 'Sal de último y termina la vuelta de primero', mapa: 'carnaval', cuenta: 'gana', n: 1, tiempos: [36.5, 39, 45], rivales: true }
];
/** Medalla de ese tiempo: 0 oro, 1 plata, 2 bronce, 3 ninguna. */
export const medallaReto = (r: Reto, t: number | undefined) => { const n = t ? r.tiempos.findIndex((m) => t < m + 0.005) : -1; return n < 0 ? 3 : n; };
/** Mira la carrera y lleva la cuenta. */
export class Vigia {
	va = 0; estado: 'sigue' | 'hecho' | 'fallo' = 'sigue'; por = ''; t = 0; private gira = false;
	constructor(readonly reto: Reto) {}
	tic(c: Carrera, k: Carro, dt: number) {
		if (this.estado !== 'sigue' || c.t < 0) return; const r = this.reto, q = r.cuenta; this.t = c.t;
		if (q === 'turbo') { if (k.quemando) this.va = Math.min(r.n, this.va + dt); }
		for (const { que, n } of k.sucesos) {
			if ((que === q && q !== 'turbo' && q !== 'pirueta') || (q === 'dorado' && que === 'empujon' && n === 3) || (q === 'pirueta' && que === 'cae' && n > 0.5 && this.gira)) this.va++;
			else if (que === 'vuelta' && (q === 'limpia' || q === 'intacta')) this.va++;
			else if (que === 'vuelta' && q === 'gana') { if (c.lugar(k.id) === 1) this.va++; else this.falla('Alguien llegó antes'); }
			else if (que === 'muro' && q === 'limpia' && n > 5) this.falla('Tocaste un borde');
			else if (que === 'cajon' && (q === 'limpia' || q === 'intacta')) this.falla(n ? 'Chocaste una carroza' : 'Te tocó un contenedor');
		}
		this.gira = k.pirueta > 0.4;
		if (this.estado === 'sigue') { if (this.va >= r.n - 1e-6) this.estado = 'hecho'; else if (this.t > r.tiempos[2]) this.falla('Se acabó el tiempo'); }
	}
	private falla(por: string) { if (this.estado === 'sigue') { this.estado = 'fallo'; this.por = por; } }
}
