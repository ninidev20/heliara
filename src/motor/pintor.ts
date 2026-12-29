// Dibuja con WebGL 1 puro. Una sola lámina de pixel art, sol con sombra horneada al cargar, agua, cielo y chispas.
import { CAMPOS, type Forma } from './forma';
import { giroXYZ, inversa, lente, mirando, plana, por, uno, type M4 } from './mates';
import { cuadro, pintarLamina } from './laminas';
import type { Ambiente } from './paisajes';

export interface Malla { v: WebGLBuffer; i: WebGLBuffer; n: number; x: number; y: number; z: number; r: number }
export interface Camara { x: number; y: number; z: number; ax: number; ay: number; az: number; ladeo: number; fov: number }
export interface Figura { malla: Malla; huesos: Float32Array; /** Resplandor dorado, de 0 a 1. */ sol: number; /** Un fantasma se ve a medias: de 0 (sólido) a 1 (casi no está). */ alma?: number }
export interface Escena { camara: Camara; t: number; figuras: Figura[]; /** Piezas sueltas: mangos, piñatas y objetos. */ mangos: { malla: Malla; m: M4 }[]; agua: number; /** Segundos de carrera. */ carrera: number; /** De 0 a 1: cuánto se ha abierto el atajo. */ cambio: number; aire: Ambiente; /** 0 de día, 1 cayendo el sol. */ tarde: number; /** Desde dónde y hacia dónde alumbra tu carro. */ faro?: { x: number; y: number; z: number; dx: number; dz: number }; suelo: Quads; chispas: Quads }
/** Bolsa de cuadritos que se llena en cada cuadro sin crear basura: x y z, u v, tipo, r g b a. */
export class Quads {
	d: Float32Array; n = 0;
	constructor(readonly tope: number) { this.d = new Float32Array(tope * 40); }
	get lleno() { return this.n >= this.tope; }
	/** Cuatro esquinas en orden. `tipo`: 0 cuadrado macizo, 1 mancha suave, 2 suma luz. */
	pon(p: ArrayLike<number>, r: number, g: number, b: number, a: number, tipo: number) {
		if (this.lleno) return;
		let o = this.n++ * 40; const d = this.d;
		for (let i = 0; i < 4; i++) { d[o++] = p[i * 3]; d[o++] = p[i * 3 + 1]; d[o++] = p[i * 3 + 2]; d[o++] = i === 1 || i === 2 ? 1 : -1; d[o++] = i > 1 ? 1 : -1; d[o++] = tipo; d[o++] = r; d[o++] = g; d[o++] = b; d[o++] = a; }
	}
}
export const SOL = (() => { const v = [-0.5, 0.66, 0.5], l = Math.hypot(...v); return v.map((q) => q / l); })();
const PASO = 32, SOMBRA = 2048, RADIO = 205;

