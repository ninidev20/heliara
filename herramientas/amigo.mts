// Por qué un amigo tarda en arrancar: varias salidas en vivo, midiendo su carro segundo a segundo desde su propia pantalla.
import * as pw from 'playwright';
const casa = 'https://ninidev20.dev/heliara/', b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const abrir = async (w: number, h: number) => { const p = await (await b.newContext({ viewport: { width: w, height: h }, locale: 'es-PA' })).newPage(); await p.goto(`${casa}#prueba`); await p.waitForFunction(() => (window as any).heliara?.listo === 1, null, { timeout: 60_000 }); return p; };
for (let v = 0; v < 6; v++) {
	const a = await abrir(900, 600), m = await abrir(700, 500); await a.evaluate(() => (window as any).heliara.conectar('nueva')); await a.waitForFunction(() => !!(window as any).heliara.sala?.codigo, null, { timeout: 20_000 }); const cod = await a.evaluate(() => (window as any).heliara.sala.codigo); await m.evaluate((c) => (window as any).heliara.conectar(`sala/${c}`), cod);
	await a.waitForFunction(() => (window as any).heliara.sala?.gente.length === 2, null, { timeout: 15_000 }); await a.evaluate(() => (window as any).heliara.linea.empezar()); await m.waitForFunction(() => (window as any).heliara.pantalla === 'carrera' && (window as any).heliara.carrera.t > 1, null, { timeout: 60_000 });
	await m.bringToFront(); await m.waitForTimeout(400); await m.keyboard.down('KeyW'); const l: string[] = [];
	for (let i = 0; i < 12; i++) { await m.waitForTimeout(1000); l.push(await m.evaluate(() => { const j = (window as any).heliara, y = j.yo, o = j.carrera.carros.filter((c: any) => c !== y).map((c: any) => [Math.hypot(c.x - y.x, c.z - y.z), c.nombre, c.quien, c.prog]).sort((p: any, q: any) => p[0] - q[0])[0]; return `t${j.carrera.t.toFixed(1)} p${y.prog.toFixed(1)} v${y.vel.toFixed(1)} d${y.d.toFixed(1)} ${j.medida.cuadros}fps trompo${(+y.trompo).toFixed(1)} torpe${(+y.torpe).toFixed(1)} va${j.controles.abajo.size} · ${o[0].toFixed(1)}m ${o[1]} ${o[2]} p${o[3].toFixed(1)}`; })); }
	console.log(`::notice title=salida ${v + 1}::${l.join('%0A')}`); await a.context().close(); await m.context().close();
}
await b.close(); process.exit(0);
