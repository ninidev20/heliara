// La escuela de un minuto, con el juego compilado: hace cada paso y toma una foto. LENGUA=en para verla en inglés.
import { writeFileSync } from 'node:fs';
import { Bot } from '../src/nucleo/bot';
import { DT } from '../src/nucleo/carro';
import { PASOS } from '../src/nucleo/escuela';
import { abrir } from './mesa';
const W = Number(process.argv[2] ?? 640), H = Number(process.argv[3] ?? 360), tac = process.argv[4] === 'tactil', sal = process.argv[5] ?? '/tmp/u', en = (process.env.LENGUA ?? 'es').startsWith('en');
let ultimo: (() => void) | undefined; const m = await abrir(W, H, tac), foto = async (q: string) => { m.pintar(true); await m.pasar(1 / 60, ultimo); m.pintar(false); await m.foto(`${sal}-${q}.jpg`); writeFileSync(`${sal}-${q}.html`, m.html()); };
await m.pasar(0.3); await foto('menu'); m.boton(en ? 'Learn in a minute' : 'Aprende en un minuto'); const c = m.j.controles; let mando = c.leer(); c.leer = () => mando; const b = new Bot(3, 'picante', 0, 0.95);
ultimo = () => { const j = m.j; if (j.pantalla !== 'carrera' || !j.clase) return; const id = PASOS[Math.min(j.clase.paso, 6)].id; mando = { ...b.decidir(j.pista, j.yo, j.carrera.carros, 0, j.carrera.abierto, DT, j.carrera) }; mando.turbo = id === 'turbo'; mando.usa = id === 'objeto'; };
let v = -1; for (let i = 0; i < 1200 && m.j.pantalla !== 'fin'; i++) { await m.pasar(0.1, ultimo); if (m.j.pantalla === 'carrera' && m.j.clase.paso !== v && m.j.carrera.t > 0.8 && !m.j.clase.lista) { v = m.j.clase.paso; await foto(`paso${v + 1}`); console.log(v + 1, m.j.carrera.t.toFixed(1), m.win.document.querySelector('.leccion').textContent); } }
await foto('fin'); console.log(m.texto()); m.boton(en ? 'Menu' : 'Menú'); await m.pasar(0.1); m.boton(en ? 'Settings' : 'Ajustes'); await m.pasar(0.1); for (const p of en ? ['General', 'Controls', 'Easier to see'] : ['General', 'Controles', 'Ver mejor']) { m.boton(p); await m.pasar(0.05); await foto(`ajustes-${p.split(' ')[0].toLowerCase()}`); }
console.log('escuela guardada', m.win.localStorage.getItem('heliara.ajustes').includes('"escuela":true'), 'errores', m.errores); process.exit(0);
