// Geometrieproben mit unabhängigen Messpunkten, danach reale Eingaben
// ab dem unveränderten Kapitelanfang. Kein Setzen der Spielfigur.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {fundorte,menge,fundziel} from '../swiss-versorgung.js'
import {versorgungsbild} from '../swiss-fundbild.js'
import {face,angle,dist,eyes,stand,clear,path} from '../space.js'
import {gang} from '../swiss-wege.js'
import {zielId} from '../eingabeart.js'
import {patronen} from '../beute.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss07')
function start(difficulty){
 const s=newGame(false,'swiss07')
 s.difficulty=difficulty
 return s
}
function laden(s){
 const t=lesen(JSON.stringify(s))
 assert(t,'Laden des regulären Spielstands')
 assert.deepEqual(t.sw.vorrat,s.sw.vorrat)
 assert.deepEqual(t.w.slots,s.w.slots)
 return t
}
const schnitt=(a,b)=>['x','y','z'].every((k,i)=>{
 const mass=['w','h','d'][i]
 return Math.abs(a[k]-b[k])<(a[mass]+b[mass])/2-.0001
})
// Unterkante und Grundriss der wirklich gezeichneten Packung mit der
// Auflage vergleichen, auch bei einem um 90 Grad gedrehten Spind.
function modellprobe(liste){
 let gruppe
 const gesehen=new Set()
 versorgungsbild({
  begin(x,y,z){return gruppe={x,y,z,rotation:{},unten:Infinity,breite:0,tiefe:0}},
  box(x,y,z,w,h,d){
   gruppe.unten=Math.min(gruppe.unten,y-h/2)
   gruppe.breite=Math.max(gruppe.breite,Math.abs(gruppe.x-x)+w/2)
   gruppe.tiefe=Math.max(gruppe.tiefe,Math.abs(gruppe.z-z)+d/2)
  },
  end(){
   const f=liste.find(f=>gruppe.name==='Vorrat · '+f.id)
   assert(f&&!gesehen.has(f.id),gruppe.name)
   gesehen.add(f.id)
   const {platte}=m.bergablagen.get(f.id),quer=Math.abs(Math.sin(f.winkel))>.99
   assert.equal(gruppe.rotation.y??0,f.winkel)
   assert(Math.abs(gruppe.unten-f.y)<1e-7,f.id+' Modellhöhe')
   assert(Math.abs(gruppe.x-platte.x)+(quer?gruppe.tiefe:gruppe.breite)<=platte.w/2,f.id+' Breite')
   assert(Math.abs(gruppe.z-platte.z)+(quer?gruppe.breite:gruppe.tiefe)<=platte.d/2,f.id+' Tiefe')
  }
 },m,[])
 assert.equal(gesehen.size,liste.length)
}
// Volumen mit den originalen Startwaffen von 7365f32, Munition in Schuss.
for(const [d,werte] of Object.entries({easy:[21,355,144,605],normal:[18,290,120,390],hard:[15,140,76,236]})){
 const s=start(d),liste=fundorte(s)
 const summe=typ=>liste.reduce((n,f)=>n+(f.typ===typ?menge(s,f):0),0)
 assert.deepEqual([liste.length,...['hp','armor','ammo'].map(summe)],werte)
 assert.equal(new Set(liste.map(f=>f.id)).size,liste.length)
 assert(!liste.some(f=>['Wendeplatz','Steinbrücke','Festungstor'].includes(f.raum)))
 for(const weg of m.guides)for(const typ of ['hp','armor','ammo'])
  assert(weg.some(p=>liste.some(f=>!f.rang&&f.raum===p.name&&f.typ===typ)))
 laden(s)
 if(d!=='easy')continue
 assert.equal(m.bergablagen.size,liste.length)
 modellprobe(liste)
 for(const f of liste){
  const {platte,teile}=m.bergablagen.get(f.id)
  assert(m.solids.includes(platte)&&f.y===platte.y+platte.h/2&&f.boden<f.y,f.id+' Auflage')
  for(const b of teile)for(const a of m.solids)
   assert(teile.includes(a)||!schnitt(a,b),f.id+' schneidet '+a.kind+' '+a.x+'/'+a.z)
  const normal=t=>({x:f.x+t*Math.sin(f.winkel),y:f.boden,z:f.z+t*Math.cos(f.winkel)})
  const vor=normal(1.43),ziel=fundziel(f)
  assert.equal(untergrund(m,vor.x,vor.z,vor.y),f.boden,f.id+' Zugangshöhe')
  assert(stand(s,vor.x,vor.y,vor.z),f.id+' Standfläche')
  assert(ziel.y-vor.y<=1.32&&clear(s,eyes(vor),ziel,.025),f.id+' Sicht')
  assert(!clear(s,eyes(normal(-1.43)),ziel,.025),f.id+' Rückwand')
  let a=m.nodes[f.raum]
  for(const b of [...(gang(s,a,vor)?[]:path(s,a,vor,2200)),vor]){
   assert(gang(s,a,b)&&gang(s,b,a),f.id+' Weg in beiden Richtungen')
   a=b
  }
 }
}
console.log('Alle Auflagen, Zugänge und Rückwände, drei Budgets und Ladeproben bestanden.')

