import {vorrat86,strom86,geschuetz86} from './werkhof-posten86.js'
import {routen} from './werkhof-wege81.js'
import {schaechte85} from './werkhof-trassen85.js'
import {leitern86} from './werkhof-stadt86.js'
import {bezirke84,imBesitz} from './werkhof-felder85.js'
import {lift84} from './werkhof-hqbau84.js'
import {sound,clamp,dist} from './space.js'
import {richtungen} from './werkhof-wellen.js'

// Ein zweiter Verlust derselben Stellung löst innerhalb einer Welle
// keine endlosen Nachrücker aus. Sie zählen von Beginn an zur Restzahl.
export function besetzen86(s,r,emit){
 const h=s.hof
 if(h.phase!=='welle')return
 if(h.reserve86?.welle!==h.welle)h.reserve86={welle:h.welle,gerufen:0}
 const q=h.reserve86
 if(q.gerufen&1<<r.id)return
 q.gerufen|=1<<r.id
 for(let i=0;i<2;i++)h.nach.push({id:i?'escort':'patrol',front:richtungen[r.id],ab:h.zeit+2+i,
  besatz86:r.id,weg:0,platz:i,sabotage:false})
 sound(emit,'hofRueckhalt86')
}

// Angriffsziel beim Welleneintritt bewerten. Die Vorwarnung nennt die
// richtigen Fronten, der Trupp nimmt die schwächere der offenen Flanken.
export function einsatz86(h){
 if(!h.reviere84||h.welle<29||[29,60,100].includes(h.welle))return
 const werte=[0,0,0,0]
 for(const b of h.versorgung.bauten||[]){
  if(b.revier85==null||!b.rest||b.offen84||b.ausBis83>h.zeit||!strom86(h,b))continue
  werte[b.revier85]+=b.rest/vorrat86(b)*(geschuetz86.has(b.art)?2:1)*(1+.25*((b.stufe86||1)-1))
 }
 for(const b of h.soldaten87||[])if(b.hp)for(const r of bezirke84)if(dist(b,r)<18)werte[r.id]+=b.hp/b.maxHp
 const ziele=bezirke84.filter(r=>imBesitz(h,r)&&h.plan.fronten.includes(richtungen[r.id]))
 const wechsel=r=>(r.id+h.welle+h.seed)%4
 ziele.sort((a,b)=>werte[a.id]-werte[b.id]||wechsel(a)-wechsel(b))
 h.plan.feldziele86=ziele.map(r=>richtungen[r.id])
}
export function stoerimpuls86(s,emit){
 const h=s.hof
 if(h.welle!==48||h.impuls86>h.zeit)return
 // Der Störimpuls endet mit dem letzten mobilen Sender.
 const sender=s.enemies.find(e=>e.hp>0&&!e.escaped&&['elektroniker','stoersender'].includes(e.typ)&&
  !(e.stun>s.t)&&dist(e,{x:0,z:7})<70)
 if(!sender)return
 h.impuls86=h.zeit+11
 h.stoerung=h.zeit+2.8
 if(h.luft)h.luft.stoerung=h.stoerung
 h.meldung='Störimpuls · '+sender.front;h.warnBis=h.zeit+2
 sound(emit,'hofStoerrer86')
}
// Die letzten Meter durch das HQ führen an den beiden Kellertoren
// vorbei. Die normale Wegbehandlung öffnet oder belagert sie.
const innen=[[lift84.x,lift84.z,-3.2]]
const west=[[-40,2],[-9,2],[-2.7,2]]
const gänge={
 Nord:[[-40,-65],...west],
 West:[[-40,-19],[-26,-19],[-14,-19],[-14,2],[-9,2],[-2.7,2]],
 Süd:west,
 Ost:[[67,-19],[48,-19],[48,-9],[26,-9],[26,7],[9,7],[-2.7,7]]
}
const anlauf=(front,q)=>[...routen[front][0].slice(0,2),[q.x,q.z]]
const weiter=(e,phase,weg)=>{
 e.route86=phase
 e.umweg=weg;e.etappe=0;e.route=[];e.neu=0;e.fest=0
}
export function marsch86(s,e,a){
 const i=richtungen.indexOf(e.front)
 if(a.gang86||a.besatz86!=null){
  e.dach=e.aussen=e.flankendach=false
  weiter(e,a.gang86?'schacht':'besatzung',anlauf(e.front,schaechte85[i]))
 }else if(a.aussicht86){
  const west=e.front==='West',q=e.leiter86=leitern86[west?1:6]
  e.dach=e.aussen=e.flankendach=false
  weiter(e,'leiter',[...routen[e.front][0].slice(0,3),[q.x,-16],[q.x,q.z]])
 }
}
function fahrt(s,e,emit,ziel,klang){
 const h=s.hof
 const f=e.hang83={start:s.t,x:e.x,von:e.y,z:e.z,bis:ziel,dauer:1.13+Math.abs(ziel.y-e.y)*.2,
  einstieg84:true,ortsfest86:true,y:klang==='hofLift84'?0:Math.abs(ziel.y-e.y)}
 e.yaw=e.leiter86?-e.leiter86.a*Math.PI/2:0
 delete e.gang
 e.walk=e.wind=0;e.visible=false
 if(klang==='hofKanal86'){
  h.meldung='Schachtalarm · '+e.front+' → Keller';h.warnBis=h.zeit+2
  ;(h.schacht86??=[])[richtungen.indexOf(e.front)]={ab:h.zeit,dauer:f.dauer}
 }
 sound(emit,klang,e)
}
export function umstieg86(s,e,emit){
 const h=s.hof,i=richtungen.indexOf(e.front),q=e.leiter86
 e.probe=s.t+3
 switch(e.route86){
  case 'schacht':
   fahrt(s,e,emit,{...schaechte85[i],y:-3.2},'hofKanal86')
   weiter(e,'keller',[...gänge[e.front].map(([x,z])=>[x,z,-3.2]),...innen])
   break
  case 'keller':
   fahrt(s,e,emit,{...lift84,y:0},'hofLift84')
   weiter(e,null,[[-6,12],[-6,7]])
   break
  case 'leiter':
   fahrt(s,e,emit,{x:q.oben,y:q.y,z:q.z},'hofStiege86')
   weiter(e,'ausblick',[[q.oben,q.z+1.8,q.y]])
   break
  case 'ausblick':
   e.halt86??=s.t+9
   if(s.t<e.halt86){e.walk=0;break}
   weiter(e,'abseilen',[[q.oben,q.z,q.y]])
   break
  case 'abseilen':
   fahrt(s,e,emit,{x:q.x,y:0,z:q.z},'hofStiege86')
   weiter(e,null,[[q.x,-16],...routen[e.front][0].slice(3)])
   break
  case 'besatzung':
   e.halt86??=s.t+7
   if(h.besetzt86&1<<i&&s.t<e.halt86){e.walk=0;break}
   weiter(e,null,routen[e.front][0].slice(2))
   break
 }
}
export function versatz86(s,e,dt){
 const f=e.hang83,t=clamp((s.t-f.start)/f.dauer),u=t*t*(3-2*t),q=f.bis
 // Bei einem Treffer an der Fassade auf den Fuss der Leiter fallen.
 if(e.leiter86&&(!e.hp||e.burn||e.stun>s.t||f.fall)){
  f.fall=true;f.tempo=(f.tempo||0)+dt*9.81
  e.y=Math.max(0,e.y-f.tempo*dt);e.x=e.leiter86.x
  if(e.y<=0){
   delete e.hang83
   weiter(e,null,[[e.x,-16],...routen[e.front][0].slice(3)])
  }
  return
 }
 const x=e.leiter86?f.von===0?clamp((t-.81)/.19):clamp(t/.19):u
 e.x=f.x+(q.x-f.x)*x;e.z=f.z+(q.z-f.z)*u;e.y=f.von+(q.y-f.von)*u
 e.walk=0;e.probe=s.t+3;e.raise=s.t
 if(t>=1){delete e.hang83;delete e.gang}
}
