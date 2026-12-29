// Infrastrukturdienste suchen nur zu ihrem eigenen Puls einen Empfänger.
// Keine Referenz auf Soldaten oder Einsatzfahrzeuge im Pausenstand ablegen.
import {aktiv85} from './werkhof-posten85.js'
import {vorrat86,puffern88,grad86} from './werkhof-posten86.js'
import {posten88,klang88} from './werkhof-posten88.js'
import {ort87} from './werkhof-abwehr87.js'
import {module82,deckungNeu} from './werkhof-basis82.js'
import {active} from './combat.js'
import {len,clear,sound,vec} from './space.js'
const zuletzt=new WeakMap()
export const vorgang88=b=>zuletzt.get(b)
const oben=(p,a=1.05)=>({x:p.x,y:p.y+a,z:p.z})
export function dienst88(s,b,emit){
 const h=s.hof,m=posten88[b.art],grad=grad86(b)
 const melden=ziel=>{
  zuletzt.set(b,{ab:h.zeit,ziel:oben(ziel)})
  if(!m.höhe)b.rest--
  b.zeit=m.takt
  sound(emit,klang88(b.art),b)
 }
 const turm=b.art==='wachtturm'
 if(turm||b.art==='drohnenhangar'){
  const p=oben(b,turm?3.32:1.2)
  let ziel
  for(const e of [...s.enemies,...h.wagen]){
   if(e.front?e.hp<=0:!active(s,e))continue
   if(len(p,e)>m.radius||turm&&!clear(s,p,oben(e),.03,false,e.front?e.id:null))continue
   e.markiert83=h.zeit+m.takt+1.3+grad
   if(turm&&e.auftrag){e.stun=Math.max(e.stun||0,s.t+.5+grad*.1);e.sabotage=0}
   ziel??=e
  }
  return ziel&&melden(ziel)
 }
 if(b.art==='unterstand'){
  const v=vec(b.grundwinkel||0)
  for(const e of h.soldaten87||[]){
   if(e.hp<=0||len(e,b)>m.radius||e.mag>=e.magMax&&e.hp>=e.maxHp)continue
   if(v.x*(e.x-b.x)+v.z*(e.z-b.z)>0)continue
   e.hp=Math.min(e.maxHp,e.hp+19+grad*7)
   e.mag=e.magMax
   return melden(e)
  }
  return
 }
 const feld=b.revier85??4,strom=b.art==='umspann',depot=b.art==='fahrzeugdepot'
 if(strom&&!h.dunkel83&&!(h.netzAus88&1<<feld)){b.zeit=.8;return}
 let ziel,minimum=1
 for(const q of h.versorgung.bauten){
  if(q===b||!aktiv85(h,q))continue
  const a=ort87(q),typ=module82[q.art]
  if(len(a,b)>m.radius)continue
  if(strom){
   if((q.revier85??4)===feld&&typ.strom&&q.rest){puffern88(h,q);ziel=q}
   continue
  }
  if(depot?!typ.mobil:!typ.mobil&&!typ.höhe)continue
  const wert=depot||typ.höhe?q.rest/vorrat86(q):a.hp/a.max
  if(!(wert<minimum))continue
  ziel=q;minimum=wert
 }
 if(!ziel)return
 const p=ort87(ziel)
 if(depot)ziel.rest=Math.min(vorrat86(ziel),ziel.rest+Math.ceil(vorrat86(ziel)*(.33+.08*grad)))
 else if(!strom){
  if(module82[ziel.art].höhe){
   // Eine zerstörte Wand darf nicht im Spieler oder im Trupp aufsteigen.
   if(!ziel.rest&&[s.p,...h.soldaten87||[],...s.enemies,...h.wagen].some(e=>e.hp>0&&len(e,ziel)<2.65))return
   const neu=!ziel.rest
   ziel.rest=Math.min(vorrat86(ziel),ziel.rest+315+grad*90)
   if(neu)deckungNeu(h)
  }else p.hp=Math.min(p.max,p.hp+520+grad*120)
 }
 melden(p)
}
