// Geometrieproben und zwei Ausgänge mit einem festen Start vor der Halle.
// Für den ungekürzten Weg ab P3 gibt es den regulären Spieler swiss-weg.mjs.
import assert from 'node:assert/strict'
import {fresh} from '../progress.js'
import {step,focus} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {gang,weg} from '../swiss-wege.js'
import {stand,wall,dist,face,obstacle,move} from '../space.js'
import {gateLift} from '../layout.js'
import {lesen} from '../swiss-lauf.js'
import {bewegteBauten,verkehr} from '../swiss-requisiten.js'
import {rolltor,vorfeldBild} from '../swiss-kloten-vorfeld.js'
import {swissRoom} from '../swiss-kulisse-ton.js'

const m=karte('swiss02'),N=m.nodes,s=fresh(m.id),dt=1/120
const ort=(x,z,y=0)=>({x,y,z})
const linie=(a,b)=>{
 assert(gang(s,a,b)&&gang(s,b,a),JSON.stringify([a,b]))
}
let boden=0
for(let x=104;x<=249;x+=.5)for(let z=65.5;z<=131;z+=.5){
 const y=untergrund(m,x,z,0)
 // Im Westen der Fläche stehen die niedrigen Auflagen der Materialnische.
 if(Math.abs(x-m.flugzeug.x)<=16.28&&Math.abs(z-87)<=2.51){
  const stufe=Math.min(6,1+Math.floor((16.28-Math.abs(x-m.flugzeug.x))/.25))
  assert(Math.abs(y-.035*stufe)<.001,'Frachtboden '+x+'/'+z)
 }else assert(y===0||x<116&&z>=92&&z<95&&y>0&&y<.2,'Vorfeld '+x+'/'+z)
 boden++
}
assert.equal(swissRoom({...s,p:N.Gepäcktunnel}),'tube')
assert.equal(swissRoom({...s,p:N.Standplatz}),'street')
// Die beiden Grundrichtungen des Servicewegs, der kurze Fussweg und die
// Arbeitspositionen vor der Achse und beim Werkzeug bleiben gleichzeitig frei.
for(const [a,b] of [['Busspur','Serviceweg'],['Serviceweg','Hangarwerkstatt'],
 ['Busausgang','Remisengang'],['Remisengang','Wartungstor'],['Wartungstor','Hangarwerkstatt'],
 ['Standplatz','Bodenstrom'],['Bodenstrom','Flügel'],['Prüfpassage','Prüfstand West']])linie(N[a],N[b])
