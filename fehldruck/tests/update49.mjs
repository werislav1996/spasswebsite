import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {stand,wall,obstacle} from '../space.js'
import {impact} from '../environment.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {wetterlage} from '../swiss-wetter.js'
import {swissSound} from '../swiss-kulisse-ton.js'
import {installUmwelt} from '../audio/umwelt.js'
import {anmelden53} from '../flug53.js'

const clips=new Map(),gehoert=new Set()
const umwelt=['ferndonner','windtuch','schneeboe','prasseln','anzeiger','lagerrasseln']
const anflug={spion:'ueberflug53',kiste:'propeller53'}
installUmwelt({createBuffer:(_,n)=>{
 const a=new Float32Array(n)
 return {getChannelData:()=>a}
}},clips)
assert.deepEqual(new Set(clips.keys()),new Set([...umwelt,...Object.values(anflug)]))
for(const [key,b] of clips){
 const a=b.getChannelData(0),sum=a.reduce((v,x)=>v+x*x,0)
 assert.ok(a.every(v=>Math.abs(v)<=1)&&sum/a.length>.0004,key)
 assert.equal(Math.abs(a[0])+Math.abs(a.at(-1)),0)
}
const still=()=>{},perioden=new Set(),gewitter=[],winter=[]
// UPDATE-4.9.md in Karten-ID-Reihenfolge (Adlerauge ist swiss13).
const bestand49=[40,26,12,23,24,13,11,23,30,9,17,10,4]
// Zusätzliches Inventar aus den neuen Stadt- und Seewegen.
const ausbau54={
 1:{Buchbinderei:7,Zeitungsschalter:7},2:{Zollkontrolle:4},
 3:{Teilelager:8,Waschplatz:5},4:{Pflanztisch:2},
 5:{Bootswerkstatt:2},6:{Motorenservice:1},7:{Passwerkstatt:1}
}
let anlagen=0,bruchgut=0
function strahl(s,p,b){
 const d=Math.hypot(b.x-p.x,b.y-p.y,b.z-p.z)
 return wall(s,p,{x:(b.x-p.x)/d,y:(b.y-p.y)/d,z:(b.z-p.z)/d},d+.1)
}
for(let n=1;n<=13;n++){
 const id='swiss'+String(n).padStart(2,'0'),s=newGame(false,id),m=karte(id)
 s.difficulty='normal'
 stand(s,s.p.x,s.p.y,s.p.z)
 const ids=m.breakables.map(b=>b.damageId)
 assert.equal(new Set(ids).size,ids.length,id)
 const {dauer,schnee}=wetterlage(n,0)
 perioden.add(dauer)
 if(schnee)winter.push(n)
 const wetter=Array.from({length:dauer*10},(_,i)=>wetterlage(n,i/10))
 for(const k of ['wind','menge','wolken','nebel']){
  const a=wetter.map(w=>w[k])
  assert.ok(Math.min(...a)>=0&&Math.max(...a)-Math.min(...a)>.28,id+' '+k)
 }
 for(let t=0;t<dauer;t+=1.27){
  const a=wetterlage(n,t),b=wetterlage(n,t+.001)
  for(const k of ['x','z'])assert.ok(Math.abs((b[k]-a[k])*1000-a['v'+k])<.002)
 }
 const history=new Map(),ton=[],ort=new Map()
 function hoeren(q,t){
  s.t=t
  const probe={...s,p:{...s.p,x:q.x,y:q.boden,z:q.z}}
  swissSound(probe,history,key=>{gehoert.add(key);ton.push(key);return true},
   (key,p,v,r,rate,slew,id)=>ort.set(id,v),still,false)
 }
 const [schild,rad,leitung,mast]=m.anlagen
 const blitz=wetter.findIndex(w=>w.aufhellung>0),donner=wetter.findIndex(w=>w.donner!=null)
 if(donner>=0){
  gewitter.push(n)
  assert.ok(blitz>=0&&Math.abs((donner-blitz)/10-2.7)<.11)
  hoeren(mast,donner/10);hoeren(mast,donner/10)
  assert.equal(ton.filter(k=>k==='ferndonner').length,1)
 }
 for(let i=0;i<dauer*10;i++)hoeren(mast,i/10)
 history.clear();ton.length=0
 hoeren(schild,0)
 assert.ok(!ton.includes('anzeiger'))
 s.alert=2;hoeren(schild,.03);hoeren(schild,.08);s.alert=0
 assert.equal(ton.filter(k=>k==='anzeiger').length,1)
 for(let i=0;i<130;i++)hoeren(rad,i/10)
 assert.ok(ort.get('swiss/Abluft')>0&&ton.includes('lagerrasseln'))
 s.t=15
 assert.equal(m.anlagen.length,4)
 for(const b of m.anlagen){
  const p={x:b.x+3.25*b.nx,y:b.boden+1.52,z:b.z+3.25*b.nz}
  const h=strahl(s,p,b)
  assert.equal(h.body?.damageId,b.damageId,id+' '+b.raum)
  impact(s,h,{id:'rifle'},still)
  assert.equal(s.damage[b.damageId]?.level,1)
  anlagen++
 }
 assert.ok(s.clouds.some(q=>q.steam&&q.until===22&&Math.hypot(q.x-leitung.x,q.z-leitung.z)<1.2))
 hoeren(rad,16)
 assert.equal(ort.get('swiss/Abluft'),0)
 hoeren(leitung,16)
 assert.ok(ort.get('swiss/Leck')>0)
 hoeren(leitung,23)
 assert.equal(ort.get('swiss/Leck'),0)
 const ladung=m.props.filter(b=>b.bruchgut)
 const neu=ausbau54[n]??{}
 assert.equal(ladung.filter(b=>!Object.hasOwn(neu,b.room)).length,bestand49[n-1],id)
 for(const [raum,zahl] of Object.entries(neu))
  assert.equal(ladung.filter(b=>b.room===raum).length,zahl,id+' '+raum)
 for(const b of ladung){
  const key=b.damageId
  // Jeweils von der freien Seite auf die Mitte feuern.
  const p=[[1,0],[0,1],[-1,0],[0,-1]].map(([x,z])=>({
   x:b.x+x*(b.w/2+.74),y:b.y,z:b.z+z*(b.d/2+.74)
  })).find(p=>strahl(s,p,b).body?.damageId===key)
  assert.ok(p,id+' '+key)
  for(let i=0;i<2;i++){
   const h=strahl(s,p,b)
   assert.equal(h.body?.damageId,key)
   impact(s,h,{id:'pistol'},still)
   assert.equal(s.damage[key]?.level,i,key)
   if(!i){
    assert.equal(obstacle(s,b).h,b.h)
    if(b===ladung[0])assert.ok(lesen(JSON.stringify(s)),key+' Riss')
   }
   s.t+=.25
  }
  assert.equal(obstacle(s,b).h,.162)
  assert.notEqual(strahl(s,p,b).body?.damageId,key)
  bruchgut++
 }
 const geladen=lesen(JSON.stringify(s))
 assert.ok(geladen,id+' laden')
 assert.deepEqual(geladen.damage,s.damage)
 assert.deepEqual(wetterlage(n,geladen.t),wetterlage(n,s.t))
 s.damage[mast.damageId].level=7
 assert.equal(lesen(JSON.stringify(s)),null)
}
assert.equal(perioden.size,13)
assert.deepEqual(gewitter,[1,3,4,10])
assert.deepEqual(winter,[8,9,13])
for(const key of umwelt)assert.ok(gehoert.has(key),key)
// Die beiden Anfluggeräusche teilen sich die Bank mit dem Wetter.
// Erst der Funkauftrag darf den jeweiligen Motor auslösen.
for(const [art,key] of Object.entries(anflug)){
 assert(!gehoert.has(key),key)
 const s={p:{x:0,y:0,z:0},t:3,luftwahl53:art},toene=[]
 anmelden53(s,{start:s.t,ziel:{x:10,y:0,z:-20}},e=>{if(e.type==='sound')toene.push(e.name)})
 assert.deepEqual(toene,['radio',key],art)
}
assert.equal(bruchgut,242+37)
console.log('4.9 · 13 Wetterverläufe ·',anlagen,'Anlagen ·',bruchgut,'Deckungen · 6 Umgebungs- und 2 Fluggeräusche · Speichern und Laden')
