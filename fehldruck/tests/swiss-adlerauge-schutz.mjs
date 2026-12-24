// Kontrollläufe über die echten Talwege und Schusslinien. --spiel ergänzt
// einen vollständigen schweren Durchlauf mit normalen Spielereingaben.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {sicher} from '../swiss-adlerauge.js'
import {talSchritt,talAbfangen,pruefeTal} from '../swiss-adlerauge-tal.js'
import {bahnSchritt,bilanz,ende} from '../swiss-adlerauge-zug.js'
import {gescheitert} from '../swiss-adlerauge-schutz.js'
import {adlerBediener} from '../swiss-adlerauge-karte.js'
import {drohnenBlick,drohnenSchritt,schwenken} from '../swiss-adlerauge-drohnen.js'
import {angle,dist,face} from '../space.js'
import {lesen,lauf} from '../swiss-lauf.js'
const start=(stufe='hard')=>{
 const s=newGame(false,'swiss13')
 s.difficulty=stufe
 s.sw.phase=s.sw.reached=s.stage=s.checkpoint=3
 for(const row of s.sw.rows.slice(0,3))row.from=0
 return s
}
const zug=s=>s.sw.adlerauge.zug
const schritt=(s,emit=()=>{},dt=.05)=>{
 s.t+=dt
 talSchritt(s,dt,emit)
 s.sw.phase=s.stage=s.sw.reached
 assert(s.t<350)
}
function wehren(s){
 for(const i of [10,11,12,13,15,16,25,26,32,33])s.enemies[i].disarmed=true
 for(const v of s.sw.konvoi)if(v.strecke>13&&!v.abbruch&&v.kind!=='van')talAbfangen(s,v.id)
}
function letzte(s){
 const q=zug(s)
 while(bilanz(q).leben!==1||!q.angriff||q.angriff.bis-q.zeit>.4)schritt(s)
 return q
}
for(const stufe of ['easy','normal','hard']){
 const s=start(stufe),q=zug(s),meldungen=[]
 let treffer=0,stop=false,aufladung=false
 while(s.mode==='play'){
  const a=q.angriff,leben=bilanz(q).leben,schutz=q.schutz.slice()
  schritt(s,e=>meldungen.push(e))
  if(q.alarm?.rest===0){stop=true;assert.equal(q.v,0)}
  if(q.angriff){
   assert(q.angriff.bis-q.angriff.ab>=7.5-1e-8)
   assert.match(bilanz(q).warnung,/West · (Perron|Wagen)/)
   assert(!sicher(s))
  }
  if(q.schutz.some((v,j)=>v<schutz[j])){
   assert(a&&a.art==='ladung'&&stop)
   assert.equal(q.schutz[a.ziel],schutz[a.ziel]-1)
   assert.equal(bilanz(q).leben,leben)
   aufladung=true
  }
  if(bilanz(q).leben<leben){
   assert(a&&a.bis<=q.zeit&&q.zeit>15)
   assert.equal(leben-bilanz(q).leben,1)
   if(a.art!=='perron')assert.equal(schutz[a.ziel],0)
   treffer++
  }
 }
 assert(q.verloren&&stop&&aufladung)
 assert.equal(treffer,8)
 assert.equal(s.mode,'dead')
 assert.equal(meldungen.filter(e=>e.type==='dead').length,1)
 assert.equal(meldungen.find(e=>e.type==='dead').grund,gescheitert)
 assert(!sicher(s)&&!lesen(JSON.stringify(s)))
 assert.equal(q.alarm,null);assert.equal(q.angriff,null)
 console.log(stufe,'· acht Verluste nach angekündigten Treffern in',q.zeit.toFixed(2),'Sekunden')
}
{
 const s=start(),q=zug(s)
 while(!q.angriff)schritt(s)
 const a=q.angriff
 assert.equal(a.art,'perron')
 assert(q.personen[a.ziel].deckung>0)
 const u=q.passagiere[a.ziel]
 schritt(s);assert.equal(q.passagiere[a.ziel],u)
 s.enemies[a.quelle].disarmed=true
 schritt(s);assert.equal(q.angriff,null)
 schritt(s);assert(q.passagiere[a.ziel]>u)
 assert.equal(bilanz(q).leben,8)
}
{
 const s=start(),q=zug(s)
 while(!q.angriff||q.angriff.art!=='ladung'||q.angriff.bis-q.zeit>.05)schritt(s)
 assert.equal(q.alarm.rest,0)
 const vorher=q.schutz.slice()
 for(const id of q.alarm.quellen)s.enemies[id].disarmed=true
 schritt(s)
 assert.equal(q.angriff,null);assert.equal(q.alarm,null)
 assert.deepEqual(q.schutz,vorher)
 assert(q.v>0)
}
// Jede schwere Stellung muss ein freies Schussfeld auf den Zug haben.
// Der eigene Turm und das Portal dürfen keine unsichtbaren Treffer liefern.
for(const name of ['apcWest','apcOst','heliAngriff']){
 const s=start(),q=zug(s),id='swiss13/'+name
 for(const i of [10,11,12,13,15,16,25,26,32,33])s.enemies[i].disarmed=true
 let treffer=0
 while(s.mode==='play'&&!q.gesichert){
  for(const v of s.sw.konvoi)if(v.strecke>13&&!v.abbruch&&v.kind!=='van'&&v.id!==id)talAbfangen(s,v.id)
  const a=q.angriff,leben=bilanz(q).leben,schutz=q.schutz.slice()
  schritt(s)
  if(q.angriff)assert.equal(q.angriff.quelle,id)
  if(leben>bilanz(q).leben||schutz.some((x,i)=>x!==q.schutz[i])){
   assert.equal(a.quelle,id);assert.equal(a.art,'geschuetz')
   assert(a.bis<=q.zeit);treffer++
  }
 }
 assert.equal(treffer,12)
 assert(q.verloren)
 console.log(name,'· vier Schutztreffer vor den jeweiligen Verlusten in beiden Wagen')
}
for(const n of [8,7,1]){
 const s=start(),q=zug(s)
 while(bilanz(q).leben>n)schritt(s)
 const stand=q.passagiere.slice()
 let anBord=false
 while(!q.gesichert){
  wehren(s);schritt(s)
  assert.equal(s.mode,'play')
  assert.equal(bilanz(q).leben,n)
  if(q.tuer===0&&!q.gesichert){
   assert.equal(bilanz(q).bord,n);assert.equal(bilanz(q).gerettet,0)
   anBord=true
  }
  for(const p of q.personen)if(p.status==='tot')assert.equal(q.passagiere[p.id],stand[p.id])
 }
 assert(anBord&&q.tor===0&&q.x===ende)
 assert.deepEqual(bilanz(q),{leben:n,bord:0,gerettet:n,warnung:''})
 assert(pruefeTal(s))
 console.log(n,'von 8 gerettet · leere Sitzplätze blieben frei')
}
{
 const s=start(),q=zug(s)
 while(bilanz(q).leben===8)schritt(s)
 const raw=JSON.stringify(s)
 assert(sicher(s))
 assert.deepEqual(zug(lesen(raw)),q)
 const alt=JSON.parse(raw),a=alt.sw.adlerauge
 a.version=1
 for(const key of ['personen','schutz','angriff','nachladen'])delete a.zug[key]
 const z=zug(lesen(JSON.stringify(alt)))
 assert.equal(bilanz(z).leben,8)
 assert.deepEqual(z.passagiere,q.passagiere)
 assert.equal(bilanz(z).bord,q.passagiere.filter(x=>x===1).length)
 for(const faelschung of [z=>delete z.personen,z=>z.personen[1].id=2,
  z=>z.personen[4].wagen=1,z=>z.personen[7].status='gerettet',
  z=>z.schutz[0]=3,z=>z.personen.forEach(p=>p.status='tot')]){
  const kopie=JSON.parse(raw)
  faelschung(zug(kopie));assert.equal(lesen(JSON.stringify(kopie)),null)
 }
 const db=new Map([['nassfutter.fehldruck.swissman.v1.kapitel','8']])
 const l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 assert(l.schreibe(s));assert.equal(bilanz(zug(l.weiter())).leben,7)
 const neu=l.start(13)
 assert.equal(bilanz(zug(neu)).leben,8)
 assert(neu.sw.konvoi.every(v=>v.zustand==='bereit'&&v.start==null))
 console.log('Alte und neue Verlaufsstände, beschädigte Angaben und Neustart')
}
{
 // Letzter Treffer aus dem laufenden Angriff. Vor der Zündung Martin an
 // das Pult setzen und eine echte, noch fliegende Predator starten.
 const s=start(),q=letzte(s),d=s.sw.adlerauge.drohnen,dt=1/120
 Object.assign(s.p,adlerBediener,{yaw:0,pitch:-.08})
 for(const w of s.enemies.slice(1,10))w.escaped=true
 const e=Object.assign(s.enemies[0],{x:-6,y:10,z:-91})
 step(s,{use:true},dt)
 assert(d.aktiv)
 for(let j=0;j<51;j++){
  const b=drohnenBlick(s)
  const i={dx:angle(face(b,e)-b.yaw)/.79,dy:(Math.atan2(e.y+1.15-b.y,dist(b,e))-b.pitch)/.79,pressed:j===50,fire:j===50}
  schwenken(s,i);s.t+=dt;drohnenSchritt(s,i,dt,()=>{})
 }
 assert(d.angriff&&d.angriff.ende===null)
 assert(!sicher(s))
 const events=[]
 for(let j=0;j<80&&s.mode==='play';j++)step(s,{},dt,e=>events.push(e))
 assert.equal(s.mode,'dead')
 assert.equal(events.filter(e=>e.type==='dead').length,1)
 assert(q.verloren&&!d.aktiv&&!d.angriff)
 for(let j=0;j<300;j++)step(s,{},dt,e=>events.push(e))
 assert.equal(events.filter(e=>e.type==='dead').length,1)
 assert.equal(events.filter(e=>e.type==='boom').length,1)
 assert(!s.sw.done)
 console.log('Letzter Verlust während der Flugkamera · eine Niederlage, keine nachträgliche Flugwirkung')
}
for(const ort of ['West','Viadukt','Portal']){
 const s=start(),q=zug(s),events=[]
 if(ort!=='West'){
  while(ort==='Viadukt'?q.x<0:q.x<ende||q.tor>.018){wehren(s);schritt(s)}
 }
 for(const p of q.personen)p.status='tot'
 const x=q.x
 for(let j=0;j<4;j++)bahnSchritt(s,.05,[],e=>events.push(e))
 assert(q.verloren&&!q.gesichert&&!s.sw.done)
 assert.equal(x,q.x)
 assert.equal(events.filter(e=>e.type==='dead').length,1)
}
for(const n of [8,7,1])if(process.argv.includes(n===8?'--spiel':'--teil')){
 const {spielen}=await import('./swiss-weg.mjs')
 const prefix='nassfutter.fehldruck.swissman.v1.'
 const db=new Map([[prefix+'freigabe.v2',JSON.stringify({version:2,rang:8,ende:false})]])
 const l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 const s=l.start(13,false,'hard')
 spielen(s,0,()=>{},{retten:true,verluste:8-n})
 assert(s.sw.done&&s.mode==='report')
 assert.equal(bilanz(zug(s)).gerettet,n)
 const bericht=l.ziel(s)
 assert.equal(bericht.gerettet,n)
 assert.equal(l.bericht(13).gerettet,n)
 assert.equal(l.naechste(bericht).sw.gerettet,n)
 console.log('Normaler Eingabeverlauf auf Hard ·',n,'von 8 bis zum Bericht und ins Réduit')
}
