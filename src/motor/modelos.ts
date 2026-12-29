// Pilotos y carros, moldeados con cajas y vestidos de pixel art. Miran hacia +Z y pisan en y = 0.
import { CAMPOS, Forma } from './forma';
import { cuadro } from './laminas';

/** Huesos: chasis, cuatro ruedas, cuerpo, cabeza, brazos y lo que cuelga (cola, bufanda). */
export const H = { chasis: 0, rueda: 1, cuerpo: 5, cabeza: 6, brazos: 7, cuelga: 8 } as const;
export const HUESOS = 9;
/** Dónde gira cada hueso. */
export const EJES: readonly (readonly [number, number, number])[] = [[0, 0, 0], [0.62, 0.3, 0.72], [-0.62, 0.3, 0.72], [0.64, 0.35, -0.66], [-0.64, 0.35, -0.66], [0, 0.62, -0.12], [0, 1.12, -0.12], [0, 0.86, 0.2], [0, 0.98, -0.34]];
const BLANCO = 0xffffff, TINTA = 0x2c2240;

const PIELES = [
	{ piel: 0xffc822, panza: 0xfff0be, traje: 0xf0384a, cara: 'caraRana', tela: 'manchas' },
	{ piel: 0x2e2744, panza: 0xffe246, traje: 0x18b5ae, cara: 'caraTucan', tela: 'pelo' },
	{ piel: 0x96583a, panza: 0xf4d6b0, traje: 0x4a7df0, cara: 'caraGato', tela: 'pelo' },
	{ piel: 0xc6b48e, panza: 0xecdcb8, traje: 0x8f5fd6, cara: 'caraPerezoso', tela: 'pelo' },
	{ piel: 0x54be54, panza: 0xc4e882, traje: 0xff8a1f, cara: 'caraIguana', tela: 'escama' },
	{ piel: 0x9ea4d6, panza: 0xf0cece, traje: 0xffc21a, cara: 'caraArmadillo', tela: 'bandas' }
] as const;

