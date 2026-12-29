// La demo y el juego completo. En la demo se puede mirar todo, pero correr solo en lo que dice `DEMO`.
// Lo abre la compra, que vive en la cuenta NiniDev20. Un candado en el navegador no es una caja fuerte: donde
// de verdad se revisa es en las salas, que le preguntan a la cuenta.
import { DEMO } from '../config';
import { CARROS, PILOTOS } from '../nucleo/pilotos';
import { RETOS } from '../nucleo/retos';
/** Hasta cuándo se le cree a la última vez que la cuenta dijo que es suyo, si después no hay señal. */
const CLAVE = 'heliara.mio', DIAS = 30, DIA = 86_400_000;
const recuerda = () => { try { return Number(localStorage.getItem(CLAVE)) > Date.now(); } catch { return false; } };
const todo = document.querySelector<HTMLMetaElement>('meta[name="heliara:demo"]')?.content !== 'si', v = $state({ completo: todo || recuerda() });
export const acceso = {
	get completo() { return v.completo; },
	mapa: (id: string) => v.completo || (DEMO.mapas as readonly string[]).includes(id),
	piloto: (i: number) => v.completo || (DEMO.pilotos as readonly string[]).includes(PILOTOS[i]?.id),
	modelo: (i: number) => v.completo || (DEMO.carros as readonly string[]).includes(CARROS[i]?.id),
	reto: (i: number) => acceso.mapa(RETOS[i]?.mapa ?? ''),
	/** Lo que contestó la cuenta. Sin respuesta no se llama: se queda como estaba. */
	poner(suyo: boolean) { v.completo = todo || suyo; try { if (suyo) localStorage.setItem(CLAVE, String(Date.now() + DIAS * DIA)); else localStorage.removeItem(CLAVE); } catch { /* sin guardar también se juega */ } }
};
