// node tests/kit32d-gewehre.mjs
// Alle zwölf Sonderproben im echten Handmodell, einschliesslich Rückspulen.
import assert from 'node:assert/strict'
import {rig,W,nah,lokal,matrix,nearMatrix,V,sichtbar} from './animationsprobe.mjs'
import {detailsGewehre,ankerGewehre,probenGewehre} from '../werkstatt-32d-gewehre.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {schiessstand} from '../progress.js'

const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
// Schusszeiten in Sekunden, übrige Zeitpunkte als Anteil der Animation.
const proben={
 akm:['Trägernase',.17],lever:['Hebelschuh',.44],aug:['Heckwippe',.34],
 famas:['Gelenkschelle',.48],g36c:['Gelenkstrebe',.48],stgw57:['Gelenkschelle',.48],
 g11:['Drehkammer',.2],fal:['Fangwippe',.82],an94:['Rücklaufmarken',.225],
 g3:['Schlagkappe',.82],sg553:['Raststück',.48],sks:['Federbacke rechts',.5]
}
for(const daten of [detailsGewehre,ankerGewehre,probenGewehre])assert.deepEqual(Object.keys(daten),Object.keys(proben))

function teile(a,name){
 const fund=[]
 a.body.traverseVisible(o=>{if(o.name==='Detail · '+name)fund.push(o)})
 assert.equal(fund.length,name==='Gelenkschelle'?2:1,a.id+' · '+name)
 return fund
}

for(const [id,[name,t]] of Object.entries(proben)){
 const plan=entwurf(id,null,'kittaktik')
 const g=W.current(schiessstand(id,{[id]:plan}).w),original=structuredClone(g)
 const probe=probenGewehre[id]
 assert.deepEqual(sonderproben(g),[probe])
 const film=vorfuehrung(g,plan,probe.art,probe.wechsel)
 const dauer=film.zeige(.05).w[probe.art]?.duration??1
 const anfang=structuredClone(W.current(film.zeige(0).w))
 function bild(u){
  const a=rig.probe(renderer,film.zeige(u*dauer),{})[0]
  a.body.updateWorldMatrix(true,true)
  return a
 }
 function stand(u){
  const a=bild(u),p=teile(a,name)[0]
  return {ort:lokal(p,a.body),m:matrix(p,a.body),winkel:p.rotation.clone()}
 }
 const ruhe=stand(0),mitte=stand(t),a=bild(t)
 for(const p of teile(a,name))sichtbar(a,probe,p)
 const weg=mitte.ort.clone().sub(ruhe.ort)
 switch(id){
  case 'akm':
   nah(weg.z,52)
   assert(mitte.winkel.z<-.1)
   nearMatrix(stand(.29).m,ruhe.m)
   break
  case 'lever':
   assert(weg.z<-120&&weg.y<-20)
   nearMatrix(stand(.75).m,ruhe.m)
   break
  case 'aug':
   assert(anfang.mag>0&&anfang.mag<W.capacity(anfang))
   nah(mitte.winkel.x,-.92)
   assert(a.magHome[2]>100)
   nearMatrix(stand(.72).m,ruhe.m)
   break
  case 'famas':
  case 'stgw57':{
   assert.equal(anfang.support,'bipod')
   assert.equal(anfang.laser,'none')
   const spitzen=teile(a,name).map(p=>a.body.worldToLocal(p.localToWorld(new V(0,0,id==='famas'?263:-219))))
   assert(spitzen.every(p=>p.y<-200))
   nah(spitzen[0].x,-spitzen[1].x)
   assert(spitzen[0].distanceTo(spitzen[1])>150)
   nearMatrix(stand(.91).m,ruhe.m)
   break
  }
  case 'g36c':
  case 'sg553':
   assert.equal(anfang.schaft,'fold')
   assert.equal(anfang.support,'none')
   assert.equal(anfang.laser,'none')
   nah(a.schulter.fold.rotation.y,Math.PI*.985)
   if(id==='sg553'){
    const haken=teile(a,'Fangklinke')[0]
    sichtbar(a,probe,haken)
    const nase=teile(a,name)[0].localToWorld(new V(17,24,193))
    assert(nase.distanceTo(haken.localToWorld(new V(7,1,30)))<5)
    assert(teile(bild(.58),'Fangklinke')[0].rotation.x<-.5)
   }else assert(teile(bild(.19),'Klappraste')[0].rotation.x<-.5)
   nearMatrix(stand(.91).m,ruhe.m)
   break
  case 'g11':
   for(const zeit of [.167,.2,.234])assert(stand(zeit).winkel.x<-1.5)
   for(const zeit of [.175,.21,.245])nah(stand(zeit).winkel.x,0)
   assert(stand(.25).ort.z-ruhe.ort.z>23)
   break
  case 'fal':
   nah(stand(.7).winkel.x,-.87)
   assert(mitte.winkel.x>-.6&&mitte.winkel.x<-.1)
   nah(stand(.91).winkel.x,0)
   break
  case 'an94':
   nah(lokal(teile(a,'Rücklaufhaube')[0],a.body).z,-197)
   assert(stand(.17).ort.z-ruhe.ort.z>7)
   nah(stand(.19).ort.z,ruhe.ort.z)
   assert(weg.z>19)
   break
  case 'g3':
   nah(weg.z,104)
   assert(stand(.84).winkel.z>.45)
   nearMatrix(stand(.95).m,ruhe.m)
   break
  case 'sks':
   assert.equal(anfang.magazine,'standard')
   assert.equal(anfang.optic,'iron')
   assert.equal(W.capacity(anfang),10)
   nah(teile(a,'Federbacke links')[0].rotation.z,.42)
   nah(mitte.winkel.z,-.42)
   assert(bild(.34).neu.streifen.visible)
   assert(!bild(.91).neu.streifen.visible)
   break
 }
 const ende=W.current(film.zeige(film.dauer).w)
 if(probe.art==='reload')assert.equal(ende.mag,W.capacity(ende))
 if(probe.art==='shot')assert.equal(ende.mag,g.mag-({g11:3,an94:2}[id]??1))
 const schluss=stand(film.dauer/dauer)
 if(id==='fal')nah(schluss.winkel.x,0)
 else nearMatrix(schluss.m,ruhe.m)
 nearMatrix(stand(t).m,mitte.m)
 nearMatrix(stand(0).m,ruhe.m)
 assert.deepEqual(g,original)
}
console.log('12 Gewehre · Sonderproben, Sichtbarkeit, Gelenke, Salven, Ladewege und Rückspulen geprüft.')
