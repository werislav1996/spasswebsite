import {injure} from '../combat.js'
// Zielpfeile, Fahrplan, Alarm und die sichtbaren Trefferflächen getrennt
// von den vorgegebenen Laufwegen der vollständigen Gefechtsfahrten prüfen.
import assert from 'node:assert/strict'
import {newGame,objective,step,focus} from '../mission.js'
import {editions} from '../extras.js'
import {extraEvents,fahrAnzeige,assignmentPoint} from '../assignments.js'
import {schichtAktion,schichtEvents,schichtPending} from '../schicht-weg.js'
import {deliveryPose} from '../world-maps.js'
import {stand,move,wall,clear,face,eyes,dist} from '../space.js'
import {restore} from '../save.js'

const dt=1/120,leer=()=>{},laden=s=>restore(JSON.stringify(s),s.op)
const ort=(s,x,y,z)=>Object.assign(s.p,{x,y,z,ground:true})
const ziel=s=>objective(s)[1]
const neu=(op,d='normal')=>newGame(false,op,undefined,[],d)
{
 const s=neu('port')
 Object.assign(s.flags,{zollschein:true,plombenNr:true})
 const a={x:41,y:1.65,z:24},b={x:74,y:1.65,z:39.4},d=dist(a,b)
 const schutz=wall(s,a,{x:(b.x-a.x)/d,y:0,z:(b.z-a.z)/d},d).body
 assert.equal(schutz?.kind,'crate','Die Ladung deckt den Weg zur Nordrampe')
 assert(stand(s,58.3,0,30),'Durchgang zwischen Kiste und Geländer')
 for(const z of [17,41,72])for(const dir of [-1,1]){
  const p=ort(s,62-3.5*dir,0,z)
  for(let i=0;i<140;i++)move(s,p,dir*.05,0,.32)
  assert(Math.abs(p.x-62-3.5*dir)<.001,'Gangway überqueren')
  ort(s,62,0,z)
  for(let i=0;i<100;i++)move(s,p,0,.05*dir,.32)
  assert(Math.abs(p.z-z)>2.5&&Math.abs(p.z-z)<3,'Geländer hält am Wasser')
  const ray=(x,y)=>wall(s,{x,y,z},{x:0,y:0,z:dir},5)
  for(const y of [.25,.7,1.1,1.5]){
   assert.equal(ray(62,y).body,null,'Freie Schusslinie am Steg '+z+' / '+y)
   assert(clear(s,{x:62,y,z},{x:62,y,z:z+dir*5}))
  }
  for(const h of [.43,.98])assert(Math.abs(ray(62,h).d-3)<.06,'Holm')
  assert(Math.abs(ray(61,.7).d-3)<.06,'Pfosten')
 }
 for(const [a,b,c,d,,lo] of editions.port.ramps){
  const x=(a+b)/2,dir=lo?-1:1,z=lo?d:c
  ort(s,x,0,z-dir*2)
  assert.equal(ziel(s)[0],x,'Passende Kranrampe')
  for(let i=0;i<(d-c+2)*20;i++){
   move(s,s.p,0,.05*dir,.32)
   if(s.p.y>.15&&s.p.y<4.2)assert((ziel(s)[2]-s.p.z)*dir>0)
  }
  assert(Math.abs(s.p.y-5)<.01,'Auf der Kranbrücke')
 }
}
{
 const s=neu('depot'),speicher=[]
 const emit=e=>{if(e.type==='extraSave')speicher.push(s.stage)}
 assert.match(fahrAnzeige(s),/69 s/)
 for(let i=0;i<70*120;i++)step(s,{},dt,emit)
 assert.deepEqual([s.p.x,s.p.z,s.stage,s.checkpoint,speicher],[7,84,1,1,[]])
 assert.match(fahrAnzeige(s),/Halt Hardturm/)
 Object.assign(s.flags,{dienstplan:true,speisung:true,signal:true})
 ort(s,51.4,0,34.65)
 assert.match(objective(s)[0],/Einsteigen/)
 extraEvents(s,emit);extraEvents(s,emit)
 assert.deepEqual(speicher,[4])
 assert.equal(laden(s)?.checkpoint,4)
}
{
 const s=neu('tunnel'),funk=[]
 const emit=e=>{if(e.type==='say'&&e.key==='tunnel4')funk.push(e.key)}
 Object.assign(s.flags,{laufzettel:true,weichenplan:true,verdichter:true})
 s.actionAt={verdichter:52}
 s.t=s.lineAt=s.lineTime=68
 ort(s,56,0,10)
 assert(ziel(s)[2]>s.p.z&&ziel(s)[1]>5,'Am Fuss der Treppe zur Galerie')
 ort(s,50.5,5,41)
 assert(ziel(s)[2]<s.p.z,'Am Pumpenpodest weiter zur Galerie')
 for(const [y,z] of [[5,34.5],[4.7,37],[2,46]]){
  ort(s,98,y,z)
  assert(ziel(s)[2]>z,'Am Abgang weiter zur Endstation')
 }
 ort(s,98,3.75,40.25)
 extraEvents(s,emit)
 assert.equal(s.stage,4);assert.deepEqual(funk,[])
 assert.match(fahrAnzeige(s),/R 17.*ca\./)
 s.t=s.lineAt=s.lineTime=editions.tunnel.delivery.duration
 extraEvents(s,emit);extraEvents(s,emit)
 assert.deepEqual(funk,[],'Vor der Freigabe keine Anweisung zum Abschicken')
 assert.match(fahrAnzeige(s),/An der Endstation/)
 s.flags.carriage=s.flags.freigabe=true
 extraEvents(s,emit);extraEvents(s,emit)
 assert.deepEqual(funk,['tunnel4'])
 const fortsetzung=laden(s)
 assert(fortsetzung?.flags.kapselGemeldet)
 extraEvents(fortsetzung,emit)
 assert.deepEqual(funk,['tunnel4'],'Kein zweiter Funkspruch nach dem Laden')
}
{
 const s=neu('vault'),m=editions.vault
 Object.assign(s.flags,{eingang:true,konto:true,schliessfach:true})
 s.enemies=[];s.lineAt=s.t=s.lineTime=17
 assert(!clear(s,{x:55,y:1.65,z:54},{x:71,y:1.65,z:35}),'Sichtschutz am Seitengang')
 assert(clear(s,{x:77,y:1.65,z:34},{x:77,y:1.65,z:55}),'Mittlere Gasse bleibt einsehbar')
 ort(s,82,0,32)
 extraEvents(s,leer)
 assert.deepEqual(ziel(s),[80,1.24,32])
 let abfangen=0
 while(s.t<55&&!deliveryPose(m,s).stopped){
  s.t+=dt;extraEvents(s,leer)
  const [x,y,z]=assignmentPoint(s,'duplicate'),q={x,y,z}
  if(dist(s.p,q)<2.5){
   s.p.yaw=face(s.p,q);s.p.pitch=Math.atan2(y-eyes(s.p).y,dist(s.p,q))
   if(focus(s)?.key==='duplicate')abfangen++
  }
 }
 assert(abfangen>90,'Doppelbuch am Nordtor tatsächlich in Reichweite')
 assert(deliveryPose(m,s).stopped&&s.t<52,'Expressfahrt zum Schalter')
 assert.match(fahrAnzeige(s),/Am Schalter/)
}
{
 const s=neu('bahnhof')
 assert.match(objective(s)[0],/Gepäckschein/)
 s.flags.billet=true
 assert.match(objective(s)[0],/Schalter/)
 s.flags.emilWeg=true
 assert.match(objective(s)[0],/Dienstweg/)
 ort(s,36,5,28)
 assert(ziel(s)[0]>39,'Erst um die Schliessfächer herum')
 ort(s,36,5,24)
 assert.deepEqual(ziel(s),[36,1.2,10])
 const h=neu('hotel')
 h.flags.hotelLift=h.flags.buch=h.flags.linse=true
 for(const z of [17,19,22,25,26.9]){
  ort(h,9.5,(z-17)*.5,z)
  assert(ziel(h)[2]>z,'Gästetreppe zeigt aufwärts')
 }
 ort(h,22,5,30.5)
 assert.match(objective(h)[0],/Ostgalerie/)
 h.flags.laraWeg=true
 assert.match(objective(h)[0],/Westtür/)
 const r=neu('server')
 r.flags.bankrot=true;r.klappe=1
 for(const [x,y,z] of [[72,.77,55],[67,.71,30],[57.5,2,20]]){
  ort(r,x,y,z)
  assert(ziel(r)[2]<z&&ziel(r)[1]>y,'Zum oberen Absatz')
 }
 for(const x of [52,62]){
  ort(r,x,0,34)
  assert(Math.abs(ziel(r)[0]-x)<1,'Näherer Seitengang')
 }
}
// Nur dem jeweils angezeigten Pfeil folgen. Die normalen Eingabefahrten
// kennen die Karte und würden auch bei einem festhängenden Pfeil ankommen.
const dach=p=>p.y>=9.95,gleis=p=>p.z<11&&p.x<40,abgang=p=>p.x>92&&p.y<.2
const lift=p=>p.x<60&&p.y>=4.95
for(const [op,start,flags,angekommen] of [
 ['bahnhof',null,{},gleis],
 ['bahnhof',null,{emilWeg:true},p=>p.z<59.5],
 ['bahnhof',[60,0,56],{},gleis],
 ['hotel',[24,5,25.6],{hotelLift:true},dach],
 ['hotel',[24,5,25.6],{hotelLift:true,laraWeg:true},dach],
 ['hotel',[9.5,0,15.5],{hotelLift:true,laraWeg:true},dach],
 ['server',[72,0,58],{bankrot:true},lift],
 ['server',[67,0,33],{bankrot:true},lift],
 ['server',[52,0,35],{bankrot:true},lift],
 ['server',[62,0,35],{bankrot:true},lift],
 ['tunnel',[50.5,0,65],{},abgang],
 ['tunnel',[56,0,10],{},abgang]
]){
 const s=neu(op),p=s.p
 if(start)ort(s,...start)
 s.enemies=[]
 Object.assign(s.flags,flags)
 if(op==='bahnhof')s.flags.billet=true
 if(op==='hotel')s.flags.buch=s.flags.linse=true
 if(op==='server')s.klappe=1
 if(op==='tunnel'){s.lineTime=70;Object.assign(s.flags,{laufzettel:true,weichenplan:true,verdichter:true})}
 for(let i=0;i<3500&&!angekommen(p);i++){
  const [x,,z]=ziel(s),dx=x-p.x,dz=z-p.z,r=Math.hypot(dx,dz)
  if(r<.05)break
  move(s,p,.05*dx/r,.05*dz/r,.32)
 }
 assert(angekommen(p),op+' · '+objective(s)[0]+' bei '+[p.x,p.y,p.z].join('/'))
}
for(const [n,d] of ['easy','normal','hard'].entries()){
 for(const [op,anzahl,alt] of [['zug',12+n,9],['sturm',13+n,12]]){
  for(const s of [neu(op,d),newGame(false,op,2),newGame(false,op,1)]){
   assert.equal(s.enemies.length,s.schutzplan===3?anzahl:s.schutzplan===2?alt:16)
   const posten=g=>g.enemies.map(e=>[e.slot,e.posten,e.home,e.kind])
   assert.deepEqual(posten(laden(s)),posten(s))
   if(s.schutzplan===3)assert.equal(laden({...s,difficulty:'unbekannt'}),null)
   if(s.schutzplan===3)assert.equal(s.enemies.filter(e=>e.y===(op==='zug'?3.2:10)).length,op==='zug'?3:n?2:1)
  }
 }
 for(const op of ['vault','sturm','villa']){
  const s=neu(op,d),rufe=[]
  const emit=e=>{if(e.type==='watch'&&e.action==='reserve')rufe.push(e)}
  if(op==='sturm')ort(s,44,5,12)
  s.alert=1
  extraEvents(s,emit)
  assert.equal(rufe.length,0)
  s.alert=0
  s.stats.alarms=1
  if(op==='villa'){
   ort(s,39,0,36.9)
   Object.assign(s.flags,{loge:true,buchwand:true,satzkasten:true})
   s.actionAt={loge:0,buchwand:0,satzkasten:0}
   for(const e of s.enemies)if(e.slot>=12)injure(s,e,500,eyes(e),'baton',emit,{ko:true})
   schichtAktion(s,'ausgabe',emit)
  }
  extraEvents(s,emit);extraEvents(s,emit)
  assert.equal(rufe.length,n+1,op+' · Alarm '+d)
  for(const {pos} of rufe)assert(stand(s,pos.x,pos.y,pos.z,.32))
  const fortsetzung=laden(s)
  assert(fortsetzung,op+' · Alarm speichern')
  extraEvents(fortsetzung,emit)
  assert.equal(rufe.length,n+1,op+' · Kein doppelter Einsatz nach dem Laden')
  if(op==='villa'){
   s.t=2.26;schichtEvents(s,emit)
   assert.deepEqual(schichtPending(s),[])
   s.t+=1.5*(n+1);schichtEvents(s,emit)
   assert.deepEqual(schichtPending(s),['probe'])
  }
 }
}
console.log('Sechs Stegkanten, vier Kranrampen, zwölf Wege nach Zielpfeil, Fahrpläne, Wachpläne, Alarm und Wiederaufnahme bestanden.')