for(const [x,z] of [[142,181.5],[143.4,181.5],[290,129.6],[323,197]]){
 assert(stand(s,x,0,z),'Arbeitsplatz '+x+'/'+z)
}
assert(!stand(s,291,0,119.49)&&!stand(s,291.52,0,129.64),'Motor und Achsbock fehlen am Sichtziel')
assert(!stand(s,322.4,0,205.18),'Seitentor ohne Randabschluss')
// Die beiden Druckflächen ersetzen den Überzug der massiven Wand.
// Tor 04 hat genau einen Geradeauspfeil und eine eigene Hofbeschriftung.
{
 const plakate=[],nichts=()=>{}
 const k={box:nichts,cyl:nichts,wire:nichts,flat:nichts,shade:nichts,halo:nichts,
  begin:()=>({}),end:nichts,stamp:name=>name,poster:(name,x,y,z,w,h,a)=>plakate.push({name,x,y,z,w,h,a})}
 vorfeldBild(k,m,[])
 const r=plakate.filter(p=>p.name==='Kloten/R17-Sendung'),b=m.studiowand
 assert(b.modell&&r.length===2)
 for(const j of [-1,1]){
  const p=r.find(p=>p.a===j*Math.PI/2)
  assert(p&&Math.abs(p.x-b.x-j*(b.w/2+.006))<.001&&p.y===b.y&&p.z===b.z)
 }
 const innen=plakate.filter(p=>p.name.includes('/04    FAHRZEUGHALLE'))
 const hof=plakate.filter(p=>p.name.includes('/04    FRACHTHANGAR'))
 assert.equal(innen.length,1)
 assert.equal(hof.length,1)
 assert(innen[0].x>255.5&&Math.sin(innen[0].a)>.99)
 assert(hof[0].x<255.5&&Math.sin(hof[0].a)<-.99)
 assert(plakate.some(p=>p.name.includes('↘   FAHRZEUGHALLE')&&p.x<255.2))
}
for(const [x,z,u,v] of [[140,68,157,81],[169,92,198,119],[146,114,210,109],[147,105,171,106],
 [170,106,221,120],[192,94,224,120],[180,80,208,94],[109,82,145,95],[230,119,239,80],[110,119,192,117]]){
 linie(ort(x,z),ort(u,v))
}
for(const folge of [
 'Gepäcktunnel|Standplatz|Flieger|Vorfeld|Busausgang|Serviceweg|Hangarwerkstatt|Frachthangar|Kulisse|Fahrzeughalle',
 'Standplatz|Flügel|Vorfeld|Frachtannahme|Frachthangar',
 'Standplatz|Vorfeldbogen|Geräteausgabe|Werkzeuggang|Motorenprüfung|Fahrzeughalle']){
 let vor
 for(const ziel of folge.split('|').map(k=>N[k])){
  if(vor){
   const route=weg(s,vor,ziel,true)
   assert(route.length,vor.name+' → '+ziel.name)
   let a=vor
   for(const b of route){linie(a,b);a=b}
  }
  vor=ziel
 }
}
// Erster massiver Treffer muss die Finne sein, auch über die Westzufahrt.
// Hohe Glasflächen werden bei der Sichtprobe durchschaut.
for(const a of [ort(-93.15,-44.8,11.27),ort(141,107,1.65),ort(260,192,1.65),ort(108,87,1.65)]){
 for(const y of [10.7,13]){
  const b=ort(179.05,87,y),d=Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)
  const v={x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d}
  assert.equal(wall(s,a,v,d,undefined,true).body?.id,'Seitenleitwerk',JSON.stringify(a))
 }
}
for(const name of ['Linienbus B14','Gepäckschlepper','Vorfeldmast','Montagetisch','Abgenommenes Rad','Bodenstrom B14','Frachtmodul B14']){
 const b=m.solids.find(q=>q.id===name)
 assert(!stand(s,b.x,0,b.z),name)
}
for(const j of [-1,1]){
 const p=ort(m.flugzeug.x-j*17,87)
 let hoch=0
 for(let i=0;i<680;i++){
  const y=p.y
  move(s,p,j*.05,0,.32)
  assert(Math.abs(y-p.y)<.036)
  hoch=Math.max(hoch,p.y)
 }
 assert(Math.abs(p.x-m.flugzeug.x-j*17)<.001&&p.y===0&&hoch===.21)
}
const wagen=q=>bewegteBauten(q).at(-1)
const tor=m.solids.find(b=>b.kind==='shutter'&&b.gate===rolltor)
assert(tor)
assert.equal(wagen(s).kind,'sleitung')
assert(!stand(s,206,0,274))
assert.equal(obstacle(s,tor).low,0)
const takt=q=>{q.t+=dt;verkehr(q,dt)}
// Alte Stände enthalten nur die echte Abfahrtszeit und die Wagenposition.
// Der erste Verkehrstakt soll einen laufenden Hub fortsetzen und ein
// bereits geöffnetes Tor auch am Ende der Flucht offen lassen.
function altstand(){
 const alt=structuredClone(s)
 delete alt.flags[rolltor]
 delete alt.actionAt[rolltor]
 const neu=lesen(JSON.stringify(alt))
 assert(neu)
 takt(neu)
 assert.equal(neu.actionAt[rolltor],s.sw.abfahrt)
 assert.equal(neu.sw.abfahrt,s.sw.abfahrt)
 return neu
}
s.sw.abfahrt=s.sw.fluchtweg=0
let offen,schwelle,vorZoll,knick
const zoll=m.solids.filter(o=>['Innenwand Zoll','Aussenwand Zoll','Zollkurve West','Zollportal','Fahrstrassenabschluss'].includes(o.id))
for(let i=0;i<1320;i++){
 takt(s)
 const b=obstacle(s,tor),hub=gateLift(s,rolltor),auto=wagen(s)
 if(auto.z>=353.7)vorZoll??=auto
 if(auto.winkel>0&&auto.winkel<Math.PI/2)knick??=auto
 for(const w of zoll)if(w.y-w.h/2<auto.high){
  assert(Math.abs(w.x-auto.x)>(w.w+auto.w)/2||Math.abs(w.z-auto.z)>(w.d+auto.d)/2,w.id+' '+i)
 }
 if(bewegteBauten(s).some(q=>q.kind==='szoll'))assert(auto.back>362.09)
 if(i===29){
  const alt=altstand()
  assert(gateLift(alt,rolltor)>hub&&gateLift(alt,rolltor)<1)
 }
 if(b){
  assert(Math.abs(b.low-hub*tor.h)<.0001)
  assert(auto.front<tor.back)
 }else offen??=s.t
 if(auto.front>=tor.back)schwelle??=s.t
 assert.equal(stand(s,206,0,274,.33,1.77),(!b||b.low>=1.77)&&Math.abs(auto.z-274)>=2.68)
}
assert(offen>.54&&offen<.59&&schwelle>1.04&&schwelle<1.08)
assert.equal(s.sw.fluchtweg,1)
assert(vorZoll&&vorZoll.x===206&&vorZoll.z<353.86)
assert(knick&&knick.z>=362)
assert(Math.abs(wagen(s).z-373)<.01&&Math.abs(wagen(s).x-233)<.01)
assert.equal(wagen(s).winkel,Math.PI/2)
assert.equal(bewegteBauten(s).at(-2).kind,'szoll')
assert.equal(bewegteBauten(s).at(-2).low,0)
for(const x of [203.45,206,208.65]){
 assert(stand(s,x,0,358))
 const a=ort(x,358,1.65),b=wagen(s),d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)
 const treffer=wall(s,a,{x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d},d,undefined,true).body
 assert(treffer?.kind==='szoll'||['Zollportal','Schleusenwand','Innenwand Zoll'].includes(treffer?.id))
}
assert.equal(obstacle(altstand(),tor),null)
// Die Sicherheitsprobe stoppt nur das Fahrzeug. Der Antrieb beendet den Hub.
const bremsen=fresh(m.id)
bremsen.sw.abfahrt=bremsen.sw.fluchtweg=0
Object.assign(bremsen.p,ort(206,266))
for(let i=0;i<240;i++)takt(bremsen)
assert(bremsen.sw.fluchtweg<.01,'vorderes Hindernis überfahren')
assert.equal(obstacle(bremsen,tor),null)
Object.assign(bremsen.p,ort(211,266))
for(let i=0;i<1320;i++)takt(bremsen)
assert.equal(bremsen.sw.fluchtweg,1)
let zargen=0
for(const name of ['Hangarwerkstatt','Frachthangar','Fahrzeughalle','Geräteausgabe','Motorenprüfung']){
 const r=N[name]
 for(const [seite,liste] of Object.entries(r.sides))for(const [l,u] of liste){
  const quer='NS'.includes(seite),j='NW'.includes(seite)?-1:1
  const achse=(quer?r.z:r.x)+j*(quer?r.d:r.w)/2
  for(const k of [l+.45,u-.45]){
   const p=d=>quer?ort(k,achse+d):ort(achse+d,k)
   linie(p(-.65),p(.65))
   for(const richtung of [-1,1]){
    const a=p(-.65*richtung),b=p(.65*richtung),q={...a}
    for(let i=0;i<48;i++)move(s,q,(b.x-a.x)/48,(b.z-a.z)/48,.32)
    assert(dist(q,b)<.001&&q.y===0,JSON.stringify([name,seite,a,b,q]))
   }
   zargen++
  }
 }
}
console.log({boden,zargen,offen,schwelle,schluss:wagen(s).z})
for(const eingang of ['Hof Werkdienst','Verladehof']){
 let spiel=fresh(m.id),vorher=false,nachher=false,hinweise=0,griffe=0
 const von=N[eingang],ziel=N.Fahrzeughalle
 Object.assign(spiel.p,ort(von.x,von.z),{yaw:face(von,ziel),pitch:0})
 for(let i=0;i<1400&&spiel.mode==='play';i++){
  const use=focus(spiel)?.key==='sendung'&&!spiel.sw.connected
  if(use){assert.equal(focus(spiel).text,'Geländewagen übernehmen');griffe++}
  step(spiel,use?{use}:{z:1},dt,e=>{
   if(e.text?.startsWith('Der schwarze Wagen')){
    assert(dist(spiel.p,ziel)<17.75)
    hinweise++
   }
  })
  if(!vorher&&spiel.sw.abfahrt==null&&dist(spiel.p,ziel)<19){
   spiel=lesen(JSON.stringify(spiel));assert(spiel);vorher=true
  }
  if(!nachher&&spiel.sw.fluchtweg>.02){
   const f=spiel.sw.fluchtweg,hub=gateLift(spiel,rolltor)
   assert(hub>0&&hub<1)
   spiel=lesen(JSON.stringify(spiel));assert(spiel);nachher=true
   assert.equal(spiel.sw.fluchtweg,f)
   assert.equal(gateLift(spiel,rolltor),hub)
  }
 }
 assert(vorher&&nachher&&spiel.sw.connected&&spiel.sw.done)
 assert.equal(spiel.mode,'report')
 assert.equal(hinweise,1)
 assert.equal(griffe,1)
 console.log({eingang,hinweise,griffe,vorher,nachher,abfahrt:spiel.sw.abfahrt})
}

