// Sichtbare Teile am Spielmodell prüfen. Ein unsichtbarer Vorgänger aus
// dem Werkstatt-Cache darf einen fehlenden Beschlag nicht ersetzen.
import assert from 'node:assert/strict'
import {probe,hand,rig,nah,lokal} from './animationsprobe.mjs'
import {groups} from '../ausruestung.js'
import {kurz} from './werkstatt29a-liste.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'
import {gehaeuse} from '../werkstatt-teile.js'

function sichtbar(obj,gesucht){
 const treffer=[]
 obj.traverseVisible(q=>{if(typeof gesucht==='string'?q.name===gesucht:gesucht.test(q.name))treffer.push(q)})
 return treffer
}
function teil(obj,name){
 const t=sichtbar(obj,name)
 assert.equal(t.length,1,obj.name+' · '+name)
 return t[0]
}
const links=id=>rig.scene.getObjectByName(id+'-L')
function spiel(id,form='frei',extra={}){
 const p=probe(id,120,{...entwurf(id,null,form).config,...extra})
 p.draw()
 return p
}
const ort=(b,name)=>lokal(teil(b,name),b)
const zeit=(p,r,t)=>p.phase(r,t/r.duration)
const marke=(r,art)=>r.marks.find(q=>q[1]===art)[0]

// Beide Entwürfe in derselben Szene aufbauen, schiessen und zur Serie
// zurückkehren. Eine zweite Auswahl darf keine Zusatzgeometrie stapeln.
for(const id of kurz){
 const liste=()=>{
  const p=probe(id)
  p.draw()
  return sichtbar(p.b,/./).map(q=>q.name)
 }
 const serie=liste()
 for(const form of [true,'frei',true]){
  const p=spiel(id,form),name='Gehäuse · '+gehaeuse[id][p.g.gehaeuse][0]
  const teile=p.g.akimbo?[p.b,links(id)]:[p.b]
  for(const b of teile)assert(teil(b,name).children.length)
  p.step({pressed:true});p.step({},.025)
  assert(p.shots().length,id+' Schuss fehlt')
  for(const b of teile)b.traverseVisible(q=>{
   assert(!q.userData.build,id+' unfertige Geometrie')
   assert(q.matrixWorld.elements.every(Number.isFinite),id+' · '+q.name)
  })
 }
 assert.deepEqual(liste(),serie,id+' behält fremde Teile')
}

// Glock-Anzeige folgt dem gewählten Modus und klappt an den Klickmarken.
{
 const p=spiel('g18'),schalter=teil(p.b,'Schalter'),tafel=teil(p.b,'Klappanzeige')
 assert(schalter.rotation.x>0)
 p.step({alt:true})
 assert.equal(p.g.fireMode,'single')
 assert(schalter.rotation.x<0)
 assert.equal(sichtbar(p.b,'Automatik').length,0)
 p.step({},1);p.step({inspect:true})
 const r=p.w.inspect
 const anker=ort(p.b,'Klappanzeige'),geschlossen=ort(p.b,'Modusfenster')
 p.phase(r,.42);assert(Math.abs(tafel.rotation.z)>1)
 nah(ort(p.b,'Klappanzeige').distanceTo(anker),0)
 assert(ort(p.b,'Modusfenster').x<geschlossen.x-7)
 p.phase(r,.65);nah(tafel.rotation.z,0)
 nah(ort(p.b,'Modusfenster').distanceTo(geschlossen),0)
}

// Die drei Leuchten des 93R folgen echten Impulsen je Hand und dem Vorrat.
for(const n of [2,6]){
 const p=spiel('b93','frei',{akimbo:true})
 p.fill(n);p.draw()
 const punkte=b=>sichtbar(b,/^Salvenpunkt /).length
 assert.equal(punkte(p.b),Math.min(3,n))
 for(let i=1;i<=Math.min(3,n);i++){
  if(i===1)p.step({pressed:true})
  else p.step({},.07)
  assert.equal(p.shots().length,i)
  assert.equal(punkte(p.b),Math.min(3,n)-i)
  assert.equal(punkte(links(p.id)),Math.min(3,n))
 }
 p.step({},.3)
 assert.equal(punkte(p.b),Math.min(3,p.g.mag))
}

