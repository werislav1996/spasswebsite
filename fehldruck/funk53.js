// Funkaufträge im Waffenrad. Die gewählte Aufgabe gehört zum Einsatz,
// Peilungen sind zeitlich begrenzte Zielkennungen, keine Feindkopien.
import {angle,clear,dist,eyes,face,len,vec,wall,sound} from './space.js'
import {floorAt} from './layout.js'
import {duty,posts} from './dienst.js'
import {modus142} from './drohnendienst142.js'
import {drain,freieReserve,GUNS,nachtrag} from './weapons.js'
import {suche136,zielpunkt} from './spezial136.js'
import {wahl53,auftraege53,sperre53,flugGueltig53} from './flug53.js'

const meldung=(emit,text)=>emit({type:'hint',text,duration:1.5})
const gleich=(a,b)=>a&&b&&a.wagen===b.wagen&&a.id===b.id&&a.generation===b.generation
const zielwert=(s,q)=>q?.bis>s.t&&zielpunkt(s,q)
export function merken53(s,z){
 const liste=(s.merk53||[]).filter(q=>!gleich(q,z)&&zielwert(s,q)).slice(-3)
 liste.push({...z,system:''})
 s.merk53=liste
}
export function marken53(s){
 return (s.merk53||[]).flatMap(z=>{
  const p=zielwert(s,z)
  return p?[{...z,p,bis:gleich(z,s.peil142)?s.peil142.bis:z.bis}]:[]
 })
}
export function feldmarken53(s){
 if(!s.merk53)return
 const aktiv=s.peil142
 for(const a of s.merk53)if(gleich(aktiv,a))a.bis=aktiv.bis
 s.merk53=s.merk53.filter(q=>zielwert(s,q))
 if(!s.merk53.length)delete s.merk53
}
const prioritaet=['Nächster','Scharfschützen','Schwere Gegner','Manuelles Ziel']
const art=d=>d?.abwehr53?'Abfangmodul':prioritaet[d?.wahl53||0]
export function befehle(s,g){
 const t=s.turm142,d=s.boden138,k=s.drohne136
 const liste=[]
 if(g.id==='alpenblick'){
  if(s.anflug142)return s.anflug142.live?[]:[['funkBild','Livebild öffnen']]
  for(const [id,a] of Object.entries(auftraege53)){
   if(!sperre53(s,id))liste.push(['funkLuft'+id,(wahl53(s)===id?'✓ ':'')+a.name])
  }
 }
 if(g.id==='steinwaechter'&&t?.hp&&g.stand142){
  liste.push(['funkModul',t.abwehr53?'MG aktivieren':'Granaten abfangen'])
  liste.push(['funkSektor','Sektor · '+(t.bogen53?t.bogen53+'°':'frei')],['funkAchse','Sektor hier zentrieren'])
  if(!t.abwehr53){
   liste.push(['funkPrio','Vorrang · '+art(t)],['funkZiel','Ziel zuweisen'],
    ['funkAlarm',t.alarm53?'Alarm abwarten ✓':'Nur bei Alarm'],['funkSpar',t.spar53?'Sparmodus ✓':'Sparmodus'])
  }
 }
 if(g.id==='murmeltier'&&d&&!d.heim){
  liste.push(['funkOrt','Zum Fadenkreuz'],['funkA','Patrouille A setzen'],['funkB',d.a53?'B setzen und starten':'Zuerst A setzen'],
   ['funkHalt','Halten und sichern'],['funkFracht',d.ladung53?'Munition bringen':d.sammeln53?'Sammeln aus':'Munition sammeln'])
 }
 if(g.id==='hornisse'&&k&&!k.heim)liste.push(['funkStand',k.stand53?'Freiflug':'Position halten'])
 if(['hornisse','javelin','mortar'].includes(g.id)){
  marken53(s).forEach((q,i)=>liste.push(['funkPeil'+i,(gleich(s.peil142,q)?'✓ ':'')+'Ziel '+(i+1)+' · '+(q.wagen!=null?'Fahrzeug':'Wache')+' '+Math.round(len(q.p,s.p))+' m']))
 }
 return liste
}
const kamera=(s,d)=>d.dienst==='hand'?{...d,y:d.y+.324}:{...eyes(s.p),yaw:s.p.yaw,pitch:s.p.pitch}
function standpunkt(s,d){
 const von=kamera(s,d),hit=wall(s,von,vec(von.yaw,von.pitch),d.radius)
 if(!hit.body||hit.body.fahrzeug||hit.body.gate)return
 const {x,y,z}=hit.at,b=floorAt(x,z,y+.08,s)
 if(b<0||Math.abs(b-y)>.35||len(d.start,hit.at)>d.radius-.3||dist(hit.at,d)<.32)return
 return {x,y:b,z}
}
export function befehl(s,g,key,emit){
 if(!befehle(s,g).some(([k])=>k===key))return false
 const t=s.turm142,d=s.boden138,k=s.drohne136
 let text
 if(key==='funkBild'){s.anflug142.live=true;text='Livebild'}
 else if(key.startsWith('funkLuft')){
  s.luftwahl53=key.slice(8)
  text='Alpenblick · '+auftraege53[s.luftwahl53].name
 }else if(key.startsWith('funkPeil')){
  const q=marken53(s)[Number(key.at(-1))]
  s.peil142={...q,system:''}
  text='Markierung '+(Number(key.at(-1))+1)+' gewählt'
 }else if(key==='funkStand'){
  k.stand53=!k.stand53;k.kreisen142=false;delete k.schub
  text=k.stand53?'Hornisse · Beobachtung':'Hornisse · Freiflug'
 }else if(g.id==='steinwaechter'){
  const cam=t.fern?{...t,y:t.y+.91}:{...eyes(s.p),yaw:s.p.yaw,pitch:s.p.pitch}
  if(key==='funkModul'){
   t.abwehr53=!t.abwehr53;t.fern=false;t.feuer=false
   text=t.abwehr53?'Granatenschutz · je 3 Schuss':'Wache · '+art(t)
  }else if(key==='funkSektor'||key==='funkAchse'){
   if(key==='funkSektor')t.bogen53=({0:60,60:120,120:180,180:0})[t.bogen53||0]
   else t.bogen53||=60
   t.mitte53=angle(cam.yaw)
   text=t.bogen53?'Schwenkbereich · '+t.bogen53+'°':'Freie Drehung'
  }else if(key==='funkPrio'){
   t.wahl53=((t.wahl53||0)+1)%3;delete t.ziel53;text=art(t)
  }else if(key==='funkZiel'){
   const z=suche136(s,cam,cam.yaw,cam.pitch,80,true)
   if(!z){meldung(emit,'Sichtbare Wache anvisieren');return true}
   t.ziel53={id:z.id,generation:z.generation};t.wahl53=3
   text='Nur zugewiesenes Ziel'
  }else if(key==='funkAlarm'){
   t.alarm53=!t.alarm53;text=t.alarm53?'Feuer erst bei Alarm':'Feuer frei'
  }else if(key==='funkSpar'){
   t.spar53=!t.spar53;text=t.spar53?'Gezielte Einzelschüsse':'Dauerfeuer'
  }
 }else if(g.id==='murmeltier'){
  if(key==='funkFracht'){
   if(d.ladung53){modus142(d,'heim',emit);return true}
   d.sammeln53=!d.sammeln53
   text=d.sammeln53?'Beutemunition auf der Fahrstrecke aufnehmen':'Sammlung beendet'
  }else if(key==='funkHalt'){
   modus142(d,'wache',emit);return true
  }else{
   const p=standpunkt(s,d)
   if(!p||key==='funkB'&&(!d.a53||len(d.a53,p)<1||len(d.a53,d.start)>d.radius)){
    meldung(emit,key==='funkB'&&!d.a53?'Erst A setzen':'Freien Boden in Reichweite anvisieren');return true
   }
   if(key==='funkA'){d.a53=p;text='Patrouille A · jetzt B anvisieren'}
   else{
    modus142(d,'wache',emit)
    d.plan53=key==='funkOrt'?{orte:[p],index:0}:{orte:[d.a53,p],index:0}
    text=key==='funkOrt'?'Murmeltier unterwegs':'Patrouille A ↔ B'
   }
  }
 }
 if(text)meldung(emit,text)
 return true
}

