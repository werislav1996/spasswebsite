// Lokale Szenen pro Einsatz. Türtexte aus der echten Kulisse, Sperren,
// Richtungsanzeige und Zugangswege unabhängig von den Kampagnenläufen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {kennung,folge} from '../swiss-reihenfolge.js'
import {newGame,objective} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {gang,gesperrt,oeffnen,tueren,weg} from '../swiss-wege.js'
import {bauen53,ablauf53} from '../steg53.js'
import {stand,move} from '../space.js'
import {raute} from '../swiss-auftrag-bild.js'
const {licht,umfeld}=await import('../swiss-kulisse.js')

const leer=()=>{}
function beschriftung(m){
 // Zürich und Sonnrain verwenden eigene Kulissen ohne Serientafeln.
 if(m.n===1||m.n===13)return 0
 const tafeln=[]
 const k={
  box:leer,wire:leer,quad:leer,ell:leer,halo:leer,flat:leer,poster:leer,stamp:leer,shade:leer,shaft:leer,cyl:leer,end:leer,
  begin:()=>new THREE.Group(),random:()=>.51,
  uniforms:{tick:{value:0},details:{value:1}},
  sign(text,x,y,z,w,h,winkel){tafeln.push({text,x,y,z,winkel})}
 }
 umfeld(k,m,licht(m.n),[])
 let anzahl=0
 for(const d of m.doors){
  const ort=m.id+' '+d.from+' / '+d.to
  const paar=tafeln.filter(a=>Math.hypot(a.x-d.x,a.z-d.z)<.2&&Math.abs(a.y-d.y-d.h/2-.337)<.01)
  const namen=[d.from,d.to].filter(Boolean)
  assert.equal(paar.length,namen.length,ort)
  for(const name of namen){
   const ziel=m.nodes[name],text=name.replace(/ [1-6]$/,'').toUpperCase()
   const schild=paar.find(a=>a.text===text)
   assert(schild,ort+' fehlt '+text)
   // Der Leser steht vor der Schrift, der angeschriebene Raum dahinter.
   // Auch bei versetztem Zugang müssen beide Vorzeichen stimmen.
   const v=(x,z)=>x*Math.sin(schild.winkel)+z*Math.cos(schild.winkel)
   assert(v(schild.x-d.x,schild.z-d.z)>.1,ort+' Tafel zeigt in den Rahmen')
   assert(v(ziel.x-d.x,ziel.z-d.z)<0,ort+' vertauscht '+text)
   anzahl++
  }
 }
 return anzahl
}

// Die gewählten Übergänge gehören zu beiden Achsen und beiden Baurichtungen.
const tuernummer=[null,7,0,3,0,0,3,4,0,8,4,6,3,5]
function zugang(s,m){
 const n=m.n,q=s.sw,d=m.doors[tuernummer[n]],ort=s.op+' '+d.from+' / '+d.to
 const achse=d.w>d.d?'z':'x'
 const seite=k=>({x:d.x,y:d.y-d.h/2,z:d.z,[achse]:d[achse]+k*.84})
 const a=seite(-1),b=seite(1)
 // Zwei Wohnungsausgänge vor dem Koffer, AC-Pult und Personalportal
 // haben echte Missionsriegel. An den übrigen Türen das 12-s-Siegel benutzen.
 q.seat=n===10?'ac':null
 if(![1,10,13].includes(n)){
  s.bau53=3
  bauen53(s,null,{body:{door:d.id}},leer)
 }
 assert(gesperrt(s,d.id)&&!oeffnen(s,d.id),ort+' zu früh offen')
 const flucht={1:['Diele','Stockflur'],10:['Fernstation','Verbindungsgang'],13:['Quergang Ost','Wartungsschleuse']}[n]
 if(flucht){
  const [von,nach]=flucht.map(k=>m.nodes[k]),ersatz={}
  const pfad=weg(s,von,nach,true,ersatz)
  assert(pfad.length&&ersatz.ziel&&!pfad.some(p=>p.door===d.id),ort+' gesperrter Weg')
  assert((ersatz.ziel[achse]-d[achse])*(von[achse]-d[achse])>0,ort+' Ersatz hinter Sperre')
 }
 for(const [u,v] of [[a,b],[b,a]]){
  assert(stand(s,u.x,u.y,u.z,.32)&&!gang(s,u,v),ort+' Sperre')
 }
 if(n===1)q.auftakt.ausgeruestet=true
 else if(n===13)q.adlerauge.zug.gesichert=true
 else if(n===10)q.seat=null
 else{
  s.t+=11.95;ablauf53(s)
  assert(gesperrt(s,d.id),ort+' Siegel abgelaufen')
  s.t+=.1;ablauf53(s)
 }
 assert(!gesperrt(s,d.id)&&oeffnen(s,d.id),ort+' nicht freigegeben')
 for(let j=0;j<50;j++)tueren(s,1/120,leer)
 if(flucht){
  const [von,nach]=flucht.map(k=>m.nodes[k]),ersatz={}
  const pfad=weg(s,von,nach,true,ersatz)
  assert(!ersatz.ziel&&pfad.some(p=>p.door===d.id),ort+' Wiederöffnung')
 }
 for(const [u,v] of [[a,b],[b,a]]){
  const p={...u}
  assert(gang(s,u,v),ort+' Weg')
  move(s,p,v.x-u.x,v.z-u.z,.32)
  assert(Math.hypot(p.x-v.x,p.z-v.z)<.001,ort+' Schwelle')
 }
}

