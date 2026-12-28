// Saca una foto de cada objeto en acción, para revisar cómo se ven.
import { abrir } from './mesa'; import { Bot } from '../src/nucleo/bot'; import { DT } from '../src/nucleo/carro'; import { writeFileSync } from 'node:fs';
const W = Number(process.argv[2] ?? 960), H = Number(process.argv[3] ?? 540), tac = process.argv[4] === 'tactil', sal = process.argv[5] ?? '/tmp/o', m = await abrir(W, H, tac), foto = async (q: string) => { await m.foto(`${sal}-${q}.jpg`); writeFileSync(`${sal}-${q}.html`, m.html()); };
if (process.argv[6] !== 'sin-menu') { m.boton('Objetos'); await m.pasar(0.1); await foto('lista'); m.boton('Listo'); }
m.boton('Correr'); const j = m.j, b = new Bot(5, 'picante', 0), va = () => { if (j.pantalla !== 'carrera') return; const q = b.decidir(j.pista, j.yo, j.carrera.carros, 0, false, DT); j.yo.ritmo = 1; j.controles.leer = () => ({ ...q, acelera: Math.max(q.acelera, 0) }); };
const pon = (n: number, cargado = false) => { j.yo.bolsa = [n, 4]; j.yo.frutas = cargado ? 10 : 6; }, usa = (atras = false) => j.carrera.objetos.usar(j.carrera, j.yo, atras);
await m.pasar(3.7, va); while (j.yo.s > 500 || j.yo.s < 88) await m.pasar(0.1, va); await foto('pinatas'); await m.pasar(0.75, va); await foto('rompe'); await m.pasar(1.2, va); await foto('toco');
const otro = (d: number) => { const k = j.carrera.carros.find((c: any) => c !== j.yo); k.calma = 0; k.sombrero = 0; return Object.assign(k, { prog: j.yo.prog + d }); }; void otro;
pon(1, true); usa(); await m.pasar(0.3, va); await foto('bola'); pon(2, true); usa(true); await m.pasar(0.35, va); await foto('concolon');
j.carrera.objetos.golpear(j.yo, 'trompo', 0, j.carrera.carros[0]); await m.pasar(0.35, va); await foto('trompo'); await m.pasar(1.2, va); pon(4, true); usa(); await m.pasar(0.4, va); await foto('pintao'); j.yo.sombrero = 0;
pon(3); j.carrera.carros[j.carrera.orden[0]].bolsa = [6]; usa(); await m.pasar(0.28, va); await foto('talingo'); pon(5); usa(); j.carrera.objetos.golpear(j.yo, 'mojado', 0); await m.pasar(0.5, va); await foto('aguacero'); pon(6); usa(); await m.pasar(1.2, va); await foto('diablo');
for (const c of j.carrera.carros) if (c !== j.yo) c.bus = 3; await m.pasar(0.6, va); await foto('buses'); console.log('errores', m.errores, j.medida); process.exit(0);
