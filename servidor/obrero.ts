// El mismo servidor en Cloudflare: un Durable Object por sala y uno que hace de vestíbulo.
//   /heliara/linea/azar        entra a una carrera con desconocidos
//   /heliara/linea/nueva       crea una sala para amigos
//   /heliara/linea/sala/ABCDE  entra a la sala de un amigo
import { DurableObject } from 'cloudflare:workers';
import { CODIGO } from '../src/red/cable';
import { Sala, type Persona } from './sala';
import { codigoNuevo, Vestibulo } from './vestibulo';

interface Env { SALAS: DurableObjectNamespace<SalaHeliara>; VESTIBULO: DurableObjectNamespace<VestibuloHeliara>; ORIGENES?: string; PISTAS?: string }
export class VestibuloHeliara extends DurableObject<Env> {
	private v = new Vestibulo();
	buscar() { return this.v.buscar(); }
	cuenta(codigo: string, gente: number, cabe: boolean) { this.v.cuenta(codigo, gente, cabe); }
}
export class SalaHeliara extends DurableObject<Env> {
	private sala: Sala | null = null; private reloj: ReturnType<typeof setInterval> | null = null; private avisado = 0;
	override async fetch(req: Request) {
		const u = new URL(req.url), codigo = u.searchParams.get('codigo') ?? '', tipo = u.searchParams.get('tipo');
		const [nav, aqui] = Object.values(new WebSocketPair()); aqui.binaryType = 'arraybuffer'; aqui.accept();
		// Sin esto, Cloudflare entrega lo binario como Blob y la sala no ve a nadie moverse.
		// A la sala de un amigo solo se entra si existe.
		if (!this.sala && tipo === 'amigo') { aqui.send(JSON.stringify({ que: 'no', por: 'no-hay' })); aqui.close(1000); return new Response(null, { status: 101, webSocket: nav }); }
		if (!this.sala) { this.sala = new Sala(codigo, tipo !== 'azar', Date.now() ^ Math.floor(Math.random() * 1e9), undefined, this.env.PISTAS ? this.env.PISTAS.split(',') : undefined); this.sala.cambia = () => this.contar(); }
		const s = this.sala, p: Persona = s.entrar((d) => { try { aqui.send(d); } catch { /* ya se fue */ } }, () => { try { aqui.close(1000); } catch { /* ya cerró */ } });
		aqui.addEventListener('message', (e) => { if (typeof e.data === 'string' || e.data instanceof ArrayBuffer) s.llega(p, e.data); });
		const fuera = () => s.cortar(p); aqui.addEventListener('close', fuera); aqui.addEventListener('error', fuera);
		this.andar();
		return new Response(null, { status: 101, webSocket: nav });
	}
	private andar() { this.vacia = Date.now(); if (this.reloj) return; let antes = Date.now(); this.reloj = setInterval(() => { const t = Date.now(); this.sala?.pasar(Math.min(0.5, (t - antes) / 1000)); antes = t; if (t - this.avisado > 30_000) this.contar(); if (this.sala && !this.sala.gente.size && t - this.vacia > 15_000) this.dormir(); else if (this.sala?.gente.size) this.vacia = t; }, 33); }
	/** Desde cuándo no hay nadie: se espera un poco, por si alguien viene entrando. */
	private vacia = Date.now();
	/** Sin gente se apaga el reloj: una sala vacía no gasta. */
	private dormir() { if (this.reloj) clearInterval(this.reloj); this.reloj = null; this.contar(); this.sala = null; }
	private contar() { const s = this.sala; this.avisado = Date.now(); if (s && !s.privada) this.ctx.waitUntil(this.env.VESTIBULO.get(this.env.VESTIBULO.idFromName('uno')).cuenta(s.codigo, s.gente.size, s.cabe)); }
}
export default {
	async fetch(req: Request, env: Env) {
		const u = new URL(req.url), m = u.pathname.match(/\/linea\/(azar|nueva|sala\/([A-Z0-9]{5}))$/);
		// La página pregunta aquí si el servidor está vivo cuando no logra entrar.
		if (u.pathname.endsWith('/linea/estado')) return new Response('bien', { headers: { 'cache-control': 'no-store' } });
		if (!m) return u.pathname === '/heliara' ? Response.redirect(`${u.origin}/heliara/`, 301) : new Response('No hay nada aquí', { status: 404 });
		if (req.headers.get('upgrade') !== 'websocket') return new Response('Aquí se entra por WebSocket', { status: 426 });
		const de = (env.ORIGENES ?? '').split(',').filter(Boolean); if (de.length && !de.includes(req.headers.get('origin') ?? '')) return new Response('Origen no permitido', { status: 403 });
		try {
		const tipo = m[2] ? 'amigo' : m[1], codigo = m[2] ?? (tipo === 'azar' ? await env.VESTIBULO.get(env.VESTIBULO.idFromName('uno')).buscar() : codigoNuevo());
		if (!CODIGO.test(codigo)) return new Response('Ese código no sirve', { status: 400 });
		const q = new URL(req.url); q.search = `?codigo=${codigo}&tipo=${tipo}`;
		return await env.SALAS.get(env.SALAS.idFromName(codigo)).fetch(new Request(q, req));
		} catch (e) {
			// Se acabó el cupo gratis del día: se dice claro, y el juego ofrece correr solo.
			if (!/exceeded|limit|quota/i.test(String(e))) throw e;
			const [nav, aqui] = Object.values(new WebSocketPair()); aqui.accept(); aqui.send(JSON.stringify({ que: 'no', por: 'cupo' })); aqui.close(1000); return new Response(null, { status: 101, webSocket: nav });
		}
	}
};
