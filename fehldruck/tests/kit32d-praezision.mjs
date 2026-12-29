// node tests/kit32d-praezision.mjs
// Ein Bild aus jeder Detailkamera, dann zurück an den Anfang springen.
// Prüft die realen Bauteile im Handmodell inklusive ihrer Träger.
import assert from 'node:assert/strict'
import {rig,W,nah,lokal,matrix,nearMatrix,V,sichtbar,probe as handmodell} from './animationsprobe.mjs'
import {detailsPraezision,ankerPraezision,probenPraezision} from '../werkstatt-32d-praezision.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {schiessstand} from '../progress.js'

const ids='svd m14ebr sg550sn rifle fern m82 vss s18 k31 wa2000 mosin m95'.split(' ')
for(const daten of [detailsPraezision,ankerPraezision,probenPraezision])assert.deepEqual(Object.keys(daten),ids)
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const schusszeit={rifle:.69,fern:.81,m82:.22,k31:.55,mosin:.58}
const kurzerSchaft={
 svd:[[-32,4,48],'none'],m14ebr:[[-38,-7,67],'none','stumpf','telescopic'],
 sg550sn:[[-31,-24,38],'none'],fern:[[-36,0,59],'none','stumpf']
}
const bewegt={
 svd:'SVD · Polster',m14ebr:'EBR · Rasttaste',sg550sn:'SG 550-1 · Teleskopfuss',
 rifle:'M700 · Mitnehmer',fern:'AWM · Wange',m82:'M82 · Laufbund',vss:'VSS · Hitzeschild',
 s18:'S18 · Doppelhebel',k31:'Geriffelte Griffrolle',wa2000:'WA 2000 · Daumenauflage',
 mosin:'M91/30 · Spannzeiger',m95:'M95 · Heckklinke'
}
function teil(a,name){
 const fund=[]
 a.body.traverseVisible(o=>{if(o.name==='Detail · '+name)fund.push(o)})
 assert.equal(fund.length,1,a.id+' · '+name)
 return fund[0]
}

for(const id of ids){
 const plan=entwurf(id,null,'kittaktik')
 const g=W.current(schiessstand(id,{[id]:plan}).w)
 const original=structuredClone(g)
 const proben=sonderproben(g)
 assert.deepEqual(proben,[probenPraezision[id]])
 const [probe]=proben
 const film=vorfuehrung(g,plan,probe.art,probe.wechsel)
 const dauer=film.zeige(.05).w[probe.art]?.duration
 const zeit=schusszeit[id]??dauer*(probe.art==='reload'?.4:.455)
 function bild(t){
  const a=rig.probe(renderer,film.zeige(t),{})[0]
  a.body.updateWorldMatrix(true,true)
  return a
 }
 function stand(t){
  const a=bild(t),p=teil(a,bewegt[id])
  return {ort:lokal(p,a.body),m:matrix(p,a.body),winkel:p.rotation.clone()}
 }
 const ruhe=stand(0),mitte=stand(zeit),a=bild(zeit)
 sichtbar(a,probe,teil(a,bewegt[id]))
 const delta=mitte.ort.clone().sub(ruhe.ort)
 switch(id){
  case 'svd':nah(delta.y,17);break
  case 'm14ebr':nah(delta.z,48);break
  case 'sg550sn':assert(delta.y<-80&&delta.z>55);break
  case 'rifle':nah(delta.z,101);break
  case 'fern':
   nah(delta.y,-16)
   nah(teil(a,'AWM · Verstellrad').rotation.x,-1.78)
   break
  case 'm82':nah(delta.z,54);nah(a.returning.position.z,54);break
  case 'vss':assert(mitte.winkel.z>1);break
  case 's18':
   assert(mitte.winkel.z<-1)
   assert(a.mag.position.x<-120)
   break
  case 'k31':
   nah(delta.z,101)
   nah(delta.x,0);nah(delta.y,0)
   nah(lokal(a.points.detail,a.body).z,85)
   break
  case 'wa2000':assert(mitte.winkel.z<-1.4);break
  case 'mosin':assert(delta.y>25&&delta.z>94);break
  case 'm95':
   assert(mitte.winkel.x<-.6)
   assert(bild(.82*dauer).slide.position.z>95)
   break
 }
 const ende=W.current(film.zeige(film.dauer).w)
 if(probe.art==='reload')assert.equal(ende.mag,W.capacity(ende))
 if(probe.art==='shot')assert.equal(ende.mag,g.mag-1)
 nearMatrix(stand(film.dauer).m,ruhe.m)
 nearMatrix(stand(zeit).m,mitte.m)
 nearMatrix(stand(0).m,ruhe.m)
 assert.deepEqual(g,original)
 if(kurzerSchaft[id]){
  assert.equal(probe.wechsel,'schaftprobe')
  const [sitz,...varianten]=kurzerSchaft[id]
  for(const schaft of varianten){
   const geklappt=schaft==='telescopic'
   // Nur die Vorführung bekommt die ausgezogene taktische Stütze.
   const p=handmodell(id,120,{...plan.config,schaft,geklappt})
   const film2=vorfuehrung(p.g,plan,probe.art,probe.wechsel)
   const kopie=W.current(film2.zeige(zeit).w)
   assert.equal(kopie.schaft,g.schaft)
   assert.equal(kopie.geklappt,false)
   assert.equal(p.g.schaft,schaft)
   assert.equal(p.g.geklappt,geklappt)
   p.draw()
   const teile=[]
   p.b.traverseVisible(o=>teile.push(o.name))
   assert(teile.includes('Detail · '+detailsPraezision[id].options[1].label),id)
   assert.equal(teile.includes('Detail · '+bewegt[id]),id==='m14ebr')
   const anker=p.b.getObjectByName('Anker · Detail')
   nah(lokal(anker,p.b).distanceTo(new V(...sitz)),0)
  }
 }
}
console.log('3 DMRs und 9 Sniper mit Bewegungsweg, Sichtprüfung, Rücksprung und Profiltreue geprüft.')
