// La demo con el juego compilado: qué deja correr y qué no. `DEMO=si bun run mesa herramientas/demo.mts`
import { strict as assert } from 'node:assert';
import { abrir } from './mesa';
process.env.DEMO = 'si'; const m = await abrir(640, 360), j = () => m.j, listo = async () => { for (let i = 0; i < 900 && m.j.listo !== 1; i++) await new Promise((r) => setTimeout(r, 20)); await m.pasar(0.1); }; m.pintar(false);
const cierra = async () => { assert.equal(j().muestra, true); assert.equal(j().pantalla, 'menu'); m.boton('Listo'); await m.pasar(0.05); assert.equal(j().muestra, false); };
await listo(); m.boton('Pista siguiente'); await listo(); assert.equal(j().pista.datos.id, 'selva'); m.boton('Correr'); await m.pasar(0.1); await cierra(); console.log('✓ otra pista se mira, no se corre');
m.boton('Modos'); await m.pasar(0.05); m.win.document.querySelectorAll('.modo')[0].click(); await m.pasar(0.05); await cierra(); m.win.document.querySelectorAll('.modo')[3].click(); await m.pasar(0.05); const r = [...m.win.document.querySelectorAll('li button')]; assert.equal(r.length, 12); r[2].click(); await m.pasar(0.05); await cierra(); console.log('✓ las copas y los retos de otras pistas piden el juego completo');
j().nuevaCopa('raspao'); await m.pasar(0.05); assert.equal(j().pantalla, 'menu'); j().muestra = false; j().dejarCopa();
j().retar(0); await listo(); await m.pasar(0.3); assert.equal(j().pantalla, 'carrera'); assert.equal(j().pista.datos.id, 'costa'); j().salir(); await m.pasar(0.1); console.log('✓ los retos de Costa Mangle sí');
j().escoger('piloto', 3); j().escoger('modelo', 2); await m.pasar(0.05); assert.equal(j().yo.piloto, 3); j().correr(); await m.pasar(0.3); assert.deepEqual([j().yo.piloto, j().yo.modelo], [0, 0]); console.log('✓ un piloto con candado se mira, pero corres con el de la demo');
for (const f of ['escuela', 'eliminar', 'contrarreloj'] as const) { j().salir(); j()[f](); await listo(); await m.pasar(0.2); assert.equal(j().pantalla, 'carrera'); } console.log('✓ escuela, eliminación y contrarreloj en Costa Mangle; errores', m.errores.length); process.exit(m.errores.length);