const anfang=['','intro','sortierung','rast','villa','bildwagen','einstieg-heli','galerie','trakt','einstieg-gondel','station','einstieg-tank','sender','plattform']
const zugaenge={
 1:['Papierlager','Rollenbahn'],2:['Verladehof','Hof Werkdienst'],3:['Forstweg','Waldlichtung'],
 4:['Seeweg','Aussentreppe'],5:['Promenade','Schiffskai'],6:['Unterführung','Werkzeugraum'],
 7:['Grat','Obere Galerie'],8:['Lift oben','Filmarchiv'],9:['Piste West','Piste Ost'],
 10:['Nordhalle','Hallengasse'],11:['Requisite','Pausenraum'],12:['Publikumsfoyer','Seitenausgang'],
 13:['Prüfgalerie','Hallenabgang']
}
function richtung(s,m){
 const q=s.sw,n=m.n
 // Jeweils der letzte freigegebene Auftrag, einschliesslich der
 // Zwischensperre am Terrassenaufgang nach dem Senden.
 if([1,2,4,8,11].includes(n))q.evidence=true
 if(n===8){
  const a=m.nodes.Regie,b=m.nodes.Lastenlift
  Object.assign(s.p,{x:a.x,y:a.y,z:a.z})
  assert.equal(objective(s)[3],'swiss08/lastenlift')
  assert.deepEqual(objective(s)[1],[b.x,b.y+1.14,b.z])
 }
 if(n===3)q.passed.car1=q.passed.car2=true
 if(n===5)q.signal=1
 if(n===6||n===9)q.passed.heli=true
 if(n===7)q.orientierung=2
 if(n===10)q.passed.ac=true
 if(n===11)q.passed.tank=true
 if(n===12){
  q.signal=1
  assert.equal(objective(s)[3],'swiss12/treppe')
  q.abzug=s.t
 }
 q.phase=6
 for(const name of zugaenge[n]){
  const ort=m.id+' von '+name
  // Der Heli setzt die Figur auf dem Flugfeld ab. Von der Bergstation
  // gibt es entsprechend keinen Fussweg bis zum Flugplatzrand.
  const a=n===9?{...m.exit,x:m.exit.x+(name==='Piste West'?-9:9)}:m.nodes[name]
  assert(a,ort)
  assert(stand(s,a.x,a.y,a.z,.32),ort+' kein Standplatz')
  assert(n===9?gang(s,a,m.exit):weg(s,a,m.exit,true).length,ort+' kein Weg zum Abzug')
  Object.assign(s.p,{x:a.x,y:a.y,z:a.z})
  const [,ziel,,id]=objective(s)
  assert.equal(id,m.id+(n===2?'/wagen':'/abzug'),ort)
  assert.deepEqual(ziel,[m.exit.x,m.exit.y+1.14,m.exit.z],ort)
  const [x,y,z]=ziel,b={x,y,z}
  for(const winkel of [-2,0,2]){
   const cam=new THREE.PerspectiveCamera(68,16/9,.05,10000)
   cam.position.set(a.x,a.y+1.65,a.z)
   cam.lookAt(x,y,z)
   cam.rotateY(winkel)
   cam.updateMatrixWorld()
   const v=new THREE.Vector3(x,y,z).project(cam)
   const bild={x:(1+v.x)*640,y:(1-v.y)*360,visible:v.z<1&&v.z>-1&&Math.abs(v.x)<1&&Math.abs(v.y)<1}
   let X,Y,richtung
   const c=new Proxy({translate(x,y){X=x;Y=y},rotate(a){richtung??=a}},{get:(o,k)=>o[k]??leer})
   raute(c,cam,b,bild,1280,720,0,leer,s,null)
   if(winkel===0)assert(Math.hypot(X-640,Y-360)<.01,ort+' Raute')
   else{
    assert(Math.sign(X-640)===Math.sign(winkel),ort+' Seitenwechsel')
    assert(Math.sign(Math.cos(richtung))===Math.sign(winkel),ort+' Pfeilspitze')
   }
  }
 }
}

for(const n of process.argv.length>2?process.argv.slice(2).map(Number):folge){
 const s=newGame(false,kennung(n)),m=karte(s.op)
 assert.equal(objective(s)[3],m.id+'/'+anfang[n])
 const tafeln=beschriftung(m)
 zugang(s,m)
 richtung(s,m)
 console.log(m.id,tafeln,'Türschilder, Sperre, zwei Zugänge und sechs Kamerablicke')
}
