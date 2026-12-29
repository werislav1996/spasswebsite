// Ein Instanzpuffer für Lampen, Schotten, Steg und Löschleitungen.
// Trümmer erhalten ein festes Ziel, damit Laden dieselbe Szene liefert.
import {werkhof} from './werkhof-plan.js'
import {charcoal,slate,steel,paper,red,petrol} from './world-ink.js'
import {wetterlage} from './werkhof-wetter82.js'

const gelb=0xffbc40

export function zerfall83(k){
 const gruppe=k.begin(),teile=[]
 gruppe.name='Werkhof · Trennwände, Licht und Leitungen'
 let n=0
 for(const b of werkhof.bruch)if(b.neu83){
  const {x,y,z,h,w,d,art}=b,beginn=n
  const setze=(u,v,t,l,a,p,c,m=6,ry=0,rz=0)=>{
   k.box(x+u,y+v,z+t,l,a,p,c,m,0,ry,rz);n++
  }
  const boden=art==='trennsteg'||art==='rohr'?0:art==='leuchte'?y-.5*h-3.4:y-h/2
  let licht=-1,wasser=-1
  if(art==='schott'){
   setze(0,0,0,w,h,d,slate)
   const fach=Math.ceil(w/.6)
   for(let j=0;j<fach;j++)setze(w*((j+.5)/fach-.5),0,0,w/fach-.032,h-.12,d+.02,petrol)
   setze(0,.29,0,w,.17,d+.032,gelb)
   for(const a of [-1,1]){
    setze(a*(w/2-.048),0,0,.09,h,d+.045,steel)
    setze(.076*a,.88,0,.08,.34,d+.065,gelb,12,0,.48)
   }
  }else if(art==='leuchte'){
   setze(0,.035,0,w,.097,d,charcoal)
   licht=n
   setze(0,-.05,0,.142,.068,d-.1,0xfff3d0,12)
  }else if(art==='rohr'){
   setze(0,0,0,.33,.33,d,red)
   for(let j=-2;j<=2;j++)setze(0,0,1.48*j,.44,.44,.17,steel)
   setze(0,-.23,0,.13,.24,.13,gelb)
  }else if(art==='trennsteg'){
   setze(0,0,0,w,h,d,charcoal)
   for(let j=-7;j<=7;j++)setze(j*.405,.116,0,.362,.058,d,steel,7)
   for(const a of [-1,1]){
    setze(a*1.46,.157,0,1.4,.02,.14,gelb,12)
    setze(0,.146,a*1.52,w,.039,.11,gelb,12)
    setze(0,0,a*1.69,w,.28,.09,red)
   }
  }
  const schutt=n
  for(let j=-3;j<=3;j++){
   const u=art==='rohr'||art==='leuchte'?.17*j:w*j/8
   setze(u,boden-y+.06+.019*(j%3),(j%3)*.17,Math.min(1,.27+w/10),.1,.22+(j+3)*.04,j%2?slate:charcoal,6,j*.82)
  }
  if(art==='rohr'){
   wasser=n
   for(let j=0;j<9;j++)setze(.26*Math.cos(j*5),0,.32*Math.sin(j*5),.035,.38,.035,0x9dd5db,12)
  }
  teile.push({id:b.damageId,beginn,licht,schutt,wasser,ende:n,zustand:null,stock:Math.floor(y/4),bit:x<0?1:2})
 }
 k.end()
 let ursprung
 return (s,opt)=>{
  const m=gruppe.children[0]
  if(!m)return
  const daten=m.instanceMatrix.array
  ursprung??=daten.slice()
  const lampen=k.uniforms.hofEtagen.value.set(0,0,0)
  const strom=!wetterlage(s.hof).ausfall
  let neu=false
  for(const b of teile){
   const schaden=s.damage[b.id]
   const t=schaden?.level?(opt.motion||schaden.geborgen?60:s.t-schaden.at):-1
   const aktiv=t>=0&&t<(b.wasser>=0?10:.66)
   const bild=t>=0?2:b.licht>=0&&(!strom||schaden&&!opt.flash&&Math.sin(s.t*34)>0)?1:0
   if(b.licht>=0&&!bild)lampen.setComponent(b.stock,lampen.getComponent(b.stock)+b.bit)
   if(!aktiv&&b.zustand===bild)continue
   b.zustand=aktiv?null:bild;neu=true
   for(let i=b.beginn;i<b.ende;i++){
    const j=i*16,tropfen=b.wasser>=0&&i>=b.wasser
    if(i===b.licht&&bild===1||bild<2&&i>=b.schutt||bild===2&&i<b.schutt||tropfen&&!aktiv){
     daten.fill(0,j,j+12)
     continue
    }
    daten.set(ursprung.subarray(j,j+16),j)
    if(tropfen)daten[j+13]-=3.38*((t*1.7+i*.73)%1)
    else if(bild===2&&t<.66)daten[j+13]+=Math.sin(Math.PI*t/.66)*(.44+.19*(i%4))
   }
  }
  if(neu)m.instanceMatrix.needsUpdate=true
 }
}
