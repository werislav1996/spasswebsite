import assert from 'node:assert/strict'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {fundorte,menge,erreichbar,fundziel,entnehmen,vorhanden,fundtext,absichern,vorrat} from '../swiss-versorgung.js'
import {stand,dist,face,eyes} from '../space.js'
import {newGame,focus,step,available} from '../mission.js'
import {objektAktion} from '../aktionen.js'
import {zielId} from '../eingabeart.js'
import {versorgungsbild} from '../swiss-fundbild.js'
import {capacity,makeGun,maxReserve} from '../weapons.js'
import {hurt} from '../combat.js'

const stufen=['easy','normal','hard'],dt=1/120
const id=n=>'swiss'+String(n).padStart(2,'0')
// Einzelproben nach der Waffenaufnahme. Den echten Anfang inklusive
// Kontrollpunkt, Tod und erneutem Griff spielt swiss-neuversuch.mjs.
function ausgeruestet(s){
 if(s.op==='swiss01')s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 return s
}
const neu=(n,difficulty='normal')=>ausgeruestet(Object.assign(newGame(false,id(n)),{difficulty}))
const manuell={autoAmmo:false,autoCare:false}
function anvisieren(s,f){
 const {p}=s,m=karte(s.op),b=fundziel(f)
 for(const r of [1.21,1.72,.87,2.11])for(let j=0;j<16;j++){
  const x=f.x+r*Math.sin(j*Math.PI/8),z=f.z+r*Math.cos(j*Math.PI/8),y=untergrund(m,x,z,f.y)
  if(Math.abs((f.boden??f.y)-y)>.02||!stand(s,x,y,z))continue
  Object.assign(p,{x,y,z,ground:true,vy:0})
  p.yaw=face(p,b);p.pitch=Math.atan2(b.y-eyes(p).y,dist(p,b))
  if(!erreichbar(s,f))continue
  let q=focus(s)
  for(let k=0;k<q?.count;k++){
   if(q.key==='vorrat'&&q.extra===f.id)return q
   q=focus(s,true)
  }
 }
 throw Error('Kein Fokus '+f.id)
}
// Mit denselben Modellaufrufen wie buildSwiss. Die lokale Probe misst
// Auflage und Sichtbarkeit, ohne eine WebGL-Ansicht zu simulieren.
function modelle(m){
 const gruppen=new Map(),bewegt=[]
 let aktuell
 versorgungsbild({
  cyl(){},wire(){},shade(){},sign(){},
  begin(x,y,z){return aktuell={x,y,z,rotation:{},unten:Infinity,teile:0}},
  box(x,y,z,w,h,d){
   assert([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0)
   if(!aktuell)return
   aktuell.unten=Math.min(aktuell.unten,y-h/2)
   aktuell.teile++
  },
  end(){
   assert(Math.abs(aktuell.unten-aktuell.y)<1e-7&&aktuell.teile>2,aktuell.name)
   gruppen.set(aktuell.name,aktuell)
  }
 },m,bewegt)
 return (s,f)=>{
  for(const aktualisieren of bewegt)aktualisieren(s)
  const q=gruppen.get('Vorrat · '+f.id)
  assert.deepEqual([q.x,q.y,q.z],[f.x,f.y,f.z])
  assert.equal(q.visible,vorhanden(s,f))
 }
}
let anzahl=0
for(let n=1;n<=12;n++)for(const [i,d] of stufen.entries()){
 const s=neu(n,d),m=karte(s.op),liste=fundorte(s),bild=modelle(m)
 assert.equal(s.sw.vorrat.profil,d)
 assert.equal(new Set(liste.map(f=>f.id)).size,liste.length)
 assert(lesen(JSON.stringify(s)),s.op+' Kapitelstart '+d)
 for(const typ of ['hp','armor','ammo']){
  assert.equal(liste.filter(f=>f.typ===typ&&f.rang).length,5-i)
  for(const weg of m.guides){
   if(n===1){
    const a=weg.find(r=>['Versand','Papierlager'].includes(r.name))
    assert(a&&m.links[a.i].some(([i])=>m.points[i]===m.nodes.Sanitätsraum))
    assert(liste.some(f=>f.raum==='Sanitätsraum'&&f.typ===typ&&!f.rang))
   }else assert(weg.some(r=>liste.some(f=>f.raum===r.name&&f.typ===typ&&!f.rang)),s.op+' Grundangebot')
  }
 }
 // Lokale Eingabeprobe. In Mission 03 beginnt die Fahrt bereits am Steuer.
 // Für den Zugriff zu Fuss an der Raststätte die Sitzzuordnung hier lösen.
 s.sw.seat=null
 for(const e of s.enemies)e.stun=1e5
 for(const f of liste){
  if([1,4,6,7,12].includes(n)){
   // In Meggen ist die Auflage ein regulärer Baukörper, in den anderen
   // Karten ist die Platte zusätzlich bei der Ablage hinterlegt.
   const platte=n===1?m.ablagen.find(q=>q.f===f).platte:
    n===4?m.solids.find(b=>b.id==='Ablage '+f.id.slice(m.id.length+1)&&b.y+b.h/2===f.y):
    n===12?m.bernAblagen.get(f.raum+'/'+f.typ).platte:
    (n===6?m.werftAblagen:m.bergablagen).get(f.id).platte
   assert(m.solids.includes(platte)&&platte.y+platte.h/2===f.y&&f.y>f.boden,f.id+' Auflage')
   assert(Math.abs(f.x-platte.x)<=platte.w/2&&Math.abs(f.z-platte.z)<=platte.d/2,f.id+' Auflagefläche')
   assert.equal(untergrund(m,f.x,f.z,f.boden+.16),f.boden,f.id+' Boden')
  }else{
   assert(m.decks.some(([l,r,h,v,y])=>f.y===y&&f.x>l+.34&&f.x<r-.34&&f.z>h+.24&&f.z<v-.24),f.id+' fehlt Boden')
   for(const dx of [-.34,0,.34])for(const dz of [-.23,0,.23])
    assert.equal(untergrund(m,f.x+dx,f.z+dz,f.y+.16),f.y,f.id+' Höhe')
   assert(stand(s,f.x,f.y,f.z,.36),f.id+' Stellplatz')
  }
  assert(available(s,f.id))
  s.p.hp=2;s.p.armor=0
  for(const g of s.w.slots)g.reserve=0
  const q=anvisieren(s,f),meldungen=[]
  bild(s,f)
  assert.equal(objektAktion(s,q).icon,{hp:'med',armor:'shield',ammo:'ammo'}[f.typ])
  assert(q.text.includes('+'))
  const eingabe={...manuell,use:true}
  if(anzahl%2)eingabe.touchZiel=zielId(s,q)
  step(s,eingabe,dt,e=>{if(e.type==='versorgung')meldungen.push(e)})
  assert.equal(meldungen.length,1,f.id+' Aktion ('+q.text+')')
  assert.equal(meldungen[0].id,f.id)
  const daten=s.sw.vorrat.funde[f.id]
  assert(daten.erreicht>0&&daten.genommen>0&&daten.genommen===meldungen[0].amount)
  bild(s,f)
  anzahl++
 }
}
console.log(anzahl,'Fundorte über 36 Pläne, jeweils Standfläche, Fokus, Touch-/Tasteneingabe und Entnahme')
const fund=(s,art)=>fundorte(s).find(f=>f.art===art)
const laden=s=>{
 const neu=lesen(JSON.stringify(s));assert(neu,s.op+' '+s.difficulty+' Speichern und Laden')
 assert.deepEqual(neu.sw.vorrat,s.sw.vorrat)
 return neu
}
for(const [j,d] of stufen.entries()){
 const s=neu(1,d),g=s.w.slots[1],klein=fund(s,'klein'),n=[45,30,23][j]
 assert.equal(capacity(g),30)
 g.reserve=0
 anvisieren(s,klein)
 const vorher=JSON.stringify(s.sw.vorrat)
 assert.equal(menge(s,klein),n)
 assert(fundtext(s,klein).includes('+'+n))
 assert.equal(JSON.stringify(s.sw.vorrat),vorher)
 assert.equal(entnehmen(s,klein),n)
 assert.equal(entnehmen(s,klein),0)
 assert.equal(g.reserve,n);assert.equal(g.mag,30)
 assert(!vorhanden(s,klein));assert(!available(s,klein.id))
 assert.equal(laden(s).w.slots[1].reserve,n)
 // Volle Reserve, Restmenge, Ortswechsel und Waffentausch.
 const t=neu(1,d),a=fund(t,'klein'),mp=t.w.slots[1],limit=maxReserve(mp.id)
 anvisieren(t,a);mp.reserve=limit
 assert.equal(entnehmen(t,a),0);assert.equal(menge(t,a),n)
 mp.reserve-=4;assert.equal(entnehmen(t,a),4)
 for(const falsch of [p=>p.rest++,p=>p.rest=-1,p=>p.magazine='kaputt',p=>p.id='unbekannt',p=>p.sorte='explosive']){
  const u=structuredClone(t);falsch(u.sw.vorrat.funde[a.id].packungen[0]);assert.equal(lesen(JSON.stringify(u)),null,String(falsch))
 }
 const weiter=laden(t)
 assert.equal(menge(weiter,a),n-4)
 weiter.w.slots[1]=makeGun('pump')
 assert.equal(entnehmen(weiter,a),0)
 weiter.w.slots[1]=mp;mp.reserve=0
 assert.equal(entnehmen(weiter,a),n-4)
 assert.equal(entnehmen(weiter,a),0)
 const u=neu(1,d),k=fund(u,'gross')
 anvisieren(u,k)
 for(const g of u.w.slots)g.reserve=0
 assert.equal(entnehmen(u,k),[200,150,100][j])
 assert.deepEqual(u.w.slots.map(g=>g.reserve),[0,30*[4,3,2][j],20*[4,3,2][j]])
 assert(!vorhanden(laden(u),k))
 const v=neu(1,d),box=fund(v,'gross')
 v.w.slots[1]=makeGun('rocket');v.w.slots[1].reserve=0
 v.w.slots[2]=makeGun('gl');v.w.slots[2].reserve=0
 anvisieren(v,box)
 assert.equal(entnehmen(v,box),2)
 assert.equal(entnehmen(v,box),0)
 assert.equal(entnehmen(v,fund(v,'klein')),0)
 const w=neu(1,d),set=fund(w,'set'),schutz=fund(w,'ersatz'),p=w.p
 anvisieren(w,set)
 assert.equal(entnehmen(w,set),0)
 p.hp=92;assert.equal(entnehmen(w,set),8);assert.equal(p.hp,100)
 assert.equal(menge(w,set),[42,32,22][j])
 anvisieren(w,schutz);p.armor=0
 assert.equal(entnehmen(w,schutz),[24,20,15][j])
 assert.equal(p.hp,100)
 const fort=laden(w);fort.p.hp=40;fort.p.armor=30
 anvisieren(fort,set)
 assert.equal(entnehmen(fort,set),[42,32,22][j])
 assert.equal(fort.p.armor,30)
 assert.equal(menge(fort,schutz),0)
 const z=neu(1,d),plate=fund(z,'platte')
 anvisieren(z,plate);z.p.armor=29
 assert.equal(entnehmen(z,plate),1)
 assert.equal(menge(z,plate),[11,9,7][j])
 assert.equal(entnehmen(z,plate),0)
}
{
 const s=neu(1),p=s.p,q=fund(s,'verband')
 anvisieren(s,q);p.hp=40
 step(s,{autoCare:false,autoAmmo:true},dt)
 assert.equal(p.hp,40);assert.equal(s.sw.vorrat.funde[q.id].erreicht,20)
 const t=focus(s)
 step(s,{...manuell,use:true,touchZiel:zielId(s,t)+'-veraltet'},dt)
 assert.equal(p.hp,40)
 step(s,{autoCare:true,autoAmmo:false},dt);assert.equal(p.hp,60)
 step(s,{autoCare:true,autoAmmo:false},dt);assert.equal(p.hp,60)
 const a=fund(s,'klein');anvisieren(s,a)
 const g=s.w.slots[1];g.reserve=50
 step(s,{autoCare:true,autoAmmo:false},dt);assert.equal(g.reserve,50)
 step(s,{autoCare:false,autoAmmo:true},dt);assert.equal(g.reserve,80)
 const set=fund(s,'set');anvisieren(s,set);p.hp=67
 step(s,{autoCare:true},dt);assert.equal(p.hp,67)
 // Eine geschlossene Tür und die Decke sperren auch die Automatik.
 const bad=neu(1),b=fund(bad,'verband'),m=karte(bad.op)
 bad.p.hp=30
 Object.assign(bad.p,{x:b.x,y:b.y-4,z:b.z})
 assert(!erreichbar(bad,b));assert.equal(entnehmen(bad,b),0)
 const tuer=m.doors.find(t=>t.from===b.raum||t.to===b.raum)
 const r=m.nodes[b.raum],dx=tuer.w<tuer.d?Math.sign(tuer.x-r.x):0,dz=dx?0:Math.sign(tuer.z-r.z)
 const test={...b,x:tuer.x-.6*dx,z:tuer.z-.6*dz}
 Object.assign(bad.p,{x:tuer.x+.6*dx,y:r.y,z:tuer.z+.6*dz})
 assert(!erreichbar(bad,test))
 bad.sw.doors[tuer.id].open=1;assert(erreichbar(bad,test))
}
for(const [i,d] of stufen.entries()){
 const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)},l=lauf(storage)
 const s=ausgeruestet(l.start(1,false,d)),alt=l.start(1,true,d),k=fund(s,'verband')
 anvisieren(s,k);s.p.hp=80;entnehmen(s,k)
 assert.equal(menge(alt,k),[25,20,15][i])
 assert.equal(l.start(1,true,d).sw.vorrat.funde[k.id].genommen,0)
 assert.equal(l.start(1,false,stufen[(i+1)%3]).sw.vorrat.profil,stufen[(i+1)%3])
 const mp=s.w.slots[1],mag=mp.mag,sicherung=[]
 s.p.hp=13;s.p.armor=1;mp.reserve=2
 const ort=karte(s.op).nodes.Gemeinschaftshof
 Object.assign(s.p,{x:ort.x,y:ort.y,z:ort.z})
 step(s,manuell,dt,e=>{
  if(e.type!=='swissSave')return
  assert.equal(s.checkpoint,2)
  assert.deepEqual([s.p.hp,s.p.armor,mp.reserve,mp.mag],[[80,20,60,mag],[60,10,30,mag],[40,5,15,mag]][i])
  assert(l.schreibe(s))
  sicherung.push(structuredClone(s))
 })
 assert.equal(sicherung.length,1)
 const fort=lauf(storage).weiter()
 assert.deepEqual(fort.sw.vorrat,s.sw.vorrat)
 assert.equal(fort.p.hp,s.p.hp);assert.equal(fort.w.slots[1].reserve,mp.reserve)
 fort.p.hp=5;fort.p.armor=0;fort.w.slots[1].reserve=1
 absichern(fort,2,()=>{})
 assert.deepEqual([fort.p.hp,fort.p.armor,fort.w.slots[1].reserve],[5,0,1])
 hurt(fort,500,{x:11,y:0,z:11},()=>{})
 assert.equal(fort.mode,'dead')
 const wieder=lauf(storage).weiter()
 assert.equal(wieder.mode,'play');assert.deepEqual(wieder.sw.vorrat,sicherung[0].sw.vorrat)
 assert.equal(wieder.p.hp,sicherung[0].p.hp)
 const historisch=structuredClone(sicherung[0]);delete historisch.sw.vorrat;delete historisch.sw.nachschub
 historisch.p.hp=7;historisch.p.armor=2;historisch.w.slots[1].reserve=3
 const migriert=lesen(JSON.stringify(historisch));assert(migriert)
 absichern(migriert,2,()=>{})
 assert.deepEqual([migriert.p.hp,migriert.p.armor,migriert.w.slots[1].reserve],[7,2,3])
 laden(migriert)
 for(const aendern of [
  v=>delete v.funde[k.id],v=>v.funde[k.id].genommen=-1,v=>v.funde[k.id].genommen=1000,
  v=>v.funde[k.id].erreicht=null,v=>v.profil='unbekannt',v=>v.notreserve=-1,
  v=>delete v.kontrollpunkte[2],v=>v.kontrollpunkte[2].hp=101,v=>v.kontrollpunkte[6]={hp:1,armor:1,ammo:1}
 ]){
  const ungültig=structuredClone(sicherung[0]);aendern(ungültig.sw.vorrat)
  assert.equal(lesen(JSON.stringify(ungültig)),null,String(aendern))
 }
}
{
 for(const regel of ['spar','ueberleben','ohne']){
  const s=neu(1),g=s.w.slots[1],a=fund(s,'klein'),m=fund(s,'set')
  s.rules=[regel];g.reserve=0;s.p.hp=1;s.p.armor=0
  absichern(s,2,()=>{})
  assert.deepEqual([s.p.hp,s.p.armor,g.reserve],{spar:[60,10,0],ueberleben:[1,0,0],ohne:[1,10,30]}[regel])
  anvisieren(s,a);assert.equal(entnehmen(s,a),{spar:10,ueberleben:15,ohne:30}[regel])
  if(regel==='ohne')assert(!vorhanden(s,m))
 }
 const s=neu(1),g=s.w.slots[0]
 g.mag=0;g.reserve=0
 step(s,manuell,dt)
 assert.equal(vorrat(s).notreserve,12)
 assert.equal(laden(s).sw.vorrat.notreserve,12)
}
{
 const s=neu(1,'hard'),g=s.w.slots[1],f=fund(s,'klein')
 g.magazine='long';g.reserve=0;g.mag=9
 anvisieren(s,f)
 assert.equal(entnehmen(s,f),30)
 assert.equal(g.mag,9)
 const v=neu(1,'normal'),a=fund(v,'gross')
 v.w.slots[1]=makeGun('rocket');v.w.slots[2].reserve=0
 v.w.slots[1].reserve=0;v.p.hp=85;v.p.armor=30
 absichern(v,2,()=>{})
 assert.equal(v.w.slots[1].reserve,0)
 assert.equal(v.w.slots[2].reserve,20)
 assert.deepEqual([v.p.hp,v.p.armor],[85,30])
 anvisieren(v,a)
 v.w.slots[2].reserve=maxReserve('sg550')
 assert.equal(entnehmen(v,a),1)
 assert.equal(menge(v,a),60)
 assert.equal(entnehmen(v,a),0)
 v.w.slots[2].reserve=0
 assert.equal(entnehmen(v,a),60)
 assert.equal(menge(v,a),0)
}
console.log('Swissman · Modelle, Teilentnahmen, Automatik, Regeln, Speicherprüfung, Altstände, Kontrollpunkte und Tod bestanden')
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
function alteStaende(root){
 let teil=0,fahrten=0
 const besucht=new Set(),dateien=readdirSync(root).filter(f=>f.endsWith('.json'))
 for(const file of dateien){
  const raw=readFileSync(join(root,file),'utf8'),alt=JSON.parse(raw),s=lesen(raw)
  assert(s,file)
  assert(!alt.sw.vorrat)
  besucht.add(s.op)
  const bestand=s=>[s.p.hp,s.p.armor,...s.w.slots.map(g=>[g?.mag,g?.reserve])]
  assert.deepEqual(bestand(s),bestand(alt))
  if(s.checkpoint>1)absichern(s,s.checkpoint,()=>{})
  assert.deepEqual(bestand(s),bestand(alt))
  const neu=laden(s)
  assert(fundorte(neu).every(f=>!neu.sw.vorrat.funde[f.id].genommen))
  if(neu.sw.seat||neu.p.motion||neu.transit){fahrten++;continue}
  const f=fund(neu,'set'),vor=menge(neu,f)
  neu.p.hp=92
  anvisieren(neu,f)
  assert.equal(entnehmen(neu,f),8)
  const wieder=laden(neu)
  assert.equal(wieder.p.hp,100)
  assert.equal(menge(wieder,f),vor-8)
  assert.equal(entnehmen(wieder,f),0)
  assert.equal(menge(lesen(raw),f),vor)
  teil++
 }
 assert.equal(besucht.size,12)
 assert(teil>0)
 console.log(dateien.length,'Altstände aus zwölf Missionen,',teil,'Teilentnahmen zu Fuss und',fahrten,'Fahrten/Übergänge ohne Entnahme')
}
if(process.argv[2]==='--alt')for(const root of process.argv.slice(3))alteStaende(root)
