import type { DatosMapa, Punto } from '../pista';
const p = (x: number, z: number, y: number, m: Partial<Punto> = {}): Punto => ({ x, z, y, w: 6.2, ...m });
// La capital de noche, con la calle recién llovida: bahía, viaducto, casco viejo y mercado.
export const CIUDAD: DatosMapa = {
	id: 'ciudad', nombre: 'Ciudad de noche', lugar: 'Bahía, viaducto y mercado', cambio: 'Se va la luz y se abre el portón del mercado', agua: [0, 0],
	voz: { ultima: 'Se fue la luz: métete por el mercado, sigue las velas', tu: '¡Apagaste la ciudad!', tuQue: 'El mercado está abierto: sigue las velas', otro: 'apagó la ciudad!', cierra: 'Volvió la luz', atajo: '¡Por el mercado!', llena: 'Pasa por el arco de la luna y apaga la ciudad.' },
	propio: { id: 'paraguas', nombre: 'Paraguas', que: 'Te levanta y planeas por encima de todo', cargado: 'Planeas casi el doble', dibujo: 10 },
	puntos: [
		p(-60, 110, 1.8, { suelo: 'asfalto', borde: 'muro', w: 7.2 }),
		p(0, 111, 1.8, { w: 7.2 }),
		p(60, 108, 1.8, { w: 7 }),
		p(110, 96, 1.9, { borde: 'llantas' }),
		p(133, 62, 2.4, { borde: 'cerca' }),
		p(130, 20, 4.2, { borde: 'muro', puente: true }),
		p(122, -24, 7, { puente: true }),
		p(104, -66, 9.4, { puente: true, moja: true }),
		p(64, -88, 10.4, { puente: true, moja: true, w: 6.8 }),
		p(18, -78, 9.6, { puente: true }),
		p(-8, -44, 7.2, { puente: true }),
		p(18, -12, 4.8, { suelo: 'piedra', borde: 'cerca' }),
		p(58, 2, 3.6, { moja: true }),
		p(66, 40, 2.8, { suelo: 'piedra', borde: 'llantas', moja: true }),
		p(32, 62, 2.4, { borde: 'cerca' }),
		p(-12, 50, 2.4, { suelo: 'asfalto', borde: 'muro' }),
		p(-34, 10, 2.8),
		p(-50, -34, 3.2, { borde: 'cerca' }),
		p(-84, -66, 3.2, { borde: 'llantas' }),
		p(-126, -58, 3, { borde: 'muro', moja: true }),
		p(-142, -14, 2.6, { moja: true }),
		p(-128, 30, 2.2, { borde: 'cerca' }),
		p(-134, 74, 1.9, { borde: 'llantas', moja: true }),
		p(-108, 104, 1.8, { borde: 'muro' })
	],
	atajo: [p(-56.5, -42, 3.2, { suelo: 'piedra', borde: 'nada', w: 5 }), p(-77, -40, 3), p(-95, -21, 2.8), p(-103, 5, 2.6), p(-113, 28, 2.4), p(-128.6, 50, 2.1)],
	aceleradores: [[0.06, -2.6], [0.24, 2.4], [0.47, 0], [0.62, 2.4], [0.83, -2.4]],
	mangos: [
		...[0.04, 0.046, 0.052].map((f): [number, number] => [f, 3.4]),
		...[0.17, 0.176, 0.182].map((f): [number, number] => [f, -3]),
		...[0.3, 0.306, 0.312].map((f): [number, number] => [f, 3.2]),
		...[0.43, 0.436, 0.442, 0.448].map((f): [number, number] => [f, -3]),
		...[0.57, 0.576, 0.582].map((f): [number, number] => [f, 3]),
		...[0.75, 0.756, 0.762].map((f): [number, number] => [f, -3.2]),
		...[0.92, 0.926, 0.932].map((f): [number, number] => [f, 0])
	],
	pinatas: [0.115, 0.35, 0.6, 0.88],
	rampas: [0.66],
	medallas: [113, 120, 129],
	luna: 0.55,
	crece: 1.4
};
