// Una copa entera con el juego compilado: se deja a medias después de la primera carrera y se retoma.
import { writeFileSync } from 'node:fs';
import { Bot } from '../src/nucleo/bot';
import { DT } from '../src/nucleo/carro';
import { abrir } from './mesa';
const W = Number(process.argv[2] ?? 640), H = Number(process.argv[3] ?? 360), tac = process.argv[4] === 'tactil', sal = process.argv[5] ?? '/tmp/k';
let ultimo: (() => void) | undefined; const m = await abrir(W, H, tac), foto = async (q: string) => { m.pintar(true); await m.pasar(1 / 60, ultimo); m.pintar(false); await m.foto(`${sal}-${q}.jpg`); writeFileSync(`${sal}-${q}.html`, m.html()); };
const listo = async () => { m.pintar(true); for (let i = 0; i < 900 && m.j.listo !== 1; i++) await new Promise((r) => setTimeout(r, 20)); await m.pasar(0.1); m.pintar(false); };
const copas = async () => { if (m.win.document.querySelector('[aria-label="Copas"]')) return; if (!m.win.document.querySelector('[aria-label="Modos"]')) m.boton('Modos'); await m.pasar(0.05); m.win.document.querySelectorAll('.modo')[0].click(); };
await m.pasar(0.2); await copas(); await m.pasar(0.1); await foto('lista'); m.boton('Correr en Normal'); await listo();
const c = m.j.controles; let mando = c.leer(); c.leer = () => mando;
for (let v = 1; v <= 3; v++) {
	await listo(); const b = new Bot(5 + v, 'picante', 0, 1); console.log('carrera', v, m.j.pista.datos.nombre, m.j.pantalla, 'sales de', m.j.carrera.carros.indexOf(m.j.yo) + 1);
	ultimo = () => { const j = m.j; if (j.pantalla === 'carrera' && !j.yo.llego) mando = b.decidir(j.pista, j.yo, j.carrera.carros, 0, j.carrera.abierto, DT, j.carrera); };
	for (let i = 0; i < 400 && m.j.pantalla !== 'fin'; i++) await m.pasar(0.5, ultimo); await m.pasar(0.6); await foto(`fin${v}`); console.log(m.texto().slice(0, 230));
	if (v === 1) { m.boton('Seguir otro día'); await m.pasar(0.2); console.log('guardada', m.win.localStorage.getItem('heliara.ajustes').includes('"copa":{')); await copas(); await m.pasar(0.1); await foto('amedias'); m.boton('Seguir'); }
	else m.boton(v === 2 ? 'A Ciudad de noche' : 'Al podio');
}
await m.pasar(1.5); await foto('podio'); console.log(m.texto()); m.boton('Listo'); await m.pasar(0.2); await copas(); await m.pasar(0.1); await foto('despues'); console.log(JSON.stringify(m.j.ajustes.copas), JSON.stringify(m.j.ajustes.cuentas), 'errores', m.errores);
process.exit(0);
