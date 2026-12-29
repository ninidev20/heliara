import type { DatosMapa, Punto } from '../pista';
const p = (x: number, z: number, y: number, m: Partial<Punto> = {}): Punto => ({ x, z, y, w: 6.2, ...m });
// Tierras altas: se sube entre cafetales hasta la falda del volcán y se baja a brincos hasta la finca.
export const CAFETAL: DatosMapa = {
	id: 'cafetal', nombre: 'Cafetales del volcán', lugar: 'Subida, bajadas y brincos', cambio: 'El volcán despierta: cae ceniza que resbala y se abre la zanja de la lava', agua: [0, 0], ceniza: true,
	voz: { ultima: 'Despertó el volcán: cae ceniza, y la zanja de la lava está abierta', tu: '¡Despertaste el volcán!', tuQue: 'La ceniza resbala: derrapa, que carga más rápido', otro: 'despertó el volcán!', cierra: 'Se durmió el volcán', atajo: '¡Por la zanja de la lava!', llena: 'Pasa por el arco de la luna y despierta el volcán.' },
	propio: { id: 'cafe', nombre: 'Saco de café', que: 'Riega granos atrás: quien los pisa patina', cargado: 'Riega el doble, a todo lo ancho', dibujo: 11 },
	puntos: [
		p(-60, 122, 4, { suelo: 'asfalto', borde: 'muro', w: 7.2 }),
		p(0, 123, 4, { w: 7.2 }),
		p(60, 118, 4.4, { w: 7 }),
		p(108, 98, 6, { borde: 'llantas' }),
		p(134, 58, 9, { suelo: 'tierra', borde: 'cerca' }),
		p(128, 12, 13),
		p(100, -18, 17, { borde: 'llantas' }),
		p(68, -5, 20),
		p(42, -40, 23, { borde: 'cerca' }),
		p(62, -66, 27, { borde: 'llantas' }),
		p(58, -112, 31, { borde: 'cerca' }),
		p(16, -134, 33.5, { suelo: 'piedra', borde: 'llantas' }),
		p(-22, -112, 32.5, { borde: 'cerca' }),
		p(-26, -68, 27.5, { suelo: 'tierra' }),
		p(-4, -28, 22, { borde: 'llantas' }),
		p(6, 14, 17, { borde: 'cerca' }),
		p(-20, 38, 13.5, { borde: 'llantas' }),
		p(-60, 22, 11.5, { borde: 'cerca' }),
		p(-94, -10, 10.5),
		p(-124, -34, 10, { puente: true }),
		p(-146, -18, 9.4, { borde: 'llantas' }),
		p(-150, 28, 7.6, { borde: 'cerca' }),
		p(-138, 72, 5.4, { suelo: 'asfalto' }),
		p(-106, 108, 4.2, { borde: 'muro' })
	],
	atajo: [p(-74, 9.4, 11.1, { suelo: 'tierra', borde: 'nada', w: 5 }), p(-95, 7, 9.6), p(-112, 18, 8), p(-125, 35, 7), p(-135.5, 52, 6.3), p(-143, 70, 5.6)],
	aceleradores: [[0.05, -2.6], [0.27, 0], [0.4, 2.2], [0.535, 0], [0.952, 2.4]],
	mangos: [
		...[0.035, 0.041, 0.047].map((f): [number, number] => [f, 3.4]),
		...[0.17, 0.176, 0.182].map((f): [number, number] => [f, -3]),
		...[0.32, 0.326, 0.332].map((f): [number, number] => [f, 3]),
		...[0.45, 0.456, 0.462].map((f): [number, number] => [f, -3]),
		...[0.578, 0.584, 0.59, 0.596].map((f): [number, number] => [f, 0]),
		...[0.732, 0.738, 0.744].map((f): [number, number] => [f, 3]),
		...[0.93, 0.936, 0.942].map((f): [number, number] => [f, -3])
	],
	pinatas: [0.11, 0.36, 0.618, 0.9],
	rampas: [0.56, 0.712, 0.865],
	medallas: [107, 114, 123],
	luna: 0.42,
	crece: 1.4
};
