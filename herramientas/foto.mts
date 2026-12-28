import crear from 'gl'; import sharp from 'sharp';
import {Pista} from '../src/nucleo/pista'; import {COSTA} from '../src/nucleo/mapas/costa';
import {Pintor,Quads} from '../src/motor/pintor'; import {Escenario} from '../src/motor/escenario';
import {carroCompleto,mango,EJES} from '../src/motor/modelos'; import {giroXYZ,por} from '../src/motor/mates';
export const W=1280,H=720;
export async function montar(){
 const gl=crear(W,H,{preserveDrawingBuffer:true,antialias:true});const t0=performance.now();
 const P=new Pintor(gl as any);P.ancho=W;P.alto=H;const p=new Pista(COSTA);const t1=performance.now();const e=new Escenario(p);const t2=performance.now();
 let tr=0;for(const f of e.trozos.values()){P.mundo.push(P.malla(f));tr+=f.i.length/3;} P.cierre=P.malla(e.cierre);const a=e.agua();P.ponerAgua(a.v,a.i);const t3=performance.now();P.hornearSombra();
 console.log('ms lámina',(t1-t0).toFixed(0),'escenario',(t2-t1).toFixed(0),'mallas',(t3-t2).toFixed(0),'triángulos',tr,'trozos',e.trozos.size);
 const foto=async(n:string)=>{const d=new Uint8Array(W*H*4);gl!.readPixels(0,0,W,H,gl!.RGBA,gl!.UNSIGNED_BYTE,d);for(let i=3;i<d.length;i+=4)d[i]=255;await sharp(Buffer.from(d),{raw:{width:W,height:H,channels:4}}).flip().jpeg({quality:88}).toFile(n);};
 const figura=(m:any,x:number,y:number,z:number,r:number)=>{const h=new Float32Array(16*9),b=giroXYZ(x,y,z,0,r,0);EJES.forEach((q,i)=>h.set(por(b,giroXYZ(q[0],q[1],q[2],0,0,0)),i*16));return {malla:m,huesos:h,sol:0};};
 return {gl,P,p,e,foto,figura};
}
