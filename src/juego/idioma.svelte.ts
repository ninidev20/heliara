// El juego está escrito en español. `T` devuelve la frase en el idioma escogido; si falta en el otro, sale en español.
import { EN } from '../textos/en';

export type Lengua = 'auto' | 'es' | 'en';
const v = $state({ en: false });
/** Español si alguno de los idiomas del navegador lo es, o si el aparato está en hora de Panamá. */
function deAqui() {
	try { return [navigator.language, ...(navigator.languages ?? [])].some((l) => /^es\b/i.test(l ?? '')) || Intl.DateTimeFormat().resolvedOptions().timeZone === 'America/Panama'; } catch { return true; }
}
export function hablar(l: Lengua) { v.en = l === 'en' || (l === 'auto' && !deAqui()); document.documentElement.lang = v.en ? 'en' : 'es'; }
export const enIngles = () => v.en;
/** Los huecos van numerados: {0}, {1}. La frase en español es la clave. */
export const T = (es: string, ...a: (string | number)[]) => (v.en ? (EN[es] ?? es) : es).replace(/\{(\d)\}/g, (_, n) => String(a[+n] ?? ''));
/** 1.º, 2.º en español; 1st, 2nd en inglés. Solo la terminación. */
export const terminacion = (n: number) => (v.en ? ['th', 'st', 'nd', 'rd'][n] ?? 'th' : '.º');
/** Cómo se llama una tecla, por su código. */
const NOMBRES: Record<string, string> = { Space: 'Espacio', ArrowUp: 'Flecha arriba', ArrowDown: 'Flecha abajo', ArrowLeft: 'Flecha izquierda', ArrowRight: 'Flecha derecha', Enter: 'Enter', ShiftLeft: 'Shift', ShiftRight: 'Shift derecho', Backspace: 'Backspace', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', Backslash: '\\', IntlBackslash: '<' };
export const nombreTecla = (c: string) => (NOMBRES[c] ? T(NOMBRES[c]) : c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num '));
