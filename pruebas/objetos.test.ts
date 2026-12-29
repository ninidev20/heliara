import { expect, test } from 'bun:test';
import { DT, manejar, poner, QUIETO, type Mando } from '../src/nucleo/carro';
import { Carrera, completar } from '../src/nucleo/carrera';
import { COSTA } from '../src/nucleo/mapas/costa';
import { CARGADO, LLENO, O } from '../src/nucleo/objetos';
import { pistaDe } from '../src/nucleo/mapas';
import { Pista, vaivenDe } from '../src/nucleo/pista';
const pista = new Pista(COSTA), va: Mando = { ...QUIETO, acelera: 1 };
/** Una carrera andando, con todos lejos unos de otros y sin rivales que manejen. */
const mesa = (en: number[]) => { const c = new Carrera(pista, completar([], 4), 4); c.t = 5; c.bots.clear(); c.carros.forEach((k, i) => { poner(pista, k, en[i] ?? 300 + i * 60, 0); k.prog = k.s; k.vel = 20; k.pinatas.fill(99); k.mangos.fill(99); }); c.orden = [...c.carros].sort((a, b) => b.prog - a.prog).map((k) => k.id); return c; };
const pasa = (c: Carrera, seg: number, m = new Map<number, Mando>()) => { const l: string[] = []; for (let t = 0; t < seg; t += DT) { c.avanzar(DT, m); for (const k of c.carros) for (const e of k.sucesos) l.push(`${k.id}:${e.que}:${e.n}`); } return l; };
const usa = (c: Carrera, i: number, o: number, atras = false, frutas = 0) => { c.carros[i].bolsa = [o]; c.carros[i].frutas = frutas; c.objetos.usar(c, c.carros[i], atras); };

