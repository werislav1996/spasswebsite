import {stadtbild86} from './werkhof-stadtbild86.js'
import {feldbild86} from './werkhof-feldbild86.js'
import {versorgungsbild85} from './werkhof-bild85.js'
import {werkhof} from './werkhof-plan.js'
import {hallen84,gang84} from './werkhof-fabrik84.js'
import {bezirke84,imBesitz} from './werkhof-bezirke84.js'
import {slate,steel,paper,white,red,black,petrol,charcoal} from './world-ink.js'

const gelb=0xffbd41,mint=0x69ffbe,P=Math.PI
export function quartierbild84(k){
 const {box,flat,cyl,sign,begin,end}=k
 for(const {x,z,name,farbe} of hallen84){
  for(const a of [-1,1]){
   sign(name,x,3.43,z+a*5.041,3.9,.67,a>0?0:P,white,farbe,0,0,55)
   for(const y of [0,4]){
    for(const j of [-1,1]){
     box(x+j*1.51,y+1.46,z+a*4.94,.12,2.92,.25,gelb,12)
     flat(x+j*1.25,y+.041,z+a*2,.09,5.87,gelb,12)
    }
    box(x,y+3.61,z+a*.86,2.68,.072,.27,paper,12)
   }
   for(let i=0;i<4;i++){
    box(x+a*3.3,.93,z+1.25+i*.35,2.18,.13,.12,steel,7)
    cyl(x+a*3.27,1.83,z+1.55+i*.22,.4,.26,.4,black)
   }
   sign(a>0?'02   /   DACH   ←':'01   /   STEG   →',x,a>0?4.034:.04,z,4,.9,a>0?P:0,white,farbe,0,-P/2)
  }
 }
 for(const [l,r,a,b] of gang84){
  const x=(l+r)/2,z=(a+b)/2,quer=r-l>b-a
  for(const j of [-1,1])flat(x+(quer?0:j*1.52),-3.17,z+(quer?j*1.52:0),quer?r-l:.097,quer?.097:b-a,gelb,12)
  for(let i=0;i<Math.max(r-l,b-a);i+=6){
   const u=quer?l+i+1:x,v=quer?z:a+i+1
   box(u,-.56,v,quer?.24:1.93,.12,quer?1.93:.24,paper,12)
  }
 }
 for(const [x,z,text,a] of [[15,7,'←  HQ     /     OST  →',0],[26,1,'↑    KANAL',0],[37,-9,'←  HQ     /     OST  →',0],[48,-12,'↑    WERKHOF',0],[57,-9,'←  HQ     /     OST  →',0]]){
  sign(text,x,-3.16,z,3.48,.68,a,white,petrol,0,-P/2)
 }
 const stadt=stadtbild86(k)
 const feld=feldbild86(k)
 const schaechte=versorgungsbild85(k)
 const zeichen=[]
 for(const r of bezirke84){
  for(const i of [-1,1]){
   flat(r.x,-.002+.055,r.z+i*2.15,4.43,.125,gelb,12)
   flat(r.x+i*2.15,.054,r.z,.125,4.3,gelb,12)
   sign(r.k+'   /   '+r.name.toUpperCase(),r.x,1.16,r.z+i*.16,2,.37,i>0?0:P,paper,black,0,0,46)
  }
  box(r.x,.74,r.z,.18,1.46,.16,steel)
  const marker=[]
  for(const c of [gelb,mint,red]){
   const g=begin()
   box(0,0,0,.446,.446,.446,c,12,0,0,.785)
   box(0,-.51,0,.84,.083,.083,c,12)
   end()
   g.position.set(r.x,2.31,r.z);marker.push(g)
  }
  zeichen.push(marker)
 }
 // Eine gemeinsame Charge. Jeder Träger hat eine eigene Bruchzeit.
 const g=begin(),bruch=[]
 g.name='Werkhof · Presswerk und Zoll'
 let n=0
 for(const b of werkhof.solids)if(b.fabrik84){
  const {x,y,z,w,h,d}=b,von=n
  // Tragende Riegel, Dachflächen und Türen gehören zur selben
  // Instanzgruppe wie ihre Trümmer. Beim Reparieren kehren sie zurück.
  const teil=(...args)=>{box(...args);n++}
  if(b.typ88!=='gitter')teil(x,b.typ88==='strasse'?y+.041:y,z,w,h,d,b.ton84||slate,6)
  if(b.typ88==='strasse'){
   const quer=w>d
   for(let i=-3;i<=3;i++)teil(x+(quer?i*.84:0),.045,z+(quer?0:i*.84),quer?.11:w,.02,quer?d:.11,steel,6)
   for(const a of [-1,1])teil(x+(quer?0:2.16*a),.059,z+(quer?2.16*a:0),quer?w:.19,.019,quer?.19:d,gelb,12)
  }else if(b.typ88==='netz'){
   teil(x,y+.1,z,1.25,1.52,1.12,charcoal,6)
   for(const a of [-1,1]){
    teil(x,y+.61,z+a*.58,.8,.17,.06,gelb,12)
    for(let i=0;i<5;i++)teil(x,y-.42+.14*i,z+a*.58,.93,.06,.1,slate,6)
   }
   teil(x,y+1,z,1.52,.13,1.22,steel,6)
  }else if(b.typ88==='gitter'){
   for(let i=0;i<=8;i++)teil(x+w*(i/8-.5),y,z,.071,h,.1,steel,6)
   for(const a of [-1,1])teil(x,y+a*.93,z,w,.1,.14,slate,6)
  }else if(b.typ88==='dach'||b.typ88==='riegel'){
   for(const a of [-1,1])teil(x+w*a*.45,y,z,.2,h+.013,d,slate,6)
  }else if(b.typ88==='feld'||b.typ88==='wand'){
   if(b.typ88==='feld')for(let i=-1;i<=1;i++)teil(x+i*.91,y,z,.061,h,d+.04,steel,6)
   teil(x,y+.21,z,w,.1,d+.05,b.typ88==='feld'?gelb:slate,6)
  }else if(b.stufe84){box(x,y+h*.5-.006,z,.078,.021,2.42,gelb,12);n++}
  else if(b.steg86){
   const quer=w>=d,rand=Math.min(w,d)*.5-.1
   for(const a of [-1,1]){
    box(x+(quer?0:a*rand),y+.3,z+(quer?a*rand:0),quer?w:.076,.32,quer?.076:d,gelb,6);n++
   }
  }else if(b.saeule86){
   box(x,y+.36,z,.81,.45,.8,black,6);n++
   box(x,y+.84,z,.86,.08,.86,gelb,12);n++
  }else if(b.floor){
   for(const a of [-1,1]){
    box(x,y+.31,z+a*1.51,w,.37,.08,red,6);n++
    for(let i=0;i<5;i++){box(x+(i-2)*2,y+.012,z+a*1.09,.86,.31,.19,gelb,12);n++}
   }
  }else{
   for(let j=0;j<6;j++){box(x+(j-2.5)*.73,y,z,.078,h,d+.1,steel,6);n++}
   box(x,y,z,w,.17,d+.09,b.leitung84?gelb:slate,6);n++
  }
  // Ein Prüfpunkt je Treppenlauf statt je Stufe. Die zugehörigen
  // Quader liegen direkt hintereinander im Instanzpuffer.
  const vor=bruch.at(-1)
  if(vor?.id===b.damageId)vor.bis=n
  else bruch.push({von,bis:n,id:b.damageId,ziel:b.stufe84||b.typ88==='dach'?Math.floor((y+h/2-.01)/4)*4:b.floor?0:Math.floor(y/4)*4})
 }
 end()
 // Rangierzug mit zwei verschiedenen Wagen und einem pendelnden Laufkran.
 for(let i=0;i<39;i++)box(-61+i*1.25,.038,-80,.22,.07,3.62,charcoal)
 for(const a of [-1,1])box(-37,.101,-80+a,50,.12,.12,steel)
 const zug=begin()
 for(const a of [-1,1]){
  box(a*4.45,1.95,0,8.72,2.91,3.25,a>0?red:petrol,6)
  box(a*4.45,.63,0,8.9,.37,3.39,slate,6)
  box(a*4.45,3.29,0,8.85,.19,3.39,steel,6)
  for(const j of [-1,1]){
   for(const dx of [1.6,6.85])cyl(a*dx,.52,j*1.51,.86,.38,.86,black,6,P/2)
   box(a*4.45,1.48,j*1.65,8.74,.21,.12,paper,6)
   box(6.86,2.45,j*1.63,2.55,.97,.08,0x20455c,8)
   for(let i=0;i<10;i++)box(-8.52+.82*i,2.37,j*1.63,.106,1.28,.1,steel)
   box(a*8.88,1.15,j*1.16,.19,.25,.42,a>0?paper:red,12)
  }
 }
 end()
 const container=begin()
 box(0,1.27,0,2.32,2.54,5.68,petrol,6)
 for(let i=0;i<12;i++)box(0,1.27,-2.64+i*.48,2.4,2.43,.07,steel)
 for(const i of [-1,1])box(0,1.22,i*2.84,2.36,.43,.035,gelb)
 end()
 const seile=begin()
 for(const j of [-1,1])for(const a of [-1,1])box(a*1.08,.5,j*2.38,.071,1,.071,black)
 end()
 const katze=begin();box(0,0,0,2.91,.35,5.16,gelb,6);end()
 let vorlage,vorher
 return (s,opt)=>{
  const h=s.hof,m=g.children[0]
  schaechte(h);feld(s,opt);stadt(h,opt)
  if(m){
   const daten=m.instanceMatrix.array
   vorlage??=daten.slice()
   let neu=false
   for(const t of bruch){
    const q=s.damage[t.id],zeit=q?.level?(opt.motion||q.geborgen?2:Math.max(0,s.t-q.at)):-1
    const p=zeit<0?0:Math.min(1,zeit/.84)
    if(vorher===h&&t.p===p)continue
    t.p=p;neu=true
    for(let j=16*t.von;j<t.bis*16;j+=16){
     daten.set(vorlage.subarray(j,j+16),j)
     if(!p)continue
     for(let l=0;l<12;l++)daten[j+l]*=1-p*.81
     daten[j+13]=Math.max(t.ziel+.16,vorlage[j+13]-(vorlage[j+13]-t.ziel)*p*p)
     daten[j+12]+=Math.sin(j)*p*1.81;daten[j+14]+=Math.cos(j)*p*1.22
    }
   }
   if(neu)m.instanceMatrix.needsUpdate=true
   vorher=h
  }
  for(const r of bezirke84){
   const n=h.druck84?.[r.id]?2:imBesitz(h,r)?1:0
   zeichen[r.id].forEach((q,i)=>{q.visible=i===n;if(q.visible)q.rotation.y=opt.motion?.7:h.zeit*.96})
  }
  if(!h.mobil84)return
  const [v,c]=h.mobil84
  zug.position.set(v.x,0,v.z);container.position.set(c.x,c.low,c.z)
  seile.position.set(c.x,c.high,c.z);seile.scale.y=9.11-c.high
  katze.position.set(c.x,9.12,c.z)
 }
}
