import type { DatosMapa, Punto } from '../pista';
const E = 1.14, p = (x: number, z: number, y: number, m: Partial<Punto> = {}): Punto => ({ x: x * E, z: z * E, y, w: 6.2, ...m });
// Un pueblo de playa: malecón, loma con selva y una laguna que se seca al final.
export const COSTA: DatosMapa = {
	id: 'costa', nombre: 'Costa Mangle', lugar: 'Playa, pueblo y selva', cambio: 'Baja la marea y se abre un atajo por la laguna', agua: [0, -1.25],
	voz: { ultima: 'Bajó la marea: hay atajo por la laguna', tu: '¡Bajaste la marea!', tuQue: 'El atajo está abierto: métete por la laguna', otro: 'bajó la marea!', cierra: 'Subió la marea', atajo: '¡Por la laguna!', llena: 'Pasa por el arco de la luna y baja la marea.' },
	propio: { id: 'cangrejo', nombre: 'Cangrejo', que: 'Se le sube al volante al de adelante', cargado: 'Salen dos, a los dos de adelante', dibujo: 7 },
	puntos: [
		p(-22, 84, 1.6, { suelo: 'asfalto', borde: 'muro', w: 7 }),
		p(38, 84, 1.6, { w: 7 }),
		p(86, 76, 1.7),
		p(113, 42, 2.2, { borde: 'llantas' }),
		p(100, 4, 3.8, { borde: 'cerca' }),
		p(66, -14, 6),
		p(56, -46, 8, { suelo: 'tierra', selva: true }),
		p(80, -76, 10.2, { selva: true, w: 6.6 }),
		p(66, -112, 12.4, { selva: true }),
		p(22, -116, 12.2, { selva: true }),
		p(-6, -88, 9.4, { selva: true }),
		p(-18, -50, 5.6, { suelo: 'asfalto' }),
		p(-50, -32, 4, { borde: 'llantas' }),
		p(-88, -50, 2.9, { borde: 'cerca' }),
		p(-124, -34, 2, { suelo: 'arena', w: 6.8 }),
		p(-136, 12, 1.5, { suelo: 'tablas', borde: 'baranda' }),
		p(-118, 56, 1.5, { puente: true }),
		p(-74, 80, 1.6, { suelo: 'asfalto', borde: 'muro' })
	],
	atajo: [p(-104, -46, 2.5, { suelo: 'arena', borde: 'nada', w: 5 }), p(-104, -22, 0.6), p(-92, 6, -0.3), p(-100, 34, -0.35), p(-86, 62, 0.5), p(-66, 80.6, 1.6)],
	aceleradores: [[0.075, -2.6], [0.27, 2.4], [0.47, 0], [0.655, -2.4], [0.885, 2.2]],
	mangos: [
		...[0.05, 0.056, 0.062].map((f): [number, number] => [f, 3]),
		...[0.17, 0.177, 0.184].map((f): [number, number] => [f, -3.6]),
		...[0.33, 0.337, 0.344, 0.351].map((f): [number, number] => [f, 3.4]),
		...[0.53, 0.536, 0.542].map((f): [number, number] => [f, -2.8]),
		...[0.61, 0.617, 0.624].map((f): [number, number] => [f, 2.8]),
		...[0.76, 0.767, 0.774].map((f): [number, number] => [f, -3.4]),
		...[0.94, 0.946, 0.952].map((f): [number, number] => [f, 0])
	],
	pinatas: [0.12, 0.37, 0.635, 0.87],
	rampas: [0.565],
	medallas: [88, 94, 102],
	luna: 0.6
};