// Schräg an die Ecke springen und nach dem Aufsetzen weiterlaufen bzw.
// rückwärts lösen. Die beiden engeren Sprünge treffen die Stirn der Bank.
const sprung=[
 ['Gepäckwagen',212.54,95.1,Math.PI/2,.29],
 ['Gepäckwagen',215.95,95.32,-Math.PI/2,-.29],
 ['Transportkiste',231,162.9,Math.PI/2,.32],
 ['Transportkiste',233.5,165,-Math.PI/2,.34],
 ['Werkbank',134.27,186.1,Math.PI,.29],
 ['Werkbank',134.27,191.95,0,-.29],
 ['Werkbank Stirnseite',134.01,186.1,Math.PI,.29],
 ['Werkbank Stirnseite',134.01,191.95,0,-.29],
 ['Fahrertür',206,254.12,Math.PI,-.18]
]
for(const [name,x,z,yaw,quer] of sprung){
 const spiel=fresh(m.id),p=spiel.p,info=[name,x,z,yaw,quer].join(' / ')
 Object.assign(p,ort(x,z),{yaw,pitch:0})
 assert(stand(spiel,x,0,z),info)
 for(let j=0;j<120;j++){
  step(spiel,{z:1,x:quer,jump:j===0},dt)
  if(!j)assert(!p.ground,info)
  if(p.ground)break
 }
 const landung={...p}
 assert(p.ground&&p.y===0&&dist(p,ort(x,z))>.75,info)
 for(let j=0;j<30;j++)step(spiel,{z:1,x:-quer},dt)
 const weiter={...p}
 if(!name.endsWith('Stirnseite'))assert(dist(landung,weiter)>.7,info)
 for(let j=0;j<30;j++)step(spiel,{z:-1},dt)
 assert(dist(p,weiter)>.7,info)
}
console.log('Ecksprünge gelandet und gelöst',sprung.length)