/** Los huesos giran alrededor de su eje, así que cada pieza se moldea desde ahí. */
export function piloto(f: Forma, n: number) {
	const q = PIELES[n % PIELES.length];
	f.den = 36;
	f.con({ hueso: H.cuerpo }, () => {
		f.de('liso').caja(0, 0.2, 0, 0.46, 0.46, 0.36, q.traje, { afina: [0.86, 0.9] });
		f.caja(0, 0.42, 0, 0.3, 0.08, 0.26, q.panza);
		if (n === 5) f.de('bandas').caja(0, 0.24, -0.2, 0.56, 0.5, 0.18, q.piel, { afina: [0.7, 0.6] });
		if (n === 4) for (let i = 0; i < 3; i++) f.de('liso').caja(0, 0.12 + i * 0.15, -0.22, 0.07, 0.11, 0.12, 0xff8a1f, { afina: [0.6, 0.3], corre: -0.03 });
	});
	f.con({ hueso: H.brazos }, () => {
		for (const s of [1, -1]) { f.en(s * 0.3, 0, -0.1, 0.35, s * 0.35, 0, () => { f.de('liso').caja(0, 0, 0, 0.13, 0.13, 0.36, q.traje); f.de(q.tela === 'manchas' ? 'liso' : q.tela).caja(0, 0, 0.22, 0.15, 0.15, 0.14, q.piel); }); }
		f.de('goma').en(0, -0.02, 0.2, -0.95, 0, 0, () => f.torno([[0.15, -0.03], [0.21, 0], [0.15, 0.03], [0.1, 0], [0.15, -0.03]], 0xffffff, 10));
	});
	f.con({ hueso: H.cabeza }, () => {
		const cab = { dibujos: { frente: q.cara } }, tela = q.tela;
		if (n === 0) {
			f.de(tela).caja(0, 0.2, 0, 0.82, 0.46, 0.62, q.piel, { ...cab, afina: [0.94, 0.94] });
			for (const s of [1, -1]) f.de('liso').caja(s * 0.25, 0.5, 0.04, 0.27, 0.27, 0.27, q.piel, { dibujos: { frente: 'ojoRana' }, afina: [0.92, 0.92] });
			f.de('liso').caja(0, 0.36, -0.01, 0.85, 0.09, 0.64, 0xf0384a);
		} else if (n === 1) {
			f.de(tela).caja(0, 0.24, 0, 0.58, 0.54, 0.54, q.piel, cab);
			f.de('liso').caja(0, 0.2, 0.52, 0.22, 0.26, 0.56, 0xff8a1f, { afina: [0.7, 0.86], corre: -0.05 }).caja(0, 0.12, 0.8, 0.2, 0.18, 0.14, 0x33253f).caja(0, 0.33, 0.44, 0.17, 0.06, 0.4, 0x8be04e);
			f.caja(0, 0.56, -0.04, 0.12, 0.16, 0.26, 0xf0384a, { afina: [0.4, 0.5], corre: -0.08 });
		} else if (n === 2) {
			f.de(tela).caja(0, 0.23, 0, 0.6, 0.48, 0.52, q.piel, cab); f.caja(0, 0.12, 0.38, 0.22, 0.18, 0.3, q.panza, { afina: [0.8, 0.8] }); f.de('liso').caja(0, 0.19, 0.55, 0.13, 0.1, 0.08, TINTA);
			for (const s of [1, -1]) f.de(tela).caja(s * 0.24, 0.52, -0.02, 0.16, 0.16, 0.1, q.piel, { afina: [0.6, 1] });
		} else if (n === 3) {
			f.de(tela).caja(0, 0.24, 0, 0.66, 0.52, 0.54, q.piel, cab); f.caja(0, 0.5, -0.02, 0.5, 0.1, 0.44, 0x9db56a, { afina: [0.8, 0.8] });
			f.con({ brillo: 0 }, () => { f.de('liso').caja(0, 0.42, 0.02, 0.7, 0.08, 0.58, 0x8f5fd6); });
		} else if (n === 4) {
			f.de(tela).caja(0, 0.22, 0.03, 0.6, 0.44, 0.6, q.piel, cab); f.caja(0, 0.1, 0.4, 0.44, 0.2, 0.22, q.piel, { afina: [0.86, 0.8] });
			for (let i = 0; i < 4; i++) f.de('liso').caja(0, 0.5, 0.2 - i * 0.16, 0.08, 0.16, 0.13, 0xff8a1f, { afina: [0.5, 0.3], corre: -0.05 });
		} else {
			f.de(tela).caja(0, 0.22, 0, 0.56, 0.46, 0.54, q.piel, cab); f.de('liso').caja(0, 0.11, 0.36, 0.2, 0.16, 0.26, 0xf0b4be, { afina: [0.8, 0.8] });
			for (const s of [1, -1]) f.caja(s * 0.2, 0.55, -0.04, 0.15, 0.26, 0.08, 0xf0b4be, { afina: [0.7, 1] });
		}
	});
	f.con({ hueso: H.cuelga }, () => {
		if (n === 2) for (let i = 0; i < 5; i++) f.en(0, -0.24 + i * 0.16, -0.12 - i * 0.05, 0, 0, 0, () => f.de('pelo').caja(0, 0, 0, 0.17, 0.17, 0.17, i % 2 ? 0x5c342c : 0xd89a64));
		else if (n === 1) for (const s of [-0.1, 0, 0.1]) f.de('liso').caja(s, -0.34, -0.16, 0.1, 0.07, 0.4, s ? TINTA : 0xf0384a);
		else if (n === 4) f.de('escama').caja(0, -0.36, -0.2, 0.18, 0.16, 0.5, 0x54be54, { afina: [0.6, 1] });
		else for (const s of [0.1, -0.08]) f.en(s, 0, 0, 0.35 + s, s * 1.5, 0, () => f.de('liso').caja(0, 0, -0.26, 0.15, 0.04, 0.5, q.traje).caja(0, 0, -0.5, 0.15, 0.045, 0.06, BLANCO));
	});
}
function ruedas(f: Forma, color: number) {
	for (let i = 0; i < 4; i++) f.con({ hueso: H.rueda + i, den: 40 }, () => {
		const r = i < 2 ? 0.3 : 0.36, w = i < 2 ? 0.24 : 0.32, s = i % 2 ? -1 : 1;
		f.en(0, 0, 0, 0, 0, Math.PI / 2, () => f.de('goma').torno([[r * 0.7, -w / 2], [r * 0.94, -w / 2], [r, -w / 2 + 0.05], [r, w / 2 - 0.05], [r * 0.94, w / 2], [r * 0.7, w / 2]], 0xffffff, 14, false));
		const x = (s * w) / 2 - s * 0.012, k = r * 0.8;
		f.de('rin').cara(s > 0 ? [x, -k, k] : [x, -k, -k], s > 0 ? [x, -k, -k] : [x, -k, k], s > 0 ? [x, k, -k] : [x, k, k], s > 0 ? [x, k, k] : [x, k, -k], color, true);
	});
}
const luces = (f: Forma, x: number, y: number, z: number) => { for (const s of [1, -1]) f.con({ brillo: 60 }, () => f.de('liso').caja(s * x, y, z, 0.2, 0.18, 0.08, BLANCO, { dibujos: { frente: 'farol' } })); };
/** Dos bocas de escape atrás: por ahí sale el sol cuando se quema el tanque. */
export const ESCAPES: readonly (readonly [number, number, number])[] = [[0.3, 0.44, -1.12], [-0.3, 0.44, -1.12]];
const escapes = (f: Forma) => { for (const [x, y, z] of ESCAPES) f.de('metal').en(x, y, z + 0.24, -Math.PI / 2, 0, 0, () => f.torno([[0.07, -0.04], [0.09, 0], [0.115, 0.24], [0.08, 0.24], [0.06, 0.1]], 0xd8dce8, 8, false)); };

