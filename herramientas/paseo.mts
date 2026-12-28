// Recorre una pista y le saca fotos en varios puntos, de día y con la pista ya cambiada.
//   bun run mesa herramientas/paseo.mts selva 960 540 no /tmp/s 0,0.1,0.2 0.12
import { abrir } from './mesa'; import { poner } from '../src/nucleo/carro'; import { writeFileSync } from 'node:fs';
const [mapa, W, H, tac, sal, dia, noche] = process.argv.slice(2), m = await abrir(Number(W), Number(H), tac === 'tactil'), j = m.j, foto = async (q: string) => { await m.foto(`${sal}-${q}.jpg`); writeFileSync(`${sal}-${q}.html`, m.html()); };
const t0 = performance.now(); while (j.pista.datos.id !== mapa) { m.boton('Pista siguiente'); for (let i = 0; i < 600 && j.listo !== 1; i++) await new Promise((r) => setTimeout(r, 20)); } console.log('armar la pista', (performance.now() - t0).toFixed(0), 'ms');
await m.pasar(0.4); await foto('menu'); m.boton('Correr'); await m.pasar(3.8); let tri = 0, lla = 0;
const en = async (f: number, q: string) => { const s = f * j.pista.largo; poner(j.pista, j.yo, s, 0); j.yo.prog = j.yo.s; j.yo.vel = 18; j.ponerCamara(true); j.controles.leer = () => ({ acelera: 0.4, gira: 0, derrapa: false, turbo: false }); await m.pasar(0.25); await foto(q); const c = j.pintor.cuenta; tri = Math.max(tri, c.triangulos); lla = Math.max(lla, c.llamadas); };
let n = 0; for (const f of dia.split(',')) await en(Number(f), `d${n++}`);
j.carrera.ultima = j.carrera.abierto = true; j.carrera.cambio = 1; j.tarde = 1; n = 0; for (const f of (noche ?? '').split(',').filter(Boolean)) await en(Number(f), `n${n++}`);
if (noche) { const e = j.pista.atajo.en(30); Object.assign(j.yo, { ruta: 1, s: 30, d: 0, x: e.x, y: e.y, z: e.z, rumbo: Math.atan2(e.tx, e.tz), vel: 14 }); j.ponerCamara(true); await m.pasar(0.3); await foto('atajo'); }
// Con `ver=x,y,z,ax,ay,az;...` se pone la cámara donde uno quiera.
const ver = process.env.VER; if (ver) { const c = j.camara; let i = 0; j.pantalla = 'carrera'; j.carrera.ultima = j.carrera.abierto = false; j.tarde = 0; for (const v of ver.split(';')) { const [x, y, z, ax, ay, az] = v.split(',').map(Number); j.camara = () => ({ x, y, z, ax, ay, az, ladeo: 0, fov: 1 }); j.tarde = 0; await m.pasar(0.05); await foto(`v${i++}`); } j.camara = c; }
console.log('triángulos a la vista', tri, 'llamadas', lla, 'errores', m.errores); process.exit(0);