// Standfenster, Magazin und Kartusche wechseln am jeweils echten Termin.
{
 const p=spiel('taser')
 teil(p.b,'Bereit')
 p.step({inspect:true});p.phase(p.w.inspect,1)
 assert.equal(p.shots().length,0)
 p.fill(0);p.step({reload:true})
 const r=p.w.reload,t=marke(r,'lock')
 zeit(p,r,t-.001);teil(p.b,'Kartusche leer')
 zeit(p,r,t+.001);teil(p.b,'Bereit')
}
{
 const p=spiel('eagle')
 for(let i=p.cap;i>0;i--){
  p.fill(i);p.draw()
  nah(teil(p.b,'Füllstand').scale.y,i/p.cap)
 }
 p.step({pressed:true});p.step({},.39)
 assert.equal(sichtbar(p.b,'Füllstand').length,0)
 assert(ort(p.b,'Eagle · Verschlusswangen').z>20)
 p.step({reload:true});const r=p.w.reload
 p.phase(r,.52);nah(teil(p.b,'Füllstand').scale.y,1)
 p.phase(r,.98);nah(ort(p.b,'Eagle · Verschlusswangen').z,0)
}

// Einzelschuss und Schlitten sind pro Hand unabhängig. Der Magazinboden
// bleibt bei der 92FS an Haupt- und Ersatzmagazin.
for(const id of ['compact','saa','m92']){
 const p=spiel(id),b=links(id)
 const weg=obj=>id==='saa'?-teil(obj,'SAA · Hahneinlage').parent.rotation.x:ort(obj,id==='compact'?'Spannstift':'Schlitten · tactical').z
 const rechts=weg(p.b),links0=weg(b)
 p.step({pressed:true});p.step({},.03)
 assert(weg(p.b)>rechts+.4);nah(weg(b),links0)
 if(id==='saa'){
  p.step({},.2)
  nah(teil(p.b,'Kammermarkierungen').parent.rotation.z,Math.PI/3)
  nah(teil(b,'Kammermarkierungen').parent.rotation.z,0)
 }
 if(id==='m92'){
  const magazine=groups(p.g).find(r=>r.key==='magazine').options.map(o=>o.value)
  assert(magazine.includes('drum'))
  for(const o of [p.b,b]){
   const alle=[]
   o.traverse(q=>{if(q.name==='92FS · Magazinboden')alle.push(q.parent.userData.magazine)})
   assert.deepEqual(alle.sort(),magazine.flatMap(k=>[k,k]).sort())
   assert.equal(teil(o,'92FS · Magazinboden').parent.userData.magazine,'stick')
  }
  const trommel=spiel(id,'frei',{magazine:'drum'})
  assert.equal(trommel.cap,40)
  for(const o of [trommel.b,links(id)])
   assert.equal(teil(o,'92FS · Magazinboden').parent.userData.magazine,'drum')
 }
}

// Der Verschluss der P08 steigt über den Rahmen. Die VP9 öffnet erst
// beim manuellen Hub. Die C96 zeigt beide Streifen im langen Kasten.
{
 const p=spiel('p08'),y=ort(p.b,'P08 · Gelenkscheiben').y
 p.step({pressed:true});p.step({},.03)
 assert(ort(p.b,'P08 · Gelenkscheiben').y>y+20)
 p.step({},.15);nah(ort(p.b,'P08 · Gelenkscheiben').y,y)
}
{
 const p=spiel('vp9'),griff=teil(p.b,'VP9 · Drehmarke').parent
 p.step({pressed:true});p.step({},.04);nah(griff.position.z,0)
 p.step({},.34);assert(griff.position.z>35&&griff.rotation.z>.7)
 p.step({},.55);nah(griff.rotation.z,0);nah(griff.position.z,0)
}
{
 const p=spiel('c96')
 teil(p.b,'C96 · Anschlagkasten')
 p.fill(0);p.step({reload:true})
 const r=p.w.reload,zeiten=r.marks.filter(m=>m[1]==='insert')
 assert.equal(zeiten.length,2)
 for(const [t] of zeiten){zeit(p,r,t+.01);teil(p.b,'Ladestreifen')}
 p.phase(r,1);assert.equal(p.g.mag,p.cap)
}

