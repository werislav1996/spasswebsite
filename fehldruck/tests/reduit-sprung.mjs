// Einzelne Startposen im regulären Spiel. Nach dem Absprung steuern nur
// Eingaben an step() die Figur und die Blickrichtung. Die Wachen sind
// abwesend, damit ein Treffer die Eingabeprobe nicht verfälscht.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {stand} from '../space.js'
import {floorAt} from '../layout.js'
import {karte,untergrund} from '../swiss-karte.js'

const m=karte('swiss08'),N=0,E=Math.PI/2,S=Math.PI,W=-E
const faelle=[]
function fall(name,x,z,y,blick,seite,wand,quer,sprint=false){
 faelle.push({name,x,z,y,blick,seite,wand,quer,sprint})
}
for(const j of [-1,1]){
 // Am Innenwinkel hinter die Wange springen und zum Wandende
 // zurückblicken. Aussen führt die Gegenprobe entlang der Seitenwand.
 fall('Verteiler Nord ab',2.5+.9*j,-10.35,8,S,j,j>0?N:E,j>0?-1:1,true)
 fall('Verteiler Nord auf',2.5,-8.15,7,N,j,j>0?E:W,-j,true)
 fall('Verteiler Nord Gegenlauf auf',-1.99,-7,7,E,j,j>0?S:N,j,true)
 fall('Rohrbogen ab',-156+.95*j,3.35,7,S,j,j<0?N:W,j<0?1:-1,true)
 fall('Rohrbogen auf',-156,5.1,6,N,j,j>0?E:W,-j,true)
 // Genau die beiden Anläufe, bei denen überstehende Wangen die
 // Bewegung in z vor der Wende stoppten.
 fall('Verteiler Nord Rand',2.5,-10.9,8,S,j,j>0?N:E,-1,true)
 fall('Rohrbogen Rand',-156,2.1,7,S,j,j>0?W:E,-j,true)
 fall('Ventilpodest ab',-156,-7.4,9,S,j,j>0?W:E,-j,true)
 fall('Ventilpodest auf',-156,-1.65,8,N,j,j>0?E:W,-j,true)
 fall('Pumpensockel',5.84-1.43*j,21.15,0,N,j,N,j)
 fall('Kofferdeckel Archiv',155.84+1.43*j,-9.62,0,S,j,S,j)
 fall('Kofferdeckel Werkstatt',-293.1,-67.5+1.43*j,10,W,j,W,j)
 fall('Kofferdeckel Rückwand',-297.12,-67.5-1.43*j,10,E,j,E,j)
 fall('Prüfstand',-218.77,-141.62-1.07*j,10,E,j,E,j)
 fall('Tischende',-141.89,-120.8-1.43*j,10,E,j,E,j)
 fall('Bettpfosten',-43.97,-68.32-1.43*j,10,E,j,E,1)
 fall('Liftkante oben',163.61,27+1.43*j,12,W,j,W,j)
 fall('Liftkante unten',156.48,27-1.43*j,0,E,j,E,j)
 fall('Brückenkopf West',11.8,7.66+1.43*j,3.1,W,j,W,j)
 fall('Brückenkopf Ost',36.2,7.66-1.43*j,3.1,E,j,E,j)
}

