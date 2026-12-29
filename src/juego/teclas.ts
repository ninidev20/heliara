// Qué tecla hace qué. Las flechas siempre manejan; lo demás se puede cambiar.
export type Accion = 'va' | 'frena' | 'izq' | 'der' | 'derrapa' | 'turbo' | 'objeto' | 'atras' | 'volver';
/** La primera es la que se enseña. */
export const FABRICA: Record<Accion, readonly string[]> = { va: ['KeyW'], frena: ['KeyS'], izq: ['KeyA'], der: ['KeyD'], derrapa: ['Space', 'KeyK'], turbo: ['KeyX', 'KeyL', 'ShiftLeft', 'ShiftRight'], objeto: ['KeyE', 'KeyZ', 'KeyJ', 'Enter'], atras: ['KeyC', 'KeyQ'], volver: ['KeyR'] };
export const ACCIONES: readonly [Accion, string][] = [['va', 'Acelerar'], ['frena', 'Frenar'], ['izq', 'Doblar a la izquierda'], ['der', 'Doblar a la derecha'], ['derrapa', 'Derrapar y pirueta'], ['turbo', 'Turbo'], ['objeto', 'Usar objeto'], ['atras', 'Mirar atrás'], ['volver', 'Volver a la pista']];
const FLECHAS: Record<string, Accion> = { ArrowUp: 'va', ArrowDown: 'frena', ArrowLeft: 'izq', ArrowRight: 'der' };
export type Teclas = Partial<Record<Accion, string>>;
/** Escape y P son de la pausa. */
export const reservada = (c: string) => c === 'Escape' || c === 'KeyP' || c === 'Tab' || c.startsWith('Meta') || c.startsWith('Control') || c.startsWith('Alt') || c in FLECHAS;
export const teclaDe = (t: Teclas, a: Accion) => t[a] ?? FABRICA[a][0];
/** De código de tecla a acción. Lo que la persona escogió manda sobre lo de fábrica. */
export function mapaDe(t: Teclas): Record<string, Accion> {
	const m: Record<string, Accion> = { ...FLECHAS };
	for (const a of Object.keys(FABRICA) as Accion[]) if (!t[a]) for (const c of FABRICA[a]) m[c] = a;
	for (const [a, c] of Object.entries(t) as [Accion, string][]) m[c] = a;
	return m;
}
/** Pone una tecla. Si otra acción la enseñaba, cambian de lugar: ninguna se queda sin tecla. */
export function asignar(t: Teclas, a: Accion, c: string): Teclas {
	if (reservada(c)) return t;
	const antes = teclaDe(t, a), r: Teclas = { ...t, [a]: c };
	for (const o of Object.keys(FABRICA) as Accion[]) if (o !== a && teclaDe(t, o) === c) r[o] = antes;
	for (const o of Object.keys(r) as Accion[]) if (r[o] === FABRICA[o][0]) delete r[o];
	return r;
}