// Der Schwenkbereich begrenzt sowohl die Zielwahl als auch die Ruhebewegung.
export const sektor53=(d,p)=>!d.bogen53||Math.abs(angle(face(d,p)-d.mitte53))<=d.bogen53*Math.PI/360
export function rang53(s,t,e){
 if(t.wahl53===3)return t.ziel53.id===e.id&&t.ziel53.generation===(e.generation||0)?0:Infinity
 const rolle=duty(e,s)
 if(t.wahl53===1)return rolle===posts.sniper||e.kind==='sniper'?0:1
 if(t.wahl53===2)return rolle===posts.heavy||e.shield||e.kind==='boss'?0:1
 return 0
}
export function fracht53(s,d,emit){
 if(!d.sammeln53||d.ladung53||d.heim||d.suche53>d.zeit||s.pakete53?.length>=32)return
 d.suche53=d.zeit+.18
 for(const e of s.enemies){
  for(const q of [e.drop,e.sideDrop]){
   if(!q?.gun||q.gun.funk142!=null||q.gun.abgestellt138||q.gun.stand142||len(d,q)>1.45||!clear(s,{...d,y:d.y+.31},{...q,y:q.y+.08},.09))continue
   const id=q.gun.id==='dual'?'pistol':q.gun.id
   const g=s.w.slots.find(g=>g?.id===id)
   if(!g||g.funk142!=null||g.id==='alpenblick'||!freieReserve(s.w,g))continue
   const n=drain(q.gun,Math.min(50,freieReserve(s.w,g)))
   if(n){
    if(q.gun.dienst){
     q.gun.dienst.mag=Math.min(q.gun.dienst.mag,q.gun.mag)
     q.gun.dienst.reserve=Math.min(q.gun.dienst.reserve,q.gun.reserve)
    }
    d.ladung53={id,n};sound(emit,'lootAmmo',d,id)
    meldung(emit,'Fracht · '+n+' Schuss · R zurück')
    return
   }
  }
 }
}
export function entladen53(s,d,emit){
 if(!d.ladung53)return
 const {id,n}=d.ladung53,g=s.w.slots.find(q=>q?.id===id)
 const menge=g?Math.min(n,freieReserve(s.w,g)):0
 if(menge){g.reserve+=menge;nachtrag(s.w,g,menge);sound(emit,'lootAmmo',d,id)}
 // Rest bleibt physisch als Paket liegen, auch nach einem Waffenwechsel.
 if(menge<n)(s.pakete53??=[]).push({x:d.x,y:d.y,z:d.z,id,n:n-menge,bis:s.t+90})
 delete d.ladung53
}
const zahl=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
const punkt=p=>p&&[p.x,p.y,p.z].every(x=>zahl(x,-9000,9000))
const flag=x=>x===undefined||typeof x==='boolean'
const munition=q=>q&&Number.isInteger(q.n)&&zahl(q.n,1,50)&&Object.hasOwn(GUNS,q.id)
export function gueltig(s){
 const k=s.drohne136,d=s.boden138,t=s.turm142
 if(!flugGueltig53(s)||!flag(k?.stand53))return false
 if(s.merk53!==undefined&&(!Array.isArray(s.merk53)||s.merk53.length>4||s.merk53.some(q=>
  !punkt(q?.p)||!zahl(q.bis,0,s.t+24.01)||q.system!==''||!(q.wagen!=null?
  (s.sw?.konvoi??s.hof?.wagen??s.schwer142?.wagen??[]).some(v=>v.id===q.wagen):
  Number.isInteger(q.id)&&s.enemies[q.id]&&Number.isSafeInteger(q.generation)&&q.generation>=0))))return false
 if(t){
  if(![t.abwehr53,t.spar53,t.alarm53].every(flag)||![undefined,0,1,2,3].includes(t.wahl53)||
    ![undefined,0,60,120,180].includes(t.bogen53)||t.bogen53&&!zahl(t.mitte53,-Math.PI,Math.PI)||
    t.wahl53===3&&(!Number.isInteger(t.ziel53?.id)||!s.enemies[t.ziel53.id]||!Number.isInteger(t.ziel53.generation)))return false
 }
 if(d){
  const p=d.plan53
  if(!flag(d.sammeln53)||d.a53!==undefined&&!punkt(d.a53)||d.ladung53!==undefined&&!munition(d.ladung53)||
    d.suche53!==undefined&&!zahl(d.suche53,0,d.zeit+.2)||
    p!==undefined&&(d.dienst!=='wache'||!Array.isArray(p?.orte)||![1,2].includes(p.orte.length)||
    !p.orte.every(q=>punkt(q)&&len(q,d.start)<=d.radius)||!Number.isInteger(p.index)||p.index<0||p.index>=p.orte.length||
    p.basis!==undefined&&(!Number.isInteger(p.basis)||!zahl(p.basis,1,d.route.length))))return false
 }
 return s.pakete53===undefined||Array.isArray(s.pakete53)&&s.pakete53.length<=32&&
  s.pakete53.every(p=>punkt(p)&&munition(p)&&zahl(p.bis,0,s.t+90.01))
}
