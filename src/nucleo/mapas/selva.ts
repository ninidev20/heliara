import type { DatosMapa, Punto } from '../pista';
const p = (x: number, z: number, y: number, m: Partial<Punto> = {}): Punto => ({ x, z, y, w: 6.2, ...m });
// Un cerro con río: se sube entre raíces, se cruza un puente que cuelga y se baja a toda.
export const SELVA: DatosMapa = {
	id: 'selva', nombre: 'Selva de niebla', lugar: 'Cerro, río y puente colgante', cambio: 'Baja la niebla y las luciérnagas abren un sendero', agua: [1.6, 1.6],
	voz: { ultima: 'Bajó la niebla: sigue las luciérnagas por el sendero', tu: '¡Llamaste la niebla!', tuQue: 'El sendero está abierto: sigue las luciérnagas', otro: 'llamó la niebla!', cierra: 'Se fue la niebla', atajo: '¡Por el sendero!', llena: 'Pasa por el arco de la luna y llama la niebla.' },
	propio: { id: 'hormigas', nombre: 'Hormigas arrieras', que: 'Les quitan mangos a los de adelante y te los traen', cargado: 'Cargan el doble', dibujo: 8 },
	puntos: [
		p(-40, 108, 3, { suelo: 'tierra', borde: 'cerca', w: 7, selva: true }),
		p(30, 112, 3, { selva: true, w: 7 }),
		p(90, 102, 4, { selva: true, borde: 'llantas' }),
		p(126, 64, 6.4, { selva: true, borde: 'cerca' }),
		p(112, 22, 9.4, { selva: true }),
		p(68, 12, 12, { selva: true, suelo: 'piedra', borde: 'muro' }),
		p(34, 36, 13.6, { selva: true }),
		p(-4, 50, 14.6, { selva: true, borde: 'llantas' }),
		p(-38, 28, 15.4, { selva: true, borde: 'muro' }),
		p(-24, -8, 17, { selva: true }),
		p(20, -26, 18.6, { selva: true, borde: 'cerca' }),
		p(68, -30, 19.4, { selva: true, w: 6.8 }),
		p(114, -54, 18.6, { selva: true, borde: 'llantas' }),
		p(112, -100, 15.6, { selva: true, suelo: 'tierra', borde: 'cerca' }),
		p(66, -124, 12.8, { selva: true, w: 6.8 }),
		p(10, -116, 11, { selva: true }),
		p(-34, -92, 10.2, { selva: true }),
		p(-66, -52, 9.8, { suelo: 'tablas', borde: 'baranda', puente: true, colgante: true, w: 5.4 }),
		p(-86, -8, 9.2, { selva: true, suelo: 'tierra', borde: 'cerca' }),
		p(-104, 32, 7, { selva: true }),
		p(-126, 70, 4.6, { selva: true, borde: 'llantas' }),
		p(-98, 102, 3.2, { selva: true, borde: 'cerca' })
	],
	atajo: [p(97, 99.6, 4.3, { suelo: 'tierra', borde: 'nada', w: 5 }), p(84, 78, 5.6), p(90, 56, 7.6), p(70, 42, 9.8), p(52, 50, 11.8), p(24, 40.6, 13.9)],
	aceleradores: [[0.06, 2.6], [0.27, -2.4], [0.47, 0], [0.61, 2.4], [0.9, -2.4]],
	mangos: [
		...[0.075, 0.081, 0.087].map((f): [number, number] => [f, -3]),
		...[0.2, 0.206, 0.212].map((f): [number, number] => [f, 3.4]),
		...[0.36, 0.366, 0.372].map((f): [number, number] => [f, -3.2]),
		...[0.5, 0.506, 0.512, 0.518].map((f): [number, number] => [f, 3]),
		...[0.66, 0.666, 0.672].map((f): [number, number] => [f, -3]),
		...[0.79, 0.796, 0.802].map((f): [number, number] => [f, 0]),
		...[0.93, 0.936, 0.942].map((f): [number, number] => [f, 3.2])
	],
	pinatas: [0.15, 0.335, 0.555, 0.86],
	rampas: [0.695],
	medallas: [114, 121, 129],
	luna: 0.035,
	crece: 1.5
};
