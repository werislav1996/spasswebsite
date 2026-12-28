// Gezielte Gegenproben zusätzlich zu den vollständigen Eingabeläufen.
// Die einzelnen Situationen können so auch ohne eine ganze Kampagne geprüft werden.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {kennung} from '../swiss-reihenfolge.js'
import {lesen} from '../swiss-lauf.js'
import {aufgabe} from '../swiss-auftrag.js'
import {flugauftrag} from '../swiss-flugplatz.js'
import {werfer} from '../swiss-flugabwehr.js'
import {dienstort,bewegteBauten,verkehr} from '../swiss-requisiten.js'
import {glasbruch} from '../swiss-glas.js'
import {klingeln} from '../swiss-villa-wache.js'
import {schalter} from '../swiss-reduit-einsatz.js'
import {adlerAnzeige} from '../swiss-adlerauge-anzeige.js'
import {zivilpunkt} from '../swiss-adlerauge-drohnen.js'
import {stand,clear,dist,eyes,face} from '../space.js'

const start=n=>Object.assign(newGame(false,kennung(n)),{difficulty:'normal'})
const lade=s=>lesen(JSON.stringify(s))
const fahrzeug=(s,id)=>s.sw.konvoi.find(v=>v.id===s.op+'/'+id)
const ziel=s=>aufgabe(s)[3].split('/')[1]
{
 const s=start(9),v=fahrzeug(s,'leitung'),heli=fahrzeug(s,'R3')
 s.sw.passed.gondel=true;s.sw.seat='heli'
 v.amDeck=true;heli.zustand='unterwegs';s.p.x=850
 s.sw.oberalp={erkannt:false,verdeckt:false}
 assert.equal(ziel(s),'transport')
 s.sw.oberalp.verdeckt=true;assert.equal(ziel(s),'grat')
 s.sw.oberalp.erkannt=true;assert.equal(ziel(s),'talflug')
 v.hp=0;assert.equal(ziel(s),'alarmstart')
 heli.x+=80;assert.deepEqual(aufgabe(s)[1],[heli.x,heli.y+2,heli.z])
 s.enemies[heli.sitze[1]].disarmed=true;assert.equal(ziel(s),'gratflug')
 const wache=fahrzeug(s,'piste')
 s.p.x=2630;wache.zustand='unterwegs'
 assert.equal(ziel(s),'piste')
 wache.defekt=true;assert.equal(ziel(s),'landung')
}
{
 const s=start(10),f=s.sw.flugplatz
 s.sw.seat='ac'
 f.trupp.abfahrt=1
 assert.equal(ziel(s),'trupp')
 for(const ergebnis of ['sicher','teilweise','ausfall']){
  f.ergebnis=ergebnis
  assert.notEqual(ziel(s),'trupp')
  assert.equal(ziel(s),flugauftrag(s).abschnitt)
 }
 f.ansage=true
 const eskort=fahrzeug(s,'escort')
 eskort.zustand='unterwegs'
 assert.equal(ziel(s),'geleit')
 eskort.hp=0;fahrzeug(s,'R3').hp=0
 assert.equal(ziel(s),'aufstehen')
 assert.equal(aufgabe(s)[1],null)
}
{
 const s=start(6)
 assert.equal(werfer(s).length,6)
 for(const key of ['boot6','boot7'])assert.equal(fahrzeug(s,key).sitze.length,3)
 assert(lade(s))
 delete s.sw.erweiterung
 assert.equal(lade(s),null)
}
for(const gerettet of [0,7,8]){
 const s=start(8),m=karte(s.op)
 if(gerettet)s.sw.gerettet=gerettet
 if(gerettet===7)s.sw.reserve[1].geräusch={t:s.t,x:5,y:0,z:27}
 Object.assign(s.p,{x:4.5,y:0,z:27})
 assert(clear(s,eyes(s.p),schalter))
 step(s,{},1/120)
 assert.equal(!!s.sw.umleitung,gerettet===8)
 if(gerettet<8){
  assert.equal(focus(s)?.key,'strom')
  step(s,{use:true},1/120)
 }
 const q=lade(s)
 assert(q?.sw.umleitung&&focus(q)?.key!=='strom')
 const r=q.sw.reserve[1]
 assert.notEqual(r.status,'bereit')
 for(const i of r.ids)assert.deepEqual(q.enemies[i].einsatz,['Kabelgang','Montageweg','Maschinensaal'])
 const offen=m.doors.filter(d=>['Pumpenraum','Wasserwerk','Schaltnische'].includes(d.to))
 assert.equal(offen.length,3)
 for(const d of offen)assert.equal(q.sw.doors[d.id].ziel,1)
}
{
 const s=start(4),m=karte(s.op),uhren=m.props.filter(p=>p.type==='uhr')
 assert.equal(uhren.length,3)
 for(const u of uhren){
  const {x,z}=u,y=m.nodes[u.room].y
  Object.assign(s.p,{x,y,z:z+1.8})
  assert(stand(s,x,y,z+1.8))
  const a=eyes(s.p)
  s.p.yaw=face(a,u);s.p.pitch=Math.atan2(u.y-a.y,dist(a,u))
  assert.equal(focus(s)?.key,'wecker')
  step(s,{use:true},1/120)
  const kopie=lade(s),rufe=[],klang=[]
  assert.equal(kopie?.sw.wecker?.raum,u.room)
  const pruefe=t=>{
   kopie.t=kopie.sw.wecker.ab+t
   klingeln(kopie,m,e=>klang.push(e.name),(_,ort)=>rufe.push(ort))
  }
  pruefe(3.99);assert.deepEqual(rufe,[])
  pruefe(4);pruefe(5);pruefe(12)
  assert.equal(rufe.length,1)
  assert.deepEqual([rufe[0].x,rufe[0].z],[x,z])
  assert.deepEqual(klang,['bell'])
  assert.equal(kopie.sw.wecker,undefined)
  delete s.sw.wecker
  step(s,{},1/120)
 }
}
{
 const s=start(1),m=karte(s.op)
 const scheiben=m.scheiben.filter(q=>q.schaufenster)
 assert.equal(new Set(scheiben.map(b=>b.schaufenster)).size,4)
 for(const body of scheiben){
  const effekte=[],hit={body,at:body}
  assert(glasbruch(s,hit,e=>effekte.push(e)))
  assert(!glasbruch(s,hit,e=>effekte.push(e)))
  assert.equal(effekte.filter(e=>e.type==='impact').length,5)
 }
 assert(lade(s))
}
for(const id of ['nacht','gepaeck','r17']){
 const s=start(id==='nacht'?1:2),q=s.sw
 const {x,y,z}=dienstort(id,0)
 const box=()=>bewegteBauten(s).find(b=>b.kind===id)
 const b=box()
 assert.equal(b.x,x)
 s.enemies=[]
 Object.assign(s.p,{x:b.right+.4,y,z})
 q.phase=4;q.evidence=true
 verkehr(s,.1);assert.equal(q.verkehr[id],0)
 s.p.z+=5
 for(let i=0;i<300;i++)verkehr(s,.1)
 assert.equal(q.verkehr[id],1)
 assert.equal(box().x,dienstort(id,1).x)
}
{
 const s=start(13),q=s.sw.adlerauge.zug
 q.angriff={art:'perron',quelle:0,ziel:0,ab:0,bis:9}
 const p=zivilpunkt(q,0),text=[],winkel=[]
 Object.assign(s.p,{x:p.x,y:p.y-1,z:p.z+1})
 const c=new Proxy({measureText:()=>({width:50}),fillText:t=>text.push(t),rotate:w=>winkel.push(w)},
  {get:(o,k)=>o[k]??(()=>{})})
 const zeichnen=()=>adlerAnzeige(c,s,1280,720,()=>({x:400,y:240,visible:true}),false,false,{})
 zeichnen()
 assert(Number.isFinite(winkel[0]))
 assert(text.includes('9.0 s'))
 text.length=0
 s.clouds.push({...p,until:s.t+3})
 zeichnen()
 assert(!text.includes('9.0 s'))
}
console.log('Flugziele, Pistenwache, Boote, Notstrom, Uhren, Schaufenster, Verkehr und Zugwarnung geprüft.')
