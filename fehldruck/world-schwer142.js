import {waermeVisier} from './swiss-waerme.js'
import {waffenlicht,pressKit,black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'

// Die sichtbaren Begrenzungen haben dieselben Masse wie die feste Karte.
// Der Boden trägt 25-Meter-Marken ab der mittleren Feuerlinie.
export function baueBahn142(scene,karte){
 const root=new globalThis.THREE.Group()
 root.name='Schwere Waffen · Zielgelände'
 scene.add(root)
 const {box,cyl,flat,shade,wire,sign,finish,uniforms}=pressKit(root)
 const R=Math.PI/2,orange=0xf29c36
 box(52,-.24,85,104,.48,170,0x636955,5)
 flat(52,.007,142,103,55,steel,4)
 for(let x=4;x<104;x+=4)flat(x,.015,142,.026,55,slate)
 for(let z=116;z<170;z+=4)flat(52,.016,z,104,.036,slate)
 for(const z of [49,99]){
  flat(52,.008,z,102,7.6,0x494642)
  for(const j of [-1,1]){
   flat(52,.012,z+j*1.42,102,.93,0x302e29)
   for(let x=1;x<103;x+=1.25)flat(x,.016,z+j*1.42,.17,.87,slate)
  }
 }
 for(const x of [4,100]){
  for(const m of [25,50,75,100,125,150]){
   const z=160-m
   box(x,1.6,z,.16,3.2,.18,charcoal)
   sign(m+' M',x,3.2,z,4.86,1.42,0,black,orange)
  }
 }
 for(const x of [12,52,92]){
  for(let z=8;z<156;z+=6)flat(x,.024,z,.094,3.3,paper,11)
 }
 flat(52,.024,160,104,.24,orange,11)
 sign('FEUERLINIE',52,.033,158,6,1.13,0,paper,black,0,-R)
 for(const [x,t] of [[32,'HOLZ'],[72,'BETON']])sign(t,x,.03,139,4.82,1.25,0,black,orange,0,-R)
 for(const b of karte.solids){
  const {x,y,z,w,h,d,kind}=b
  shade(x+.32,.019,z+.35,w+.96,d+.61)
  if(kind==='rand'){
   const breit=w>d
   box(x,y,z,w,h,d,0x656858,5)
   for(let i=0;i<(breit?104:170);i+=6){
    const u=breit?i:x,v=breit?z:i
    box(u,3,v,.97,6,.97,charcoal)
    cyl(u,6.9,v,.16,2,.16,slate)
    if(i<96||!breit)for(const j of [6.5,7.7])wire(u,j,v,u+(breit?6:0),j,v+(breit?0:6),.025,black)
   }
  }else if(kind==='container'){
   box(x,y,z,w,h,d,x<52?ox:0x22474c,6)
   for(let j=0;j<16;j++)box(x-2.86+j*.38,y,z,.064,h-.17,d+.1,charcoal)
   for(const a of [.09,2.6])box(x,a,z,w+.08,.15,d+.08,black)
   sign('MATERIAL',x,1.51,z+1.34,3.7,.73,0,paper,black)
  }else if(kind==='schild'){
   box(x,y,z,w,h,d,charcoal)
   for(const [r,c] of [[2.1,white],[1.84,black],[1.49,white],[1.2,black],[.98,red]])
    box(x,1.26,z+.15+(2.1-r)*.018,r,r,.01,c,11)
  }else if(kind==='dach'){
   box(x,y,z,w,h,d,charcoal)
   box(x,y-.13,z-4.39,w,.37,.18,slate)
   for(const j of [-4,-2,0,2,4]){
    box(x+j,y-.24,z,.092,.26,8.75,black)
    box(x+j,y-.4,z,.096,.08,2.7,white,11)
   }
   sign('BAHN  '+([14,32,72,90].indexOf(x)+1),x,3.84,z+4.57,5,.78,0,black,orange)
  }else{
   box(x,y,z,w,h,d,kind==='pfosten'?charcoal:light,4)
   box(x,y+h/2-.078,z,w+.02,.12,d+.02,kind==='schwelle'?red:orange,11)
  }
 }
 // Felskulisse, geschichtete Hangkanten und abgestufte Waldsilhouette.
 for(let i=0;i<35;i++){
  const x=-16+i*4.25,h=14+5*Math.cos(i*.33)+3*Math.sin(i*.9)
  box(x,h/2,-8-Math.cos(i)*2,5.4,h,8,0x47545a,5)
  box(x,h,-8-Math.cos(i)*2,5.46,1.2,8.03,light,5)
  for(const j of [-1,1]){
   const a=52+j*(56+i%3),z=i*5.1,k=5+Math.cos(i)*3
   box(a,k/2,z,7,k,6,0x304843,5)
   cyl(a,k+3,z,2.7,8,2.7,0x213734,5)
  }
 }
 finish()
 return {root,update(s,opt){
  uniforms.lampe.value=waffenlicht(s)
  uniforms.infrarot.value=+waermeVisier(s)
  uniforms.tick.value=s.t
  uniforms.details.value=opt.low?0:1
 }}
}
