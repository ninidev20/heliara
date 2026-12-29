// Pixel art hecho con código: todas las texturas van en una sola lámina de 512 × 512, en cuadros de 32 × 32.
// Se pintan al abrir el juego; no se descarga ninguna imagen.
import { Azar } from '../nucleo/azar';
import { NOMBRE } from '../config';

export type RGB = readonly [number, number, number];
export const hex = (n: number): RGB => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
const T = 32, LADO = 512;
/** Letras de 5 × 5, una fila por número en base 32. */
const LETRAS: Record<string, string> = { A: 'ehvhh', B: 'uhuhu', C: 'fgggf', D: 'uhhhu', E: 'vgugv', F: 'vgugg', G: 'fgjhf', H: 'hhvhh', I: 'e444e', J: '7222c', K: 'hioih', L: 'ggggv', M: 'hrlhh', N: 'hpljh', O: 'ehhhe', P: 'uhugg', Q: 'ehlid', R: 'uhuih', S: 'fge1u', T: 'v4444', U: 'hhhhe', V: 'hhha4', W: 'hhlrh', X: 'ha4ah', Y: 'ha444', Z: 'v248v', '1': '4c44e', '2': 'u1egv', '3': 'u1e1u', '7': 'v1244', '!': '44404', ' ': '00000' };

