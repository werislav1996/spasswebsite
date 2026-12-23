import {buchten,gepaeck,heliPlaetze,platzkurse,talplaetze,tore,torhub} from './swiss-schattenried-feld.js'
import {paper,steel,charcoal,petrol,ox} from './world-ink.js'
const orange=0xf4b447,licht=0xffe9bb,beton=0x777f82,blau=0x284758
const P=Math.PI

function vorplatz(k){
 const {flat:F,box:B,cyl:C}=k
 for(const [id,weg] of Object.entries(platzkurse)){
  const schwer=id.startsWith('panzer')
  for(let i=1;i<weg.length;i++){
   const [x,z]=weg[i-1],[X,Z]=weg[i],u=X-x,v=Z-z,n=Math.hypot(u,v),a=Math.atan2(u,v)
   const spur=(o,y,b,l,farbe,t=.5)=>F(x+u*t+o*v/n,y,z+v*t-o*u/n,b,l,farbe,4,a)
   for(const seite of [-1,1]){
    spur(seite*(schwer?1.5:.93),.032,schwer?.49:.22,n+.11,schwer?0x36424a:0x515b5e)
    spur(seite*(schwer?4.48:3.25),.037,.116,n-.38,schwer?orange:0xc0c2ba)
   }
   for(let d=5;d<n-2;d+=10)spur(0,.041,.16,3.44,0xe3cf8c,d/n)
  }
 }
 for(const [x,z] of [...heliPlaetze,...talplaetze]){
  const a=x>245?16:21
  F(x,.028,z,a,a,0x464d53,4)
  for(const s of [-1,1]){
   F(x+s*2,.048,z,1.15,7,paper)
   for(const i of [-1,1])C(x+(a/2-.7)*s,.087,z+(a/2-.7)*i,.36,.17,.36,0x98f2cc,12)
  }
  F(x,.049,z,3.14,1.16,paper)
  for(let i=0;i<24;i++){
   const a=i*P/12
   F(x+7.4*Math.sin(a),.043,z+7.4*Math.cos(a),1.9,.39,orange,11,a)
  }
 }
 const dx=268-230,dz=-186+142
 F(249,.016,-164,7.2,Math.hypot(dx,dz),0x525e63,4,Math.atan2(dx,dz))
 F(213.5,.016,-131,7.2,Math.hypot(33,22),0x525e63,4,Math.atan2(33,-22))
 for(const [x,z] of gepaeck){
  B(x,1.17,z,2.98,.143,1.73,orange,6)
  for(const i of [-1,1]){
   B(x,.91,z+i*.818,2.68,.114,.064,paper)
   for(const j of [-1,1])C(x+i*.97,.25,z+j*.764,.521,.179,.521,charcoal,0,P/2)
  }
 }
 // Die Ablaufrinnen liegen bündig im Vorfeld. Die gelben Haltebalken
 // schneiden weder das Landefeld noch die zwei Fahrspuren an der Halle.
 for(const [x,z,n] of [[-83,130,40],[209,-94,64],[187,183,31],[132,-34,28]]){
  F(x,.023,z,.51,n,charcoal)
  for(let i=0;i<n;i+=1.8)F(x,.032,z-n/2+i,.48,.13,beton)
 }
}

function rampe(k,b){
 const {box:B,flat:F,sign:S,cyl:C}=k
 const {x,z,w,d,h,aus,code}=b,ost=aus==='E',a=ost?P/2:aus==='N'?P:0,s=Math.sin(a),c=Math.cos(a)
 const ort=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v]
 const teil=(u,y,v,W,H,D,farbe,stil=6)=>B(...ort(u,y,v),W,H,D,farbe,stil,0,a)
 const front=d/2,farbe=code[0]==='P'?0x496052:code[0]==='W'?petrol:blau
 // Frontblende und Dachziffer haben dieselbe Hallennummer.
 teil(0,h+.62,front+.148,w-.12,.97,.144,farbe)
 S(code,...ort(0,h+.62,front+.234),2.84,.79,a,paper,farbe)
 for(const i of [-1,1]){
  teil(i*(w/2-.1),h/2,front+.167,.29,h,.34,steel)
  for(let j=0;j<3;j++)teil(i*(w/2-.1),.43+j*.51,front+.36,.29,.23,.086,orange,11)
  teil(i*w*.29,h-.1,front+.27,w*.26,.13,.32,licht,12)
  teil(i*(w/2-.115),h+1.62,0,.15,.24,d+.41,steel)
  teil(i*(w/2+.028),h-.32,0,.119,.45,d-.28,farbe)
  teil(i*(w/2+.074),1.63,-d*.27,.16,3.28,.16,steel)
  teil(i*(w/2-.44),h+.94,0,.14,.12,d-.45,licht,12)
  F(...ort(0,.043,front+i*.39),w*.68,.16,orange,11,a)
 }
 for(let j=0;j<3;j++){
  const v=(j-1)*d*.255
  teil(0,h+1.62,v,w*.68,.23,1.21,0x5f747b)
  teil(0,h+1.754,v,w*.6,.066,.827,0x799ba5,8)
 }
 const [X,Y,Z]=ort(w*.24,h+1.95,-d*.36)
 C(X,Y,Z,1.2,.885,1.2,steel,6)
 C(X,Y+.48,Z,1.42,.158,1.42,charcoal,6)
 teil(0,h-.56,-d/2-.18,w-.24,.181,.28,orange)
 if(code[0]==='P'||code==='F3'){
  for(const i of [-1,1])teil(i*(w/2-.28),h-.37,-d/2-.19,2.05,.127,.33,licht,12)
 }
}

export function betriebsbild(k,bewegt){
 vorplatz(k)
 for(const q of buchten)rampe(k,q)
 for(const b of tore){
  const {x,z,h,w,d}=b,g=k.begin(x,h,z)
  g.name='Rolltor '+b.id
  k.box(x,h/2,z,w,h,d,0x596c74,6)
  for(let j=0;j<5;j++)k.box(x,.21+j*h/5,z,w+.019,.113,d+.019,j?0x42525a:orange,6)
  k.end()
  bewegt.push(s=>{
   const u=torhub(s,b)
   g.visible=u<1
   if(g.visible)g.scale.y=1-u
  })
 }
}
