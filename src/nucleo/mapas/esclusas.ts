import type { DatosMapa, Punto } from '../pista';
const p = (x: number, z: number, y: number, m: Partial<Punto> = {}): Punto => ({ x, z, y, w: 6.2, ...m });
// Un canal con sus esclusas: patio de contenedores, compuertas, puente alto y un barco que sube con el agua.
export const ESCLUSAS: DatosMapa = {
	id: 'esclusas', nombre: 'Las esclusas', lugar: 'Muelle, contenedores y puente', cambio: 'Se llena la esclusa, sube el barco y se corre por su cubierta', agua: [-5.4, 1.6],
	voz: { ultima: 'Se llenó la esclusa: súbete al barco', tu: '¡Llenaste la esclusa!', tuQue: 'El barco subió: corre por su cubierta', otro: 'llenó la esclusa!', cierra: 'Se vació la esclusa', atajo: '¡Por la cubierta del barco!', llena: 'Pasa por el arco de la luna y llena la esclusa.' },
	propio: { id: 'remolcador', nombre: 'Remolcador', que: 'Te engancha al de adelante: tú aceleras y él frena', cargado: 'Te jala por más rato', dibujo: 12 },
	puntos: [
		p(-50, 122, 4, { suelo: 'asfalto', borde: 'muro', w: 7.2 }),
		p(10, 123, 4, { w: 7.2 }),
		p(68, 117, 4, { w: 7 }),
		p(114, 95, 4.2, { borde: 'llantas' }),
		p(136, 56, 4.4, { borde: 'cerca' }),
		p(128, 16, 4.6, { borde: 'baranda', puente: true }),
		p(124, -20, 4.6, { borde: 'cerca' }),
		p(140, -66, 5, { borde: 'llantas' }),
		p(118, -118, 6, { suelo: 'piedra', borde: 'llantas' }),
		p(60, -140, 6.2, { borde: 'muro' }),
		p(32, -109, 5.6, { borde: 'llantas' }),
		p(47, -63, 5),
		p(37, -36, 4.6, { borde: 'cerca' }),
		p(18, -29, 4.4),
		p(-14, -47, 4.6, { borde: 'llantas' }),
		p(-33, -57, 5, { borde: 'muro' }),
		p(-74, -65, 6, { suelo: 'asfalto', borde: 'llantas' }),
		p(-98, -42, 8.5, { borde: 'muro', puente: true }),
		p(-104, -4, 11, { puente: true }),
		p(-92, 35, 7.8, { borde: 'cerca' }),
		p(-104, 62, 5.4, { borde: 'llantas' }),
		p(-133, 83, 4.6),
		p(-134, 114, 4.2),
		p(-114, 128, 4, { borde: 'muro' })
	],
	atajo: [p(24, -29.6, 4.4, { suelo: 'tablas', borde: 'nada', w: 5 }), p(6, -17, 4.8), p(-12, -4, 5.2), p(-34, 1, 5.4), p(-58, 6, 5.6), p(-78, 20, 6.6), p(-91, 36, 7.4)],
	aceleradores: [[0.06, -2.6], [0.25, 0], [0.33, 2.2], [0.625, 0], [0.86, 2.4]],
	mangos: [
		...[0.04, 0.046, 0.052].map((f): [number, number] => [f, 3.4]),
		...[0.17, 0.176, 0.182].map((f): [number, number] => [f, -3]),
		...[0.3, 0.306, 0.312].map((f): [number, number] => [f, 3]),
		...[0.44, 0.446, 0.452].map((f): [number, number] => [f, -3]),
		...[0.668, 0.674, 0.68].map((f): [number, number] => [f, 0]),
		...[0.75, 0.756, 0.762].map((f): [number, number] => [f, 3]),
		...[0.93, 0.936, 0.942].map((f): [number, number] => [f, -3])
	],
	pinatas: [0.11, 0.35, 0.56, 0.9],
	rampas: [0.65],
	gruas: [[0.375, 0], [0.405, 2.4]],
	medallas: [99.5, 106, 114],
	luna: 0.3,
	crece: 2
};
