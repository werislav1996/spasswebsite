import {bauplan,bauen,module82} from './werkhof-basis82.js'
import {ort87} from './werkhof-abwehr87.js'
import {halle88,sani88} from './werkhof-hqbau84.js'
import {strom86,vorrat86} from './werkhof-posten86.js'
import {sound,len} from './space.js'

// Die Garagenbuchten sind gewöhnliche Bauplätze. Auch alte Spielstände
// mit einem Posten im Südteil behalten sämtliche bezahlten Stellungen.
const buchten=[4,8].map(x=>({x,y:0,z:17,yaw:Math.PI}))
export function ausfahrt88(s,art,emit){
 if(s.hof.maxHp<100000||!module82[art]?.mobil)return {sperre:'Fahrzeughalle ab HQ 16'}
 let plan
 for(const p of buchten){
  plan=bauplan(s,art,p)
  if(plan.sperre)continue
  if(emit&&bauen(s,art,p))sound(emit,'hofWagenhalle88',halle88)
  return plan
 }
 if(plan.sperre==='Zu nahe am Nachbarposten')plan.sperre='Beide Stellplätze belegt'
 return plan
}

export function haustechnik88(s,emit){
 const h=s.hof
 if(h.maxHp<100000)return
 const alarm=!!(h.dunkel83||h.netzAus88&16||h.hp<h.maxHp*.35)
 if(alarm&&!h.notlicht88)sound(emit,'hofNotlicht88',sani88)
 h.notlicht88=alarm
 if(h.plan?.blockade88)return
 if(strom86(h,sani88)){
  for(const e of h.soldaten87||[]){
   if(e.hp>=e.maxHp||e.hp<=0||len(e,sani88)>3.4)continue
   e.hp=Math.min(e.maxHp,e.hp+26);h.behandlung88=h.zeit
   sound(emit,'hofSanitaet88',sani88)
   break
  }
 }
 if(h.crew88>h.zeit||!strom86(h,halle88))return
 h.crew88=h.zeit+(h.maxHp>=180000?3:7)
 let besuch,wert=1
 for(const b of h.versorgung.bauten||[]){
  if(b.revier85!=null||!module82[b.art].mobil)continue
  const p=ort87(b)
  if(!p.max||p.hp>=p.max)continue
  if(p.hp/p.max<wert){wert=p.hp/p.max;besuch=p}
 }
 if(besuch){
  besuch.hp=Math.min(besuch.max,besuch.hp+(h.maxHp>=180000?520:260))
  h.reparatur88={ab:h.zeit,x:besuch.x,y:besuch.y,z:besuch.z}
  sound(emit,'hofFlicken87',besuch)
 }
 if(h.maxHp<135000||!strom86(h,{y:36.26}))return
 let n=0
 for(const b of h.versorgung.bauten||[]){
  const m=module82[b.art]
  if(b.revier85!=null||m.höhe||!m.schaden||b.rest>=vorrat86(b))continue
  b.rest=Math.min(vorrat86(b),b.rest+Math.ceil(vorrat86(b)*.12))
  if(++n===8)break
 }
 if(n){h.lieferung88=h.zeit;sound(emit,'hofAufzug88',halle88)}
}
