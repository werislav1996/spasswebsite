// Auf der Basis --sichern <leeres Verzeichnis>, nach dem Umbau --lesen <Verzeichnis>.
// Keine Produktionsprofile. Die Momentaufnahmen stammen aus laufenden 120-Hz-Spielen.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {stand,len} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {vorEinstieg} from './swiss-fernstation.mjs'

const [befehl,ordner]=process.argv.slice(2)
const m=karte('swiss10')
// Lokale Grundrisswerte in Weltkoordinaten, einschliesslich des zweiten Streifengängers.
const anfang=newGame(false,m.id)
for(const [i,[x,z]] of [[6.2,4.8],[15.6,14.7],[19.6,7.9],[11.2,8.5]].entries()){
 const e=anfang.enemies[i+12]
 assert.equal(e.posten,'swiss10/C/'+(i+12))
 assert(len(e,{x:x-12,y:8,z:z-16})<.001)
 assert(stand(anfang,e.x,e.y,e.z,.26,1.72),e.posten+' im Hindernis')
}
const namen=['stiege','konsole','fahrt','ausstieg','rueckkehr','ausgang']
function vergleichen(text,name){
 const vor=JSON.parse(text),s=lesen(text)
 assert(s,'Laden '+name)
 for(const key of ['op','stage','t','p','enemies','damage'])assert.deepEqual(s[key],vor[key],name+' '+key)
 for(const key of ['doors','seat','ride','flugplatz','konvoi','vorrat','reserve','passed','carry'])
  assert.deepEqual(s.sw[key],vor.sw[key],name+' '+key)
 assert.deepEqual(s.w.slots,vor.w.slots)
 if(!s.sw.seat)assert(stand(s,s.p.x,s.p.y,s.p.z,.32,1.75),name+' Standplatz belegt')
 if(name==='konsole'){
  assert.equal(fahrtZiel(s,m)?.aktion,'ein')
  assert.equal(s.sw.flugplatz.start,null)
  // Isolierte Negativproben, keine Wegnachweise.
  for(const [x,y,z] of [[-.5,8,-6.5],[-.5,0,-2.5]]){
   const kopie=structuredClone(s)
   Object.assign(kopie.p,{x,y,z})
   assert(!fahrtZiel(kopie,m),'Fernzugriff durch Rückwand oder Decke')
  }
  const vorbei=structuredClone(s)
  for(let i=0;i<50;i++)step(vorbei,{x:1},1/120,()=>{})
  assert.equal(vorbei.sw.seat,null)
  assert.equal(vorbei.sw.flugplatz.start,null)
  step(s,{use:true},1/120,()=>{})
  assert.equal(s.sw.seat,'ac')
 }
 console.log(name,vor.t.toFixed(2),vor.sw.flugplatz.kurs,vor.sw.flugplatz.sekunden.toFixed(2),vor.sw.seat)
}
function sichern(){
 const db=new Map(),profil=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
 const offen=new Set(namen)
 function speichere(name,s){
  if(!offen.delete(name))return
  assert(profil.schreibe(s),name+' '+profil.hinweis())
  const text=db.get('nassfutter.fehldruck.swissman.v1.aktuell')
  if(ordner)writeFileSync(join(ordner,name+'.json'),text,{flag:'wx'})
  vergleichen(text,name)
 }
 speichere('konsole',vorEinstieg(10,'normal'))
 const s=newGame(false,'swiss10')
 s.difficulty='normal'
 spielen(s,0,()=>{},{nachTakt(g){
  const f=g.sw.flugplatz
  if(!g.sw.seat&&f.start===null&&len(g.p,m.nodes.Werkstiege)<3)speichere('stiege',g)
  if(f.sekunden>18&&g.sw.seat&&f.wagen.speed>0)speichere('fahrt',g)
  if(f.ausladen>2.3&&f.fuss[1]===0)speichere('ausstieg',g)
  if(!g.sw.seat&&g.sw.passed.ac)speichere('rueckkehr',g)
  if(len(g.p,m.nodes.Fahrzeugausgang)<7&&g.mode==='play')speichere('ausgang',g)
 }})
 assert.deepEqual([...offen],[])
}
if(befehl==='--lesen'){
 for(const name of namen)vergleichen(readFileSync(join(ordner,name+'.json'),'utf8'),name)
 // --sichern läuft auch auf der alten Basis vor Einführung der Rangfolge.
 const {kapitel,nachfolger}=await import('../swiss-reihenfolge.js')
 const {atlas}=await import('../swiss-atlas.js')
 assert.deepEqual([9,10,11].map(n=>kapitel(atlas[n-1])),
  ['10 Weisser Tod','11 Schwarzer Himmel','12 Stahlgewitter'])
 assert.equal(nachfolger(9),10)
 assert.equal(nachfolger(10),11)
 const prefix='nassfutter.fehldruck.swissman.v1.'
 const raw=readFileSync(join(ordner,'fahrt.json'),'utf8')
 const db=new Map([[prefix+'kapitel','10'],[prefix+'aktuell',raw]])
 const speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 for(let i=0;i<2;i++){
  const profil=lauf(speicher),aktiv=profil.weiter()
  assert.equal(profil.frei(),11)
  assert.equal(aktiv.op,'swiss10')
  assert.equal(kapitel(atlas[aktiv.sw.n-1]),'11 Schwarzer Himmel')
  assert.equal(aktiv.sw.seat,'ac')
  assert.deepEqual(aktiv.sw.flugplatz,JSON.parse(raw).sw.flugplatz)
  assert.equal(db.get(prefix+'aktuell'),raw)
  assert.equal(db.get(prefix+'kapitel'),'10')
  assert.deepEqual(JSON.parse(db.get(prefix+'freigabe.v2')),{version:2,rang:11,ende:false})
 }
 console.log('Altes aktives swiss10 als Kapitel 11 geladen, Folge 10 → 11 → 12 geprüft')
}else{
 if(befehl){assert.equal(befehl,'--sichern');mkdirSync(ordner,{recursive:true})}
 sichern()
}