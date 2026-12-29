// La cuenta NiniDev20, la misma para todos los juegos: vive en ninidev20.dev/cuenta (repo ninidev20.dev). Aquí solo se
// le pregunta quién juega, si compró, y se le guarda el avance. Sin cuenta o sin señal, el juego sigue igual.
import { acceso } from './acceso.svelte';
const JUEGO = 'heliara';
/** Vacía en los archivos sueltos: ahí no hay cuenta que valga. */
const api = document.querySelector<HTMLMetaElement>('meta[name="heliara:cuenta"]')?.content ?? '';
/** Con `volver`, la web regresa al juego en cuanto uno entra. */
export const CUENTA = `/cuenta?volver=${JUEGO}`, COMPRAR = `/cuenta?comprar=${JUEGO}`;
/** Los demás juegos. Desde un archivo suelto o una página aparte se abre en otra pestaña. */
export const PLATAFORMA = { href: api ? '/recreo/' : 'https://ninidev20.dev/recreo/', fuera: !api };
export const cuenta = $state({ /** Si las cuentas están abiertas. */ hay: false, nombre: '', /** Vacío mientras no se venda. */ precio: '', pronto: true, guardado: '' as '' | 'bien' | 'mal' });
let version = 0, ultimo = '';
interface Yo { cuenta?: { nombre?: unknown; correo?: unknown; juegos?: unknown } | null; ventas?: Record<string, { precio?: unknown; pronto?: unknown }>; puertas?: Record<string, unknown> }

/** Pregunta quién juega. Devuelve una huella de la cuenta, vacía si no entró, o `null` si no hubo respuesta. */
export async function mirar(): Promise<string | null> {
	if (!api) return null;
	try {
		const r = await fetch(`${api}yo`); if (!r.ok || !r.headers.get('content-type')?.includes('json')) return null;
		const q = (await r.json()) as Yo, v = q.ventas?.[JUEGO], c = q.cuenta;
		cuenta.hay = Object.values(q.puertas ?? {}).some(Boolean); cuenta.precio = typeof v?.precio === 'string' ? v.precio : ''; cuenta.pronto = v?.pronto !== false; cuenta.nombre = c ? String(c.nombre ?? '') || 'Jugador' : '';
		acceso.poner(Array.isArray(c?.juegos) && c.juegos.includes(JUEGO)); if (!c) { cuenta.guardado = ''; version = 0; ultimo = ''; return ''; }
		// En el aparato no se guarda el correo, solo una huella para notar si entró otra persona.
		return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${JUEGO} ${String(c.correo)}`))).slice(0, 9), (b) => b.toString(16).padStart(2, '0')).join('');
	} catch { return null; }
}
async function leer(): Promise<unknown> { const r = await fetch(`${api}partida?juego=${JUEGO}`); if (r.status === 404) cuenta.hay = false; if (!r.ok) throw new Error(String(r.status)); const n = (await r.json()) as { datos: unknown; version: number }; version = n.version; return n.datos; }
/** Guarda si nadie guardó en medio. `false`: otro aparato se adelantó y toca juntar. */
async function mandar(texto: string): Promise<boolean> {
	const r = await fetch(`${api}partida`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: `{"juego":"${JUEGO}","version":${version},"datos":${texto}}` });
	if (r.status === 409) return false; if (!r.ok) throw new Error(String(r.status)); version = ((await r.json()) as { version: number }).version; ultimo = texto; return true;
}
/** Deja la cuenta y el aparato iguales. `junta` recibe lo que hay allá y lo mezcla aquí; `texto` da lo que se guarda. */
export async function sincronizar(junta: (n: unknown) => void, texto: () => string, leyendo = !version): Promise<void> {
	if (!cuenta.nombre) return;
	try { for (let i = 0; i < 4; i++) { if (leyendo) { const n = await leer(); if (n) junta(n); } const t = texto(); if (t === ultimo || (await mandar(t))) { cuenta.guardado = 'bien'; return; } leyendo = true; } cuenta.guardado = 'mal'; } catch { cuenta.guardado = 'mal'; }
}
