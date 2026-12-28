// 2.9c im gemeinsamen Spielprüfstand. Jede Prüfung wertet nur sichtbare
// Gruppen aus, auch nach dem Wechsel zwischen bereits gebackenen Schalen.
import assert from 'node:assert/strict'
import {probe,lokal,nah,hand} from './animationsprobe.mjs'
import {ids29c} from '../werkstatt-29bc.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {gehaeuse} from '../werkstatt-teile.js'

function sichtbar(b,name){
 const liste=[]
 b.traverseVisible(o=>{if(typeof name==='string'?o.name===name:name.test(o.name))liste.push(o)})
 return liste
}
function teil(b,name){
 const liste=sichtbar(b,name)
 assert.equal(liste.length,1,b.name+' · '+name)
 return liste[0]
}
function spiel(id,art='frei',teile={}){
 const p=probe(id,120,{...entwurf(id,null,art).config,...teile})
 p.draw()
 return p
}
const ort=(b,name)=>lokal(teil(b,name),b)
const stand=(b,name)=>teil(teil(b,name),'Pegel').scale.y
const marke=(p,r,art,d=0)=>p.phase(r,(r.marks.find(m=>m[1]===art)[0]+d)/r.duration)

assert.equal(ids29c.length,22)
for(const id of ids29c){
 const serie=()=>{
  const p=probe(id)
  p.draw()
  return sichtbar(p.b,/./).map(q=>q.name)
 }
 const anfang=serie()
 for(const form of [true,'frei']){
  const p=spiel(id,form)
  teil(p.b,'Gehäuse · '+gehaeuse[id][p.g.gehaeuse][0])
  p.step({inspect:true})
  const r=p.w.inspect
  assert(r,id+' Inspektion')
  for(const u of [.15,.44,.62,.99]){
   p.phase(r,u)
   p.b.traverseVisible(o=>{
    assert(!o.userData.build,id+' ungebackener Beschlag')
    assert(o.matrixWorld.elements.every(Number.isFinite),id+' · '+o.name)
   })
  }
 }
 assert.deepEqual(serie(),anfang,id+' behält fremde Beschläge')
}

// Die Leuchten folgen der jeweiligen Pumpe, im Selbstlademodus stehen
// sie still. Der Sitz am Griff muss mit und ohne Dämpfer derselbe bleiben.
for(const [id,form,name] of [
 ['pump',true,'870 · Leuchtenhandschutz'],['spas','frei','SPAS · Pumpgriff'],
 ['ksg',true,'KSG · Handschutz'],['shockwave','frei','590 · Schlaufenpolster'],
 ['w1897',true,'1897 · Holzeinlage']
]){
 const p=spiel(id,form)
 const z=ort(p.b,name).z,licht=ort(p.b,'Leuchtenschutz').z
 p.step({pressed:true});p.step({},.42)
 const hub=ort(p.b,name).z-z
 assert(hub>30,id+' kein Pumpenhub')
 nah(ort(p.b,'Leuchtenschutz').z-licht,hub)
}
{
 const p=spiel('spas',true)
 const z=ort(p.b,'SPAS · Pumpgriff').z
 assert(teil(p.b,'Modusschalter').rotation.x<0)
 p.step({pressed:true});p.step({},.42)
 nah(ort(p.b,'SPAS · Pumpgriff').z,z)
 p.step({},.6);p.step({alt:true})
 assert(teil(p.b,'Modusschalter').rotation.x>0)
}
for(const id of ['pump','spas','ksg','benelli','w1897','striker','shockwave','six12']){
 const p=spiel(id)
 const h=teil(p.b,'Dämpfermantel · '+id)
 assert(h.children.length>0)
 const ohne=spiel(id,'frei',{muzzle:'standard'})
 assert.equal(sichtbar(ohne.b,'Dämpfermantel · '+id).length,0)
}

