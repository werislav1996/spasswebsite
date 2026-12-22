// Nachweis von Wandöffnungen und Anmarsch auf beiden Seiten der Zargen.
import assert from 'node:assert/strict'
import {fresh} from '../progress.js'
import {step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {gang,weg} from '../swiss-wege.js'
import {stand,dist,move} from '../space.js'
import {swissRoom,swissSound} from '../swiss-kulisse-ton.js'

const s=fresh('swiss02'),m=karte(s.op),N=m.nodes
for(const q of s.sw.doors)q.open=q.ziel=1
assert.deepEqual(m.rooms.filter(r=>r.code).map(r=>r.name),[
 'Abgang','Sortierband','Bandaufsicht','Zwischenlager','Fahrspur','Werkstatt','Rücklauf','Gepäckzüge','Wartung'])
assert.equal(m.guides[1].filter(q=>q.name==='Wartung').length,1)
const lager=weg(s,N.Ankunftshalle,N.Zwischenlager,true)
assert(lager.some(p=>dist(p,N.Lagerzugang)<.05)&&!lager.some(p=>dist(p,N.Wartung)<1))
for(const namen of [
 'Fluggastbrücke|Service B14|Treppenabsatz B14|Bandebene|Bandzufuhr|Gepäckabgang|Abgang|Sortierband|Fahrspur',
 'Ankunftshalle|Gepäckpassage|Annahme West|Lagerzugang|Zwischenlager|Rücklauf|Gepäckzüge|Wartung|Gepäcktunnel'
]){
 let a
 for(const name of namen.split('|')){
  const b=N[name]
  if(a){
   const route=weg(s,a,b,true)
   assert(route.length,name)
   for(const v of route){
    assert(gang(s,a,v)&&gang(s,v,a),JSON.stringify([a.name,v]))
    a=v
   }
  }
  a=b
 }
}
// Mit dem Spielerradius in kleinen Bewegungsschritten an der geöffneten
// Zarge entlang. gang() alleine würde nur die Wegplanung prüfen.
function durchgang(a,b){
 const p={...a}
 if(!stand(s,p.x,p.y,p.z,.32)||!gang(s,a,b))return false
 for(let i=0;i<48;i++)move(s,p,(b.x-a.x)/48,(b.z-a.z)/48,.32)
 return dist(p,b)<.001&&Math.abs(p.y-b.y)<.02
}
const fehler=[]
let anzahl=0
for(const name of ['Schalter','Abflughalle','Fluggastbrücke','Ankunftshalle','Abgang','Zwischenlager','Wartung','Gepäcktunnel','Reisebüro','Schleusengang']){
 const r=N[name]
 for(const [seite,oeffnungen] of Object.entries(r.sides)){
  for(const [l,u] of oeffnungen){
   if(u-l>9)continue
   const quer='NS'.includes(seite),j='NW'.includes(seite)?-1:1
   const ort=(quer?r.z:r.x)+j*(quer?r.d:r.w)/2
   for(const k of [l+.46,u-.46]){
    const p=d=>({x:quer?k:ort+d,z:quer?ort+d:k,y:r.y})
    if(!durchgang(p(-.66),p(.66))||!durchgang(p(.66),p(-.66)))fehler.push([name,seite,p(0)])
    anzahl++
   }
  }
 }
}
for(const q of m.doors){
 for(const j of [-1,1]){
  const quer=q.w>q.d,rand=j*(Math.max(q.w,q.d)/2-.46)
  const p=d=>({x:q.x+(quer?rand:d),y:q.y-q.h/2,z:q.z+(quer?d:rand)})
  if(!durchgang(p(-.54),p(.54))||!durchgang(p(.54),p(-.54)))fehler.push([q.name,'Tür '+q.id,p(0)])
  anzahl++
 }
}
console.log('Zargen',anzahl,'Fehler',fehler)
assert.equal(fehler.length,0)
// Vorderkante der Theken, Sitze und Bänder in beiden Richtungen streifen.
// Mit und ohne Sprung seitlich vorbeigleiten und rückwärts lösen.
let ecken=0
for(const [raum,typ,x] of [['Schalter','tresen',-181.36],['Ankunftshalle','bank',-137.82],['Sortierband','band',29.75]]){
 const b=m.props.find(q=>q.room===raum&&q.type===typ&&Math.abs(q.x-x)<.01)
 assert(b,raum)
 for(const j of [-1,1])for(const springen of [false,true]){
  const spiel=fresh(m.id),p=spiel.p,info=[raum,j,springen].join(' / ')
  Object.assign(p,{x:b.x-j*(b.w/2+1.01),z:b.z+b.d/2+.59,y:N[raum].y,yaw:j*Math.PI/2,pitch:0})
  const start={...p}
  assert(stand(spiel,p.x,p.y,p.z),info)
  for(let i=0;i<99;i++){
   step(spiel,{z:1,x:-j*.22,jump:springen&&i===0},1/120)
   if(!i)assert.equal(!p.ground,springen,info)
  }
  assert(p.ground&&p.y===start.y&&j*(p.x-start.x)>2.1,info+JSON.stringify([start.x,start.z,p.x,p.y,p.z]))
  const ziel={...p}
  for(let i=0;i<32;i++)step(spiel,{z:-1,x:.25*j},1/120)
  assert(dist(p,ziel)>.68,info)
  ecken++
 }
}
console.log('Ecken an Theke, Sitzreihe und Band',ecken)
const history=new Map(),ansagen=[],pegel={}
for(const ort of ['Abflughalle','Fluggastbrücke','Service B14','Abflughalle','Sortierband','Rücklauf','Gepäcktunnel','Standplatz']){
 const q={...s,p:N[ort]},motoren=[]
 swissSound(q,history,key=>{if(key==='swissKloten')ansagen.push(key);return true},
  (key,p,amp)=>{if(key==='belt'&&amp>0)motoren.push(p.name)},()=>{},true)
 pegel[ort]=motoren
}
assert.deepEqual(ansagen,['swissKloten'])
assert.deepEqual(pegel.Gepäcktunnel,[])
assert.deepEqual(pegel.Standplatz,[])
assert(pegel.Sortierband.includes('Sortierband')&&pegel.Rücklauf.includes('Rücklauf'))
assert.equal(swissRoom({...s,p:N.Gepäcktunnel}),'tube')
assert.equal(swissRoom({...s,p:N.Standplatz}),'street')
console.log('Rückkehr, Ansage und räumliche Motoren geprüft')
