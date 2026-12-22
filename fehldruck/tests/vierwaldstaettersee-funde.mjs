// Gezielte Einzelproben an den Ablagen. Optional mit dem fehldruck-Verzeichnis
// des Ausgangsstands für eine echte Teilentnahme vor dem Laden in den Neubau.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {newGame,step,focus} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {lesen} from '../swiss-lauf.js'
import {fundorte,fundziel,menge,erreichbar,entnehmen,inDerNaehe} from '../swiss-versorgung.js'
import {dist,face,eyes,path,stand,clear} from '../space.js'
import {patronen,take} from '../beute.js'
import {maxReserve} from '../weapons.js'
import {injure} from '../combat.js'
import {achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {zielId} from '../eingabeart.js'
import {swissRoom,swissSound} from '../swiss-kulisse-ton.js'
import {kranOrt} from '../swiss-werft-06.js'

const m=karte('swiss06'),still=()=>{},dt=1/120
const start=(difficulty='normal')=>Object.assign(newGame(false,m.id),{difficulty})
function laden(s){
 const t=lesen(JSON.stringify(s))
 assert(t,s.difficulty+' laden')
 assert.deepEqual(t.sw.vorrat,s.sw.vorrat)
 assert.deepEqual(t.w.slots,s.w.slots)
 return t
}
const front=f=>({x:f.x+Math.sin(f.winkel)*1.38,z:f.z+Math.cos(f.winkel)*1.38,y:f.boden})
function anvisieren(s,f){
 const q=fundziel(f),p=Object.assign(s.p,front(f))
 p.yaw=face(p,q)
 p.pitch=Math.atan2(q.y-eyes(p).y,dist(p,q))
 assert(stand(s,p.x,p.y,p.z)&&erreichbar(s,f),f.id)
 let ziel=focus(s)
 for(let i=0;i<ziel?.count&&ziel.extra!==f.id;i++)ziel=focus(s,true)
 assert.equal(ziel?.extra,f.id)
 assert.equal(ziel.pos.y,q.y)
 return ziel
}
const schnitt=(a,b)=>['x','y','z'].every((k,i)=>{
 const mass=['w','h','d'][i]
 return Math.abs(a[k]-b[k])<(a[mass]+b[mass])/2-.0001
})
for(const [j,d] of ['easy','normal','hard'].entries()){
 const s=start(d),liste=fundorte(s)
 assert.equal(new Set(liste.map(f=>f.id)).size,21-3*j)
 const budget=['hp','armor','ammo'].map(typ=>liste.filter(f=>f.typ===typ).reduce((n,f)=>n+menge(s,f),0))
 assert.deepEqual(budget,[[355,144,605],[290,120,390],[140,76,236]][j])
 for(const f of liste){
  const {platte,teile}=m.werftAblagen.get(f.id)
  assert.equal(platte.y+platte.h/2,f.y)
  assert.equal(untergrund(m,f.x,f.z,f.y),f.y)
  assert.equal(untergrund(m,f.x,f.z,f.boden),f.boden)
  assert(stand(s,f.x,f.y,f.z,.36),f.id+' Freiraum')
  for(const teil of teile)for(const b of m.solids)
   assert(teile.includes(b)||!schnitt(teil,b),f.id+' schneidet '+b.kind+' '+b.x+'/'+b.z)
  // Das Uferfahrzeug steht zu Beginn in der Mitte des Aussentors.
  let von=f.raum==='Aussentor'?{x:2833,y:0,z:0}:m.nodes[f.raum]
  const q=front(f)
  for(const bis of [...(gang(s,von,q)?[]:path(s,von,q,1150)),q]){
   assert(gang(s,von,bis)&&gang(s,bis,von),f.id+' Hin- und Rückweg')
   von=bis
  }
  anvisieren(s,f)
 }
 const med=liste.find(f=>f.art==='set'&&!f.rang)
 s.p.hp=94;anvisieren(s,med)
 const ursprung=menge(s,med)
 assert.equal(entnehmen(s,med),6)
 const weiter=laden(s)
 assert.equal(entnehmen(weiter,med),0)
 assert.equal(menge(weiter,med),ursprung-6)
 const paket=liste.find(f=>f.art==='mittel'&&!f.rang)
 weiter.w.slots[1].reserve=maxReserve('mp5')-4
 const gesamt=menge(weiter,paket),ziel=anvisieren(weiter,paket)
 step(weiter,{use:true,touchZiel:zielId(weiter,ziel),autoAmmo:false},dt)
 const t=laden(weiter)
 assert.equal(menge(t,paket),gesamt-4)
 t.w.slots[1].reserve=0
 anvisieren(t,paket)
 assert.equal(entnehmen(t,paket),gesamt-4)
 assert.equal(entnehmen(laden(t),paket),0)
 console.log(d,liste.length,'Ablagen · HP, Rüstung, Schuss',budget)
}

{
 const s=start('easy'),liste=fundorte(s)
 const steg=liste.find(f=>f.raum==='Hallensteg')
 Object.assign(s.p,front(steg),{y:0,hp:19})
 assert.equal(untergrund(m,s.p.x,s.p.z,0),0)
 assert(stand(s,s.p.x,s.p.y,s.p.z))
 assert(!erreichbar(s,steg))
 assert.equal(entnehmen(s,steg),0)
 const spind=liste.find(f=>f.raum==='Umkleide'&&f.typ==='armor')
 Object.assign(s.p,{x:2915.7,y:0,z:spind.z,armor:0})
 assert(stand(s,s.p.x,s.p.y,s.p.z)&&dist(s.p,spind)<2.46)
 assert(!clear(s,eyes(s.p),fundziel(spind),.025))
 assert.equal(entnehmen(s,spind),0)
 const heli=s.sw.ride.flotte.find(v=>v.id==='heli')
 const p=achse(heli,-fahrzeugMasse('heli').w/2-.94,.25)
 Object.assign(s.p,p,{yaw:face(p,heli),pitch:-.154})
 assert(!inDerNaehe(s).length)
 assert.equal(focus(s).key,'fahrt')
}
{
 // Die reguläre Dienstwaffe wechselt zweimal den Besitzer. Nach jedem
 // Tausch werden Restmunition und Besitz aus der Simulation übernommen.
 const s=start(),e=s.enemies.find(q=>q.posten==='swiss06/A/3')
 fundorte(s)
 injure(s,e,500,{...e,y:e.y+1},'sg550',still)
 for(let i=0;i<125;i++)step(s,{},dt)
 assert.equal(e.drop.gun.id,'pump')
 Object.assign(s.p,{x:e.drop.x,y:e.y,z:e.drop.z+.6})
 assert(stand(s,s.p.x,s.p.y,s.p.z))
 const munition=t=>[...t.w.slots,t.enemies[e.id].drop.gun].reduce((n,g)=>n+patronen(g),0)
 const vorher=munition(s)
 take(s,'loot',e.id,e.drop,still)
 const t=laden(s)
 assert.equal(t.w.slots[1].id,'pump')
 assert.equal(t.enemies[e.id].drop.gun.id,'mp5')
 assert.equal(munition(t),vorher)
 take(t,'loot',e.id,t.enemies[e.id].drop,still)
 const u=laden(t)
 assert.equal(u.w.slots[1].id,'mp5')
 assert.equal(u.enemies[e.id].drop.gun.id,'pump')
 assert.equal(munition(u),vorher)
 console.log('Kein Durchgriff · Einstieg frei · Dienstwaffe getauscht, geladen und zurückgetauscht')
}
// Quellenplanung mit dem regulären Mixer-Eingang. Keine Lautsprecherprobe.
{
 const s=start(),history=new Map(),impulse=[],v=s.sw.ride.flotte.find(v=>v.id==='heli')
 function hoeren(p,t,raum){
  Object.assign(s.p,{x:p.x,y:p.y,z:p.z})
  s.t=t
  const vorher=JSON.stringify(s),kanaele=new Map()
  const kanal=(name,pos,pegel,range,rate,slew,id)=>{
   assert(!kanaele.has(id),'Doppelter Kanal '+id)
   assert(Number.isFinite(pegel)&&pegel>=0)
   kanaele.set(id,{name,pos,pegel,rate})
  }
  const loop=(name,pegel,pan,slew,filter,rate,id)=>kanal(name,null,pegel,null,rate,slew,id)
  assert.equal(swissRoom(s),raum)
  swissSound(s,history,(name,pos)=>impulse.push({name,pos}),kanal,loop,true)
  assert.equal([...kanaele.values()].filter(q=>q.name==='rotor').length,1)
  assert.equal(JSON.stringify(s),vorher,'Dekoration hat die Simulation verändert')
  return Object.fromEntries(kanaele)
 }
 const halle=hoeren({x:-87,y:0,z:0},0,'atrium')
 assert(halle['swiss/FlughallevaultVent'].pegel>0)
 assert.equal(halle['swiss/Planken'].pegel,0)
 assert.equal(halle.fahrRotor.pegel,0)
 s.sw.seat=v.id;v.speed=20;v.lafette.rotor=1
 const bucht=hoeren({x:1940,y:15,z:157},95,'cabin')
 assert(bucht.fahrRotor.pegel>0&&bucht.offeneKabine.pegel>0&&bucht['swiss/Bucht'].pegel>0)
 s.sw.seat=null;v.speed=0;v.lafette.rotor=0
 const kai=hoeren(m.nodes.Kaimauer,154,'dock'),wasser=kai['swiss/Planken']
 assert.equal(kai.fahrRotor.pegel+kai.offeneKabine.pegel+kai['swiss/Bucht'].pegel,0)
 assert(wasser.pegel>0&&wasser.pos.y<0&&wasser.pos.x>2768.5&&wasser.pos.x<2774)
 hoeren(m.nodes.Kaimauer,154.05,'dock')
 assert.deepEqual(impulse,[{name:'shipHorn',pos:m.nodes.Kaimauer}])
 const kran=t=>hoeren(m.nodes.Kranstand,t,'rotary')['swiss/KranstandliftCable']
 const mitte=kran(0),ende=kran(Math.PI/2/.112)
 assert(mitte.pegel>ende.pegel&&mitte.rate>ende.rate)
 assert.deepEqual(mitte.pos,kranOrt(m,0))
 assert(Math.abs(ende.pos.x-mitte.pos.x-9.75)<1e-7)
 console.log('Klangplanung · Hallen, Kabine, Bucht, Kai und Kran · ein Rotor, ein Horn je Intervall')
}
if(process.argv[2]){
 const alt=name=>import(pathToFileURL(resolve(process.argv[2],name)).href)
 const spiel=await alt('mission.js'),v=await alt('swiss-versorgung.js')
 for(const d of ['easy','normal','hard']){
  const s=Object.assign(spiel.newGame(false,m.id),{difficulty:d})
  const plan=v.fundorte(s),eigenschaften=f=>[f.id,f.rang,f.art]
  assert.deepEqual(plan.map(eigenschaften),fundorte(start(d)).map(eigenschaften))
  const f=plan.find(q=>q.raum==='Flughalle'&&q.typ==='ammo')
  s.w.slots[1].reserve=maxReserve('mp5')-4
  assert.equal(v.entnehmen(s,f),4)
  const t=laden(s),neu=fundorte(t).find(q=>q.id===f.id)
  assert.equal(menge(t,neu),v.menge(s,f))
  assert.equal(entnehmen(t,neu),0)
  t.w.slots[1].reserve=0
  anvisieren(t,neu)
  assert.equal(entnehmen(t,neu),v.menge(s,f))
  assert.equal(menge(laden(t),neu),0)
 }
 console.log('Alte Depotbestände mit angebrochener Packung auf allen drei Stufen übernommen')
}
