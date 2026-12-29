// Juega una carrera entera con el juego compilado y saca fotos. El piloto automático usa el teclado, como una persona.
import { Bot } from '../src/nucleo/bot';
import { DT } from '../src/nucleo/carro';
import { abrir } from './mesa';
const W = Number(process.argv[2] ?? 1280), H = Number(process.argv[3] ?? 720), tac = process.argv[4] === 'tactil', sal = process.argv[5] ?? '/tmp/p', mapa = process.argv[6] ?? 'costa';
const m = await abrir(W, H, tac); let n = 0; let ultimo: (() => void) | undefined; const foto = async (q: string) => { m.pintar(true); await m.pasar(1 / 60, ultimo); m.pintar(false); await m.foto(`${sal}-${String(n).padStart(2, '0')}-${q}.jpg`); await Bun_write(`${sal}-${String(n).padStart(2, '0')}-${q}.html`, m.html()); n++; };
import { writeFileSync } from 'node:fs'; const Bun_write = async (f: string, s: string) => writeFileSync(f, s);
while (m.j.pista.datos.id !== mapa) { m.boton('Pista siguiente'); for (let i = 0; i < 600 && m.j.listo !== 1; i++) await new Promise((r) => setTimeout(r, 20)); }
console.log(m.j.pista.datos.nombre, 'listo', m.j.listo, JSON.stringify(m.j.medida)); await m.pasar(0.5); await foto('menu');
m.boton('Correr'); await m.pasar(1.2); await foto('cuenta');
const b = new Bot(5, 'picante', 0), T: Record<string, string> = { va: 'ArrowUp', frena: 'ArrowDown', izq: 'ArrowLeft', der: 'ArrowRight', derrapa: 'Space', turbo: 'KeyX', usa: 'KeyE' }, pone = new Map<string, boolean>();
const pon = (k: string, v: boolean) => { if (pone.get(k) !== v) { pone.set(k, v); m.tecla(T[k], v); } };
let usos = 0;
const pilotea = () => { const j = m.j; if (j.pantalla !== 'carrera') return; const q = b.decidir(j.pista, j.yo, j.carrera.carros, 0, j.carrera.abierto, DT, j.carrera); j.yo.ritmo = 1; if (tac) { if (q.usa) { m.toque('touchstart', 7, 300, 300, 'objeto'); m.toque('touchend', 7, 300, 300, 'objeto'); usos++; } } else { if (q.usa) usos++; pon('usa', !!q.usa); } if (tac) { j.controles.timon = q.gira; if (q.derrapa) j.controles.dedos.set(9, { que: 'derrapa', x: 0 }); else j.controles.dedos.delete(9); if (q.turbo) j.controles.dedos.set(8, { que: 'turbo', x: 0 }); else j.controles.dedos.delete(8); return; } pon('va', q.acelera > 0); pon('izq', q.gira < -0.35); pon('der', q.gira > 0.35); pon('derrapa', q.derrapa); pon('turbo', q.turbo); };
ultimo = pilotea; const antes = performance.now(); let cuadros = 0;
for (const [s, q] of [[2.6, 'salida'], [3, 'recta'], [4, 'curva'], [4, 'loma'], [5, 'selva'], [4, 'selva2'], [3.2, 'rampa'], [5, 'laguna'], [6, 'puente'], [22, 'vuelta2'], [12, 'mitad'], [9, 'ultima'], [14, 'tarde'], [6, 'atajo'], [5, 'final']] as [number, string][]) { await m.pasar(s, pilotea); cuadros += s * 60; await foto(q); console.log(q, 't', m.j.carrera.t.toFixed(1), 'lugar', m.j.hud.lugar, 'vuelta', m.j.hud.vuelta, 'vel', m.j.hud.vel, 'abierto', m.j.carrera.abierto, 'ruta', m.j.yo.ruta); }
for (let i = 0; i < 60 && m.j.pantalla !== 'fin'; i++) await m.pasar(1, pilotea); await m.pasar(1); await foto('fin'); console.log(m.j.pantalla, m.texto().slice(0, 300)); console.log('ms por cuadro (casi todos sin pintar)', ((performance.now() - antes) / cuadros).toFixed(1), 'errores', m.errores, 'objetos usados', usos);
process.exit(0);