const COMUN = `precision highp float;
uniform vec3 uOjo,uSol,uC[6],uNie;uniform float uT,uTarde,uNoche,uApaga;
vec3 alto(){return mix(uC[0],uC[1],uTarde);}
vec3 bajo(){return mix(uC[2],uC[3],uTarde);}
vec3 luzSol(){return mix(uC[4],uC[5],uTarde);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 cielo(vec3 d){float y=max(d.y,0.);vec3 c=mix(bajo(),alto(),1.-exp(-y*3.2));float k=max(0.,dot(d,uSol));return c+luzSol()*(pow(k,6.)*.16+pow(k,40.)*.22);}
vec3 sale(vec3 c,vec3 p){vec3 d=p-uOjo;float l=length(d);vec3 n=cielo(normalize(vec3(d.x,max(d.y,.03*l),d.z)));c=mix(c,n,(1.-exp(-l*uNie.x))*uNie.y);
 c*=.92;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(.4545));float g=dot(c,vec3(.3,.59,.11));return mix(vec3(g),c,1.12);}
`;
const TEX = `uniform sampler2D uAt,uMed;
vec4 px(vec2 q,vec2 b){return texture2D(uAt,(b*32.+mod(floor(q),32.)+.5)/512.);}
vec4 dibujo(vec2 q,float n){n=floor(n+.5);vec2 b=vec2(mod(n,16.),floor(n/16.));vec3 me=texture2D(uMed,(b+.5)/16.).rgb;
#ifdef FINO
 vec2 w=max(fwidth(q),vec2(1e-3));float m=max(w.x,w.y);
 vec2 a=q-.5,z=floor(a),k=clamp((a-z-.5)/min(w,vec2(1.))+.5,0.,1.);
 vec4 A=px(z,b),B=px(z+vec2(1,0),b),C=px(z+vec2(0,1),b),D=px(z+1.,b);
 float s=mix(mix(A.a,B.a,k.x),mix(C.a,D.a,k.x),k.y);
 vec4 t=vec4(mix(mix(A.rgb,B.rgb,k.x),mix(C.rgb,D.rgb,k.x),k.y),s);
#else
 float m=length(uOjo-vP)*.05;vec4 t=px(q,b);
#endif
 float c=smoothstep(3.2,.8,m);vec3 r=mix(me,t.rgb,c);
 if(n<8.5&&n>.5){vec3 g=px(q/9.,b).rgb;r*=mix(vec3(1.),g/max(me,vec3(.05)),.75);}
 return vec4(r,t.a);}
`;
const LUZ = `uniform sampler2D uSom;uniform mat4 uVS;
float hay(vec2 q,float z){vec4 t=texture2D(uSom,q);return step(z,dot(t,vec4(1.,1./255.,1./65025.,1./16581375.)));}
float sombra(vec3 p){vec4 s=uVS*vec4(p,1.);vec3 q=s.xyz*.5+.5;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998)return 1.;float z=q.z-.0016;
#ifdef FINO
 vec2 u=q.xy*${SOMBRA}.-.5,f=fract(u);u=(floor(u)+.5)/${SOMBRA}.;float e=1./${SOMBRA}.;
 return mix(mix(hay(u,z),hay(u+vec2(e,0),z),f.x),mix(hay(u+vec2(0,e),z),hay(u+vec2(e,e),z),f.x),f.y);
#else
 return hay(q.xy,z);
#endif
}
vec3 alumbra(vec3 a,vec3 n,vec3 p,float so){float d=max(0.,dot(n,uSol));vec3 am=mix(vec3(.27,.22,.21),mix(vec3(.33,.45,.66),vec3(.62,.42,.58),uTarde),n.y*.5+.5)*mix(vec3(1.),vec3(.4,.43,.66),uNoche);return a*(luzSol()*d*so*1.18+am*.92);}
`;
const VMUNDO = `attribute vec3 aP;attribute vec4 aN,aC,aI;attribute vec2 aT;uniform mat4 uVP;uniform float uT;varying vec3 vP,vN;varying vec4 vC;varying vec2 vT;varying float vI;
void main(){vec3 p=aP;float m=aN.w*127.;
 if(m>.5){float k=m*.018;p.x+=sin(uT*1.7+aP.x*.35+aP.z*.2)*k;p.z+=cos(uT*1.3+aP.z*.4)*k*.7;}
 else if(m<-.5)p.y+=abs(sin(uT*5.+floor(aP.x*.9)*1.7+floor(aP.z*.9)*2.3))*.28;
 vP=p;vN=aN.xyz;vC=aC;vT=aT;vI=floor(aI.x*255.+.5);gl_Position=uVP*vec4(p,1.);}`;
