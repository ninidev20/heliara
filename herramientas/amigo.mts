// Salidas en vivo con el dueño de la sala parado, midiendo el carro del amigo desde su propia pantalla. En las impares sale donde le tocó;
// en las pares se pone justo detrás del que está parado, que es el caso que lo trancaba. `node --import tsx herramientas/amigo.mts chromium|firefox|webkit`
import * as pw from 'playwright';
const cual = (process.argv[2] ?? 'chromium') as 'chromium' | 'firefox' | 'webkit', casa = 'https://ninidev20.dev/heliara/';
const b = await pw[cual].launch(cual === 'chromium' ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : cual === 'firefox' ? { firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false } } : {}); let mal = 0;
const abrir = async (w: number, h: number) => { const p = await (await b.newContext({ viewport: { width: w, height: h }, locale: 'es-PA' })).newPage(); await p.goto(`${casa}#prueba`); await p.waitForFunction(() => (window as any).heliara?.listo === 1, null, { timeout: 60_000 }); return p; };
for (let v = 0; v < 6; v++) {
	const a = await abrir(900, 600), m = await abrir(700, 500); await a.evaluate(() => (window as any).heliara.conectar('nueva')); await a.waitForFunction(() => !!(window as any).heliara.sala?.codigo, null, { timeout: 20_000 }); const cod = await a.evaluate(() => (window as any).heliara.sala.codigo); await m.evaluate((c) => (window as any).heliara.conectar(`sala/${c}`), cod);
	await a.waitForFunction(() => (window as any).heliara.sala?.gente.length === 2, null, { timeout: 15_000 }); await a.evaluate(() => (window as any).heliara.linea.empezar()); await m.waitForFunction(() => (window as any).heliara.pantalla === 'carrera' && (window as any).heliara.carrera.t > 1, null, { timeout: 60_000 });
	await m.bringToFront(); await m.waitForTimeout(400); const pegado = v % 2 === 1;
	if (pegado) await m.evaluate((hueco) => { const j = (window as any).heliara, y = j.yo, d = j.carrera.carros.find((c: any) => c !== y && /Piloto/.test(c.nombre)); y.x = d.x - Math.sin(d.rumbo) * hueco; y.z = d.z - Math.cos(d.rumbo) * hueco; y.rumbo = d.rumbo; y.vel = y.lado = 0; }, 2.2 + v * 0.7);
	await m.keyboard.down('KeyW'); const l: string[] = []; let paso = -1; const lee = () => m.evaluate(() => { const j = (window as any).heliara, y = j.yo, d = j.carrera.carros.find((c: any) => c !== y && /Piloto/.test(c.nombre)); return { t: j.carrera.t as number, p: y.prog as number, v: y.vel as number, dueno: d.prog as number, lejos: Math.hypot(d.x - y.x, d.z - y.z) }; }), t0 = (await lee()).t;
	for (let i = 0; i < 30 && paso < 0; i++) { const q = await lee(); l.push(`${(q.t - t0).toFixed(1)}s p${q.p.toFixed(0)} v${q.v.toFixed(0)} a ${q.lejos.toFixed(1)}m`); if (q.p > q.dueno + 4 && q.p > 5) paso = q.t - t0; await m.waitForTimeout(400); }
	if (paso < 0 || paso > 6) mal++; console.log(`::notice title=${cual} salida ${v + 1}${pegado ? ' (pegado detrás)' : ''}::arranca en ${paso.toFixed(1)} s%0A${l.join(' | ')}`);
	await a.context().close(); await m.context().close();
}
await b.close(); process.exit(mal ? 1 : 0);
