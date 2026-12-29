// Anzeigen und bewegte Teile über die echte Spieluhr ansteuern.
import assert from 'node:assert/strict'
import {probe,nah,lokal} from './animationsprobe.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'
import {ids29e} from '../werkstatt-29e.js'
import {groups} from '../ausruestung.js'

function muster(id,art='kittaktik',optionen={}){
 const plan=entwurf(id,null,art)
 const p=probe(id,120,{...plan.config,...optionen})
 if(plan.load)p.g.selected=plan.load
 p.draw()
 const q=p.b.children.find(o=>o.visible&&o.userData.kit===art)
 assert(q?.anzeige,id+' Kit-Anzeige')
 return {...p,info:q.anzeige}
}
function sichtbar(p,name){
 let n=0
 p.b.traverseVisible(o=>{if(o.name===name)n++})
 return n
}
const zeichen=p=>p.info.felder.map(k=>+k.visible).join('')
for(const id of ids29e){
 const angebot=art=>groups({id,gehaeuse:art}).find(r=>r.key==='optic').options
 assert(angebot('kitmodern').length>angebot('none').length,id+' Kit I')
 assert(angebot('kittaktik').length>angebot('kitmodern').length,id+' Kit II')
}
{
 const aug=muster('aug','kitmodern')
 const magazin=aug.b.getObjectByName('Magazin · clear')
 const bands=[]
 magazin.traverseVisible(o=>{
  if(o.name==='Markierung · normal'&&o.parent.parent===magazin&&o.parent.name!=='Zubringerpatrone')bands.push(lokal(o,magazin))
 })
 assert.equal(bands.length,1)
 const [marke]=bands
 assert(Math.abs(marke.x)<23&&Math.abs(marke.z)<31&&marke.y<0&&marke.y>-151)
}
for(const [id,len] of [['g11',3],['an94',2]]){
 for(const n of [1,len]){
  const p=muster(id)
  p.fill(n)
  p.step({fire:true,pressed:true})
  for(let frame=0;frame<15;frame++)p.step()
  assert.equal(p.shots().length,n,id)
  assert.equal(zeichen(p).slice(-len),'1'.repeat(n)+'0'.repeat(len-n),id)
  p.step({},.48)
  assert.equal(zeichen(p).slice(-len),'0'.repeat(len))
 }
}
for(const [id,wahl] of [['vss','001'],['m82','010']]){
 const p=muster(id)
 assert.equal(zeichen(p),wahl,id)
 p.g.selected='normal';p.draw()
 assert.equal(zeichen(p),'100')
}
for(const [id,lambda] of [['wa2000',p=>zeichen(p)==='111'],['sg550sn',p=>p.info.bruecke.rotation.z>.3],['s18',p=>p.info.backe.position.y>18]]){
 const p=muster(id)
 assert(!lambda(p))
 p.step({inspect:true})
 const i=p.w.inspect
 p.phase(i,.73);assert(lambda(p),id)
 p.phase(i,1.04);assert(!lambda(p),id+' Endlage')
}
for(const [id,n] of [['sw500',5],['striker',12]]){
 const p=muster(id)
 const voll=()=>p.info.kammern.filter(k=>k.visible).length
 assert.equal(voll(),n)
 p.step({fire:true,pressed:true})
 p.step({},.4)
 assert.equal(voll(),n-1)
 if(id==='striker'){
  assert.equal(sichtbar(p,'Striker · Serienstütze'),0)
  assert.equal(sichtbar(muster(id,'kitmodern'),'Striker · Serienstütze'),1)
 }
}
const p=muster('shockwave','kitmodern')
const band=p.b.getObjectByName('Schlaufenpolster')
const z=lokal(band,p.b).z
assert.equal(sichtbar(p,'Handschlaufe'),0)
p.step({fire:true,pressed:true})
p.step({},.38)
assert(Math.abs(band.rotation.x)>.01)
assert(lokal(band,p.b).z>z+20)
p.step({},1.3)
nah(band.rotation.x,0)
nah(lokal(band,p.b).z,z)
console.log('18 Kit-Stufenpaare, angefangene und vollständige Salven, Sorte, Prüfgesten, Trommeln und bewegte Schlaufe geprüft')
