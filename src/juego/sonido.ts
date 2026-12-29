// Todo el sonido se fabrica aquí: motor, llantas, turbo y una cumbia corta. No se descarga nada.
import { topar } from '../nucleo/azar';

const NOTA = (n: number) => 440 * 2 ** ((n - 69) / 12);
/** Cada pista tiene su tema: cuatro acordes, una melodía y su paso. Los números son notas MIDI; 0 es silencio. */
interface Tema { bpm: number; acordes: number[][]; bajo: number[]; melodia: number[]; /** Tambor grave de monte, en vez de campana. */ monte?: boolean }
const TEMAS: Record<string, Tema> = {
	costa: { bpm: 104, acordes: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], bajo: [0, 6, 8, 14], melodia: [76, 0, 74, 72, 0, 72, 74, 0, 77, 0, 76, 74, 0, 72, 0, 69, 79, 0, 76, 72, 0, 76, 79, 0, 78, 0, 74, 71, 0, 74, 0, 71] },
	selva: { bpm: 96, monte: true, acordes: [[50, 53, 57], [50, 53, 57], [46, 50, 53], [48, 52, 55]], bajo: [0, 3, 8, 11], melodia: [74, 0, 0, 72, 69, 0, 72, 0, 74, 0, 77, 0, 76, 72, 0, 0, 70, 0, 0, 74, 77, 0, 74, 0, 72, 0, 76, 0, 79, 0, 76, 74] },
	ciudad: { bpm: 100, acordes: [[53, 56, 60], [49, 53, 56], [51, 55, 58], [48, 52, 55]], bajo: [0, 3, 6, 10], melodia: [72, 0, 0, 75, 0, 72, 70, 0, 68, 0, 72, 0, 77, 0, 75, 0, 70, 0, 73, 0, 75, 79, 0, 75, 76, 0, 72, 0, 70, 0, 67, 0] },
	cafetal: { bpm: 116, acordes: [[55, 59, 62], [48, 52, 55], [50, 54, 57], [52, 55, 59]], bajo: [0, 4, 8, 12, 14], melodia: [79, 0, 78, 79, 0, 74, 71, 0, 72, 0, 76, 0, 79, 76, 0, 72, 74, 0, 78, 0, 81, 0, 78, 74, 76, 0, 79, 83, 0, 79, 0, 76] },
	esclusas: { bpm: 108, acordes: [[52, 55, 59], [48, 52, 55], [45, 48, 52], [47, 50, 54]], bajo: [0, 3, 6, 8, 11, 14], melodia: [76, 0, 0, 79, 0, 78, 76, 0, 72, 0, 76, 0, 74, 0, 72, 0, 69, 0, 72, 76, 0, 74, 72, 0, 71, 0, 74, 0, 78, 0, 76, 74] },
	carnaval: { bpm: 122, acordes: [[57, 60, 64], [52, 56, 59], [53, 57, 60], [52, 56, 59]], bajo: [0, 3, 6, 8, 11, 14], melodia: [81, 0, 80, 81, 0, 76, 0, 72, 76, 0, 74, 72, 0, 71, 0, 68, 69, 0, 72, 0, 77, 0, 76, 74, 76, 0, 80, 0, 83, 80, 0, 76] }
};
export class Sonido {
	private c: AudioContext | null = null; private todo!: GainNode; private musica!: GainNode; private efectos!: GainNode;
	private motor: { a: OscillatorNode; b: OscillatorNode; f: BiquadFilterNode; g: GainNode } | null = null;
	private llanta: GainNode | null = null; private viento: GainNode | null = null; private ruido!: AudioBuffer;
	private paso = 0; private sigue = 0; private reloj = 0; prisa = 1; suena = false; tema = 'costa';
	volumen = { musica: 0.5, efectos: 0.8 };
	/** Se llama con el primer toque: antes el navegador no deja. */
	abrir() {
		if (this.c) { void this.c.resume(); return; }
		const C = window.AudioContext; if (!C) return;
		const c = (this.c = new C()), k = c.createDynamicsCompressor();
		this.todo = c.createGain(); this.musica = c.createGain(); this.efectos = c.createGain(); this.musica.connect(this.todo); this.efectos.connect(this.todo); this.todo.connect(k); k.connect(c.destination); this.nivelar();
		this.ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		const a = c.createOscillator(), b = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g); g.connect(this.efectos); a.start(); b.start(); this.motor = { a, b, f, g };
		this.llanta = this.soplo(1900, 5); this.viento = this.soplo(620, 0.7);
		this.reloj = window.setInterval(() => this.tocar(), 60);
	}
	private soplo(hz: number, q: number) { const c = this.c!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruido; s.loop = true; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.efectos); s.start(); return g; }
	nivelar() { if (!this.c) return; this.musica.gain.value = this.volumen.musica * 0.55; this.efectos.gain.value = this.volumen.efectos * 0.8; }
	callar(si: boolean) { if (this.c) this.todo.gain.setTargetAtTime(si ? 0 : 1, this.c.currentTime, 0.05); }
	/** Lo continuo, una vez por cuadro. */
	seguir(vel: number, derrapa: boolean, turbo: boolean, corre: boolean) {
		const c = this.c, m = this.motor; if (!c || !m) return;
		const t = c.currentTime, v = Math.abs(vel) / 26, marcha = Math.min(3, Math.floor(v * 3.2)), h = 58 + (v * 3.2 - marcha) * 46 + marcha * 26 + (turbo ? 40 : 0);
		m.a.frequency.setTargetAtTime(h, t, 0.04); m.b.frequency.setTargetAtTime(h / 2, t, 0.04); m.f.frequency.setTargetAtTime(320 + v * 900 + (turbo ? 900 : 0), t, 0.06);
		m.g.gain.setTargetAtTime(corre ? 0.055 + v * 0.03 : 0, t, 0.08); this.llanta!.gain.setTargetAtTime(corre && derrapa ? 0.09 : 0, t, 0.04); this.viento!.gain.setTargetAtTime(corre ? v * v * 0.05 + (turbo ? 0.12 : 0) : 0, t, 0.1);
	}
	private pito(hz: number, dur: number, vol: number, tipo: OscillatorType = 'triangle', a = hz, cuando = 0, sale: GainNode = this.efectos) { const c = this.c; if (!c) return; const t = Math.max(c.currentTime, cuando || c.currentTime), o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(hz, t); if (a !== hz) o.frequency.exponentialRampToValueAtTime(Math.max(20, a), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(sale); o.start(t); o.stop(t + dur + 0.02); }
	private golpe(hz: number, dur: number, vol: number, cuando = 0, sale: GainNode = this.efectos, tipo: BiquadFilterType = 'bandpass') { const c = this.c; if (!c) return; const t = cuando || c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruido; f.type = tipo; f.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f); f.connect(g); g.connect(sale); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); }
	efecto(que: string, n = 0) {
		if (!this.c) return;
		if (que === 'nivel') this.pito([660, 880, 1175][n - 1], 0.16, 0.16, 'square', [880, 1175, 1568][n - 1]);
		else if (que === 'empujon' || que === 'acelerador') { this.golpe(700, 0.4, 0.4); this.pito(260, 0.34, 0.2, 'sawtooth', 820); }
		else if (que === 'turbo') { this.golpe(420, 0.7, 0.5); this.pito(180, 0.6, 0.24, 'sawtooth', 960); }
		else if (que === 'mango') { this.pito(988, 0.08, 0.16, 'square'); this.pito(1319, 0.16, 0.16, 'square', 1319, this.c.currentTime + 0.07); }
		else if (que === 'muro' || que === 'choque') { this.golpe(240, 0.18, topar(n / 14, 0.15, 0.7), 0, this.efectos, 'lowpass'); this.pito(130, 0.12, 0.25, 'triangle', 60); }
		else if (que === 'cae') { this.golpe(160, 0.2, 0.6, 0, this.efectos, 'lowpass'); this.pito(110, 0.14, 0.3, 'triangle', 50); }
		else if (que === 'brinco') this.pito(240, 0.1, 0.12, 'triangle', 420);
		else if (que === 'pirueta') this.pito(520, 0.3, 0.16, 'triangle', 1400);
		else if (que === 'cuenta') this.pito(440, 0.2, 0.3, 'square');
		else if (que === 'ya') { this.pito(880, 0.6, 0.34, 'square'); this.pito(1320, 0.6, 0.2, 'square'); }
		else if (que === 'vuelta') [784, 988, 1175].forEach((h, i) => this.pito(h, 0.2, 0.2, 'square', h, this.c!.currentTime + i * 0.09));
		else if (que === 'meta') [523, 659, 784, 1047, 784, 1047].forEach((h, i) => this.pito(h, 0.3, 0.24, 'square', h, this.c!.currentTime + i * 0.12));
		else if (que === 'rompe') { this.golpe(2600, 0.16, 0.4); this.golpe(900, 0.1, 0.4); [1047, 1319, 1568].forEach((h, i) => this.pito(h, 0.1, 0.1, 'square', h, this.c!.currentTime + 0.05 + i * 0.05)); }
		else if (que === 'pinata') for (let i = 0; i < 7; i++) this.pito(660 + ((i * 5) % 7) * 90, 0.06, 0.09, 'square', 660 + ((i * 5) % 7) * 90, this.c.currentTime + i * 0.11);
		else if (que === 'objeto') { this.pito(784, 0.1, 0.18, 'square'); this.pito(1175, 0.22, 0.18, 'square', 1175, this.c.currentTime + 0.09); }
		else if (que === 'lanza') { this.golpe(1200, 0.16, 0.35); this.pito(520, 0.18, 0.18, 'triangle', 180); }
		else if (que === 'trompo') { this.golpe(300, 0.24, 0.7, 0, this.efectos, 'lowpass'); this.pito(900, 0.7, 0.2, 'triangle', 160); }
		else if (que === 'pegado') { this.golpe(420, 0.3, 0.6, 0, this.efectos, 'lowpass'); this.pito(200, 0.4, 0.24, 'sawtooth', 70); }
		else if (que === 'tapa') { this.pito(1400, 0.12, 0.2, 'triangle', 700); this.golpe(1800, 0.08, 0.4); }
		else if (que === 'cangrejo') { for (let i = 0; i < 6; i++) this.golpe(3000 + (i % 2) * 900, 0.03, 0.4, this.c.currentTime + i * 0.07); this.pito(700, 0.2, 0.14, 'square', 420); }
		else if (que === 'vuela') { this.golpe(900, 0.5, 0.4); this.pito(330, 0.5, 0.18, 'triangle', 990); }
		else if (que === 'jala' || que === 'jalado') { [196, 147].forEach((h, i) => this.pito(h, 0.5, 0.2, 'sawtooth', h, this.c!.currentTime + i * 0.22)); this.golpe(700, 0.5, 0.3); }
		else if (que === 'culeco' || que === 'chorro') { this.golpe(1800, 0.7, 0.6); this.golpe(500, 0.4, 0.5, 0, this.efectos, 'lowpass'); }
		else if (que === 'cajon') { this.golpe(240, 0.3, 0.9, 0, this.efectos, 'lowpass'); this.pito(330, 0.5, 0.2, 'square', 90); }
		else if (que === 'patina') { for (let i = 0; i < 9; i++) this.golpe(1500 + (i % 3) * 700, 0.03, 0.35, this.c.currentTime + i * 0.045); this.pito(620, 0.45, 0.16, 'triangle', 240); }
		else if (que === 'mojado') { this.golpe(120, 1.1, 0.8, 0, this.efectos, 'lowpass'); this.golpe(3200, 1.4, 0.18); }
		else if (que === 'robado' || que === 'talingo') { this.pito(1500, 0.12, 0.16, 'sawtooth', 2300); this.pito(2100, 0.16, 0.14, 'sawtooth', 1100, this.c.currentTime + 0.13); }
		else if (que === 'diste') { this.pito(988, 0.09, 0.18, 'square'); this.pito(1480, 0.18, 0.16, 'square', 1480, this.c.currentTime + 0.08); }
		else if (que === 'bus') [0, 0.17, 0.34, 0.6].forEach((t, i) => { for (const h of [370, 466]) this.pito(h * (i === 3 ? 0.84 : 1), i === 3 ? 0.55 : 0.13, 0.16 * topar(n, 0.2, 1), 'sawtooth', h * (i === 3 ? 0.84 : 1), this.c!.currentTime + t); });
		else if (que === 'llena') [523, 784, 1047, 1568].forEach((h, i) => this.pito(h, 0.5, 0.13, 'sine', h * 1.01, this.c!.currentTime + i * 0.1));
		else if (que === 'marea') { this.golpe(260, 2.2, 0.8, 0, this.efectos, 'lowpass'); this.golpe(1400, 1.8, 0.22); [1568, 1175, 784, 523].forEach((h, i) => this.pito(h, 0.7, 0.13, 'sine', h, this.c!.currentTime + i * 0.13)); }
		else if (que === 'vacio') this.pito(300, 0.2, 0.14, 'triangle', 120);
	}
	private tocar() {
		const c = this.c; if (!c || !this.suena || this.volumen.musica <= 0) { if (c) this.sigue = c.currentTime + 0.1; return; }
		if (this.sigue < c.currentTime) this.sigue = c.currentTime + 0.05;
		const T = TEMAS[this.tema] ?? TEMAS.costa, d = 60 / (T.bpm * this.prisa) / 4, M = this.musica;
		while (this.sigue < c.currentTime + 0.18) {
			const s = this.paso % 64, t = this.sigue, q = s % 16, ac = T.acordes[(s >> 4) & 3], raiz = ac[0] - 24;
			if (T.bajo.includes(q)) this.pito(NOTA(q === 8 ? raiz + 7 : raiz), 0.24, 0.42, 'triangle', NOTA(q === 8 ? raiz + 7 : raiz), t, M);
			if (q % 4 === 2) for (const n of ac) this.pito(NOTA(n + 12), 0.09, 0.07, 'square', NOTA(n + 12), t, M);
			const n = T.melodia[(this.paso >> 1) % 32]; if (s % 2 === 0 && n && (this.paso >> 6) % 2) { this.pito(NOTA(n), 0.22, 0.17, 'triangle', NOTA(n), t, M); this.pito(NOTA(n + 12), 0.08, 0.05, 'sine', NOTA(n + 12), t, M); }
			if (T.monte) { if (q % 6 === 0 || q === 14) this.pito(q ? 150 : 92, 0.3, 0.42, 'sine', q ? 84 : 46, t, M); if (q === 5 || q === 13) this.pito(1180, 0.06, 0.1, 'sine', 1720, t, M); if (q % 2) this.golpe(4200, 0.03, 0.06, t, M); this.paso++; this.sigue += d; continue; }
			// Tambor, güiro y campana.
			if (q === 0 || q === 10) this.pito(120, 0.16, 0.5, 'sine', 48, t, M); if (q === 4 || q === 12) this.golpe(1500, 0.1, 0.2, t, M); if (q % 4 === 0 || q % 4 === 2 || q % 4 === 3) this.golpe(5200, q % 4 === 0 ? 0.09 : 0.035, 0.09, t, M); if (q === 6 || q === 14) this.pito(320, 0.08, 0.22, 'sine', 210, t, M);
			this.paso++; this.sigue += d;
		}
	}
	cerrar() { clearInterval(this.reloj); void this.c?.close(); }
}
