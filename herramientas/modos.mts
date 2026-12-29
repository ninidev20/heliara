// Los modos con el juego compilado: la lista, un reto que sale bien, uno que no, y una eliminación completa.
import { writeFileSync } from 'node:fs';
import { Bot } from '../src/nucleo/bot';
import { DT } from '../src/nucleo/carro';
import { abrir } from './mesa';
const W = Number(process.argv[2] ?? 640), H = Number(process.argv[3] ?? 360), tac = process.argv[4] === 'tactil', sal = process.argv[5] ?? '/tmp/o';
let guia: (() => void) | undefined; const m = await abrir(W, H, tac), foto = async (q: string) => { m.pintar(true); await m.pasar(1 / 60, guia); m.pintar(false); await m.foto(`${sal}-${q}.jpg`); writeFileSync(`${sal}-${q}.html`, m.html()); };
const listo = async () => { m.pintar(true); for (let i = 0; i < 900 && m.j.listo !== 1; i++) await new Promise((r) => setTimeout(r, 20)); await m.pasar(0.1); m.pintar(false); }, toca = (t: string) => { const b = [...m.win.document.querySelectorAll('button')].find((q: any) => q.textContent.includes(t)) as any; if (!b) throw new Error('no hay botón ' + t); b.click(); };
let mando = m.j.controles.leer(); m.j.controles.leer = () => mando; const b = new Bot(5, 'picante', 0, 1); guia = () => { const j = m.j; if (j.pantalla === 'carrera' && !j.yo.llego) mando = b.decidir(j.pista, j.yo, j.carrera.carros, 0, j.carrera.abierto, DT, j.carrera); };
const corre = async (medio: string, t: number) => { await listo(); for (let i = 0; i < 400 && m.j.pantalla !== 'fin'; i++) { await m.pasar(0.5, guia); if (medio && m.j.carrera.t > t) { await foto(medio); medio = ''; } } await m.pasar(0.4); };
await m.pasar(0.2); toca('Modos'); await m.pasar(0.1); await foto('modos'); toca('Retos'); await m.pasar(0.1); await foto('retos');
toca('Lluvia de ceniza'); await corre('reto', 12); await foto('retofin'); console.log(m.texto()); m.boton('Menú'); await m.pasar(0.2);
toca('Modos'); await m.pasar(0.1); toca('Eliminación'); await corre('elimina', 23); await foto('eliminafin'); console.log(m.texto());
console.log(JSON.stringify(m.j.ajustes.retos), 'errores', m.errores); process.exit(0);
