// node tests/werkstatt29a-mp.mjs
import assert from 'node:assert/strict'
import {probe,hand,nah,lokal,rig} from './animationsprobe.mjs'
import {mp29a} from '../werkstatt-29a.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const {benchModel}=await import('../arms.js')

const details={
 mp:['UMP · Entriegelung','UMP · Sichtboden'],
 mp5:['MP5 · Spannstück','MP5 · Spannstück'],
 uzi:['Drahtbügel · Nackenauflage','Uzi · Riffelboden'],
 p90:['P90 · Sichtkanal','P90 · Leuchtband'],
 vector:['Vector · Läufer','Vector · Läufer'],
 mp7:['MP7 · Schubriegel','MP7 · Griffeinlage'],
 bizon:['Bizon · Hülle','Bizon · Füllmarke'],
 fmg9:['FMG · Rastsicherung','Kofferschale links'],
 mp9:['MP9 · Fronteinlage','MP9 · Kontraststütze'],
 ppsh:['PPSh · Verschlussrille','PPSh · Füllrad'],
 thompson:['Thompson · Lederauflage','Thompson · Rändelknopf'],
 mac10:['MAC · Stoffschlaufe 1','MAC · Stoffschlaufe 3'],
 vz61:['Škorpion · Verschlusskappen','Škorpion · Verschlusskappen']
}
const links=id=>rig.scene.getObjectByName(id+'-L')
function sichtbar(b,name){
 let teil
 b.traverseVisible(n=>{if(n.name===name)teil=n})
 return teil
}
function teil(b,name){
 const knoten=sichtbar(b,name)
 assert(knoten,name+' fehlt an '+b.name)
 return knoten
}
function aufbau(id,i=1,extra={}){
 const p=probe(id,60,{...entwurf(id,null,i?'frei':true).config,...extra})
 p.draw()
 return p
}
function pruefen(p){
 p.step({inspect:true})
 const r=p.w.inspect
 assert(r,p.id)
 return u=>p.phase(r,u)
}

assert.deepEqual(mp29a.slice().sort(),Object.keys(details).sort())
for(const id of mp29a)for(const i of [0,1]){
 const p=aufbau(id,i),{b,g}=p,name=details[id][i]
 const modell=benchModel(id,{},false,false,g)
 const koerper=g.akimbo?[b,links(id)]:[b]
 assert.equal(modell.children.length,koerper.length,id)
 for(const q of modell.children){
  teil(q,name)
  if(['uzi','mp7','mp9'].includes(id))assert.equal(!!sichtbar(q,'Rotpunktblende · '+id),g.optic==='dot',q.name)
 }
 const start=koerper.map(q=>teil(q,name))
 const phase=pruefen(p)
 for(const u of [.29,.45,.69,1.09]){
  phase(u)
  for(const q of koerper)q.traverseVisible(o=>{
   assert(!o.userData.build,id+' unfertige Geometrie')
   assert(o.matrixWorld.elements.every(Number.isFinite),id+' · '+o.name)
  })
 }
 p.step({pressed:true});p.step({},.032)
 assert.equal(p.shots().length,1,id)
 assert.equal(g.mag,p.cap-1,id)
 if(g.akimbo)assert.equal(g.left,p.cap,id+' Partner')
 p.step({},.9)
 p.fill(p.cap-3);p.step({reload:true})
 const r=p.w.reload
 assert(r,id)
 for(const u of [.22,.47,.7,.85,1.05])p.phase(r,u)
 assert.equal(g.mag,p.cap,id)
 if(g.akimbo)assert.equal(g.left,p.cap,id)
 // An den beweglichen Baugruppen dürfen nach dem Rückbau keine
 // Beschläge zurückbleiben. Ein erneuter Aufruf nutzt dieselben Teile.
 const alt=g.gehaeuse
 g.gehaeuse='none';p.draw()
 for(const q of koerper)assert(!sichtbar(q,name),id)
 g.gehaeuse=alt;p.draw()
 koerper.forEach((q,j)=>assert.equal(teil(q,name),start[j],id))
}

// Der Stand folgt den Patronen im jeweiligen Magazin, auch zwischen
// dem Herausnehmen und dem Einrasten des vollen Ersatzes.
for(const id of ['p90','bizon','ppsh']){
 const p=aufbau(id),{b,cap}=p,name=details[id][1],anzeige=teil(b,name)
 const menge=o=>id==='p90'?o.scale.z:id==='ppsh'?1-o.rotation.z/(1.78*Math.PI):.5+o.position.z/(.84*329)
 nah(menge(anzeige),1)
 p.step({pressed:true})
 nah(menge(anzeige),1-1/cap)
 p.step({},1);p.fill(0);p.draw()
 if(id==='p90')assert(!anzeige.visible)
 else nah(menge(anzeige),0)
 p.fill(7);p.draw()
 nah(menge(anzeige),7/cap)
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.47)
 const neu=teil(b.getObjectByName('Ersatzmagazin'),name)
 assert.notEqual(anzeige,neu)
 nah(menge(neu),1)
 nah(menge(anzeige),7/cap)
 p.phase(r,1.05);nah(menge(anzeige),1)
 if(id==='bizon'){
  const rohr=teil(b,'Schneckenspeicher')
  const sicht=()=>rohr.children.some(n=>n.isMesh&&n.visible)
  assert(!sicht());p.g.gehaeuse='none';p.draw();assert(sicht())
 }
}

