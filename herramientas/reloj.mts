// Dos contrarrelojes seguidas con el juego compilado: la segunda corre contra el fantasma de la primera.
import { writeFileSync } from 'node:fs';
import { Bot } from '../src/nucleo/bot';
import { DT } from '../src/nucleo/carro';
import { abrir } from './mesa';
const W = Number(process.argv[2] ?? 640), H = Number(process.argv[3] ?? 360), tac = process.argv[4] === 'tactil', sal = process.argv[5] ?? '/tmp/r', mapa = process.argv[6] ?? 'costa';
let ultimo: (() => void) | undefined;
const m = await abrir(W, H, tac), foto = async (q: string) => { m.pintar(true); await m.pasar(1 / 60, ultimo); m.pintar(false); await m.foto(`${sal}-${q}.jpg`); writeFileSync(`${sal}-${q}.html`, m.html()); };
await m.pasar(0.3); m.boton('Modos'); await m.pasar(0.05); m.win.document.querySelectorAll('.modo')[1].click(); await m.pasar(0.1); while (m.j.pista.datos.id !== mapa || m.j.listo !== 1) { if (m.j.listo === 1) m.boton('Pista siguiente'); await new Promise((r) => setTimeout(r, 20)); } await m.pasar(0.2); await foto('antes');
let peor = 0;
for (const [v, ritmo] of [[1, 0.93], [2, Number(process.env.RITMO ?? 1)]] as const) {
	const b = new Bot(5 + v, 'picante', 0, ritmo), guardado: number[][] = m.win.__pasos ?? [], pasos: number[][] = [], c = m.j.controles;
	if (v === 1) m.boton('A correr'); else m.boton('Otra vez');
	const lee = c.leer.bind(c); let mando = lee(); c.leer = () => mando;
	const pilotea = () => { const j = m.j; if (j.pantalla === 'carrera' && !j.yo.llego) { mando = b.decidir(j.pista, j.yo, j.carrera.carros, 0, j.carrera.abierto, DT, j.carrera); if (j.carrera.t >= 0) { const n = j.graba.tics - 1, a = j.almas[0]; if (v === 2 && n > 60 && n < guardado.length - 60) peor = Math.max(peor, guardado[n] ? Math.hypot(a.x - guardado[n][0], a.z - guardado[n][1]) : 0); pasos[n] = [j.yo.x, j.yo.z]; } } };
	ultimo = pilotea;
	for (const [s, q] of [[4.6, 'salida'], [9, 'curva'], [v === 1 ? 20 : 26, 'vuelta'], [0.7, 'aviso']] as [number, string][]) { await m.pasar(s, pilotea); await foto(`${v}-${q}`); }
	for (let i = 0; i < 240 && m.j.pantalla !== 'fin'; i++) await m.pasar(0.5, pilotea); await m.pasar(0.5); await foto(`${v}-fin`); m.win.__pasos = pasos; c.leer = lee;
	console.log(v, m.j.pantalla, m.texto().slice(0, 220), '| hecho', JSON.stringify(m.j.hecho), '| fantasmas', m.j.fantasmas.length);
}
m.boton('Menú'); await m.pasar(0.2); m.boton('Modos'); await m.pasar(0.05); m.win.document.querySelectorAll('.modo')[1].click(); await m.pasar(0.2); await foto('despues'); console.log(m.texto().slice(0, 420)); console.log('lo más que se apartó tu fantasma de tu carrera', peor.toFixed(3), 'm · errores', m.errores);
process.exit(0);