// Die Anzeigen der Flinten folgen den einzelnen Buchungen, die Röhren
// der KSG bleiben separat und die SIX12 bewegt die komplette Kassette.
{
 const p=spiel('pump',true)
 p.fill(2);p.step({reload:true})
 const r=p.w.reload
 marke(p,r,'shell',-.002);assert.equal(sichtbar(p.b,/^Platz [1-7]$/).length,2)
 marke(p,r,'shell',.002);assert.equal(sichtbar(p.b,/^Platz [1-7]$/).length,3)
 p.step({pressed:true})
 assert.equal(sichtbar(p.b,/^Platz [1-7]$/).length,p.g.mag)
}
{
 const p=spiel('ksg')
 p.g.ksg.rohre[1].length=2
 p.draw()
 const werte=()=>['A','B'].map(b=>sichtbar(p.b,new RegExp('^Röhre '+b+' ·')).length)
 assert.deepEqual(werte(),[7,2])
 p.step({alt:true});p.step({},.75)
 assert.equal(p.g.ksg.aktiv,1)
 assert.deepEqual(werte(),[7,2])
 assert(teil(p.b,'KSG · Wahlschieber').position.y>0)
}
{
 const p=spiel('striker')
 p.fill(8);p.draw()
 assert.equal(sichtbar(p.b,'Segment').length,8)
 p.step({reload:true})
 const r=p.w.reload
 marke(p,r,'shell',.001)
 assert.equal(sichtbar(p.b,'Segment').length,9)
 nah(ort(p.b,'Striker · Zwölferkranz').x,0)
}
{
 const p=spiel('six12')
 p.fill(3);p.draw()
 assert.equal(sichtbar(p.b,'Sichtmarke').length,3)
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.31)
 const ring=teil(p.b,'SIX12 · Kassettenring')
 assert(Math.abs(lokal(ring,p.b).x)>25)
 p.phase(r,.93)
 assert.equal(sichtbar(p.b,'Sichtmarke').length,6)
}
{
 const p=spiel('rotation',true)
 p.fill(3);p.draw()
 nah(stand(p.b,'USAS · Kastenfenster'),3/p.cap)
 const t=spiel('rotation')
 t.fill(7);t.draw()
 nah(stand(t.b,'USAS · Trommelfenster'),7/t.cap)
 t.step({inspect:true});t.phase(t.w.inspect,.47)
 assert(teil(t.b,'USAS · Trommelhaube').rotation.z>.35)
}
for(const art of [true,'frei']){
 const p=spiel('aa12',art)
 p.fill(7);p.draw()
 const fenster=sichtbar(p.b,'AA-12 · Füllfenster')
 assert.equal(fenster.length,art===true?1:2)
 for(const f of fenster)nah(teil(f,'Pegel').scale.y,7/p.cap)
 const erwartet=Math.min(1,p.count()/p.cap)
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.59)
 for(const f of sichtbar(p.b,'AA-12 · Füllfenster'))nah(teil(f,'Pegel').scale.y,erwartet)
 if(art==='frei')assert(lokal(hand('L'),teil(p.b,'Magazin · twin')).y<-123)
}

// Kennzeichen des tatsächlich geladenen Typs und des Betriebsmodus.
{
 const p=spiel('gl',true),rahmen=teil(p.b,'Klapprahmen')
 const start=rahmen.position.clone()
 p.step({inspect:true})
 p.phase(p.w.inspect,.5)
 assert(rahmen.rotation.x<-.7)
 p.phase(p.w.inspect,.9)
 nah(rahmen.position.distanceTo(start),0)
}
{
 const p=spiel('gl')
 p.g.selected='smoke';p.draw()
 teil(p.b,'Ladungsfeld · normal')
 p.step({reload:true})
 const r=p.w.reload
 marke(p,r,'lock',-.002)
 assert.equal(sichtbar(p.b,'Ladungsfeld · smoke').length,0)
 assert(teil(p.b,'M79 · Ladeklappe').rotation.y>.5)
 marke(p,r,'lock',.002);teil(p.b,'Ladungsfeld · smoke')
}
{
 const p=spiel('rocket')
 p.fill(0);p.step({reload:true})
 const r=p.w.reload
 marke(p,r,'latch',-.002)
 assert.equal(sichtbar(p.b,'Ladung bestätigt').length,0)
 marke(p,r,'latch',.002);teil(p.b,'Ladung bestätigt')
}
{
 const p=spiel('flare')
 teil(p.b,'Ladungsfeld · normal')
 p.step({inspect:true});const r=p.w.inspect
 p.phase(r,.43);assert.equal(sichtbar(p.b,/^Ladungsfeld/).length,0)
 p.phase(r,.91);teil(p.b,'Ladungsfeld · normal')
}
{
 const p=spiel('sechser')
 p.g.chamberLoads=['normal','flash','gas','smoke','flash','normal']
 p.draw()
 const n=teil(p.b,'Trommelfeld 2')
 teil(n,'Ladungsfeld · flash')
 p.step({pressed:true});p.step({},.39)
 assert.equal(sichtbar(p.b,/^Ladungsfeld/).length,5)
 assert.equal(sichtbar(p.b,'Trommelfeld 1').length,1)
}
{
 const p=spiel('quad')
 p.g.tubes=[false,true,false,true];p.g.mag=2;p.g.tube=1;p.draw()
 const lampen=()=>sichtbar(p.b,/^Status Rohr /).map(o=>o.name)
 assert.deepEqual(lampen(),['Status Rohr 2','Status Rohr 4'])
 p.step({reload:true});const r=p.w.reload
 marke(p,r,'insert');assert.deepEqual(lampen(),['Status Rohr 2','Status Rohr 4'])
 marke(p,r,'lock',.002);assert.equal(lampen().length,p.g.mag)
}
for(const form of [true,'frei']){
 const p=spiel('xm25',form)
 teil(p.b,'Direkt')
 p.step({alt:true});teil(p.b,'Luft')
 p.fill(0);p.step({reload:true});p.phase(p.w.reload,.74)
 teil(p.b,'Luft');assert.equal(sichtbar(p.b,'Direkt').length,0)
}

