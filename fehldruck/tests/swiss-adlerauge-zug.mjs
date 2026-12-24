// Isolationstest der physikalischen Streckensicherung. Die komplette Route
// mit unveränderter Besatzung spielt swiss-weg.mjs über die normalen Eingaben.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {notziel} from '../swiss-adlerauge.js'
import {addReserve,setRounds} from '../munition.js'
import {patronen} from '../beute.js'
import {karte,untergrund} from '../swiss-karte.js'
import {validSwissDienst} from '../swiss-dienst.js'
import {talSchritt,talAbfangen,pruefeTal,talKoerper} from '../swiss-adlerauge-tal.js'
import {bahnSchritt,wagen,portal,ende,bilanz} from '../swiss-adlerauge-zug.js'
import {dist,eyes,face,angle,wall,len} from '../space.js'
import {current,muzzle,select} from '../weapons.js'
const m=karte('swiss13')
const noop=()=>{}
function spiel(stufe='normal'){
 const s=newGame(false,'swiss13')
 s.difficulty=stufe
 assert(pruefeTal(s)&&validSwissDienst(s,m))
 return s
}
function plattform(){
 const s=spiel()
 s.stage=s.sw.phase=s.sw.reached=3
 return s
}
function tal(s,dt=.05){
 s.t+=dt
 talSchritt(s,dt,noop)
 s.stage=s.sw.phase=s.sw.reached
}
const zug=s=>s.sw.adlerauge.zug
const abwehr=(s,quelle)=>{
 if(typeof quelle==='string')assert(talAbfangen(s,quelle,noop))
 else s.enemies[quelle].disarmed=true
}
function bis(s,test,budget=300){
 const zeit=s.t
 while(!test()){
  assert(s.t-zeit<budget,'Zeit überschritten '+JSON.stringify(zug(s)))
  assert.equal(s.mode,'play')
  tal(s)
 }
}
function frist(){
 const alt=spiel()
 for(let i=0;i<3000;i++)tal(alt)
 assert.equal(zug(alt).zeit,0)
 assert.equal(zug(alt).x,-42)
 assert(alt.sw.reserve.every(r=>r.status==='bereit'))
 assert(alt.sw.konvoi.every(v=>v.zustand==='bereit'))
 for(const [stufe,limit] of [['easy',24],['normal',18],['hard',15]]){
  const s=plattform(),q=zug(s)
  s.difficulty=stufe
  for(let i=0;i<limit*10-1;i++)bahnSchritt(s,.1,i<60?[10]:[10,11],noop)
  assert(Math.abs(q.alarm.rest-.1)<1e-8)
  assert.equal(s.mode,'play')
  const kopie=structuredClone(s)
  bahnSchritt(kopie,.1,[11],noop)
  assert.equal(kopie.mode,'play')
  assert.equal(zug(kopie).alarm.rest,0)
  assert.equal(zug(kopie).v,0)
  assert.equal(bilanz(zug(kopie)).leben,8)
  bahnSchritt(kopie,.1,[],noop)
  assert.equal(zug(kopie).alarm,null)
  bahnSchritt(s,.1,[],noop)
  assert.equal(q.alarm,null)
  assert.equal(s.mode,'play')
 }
 const s=plattform()
 bis(s,()=>s.mode==='dead')
 assert(zug(s).verloren)
 assert.equal(zug(s).alarm,null)
 assert.equal(bilanz(zug(s)).leben,0)
}
function fahrt(frueh){
 const s=plattform(),q=zug(s),gesehen=new Set(),ereignisse=new Set()
 const reg=()=>s.sw.konvoi.filter(v=>v.zustand!=='bereit')
 if(frueh)for(const i of [10,11,12,13,15,16,25,26,32,33])s.enemies[i].disarmed=true
 let luecke=false,spitze=false,schluss=false,gang=0,rampe=false
 while(!q.gesichert){
  assert.equal(s.mode,'play')
  assert(s.t<330)
  assert.equal(s.sw.done,false)
  if(frueh)for(const v of reg())if(v.hp&&!v.abbruch&&v.kind!=='van'&&v.strecke>28)abwehr(s,v.id)
  if(q.alarm){
   for(const id of q.alarm.quellen)gesehen.add(id)
   if(q.alarm.rest<8)for(const id of q.alarm.quellen)abwehr(s,id)
  }
  const x=q.x
  tal(s)
  assert(q.x>=x)
  gang=Math.max(gang,q.v)
  for(const v of reg()){
   ereignisse.add(v.id)
   if(v.id==='swiss13/R1'&&!v.stand&&v.z>-98&&v.z<-95){
    // Auch von oben darf die Werkhofdecke nicht durch den Kastenwagen ragen.
    assert(Math.abs(untergrund(m,v.x,v.z,24)-v.y)<.01)
    rampe=true
   }
  }
  if(q.x>=portal&&q.x<ende){
   assert.equal(q.tor,1)
   assert.equal(s.sw.phase,5)
   const a=wagen(q,0),b=wagen(q,1)
   spitze ||= a.x>portal&&b.x<portal
   luecke ||= a.x-a.w*.5>portal&&b.x+b.w*.5<portal
   schluss ||= b.x>portal
  }
  if(Math.round(s.t*20)%20===0){
   assert(pruefeTal(s),'Zustandsprüfung bei '+s.t)
   assert(validSwissDienst(s,m),'Dienstprüfung bei '+s.t)
  }
 }
 assert(q.personen.every(p=>p.status==='tot'||q.passagiere[p.id]===1))
 assert.equal(bilanz(q).gerettet,bilanz(q).leben)
 if(frueh)assert.equal(bilanz(q).gerettet,8)
 assert(q.x===ende&&wagen(q,1).x-wagen(q,1).w/2>portal)
 assert(rampe&&spitze&&luecke&&schluss&&gang>1.8)
 assert.equal(s.sw.phase,6)
 assert.equal(q.tor,0)
 assert.equal(q.alarm,null)
 assert.equal(ereignisse.size,5)
 assert(!s.sw.done)
 assert.equal(s.enemies[31].ausstieg!=null,!frueh)
 assert.equal(s.enemies[28].board,'swiss13/R2')
 if(frueh)assert.equal(gesehen.size,0)
 else assert.deepEqual(gesehen,new Set([10,11,15,16,32,33,'swiss13/apcWest','swiss13/apcOst','swiss13/heliAngriff']))
 for(const fn of [s=>zug(s).x++,s=>zug(s).tor=2,s=>s.enemies[31].talweg=-1,s=>s.sw.konvoi[0].id=s.sw.konvoi[1].id]){
  const kaputt=structuredClone(s);fn(kaputt);assert(!pruefeTal(kaputt))
 }
 return s.t.toFixed(2)
}
function deckung(){
 const s=plattform(),q=zug(s)
 const a=wagen(q,0),b={x:a.x,y:9.4,z:-64}
 const ziel=wall(s,b,{x:0,y:0,z:-1},19)
 assert.equal(ziel.body.kind,'werksbahn')
 assert(Math.abs(ziel.at.z-a.z-a.d/2)<.01)
 const alt=q.x
 assert(!talAbfangen(s,a.id))
 assert.equal(q.x,alt)
 // Aus dem Westfenster treffen Kamera und regulärer Mündungspunkt dieselbe
 // Stirn- bzw. Seitenfläche. Dahinter bleibt der Werkerzug geschlossen.
 assert(select(s.w,'m82'))
 Object.assign(s.w,{draw:0,outgoing:null,mode:null,aim:1,near:0,sprint:0})
 Object.assign(s.p,{x:-14,y:36,z:-1.45,eye:1.65})
 for(const i of [0,1]){
  const ziel=wagen(q,i)
  s.p.yaw=face(s.p,ziel);s.p.pitch=Math.atan2(ziel.y-eyes(s.p).y,dist(s.p,ziel))
  for(const von of [eyes(s.p),muzzle(s)]){
   const d=len(von,ziel)
   const hit=wall(s,von,{x:(ziel.x-von.x)/d,y:(ziel.y-von.y)/d,z:(ziel.z-von.z)/d},145)
   assert.equal(hit.body?.kind,'werksbahn')
   assert.equal(hit.body.x,ziel.x)
   assert(hit.d<d)
  }
 }
 for(const id of [10,11])s.enemies[id].disarmed=true
 // Die Bewegungskollision kann bereits vor dem Tal-Schritt gefragt werden.
 // Danach muss ein zweiter Strahl im selben Takt die neue Zugspitze sehen.
 bis(s,()=>q.x>=-37)
 const von={x:q.x+1,y:9.6,z:-76},stirn=()=>wall(s,von,{x:-1,y:0,z:0},2).at.x
 s.t+=.05
 const vorher=stirn()
 talSchritt(s,.05,noop)
 assert(stirn()>vorher&&Math.abs(stirn()-q.x)<1e-6)
 bis(s,()=>q.x>=-21)
 const alarm=q.alarm
 assert(alarm?.quellen.length)
 for(const id of alarm.quellen)abwehr(s,id)
 tal(s)
 assert.equal(q.alarm,null)
 assert.equal(q.verloren,false)
}
function notfach(){
 const s=plattform(),q=zug(s),g=s.w.slots.find(g=>g.id==='m82')
 s.sw.adlerauge.drohnen.ladungen=[0,0]
 for(const e of s.enemies)if(!e.board)e.disarmed=true
 Object.assign(s.p,{x:3.85,y:36,z:2.55,yaw:Math.PI/2,pitch:-.9})
 setRounds(g,[]);g.reserve=0;g.stock={}
 assert(!notziel(s),'Keine Ausgabe ohne Fahrzeug')
 bis(s,()=>q.x>=-37)
 s.checkpoint=s.stage
 for(const [k,n] of [['mag',1],['reserve',1]]){
  g[k]=n;assert(!notziel(s),'Bestand '+k);g[k]=0
 }
 addReserve(g,'hard',1)
 assert(!notziel(s),'Sondermunition ist ebenfalls Bestand')
 g.stock={}
 assert.equal(focus(s).key,'notfach')
 step(s,{use:true},1/120)
 assert.equal(patronen(g),5)
 assert.deepEqual(s.sw.adlerauge.notfach,{apcWest:5})
 g.reserve=0
 assert(!notziel(s),'Kein zweiter Bezug bei P1')
 bis(s,()=>s.sw.konvoi.find(v=>v.id==='swiss13/R2').zustand!=='bereit')
 assert.equal(focus(s).key,'notfach')
 step(s,{use:true},1/120)
 assert.equal(patronen(g),4)
 assert.deepEqual(s.sw.adlerauge.notfach,{apcWest:5,R2:4})
}
function gewehr(){
 // Vier räumlich isolierte Abzüge über die regulären Eingaben aus B und C.
 // Die Transportmaschine fliegt nach Anforderung aus dem Tal an, die drei
 // übrigen Ziele erreichen ihre Angriffspunkte. Keine Ersatz-Trefferfunktion.
 const nachweise=[]
 for(const [id,x,z,n] of [['apcWest',0,-2.27,3],['R2',14,-1.42,2],['apcOst',14,-1.42,3],['heliAngriff',14,-1.42,2]]){
  const s=plattform(),q=zug(s),p=s.p
  const v=s.sw.konvoi.find(v=>v.id==='swiss13/'+id)
  s.sw.adlerauge.drohnen.ladungen=[0,0]
  for(const e of s.enemies)if(!e.board)e.disarmed=true
  while(!(id==='R2'?v.y<17:v.zustand==='Posten')){
   assert(s.t<230,'Ankunft '+id)
   if(q.alarm)for(const quelle of q.alarm.quellen)if(quelle!==v.id)abwehr(s,quelle)
   tal(s)
  }
  Object.assign(p,{x,y:36,z,yaw:0,pitch:0})
  const beginn=s.t
  for(let i=0;i<1200&&!v.abbruch;i++){
   const ziel=talKoerper(s).find(a=>a.id===v.id)
   const eingabe={dx:angle(face(p,ziel)-p.yaw),dy:Math.atan2(ziel.y-eyes(p).y,dist(p,ziel))-p.pitch,aim:true}
   if(current(s.w).id!=='m82')eingabe.slot=2
   else if(s.w.aim>.98&&s.t>=s.w.ready&&s.t>=current(s.w).nextAt)eingabe.fire=eingabe.pressed=true
   step(s,eingabe,1/120)
  }
  assert.equal(v.treffer,n,id+' · '+[v.zustand,s.stats.shots,v.hp,s.t,q.alarm?.ort,v.x,v.y,v.z])
  assert(v.abbruch&&!v.angriff)
  assert(!talAbfangen(s,v.id))
  nachweise.push([id,n,s.stats.shots,(s.t-beginn).toFixed(2)])
 }
 return nachweise
}
frist()
deckung()
notfach()
console.log('Tal in Simulationssekunden',fahrt(false),fahrt(true))
console.log('M82 · bestätigte Treffer, Abzüge, Sekunden',gewehr())
