// Menús sin ratón: flechas o control. El foco salta al botón que quede más cerca en esa dirección.
const TOCABLE = 'button:not(:disabled), input:not(:disabled), summary, a[href]';
export class Foco {
	private antes: boolean[] = []; private va = ''; private espera = 0;
	/** `activo`: si lo que hay en pantalla es un menú. */
	constructor(private activo: () => boolean, private usa: () => void) {
		window.addEventListener('keydown', (e: KeyboardEvent) => {
			if (!this.activo()) return; const el = e.target as HTMLElement, texto = el?.tagName === 'INPUT', lado = e.code === 'ArrowLeft' || e.code === 'ArrowRight';
			if (e.code === 'Escape' && !e.repeat) { if (this.volver()) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
			if (texto && lado) return; const d = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number]>)[e.code];
			if (d) { e.preventDefault(); this.mover(...d); }
		});
	}
	private get caja(): HTMLElement { return [...document.querySelectorAll<HTMLElement>('.velo')].at(-1) ?? document.getElementById('app')!; }
	/** Un Escape cierra una sola cosa: si aquí se usó, nadie más lo oye. */
	volver() { const b = this.caja.querySelector<HTMLElement>('[data-volver]'); b?.click(); return !!b; }
	mover(dx: number, dy: number) {
		const l = [...this.caja.querySelectorAll<HTMLElement>(TOCABLE)].filter((q) => q.offsetWidth > 0), a = document.activeElement as HTMLElement | null;
		if (!l.length) return; if (!a || !l.includes(a)) { (l.find((q) => q.classList.contains('sol')) ?? l[0]).focus(); return; }
		const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let mejor: HTMLElement | null = null, m = Infinity;
		for (const q of l) { if (q === a) continue; const b = q.getBoundingClientRect(), ex = b.left + b.width / 2 - x, ey = b.top + b.height / 2 - y, sigue = ex * dx + ey * dy, sale = Math.abs(ex * dy) + Math.abs(ey * dx); if (sigue < 6) continue; const n = sigue + sale * 2.2; if (n < m) { m = n; mejor = q; } }
		mejor?.focus(); mejor?.scrollIntoView({ block: 'nearest' });
	}
	tic(dt: number) {
		const c = typeof navigator.getGamepads === 'function' ? [...navigator.getGamepads()].find((g) => g && g.buttons.length >= 10) : null; if (!c) return;
		const b = c.buttons.map((q) => q.pressed), x = c.axes[0] ?? 0, y = c.axes[1] ?? 0, toca = (n: number) => b[n] && !this.antes[n], antes = this.antes; this.antes = b;
		if (!this.activo()) { this.va = 'ya'; return; } if (!antes.length) return;
		if (b.some(Boolean) || Math.abs(x) > 0.5 || Math.abs(y) > 0.5) this.usa();
		const d = b[12] || y < -0.6 ? '0,-1' : b[13] || y > 0.6 ? '0,1' : b[14] || x < -0.6 ? '-1,0' : b[15] || x > 0.6 ? '1,0' : '';
		this.espera -= dt; if (d && this.va !== 'ya' && (d !== this.va || this.espera <= 0)) { this.espera = d === this.va ? 0.13 : 0.38; const [dx, dy] = d.split(',').map(Number), a = document.activeElement as HTMLInputElement; if (dx && a?.type === 'range') { a.stepUp(dx * 2); a.dispatchEvent(new Event('input', { bubbles: true })); } else this.mover(dx, dy); }
		if (!d || this.va !== 'ya') this.va = d;
		if (antes[0] === false && toca(0)) { const a = document.activeElement as HTMLElement | null; if (a && this.caja.contains(a)) a.click(); else this.mover(0, 1); }
		if (toca(1) || toca(9)) this.volver();
	}
}