const CASCOS: ((f: Forma) => void)[] = [
	// El Raspao: carrito de raspao, con su bloque de hielo y tres botellas de sirope.
	(f) => {
		f.de('liso').caja(0, 0.36, 0, 0.94, 0.26, 1.7, 0xf0384a); f.de('toldo').caja(0, 0.54, 0.66, 0.9, 0.3, 0.62, BLANCO, { afina: [0.84, 0.66], corre: -0.08 });
		f.de('liso').caja(0, 0.3, 1.02, 1.16, 0.2, 0.2, 0xfff3d6, { afina: [0.94, 0.8] }); luces(f, 0.3, 0.52, 0.97);
		for (const s of [1, -1]) f.caja(s * 0.55, 0.36, 0, 0.2, 0.24, 0.74, 0xffc21a, { afina: [0.7, 0.9] });
		f.de('hielo').caja(0, 0.72, -0.72, 0.72, 0.42, 0.42, BLANCO, { afina: [0.9, 0.9] }); f.de('metal').caja(0, 0.5, -0.72, 0.88, 0.08, 0.56, BLANCO);
		[0xff2f4f, 0x35d45a, 0xffc21a].forEach((c, i) => { const x = (i - 1) * 0.3; f.con({ brillo: 26 }, () => f.de('liso').en(x, 0.92, -0.78, 0, 0, 0, () => f.torno([[0.001, 0], [0.1, 0], [0.105, 0.18], [0.045, 0.26], [0.045, 0.32]], c, 8, false))); f.caja(x, 1.27, -0.78, 0.07, 0.07, 0.07, BLANCO); });
	},
	// El Cayuco: canoa de madera con motor fuera de borda.
	(f) => {
		f.de('tablas').caja(0, 0.42, -0.05, 0.98, 0.42, 1.5, 0xf0c890, { afina: [1.12, 1.04] }); f.caja(0, 0.5, 0.92, 0.6, 0.34, 0.62, 0xf0c890, { afina: [1, 1.3], corre: 0.14 });
		f.de('liso').caja(0, 0.64, 0.02, 1.16, 0.07, 1.62, 0x18b5ae).caja(0, 0.72, 1.22, 0.3, 0.18, 0.14, 0x18b5ae); luces(f, 0.36, 0.48, 1.0);
		f.caja(0, 0.86, -0.92, 0.4, 0.36, 0.34, 0xfff3d6, { afina: [0.8, 0.8] }).caja(0, 0.66, -0.94, 0.42, 0.08, 0.36, 0xf0384a); f.de('tronco').en(0.62, 0.72, -0.1, 0.1, 0.05, 0, () => f.caja(0, 0, 0, 0.07, 0.07, 1.5, BLANCO).caja(0, 0, 0.85, 0.2, 0.05, 0.36, BLANCO));
	},
	// La Chivita: bus de fiesta en miniatura.
	(f) => {
		f.de('liso').caja(0, 0.44, 0, 1.0, 0.42, 1.76, 0xffd23a).caja(0, 0.42, 0, 1.02, 0.09, 1.78, 0xf0384a).caja(0, 0.56, 0, 1.02, 0.05, 1.78, 0x18b5ae); f.caja(0, 0.72, 0.68, 0.8, 0.2, 0.5, 0xf0384a, { afina: [0.86, 0.8] }); f.de('parrilla').caja(0, 0.5, 0.92, 0.56, 0.3, 0.1, BLANCO, { dibujos: { frente: 'parrilla' } }); luces(f, 0.4, 0.6, 0.93);
		for (const s of [1, -1]) f.de('metal').caja(s * 0.46, 1.1, -0.66, 0.06, 0.9, 0.06, BLANCO); f.de('huacal').caja(0, 0.86, -0.74, 0.84, 0.36, 0.34, BLANCO, { dibujos: { arriba: 'mangos' } }); f.de('toldo').caja(0, 1.56, -0.66, 1.04, 0.07, 0.4, BLANCO);
	},
	// La Nevera: hielera con ruedas.
	(f) => {
		f.de('liso').caja(0, 0.46, 0.02, 1.02, 0.46, 1.66, 0x3f7df2, { afina: [1.05, 1.03] }).caja(0, 0.71, 0.62, 1.1, 0.1, 0.5, 0xfff8ea); luces(f, 0.36, 0.5, 0.86);
		f.caja(0, 0.86, -0.7, 1.08, 0.12, 0.46, 0xfff8ea); f.de('hielo').caja(0.2, 0.98, -0.72, 0.28, 0.24, 0.26, BLANCO).caja(-0.18, 0.97, -0.7, 0.24, 0.2, 0.28, BLANCO); f.de('metal').caja(0, 0.62, 0.92, 0.5, 0.07, 0.07, BLANCO);
		for (const s of [1, -1]) f.de('liso').caja(s * 0.58, 0.56, 0, 0.08, 0.12, 0.5, 0xfff8ea);
	},
	// La Paila: la olla grande del sancocho.
	(f) => {
		f.de('metal').en(0, 0.26, 0, 0, 0, 0, () => f.torno([[0.001, 0], [0.5, 0], [0.82, 0.22], [0.88, 0.5], [0.94, 0.52], [0.94, 0.58], [0.82, 0.58], [0.76, 0.36], [0.001, 0.3]], 0xaeb4cc, 16, false, 0.78, 1.08));
		for (const s of [1, -1]) f.de('liso').caja(0, 0.74, s * 1.04, 0.42, 0.09, 0.2, TINTA); luces(f, 0.3, 0.52, 0.94); f.caja(0, 0.3, 0, 0.8, 0.14, 1.5, 0xff8a1f); f.de('mangos').caja(0, 0.76, -0.66, 0.6, 0.18, 0.4, BLANCO, { afina: [0.7, 0.6] });
	},
	// El Huacal: cajas de fruta amarradas.
	(f) => {
		f.de('huacal').caja(0, 0.46, 0.02, 0.98, 0.42, 1.6, BLANCO).caja(0, 0.74, 0.66, 0.74, 0.2, 0.46, BLANCO, { dibujos: { arriba: 'mangos' } }); luces(f, 0.36, 0.5, 0.86);
		f.caja(-0.2, 0.88, -0.72, 0.52, 0.42, 0.42, BLANCO, { dibujos: { arriba: 'mangos' } }).caja(0.3, 0.8, -0.72, 0.4, 0.28, 0.4, 0xffd8c0, { dibujos: { arriba: 'mangos' } }); f.de('liso').caja(0, 0.5, 0.05, 1.01, 0.06, 1.63, 0x3fbf5c);
	}
];
/** El color que manda en cada carro: es el que cambia con la pintura. En los de madera se tiñe la madera. */
const MANDA = [0xf0384a, 0xf0c890, 0xffd23a, 0x3f7df2, 0xaeb4cc, BLANCO];
const RINES = [0xffffff, 0x9ff0ea, 0xffd9d0, 0xcfe0ff, 0xffd7a6, 0xd5f7c4];
/** Un carro con su piloto: una sola malla, los huesos la mueven. */
export function carroCompleto(p: number, m: number, pintura: number | null = null) {
	const f = new Forma();
	f.den = 26; f.de('liso').caja(0, 0.24, 0, 0.74, 0.12, 1.9, TINTA);
	f.de('tronco').caja(0, 0.3, 0.72, 1.1, 0.08, 0.1, 0x8a86a0).caja(0, 0.35, -0.66, 1.1, 0.1, 0.12, 0x8a86a0);
	f.de('liso').caja(0, 0.72, -0.4, 0.56, 0.44, 0.12, TINTA, { afina: [0.8, 1], corre: -0.06 });
	const de = f.v.length; CASCOS[m % CASCOS.length](f);
	if (pintura !== null) {
		const q = MANDA[m % MANDA.length], r = [q >> 16, (q >> 8) & 255, q & 255], n = [pintura >> 16, (pintura >> 8) & 255, pintura & 255], h = cuadro('huacal'), v = f.v;
		for (let i = de; i < v.length; i += CAMPOS) if (v[i + 6] === r[0] && v[i + 7] === r[1] && v[i + 8] === r[2] && (m !== 5 || v[i + 11] === h)) for (let k = 0; k < 3; k++) v[i + 6 + k] = m === 5 || m === 1 ? n[k] * 0.8 + 51 : n[k];
	}
	escapes(f); ruedas(f, RINES[m % RINES.length]); piloto(f, p);
	return f;
}
/** Un mango brillante para recoger. */
export function mango() { const f = new Forma(); f.den = 24; f.con({ brillo: 70 }, () => f.de('liso').bola(0, 0, 0, 0.36, 0xffb020, 1.2, 0.9, 10).en(0.12, 0.12, 0.05, 0, 0, 0, () => f.bola(0, 0, 0, 0.3, 0xff6a3c, 1.1, 0.9, 8))); f.de('liso').en(0, 0.42, 0, 0, 0, 0.5, () => f.caja(0, 0.06, 0, 0.05, 0.14, 0.05, 0x7a4a2c).caja(0.16, 0.12, 0, 0.3, 0.04, 0.14, 0x4fbf4a, { afina: [0.7, 0.7] })); return f; }

