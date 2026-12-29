// Die Einbauten folgen den echten Gelenken und den Ladeständen des Spiels.
import assert from 'node:assert/strict'
import {probe,nah} from './animationsprobe.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'
import {ids29h} from '../werkstatt-kits.js'
const {trenneSchild}=await import('../werkstatt-schild.js')
const {benchModel}=await import('../arms.js')

function muster(id,art='kittaktik'){
 const plan=entwurf(id,null,art)
 const p=probe(id,120,plan.config)
 if(plan.load){p.g.selected=plan.load;p.fill(p.cap)}
 p.draw()
 return p
}
function sichtbar(p,name){
 const teile=[]
 p.b.traverseVisible(o=>{if(o.name.startsWith(name))teile.push(o)})
 return teile
}
function eins(p,name){
 const treffer=sichtbar(p,name)
 assert.equal(treffer.length,1,p.id+' · '+name)
 return treffer[0]
}
const sitzt={
 gl:['M79 · Vorderschaft','Kipplauf'],sechser:['MGL · Hülsenkranz','Sechsertrommel'],
 taser:['X26 · Kontaktkragen','Doppelkartusche'],gatling:['M134 · Auslaufmarke','Laufbündel'],
 flare:['Signal · Schutzrippen','Kipplauf'],nail:['Nagler · Sicherungsring','Sicherungsnase'],
 rivet:['Setzgerät · Rücklaufmarke','slide'],flamer:['Tank · Ventilring','Fächerdüse']
}
const gesten={bow:'Bogen · Kassettenklappe',bar:'Bauhof · Gummikappe',quad:'M202 · Prüfklappe',
              xm25:'XM25 · Kontrastanzeige',shield:'Taschenlampe'}
for(const id of ['gl','sechser',...ids29h]){
 for(const art of ['kitmodern','kittaktik']){
  const p=muster(id,art)
  if(sitzt[id]){
   const [name,eltern]=sitzt[id]
   assert.equal(eins(p,'Kit · '+name).parent.name,eltern)
  }
  const merk=art==='kittaktik'&&gesten[id]?eins(p,gesten[id]):null
  const ruhe=merk?.quaternion.clone()
  const riegel=eins(p,'Kit-Riegel')
  p.step({inspect:true})
  const i=p.w.inspect
  assert(i,id)
  p.phase(i,.73)
  assert(riegel.position.z>7,id)
  if(merk)assert(ruhe.angleTo(merk.quaternion)>.15,id)
  p.b.updateWorldMatrix(true,true)
  p.b.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),id+' · '+o.name))
  p.phase(i,1.04)
  nah(riegel.position.z,0)
  if(merk)nah(ruhe.angleTo(merk.quaternion),0)
 }
}
for(const [id,name] of [['sechser','MGL · Belegt'],['quad','M202 · Fähnchen '],['bow','Bogen · Ladung ']]){
 const p=muster(id)
 for(const n of [p.cap,2,0]){
  p.fill(n)
  p.draw()
  assert.equal(sichtbar(p,name).length,n,id)
  if(id==='sechser')assert.equal(sichtbar(p,'MGL · Nächste Kammer').length,Number(n>0))
 }
}
for(const [id,name] of [['rocket','RPG · Ladekopf'],['taser','X26 · Kartusche'],['flamer','Tank · Bereit']]){
 const p=muster(id)
 eins(p,name)
 p.fill(0)
 p.draw()
 assert.equal(sichtbar(p,name).length,0,id)
}
{
 const p=muster('gatling')
 p.g.spin=.55;p.g.temp=.35
 p.draw()
 assert.equal(sichtbar(p,'M134 · Rotor ').length,6)
 assert.equal(sichtbar(p,'M134 · Wärme ').length,4)
}
eins(muster('flare'),'Signal · Stern')
eins(muster('flare','kitmodern'),'Signal · Rauch')
assert.equal(eins(muster('harpoon'),'Kit · Harpune · Leuchtring').parent.name,'Spule')
{
 const p=muster('shield')
 assert.equal(p.g.extra,'window')
 for(const ansicht of ['pistol','shield']){
  const b=benchModel('shield',{},false,false,p.g)
  trenneSchild(b,ansicht,p.g)
  for(const name of ['Kit-Riegel','Schild · Arbeitsleuchte'])
   assert.equal(!!b.getObjectByName(name),ansicht==='shield',ansicht+' · '+name)
 }
 p.g.laser='none'
 p.draw()
 assert.equal(sichtbar(p,'Schild · Arbeitsleuchte').length,0)
}
console.log('30 Prüfgesten, Gelenke, Ladeanzeigen, Signalmarken und getrennte Schildansichten geprüft')