const VCARRO = `attribute vec3 aP;attribute vec4 aN,aC,aI;attribute vec2 aT;uniform mat4 uVP,uB[9];varying vec3 vP,vN;varying vec4 vC;varying vec2 vT;varying float vI;
void main(){mat4 m=uB[int(aI.y*255.+.5)];vec4 p=m*vec4(aP,1.);vP=p.xyz;vN=(m*vec4(aN.xyz,0.)).xyz;vC=aC;vT=aT;vI=floor(aI.x*255.+.5);gl_Position=uVP*p;}`;
const FMUNDO = `${COMUN}varying vec3 vP,vN;varying vec4 vC;varying vec2 vT;varying float vI;${TEX}${LUZ}
uniform vec4 uExtra,uFaro;uniform vec3 uCen;uniform vec2 uFaroD;uniform float uMoja,uLava,uCeni;
void main(){vec4 t=dibujo(vT,vI);if(t.a<.5)discard;vec3 a=pow(t.rgb*vC.rgb,vec3(2.2)),n=normalize(vN);
#ifdef CARRO
 if(uExtra.w>0.){vec2 g=mod(floor(gl_FragCoord.xy),2.);if((g.x==g.y?g.x*.25:.5+g.x*.25)+.12<uExtra.w)discard;a=mix(a,vec3(.75,.92,1.),.45);}
 vec3 v=normalize(uOjo-vP);float so=sombra(uCen);vec3 c=alumbra(a,n,vP,so);float f=pow(1.-max(0.,dot(n,v)),3.);
 c+=cielo(reflect(-v,n))*f*.28+luzSol()*pow(max(0.,dot(n,normalize(uSol+v))),40.)*.35*so;
 c+=vec3(1.,.62,.12)*uExtra.x*(f*1.6+.10);c+=a*vC.a*7.;
#else
 bool lava=abs(vI-uLava)<.5;
 // Ceniza: cae sobre lo que mira hacia arriba.
 if(uCeni>0.&&!lava&&vC.a<.02)a=mix(a,vec3(.15,.143,.155)*(.6+.8*dot(t.rgb,vec3(.33))),uCeni*smoothstep(.3,.75,n.y)*(.66+.32*ru(vP.xz*.6)));
 vec3 c=alumbra(a,n,vP,sombra(vP));
 // Lo que alumbra. Lo muy brillante son velas: esas no se apagan con la ciudad.
 vec3 luces=a*7.*(vC.a>.9?(vC.a-.9)*3.:vC.a*uExtra.y);if(vI>.5&&vI<8.5)luces*=vec3(1.3,.95,.5);if(lava){c=mix(c*.42,c,uTarde);luces=a*vec3(1.,.62,.4)*mix(.4,3.6,uTarde)*(.55+.9*ru(floor(vP.xz*2.)*.5-vec2(0.,uT*.5)));}c+=luces;
 if(uFaro.w>0.){vec3 q=vP-uFaro.xyz;float L=length(q),k=dot(q.xz,uFaroD)/(length(q.xz)+.01);c+=a*vec3(1.,.84,.56)*uFaro.w*smoothstep(.8,.97,k)*smoothstep(40.,4.,L)*clamp(.35-dot(n,q)/(L+.01)*2.,0.,1.);}
 // Calle mojada: refleja el cielo y las luces, más donde hay charco.
 if(abs(vI-uMoja)<.5&&n.y>.7){vec3 v=normalize(uOjo-vP);float ch=smoothstep(.44,.6,ru(vP.xz*.32)*.7+ru(vP.xz*1.9)*.3);c=mix(c,cielo(reflect(-v,vec3(0.,1.,0.)))*1.25+luces*2.2,(.22+.75*pow(1.-max(0.,v.y),2.5))*(.3+.7*ch));}
 // Lo que toca el agua se ve mojado.
 c*=mix(1.,.72,smoothstep(uExtra.z+.55,uExtra.z+.05,vP.y));
#endif
 gl_FragColor=vec4(sale(c,vP),1.);}`;
