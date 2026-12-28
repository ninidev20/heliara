// Fotos del garaje, del arco de la luna y de la marea bajando antes de tiempo.
import { abrir } from './mesa'; import { Bot } from '../src/nucleo/bot'; import { DT, poner } from '../src/nucleo/carro'; import { writeFileSync } from 'node:fs';
const W = Number(process.argv[2] ?? 960), H = Number(process.argv[3] ?? 540), tac = process.argv[4] === 'tactil', sal = process.argv[5] ?? '/tmp/g', m = await abrir(W, H, tac), foto = async (q: string) => { await m.foto(`${sal}-${q}.jpg`); writeFileSync(`${sal}-${q}.html`, m.html()); };
await m.pasar(0.3); await foto('menu'); m.boton('Garaje'); await m.pasar(0.2); await foto('uno');
for (let i = 1; i < 6; i++) { m.boton('Carro siguiente'); m.boton('Piloto siguiente'); m.boton(['Mango', 'Laguna', 'Veranera', 'Luna', 'Oro'][i - 1]); await m.pasar(0.2); if (process.argv[6] !== 'poco' || i === 2) await foto(`carro${i}`); }
m.boton('Listo'); await m.pasar(0.1); const j = m.j; if (j.ajustes.pintura !== 0) throw new Error('una pintura sin ganar quedó puesta');
m.boton('Correr'); const b = new Bot(5, 'picante', 0), va = () => { if (j.pantalla !== 'carrera') return; const q = b.decidir(j.pista, j.yo, j.carrera.carros, 0, j.carrera.abierto, DT, j.carrera); j.yo.ritmo = 1; j.controles.leer = () => q; };
await m.pasar(4, va); poner(j.pista, j.yo, j.pista.luna - 46, 0); j.yo.prog = j.yo.s; j.yo.vel = 24; j.yo.luna = 0.98; await m.pasar(0.3, va); j.yo.luna = 1; j.yo.sucesos.push({ que: 'llena', n: 0 }); j.sucesos(j.yo); await m.pasar(0.4, va); await foto('arco');
await m.pasar(1.6, va); await foto('marea'); while (j.yo.ruta !== 1 && j.carrera.abierto) await m.pasar(0.1, va); await m.pasar(1.2, va); await foto('laguna');
console.log('abierto', j.carrera.abierto, 'ruta', j.yo.ruta, 'cuentas', JSON.stringify(j.ajustes.cuentas), 'errores', m.errores); process.exit(0);
