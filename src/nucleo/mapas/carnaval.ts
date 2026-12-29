import type { DatosMapa, Punto } from '../pista';
const p = (x: number, z: number, y: number, m: Partial<Punto> = {}): Punto => ({ x, z, y, w: 6.4, ...m });
// Un pueblo en pleno carnaval: calles cortas, tarimas, la plaza de la iglesia y un desfile que se mete a la pista.
export const CARNAVAL: DatosMapa = {
	id: 'carnaval', nombre: 'Noche de carnaval', lugar: 'Tarimas, calles y plaza', cambio: 'Sale el desfile: las carrozas se meten a la calle y se abre la plaza', agua: [0, 0],
	voz: { ultima: 'Salió el desfile: cuidado con las carrozas, o métete por la plaza', tu: '¡Soltaste el desfile!', tuQue: 'La plaza está abierta: por ahí no pasan carrozas', otro: 'soltó el desfile!', cierra: 'El desfile volvió a la orilla', atajo: '¡Por la plaza!', llena: 'Pasa por el arco de la luna y suelta el desfile.' },
	propio: { id: 'culeco', nombre: 'Culeco', que: 'Manguera para todos: mojas y empujas al que tengas cerca', cargado: 'El chorro llega más lejos', dibujo: 13 },
	puntos: [
		p(-60, 118, 3, { suelo: 'asfalto', borde: 'muro', w: 7.2 }),
		p(0, 119, 3, { w: 7.2 }),
		p(58, 118, 3, { w: 7 }),
		p(100, 105, 3.2, { borde: 'llantas' }),
		p(123, 77, 3.8, { suelo: 'piedra', borde: 'muro' }),
		p(108, 23, 4.8),
		p(81, 7, 6, { borde: 'llantas' }),
		p(77, -34, 7, { borde: 'cerca' }),
		p(97, -56, 6.6, { borde: 'llantas' }),
		p(110, -105, 5.4, { suelo: 'asfalto', borde: 'muro' }),
		p(79, -125, 4.4, { borde: 'llantas' }),
		p(24, -127, 4),
		p(3, -87, 4.2, { suelo: 'piedra', borde: 'cerca' }),
		p(-6, -41, 5),
		p(-49, -27, 5.2, { borde: 'muro' }),
		p(-73, -50, 5, { borde: 'llantas' }),
		p(-98, -71, 4.6),
		p(-126, -62, 4.2),
		p(-134, -38, 4, { borde: 'muro' }),
		p(-122, -5, 4),
		p(-105, 32, 3.8, { suelo: 'asfalto', borde: 'cerca' }),
		p(-121, 64, 3.4, { borde: 'llantas' }),
		p(-130, 103, 3),
		p(-111, 125, 3, { borde: 'muro' })
	],
	atajo: [p(-61, -39, 5.1, { suelo: 'piedra', borde: 'nada', w: 5 }), p(-79, -33, 4.9), p(-95, -18, 4.6), p(-104, 1, 4.3), p(-108.5, 23, 3.9)],
	aceleradores: [[0.05, -2.6], [0.22, 0], [0.4, 2.2], [0.63, 0], [0.8, 2.4]],
	mangos: [
		...[0.035, 0.041, 0.047].map((f): [number, number] => [f, 3.4]),
		...[0.16, 0.166, 0.172].map((f): [number, number] => [f, -3]),
		...[0.3, 0.306, 0.312].map((f): [number, number] => [f, 3]),
		...[0.44, 0.446, 0.452].map((f): [number, number] => [f, -3]),
		...[0.58, 0.586, 0.592].map((f): [number, number] => [f, 0]),
		...[0.76, 0.766, 0.772].map((f): [number, number] => [f, 3]),
		...[0.93, 0.936, 0.942].map((f): [number, number] => [f, -3])
	],
	pinatas: [0.11, 0.36, 0.56, 0.9],
	rampas: [0.54, 0.875],
	carrozas: [[0.08, 1], [0.27, -1], [0.46, 1], [0.66, -1], [0.86, 1]],
	medallas: [96, 102.5, 110],
	luna: 0.3,
	crece: 1.6
};
