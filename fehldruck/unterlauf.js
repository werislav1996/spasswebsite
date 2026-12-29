import {loadName,loadTypes} from './munition.js'
// Patronen gehören entweder dem gemeinsamen Vorrat oder genau einem Exemplar.
// Umschalter und Ladezeitleiste laufen wie der Hauptverschluss auf der Spieluhr.
export const moduleNamen={werfer:'Werfer',repetier:'Repetierer',automatik:'Automatikschrot',flamme:'Flammenwerfer'}
export const unterKapazität={werfer:1,repetier:3,automatik:4,flamme:24}
export const fach=g=>g.support==='werfer'?'granaten':g.support==='flamme'?'gel':'schrot'
export const modul=g=>Object.hasOwn(moduleNamen,g?.support)
export const unterTypen=g=>modul(g)?loadTypes(g.support):[]
export const unterName=(g,k)=>k?loadName(g.support,k):'Leer'
// Pro Unterlaufkaliber ein gemeinsamer Vorrat. Die alten Felder werden
// bei der nächsten Buchung zusammengeführt, ohne nachzufüllen.
export const summeUnterlauf=bestand=>Object.values(bestand??{}).reduce((n,v)=>n+v,0)
export const unterVorrat=(w,g)=>summeUnterlauf(w.underStock?.[fach(g)])
function buchen(bestand,delta){
 const n=summeUnterlauf(bestand)+delta
 for(const key in bestand)bestand[key]=key==='normal'?n:0
}
export const ausgabe=(übung=false)=>({
 gel:{normal:übung?96:48},
 granaten:{normal:übung?12:5,flash:0,gas:0,fire:0},
 schrot:{normal:übung?30:14,slug:0,dragon:0,explosive:0}
})
export const neuesModul=()=>({active:false,rounds:[],selected:'normal',spent:false,pump:null,ready:0})
export function unterStatus(w,g=w.slots[w.slot]){
 const u=g.under
 if(!u)return ''
 const k=u.rounds[0]??u.selected
 return moduleNamen[g.support]+' · '+unterName(g,k)+' · '+u.rounds.length+' / '+unterVorrat(w,g,k)
}
export function unterWechsel(w,t=Infinity){
 const g=w.slots[w.slot]
 return !!g?.under&&!w.install&&!w.reload&&!w.outgoing&&!w.switchUnder&&!w.mode&&!w.contact&&!w.swing&&
   !w.inspect&&g.under.pump===null&&t+1e-7>=Math.max(w.ready,w.lowerUntil??0)
}
export function unterWahl(w,k){
 const g=w.slots[w.slot]
 if(!g.under||!unterTypen(g).includes(k)||w.install||w.switchUnder||w.reload)return false
 g.under.selected=k
 return true
}
// Ohne w (z. B. Katalog) niemals eine Ladung aus dem Nichts anlegen.
export function unterPlan(g,gun,w){
 if(gun.support===g.support){
  if(g.under)gun.under=structuredClone(g.under)
  return {}
 }
 const stock=w&&structuredClone(w.underStock)
 if(g.under&&stock)buchen(stock[fach(g)],g.under.rounds.length)
 delete gun.under
 if(modul(gun)){
  gun.under=neuesModul()
  if(gun.support==='werfer'&&summeUnterlauf(stock?.granaten)){
   buchen(stock.granaten,-1)
   gun.under.rounds.push('normal')
  }
  if(gun.support==='flamme'&&stock?.gel.normal>0){
   const n=Math.min(stock.gel.normal,unterKapazität.flamme)
   stock.gel.normal-=n
   gun.under.rounds=Array(n).fill('normal')
  }
 }
 return stock?{stock}:{}
}
export function übungsVorrat(w){
 const g=w.slots[w.slot]
 if(!g.under||w.reload||w.install)return
 const f=fach(g)
 if(unterVorrat(w,g)||g.under.rounds.length)return
 const gebunden=[...w.slots,...Object.values(w.rack||{})].reduce((n,q)=>
  n+(q?.under&&fach(q)===f?q.under.rounds.length:0),0)
 buchen(w.underStock[f],Math.max(0,summeUnterlauf(ausgabe(true)[f])-gebunden))
}
// Eine unterbrochene Pumpe wird erst mit der wieder verfügbaren Hand fortgesetzt.
// Die bereits ausgeworfene Hülse bleibt ausgeworfen.
export function unterPause(g,t){
 const u=g?.under
 if(u?.pump!=null&&u.pause===undefined)u.pause=Math.min(u.ready,t)
}
export function unterFortsetzen(g,t){
 const u=g?.under
 if(u?.pause===undefined)return
 u.pump+=t-u.pause
 u.ready=u.pump+.52
 delete u.pause
}
const sound=(id,time,action,extra={})=>({type:'mechanic',hand:'R',id,time,action,...extra})
export function schalte(w,g,t,i,emit,reset){
 if(w.triggerLock&&!i.fire&&!i.pressed)delete w.triggerLock
 if(i.under&&!i.cancel&&!i.inputLocked&&unterWechsel(w,t)){
  reset(w)
  w.switchUnder={start:t,duration:.30,to:!g.under.active}
  w.ready=t+.30
 }
 const a=w.switchUnder
 if(!a)return false
 if(i.fire||i.pressed)w.triggerLock=true
 if(t+1e-7>=a.start+a.duration*.5&&g.under.active!==a.to){
  g.under.active=a.to
  w.pulses.length=0
  emit(sound(g.support,a.start+a.duration*.5,'underSwitch'))
 }
 if(t+1e-7>=a.start+a.duration)delete w.switchUnder
 return true
}
export function ladeUnterlauf(w,g,t){
 const u=g.under,load=u.selected,old=u.rounds.slice(),wasEmpty=!old.length
 const swap=!wasEmpty&&(g.support==='repetier'?old[0]!==load:old.some(k=>k!==load))
 const cap=unterKapazität[g.support],einzeln=g.support==='repetier'
 const platz=swap&&!einzeln?cap:Math.max(+swap,cap-old.length)
 const frei=unterVorrat(w,g)
 const count=einzeln?Math.max(+swap,Math.min(platz,frei)):Math.min(platz,frei+(swap?old.length:0))
 if(!count)return
 const marks=[]
 let duration
 if(einzeln){
  duration=.25+count*.5+(wasEmpty?.38:.23)
  marks.push([.12,'underOpen'])
  for(let n=1;n<=count;n++)marks.push([.25+n*.5,'underInsert'])
  marks.push([duration-.09,'underClose'])
 }else{
  const granate=g.support==='werfer'
  duration=granate?1.78:g.support==='flamme'?1.92:wasEmpty?1.65:1.46
  marks.push([duration*.16,'underOpen'],[duration*(granate?.34:.29),'out'],
   [duration*(granate?.70:.69),granate?'underInsert':'underMag'],[duration*.85,'underClose'])
 }
 marks.push([duration,'ready'])
 w.reload={kind:'under',id:g.id,start:t,duration,old,load,wasEmpty,empty:wasEmpty,spent:u.spent,swap,count,inserted:0,marks,at:0,
  stock:{...w.underStock[fach(g)]}}
}
export function unterLaden(w,g,t,emit){
 const r=w.reload,u=g.under,stock=w.underStock[fach(g)]
 while(r.at<r.marks.length&&r.start+r.marks[r.at][0]<=t+1e-7){
  const [offset,action]=r.marks[r.at++],time=r.start+offset
  if(action==='ready'){w.reload=null;return}
  if(action==='out'){
   if(u.spent){
    emit(sound(g.support,time,'eject',{type:'case',load:u.caseLoad}))
    u.spent=false;delete u.caseLoad
   }
   continue
  }
  if(action==='underInsert'||action==='underMag'){
   const n=action==='underMag'?r.count:1
   const list=u.rounds
   const vorher=list.length
   if(r.swap&&g.support!=='repetier')list.length=0
   else if(list.length===unterKapazität[g.support]||!summeUnterlauf(stock))list.shift()
   buchen(stock,vorher-list.length-n)
   list.unshift(...Array(n).fill(r.load))
   r.inserted+=n
  }
  emit(sound(g.support,time,action,{load:r.load}))
 }
}
export function unterMechanik(w,g,t,i,dt,run,blocked,fire,emit){
 const u=g.under,id=g.support,auto=id==='automatik'||id==='flamme',press=!!i.pressed||i.fire&&!w.held
 if(u.pause!==undefined){
  if(w.outgoing||t<w.ready){w.held=!!i.fire;return}
  unterFortsetzen(g,t)
 }
 const gehalten=w.held
 w.held=!!i.fire
 if(!i.fire)w.dry=false
 if(u.pump!==null){
  if(t+1e-7>=u.pump+.26&&u.spent){
   emit(sound(id,u.pump+.26,'underPump'))
   emit(sound(id,u.pump+.26,'eject',{type:'case',load:u.caseLoad}))
   u.spent=false;delete u.caseLoad
  }
  if(t+1e-7>=u.pump+.52)u.pump=null
 }
 if(w.reload){
  unterLaden(w,g,t,emit)
  if(w.reload&&id==='repetier'&&press&&u.rounds.length){
   // Die letzte bestätigte Übergabe bleibt bestehen. Die Hand schliesst vor dem Schuss.
   w.reload=null;w.ready=t+.19;w.buffer=w.ready+.03
   emit(sound(id,t,'underClose'))
  }
  return
 }
 if(i.reload)w.queuedReload=true
 const frei=Math.max(w.ready,u.ready,w.lowerUntil??0)
 if(t+1e-7<frei||u.pump!==null||i.inputLocked||i.cancel||w.outgoing)return
 if(w.queuedReload){
  w.queuedReload=false;w.buffer=-1
  ladeUnterlauf(w,g,t)
  if(!w.reload&&!unterVorrat(w,g))emit({type:'hint',text:unterName(g,u.selected)+' · Kein Vorrat'})
  return
 }
 if(run||i.alt||!(press||auto&&i.fire||w.buffer>=t))return
 w.buffer=-1
 if(!u.rounds.length||blocked()){
  if(!w.dry){
   if(!u.rounds.length)emit(sound(id,t,'empty',{type:'dry'}))
   emit({type:'hint',text:u.rounds.length?'Unterlauf versperrt':unterVorrat(w,g)?'Leer · Nachladen':'Kein Vorrat'})
  }
  w.dry=true;return
 }
 fire(auto&&gehalten&&t-frei<=dt+1e-7?Math.min(t,frei):t)
}
