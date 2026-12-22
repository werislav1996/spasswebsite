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
import {rolltor} from '../swiss-kloten-vorfeld.js'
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
 assert(y===0||x<116&&z>=92&&z<95&&y>0&&y<.2,'Vorfeld '+x+'/'+z)
 boden++
}
assert.equal(swissRoom({...s,p:N.Gepäcktunnel}),'tube')
assert.equal(swissRoom({...s,p:N.Standplatz}),'street')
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
for(const name of ['Linienbus B14','Gepäckschlepper','Vorfeldmast','Montagetisch','Abgenommenes Rad']){
 const b=m.solids.find(q=>q.id===name)
 assert(!stand(s,b.x,0,b.z),name)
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
let offen,schwelle
for(let i=0;i<1320;i++){
 takt(s)
 const b=obstacle(s,tor),hub=gateLift(s,rolltor),auto=wagen(s)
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
assert(Math.abs(wagen(s).z-353.7)<.01)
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
