/** Azar repetible: la misma semilla da la misma carrera. */
export class Azar {
	constructor(private s: number) { this.s = s >>> 0 || 1; }
	n() { let t = (this.s = (this.s + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
	entre(a: number, b: number) { return a + (b - a) * this.n(); }
	entero(n: number) { return Math.floor(this.n() * n); }
	de<T>(l: readonly T[]): T { return l[this.entero(l.length)]; }
	mezcla<T>(l: readonly T[]): T[] { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = this.entero(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; }
}
export const topar = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const mezclar = (a: number, b: number, t: number) => a + (b - a) * t;
export const suave = (a: number, b: number, v: number) => { const t = topar((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Diferencia más corta entre dos ángulos. */
export const corto = (a: number) => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
/** Se acerca a la meta igual de suave a cualquier velocidad de cuadros. */
export const hacia = (a: number, b: number, ritmo: number, dt: number) => b + (a - b) * Math.exp(-ritmo * dt);
