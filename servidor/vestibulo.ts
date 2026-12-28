// Junta a la gente que no se conoce: siempre manda a la sala abierta más llena.
import { CUPO } from '../src/nucleo/carrera';
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const codigoNuevo = (n: () => number = Math.random) => Array.from({ length: 5 }, () => LETRAS[Math.floor(n() * LETRAS.length)]).join('');
export class Vestibulo {
	private salas = new Map<string, { gente: number; cabe: boolean; vista: number }>();
	constructor(private ahora: () => number = Date.now, private azar: () => number = Math.random) {}
	/** A qué sala va quien busca carrera. El puesto se aparta ya, para que dos no caigan en el último. */
	buscar(): string {
		const t = this.ahora(); let mejor = '', n = -1;
		for (const [c, s] of this.salas) { if (t - s.vista > 90_000) { this.salas.delete(c); continue; } if (s.cabe && s.gente < CUPO && s.gente > n) { mejor = c; n = s.gente; } }
		if (!mejor) { mejor = codigoNuevo(this.azar); this.salas.set(mejor, { gente: 0, cabe: true, vista: t }); }
		this.salas.get(mejor)!.gente++;
		return mejor;
	}
	/** Cada sala abierta cuenta cómo va; las vacías se borran. */
	cuenta(codigo: string, gente: number, cabe: boolean) { if (!gente) this.salas.delete(codigo); else this.salas.set(codigo, { gente, cabe, vista: this.ahora() }); }
	get abiertas() { return this.salas.size; }
}
