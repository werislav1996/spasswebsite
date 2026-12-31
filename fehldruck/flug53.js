// Luftaufträge laufen in der Weltzeit weiter, auch bei ausgeblendeter
// Kamera. Die Kamera selbst erzeugt weder Treffer noch Nachschub.
import {add,angle,clamp,clear,dist,eyes,face,len,smokeFree,sound,stand,vec,wall} from './space.js'
import {floorAt} from './layout.js'
import {aktiv} from './schwer.js'
import {vorOrt} from './swiss-fahrzeugrahmen.js'
import {freieReserve,nachtrag,GUNS} from './weapons.js'

export const auftraege53={
 punkt:{name:'Präzision',dauer:2.15},
 heli:{name:'Helikopter',dauer:12},
 ac:{name:'AC-130',dauer:13},
 predator:{name:'Predator',dauer:5},
 spion:{name:'Aufklärung',dauer:7},
 kiste:{name:'Versorgungsabwurf',dauer:6}
}
const hinweis=(emit,text)=>emit({type:'hint',text,duration:1.8})
const ort=({x,y,z})=>({x,y,z})
const hoch=(p,y)=>({x:p.x,y:p.y+y,z:p.z})
const tel=(a,b)=>{const k=1/(len(a,b)||1);return {x:(b.x-a.x)*k,y:(b.y-a.y)*k,z:(b.z-a.z)*k}}
const fahrzeuge=s=>s.schwer142?.wagen??s.sw?.konvoi??s.hof?.wagen??[]
const gegner=(s,e)=>aktiv(s,e)&&!e.board&&!e.ko&&!e.resigned&&!e.verschüttet
export const wahl53=s=>s.luftwahl53||(s.op==='swiss04'?'spion':'punkt')
export function sperre53(s,id){
 if(s.sw?.seat||s.hof?.luft||s.sw?.adlerauge?.drohnen?.aktiv)return 'Luftraum belegt'
 if(s.op==='swiss10'&&!s.sw?.passed?.ac&&id==='ac')return 'AC-130 für die Fernstation reserviert'
 if(s.op==='swiss06'&&!s.sw?.passed?.heli&&id==='heli')return 'Pave Low am Startfeld bereit'
 if(s.op==='swiss13'&&s.sw?.adlerauge&&!s.sw.adlerauge.zug.gesichert&&!['kiste','spion'].includes(id))return 'Bahn im Einsatz · Predator am Leitstand'
 if(s.op==='swiss04'&&!['spion','kiste'].includes(id))return 'Stille Nacht · nur Aufklärung und Abwurf'
 if(s.op==='swiss08'&&['heli','ac'].includes(id))return 'Réduit · tiefe Wolkendecke'
 if(s.op==='swiss09'&&['heli','kiste'].includes(id))return 'Gebirge · zu starker Seitenwind'
 if(id==='kiste'&&s.kiste53)return 'Erst die letzte Kiste abholen'
 if(id==='ac'&&s.hof)return 'Werkhof · AC-130 am Leitstand'
 return ''
}
export function abwurf53(s,p){
 if(s.schwer142?.abwurf)return s.schwer142.abwurf(p)
 const y=floorAt(p.x,p.z,p.y+.07,s)
 return !p.wagen&&y>=0&&Math.abs(p.y-y)<.2&&stand(s,p.x,y,p.z,.52,1.12)
}
export function anmelden53(s,q,emit){
 const id=wahl53(s)
 q.art53=id;q.dauer=auftraege53[id].dauer
 q.basis53=ort(q.ziel);q.kurs53=face(s.p,q.ziel)
 q.x53=0;q.z53=0;q.nach53=0;q.ton53=0
 if(id==='ac'){q.zoom53=false;q.rest53=12}
 if(id==='predator')q.von=hoch(q.ziel,55)
 if(['heli','spion','kiste'].includes(id))q.live=false
 if(id!=='punkt')position53(s,q)
 sound(emit,'radio');anflugton(s,q,emit)
 hinweis(emit,'Funk bestätigt · '+auftraege53[id].name+(q.live?' · B zurück':' · Anflug'))
}
function position53(s,q){
 const t=s.t-q.start,u=clamp(t/q.dauer),a=q.kurs53,id=q.art53,p=q.basis53
 if(id==='predator'){
  const ziel={x:p.x+q.x53,y:p.y,z:p.z+q.z53}
  q.ziel=ziel
  Object.assign(q,add(q.von,add(ziel,q.von,-1),u))
 }else if(id==='ac'){
  // Blickpunkt und Umlauf sind unabhängig. Das Ziel bleibt beim Kreisen mittig.
  Object.assign(q,add(hoch(p,37),vec(a+t*.12),-26))
 }else if(id==='heli'){
  const r=u*2
  Object.assign(q,add(add(hoch(p,17+3*Math.cos(r*Math.PI*2)),vec(a),-46*Math.cos(r*Math.PI)),vec(a+Math.PI/2),10*Math.sin(r*Math.PI)))
 }else if(id==='spion')Object.assign(q,add(hoch(p,25),vec(a),u*96-48))
 else if(id==='kiste')Object.assign(q,hoch(p,Math.max(.38,28*(1-u))))
}
function fokus(q){
 return {x:q.ziel.x+q.x53,y:q.ziel.y,z:q.ziel.z+q.z53}
}
export function sensor53(q){
 const id=q.art53
 if(id==='punkt'||!id)return null
 const ziel=id==='ac'?fokus(q):q.ziel
 const auge=id==='kiste'?add(hoch(q,2),vec(q.kurs53),-4):q
 const steil=id==='predator'||dist(auge,ziel)<.05
 return {...ort(auge),yaw:steil?q.kurs53:face(auge,ziel),
  pitch:steil?-1.569:clamp(Math.atan2(ziel.y-auge.y,dist(auge,ziel)),-1.569,1.569),
  fov:q.zoom53?27:id==='ac'?55:68,art:'anflug'}
}
export function steuern53(q,i){
 if(!['ac','predator'].includes(q.art53))return
 const ac=q.art53==='ac',cam=sensor53(q),r=ac?27:18
 const stark=ac?(i.aim?17:38):Math.max(3,q.y-q.ziel.y)*.95
 const x=(i.dx||0)*stark,z=(i.dy||0)*stark,a=cam.yaw
 q.x53=clamp(q.x53+Math.cos(a)*x+Math.sin(a)*z,-r,r)
 q.z53=clamp(q.z53+Math.sin(a)*x-Math.cos(a)*z,-r,r)
 if(ac){q.zoom53=!!i.aim;q.feuer53=!!(i.fire||i.pressed)}
}
function freierBlick(s,a,b,v){
 return clear(s,a,b,.1,false,v)&&smokeFree(s,a,b)
}
function ziele(s,q,r,setzen){
 for(const e of s.enemies){
  if(!gegner(s,e)||dist(e,q.basis53)>r)continue
  const p=hoch(e,e.impact?.posture==='down'?.31:1)
  if(freierBlick(s,q,p))setzen(p,e)
 }
 for(const v of fahrzeuge(s)){
  if(!v.hp||!(s.schwer142||s.hof?v.box:vorOrt(v))||dist(v,q.basis53)>r)continue
  const p=hoch(v,1.17)
  if(freierBlick(s,q,p,v.id))setzen(p,null,v)
 }
}
function erkunden(s,q){
 const meldungen=[]
 ziele(s,q,35,(p,e,v)=>{
  if(e)e.markUntil=Math.max(e.markUntil||0,s.t+10)
  if(meldungen.length<32)meldungen.push({...ort(p),wagen:!!v})
 })
 // Das letzte bestätigte Bild friert beim Abflug ein.
 s.aufklaerung53={punkte:meldungen,bis:s.t+10}
}
function treffer(s,q,api,emit,hit,v,id,damage){
 if(!hit.body&&!hit.victim)return
 const a={id,damage,serial:q.serial,origin:ort(q),load:'normal',hand:'R'}
 if(hit.victim||hit.body?.fahrzeug)emit({type:'signalHit',id:'alpenblick'})
 api.contactHit(s,hit,a,emit,true,v)
}
function bordfeuer(s,q,api,emit){
 const ac=q.art53==='ac'
 const cam=ac?sensor53(q):null
 let punkt=q.ziel
 if(!ac){
  let beste=16
  ziele(s,q,16,(p,e,v)=>{
   const preis=v?.id===q.wagen?-1:dist(q.ziel,p)
   if(preis<beste){beste=preis;punkt=p}
  })
  if(beste>=16)punkt=add(punkt,vec(q.kurs53),Math.sin((s.t-q.start)*1.85)*6)
 }
 const v=ac?vec(cam.yaw,cam.pitch):tel(q,punkt),hit=api.aimHit(s,q,v,110)
 const id=ac?'rocket':'m2'
 emit({type:'trace',start:ac?add(q,v,2):ort(q),end:hit.at,id,load:'tracer',hand:'R'})
 emit({type:'raupenschuss',id:ac?'gl':'m2',pos:ort(q)})
 treffer(s,q,api,emit,hit,v,id,ac?156:58)
 api.notice(s,hit.at,42)
 if(ac){q.rest53--;q.feuer53=false}
}
function anflugton(s,q,emit){
 const id=q.art53,flug=id==='ac'||id==='kiste',heli=id==='heli'
 const ton=heli?'rotor':flug?'propeller53':'ueberflug53'
 sound(emit,ton,add(s.p,add(q,s.p,-1),Math.min(.36,9/Math.max(len(s.p,q),1))))
 q.ton53=s.t-q.start+(heli?2.85:flug?3.28:q.dauer)
}
export function flug53(s,q,dt,emit,api){
 const id=q.art53,t=s.t-q.start
 if(t>=q.ton53&&t<q.dauer)anflugton(s,q,emit)
 if(!id||id==='punkt')return false
 const vorher=ort(q)
 position53(s,q)
 if(id==='predator'){
  const v=tel(vorher,q),weg=len(vorher,q)
  const hit=api.aimHit(s,vorher,v,weg+(t>=q.dauer?.4:.02))
  if(hit.victim||hit.body||t>=q.dauer){
   delete s.anflug142
   if(hit.victim||hit.body)treffer(s,q,api,emit,hit,v,'rocket',310)
   else{
    // Ein höher liegender ursprünglicher Zielpunkt ist keine unsichtbare Wand.
    const unten={x:0,y:-1,z:0}
    treffer(s,q,api,emit,api.aimHit(s,q,unten,90),unten,'rocket',310)
   }
  }
  return true
 }
 const schuss=id==='ac'?q.live&&q.feuer53&&q.rest53>0:id==='heli'&&Math.abs(Math.cos(t*Math.PI/6))<.59
 if(schuss&&t>=q.nach53){
  bordfeuer(s,q,api,emit);q.nach53=t+(id==='ac'?.48:.135)
 }else if(id==='spion'&&t>=q.nach53){
  erkunden(s,q);q.nach53=t+.35
 }
 if(t>=q.dauer){
  delete s.anflug142
  if(id==='kiste'){
   const p=q.basis53
   if(abwurf53(s,p)){
    s.kiste53={...p,bis:s.t+90}
    sound(emit,'metal',p);hinweis(emit,'Versorgung gelandet · zur Kiste gehen')
   }else hinweis(emit,'Landefläche blockiert')
  }else hinweis(emit,auftraege53[id].name+' · Auftrag beendet')
 }
 return true
}
function gutschrift(s,g,menge){
 const n=Math.min(freieReserve(s.w,g),menge)
 if(n){g.reserve+=n;nachtrag(s.w,g,n)}
 return n
}
const erreichbar=(s,p)=>len(s.p,p)<1.8&&clear(s,eyes(s.p),hoch(p,.24),.06)
export function nachschub53(s,emit){
 if(s.aufklaerung53?.bis<s.t)delete s.aufklaerung53
 if(s.kiste53){
  const k=s.kiste53
  if(s.t>k.bis)delete s.kiste53
  else if(erreichbar(s,k)&&!s.w.reload&&!s.w.install){
   let n=0
   for(const g of s.w.slots){
    if(!g||['alpenblick','bar','murmeltier','hornisse','gaemse','tomahawk'].includes(g.id))continue
    n+=gutschrift(s,g,Math.min(GUNS[g.id].cap,100))
   }
   const granate=s.w.grenades<2
   if(n||granate){
    if(granate)s.w.grenades++
    sound(emit,'lootAmmo',k,'carbine')
    hinweis(emit,'Versorgung · '+n+' Schuss'+(granate?' · +1 Granate':''))
    delete s.kiste53
   }
  }
 }
 if(s.pakete53?.length){
  s.pakete53=s.pakete53.filter(p=>{
   if(p.bis<s.t)return false
   if(!erreichbar(s,p))return true
   const g=s.w.slots.find(g=>g?.id===p.id)
   if(g)p.n-=gutschrift(s,g,p.n)
   return p.n>0
  })
  if(!s.pakete53.length)delete s.pakete53
 }
}
const wert=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const ortOK=p=>p&&[p.x,p.y,p.z].every(x=>wert(x,-9900,9900))
export function flugGueltig53(s){
 const q=s.anflug142,k=s.kiste53,r=s.aufklaerung53
 if(s.luftwahl53!==undefined&&!Object.hasOwn(auftraege53,s.luftwahl53))return false
 if(k!==undefined&&(!ortOK(k)||!wert(k.bis,0,s.t+90.01)))return false
 if(r!==undefined&&(!wert(r?.bis,0,s.t+10.01)||!Array.isArray(r.punkte)||r.punkte.length>32||
  r.punkte.some(p=>!ortOK(p)||typeof p.wagen!=='boolean')))return false
 if(!q||q.art53===undefined)return true
 const art=q.art53
 return Object.hasOwn(auftraege53,art)&&q.dauer===auftraege53[art].dauer&&ortOK(q.basis53)&&
  wert(q.kurs53,-Math.PI,Math.PI)&&wert(q.x53,-27,27)&&wert(q.z53,-27,27)&&
  wert(q.nach53,0,q.dauer+.51)&&wert(q.ton53,0,q.dauer+3.3)&&
  (art!=='ac'||Number.isInteger(q.rest53)&&wert(q.rest53,0,12)&&typeof q.zoom53==='boolean')&&
  (q.feuer53===undefined||typeof q.feuer53==='boolean')
}
