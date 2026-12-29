// Tragende Wände und Missionssperren bleiben im Kartenbau. Die beweglichen
// Holzflächen haben ein lokales Raster, das Bild, Schuss und Körper teilen.
import {trennwaende142} from './trennwand142.js'
import {karte} from './swiss-karte.js'
const geteilt=new WeakMap()
const raster=b=>b.schrank53?[8,5]:[10,10]
function segmente(b,weg){
 const [nx,ny]=raster(b),w=b.w/nx,h=b.h/ny,teile=[]
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const k=i+j*nx
  if(weg.includes(k))continue
  const x=b.x-b.w/2+w*(i+.5),y=b.y-b.h/2+h*(j+.5)
  teile.push({...b,x,y,w,h,left:x-w/2,right:x+w/2,low:y-h/2,high:y+h/2,back:b.z-b.d/2,front:b.z+b.d/2,
   ort53:k})
 }
 return teile
}
export function holzreste53(s,b){
 const weg=s.kerben53?.[b.planke142]
 if(!weg)return b
 if(geteilt.has(weg))return geteilt.get(weg)
 const innen=segmente(b,weg)
 const k=innen.length?{...b,innen}:null
 geteilt.set(weg,k)
 return k
}
export function fuehren53(s,r,hit,emit){
 const fugen=s.fugen53??=[],letzte=fugen.at(-1)
 if(fugen.length===50)fugen.shift()
 fugen.push({...r.ort,key:r.key,t:s.t})
 const b=hit.body
 if(!s.sw||b.kind!=='planke142')return false
 // Zwei Kontakte am selben Blatt genügen. Bei einem schnellen Schwenk
 // auch die zwischen beiden Abtastpunkten liegenden Bretter trennen.
 if(r.n<2)return true
 const id=b.planke142,a=trennwaende142(karte(s.op))[id],lager=s.kerben53??={}
 const [nx,ny]=raster(a),weg=new Set(lager[id]||[])
 const alt=letzte?.key===r.key&&s.t-letzte.t<.28?letzte:r.ort
 const n=Math.ceil(Math.hypot(alt.x-r.ort.x,alt.y-r.ort.y)/.085)+1
 for(let j=0;j<=n;j++){
  const x=(alt.x+(r.ort.x-alt.x)*j/n-a.x)/a.w+.5,y=(alt.y+(r.ort.y-alt.y)*j/n-a.y)/a.h+.5
  const i=Math.max(0,Math.min(nx-1,Math.floor(x*nx))),h=Math.max(0,Math.min(ny-1,Math.floor(y*ny)))
  weg.add(h*nx+i)
 }
 // Nur noch über zusammenhängende Nachbarn abgestützte Teile tragen.
 const fest=new Set(),stapel=Array.from({length:nx},(_,i)=>i)
 while(stapel.length){
  const k=stapel.pop()
  if(k<0||k>=nx*ny||weg.has(k)||fest.has(k))continue
  fest.add(k);stapel.push(k-nx,k+nx)
  if(k%nx)stapel.push(k-1)
  if(k%nx<nx-1)stapel.push(k+1)
 }
 for(let k=0;k<nx*ny;k++)if(!fest.has(k))weg.add(k)
 const neu=weg.size-(lager[id]?.length||0)
 lager[id]=[...weg]
 r.n=1
 if(!fest.size)(s.holz142??={})[id]=120
 if(neu>0){
  const teile=s.spaene142??=[]
  if(teile.length>=4)teile.shift()
  teile.push({...r.ort,start:s.t,boden:a.y-a.h/2,gross:neu>4})
  emit({type:'sound',name:'wood',pos:r.ort})
 }
 return true
}
export function schnittGueltig53(s){
 if(s.kerben53!==undefined){
  if(!s.sw||!s.kerben53||typeof s.kerben53!=='object'||Array.isArray(s.kerben53))return false
  const b=trennwaende142(karte(s.op))
  for(const [id,weg] of Object.entries(s.kerben53)){
   if(!Object.hasOwn(b,id)||!/^[0-9]+$/.test(id)||!Array.isArray(weg)||weg.length>100||new Set(weg).size!==weg.length)return false
   const [nx,ny]=raster(b[id])
   if(weg.some(k=>!Number.isInteger(k)||k<0||k>=nx*ny))return false
  }
 }
 return s.fugen53===undefined||Array.isArray(s.fugen53)&&s.fugen53.length<=50&&s.fugen53.every(k=>
  k&&typeof k.key==='string'&&k.key.length<128&&Number.isFinite(k.t)&&k.t<=s.t&&k.t>=0&&
  [k.x,k.y,k.z].every(n=>Number.isFinite(n)&&Math.abs(n)<9000))
}