export class Cuadro {
	d = new Uint8Array(T * T * 4);
	constructor(base: RGB = [255, 255, 255], a = 255) { for (let i = 0; i < T * T; i++) this.d.set([...base, a], i * 4); }
	/** Y cuenta desde arriba. */
	px(x: number, y: number, c: RGB, a = 255) { x = ((x % T) + T) % T | 0; y = ((y % T) + T) % T | 0; const i = (y * T + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
	caja(x: number, y: number, w: number, h: number, c: RGB, a = 255) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, a); return this; }
	luz(x: number, y: number, w: number, h: number, k: number) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const q = ((((j % T) + T) % T) * T + (((i % T) + T) % T)) * 4; for (let c = 0; c < 3; c++) this.d[q + c] = Math.max(0, Math.min(255, this.d[q + c] * k)); } return this; }
	grano(z: Azar, n: number, a: number, b: number, w = 1, h = 1) { for (let i = 0; i < n; i++) this.luz(z.entero(T), z.entero(T), w, h, z.entre(a, b)); return this; }
	manchas(z: Azar, n: number, r: number, k: number) { for (let i = 0; i < n; i++) { const x = z.entero(T), y = z.entero(T), q = 1 + z.entero(r); for (let j = -q; j <= q; j++) for (let e = -q; e <= q; e++) if (e * e + j * j <= q * q + 1) this.luz(x + e, y + j, 1, 1, k); } return this; }
	bola(x: number, y: number, r: number, c: RGB, a = 255) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) this.px(x + i, y + j, c, a); return this; }
	letra(l: string, x: number, y: number, k: number, c: RGB) { const f = LETRAS[l] ?? '00000'; for (let r = 0; r < 5; r++) { const v = parseInt(f[r], 32); for (let b = 0; b < 5; b++) if (v & (16 >> b)) this.caja(x + b * k, y + r * k, k, k, c); } return this; }
}
const g = (v: number): RGB => [v, v, v], NADA: RGB = [90, 140, 60];
const hojas = (z: Azar, tonos: RGB[], n: number, c: Cuadro) => { for (let i = 0; i < n; i++) { const x = z.entero(T), y = z.entero(T), q = z.de(tonos); c.caja(x, y, 2 + z.entero(2), 2, q); c.luz(x, y, 2, 1, 1.12); } return c; };
/** Ojos y boca de cada piloto, para la cara de adelante de la cabeza. */
const cara = (piel: RGB, panza: RGB, f: (c: Cuadro) => void) => () => { const c = new Cuadro(piel); c.caja(0, 21, T, 11, panza); f(c); return c; };
const ojo = (c: Cuadro, x: number, y: number, iris: RGB = [30, 22, 40]) => { c.caja(x, y, 6, 8, [255, 255, 255]); c.caja(x + 1, y + 1, 4, 6, iris); c.caja(x + 1, y + 1, 2, 2, [255, 255, 255]); };
const torre = (n: number) => { const z = new Azar(n), c = new Cuadro([86, 80, 124]).grano(z, 60, 0.9, 1.08); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const q: RGB = z.n() < 0.46 ? z.de([[255, 206, 112], [255, 226, 160], [255, 184, 92], [168, 226, 255]] as RGB[]) : [44, 42, 78]; c.caja(1 + x * 8, 1 + y * 8, 6, 5, q); c.luz(1 + x * 8, 1 + y * 8, 6, 1, 0.8); } return c; };
const LISTA: Record<string, () => Cuadro> = {
	// Los ocho primeros son de grano: de lejos se repiten en grande para que el suelo no se vea plano.
	liso: () => new Cuadro([250, 250, 250]).grano(new Azar(1), 60, 0.95, 1.03),
	asfalto: () => { const z = new Azar(3); return new Cuadro([112, 106, 122]).grano(z, 420, 0.84, 1.15).manchas(z, 5, 4, 0.94).manchas(z, 4, 3, 1.05); },
	/** Asfalto bajo el agua: más oscuro y con visos. El sombreador le pone los reflejos. */
	mojado: () => { const z = new Azar(4); return new Cuadro([74, 72, 96]).grano(z, 320, 0.86, 1.14).manchas(z, 6, 4, 0.92).manchas(z, 5, 3, 1.08); },
	pasto: () => { const z = new Azar(5); return new Cuadro([112, 178, 62]).grano(z, 260, 0.82, 1.16, 1, 2).manchas(z, 6, 4, 0.92).manchas(z, 5, 3, 1.08); },
	arena: () => { const z = new Azar(7), c = new Cuadro([244, 214, 150]).grano(z, 300, 0.92, 1.05); for (let x = 0; x < T; x++) for (const y of [6, 17, 27]) c.luz(x, y + Math.round(Math.sin((x / T) * Math.PI * 2 + y) * 1.6), 1, 1, 0.92); return c; },
	tierra: () => { const z = new Azar(9); return new Cuadro([186, 122, 76]).grano(z, 320, 0.84, 1.12).manchas(z, 6, 4, 0.9).grano(z, 14, 1.25, 1.4, 2, 1); },
	roca: () => { const z = new Azar(11), c = new Cuadro([150, 132, 122]); for (let i = 0; i < 12; i++) { const x = z.entero(T), y = z.entero(T), w = 5 + z.entero(9), h = 4 + z.entero(5), k = z.entre(0.84, 1.14); c.luz(x, y, w, h, k); c.luz(x, y, w, 1, 1.16); c.luz(x, y + h - 1, w, 1, 0.78); } return c.grano(z, 160, 0.9, 1.08); },
	follaje: () => hojas(new Azar(13), [[70, 150, 58], [92, 176, 62], [52, 122, 58], [124, 196, 70]], 170, new Cuadro([60, 134, 56])),
	piedrita: () => { const z = new Azar(14); return new Cuadro([206, 196, 186]).grano(z, 200, 0.86, 1.08).manchas(z, 6, 3, 0.9); },
	tablas: () => { const z = new Azar(15), c = new Cuadro([206, 150, 96]); for (let y = 0; y < T; y += 8) { c.luz(0, y, T, 7, z.entre(0.88, 1.1)); c.luz(0, y + 7, T, 1, 0.5); c.luz(0, y, T, 1, 1.14); for (let i = 0; i < 6; i++) c.luz(z.entero(T), y + 2 + z.entero(4), 4 + z.entero(8), 1, 0.88); const x = z.entero(T); c.luz(x, y, 1, 8, 0.55); c.px(x + 2, y + 3, [96, 66, 50]); } return c; },
	tronco: () => { const z = new Azar(17), c = new Cuadro([156, 112, 78]); for (let y = 0; y < T; y += 5) { c.luz(0, y, T, 1, 0.7); c.luz(0, y + 1, T, 1, 1.15); } return c.grano(z, 120, 0.85, 1.12, 1, 2); },
	zinc: () => { const c = new Cuadro([244, 244, 248]); for (let x = 0; x < T; x++) c.luz(x, 0, 1, T, [1.05, 1, 0.9, 0.74, 0.68, 0.84, 0.98, 1.05][x % 8]); c.luz(0, 0, T, 1, 0.65); return c.grano(new Azar(18), 40, 0.86, 1, 1, 4); },
	tablilla: () => { const z = new Azar(19), c = new Cuadro([250, 248, 244]); for (let y = 0; y < T; y += 6) { c.luz(0, y, T, 1, 0.66); c.luz(0, y + 1, T, 1, 1.05); } return c.grano(z, 50, 0.92, 1.02, 3, 1); },
	/** Torres de noche: cuatro por cuatro ventanas, unas prendidas y otras no. */
	torreA: () => torre(61), torreB: () => torre(67), torreC: () => torre(73),
	ventanaluz: () => { const c = new Cuadro([255, 250, 236]); c.caja(4, 5, 24, 20, [255, 206, 104]); c.caja(4, 5, 24, 6, [255, 232, 160]); c.caja(15, 5, 2, 20, [255, 250, 236]).caja(4, 14, 24, 2, [255, 250, 236]); c.caja(6, 16, 5, 9, [214, 140, 70]); return c.caja(2, 25, 28, 3, [214, 196, 170]); },
	puerta: () => { const c = new Cuadro([255, 250, 236]); c.caja(5, 4, 22, 28, [36, 96, 104]); for (const y of [7, 19]) { c.caja(8, y, 7, 9, [58, 132, 136]); c.caja(17, y, 7, 9, [58, 132, 136]); c.luz(8, y, 7, 1, 0.7); c.luz(17, y, 7, 1, 0.7); } return c.caja(23, 17, 2, 2, [255, 206, 70]); },
	ventana: () => { const c = new Cuadro([255, 250, 236]); c.caja(4, 5, 24, 20, [44, 70, 116]); c.caja(4, 5, 24, 8, [96, 150, 196]); for (const [x, y] of [[7, 7], [8, 8], [20, 7], [21, 8]]) c.caja(x, y, 3, 1, [210, 240, 255]); c.caja(15, 5, 2, 20, [255, 250, 236]).caja(4, 14, 24, 2, [255, 250, 236]); c.caja(2, 25, 28, 3, [214, 196, 170]); for (let x = 3; x < 29; x += 3) c.caja(x, 23, 2, 3, x % 2 ? [255, 92, 110] : [90, 180, 70]); return c; },
	toldo: () => { const c = new Cuadro([255, 250, 238]); for (let x = 0; x < T; x += 16) c.caja(x, 0, 8, T, [240, 56, 74]); c.luz(0, 0, T, 2, 1.1); c.luz(0, 30, T, 2, 0.8); return c; },
	cuadros: () => { const c = new Cuadro([250, 246, 236]); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) c.caja(x * 8, y * 8, 8, 8, [34, 24, 48]); return c; },
	goma: () => { const c = new Cuadro([58, 50, 68]); for (let y = 0; y < T; y += 4) { c.luz(0, y, 14, 2, 0.6); c.luz(18, y + 2, 14, 2, 0.6); } return c; },
	rin: () => { const c = new Cuadro([58, 50, 68]); c.bola(16, 16, 11, [236, 230, 220]); c.bola(16, 16, 9, [190, 186, 196]); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; c.bola(16 + Math.round(Math.cos(a) * 6), 16 + Math.round(Math.sin(a) * 6), 1, [70, 60, 84]); } return c.bola(16, 16, 3, [255, 194, 26]); },
	metal: () => { const c = new Cuadro([214, 218, 228]); for (let y = 0; y < T; y++) c.luz(0, y, T, 1, 0.9 + 0.12 * Math.sin(y * 0.8)); c.luz(0, 0, T, 1, 0.7); c.luz(0, 0, 1, T, 0.7); for (const [x, y] of [[3, 3], [28, 3], [3, 28], [28, 28]]) c.caja(x, y, 2, 2, [120, 122, 140]); return c; },
	flecha: () => { const c = new Cuadro([40, 28, 60]); for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) for (const s of [0, 1]) c.caja(4 + i + k * 12 - (i > 11 ? 1 : 0), s ? 31 - 4 - i : 4 + i, 5, 1, [255, 206, 40]); return c; },
	acelera: () => { const c = new Cuadro([24, 60, 92]); for (let k = 0; k < 2; k++) for (let x = 0; x < T; x++) { const y = Math.abs(x - 15.5) * 0.6 | 0; c.caja(x, k * 16 + y, 1, 7, x > 3 && x < 28 ? [60, 240, 220] : [24, 60, 92]); c.caja(x, k * 16 + y, 1, 2, x > 3 && x < 28 ? [220, 255, 246] : [24, 60, 92]); } return c; },
	hielo: () => { const z = new Azar(23), c = new Cuadro([206, 240, 255]); for (let i = 0; i < 10; i++) { const x = z.entero(28), y = z.entero(28); c.caja(x, y, 6, 6, [232, 250, 255]); c.caja(x, y, 6, 1, [255, 255, 255]); c.luz(x, y + 5, 6, 1, 0.86); } return c; },
	huacal: () => { const c = new Cuadro([96, 62, 44]); for (const y of [1, 12, 23]) { c.caja(0, y, T, 8, [226, 172, 108]); c.luz(0, y, T, 1, 1.12); c.luz(0, y + 7, T, 1, 0.74); for (const x of [2, 28]) c.caja(x, y + 3, 2, 2, [120, 80, 56]); } c.caja(0, 0, 5, T, [206, 150, 90]); c.caja(27, 0, 5, T, [206, 150, 90]); return c; },
	mangos: () => { const z = new Azar(29), c = new Cuadro([120, 70, 40]); for (let i = 0; i < 22; i++) { const x = z.entero(T), y = z.entero(T); c.bola(x, y, 4, z.de([[255, 176, 32], [255, 140, 40], [246, 96, 60]] as RGB[])); c.caja(x - 2, y - 2, 2, 1, [255, 232, 140]); } return c; },
	parrilla: () => { const c = new Cuadro([255, 255, 255]); c.caja(3, 8, 26, 16, [60, 52, 74]); for (let x = 5; x < 28; x += 4) c.caja(x, 9, 2, 14, [214, 218, 228]); return c; },
	farol: () => new Cuadro([255, 255, 255]).bola(16, 16, 13, [255, 214, 90]).bola(16, 16, 10, [255, 246, 200]),
	manchas: () => { const c = new Cuadro([255, 255, 255]); for (const [x, y, r] of [[6, 7, 3], [20, 5, 4], [12, 18, 4], [27, 17, 3], [5, 27, 2], [20, 28, 3]]) c.bola(x, y, r, [44, 30, 52]); return c; },
	escama: () => { const c = new Cuadro([250, 250, 250]); for (let y = 0; y < T; y += 4) for (let x = 0; x < T; x += 4) { c.luz(x + (y % 8 ? 2 : 0), y, 3, 1, 1.05); c.luz(x + (y % 8 ? 2 : 0), y + 3, 3, 1, 0.76); } return c; },
	bandas: () => { const c = new Cuadro([250, 250, 252]); for (let y = 0; y < T; y += 8) { c.luz(0, y, T, 2, 0.62); c.luz(0, y + 2, T, 2, 1.05); for (let x = 1; x < T; x += 4) c.luz(x, y + 4, 2, 2, 0.84); } return c; },
	pelo: () => { const z = new Azar(31); return new Cuadro([250, 250, 250]).grano(z, 130, 0.82, 1.03, 1, 3); },
	caraRana: cara([255, 200, 34], [255, 240, 190], (c) => { c.caja(5, 18, 22, 2, [70, 30, 40]); c.caja(4, 17, 2, 2, [70, 30, 40]); c.caja(26, 17, 2, 2, [70, 30, 40]); c.caja(13, 10, 2, 2, [150, 90, 20]).caja(18, 10, 2, 2, [150, 90, 20]); c.bola(5, 23, 2, [255, 140, 120]).bola(27, 23, 2, [255, 140, 120]); }),
	ojoRana: () => { const c = new Cuadro([255, 255, 255]); c.bola(16, 17, 10, [32, 22, 44]); c.bola(12, 12, 3, [255, 255, 255]); c.caja(0, 0, T, 5, [230, 170, 20]); return c; },
	caraTucan: cara([40, 34, 58], [255, 226, 70], (c) => { c.caja(2, 5, 11, 12, [96, 214, 232]).caja(19, 5, 11, 12, [96, 214, 232]); ojo(c, 5, 7); ojo(c, 21, 7); }),
	caraGato: cara([150, 88, 56], [244, 214, 176], (c) => { c.caja(3, 5, 26, 11, [92, 50, 42]); c.caja(4, 3, 8, 2, [244, 214, 176]).caja(20, 3, 8, 2, [244, 214, 176]); ojo(c, 5, 7); ojo(c, 21, 7); }),
	caraPerezoso: cara([198, 180, 142], [236, 220, 184], (c) => { c.caja(4, 4, 24, 20, [240, 226, 194]); c.caja(3, 9, 10, 6, [110, 80, 62]).caja(19, 9, 10, 6, [110, 80, 62]); c.caja(6, 11, 5, 3, [30, 22, 40]).caja(21, 11, 5, 3, [30, 22, 40]); c.caja(7, 11, 1, 1, [255, 255, 255]).caja(22, 11, 1, 1, [255, 255, 255]); c.caja(13, 15, 6, 4, [60, 40, 44]); c.caja(9, 23, 14, 1, [90, 60, 56]).caja(8, 22, 1, 1, [90, 60, 56]).caja(23, 22, 1, 1, [90, 60, 56]); }),
	caraIguana: cara([84, 190, 84], [196, 232, 130], (c) => { ojo(c, 4, 6, [200, 90, 20]); ojo(c, 22, 6, [200, 90, 20]); c.caja(4, 20, 24, 1, [30, 90, 60]); c.caja(13, 14, 2, 2, [30, 90, 60]).caja(18, 14, 2, 2, [30, 90, 60]); }),
	caraArmadillo: cara([158, 164, 214], [240, 206, 206], (c) => { ojo(c, 5, 7); ojo(c, 21, 7); c.caja(12, 20, 8, 5, [240, 150, 160]).caja(14, 21, 1, 2, [120, 60, 80]).caja(17, 21, 1, 2, [120, 60, 80]); }),
	// Recortes: lo que no se pinta no existe.
	palma: () => { const c = new Cuadro(NADA, 0); for (let y = 0; y < T; y++) { const w = Math.round(Math.sin(Math.min(1, (y + 3) / 20) * Math.PI * 0.5) * 14 * (y > 22 ? 1 - (y - 22) / 14 : 1)); for (let x = -w; x <= w; x++) if ((y + Math.abs(x)) % 4 !== 3 || Math.abs(x) < 2) c.px(16 + x, y, Math.abs(x) < 1 ? [206, 214, 92] : (y + Math.abs(x)) % 4 === 0 ? [122, 200, 70] : [66, 160, 66]); } return c; },
	mata: () => { const z = new Azar(37), c = new Cuadro(NADA, 0); for (let i = 0; i < 13; i++) { let x = 4 + z.entero(24); const h = 10 + z.entero(20), q = z.entre(-0.25, 0.25), t = z.de([[110, 186, 62], [78, 152, 58], [146, 208, 78]] as RGB[]); let f = x; for (let y = 0; y < h; y++) { c.caja(Math.round(f), 31 - y, y < h * 0.6 ? 2 : 1, 1, t); f += q; } x = f; } return c; },
	heliconia: () => { const c = new Cuadro(NADA, 0); c.caja(15, 6, 2, 26, [74, 140, 56]); for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, y = 4 + i * 4; for (let k = 0; k < 8 - i * 0.5; k++) c.caja(16 + s * (k + 1) - (s < 0 ? 0 : 1), y + 3 - Math.round(k * 0.6), 1, 3, k > 5 ? [255, 214, 60] : [240, 60, 60]); } for (let k = 0; k < 12; k++) { c.caja(4 + k, 20 + k, 3, 3, [88, 170, 66]); c.caja(27 - k, 20 + k, 3, 3, [104, 188, 70]); } return c; },
	helecho: () => { const c = new Cuadro(NADA, 0); for (const [dx, k] of [[-1, 1], [1, 1], [-0.4, 0.85], [0.4, 0.85], [0, 1.1]] as const) for (let t = 0; t < 30; t++) { const x = 16 + dx * t * 0.52, y = 31 - t * k + (t * t * Math.abs(dx)) / 46, w = Math.max(1, 5 - t * 0.14); for (let i = -w; i <= w; i++) if ((t + Math.abs(i | 0)) % 2 === 0) c.px(x, y + i * 0.8, t % 4 ? [70, 160, 72] : [126, 206, 88]); } return c; },
	liana: () => { const z = new Azar(41), c = new Cuadro(NADA, 0); for (let i = 0; i < 7; i++) { const x = 2 + i * 4 + z.entero(3), h = 12 + z.entero(20); for (let y = 0; y < h; y++) { c.px(x + Math.round(Math.sin(y * 0.4 + i)), y, [64, 130, 60]); if (y % 4 === 1) c.caja(x + (y % 8 > 3 ? 1 : -2), y, 2, 2, [98, 182, 70]); } } return c; },
	banderin: () => { const c = new Cuadro([255, 255, 255], 0); for (let y = 0; y < T; y++) { const w = Math.round((1 - y / T) * 16); c.caja(16 - w, y, w * 2, 1, [255, 255, 255]); } c.luz(0, 0, T, 2, 0.8); return c; },
	/** Lava: placas oscuras con las rajaduras prendidas. */
	lava: () => { const z = new Azar(47), c = new Cuadro([255, 150, 40]); for (let i = 0; i < 20; i++) { const x = z.entero(T), y = z.entero(T), w = 3 + z.entero(7), h = 3 + z.entero(5); c.caja(x, y, w, h, z.de([[214, 58, 24], [150, 34, 26], [96, 30, 32]] as RGB[])); c.caja(x + 1, y + 1, Math.max(1, w - 3), 1, [255, 206, 90]); } return c; },
	/** Un cafeto: hojas brillantes y cerezas. */
	cafeto: () => { const z = new Azar(53), c = new Cuadro(NADA, 0); c.caja(15, 20, 2, 12, [104, 72, 50]); for (let i = 0; i < 96; i++) { const y = 2 + z.entero(27), m = 5 + 10 * Math.sin(((y + 2) / 33) * Math.PI), x = 16 + z.entre(-m, m); c.caja(Math.round(x), y, 3, 2, z.de([[40, 116, 56], [58, 142, 62], [30, 92, 50], [92, 176, 80]] as RGB[])); } for (let i = 0; i < 17; i++) { const y = 6 + z.entero(20), m = 10 * Math.sin(((y + 2) / 33) * Math.PI); c.caja(Math.round(16 + z.entre(-m, m)), y, 2, 2, z.de([[226, 44, 44], [244, 84, 52], [190, 30, 42]] as RGB[])); } return c; },
	flores: () => { const z = new Azar(59), c = new Cuadro(NADA, 0); for (let i = 0; i < 12; i++) { const x = 3 + z.entero(26), h = 8 + z.entero(18); c.caja(x, 31 - h, 1, h, [86, 158, 72]); c.caja(x - 1, 30 - h, 3, 3, z.de([[255, 120, 170], [255, 240, 250], [176, 130, 240], [255, 190, 70]] as RGB[])); c.px(x, 31 - h, [255, 220, 90]); } return c; }
};
export const CUADROS = Object.keys(LISTA);
/** El nombre del juego, un cuadro por letra, para el arco de salida. */
export const LETRERO = NOMBRE.toUpperCase().normalize('NFD').replace(/[^A-Z!]/g, '');
export type Lamina = keyof typeof LISTA | string;
export const cuadro = (n: string) => { const i = CUADROS.indexOf(n); if (i < 0) throw new Error('No hay cuadro ' + n); return i; };
export const cuadroLetra = (i: number) => CUADROS.length + i;

/** Pinta la lámina entera y el color promedio de cada cuadro, que es lo que se ve de lejos. */
export function pintarLamina() {
	const d = new Uint8Array(LADO * LADO * 4), medio = new Uint8Array(16 * 16 * 4);
	const pon = (n: number, c: Cuadro) => {
		const X = (n % 16) * T, Y = Math.floor(n / 16) * T;
		let s = [0, 0, 0, 0];
		for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = (y * T + x) * 4, o = ((Y + y) * LADO + X + x) * 4; for (let q = 0; q < 4; q++) d[o + q] = c.d[i + q]; if (c.d[i + 3]) s = [s[0] + c.d[i], s[1] + c.d[i + 1], s[2] + c.d[i + 2], s[3] + 1]; }
		for (let q = 0; q < 3; q++) medio[n * 4 + q] = s[q] / (s[3] || 1);
		medio[n * 4 + 3] = 255;
	};
	CUADROS.forEach((k, n) => pon(n, LISTA[k]()));
	[...LETRERO].forEach((l, i) => pon(cuadroLetra(i), new Cuadro([240, 56, 74]).letra(l, 6, 8, 4, [150, 20, 50]).letra(l, 5, 6, 4, [255, 246, 220])));
	return { d, medio };
}
