// Humo, chispas, papelillos, sombras y huellas: cuadritos de color que viven poco.
import type { Quads } from '../motor/pintor';
interface Punto { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; dura: number; tam: number; crece: number; r: number; g: number; b: number; a: number; tipo: number; cae: number; largo: number }
export type Tono = readonly [number, number, number];
export const TONOS: Record<string, Tono> = { sol: [1, 0.78, 0.16], naranja: [1, 0.42, 0.1], blanco: [1, 0.96, 0.86], agua: [0.2, 0.95, 0.9], rosa: [1, 0.3, 0.42], humo: [0.86, 0.84, 0.9], polvo: [0.86, 0.62, 0.4], arena: [0.95, 0.85, 0.62], morado: [0.62, 0.42, 0.95], verde: [0.4, 0.85, 0.35], cafe: [0.5, 0.29, 0.16], ceniza: [0.2, 0.17, 0.19], copo: [0.62, 0.58, 0.58] };
export const NIVEL: readonly Tono[] = [TONOS.blanco, TONOS.agua, TONOS.naranja, TONOS.sol];
/** Azul, naranja y blanco: se distinguen aunque no se vea bien el rojo o el verde. */
export const NIVEL_CLARO: readonly Tono[] = [TONOS.blanco, [0.16, 0.42, 1], [1, 0.5, 0.05], [1, 1, 1]];
const Q = new Float32Array(12);
export class Chispas {
	private l: Punto[] = []; private huellas: { p: Float32Array; t: number }[] = []; private h = 0; private ultima = new Map<number, number[]>();
	constructor(public tope = 700) {}
	pon(x: number, y: number, z: number, vx: number, vy: number, vz: number, dura: number, tam: number, c: Tono, o: { a?: number; tipo?: number; cae?: number; crece?: number; largo?: number } = {}) {
		if (this.l.length >= this.tope) return;
		this.l.push({ x, y, z, vx, vy, vz, t: 0, dura, tam, crece: o.crece ?? 0, r: c[0], g: c[1], b: c[2], a: o.a ?? 1, tipo: o.tipo ?? 0, cae: o.cae ?? 0, largo: o.largo ?? 0 });
	}
	/** Marca de llanta: une el punto de ahora con el del cuadro anterior. */
	huella(id: number, x: number, y: number, z: number, lx: number, lz: number, sigue: boolean) {
		const a = this.ultima.get(id), w = 0.13;
		if (!sigue) { this.ultima.delete(id); return; }
		const n = [x - lx * w, y, z - lz * w, x + lx * w, y, z + lz * w];
		if (a) { if (Math.hypot(a[0] - n[0], a[2] - n[2]) < 0.35) return; const p = new Float32Array([a[0], a[1], a[2], a[3], a[4], a[5], n[3], n[4], n[5], n[0], n[1], n[2]]); this.huellas[this.h++ % 420] = { p, t: 0 }; }
		this.ultima.set(id, n);
	}
	limpiar() { this.l = []; this.huellas = []; this.h = 0; this.ultima.clear(); }
	avanzar(dt: number) {
		for (const p of this.l) { p.t += dt; p.vy -= p.cae * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.cae > 6 && p.vx) { p.vx *= 1 - dt; p.vz *= 1 - dt; } }
		this.l = this.l.filter((p) => p.t < p.dura);
		for (const h of this.huellas) h.t += dt;
	}
	/** Los cuadritos miran siempre a la cámara: `d` y `u` son su derecha y su arriba. */
	pintar(q: Quads, suelo: Quads, d: ArrayLike<number>, u: ArrayLike<number>) {
		for (const h of this.huellas) if (h.t < 9) suelo.pon(h.p, 0.1, 0.07, 0.14, 0.34 * Math.min(1, (9 - h.t) / 3), 0);
		for (const p of this.l) {
			const k = p.t / p.dura, s = p.tam * (1 + p.crece * k), a = p.a * (p.tipo === 1 ? 1 - k : k > 0.7 ? (1 - k) / 0.3 : 1);
			if (p.largo) { const l = Math.hypot(p.vx, p.vy, p.vz) || 1, fx = (p.vx / l) * p.largo, fy = (p.vy / l) * p.largo, fz = (p.vz / l) * p.largo; Q.set([p.x - d[0] * s, p.y - d[1] * s, p.z - d[2] * s, p.x + d[0] * s, p.y + d[1] * s, p.z + d[2] * s, p.x + d[0] * s + fx, p.y + d[1] * s + fy, p.z + d[2] * s + fz, p.x - d[0] * s + fx, p.y - d[1] * s + fy, p.z - d[2] * s + fz]); }
			else for (let i = 0; i < 4; i++) { const h = i === 1 || i === 2 ? s : -s, v = i > 1 ? s : -s; Q[i * 3] = p.x + d[0] * h + u[0] * v; Q[i * 3 + 1] = p.y + d[1] * h + u[1] * v; Q[i * 3 + 2] = p.z + d[2] * h + u[2] * v; }
			q.pon(Q, p.r, p.g, p.b, a, p.tipo);
		}
	}
}
