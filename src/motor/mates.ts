// Matrices de 4 × 4 por columnas, como las pide WebGL. (Vienen de Pumzaka.)
export type M4 = Float32Array;
export const uno = (): M4 => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
export function por(a: ArrayLike<number>, b: ArrayLike<number>, r: M4 = new Float32Array(16)): M4 {
	const t = r === a || r === b ? new Float32Array(16) : r;
	for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) t[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3];
	if (t !== r) r.set(t);
	return r;
}
/** Mueve y gira: primero Z, luego X y al final Y. */
export function giroXYZ(x: number, y: number, z: number, rx: number, ry: number, rz: number, r: M4 = new Float32Array(16)): M4 {
	const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
	r[0] = c * e + d * b * f; r[1] = a * f; r[2] = -d * e + c * b * f; r[3] = 0;
	r[4] = -c * f + d * b * e; r[5] = a * e; r[6] = d * f + c * b * e; r[7] = 0;
	r[8] = d * a; r[9] = -b; r[10] = c * a; r[11] = 0;
	r[12] = x; r[13] = y; r[14] = z; r[15] = 1;
	return r;
}
export function escala(m: M4, k: number, ky = k, kz = k): M4 { for (let i = 0; i < 3; i++) { m[i] *= k; m[4 + i] *= ky; m[8 + i] *= kz; } return m; }
export function lente(fovY: number, aspecto: number, cerca: number, lejos: number, r: M4 = new Float32Array(16)): M4 {
	const f = 1 / Math.tan(fovY / 2);
	r.fill(0); r[0] = f / aspecto; r[5] = f; r[10] = (lejos + cerca) / (cerca - lejos); r[11] = -1; r[14] = (2 * lejos * cerca) / (cerca - lejos);
	return r;
}
/** Lente sin perspectiva, para la sombra del sol. */
export function plana(m: number, cerca: number, lejos: number): M4 { const r = new Float32Array(16); r[0] = r[5] = 1 / m; r[10] = -2 / (lejos - cerca); r[14] = -(lejos + cerca) / (lejos - cerca); r[15] = 1; return r; }
/** Inversa de una matriz que solo gira y mueve. */
export function inversa(m: ArrayLike<number>): M4 {
	const x = m[12], y = m[13], z = m[14];
	return new Float32Array([m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, -(m[0] * x + m[1] * y + m[2] * z), -(m[4] * x + m[5] * y + m[6] * z), -(m[8] * x + m[9] * y + m[10] * z), 1]);
}
/** Vista de una cámara que está en `o` y mira a `a`. */
export function mirando(ox: number, oy: number, oz: number, ax: number, ay: number, az: number, ladeo = 0): M4 {
	const dx = ax - ox, dy = ay - oy, dz = az - oz;
	return inversa(giroXYZ(ox, oy, oz, Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), ladeo));
}