{
 const p=spiel('nail')
 const n=teil(p.b,'Restmarkierung')
 p.fill(20);p.draw()
 nah(n.rotation.z,.9*Math.PI)
 p.fill(0);p.draw();nah(n.rotation.z,1.8*Math.PI)
}
{
 const p=spiel('rivet')
 p.fill(2);p.draw();nah(stand(p.b,'Kassettenstand'),2/p.cap)
 p.step({inspect:true});p.phase(p.w.inspect,.45)
 assert(teil(p.b,'Bolzen · Deckel').rotation.y>1)
}
{
 const p=spiel('flamer')
 p.fill(3);p.draw()
 nah(stand(p.b,'Tankfenster'),3/p.cap)
 nah(teil(p.b,'Warnfahne').rotation.x,0)
 const schlauch=teil(p.b,'Ummantelung 1'),start=schlauch.position.clone()
 p.step({reload:true});p.phase(p.w.reload,.41)
 assert(start.distanceTo(schlauch.position)>20)
}
{
 const p=spiel('bar'),marke=teil(p.b,'Rettungsmarke')
 p.step({inspect:true});const r=p.w.inspect
 p.phase(r,.37);const x=marke.rotation.x
 p.phase(r,.59);assert(Math.abs(marke.rotation.x-x)>.15)
}
{
 const p=spiel('shield')
 const lampe=teil(p.b,'Arbeitsblende'),platte=teil(p.b,'Schutzplatte')
 assert.equal(lampe.parent.parent,platte)
 assert.notEqual(teil(p.b,'Schild · Signalkante').parent,platte)
 p.step({inspect:true});p.phase(p.w.inspect,.43)
 assert.equal(sichtbar(p.b,'Arbeitsblende').length,1)
}
{
 const p=spiel('harpoon'),spule=teil(p.b,'Spule')
 p.s.harpunen=[{x:27.5,y:1.65,z:0,bis:20}];p.s.beacon={boje:true,until:12}
 p.draw()
 teil(p.b,'Boje aktiv');nah(teil(p.b,'Restleine').scale.y,.5)
 p.step({pressed:true});p.step({},.09);const aus=spule.rotation.x
 p.step({},.09);assert(spule.rotation.x<aus)
 p.step({},.5);p.w.einholZeit=p.s.t
 p.step({},.09);const ein=spule.rotation.x
 p.step({},.09);assert(spule.rotation.x>ein)
 delete p.s.harpunen;delete p.s.beacon;p.draw()
 nah(teil(p.b,'Restleine').scale.y,1)
 assert.equal(sichtbar(p.b,'Boje aktiv').length,0)
}
console.log('2.9c · 44 Entwürfe, Ladeanzeigen, Kammern, Werkzeug und bewegliche Beschläge geprüft')