test('la piñata da un objeto y con la bolsa llena da mangos', () => { const c = mesa([]), k = c.carros[0], q = pista.pinatas[1]; poner(pista, k, q.s - 4, q.d); k.vel = 20; k.pinatas.fill(0); const l = pasa(c, 1.4, new Map([[0, va]])); expect(l.some((e) => e.startsWith('0:rompe'))).toBe(true); expect(k.bolsa.length).toBe(1); k.bolsa = [0, 0]; k.pinatas.fill(0); poner(pista, k, q.s - 4, q.d); k.vel = 20; pasa(c, 0.6, new Map([[0, va]])); expect(k.bolsa.length).toBe(2); expect(k.frutas).toBe(2); });
test('la bola sigue la curva, agarra al de adelante y lo deja más lento', () => { const c = mesa([60, 84]); c.carros[1].vel = 0; usa(c, 0, O.bola); const l = pasa(c, 1.5); expect(l).toContain('1:trompo:0'); expect(l).toContain('0:diste:1'); expect(c.objetos.cosas.length).toBe(0); });
test('la bola hacia atrás agarra al que viene detrás', () => { const c = mesa([100, 88]); usa(c, 0, O.bola, true); expect(pasa(c, 1.2)).toContain('1:trompo:0'); });
test('el concolón pega al que lo pisa, y no a quien lo acaba de dejar', () => { const c = mesa([100, 86]); usa(c, 0, O.concolon); const l = pasa(c, 1.2, new Map([[0, va], [1, va]])); expect(l).toContain('1:pegado:0'); expect(l).not.toContain('0:pegado:0'); });
test('el talingo le roba al de adelante y vuelve con el objeto', () => { const c = mesa([100, 130]); c.carros[1].bolsa = [O.pintao]; c.orden = [1, 0, 2, 3, 4, 5]; usa(c, 0, O.talingo); const l = pasa(c, 3); expect(l).toContain(`1:robado:${O.pintao}`); expect(c.carros[0].bolsa).toEqual([O.pintao]); expect(c.carros[1].bolsa).toEqual([]); });
test('el sombrero aguanta un golpe, y cargado aguanta dos', () => { const c = mesa([]), k = c.carros[0]; usa(c, 0, O.pintao, false, LLENO); expect(k.frutas).toBe(0); for (const que of [2, 1]) { expect(k.sombrero).toBe(que); expect(c.objetos.golpear(k, 'trompo')).toBe(false); k.calma = 0; } expect(c.objetos.golpear(k, 'trompo')).toBe(true); });
test('después de un golpe hay calma: nadie queda trompeando sin fin', () => { const c = mesa([]), k = c.carros[0]; expect(c.objetos.golpear(k, 'trompo')).toBe(true); pasa(c, 1.5); expect(c.objetos.golpear(k, 'pegado')).toBe(false); pasa(c, 2.2); expect(c.objetos.golpear(k, 'pegado')).toBe(true); });
test('el aguacero solo moja a los que van adelante', () => { const c = mesa([500, 100, 200, 600, 700, 800]); usa(c, 0, O.aguacero); expect(c.carros.map((k) => k.mojado > 0)).toEqual([false, false, false, true, true, true]); });
test('el diablo rojo corre más, no lo tumban y tumba al que toca', () => { const c = mesa([100, 112]), k = c.carros[0]; usa(c, 0, O.diablo); c.carros[1].vel = 10; expect(c.objetos.golpear(k, 'trompo')).toBe(false); expect(pasa(c, 1.2, new Map([[0, va]]))).toContain('1:trompo:0'); let tope = k.vel; for (let i = 0; i < 40; i++) { pasa(c, DT, new Map([[0, va]])); tope = Math.max(tope, k.vel); } expect(tope).toBeGreaterThan(31.5); });
test('la raspadura empuja más si va cargada', () => { const v = (f: number) => { const c = mesa([]); usa(c, 0, O.raspadura, false, f); return c.carros[0].empuje; }; expect(v(LLENO)).toBeGreaterThan(v(0) + 1); expect(CARGADO).toBe(8); });
test('trompeando no se acelera ni se dobla casi', () => { const c = mesa([]), k = c.carros[0]; c.objetos.golpear(k, 'trompo'); const v = k.vel; for (let i = 0; i < 20; i++) manejar(pista, k, va, DT, false); expect(k.vel).toBeLessThanOrEqual(v); });
test('lo que toca depende de la distancia: al primero nunca le sale bus ni aguacero, y muy atrás sí', () => { const c = mesa([850, 700, 700, 700, 700, 100]), n = (i: number) => { const l = new Set<number>(); for (let q = 0; q < 300; q++) { c.t += 30; l.add(c.objetos.sacar(c, c.carros[i])); } return l; }; c.orden = [0, 1, 2, 3, 4, 5]; const p = n(0), u = n(5); for (const o of [O.diablo, O.aguacero, O.talingo]) { expect(p.has(o)).toBe(false); expect(u.has(o)).toBe(true); } expect(p.has(O.pintao)).toBe(true); });
test('con objetos el último tiene más chance, y el primero no es a quien más golpean', () => {
	const mide = (con: boolean) => { let ultimo = 0, sube = 0; const g = [0, 0, 0, 0, 0, 0], N = 40; for (let s = 1; s <= N; s++) { const c = new Carrera(pista, completar([], s), s, 'picante', 3, con); let u = -1; while (!c.fin && c.t < 300) { c.avanzar(DT, new Map()); if (u < 0 && c.carros[c.orden[0]].prog > pista.largo) u = c.orden[5]; for (const k of c.carros) for (const e of k.sucesos) if (e.que === 'trompo' || e.que === 'pegado') g[c.lugar(k.id) - 1]++; } expect(c.carros.every((k) => k.llego > 60 && k.llego < 130)).toBe(true); ultimo += c.lugar(u); if (c.lugar(u) <= 3) sube++; } return { ultimo: ultimo / N, sube: sube / N, g: g.map((q) => q / N) }; };
	const sin = mide(false), con = mide(true); console.log('último de la primera vuelta, puesto final: sin objetos', sin.ultimo, 'con objetos', con.ultimo, '· termina entre los tres primeros', sin.sube, con.sube, '· golpes por puesto', con.g); expect(con.ultimo).toBeLessThan(sin.ultimo); expect(con.g[0]).toBeLessThan(Math.max(...con.g)); expect(con.g.reduce((a, b) => a + b, 0) / 6).toBeLessThan(5);
}, 60_000);
test('en Normal sigue habiendo relajo: cada carrera trae bastantes golpes', () => {
	const sueltas: number[] = [], h = Array.from({ length: 30 }, (_, s) => { const c = new Carrera(pista, completar([], s + 1), s * 77 + 77, 'normal'); let g = 0, x = 0; while (!c.fin && c.t < 300) { c.avanzar(DT, new Map()); x = Math.max(x, c.objetos.cosas.length); for (const k of c.carros) for (const e of k.sucesos) if (e.que === 'trompo' || e.que === 'pegado') g++; } sueltas.push(x); return g; });
	const m = h.reduce((a, b) => a + b, 0) / h.length; console.log('golpes por carrera en Normal: promedio', m.toFixed(1), 'mínimo', Math.min(...h)); expect(m).toBeGreaterThan(10); expect(Math.min(...h)).toBeGreaterThan(2); expect(sueltas.filter((x) => x > 2).length).toBeGreaterThan(20);
}, 60_000);
test('el cangrejo le tuerce el volante al de adelante, y el sombrero lo espanta', () => {
	const c = mesa([100, 130, 160]); usa(c, 0, O.propio); const k = c.carros[1], d = k.d; expect(k.cangrejo).toBeGreaterThan(3); expect(c.carros[2].cangrejo).toBe(0); let corre = 0; for (let t = 0; t < 1.5; t += DT) { c.avanzar(DT, new Map([[1, va]])); corre = Math.max(corre, Math.abs(k.d - d)); } expect(corre).toBeGreaterThan(0.8);
	const e = mesa([100, 130]); e.carros[1].sombrero = 1; e.carros[1].sombra = 9; usa(e, 0, O.propio); expect(e.carros[1].cangrejo).toBe(0);
});
test('las hormigas traen mangos de los de adelante, y a quien va atrás no le quitan', () => {
	const s = pistaDe('selva'), c = new Carrera(s, completar([], 4), 4); c.t = 5; c.bots.clear(); c.carros.forEach((k, i) => { poner(s, k, 400 - i * 30, 0); k.prog = k.s; k.frutas = 5; }); c.orden = [0, 1, 2, 3, 4, 5]; c.carros[2].frutas = 0; c.carros[2].bolsa = [O.propio]; c.objetos.usar(c, c.carros[2], false);
	expect(c.carros.map((k) => k.frutas)).toEqual([3, 3, 6, 5, 5, 5]);
});
test('el paraguas te levanta por encima del concolón y de los demás, y te vuelve a bajar', () => {
	const p = pistaDe('ciudad'), c = new Carrera(p, completar([], 4), 4); c.t = 5; c.bots.clear(); c.carros.forEach((k, i) => poner(p, k, 200 + i * 40, 0)); const k = c.carros[0]; k.vel = 24; k.bolsa = [O.propio]; c.objetos.usar(c, k, false); expect(k.vuela).toBeGreaterThan(2.5); expect(k.bolsa).toEqual([]);
	let alto = 0, choca = 0; for (let t = 0; t < 2.6; t += DT) { c.avanzar(DT, new Map([[0, { ...va, gira: Math.max(-1, Math.min(1, -k.d * 0.3)) }]])); alto = Math.max(alto, k.y - p.alto(0, k.s, k.d)); choca += k.sucesos.filter((q) => q.que === 'choque').length; } expect(alto).toBeGreaterThan(2.3); expect(choca).toBe(0); expect(c.objetos.golpear(k, 'mojado')).toBe(false);
	for (let t = 0; t < 1.5; t += DT) c.avanzar(DT, new Map([[0, va]])); expect(k.vuela).toBe(0); expect(k.aire).toBeLessThan(0.1);
});
test('en lo mojado el timón responde más tarde y el derrape carga antes', () => {
	const p = pistaDe('ciudad'), donde = (moja: boolean) => p.ruta.tramo.findIndex((t, i) => !!t.moja === moja && !t.puente && [0, 20, 40].every((q) => !!p.ruta.tramo[p.ruta.i(i + q)].moja === moja && Math.abs(p.ruta.K[p.ruta.i(i + q)]) < 0.03)) * p.ruta.paso;
	const mide = (s: number) => { const c = new Carrera(p, completar([], 4), 4); c.t = 5; c.bots.clear(); c.carros.forEach((k, i) => poner(p, k, s + 300 + i * 9, 0)); const k = c.carros[0]; poner(p, k, s, 0); k.vel = 24; for (let t = 0; t < 0.12; t += DT) c.avanzar(DT, new Map([[0, { ...va, gira: 1 }]])); const timon = k.timon; for (let t = 0; t < 0.7; t += DT) c.avanzar(DT, new Map([[0, { ...va, gira: 0.4, derrapa: true }]])); return { timon, carga: k.carga + k.nivel }; };
	const seco = mide(donde(false)), moja = mide(donde(true)); expect(moja.timon).toBeLessThan(seco.timon * 0.8); expect(moja.carga).toBeGreaterThan(seco.carga);
});
test('el saco de café deja un reguero: quien lo pisa patina y los granos se quedan', () => {
	const p = pistaDe('cafetal'), c = new Carrera(p, completar([], 4), 4); c.t = 5; c.bots.clear(); c.carros.forEach((k, i) => poner(p, k, 700 - i * 30, 0)); const k = c.carros[0], q = c.carros[1]; k.bolsa = [O.propio]; c.objetos.usar(c, k, false);
	expect(c.objetos.cosas.length).toBe(3); expect(c.objetos.cosas.every((g) => g.que === 'granos' && g.s < 700)).toBe(true); poner(p, q, 696.6, 0); q.vel = 20; c.avanzar(DT, new Map()); expect(q.patina).toBeGreaterThan(1.3); expect(q.vel).toBeLessThan(18); expect(k.sucesos.some((e) => e.que === 'diste')).toBe(true); expect(c.objetos.cosas.length).toBe(3);
	for (let t = 0; t < 17; t += DT) c.avanzar(DT, new Map()); expect(c.objetos.cosas.length).toBe(0); expect(q.patina).toBe(0);
	k.frutas = 10; k.bolsa = [O.propio]; c.objetos.usar(c, k, false); expect(c.objetos.cosas.length).toBe(6);
});
test('con el volcán despierto toda la vuelta resbala, y dormido no', () => {
	const p = pistaDe('cafetal'), timon = (abierto: boolean) => { const c = new Carrera(p, completar([], 4), 4), k = c.carros[0]; poner(p, k, 20, 0); k.vel = 22; for (let i = 0; i < 4; i++) manejar(p, k, { acelera: 1, gira: 1, derrapa: false, turbo: false }, DT, abierto); return k.timon; }; expect(timon(true)).toBeLessThan(timon(false) * 0.7);
});
test('el remolcador te jala a ti y frena al de adelante', () => {
	const p = pistaDe('esclusas'), c = new Carrera(p, completar([], 4), 4); c.t = 5; c.bots.clear(); c.carros.forEach((k, i) => { poner(p, k, 60 - i * 9, 0); k.prog = k.s; k.vel = 24; }); c.avanzar(DT, new Map()); const [a, b] = c.carros; b.bolsa = [O.propio]; const v = a.vel; c.objetos.usar(c, b, false);
	expect(b.jala).toBeGreaterThan(2); expect(a.vel).toBeLessThan(v * 0.75); for (let t = 0; t < 1; t += DT) c.avanzar(DT, new Map([[1, va]])); expect(b.vel).toBeGreaterThan(33); const e = c.carros[2]; b.bolsa = []; e.bolsa = [O.propio]; for (const q of [a, b]) { q.sombrero = 1; q.sombra = 9; q.calma = 0; } const u = a.vel + b.vel; c.objetos.usar(c, e, false); expect(a.sombrero + b.sombrero).toBe(1); expect(a.vel + b.vel).toBe(u);
});
test('el contenedor de la grúa empuja una vez, y quien pasa por el otro lado ni se entera', () => {
	const p = pistaDe('esclusas'), g = p.gruas[0], pasa = (lado: number) => { const c = new Carrera(p, completar([], 4), 4); c.t = 9; c.bots.clear(); const k = c.carros[0], x = vaivenDe(g.fase, 9); c.carros.forEach((q, i) => poner(p, q, 10 + i * 9, 0)); poner(p, k, g.s - 0.5, x + lado); k.vel = 24; let n = 0; for (let i = 0; i < 12; i++) { c.avanzar(DT, new Map([[0, va]])); n += k.sucesos.filter((q) => q.que === 'cajon').length; } return [n, k.vel]; };
	const [n, v] = pasa(0); expect(n).toBe(1); expect(v).toBeLessThan(18); const [m, u] = pasa(vaivenDe(g.fase, 9) > 0 ? -5 : 5); expect(m).toBe(0); expect(u).toBeGreaterThan(22);
});