// Stellung jedes Stifts und jede Buchung beim teilbeladenen Schnelllader.
{
 const p=spiel('sw500')
 p.fill(2);p.step({reload:true})
 const r=p.w.reload,t=marke(r,'shell')
 const stifte=()=>sichtbar(p.b,/^Stift /).map(q=>q.position.y)
 zeit(p,r,t-.001);assert.deepEqual(stifte(),[0,0,-5,-5,-5])
 zeit(p,r,t+.001);assert.deepEqual(stifte(),[0,0,0,0,0])
}
{
 const p=spiel('revolver',true),walze=teil(p.b,'Kammermarkierungen').parent
 const start=walze.rotation.z
 p.step({pressed:true});p.step({},.2)
 nah(walze.rotation.z-start,Math.PI/3)
}
for(const n of [0,2,5]){
 const p=spiel('rhino')
 p.fill(n);p.g.spent=6-n
 p.step({reload:true})
 const r=p.w.reload,auswurf=marke(r,'eject')
 zeit(p,r,auswurf-.001);assert.equal(sichtbar(p.b,'Hülse').length,6-n)
 zeit(p,r,auswurf+.001);assert.equal(sichtbar(p.b,'Hülse').length,0)
 const buchungen=r.marks.filter(q=>q[1]==='shell')
 assert.equal(buchungen.length,6-n)
 for(const [t] of buchungen){
  zeit(p,r,t-.001)
  const trommel=teil(p.b,'Trommel'),ring=teil(p.b,'Rhino · Schnelllader')
  const plaetze=sichtbar(ring,/^Schnellladerplatz /)
  assert(lokal(hand('L'),ring).length()<38)
  assert.equal(plaetze.length,6-p.g.mag)
  assert.equal(sichtbar(p.b,'Geladen').length,p.g.mag)
  for(const q of plaetze){
   const i=Number(q.name.at(-1))-1
   assert(i>=p.g.mag)
   const kammer=trommel.getObjectByName('Kammer '+i)
   const ort=lokal(q,trommel)
   nah(ort.x,kammer.position.x);nah(ort.y,kammer.position.y)
  }
  zeit(p,r,t+.001)
  assert.equal(sichtbar(ring,/^Schnellladerplatz /).length,plaetze.length-1)
 }
 p.phase(r,1)
 assert.equal(sichtbar(p.b,'Rhino · Schnelllader').length,0)
 assert.equal(sichtbar(p.b,'Geladen').length,6)
}
// Beim reinen Sortenwechsel ersetzt der Lader eine Patrone. Der alte
// und der neue Inhalt dürfen nie gleichzeitig in der Kammer stecken.
{
 const p=spiel('rhino')
 p.g.selected='match';p.step({reload:true})
 const r=p.w.reload,t=marke(r,'shell')
 zeit(p,r,t-.01)
 assert.equal(sichtbar(p.b,'Geladen').length,5)
 teil(p.b,'Schnellladerplatz 1')
 assert.equal(sichtbar(p.b,'Kammer 0').length,0)
 zeit(p,r,t+.01)
 assert.equal(sichtbar(p.b,'Geladen').length,6)
 assert.equal(sichtbar(p.b,'Schnellladerplatz 1').length,0)
}
{
 const p=spiel('rhino',true,{extra:'none'})
 p.fill(2);p.step({reload:true})
 const r=p.w.reload
 zeit(p,r,marke(r,'shell')-.02)
 teil(p.b,'Einzelpatrone');assert.equal(sichtbar(p.b,'Rhino · Schnelllader').length,0)
}

// Rotpunkt und Schlitten legen exakt den gleichen Weg zurück. Die Leuchte
// und die feste P210-Sportbrücke bleiben am Gehäuse.
for(const id of ['pistol','m92','p210'])for(const slide of id==='pistol'?['match']:['match','stainless','tactical']){
 const p=spiel(id,true,{slide})
 const hub=name=>ort(p.b,name).z
 const glas=hub('Mikro-Rotpunkt'),lampe=hub('Lichtmodul')
 p.step({pressed:true});p.step({},.024)
 const weg=hub('Schlitten · '+slide)
 assert(weg>20)
 nah(hub('Mikro-Rotpunkt')-glas,weg)
 nah(hub('Lichtmodul'),lampe)
 if(id!=='pistol')assert.equal(sichtbar(p.b,'Serienschlitten').length,0)
}
{
 const p=spiel('p210'),z=ort(p.b,'Reflexrahmen').z
 p.step({pressed:true});p.step({},.024)
 assert(ort(p.b,'Schlitten · stainless').z>25)
 nah(ort(p.b,'Reflexrahmen').z,z)
}
console.log('2.9a · 15 Kurzwaffen, 30 Entwürfe, beidseitige Mechanik, Anzeigen und Schnelllader geprüft')