// ── Objetos ──────────────────────────────────────────────────────────────────────────────────────
/** Piñata de estrella, con flecos y su hilo. Cuelga: el origen es el centro de la estrella. */
export function pinata() {
	const f = new Forma(), C = [0xf0384a, 0xffc21a, 0x18b5ae, 0x8f5fd6, 0x3fbf5c, 0xff8a1f]; f.den = 22;
	f.con({ brillo: 34 }, () => {
		f.de('bandas').bola(0, 0, 0, 0.4, 0xfff4dc, 1, 0.8, 9);
		for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; f.en(0, 0, 0, 0, 0, a, () => { f.de('bandas').en(0, 0.3, 0, 0, 0, 0, () => f.torno([[0.24, 0], [0.13, 0.28], [0.02, 0.56]], C[i], 6, false)); f.de('liso').caja(0, 0.94, 0, 0.05, 0.26, 0.05, C[(i + 2) % 6]).caja(0.08, 0.9, 0, 0.04, 0.2, 0.04, 0xfff4dc); }); }
	});
	f.de('liso').caja(0, 2.35, 0, 0.035, 3.9, 0.035, TINTA);
	return f;
}
export function bola() { const f = new Forma(); f.den = 16; f.de('hielo').bola(0, 0, 0, 0.62, 0xffffff, 1, 1, 10); f.con({ brillo: 26 }, () => f.de('hielo').en(0, 0.05, 0, 0, 0, 0, () => f.torno([[0.655, -0.05], [0.6, 0.25], [0.42, 0.48], [0.001, 0.62]], 0xff3a56, 10))); return f; }
/** Lo que queda pegado en el fondo de la paila: dorado, tostado y con todo y arroz. */
export function concolon() {
	const f = new Forma(), A = [[-0.7, 0.5], [0.3, -0.8], [0.9, 0.3], [-0.2, 0.9], [-0.95, -0.35], [0.1, 0.1], [0.62, 0.86], [-0.5, -0.86]]; f.den = 18;
	f.de('piedrita').torno([[1.38, 0], [1.3, 0.1], [0.9, 0.13], [0.001, 0.1]], 0xe09a3c, 11, false, 1, 0.86);
	A.forEach(([x, z], i) => f.de('liso').en(x, 0.14, z, 0, i * 1.3, 0, () => f.caja(0, 0, 0, 0.3, 0.09, 0.16, i % 3 ? 0xfff0c4 : 0xa85a24))); return f;
}
/** El talingo, con las alas arriba o abajo. */
export function talingo(arriba: boolean) {
	const f = new Forma(), N = 0x3a3266; f.den = 22;
	f.de('pelo').caja(0, 0, 0, 0.42, 0.4, 0.8, N, { afina: [0.8, 0.9] }).caja(0, 0.22, 0.42, 0.28, 0.28, 0.3, N); f.de('liso').caja(0, 0.19, 0.68, 0.1, 0.09, 0.3, 0x1c1630).caja(0, 0.02, -0.7, 0.22, 0.05, 0.8, 0x2a2350);
	f.con({ brillo: 90 }, () => { for (const s of [1, -1]) f.caja(s * 0.145, 0.27, 0.5, 0.03, 0.1, 0.1, 0xffd23a); });
	for (const s of [1, -1]) f.en(s * 0.16, 0.08, 0, 0, 0, s * (arriba ? 0.75 : -0.45), () => f.de('pelo').caja(s * 0.42, 0, 0, 0.84, 0.1, 0.56, N).caja(s * 0.98, 0, -0.06, 0.36, 0.08, 0.4, 0x5b4f92)); return f;
}
/** Sombrero pintao: blanco, con sus vueltas de trenza negra. */
export function sombrero() {
	const f = new Forma(), B = 0xfff6e0; f.den = 26; f.de('liso').torno([[0.36, 0.02], [0.74, 0], [0.86, 0.1], [0.72, 0.05], [0.4, 0.05]], B, 14, false);
	for (const [r, y, c] of [[0.4, 0.04, TINTA], [0.39, 0.12, B], [0.38, 0.19, TINTA], [0.37, 0.25, B], [0.35, 0.32, TINTA], [0.34, 0.37, B]] as const) f.torno([[r, y], [r - 0.015, y + 0.075]], c, 12, false);
	f.torno([[0.33, 0.44], [0.2, 0.47], [0.001, 0.4]], B, 12, false); f.torno([[0.62, 0.012], [0.68, 0.022]], TINTA, 14, false); return f;
}
/** Un cangrejo colorado, con las muelas arriba. */
export function cangrejo() {
	const f = new Forma(), C = 0xf0502c; f.den = 24; f.de('liso').caja(0, 0.2, 0, 0.7, 0.3, 0.46, C, { afina: [0.86, 0.8] }).caja(0, 0.12, 0.02, 0.6, 0.12, 0.44, 0xffc890);
	for (const s of [1, -1]) { f.caja(s * 0.13, 0.46, 0.14, 0.05, 0.24, 0.05, C).caja(s * 0.13, 0.6, 0.15, 0.15, 0.15, 0.15, BLANCO).caja(s * 0.13, 0.6, 0.23, 0.07, 0.09, 0.03, TINTA); f.en(s * 0.42, 0.32, 0.16, 0, 0, s * -0.5, () => f.caja(0, 0.12, 0, 0.12, 0.34, 0.12, C).caja(0, 0.4, 0, 0.3, 0.3, 0.2, C, { afina: [1.1, 1] }).caja(0.02, 0.6, 0, 0.09, 0.2, 0.18, C).caja(-0.12, 0.58, 0, 0.08, 0.16, 0.18, C)); for (let i = 0; i < 3; i++) f.en(s * 0.36, 0.14, 0.12 - i * 0.16, 0, 0, s * -0.9, () => f.caja(s * 0.16, 0, 0, 0.36, 0.07, 0.07, 0xc83c20)); }
	return f;
}
/** Remolcador: chiquito y terco. */
export function remolcador() {
	const f = new Forma(), R = 0xe8463a; f.den = 20; f.de('liso').caja(0, 0.35, 0, 1.5, 0.7, 2.9, R, { afina: [1.16, 1.1] }).caja(0, 0.12, 0, 1.42, 0.24, 2.7, TINTA).caja(0, 0.74, 0, 1.6, 0.1, 3, BLANCO).caja(0, 1.2, 0.2, 1, 0.85, 1.1, BLANCO).caja(0, 1.7, 0.2, 1.2, 0.14, 1.3, 0x18b5ae).caja(0, 2, -0.35, 0.34, 0.7, 0.34, 0xffc21a).caja(0, 2.4, -0.35, 0.38, 0.14, 0.38, TINTA);
	f.con({ brillo: 20 }, () => { f.caja(0, 1.28, 0.76, 0.76, 0.4, 0.04, 0x7fd4f2); for (const s of [1, -1]) f.caja(s * 0.51, 1.28, 0.2, 0.04, 0.4, 0.6, 0x7fd4f2); });
	for (const s of [1, -1]) for (let i = 0; i < 4; i++) f.de('goma').caja(s * 0.86, 0.5, -1.05 + i * 0.7, 0.12, 0.36, 0.36, 0xffffff); f.de('goma').caja(0, 0.55, 1.6, 0.9, 0.4, 0.2, 0xffffff); f.de('tronco').caja(0, 0.6, -2.1, 0.07, 0.07, 1.5, 0xffe0a0); return f;
}
/** Un reguero de granos de café. */
export function granos() {
	const f = new Forma(); f.den = 24; f.de('liso'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.28 * Math.sqrt(i); f.en(Math.cos(a) * r, 0.07 + (i % 3) * 0.03, Math.sin(a) * r, 0, i * 1.7, 0, () => f.caja(0, 0, 0, 0.34, 0.16, 0.24, i % 4 ? 0x7a4424 : 0xb0703c, { afina: [0.7, 0.7] }).caja(0, 0.09, 0, 0.3, 0.02, 0.05, 0x3c2014)); }
	return f;
}
/** Cajón del podio, con su número. */
export function cajon(n: number, alto: number) {
	const f = new Forma(), c = [0xffc21a, 0xc9d3ea, 0xd8854a][n], D = [['.##.', '###.', '.##.', '.##.', '####'], ['###.', '...#', '.##.', '#...', '####'], ['###.', '...#', '.##.', '...#', '###.']][n], t = alto / 7.5;
	f.den = 14; f.de('tablas').caja(0, alto / 2, 0, 3.4, alto, 3.6, 0xffffff); f.de('liso').caja(0, alto - 0.08, 0, 3.6, 0.2, 3.8, c);
	f.con({ brillo: 30 }, () => D.forEach((l, j) => [...l].forEach((q, i) => { if (q === '#') f.caja((i - 1.5) * t, alto * 0.48 + (2 - j) * t, 1.83, t, t, 0.08, c); }))); return f;
}
/** Paraguas de playa, de gajos, con su mango. */
export function paraguas() {
	const f = new Forma(), n = 10; f.den = 20; f.de('liso').caja(0, 0.5, 0, 0.08, 1.9, 0.08, 0x7a4a34);
	for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, P = (g: number, r: number, y: number): [number, number, number] => [Math.cos(g) * r, y, Math.sin(g) * r], c = [0xf0384a, 0xffc21a, 0x18b5ae, 0xfff6e2, 0x8f5fd6][i % 5]; f.con({ brillo: 16 }, () => { f.cara(P(b, 1.75, 1.15), P(a, 1.75, 1.15), P(a, 1, 1.68), P(b, 1, 1.68), c, false, true); f.cara(P(b, 1, 1.68), P(a, 1, 1.68), P(a, 0.02, 1.95), P(b, 0.02, 1.95), c, false, true); }); }
	f.bola(0, 2, 0, 0.1, 0xffc21a, 1, 1, 6); return f;
}
export function nube() { const f = new Forma(); f.den = 12; for (const [x, y, z, r] of [[0, 0, 0, 0.72], [0.72, -0.1, 0.1, 0.5], [-0.74, -0.08, -0.06, 0.54], [0.25, 0.22, -0.34, 0.5], [-0.3, 0.12, 0.4, 0.48]]) f.de('piedrita').bola(x, y, z, r, 0x8f98be, 0.74, 1, 8); return f; }
/** El diablo rojo: bus de barrio, pintado hasta el techo. Usa los mismos huesos que un carro. */
export function diabloRojo() {
	const f = new Forma(), R = 0xe8283c; f.den = 20;
	f.de('liso').caja(0, 0.62, -0.1, 1.5, 0.62, 3.1, R).caja(0, 0.36, -0.1, 1.42, 0.14, 3.0, TINTA).caja(0, 1.86, -0.25, 1.46, 0.16, 2.8, R, { afina: [0.86, 0.95] }); f.caja(0, 0.7, 1.62, 1.2, 0.5, 0.5, R, { afina: [0.92, 0.7], corre: -0.08 });
	f.con({ brillo: 14 }, () => f.de('liso').caja(0, 1.36, -0.25, 1.38, 0.86, 2.7, 0x7fd4f2));
	for (const s of [1, -1]) {
		for (const z of [1.08, 0.45, -0.2, -0.85, -1.56]) f.de('liso').caja(s * 0.7, 1.36, z, 0.08, 0.88, 0.12, z > 1 ? 0xffc21a : 0xfff4dc);
		// Llamas y rayas de los costados.
		for (let i = 0; i < 6; i++) f.con({ brillo: 20 }, () => f.de('liso').en(s * 0.765, 0.5, 1.25 - i * 0.5, -0.5, 0, 0, () => f.caja(0, 0.14, 0, 0.03, 0.44, 0.24, i % 2 ? 0xffc21a : 0xff7a1f, { afina: [1, 0.15] })));
		f.caja(s * 0.77, 0.9, -0.1, 0.03, 0.08, 3.1, 0x18b5ae).caja(s * 0.46, 2.0, -1.3, 0.1, 0.12, 0.6, 0xd8dce8); f.con({ brillo: 80 }, () => f.de('liso').caja(s * 0.42, 0.78, 1.86, 0.26, 0.24, 0.08, BLANCO, { dibujos: { frente: 'farol' } }));
		f.de('metal').caja(s * 0.62, 2.3, -1.1, 0.12, 1.0, 0.12, 0xe6e9f2); f.de('liso').caja(s * 0.86, 1.2, 1.3, 0.2, 0.3, 0.08, 0xffc21a);
	}
	f.de('parrilla').caja(0, 0.74, 1.88, 0.52, 0.34, 0.06, BLANCO, { dibujos: { frente: 'parrilla' } }); f.de('liso').caja(0, 0.42, 1.92, 1.5, 0.16, 0.12, 0xe6e9f2);
	f.con({ brillo: 40 }, () => f.de('liso').caja(0, 2.0, 1.05, 1.1, 0.2, 0.1, 0xffc21a)); for (let i = 0; i < 7; i++) f.de('liso').caja(-0.48 + i * 0.16, 1.72, 1.13, 0.1, 0.14, 0.05, i % 2 ? 0xf0384a : 0xffc21a);
	// La culata es lo que más se ve: un sol pintado, llamas, luces y sus dos letreros.
	const z = -1.66; f.de('liso').caja(0, 1.36, z, 1.4, 0.88, 0.1, 0xc81f38).caja(0, 1.86, z - 0.02, 1.2, 0.2, 0.1, 0xffc21a).caja(0, 0.99, z - 0.03, 1.5, 0.09, 0.1, 0x18b5ae).caja(0, 0.36, z - 0.06, 1.56, 0.16, 0.16, 0xe6e9f2);
	for (let i = 0; i < 6; i++) f.caja(-0.44 + i * 0.176, 1.86, z - 0.08, 0.1, 0.11, 0.03, i % 2 ? 0xf0384a : TINTA);
	f.con({ brillo: 46 }, () => { f.de('liso').caja(0, 1.4, z - 0.07, 0.4, 0.4, 0.05, 0xffc21a); for (let i = 0; i < 8; i++) f.en(0, 1.4, z - 0.07, 0, 0, (i / 8) * Math.PI * 2, () => f.caja(0, 0.33, 0, 0.12, 0.2, 0.04, 0xff7a1f, { afina: [0.3, 1] })); f.caja(0.08, 1.45, z - 0.11, 0.07, 0.1, 0.03, TINTA).caja(-0.08, 1.45, z - 0.11, 0.07, 0.1, 0.03, TINTA).caja(0, 1.3, z - 0.11, 0.2, 0.05, 0.03, TINTA); });
	for (const s of [1, -1]) { for (let i = 0; i < 3; i++) f.con({ brillo: 24 }, () => f.de('liso').caja(s * (0.2 + i * 0.21), 0.68 + i * 0.05, z - 0.06, 0.16, 0.32 + i * 0.12, 0.04, i % 2 ? 0xff7a1f : 0xffc21a, { afina: [0.15, 1] })); f.con({ brillo: 90 }, () => f.de('liso').caja(s * 0.64, 1.14, z - 0.08, 0.16, 0.16, 0.05, 0xffe27a).caja(s * 0.64, 1.64, z - 0.08, 0.16, 0.16, 0.05, 0xff4a4a)); }
	ruedas(f, 0xffc21a); return f;
}