const VSOMBRA = `attribute vec3 aP;attribute vec4 aI;attribute vec2 aT;uniform mat4 uVP;varying vec2 vT;varying float vI,vZ;void main(){vT=aT;vI=floor(aI.x*255.+.5);gl_Position=uVP*vec4(aP,1.);vZ=gl_Position.z*.5+.5;}`;
const FSOMBRA = `precision highp float;uniform sampler2D uAt;varying vec2 vT;varying float vI,vZ;
void main(){float n=floor(vI+.5);vec2 b=vec2(mod(n,16.),floor(n/16.));if(texture2D(uAt,(b*32.+mod(floor(vT),32.)+.5)/512.).a<.5)discard;vec4 e=fract(vZ*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`;
const VAGUA = `attribute vec4 aP;uniform mat4 uVP;uniform float uMarea;varying vec3 vP;varying float vF;void main(){vP=vec3(aP.x,uMarea,aP.z);vF=aP.w;gl_Position=uVP*vec4(vP,1.);}`;
const FAGUA = `${COMUN}varying vec3 vP;varying float vF;${LUZ}
void main(){float h=vP.y-vF,l=length(vP-uOjo);
 vec2 g=floor(vP.xz*5.)/5.;float o=ru(g*.7+uT*.5)+ru(g*vec2(1.3,.6)-uT*.42)-1.,o2=ru(g*.23-uT*.18);
 vec3 v=normalize(uOjo-vP),n=normalize(vec3(o*.22,1.,(o2-.5)*.3));
 vec3 hondo=mix(vec3(.01,.17,.36),vec3(.10,.07,.24),uTarde),claro=mix(vec3(.08,.62,.60),vec3(.52,.30,.32),uTarde);
 vec3 c=mix(claro,hondo,smoothstep(.1,3.4,h+o*.25));
 float f=.05+.6*pow(1.-max(0.,v.y),4.);vec3 r=reflect(-v,n);r.y=abs(r.y);c=mix(c,cielo(r),f);
 float so=l<170.?sombra(vP):1.;c*=(.62+.38*so)*(1.-.55*uNoche);
 c+=luzSol()*step(.72,pow(max(0.,dot(normalize(r),uSol)),22.)+o*.32)*.9*so;
 float olas=step(.62,fract(h*1.15-uT*.22+o*.25))*smoothstep(.85,.2,h)+step(h,.09+o*.06);
 c=mix(c,vec3(1.,.98,.94)*mix(1.,.8,uTarde),clamp(olas,0.,1.)*.85*(.6+.4*so));
 gl_FragColor=vec4(sale(c,vP),clamp(.42+h*.6+f+olas*.5,0.,.97));}`;
const VCIELO = `attribute vec2 aP;uniform mat4 uI;varying vec3 vD;void main(){vD=(uI*vec4(aP,-1.,0.)).xyz;gl_Position=vec4(aP,1.,1.);}`;
const FCIELO = `${COMUN}varying vec3 vD;
void main(){vec3 d=normalize(vD),c=cielo(d);float k=max(0.,dot(d,uSol)),y=d.y;
 float a=atan(d.x,d.z),q=floor(a*70.)/70.;
 vec2 e=floor(vec2(a*34.,y*46.));float hu=mix(.56,.40,uTarde);
 if(y>0.){vec2 u=vec2(e.x/34.*2.6+uT*.004,e.y/46.*7.);float n=ru(u)*.55+ru(u*2.3)*.3+ru(u*5.1)*.15,m=step(hu+.02,n)*smoothstep(.02,.12,y)*smoothstep(.75,.35,y);vec3 b=mix(vec3(.98,.97,.96),mix(vec3(1.,.55,.36),vec3(.62,.30,.52),smoothstep(.1,.4,y)),uTarde);b*=mix(.80,1.05,step(hu+.10,n));b=mix(b,alto()*1.6+bajo()*.55,uNoche);c=mix(c,b,m*.86);
  c+=luzSol()*(step(.9982,k)*1.6+step(.9962,k)*.3);
  float s=step(.9975,h2(floor(vec2(a*160.,y*200.))))*uTarde*smoothstep(.25,.6,y);c+=s*.8;}
 float m1=.045+.075*ru(vec2(q*3.,1.))+.03*ru(vec2(q*11.,4.)),m2=.02+.06*ru(vec2(q*5.+9.,2.))+.02*ru(vec2(q*17.,7.)),yy=floor(y*220.)/220.,no=smoothstep(.2,-.6,d.z);
 m1*=no*(1.-uNoche);m2*=no*(1.-uNoche);if(yy<m1)c=mix(c,mix(vec3(.16,.34,.50),vec3(.34,.16,.36),uTarde),.62);if(yy<m2)c=mix(c,mix(vec3(.07,.27,.24),vec3(.20,.10,.26),uTarde),.72);
 // De noche, al fondo hay edificios con ventanas prendidas.
 if(uNoche>.5){float b=floor(a*30.),h=(.03+.13*h2(vec2(b,3.))*(.5+.5*ru(vec2(a*3.,7.))))*smoothstep(.75,.1,d.z);if(y<h&&y>-.03){vec2 w=vec2(a*30.*5.,y*150.);c=mix(alto()*.8,bajo()*.5,.4);c+=mix(vec3(1.,.66,.3),vec3(.5,.8,1.),step(.8,h2(floor(w)+3.)))*step(.6,h2(floor(w)))*step(.3,fract(w.x))*step(.35,fract(w.y))*.55*(1.-uApaga*uTarde*.96);}}
 c=mix(c,bajo(),uNie.z*smoothstep(.55,.02,y));
 c*=.92;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(.4545));float g=dot(c,vec3(.3,.59,.11));gl_FragColor=vec4(mix(vec3(g),c,1.12),1.);}`;
