// El mismo servidor, en tu máquina: `bun servidor/local.ts`. Sirve para probar en la red de la casa sin publicar nada.
import { existsSync } from 'node:fs';
import { CODIGO } from '../src/red/cable';
import { Sala, type Persona } from './sala';
import { codigoNuevo, Vestibulo } from './vestibulo';
interface Datos { sala: Sala; p: Persona | null }
export function abrir(puerto = Number(process.env.PUERTO ?? 8788), vueltas?: number) {
	const salas = new Map<string, Sala>(), v = new Vestibulo();
	const hacer = (codigo: string, privada: boolean) => { let s = salas.get(codigo); if (!s) { s = new Sala(codigo, privada, Math.floor(Math.random() * 2 ** 31), vueltas); salas.set(codigo, s); if (!privada) s.cambia = () => v.cuenta(codigo, s!.gente.size, s!.cabe); } return s; };
	const srv = Bun.serve<Datos>({
		port: puerto,
		fetch(req, b) {
			const u = new URL(req.url), m = u.pathname.match(/\/linea\/(azar|nueva|sala\/([A-Z0-9]{5}))$/);
			if (m) {
				const codigo = m[2] ?? (m[1] === 'azar' ? v.buscar() : codigoNuevo());
				if (!CODIGO.test(codigo)) return new Response('Ese código no sirve', { status: 400 });
				if (m[2] && !salas.has(codigo)) return b.upgrade(req, { data: { sala: null as never, p: null } }) ? undefined : new Response('WebSocket', { status: 426 });
				return b.upgrade(req, { data: { sala: hacer(codigo, m[1] !== 'azar'), p: null } }) ? undefined : new Response('Aquí se entra por WebSocket', { status: 426 });
			}
			if (u.pathname.endsWith('/linea/estado')) return new Response('bien');
			if (u.pathname.endsWith('/') && existsSync('dist/index.html')) return new Response(Bun.file('dist/index.html'));
			return new Response('No hay nada aquí', { status: 404 });
		},
		websocket: {
			maxPayloadLength: 1024, idleTimeout: 40,
			open(w) { if (!w.data.sala) { w.send('{"que":"no","por":"no-hay"}'); w.close(); return; } w.data.p = w.data.sala.entrar((d) => void w.send(d), () => w.close()); },
			message(w, d) { if (w.data.p) w.data.sala.llega(w.data.p, typeof d === 'string' ? d : (d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) as ArrayBuffer)); },
			close(w) { if (w.data.p) w.data.sala.cortar(w.data.p); }
		}
	});
	let antes = performance.now();
	const r = setInterval(() => { const t = performance.now(); for (const [k, s] of salas) { s.pasar(Math.min(0.5, (t - antes) / 1000)); if (!s.gente.size && s.usada) salas.delete(k); } antes = t; }, 33);
	return { puerto: srv.port, salas, cerrar: () => { clearInterval(r); void srv.stop(true); } };
}
if (import.meta.main) console.log(`Heliara escucha en el puerto ${abrir(undefined, Number(process.env.VUELTAS) || undefined).puerto}`);