// Die zweite Hand bleibt beim Schuss rechts in Ruhe.
for(const id of ['vz61','mac10','uzi','mp9']){
 const p=aufbau(id),l=links(id)
 const name=details[id][1],linksTeil=teil(l,name),rechtsTeil=teil(p.b,name)
 const z=lokal(rechtsTeil,p.b).z,partner=lokal(linksTeil,l)
 p.step({pressed:true});p.step({},.032)
 nah(lokal(linksTeil,l).distanceTo(partner),0)
 if(id==='vz61')assert(lokal(rechtsTeil,p.b).z>z+18)
 if(id==='mac10'){
  assert(lokal(rechtsTeil,p.b).z<z-9)
  assert(teil(p.b,'MAC · Stoffschlaufe 1').rotation.x>rechtsTeil.rotation.x)
 }
 if(id==='mp9'){
  p.step({},.56);p.step({pressed:true});p.step({},.032)
  assert.equal(p.shots().at(-1).hand,'L')
  for(const q of [p.b,l]){
   teil(q,name)
   teil(q,'Rotpunktblende · mp9')
   assert.equal(teil(q,'Visierglas').material.uniforms.lit.value,0)
  }
 }
 if(id==='uzi'){
  p.step({},.81);p.fill(17);p.step({reload:true})
  const r=p.w.reload
  const boden=q=>teil(q,name).parent.userData.rest
  p.phase(r,.46)
  assert.equal(boden(p.b),40);assert.equal(boden(l),17)
  p.phase(r,1.08);assert.equal(boden(l),40)
 }
}

{
 const p=aufbau('vector'),m=teil(p.b,'Vector · Läufer')
 const y=lokal(m,p.b).y
 p.step({pressed:true});p.step({},.032)
 assert(lokal(m,p.b).y<y-50)
 p.step({},.2);nah(lokal(m,p.b).y,y)
}
{
 const p=aufbau('mp5'),griff=teil(p.b,'MP5 · Spannstück')
 const phase=pruefen(p)
 phase(.43);assert(lokal(griff,p.b).z>40)
 phase(.94);nah(lokal(griff,p.b).z,0)
}
{
 const p=aufbau('fmg9'),{b}=p
 const arm=teil(b,'FMG · Gelenkarm').parent,griff=teil(b,'Griff · struktur')
 const mag=teil(b,'mag'),deckel=teil(b,'Kofferschale links')
 const start=deckel.position.y,phase=pruefen(p)
 phase(.22);assert(arm.rotation.x>0&&arm.rotation.x<Math.PI)
 phase(.32);nah(arm.rotation.x,Math.PI)
 nah(mag.rotation.x,Math.PI/2);nah(griff.rotation.x,mag.rotation.x)
 assert(deckel.position.y<start-75)
 phase(.55);nah(arm.rotation.x,Math.PI)
 phase(.76);nah(arm.rotation.x,0);nah(griff.rotation.x,0)
 nah(deckel.position.y,start);nah(mag.position.y,-84)
 // Direkter Wechsel aus der geschlossenen Prüfung zurück zur Serie.
 phase(1.1);const nochmals=pruefen(p)
 nochmals(.43);p.g.gehaeuse='none';p.draw()
 nah(arm.rotation.x,0);nah(griff.rotation.x,0)
}
{
 for(const magazine of ['long','drum','stick']){
  const p=aufbau('fmg9',1,{magazine}),phase=pruefen(p)
  const mag=teil(p.b,'mag')
  phase(.43)
  nah(mag.rotation.x,Math.PI/2)
  nah(mag.rotation.y,magazine==='drum'?Math.PI/2:0)
  phase(1.1)
  nah(mag.rotation.y,0);nah(mag.position.y,-84)
 }
}
{
 const p=aufbau('mp7',0),{b}=p,phase=pruefen(p)
 const griff=teil(b,'MP7 · Griffeinlage').parent
 const kappe=teil(b,'MP7 · Schubriegel'),z=lokal(kappe,b).z
 phase(.34);assert(griff.rotation.x>1.2);nah(lokal(kappe,b).z,z)
 phase(.61);nah(griff.rotation.x,0);assert(lokal(kappe,b).z<z-50)
 phase(.72);nah(lokal(kappe,b).z,z)
 const paar=aufbau('mp7'),stufen=pruefen(paar)
 for(const u of [.34,.61,.85]){
  stufen(u)
  for(const q of [paar.b,links('mp7')])nah(teil(q,'MP7 · Griffeinlage').parent.rotation.x,1.49)
 }
}

function handweg(id,i,extra={}){
 const p=aufbau(id,i,extra)
 p.fill(9);p.step({reload:true});p.phase(p.w.reload,.535)
 return lokal(hand('L'),p.b)
}
assert(handweg('mp',1).z>handweg('mp',0).z+180)
for(const id of ['ppsh','thompson']){
 const schwer=handweg(id,1),leicht=handweg(id,1,{magazine:'standard'})
 assert(schwer.x<leicht.x-25,id)
 if(id==='thompson'){
  const frei=handweg(id,1,{support:'none'})
  assert(schwer.z>frei.z+25&&schwer.x<frei.x-20,id+' Griffabstand')
 }
}
console.log('Werkstatt 2.9a · 26 MP-Entwürfe, Hände, Schuss, Prüfung, Wechsel und Rückbau')
