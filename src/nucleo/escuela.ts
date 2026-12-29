// La escuela: un minuto a solas en la pista. Cada paso se aprende haciéndolo; nada se lee antes de correr.
import type { Carrera } from './carrera';
import type { Carro } from './carro';
import { O } from './objetos';

export interface Paso { id: 'mangos' | 'derrape' | 'turbo' | 'pinata' | 'objeto' | 'luna' | 'atajo'; que: string; n: number }
export const PASOS: readonly Paso[] = [
	{ id: 'mangos', que: 'Recoge 3 mangos', n: 3 },
	{ id: 'derrape', que: 'Suelta 2 derrapes con chispas', n: 2 },
	{ id: 'turbo', que: 'Quema el sol', n: 1 },
	{ id: 'pinata', que: 'Rompe una piñata', n: 1 },
	{ id: 'objeto', que: 'Usa tu objeto', n: 1 },
	{ id: 'luna', que: 'Pasa por el arco de la luna', n: 1 },
	{ id: 'atajo', que: 'Métete por el atajo', n: 1 }
];
export class Escuela {
	paso = 0; va = 0;
	/** Mayor que cero mientras se celebra el paso que acaba de salir. */
	bien = 0;
	get lista() { return this.paso >= PASOS.length; }
	/** Devuelve verdadero en el tic en que un paso queda hecho. */
	tic(c: Carrera, k: Carro, dt: number): boolean {
		if (this.lista || c.t < 0) return false;
		if (this.bien > 0) { this.bien -= dt; if (this.bien <= 0) { this.paso++; this.va = 0; } return false; }
		const p = PASOS[this.paso], hubo = (q: string, min = 0) => k.sucesos.filter((s) => s.que === q && s.n >= min).length;
		switch (p.id) {
			case 'mangos': this.va += hubo('mango'); break;
			case 'derrape': if (c.t > 1) this.va += hubo('empujon', 1); break;
			// Lo que hace falta para cada paso está a mano: nadie se queda esperando.
			case 'turbo': if (k.quemando) this.va = Math.min(1, this.va + dt / 1.2); else k.tanque = Math.max(k.tanque, 0.5); break;
			case 'pinata': if (k.bolsa.length || k.rueda > 0) this.va = 1; break;
			case 'objeto': if (hubo('usa')) this.va = 1; else if (!k.bolsa.length && !(k.rueda > 0)) k.bolsa.push(O.bola); break;
			case 'luna': if (hubo('marea')) this.va = 1; else k.luna = 1; break;
			case 'atajo': c.cerrara = c.t + 4; if (hubo('atajo')) this.va = 1; break;
		}
		if (this.va < p.n - 1e-6) return false;
		this.va = p.n; this.bien = 0.9; return true;
	}
}