const VCHISPA = `attribute vec3 aP;attribute vec3 aT;attribute vec4 aC;uniform mat4 uVP;varying vec3 vT;varying vec4 vC;void main(){vT=aT;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
const FCHISPA = `precision mediump float;varying vec3 vT;varying vec4 vC;void main(){float a=vC.a;if(vT.z>.5&&vT.z<1.5){vec2 q=floor(vT.xy*5.+.5)/5.;a*=smoothstep(1.05,.45,length(q));}gl_FragColor=vec4(vC.rgb*a,vT.z>1.5?0.:a);}`;

type Prog = { p: WebGLProgram; a: Record<string, number>; u: Record<string, WebGLUniformLocation | null> };
export class Pintor {
	private pMundo!: Prog; private pCarro!: Prog; private pAgua!: Prog; private pCielo!: Prog; private pChispa: Prog;
	private at: WebGLTexture; private med: WebGLTexture; private som: WebGLTexture; private vSol: M4 = uno();
	private pantalla: WebGLBuffer; private bC: WebGLBuffer; private iC: WebGLBuffer;
	mundo: Malla[] = []; /** Barcos, grúas y otras cosas que se mueven solas. */ moviles: { malla: Malla; en: (t: number, cambio: number, carrera: number) => [number, number, number, number, number?] }[] = []; /** Lo que cierra el atajo: baja con la marea. */ cierre: Malla | null = null; private agua: { v: WebGLBuffer; i: WebGLBuffer; n: number } | null = null;
	ancho = 1; alto = 1; fino = true;
	readonly cuenta = { llamadas: 0, triangulos: 0 };
	constructor(readonly gl: WebGLRenderingContext) {
		gl.getExtension('OES_standard_derivatives'); gl.getExtension('OES_element_index_uint');
		const { d, medio } = pintarLamina();
		gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
		this.at = this.textura(512, d); this.med = this.textura(16, medio); this.som = this.textura(1, new Uint8Array([255, 255, 255, 255]));
		this.pChispa = this.programa(VCHISPA, FCHISPA);
		this.calidad(true);
		this.pantalla = this.bufer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3])); this.bC = gl.createBuffer()!;
		const q = new Uint16Array(6 * 4000); for (let i = 0; i < 4000; i++) q.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
		this.iC = this.bufer(gl.ELEMENT_ARRAY_BUFFER, q);
		gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
	}
	calidad(fino: boolean) { this.fino = fino; const x = '#extension GL_OES_standard_derivatives : enable\n' + (fino ? '#define FINO\n' : ''); this.pMundo = this.programa(VMUNDO, x + FMUNDO); this.pCarro = this.programa(VCARRO, x + '#define CARRO\n' + FMUNDO); this.pAgua = this.programa(VAGUA, x + FAGUA); this.pCielo = this.programa(VCIELO, FCIELO); }
	private programa(vs: string, fs: string): Prog {
		const gl = this.gl, p = gl.createProgram()!;
		for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h) ?? 'sombreador'); gl.attachShader(p, h); }
		gl.linkProgram(p);
		if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'enlace');
		const a: Prog['a'] = {}, u: Prog['u'] = {};
		for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i)!.name; a[n] = gl.getAttribLocation(p, n); }
		for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i)!.name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
		return { p, a, u };
	}
	private bufer(t: number, d: ArrayBufferView) { const b = this.gl.createBuffer()!; this.gl.bindBuffer(t, b); this.gl.bufferData(t, d, this.gl.STATIC_DRAW); return b; }
	private textura(l: number, d: Uint8Array | null) { const gl = this.gl, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, l, l, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); for (const [k, v] of [[gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
	malla(f: Forma): Malla {
		const n = f.n, b = new ArrayBuffer(n * PASO), F = new Float32Array(b), I = new Int8Array(b), U = new Uint8Array(b), v = f.v;
		let a = [1e9, 1e9, 1e9], z = [-1e9, -1e9, -1e9];
		for (let k = 0; k < n; k++) {
			const s = k * CAMPOS, o = k * PASO;
			for (let q = 0; q < 3; q++) { F[k * 8 + q] = v[s + q]; a[q] = Math.min(a[q], v[s + q]); z[q] = Math.max(z[q], v[s + q]); I[o + 12 + q] = Math.round(v[s + 3 + q] * 127); U[o + 16 + q] = v[s + 6 + q]; }
			I[o + 15] = v[s + 14]; U[o + 19] = v[s + 13]; F[k * 8 + 5] = v[s + 9]; F[k * 8 + 6] = v[s + 10]; U[o + 28] = v[s + 11]; U[o + 29] = v[s + 12];
		}
		const gl = this.gl, m = a.map((q, i) => (q + z[i]) / 2);
		return { v: this.bufer(gl.ARRAY_BUFFER, U), i: this.bufer(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(f.i)), n: f.i.length, x: m[0], y: m[1], z: m[2], r: Math.hypot(z[0] - m[0], z[1] - m[1], z[2] - m[2]) + 1 };
	}
	ponerAgua(v: Float32Array, i: Uint32Array) { this.agua = { v: this.bufer(this.gl.ARRAY_BUFFER, v), i: this.bufer(this.gl.ELEMENT_ARRAY_BUFFER, i), n: i.length }; }
	/** Suelta la pista que había, para poner otra. */
	vaciar() { const gl = this.gl; for (const m of [...this.mundo, this.cierre, ...this.moviles.map((q) => q.malla)]) if (m) { gl.deleteBuffer(m.v); gl.deleteBuffer(m.i); } if (this.agua) { gl.deleteBuffer(this.agua.v); gl.deleteBuffer(this.agua.i); } this.mundo = []; this.moviles = []; this.cierre = this.agua = null; }
	private activos = new Set<number>();
	private usar(p: Prog) { const gl = this.gl; gl.useProgram(p.p); const s = new Set(Object.values(p.a)); for (const q of this.activos) if (!s.has(q)) gl.disableVertexAttribArray(q); for (const q of s) gl.enableVertexAttribArray(q); this.activos = s; }
	private atar(p: Prog, m: Malla) {
		const gl = this.gl, a = p.a, at = (n: string, t: number, k: number, nor: boolean, o: number) => { if (a[n] !== undefined) gl.vertexAttribPointer(a[n], k, t, nor, PASO, o); };
		gl.bindBuffer(gl.ARRAY_BUFFER, m.v); at('aP', gl.FLOAT, 3, false, 0); at('aN', gl.BYTE, 4, true, 12); at('aC', gl.UNSIGNED_BYTE, 4, true, 16); at('aT', gl.FLOAT, 2, false, 20); at('aI', gl.UNSIGNED_BYTE, 4, true, 28);
		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
		this.cuenta.llamadas++; this.cuenta.triangulos += m.n / 3;
	}
	/** La sombra de todo el mapa se calcula una sola vez, al cargar: en carrera no cuesta nada. */
	hornearSombra() {
		const gl = this.gl, l = Math.min(SOMBRA, gl.getParameter(gl.MAX_TEXTURE_SIZE)), p = this.programa(VSOMBRA, FSOMBRA), fb = gl.createFramebuffer()!, rb = gl.createRenderbuffer()!;
		gl.deleteTexture(this.som); this.som = this.textura(l, null);
		gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.som, 0);
		gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, l, l); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
		this.vSol = por(plana(RADIO, 10, 520), mirando(SOL[0] * 260, SOL[1] * 260, SOL[2] * 260, 0, 0, 0));
		gl.viewport(0, 0, l, l); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
		this.usar(p); gl.uniformMatrix4fv(p.u.uVP, false, this.vSol); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.at); gl.uniform1i(p.u.uAt, 0);
		for (const m of this.mundo) this.atar(p, m);
		gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(rb);
	}
	private comunes(p: Prog, vp: M4, e: Escena) {
		const gl = this.gl, c = e.camara, u = p.u;
		gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3f(u.uOjo, c.x, c.y, c.z); gl.uniform3f(u.uSol, SOL[0], SOL[1], SOL[2]); gl.uniform1f(u.uT, e.t % 1000); gl.uniform1f(u.uTarde, e.tarde); if (u.uNoche) gl.uniform1f(u.uNoche, e.aire.noche ? 1 : 0); if (u.uApaga) gl.uniform1f(u.uApaga, e.aire.apaga ? 1 : 0);
		if (u.uC) gl.uniform3fv(u.uC, [...e.aire.alto, ...e.aire.bajo, ...e.aire.luz].flat()); if (u.uNie) { const [a, b] = e.aire.niebla, k = (i: number) => a[i] + (b[i] - a[i]) * e.tarde; gl.uniform3f(u.uNie, k(0), k(1), k(2)); }
		if (u.uAt) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.at); gl.uniform1i(u.uAt, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.med); gl.uniform1i(u.uMed, 1); }
		if (u.uSom) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.som); gl.uniform1i(u.uSom, 2); gl.uniformMatrix4fv(u.uVS, false, this.vSol); }
	}
	pintar(e: Escena) {
		const gl = this.gl, c = e.camara, v = mirando(c.x, c.y, c.z, c.ax, c.ay, c.az, c.ladeo), P = lente(c.fov, this.ancho / this.alto, 0.15, 900), vp = por(P, v);
		this.cuenta.llamadas = this.cuenta.triangulos = 0;
		gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.ancho, this.alto); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
		// Lo que queda fuera de la vista no se dibuja.
		const cabe = (x: number, y: number, z: number, r: number) => { for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1, f = i >> 1, a = vp[3] + s * vp[f], b = vp[7] + s * vp[4 + f], q = vp[11] + s * vp[8 + f], l = Math.hypot(a, b, q); if ((a * x + b * y + q * z + vp[15] + s * vp[12 + f]) / l < -r) return false; } return vp[3] * x + vp[7] * y + vp[11] * z + vp[15] > -r; };
		this.usar(this.pMundo); this.comunes(this.pMundo, vp, e); gl.uniform4f(this.pMundo.u.uExtra, 0, e.aire.apaga ? 1 - e.tarde * 0.96 : 1, e.agua, 0); gl.uniform1f(this.pMundo.u.uMoja, cuadro('mojado')); gl.uniform1f(this.pMundo.u.uLava, cuadro('lava')); gl.uniform1f(this.pMundo.u.uCeni, e.aire.ceniza ? e.tarde : 0); { const f = e.faro, k = e.aire.faro; gl.uniform4f(this.pMundo.u.uFaro, f?.x ?? 0, f?.y ?? 0, f?.z ?? 0, f && k ? k[0] + (k[1] - k[0]) * e.tarde : 0); gl.uniform2f(this.pMundo.u.uFaroD, f?.dx ?? 0, f?.dz ?? 1); }
		for (const m of this.mundo) if (cabe(m.x, m.y, m.z, m.r)) this.atar(this.pMundo, m);
		this.usar(this.pCarro); this.comunes(this.pCarro, vp, e);
		if (this.cierre && e.cambio < 0.96) { const b = new Float32Array(16 * 9); for (let i = 0; i < 9; i++) { b.set(uno(), i * 16); b[i * 16 + 13] = -2.5 * e.cambio; } gl.uniformMatrix4fv(this.pCarro.u.uB, false, b); gl.uniform4f(this.pCarro.u.uExtra, 0, 0, 0, 0); gl.uniform3f(this.pCarro.u.uCen, 0, 90, 0); this.atar(this.pCarro, this.cierre); }
		if (this.moviles.length) { gl.uniform4f(this.pCarro.u.uExtra, 0, 0, 0, 0); for (const q of this.moviles) { const [x, y, z, g, r] = q.en(e.t, e.cambio, e.carrera), b = giroXYZ(x, y, z, 0, g, r ?? 0); if (!cabe(x, y, z, q.malla.r + Math.hypot(q.malla.x, q.malla.y, q.malla.z))) continue; gl.uniform3f(this.pCarro.u.uCen, x, y + 9, z); gl.uniformMatrix4fv(this.pCarro.u.uB, false, b); this.atar(this.pCarro, q.malla); } }
		for (const f of e.figuras) { const h = f.huesos; if (!cabe(h[12], h[13], h[14], 3)) continue; gl.uniformMatrix4fv(this.pCarro.u.uB, false, h); gl.uniform4f(this.pCarro.u.uExtra, f.sol, 0, 0, f.alma ?? 0); gl.uniform3f(this.pCarro.u.uCen, h[12], h[13] + 1, h[14]); this.atar(this.pCarro, f.malla); }
		if (e.mangos.length) { gl.uniform4f(this.pCarro.u.uExtra, 0.35, 0, 0, 0); gl.uniform3f(this.pCarro.u.uCen, 0, 90, 0); for (const q of e.mangos) if (cabe(q.m[12], q.m[13], q.m[14], q.malla.r)) { gl.uniformMatrix4fv(this.pCarro.u.uB, false, q.m); this.atar(this.pCarro, q.malla); } }
		// Cielo al final de lo macizo: solo se pinta donde no hay nada.
		gl.depthFunc(gl.LEQUAL); this.usar(this.pCielo); this.comunes(this.pCielo, vp, e);
		const iv = inversa(v), t = Math.tan(c.fov / 2), as = this.ancho / this.alto; for (let i = 0; i < 3; i++) { iv[i] *= t * as; iv[4 + i] *= t; } iv[12] = iv[13] = iv[14] = 0;
		gl.uniformMatrix4fv(this.pCielo.u.uI, false, iv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pantalla); gl.vertexAttribPointer(this.pCielo.a.aP, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
		gl.enable(gl.BLEND);
		if (this.agua) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); this.usar(this.pAgua); this.comunes(this.pAgua, vp, e); gl.uniform1f(this.pAgua.u.uMarea, e.agua); gl.bindBuffer(gl.ARRAY_BUFFER, this.agua.v); gl.vertexAttribPointer(this.pAgua.a.aP, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.agua.i); gl.drawElements(gl.TRIANGLES, this.agua.n, gl.UNSIGNED_INT, 0); }
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); this.usar(this.pChispa); gl.uniformMatrix4fv(this.pChispa.u.uVP, false, vp); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.iC);
		for (const q of [e.suelo, e.chispas]) if (q.n) {
			gl.bindBuffer(gl.ARRAY_BUFFER, this.bC); gl.bufferData(gl.ARRAY_BUFFER, q.d.subarray(0, q.n * 40), gl.DYNAMIC_DRAW);
			const a = this.pChispa.a; gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(a.aC, 4, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(a.aT, 3, gl.FLOAT, false, 40, 12); gl.drawElements(gl.TRIANGLES, q.n * 6, gl.UNSIGNED_SHORT, 0);
		}
		gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.depthFunc(gl.LESS);
	}
}