const hindernis={
 'Pumpensockel':'motor','Kofferdeckel Archiv':'koffer','Kofferdeckel Werkstatt':'sablage',
 'Kofferdeckel Rückwand':'sablage','Prüfstand':'Hubstempel','Tischende':'Frühstückstisch',
 'Bettpfosten':'stockbett','Liftkante oben':'schacht','Liftkante unten':'fahrzeug',
 'Brückenkopf West':'Geländer','Brückenkopf Ost':'Geländer'
}
const runde=x=>+x.toFixed(4)
const takt=[[30],[60],[120],[30,120,48,60,90,120,36]]
function probe(f,hz,d){
 const s=newGame(false,m.id),p=s.p
 s.difficulty='normal'
 for(const e of s.enemies)e.drillAbsent=true
 step(s,{},1/120)
 const {x,z,blick,seite,wand,quer,sprint}=f
 Object.assign(p,{x,y:floorAt(x,z,f.y,s),z,yaw:blick,ground:true,vy:0})
 const boden=()=>floorAt(p.x,p.z,p.y,s)
 let frame=0
 function tick(i){
  const dt=1/hz[frame++%hz.length]
  step(s,i,dt)
  assert.equal(s.mode,'play')
  assert(!s.transit,'Automatisches Übersteigen')
  return dt
 }
 function punkt(){
  const kontakt=[]
  // Umliegende Flächen in einem schmalen Saum um den Spielerkörper
  // melden. Überschneidungen prüft separat der echte Radius von 32 cm.
  stand(s,p.x,p.y,p.z,.47,1.76,b=>{
   kontakt.push([b.type||b.id||b.kind||'Geländer',runde(b.x),runde(b.z)])
   return true
  })
  return {x:runde(p.x),z:runde(p.z),y:runde(p.y),boden:runde(boden()),
   flaeche:untergrund(m,p.x,p.z,p.y,true)?.name||'Treppenlauf',kontakt,frame}
 }
 function frei(){
  assert(boden()>=0&&stand(s,p.x,p.y,p.z,.32,1.76),'Körper steckt fest')
  if(p.ground)assert(Math.abs(p.y-boden())<.001,'Falscher Landeboden')
 }
 d.start=punkt()
 assert(stand(s,p.x,p.y,p.z,.32,2.12),'Absprung belegt')
 d.flug={x:seite,z:1,sprint,yaw:runde(blick),jump:'erster Takt'}
 let alt
 do{
  alt=punkt()
  tick({x:seite,z:1,sprint,jump:!frame})
  if(!p.ground)frei()
  if(frame===1)assert(!p.ground&&p.vy>0,'Kein freier Sprung')
  assert(frame<250,'Keine Landung')
 }while(!p.ground)
 const landung=punkt()
 d.vorher=alt
 d.landung=landung
 frei()
 if(f.name==='Verteiler Nord Rand')assert(p.z>-8.15&&p.y===7,'Wange vor dem Verteiler')
 if(f.name==='Rohrbogen Rand')assert(p.z>4.9&&p.y===6,'Wange vor dem Rohrbogen')
 if(f.name.endsWith(' auf'))assert(p.y>d.start.y,'Aufstieg verfehlt')
 if(f.name.endsWith(' ab'))assert(p.y<d.start.y,'Abstieg verfehlt')
 for(const [phase,x,z,zeit] of [['wand',0,1,.43],['parallel',quer,0,.17],['zurueck',0,-1,.2]]){
  const a=p.x,b=p.z,dx=phase==='wand'?wand-p.yaw:0
  let erster,letzter,dt,t=0
  do{
   const u=p.x,v=p.z
   dt=tick({x,z,dx:t?0:dx})
   letzter=Math.hypot(p.x-u,p.z-v)
   if(!t)erster=Math.hypot(p.x-a,p.z-b)
   t+=dt
   frei()
  }while(t<zeit)
  const weg=Math.hypot(p.x-a,p.z-b)
  d[phase]={x,z,dx:runde(dx),erster:runde(erster),weg:runde(weg),ende:punkt()}
  if(phase==='wand'){
   const k=d.wand.ende.kontakt
   assert(k.some(([typ])=>typ===(hindernis[f.name]||'Stollenwand'))&&letzter<.001,'Wand verfehlt')
   if(f.name==='Kofferdeckel Rückwand')assert(k.some(([,x])=>x===-295.508),'Deckel verfehlt')
  }
  else assert(erster>.015&&weg>.36,'Kein freier Weg '+phase)
 }
}

const fehler=[]
let n=0
for(const f of faelle)for(const hz of takt){
 const d={name:f.name,seite:f.seite,hz}
 try{probe(f,hz,d)}catch(e){
  d.fehler=e.message
  fehler.push([d.name,d.seite,hz[0],e.message])
 }
 console.log(JSON.stringify(d))
 n++
}
console.log('Gesamt',n,'Fehler',fehler.length)
assert.deepEqual(fehler,[])