// Auf den Laster zugehen, mit dem ersten Schuss die Wachen alarmieren
// und auf den ersten tatsächlichen Treffer warten. Die kleine Wunde lässt
// einen Rest im Fach. Nach dem Laden erzeugt erneutes F keine Heilung.
for(const d of ['easy','normal','hard']){
 let s=start(d)
 const f=fundorte(s).find(f=>f.raum==='Unteres Portal'),ziel=fundziel(f)
 const vorn={x:f.x,z:f.z-1.21},budget=menge(s,f)
 function tick(i){
  const p=s.p,richtung=face(p,ziel),seite=angle(face(p,vorn)-richtung)
  const geht=dist(p,vorn)>.05
  step(s,{autoAmmo:false,autoCare:false,dx:angle(richtung-p.yaw),dy:Math.atan2(ziel.y-eyes(p).y,dist(p,ziel))-p.pitch,
   x:geht?Math.sin(seite):0,z:geht?Math.cos(seite):0,...i},1/120,()=>{})
 }
 for(let i=0;i<1800&&s.p.hp===100;i++)tick({fire:i===0,pressed:i===0})
 const wunde=100-s.p.hp,q=focus(s)
 assert(wunde>0&&wunde<budget,d+' Teilentnahme '+wunde)
 assert.equal(q?.extra,f.id)
 tick({use:true,...(d==='normal'?{touchZiel:zielId(s,q)}:{})})
 assert.equal(s.p.hp,100)
 assert.equal(menge(s,f),budget-wunde)
 s=laden(s)
 tick({use:true})
 assert.equal(menge(s,f),budget-wunde)
 console.log(d,'Verband, entnommen / verblieben',wunde,menge(s,f))
}

// Der erste reguläre Gegner verliert seine Dienstwaffe. Den Lauf erst
// beim vorhandenen Tauschfokus unterbrechen und vor dem Griff speichern.
{
 const s=start('normal'),stopp=Symbol('Beute')
 try{
  spielen(s,0,()=>{},{nachTakt(s,i,t){
   assert(t<2400,'Kein Waffenangebot am Portal')
   if(focus(s)?.key==='loot'&&dist(s.p,focus(s).pos)<1.48)throw stopp
  }})
 }catch(e){if(e!==stopp)throw e}
 const t=laden(s),q=focus(t),g=q.pos.gun,alt=t.w.slots[0]
 const mengeVorher=patronen(g)+patronen(alt)
 step(t,{use:true,autoAmmo:false},1/120,()=>{})
 const u=laden(t),abgelegt=u.enemies[q.extra].drop.gun
 assert.equal(u.w.slots[0].id,g.id)
 assert.equal(abgelegt.id,alt.id)
 assert.equal(patronen(u.w.slots[0])+patronen(abgelegt),mengeVorher)
 assert.equal(u.w.slots.filter(a=>a?.herkunft===g.herkunft).length,1)
 console.log('Reguläre Dienstbeute mit Laden vor und nach dem Tausch',alt.id,'→',g.id)
}
