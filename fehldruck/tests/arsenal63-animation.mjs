// Die normale Handkamera samt Werkstatt und Klonen, ohne GPU.
import assert from 'node:assert/strict'
import {probe,hand,lokal,nah,V,rig} from './animationsprobe.mjs'
import {neu16} from './arsenal63-liste.mjs'
import {laeufe} from '../werkstatt-teile.js'
import {groups} from '../ausruestung.js'
import {laufDelta} from '../arms-punkte.js'
const {benchModel}=await import('../arms.js')
const sichtbar=(b,name)=>{
 let found
 b.traverseVisible(o=>{if(o.name===name)found=o})
 return found
}
const punkt=(p,name)=>lokal(p.b.getObjectByName(name),p.b)
const ort=(p,h='L')=>lokal(hand(h),p.b)
const gesamt=p=>p.g.ksg?p.count()+p.g.ksg.rohre[1-p.g.ksg.aktiv].length:p.count()
const zeiten=[30,60,120]
let bilder=0
for(const id of neu16){
 const p=probe(id)
 p.draw()
 const start=punkt(p,'Mündungslicht')
 const foto=benchModel(id),vorher=foto.getObjectByName('Laufgruppe').position.clone()
 for(const barrel of laeufe(id)){
  p.g.barrel=barrel
  p.draw()
  const d=laufDelta(p.g)
  nah(punkt(p,'Mündungslicht').z,start.z-d)
  const k=p.b.getObjectByName('Korn')
  if(k)nah(lokal(k,p.b).z,start.z+4+(id==='stgw57'?73:24)-d)
  const stand=JSON.stringify(p.g)
  p.s.montage={time:.75,gun:p.g}
  p.draw()
  assert(Number.isFinite(rig.anchors().grip.x))
  delete p.s.montage
  assert.equal(JSON.stringify(p.g),stand)
  assert(foto.getObjectByName('Laufgruppe').position.equals(vorher))
 }
 const optik=groups(p.g).find(r=>r.key==='optic')
 for(const o of optik?.options??[{value:p.g.optic}]){
  const q=probe(id,60,{optic:o.value})
  q.until(()=>q.w.aim===1,{aim:true})
  if(o.value==='iron')assert(sichtbar(q.b,'Offene Visierung'))
  else assert(!sichtbar(q.b,'Offene Visierung'))
  if(o.value==='side'){
   q.step({optik:true,aim:true})
   q.until(()=>q.w.optic===1&&q.w.aim===1,{aim:true})
   assert(q.g.zoom===1)
  }
 }
 for(const hz of zeiten){
  const q=probe(id,hz)
  q.draw();const still=ort(q)
  q.step({pressed:true})
  assert.equal(q.shots().length,1)
  q.until(()=>q.s.t>6.56)
  assert.equal(q.cases().length,['sw500','g11'].includes(id)?0:1)
  assert(ort(q).distanceTo(still)<.01,id+' Rückkehr nach Schuss')
  q.step({inspect:true});assert(q.w.inspect)
  q.until(()=>!q.w.inspect)
  q.step({sprint:true});q.until(()=>q.w.sprint===0)
  q.step({reload:true})
  const initial=gesamt(q)
  const r=q.w.reload
  assert(r)
  while(q.w.reload){
   q.step()
   const stand=JSON.stringify(q.g)
   q.draw()
   assert.equal(JSON.stringify(q.g),stand)
   assert.equal(gesamt(q),initial,id)
   bilder++
  }
  assert(ort(q).distanceTo(still)<.01,id+' Rückkehr nach Laden')
  q.fill(0);q.step({reload:true})
  const sum=gesamt(q)
  q.phase(q.w.reload,1.05)
  assert(!q.w.reload&&q.g.mag>0);assert.equal(gesamt(q),sum)
  assert(!sichtbar(q.b,'Ersatzmagazin'))
 }
}
for(const id of ['s18','xm25','fmg9','svd','m14ebr','g28','sg550sn','stgw57','mp9','g11','pkm']){
 const p=probe(id);p.fill(0);p.step({reload:true})
 const sitz=p.b.getObjectByName('mag').position.clone()
 const r=p.w.reload,zeit=k=>r.marks.find(m=>m[1]===k)[0]
 const lock=zeit(id==='pkm'?'insert':'lock')
 p.step({},lock-.055*r.duration)
 const spare=sichtbar(p.b,'Ersatzmagazin')
 assert(spare,id)
 const position=lokal(hand('L'),spare),weg=spare.position.clone().sub(sitz)
 if(['svd','m14ebr'].includes(id))assert(Math.abs(spare.rotation.x)>.01)
 if(id==='g28')nah(spare.rotation.x,0)
 if(id==='s18')assert(weg.x<0&&Math.abs(weg.y)<1)
 p.step({},.055*r.duration)
 const neu=sichtbar(p.b,'mag')??sichtbar(p.b,'Ersatzmagazin')
 assert(lokal(hand('L'),neu).distanceTo(position)<.01,id+' Einrasten')
 if(id!=='pkm')assert(p.g.mag>0)
}
for(const id of ['sg550sn','g11']){
 const p=probe(id,60,{magazine:'clear'})
 for(const n of [2,1,0,p.cap]){
  p.fill(n);p.draw()
  const fenster=p.b.getObjectByName('Magazin · clear').getObjectByName('Sichtpatronen')
  assert.equal(fenster.children[0].geometry.drawRange.count,n*fenster.userData.indices)
 }
}
for(const id of ['sks','k31','c96']){
 const p=probe(id);p.fill(p.cap-3);p.step({reload:true})
 const r=p.w.reload,zeit=r.marks.filter(m=>m[1]==='shell')
 for(let j=0;j<3;j++){
  p.phase(r,zeit[j][0]/r.duration)
  assert.equal(p.g.mag,p.cap-2+j)
  assert.equal(p.b.getObjectByName('Streifenplatz '+(3-j)).visible,false)
 }
}
{
 const p=probe('s18');p.w.aim=1;p.w.brace=0;p.draw()
 const fuss=p.b.getObjectByName('Stützfuss')
 nah(fuss.rotation.x,0)
 p.w.brace=1;p.draw()
 assert(Math.abs(fuss.rotation.x)>1)
 assert(sichtbar(p.b,'Feste Doppelkammerbremse'))
 assert(!sichtbar(p.b,'Abnehmbare Mündungsbremse'))
}
for(const support of ['none','vertical','angled']){
 const p=probe('ksg',120,{support})
 p.draw()
 const node=p.b.getObjectByName('Pumpenschlitten'),position=lokal(hand('L'),node)
 p.step({pressed:true});p.step({},.416)
 assert(node.position.z>-200)
 assert(lokal(hand('L'),node).distanceTo(position)<.01,support)
}
for(const rest of [1,2,4,5]){
 const p=probe('pkm');p.fill(rest);p.step({reload:true})
 p.phase(p.w.reload,.229)
 const k=sichtbar(p.b,'Gurtglied '+(rest-1))
 assert(k&&!sichtbar(p.b,'Gurtglied '+rest))
 assert(lokal(hand('L'),k).distanceTo(new V(-8,9,0))<.01)
}
// Ein Sprung bleibt beim Halbieren der Schrittweite gleich gross.
function spur(id,n){
 const p=probe(id);p.fill(0);p.step({reload:true})
 const r=p.w.reload
 let a=ort(p),b=ort(p,'R'),max=0
 for(let i=1;i<=n;i++){
  p.phase(r,i/n)
  const c=ort(p),d=ort(p,'R')
  max=Math.max(max,a.distanceTo(c),b.distanceTo(d))
  a=c;b=d
 }
 return max
}
for(const id of neu16){
 const a=spur(id,500),b=spur(id,1000)
 console.log(id,a.toFixed(2),b.toFixed(2))
 assert(b<a*.62,id+' Sprung im Handweg')
}
console.log(bilder,'Bilder bei 30/60/120 Hz, Markensprünge, Optik, Lauf, Auflage und Kontakte geprüft.')
