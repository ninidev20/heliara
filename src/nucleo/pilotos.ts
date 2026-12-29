// Los seis pilotos y los seis carros. El piloto es apariencia; el que cambia el manejo es el carro.
/** `genio`: cómo corre cuando lo maneja el juego. `Bot` lo sabe por su número. */
export const PILOTOS = [
	{ id: 'rana', nombre: 'Rita', que: 'rana dorada', color: '#ffc21a', genio: 'corre parejo, de principio a fin.' },
	{ id: 'tucan', nombre: 'Toño', que: 'tucán', color: '#ff7a1f', genio: 'juega sucio: usa sus objetos apenas los tiene.' },
	{ id: 'gatosolo', nombre: 'Chela', que: 'gato solo', color: '#b5653a', genio: 'no perdona: casi no se equivoca.' },
	{ id: 'perezoso', nombre: 'Lalo', que: 'perezoso', color: '#a8b48c', genio: 'sale dormido y se despierta en la última vuelta.' },
	{ id: 'iguana', nombre: 'Yuya', que: 'iguana', color: '#3fbf5c', genio: 'vive derrapando y nunca deja pasar un atajo.' },
	{ id: 'armadillo', nombre: 'Bolo', que: 'armadillo', color: '#8b93c9', genio: 'se confía cuando va ganando.' }
] as const;
/** Cómo se maneja cada carro, comparado con uno parejo: 1 es lo normal. Los topes salen de cientos de carreras entre
 * rivales hasta que los seis terminan, en promedio, en puestos parecidos: `pruebas/garaje.test.ts` lo vigila. */
export interface Manera {
	tope: number; acelera: number; gira: number; /** En los choques: quién mueve a quién. */ peso: number;
	/** Qué tan rápido carga el derrape y cuánto dura el empujón que regala. */ carga: number; empuje: number;
	/** A qué parte de su tope anda fuera de la pista. */ tierra: number;
	/** Cuánto le duran los golpes y la lluvia. */ aguanta: number;
	/** Lo que llena un mango y con cuánto tanque sale. */ mango: number; tanque: number;
}
const M: Manera = { tope: 1, acelera: 1, gira: 1, peso: 1, carga: 1, empuje: 1, tierra: 0.6, aguanta: 1, mango: 0.09, tanque: 0.3 };
export const CARROS: readonly { id: string; nombre: string; /** Su maña: lo que ningún otro hace. */ mana: string; m: Manera }[] = [
	{ id: 'raspao', nombre: 'El Raspao', mana: 'Sale con más de medio tanque de sol.', m: { ...M, tanque: 0.6 } },
	{ id: 'cayuco', nombre: 'El Cayuco', mana: 'Fuera de la pista casi no se frena.', m: { ...M, tope: 1.0018, acelera: 0.94, gira: 1.05, peso: 0.85, tierra: 0.88 } },
	{ id: 'chivita', nombre: 'La Chivita', mana: 'Pesa tanto que en los choques mueve a los demás.', m: { ...M, tope: 1.0105, acelera: 0.76, gira: 0.93, peso: 1.7 } },
	{ id: 'nevera', nombre: 'La Nevera', mana: 'Los golpes y la lluvia le duran la mitad.', m: { ...M, tope: 0.9902, acelera: 0.88, gira: 0.96, peso: 1.3, aguanta: 0.5 } },
	{ id: 'paila', nombre: 'La Paila', mana: 'Sus derrapes la lanzan más lejos.', m: { ...M, tope: 0.9937, peso: 1.1, empuje: 1.35 } },
	{ id: 'huacal', nombre: 'El Huacal', mana: 'Cada mango le llena el doble del tanque.', m: { ...M, tope: 0.9932, acelera: 1.35, gira: 1.08, peso: 0.7, mango: 0.18 } }
];
/** Las pinturas se ganan jugando. `falta` dice qué cuenta y cuánto pide. */
export type Cuenta = 'carreras' | 'ganadas' | 'dorados' | 'pinatas' | 'mareas' | 'copas' | 'trofeos' | 'oros' | 'golpes';
export const PINTURAS: readonly { id: string; nombre: string; color: number | null; pide?: [Cuenta, number]; como: string }[] = [
	{ id: 'original', nombre: 'De fábrica', color: null, como: '' },
	{ id: 'mango', nombre: 'Mango', color: 0xffa01e, pide: ['carreras', 3], como: 'Termina 3 carreras' },
	{ id: 'laguna', nombre: 'Laguna', color: 0x17b8a6, pide: ['pinatas', 40], como: 'Rompe 40 piñatas' },
	{ id: 'veranera', nombre: 'Veranera', color: 0xe83a9c, pide: ['dorados', 25], como: 'Haz 25 derrapes dorados' },
	{ id: 'luna', nombre: 'Luna', color: 0x5a4bb8, pide: ['mareas', 4], como: 'Baja la marea 4 veces' },
	{ id: 'oro', nombre: 'Oro', color: 0xffd23c, pide: ['ganadas', 8], como: 'Gana 8 carreras' },
	{ id: 'menta', nombre: 'Menta', color: 0x8be8c0, pide: ['copas', 1], como: 'Termina una copa' },
	{ id: 'aji', nombre: 'Ají', color: 0xd81e2c, pide: ['golpes', 30], como: 'Dale a 30 rivales con objetos' },
	{ id: 'atardecer', nombre: 'Atardecer', color: 0xff6a3c, pide: ['ganadas', 20], como: 'Gana 20 carreras' },
	{ id: 'talingo', nombre: 'Talingo', color: 0x2e2850, pide: ['trofeos', 1], como: 'Gana una copa' },
	{ id: 'perla', nombre: 'Perla', color: 0xf4eee6, pide: ['oros', 3], como: 'Gana 3 medallas de oro en contrarreloj' },
	{ id: 'heliconia', nombre: 'Heliconia', color: 0xff3a6e, pide: ['trofeos', 3], como: 'Gana 3 copas' }
];
