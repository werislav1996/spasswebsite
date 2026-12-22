import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {ai,notice} from '../combat.js'
import {karte} from '../swiss-karte.js'
import {len,dist,stand} from '../space.js'
import {tueren,weg} from '../swiss-wege.js'
import {erreicht} from '../swiss-verfolgung.js'
import {lesen} from '../swiss-lauf.js'
import {zuerich} from './swiss-verfolgung-lauf.mjs'
const stumm=()=>{},pos=({x,y,z})=>({x,y,z}),rund=x=>+x.toFixed(2)
const punkt=p=>[p.x,p.y,p.z].map(rund),dt=1/30
function start(n,d='normal'){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 s.difficulty=d
 return s
}
function neu(s,id){
 const t=lesen(JSON.stringify(s))
 assert(t,s.op+' · Zwischenstand bei '+s.t)
 for(const k of ['route','spur','klinke','durchlass'])assert.deepEqual(t.enemies[id][k],s.enemies[id][k])
 assert.deepEqual(t.sw.doors,s.sw.doors)
 return t
}
function pruefeZuerich(stufe,auf,hof){
 let s=start(1,stufe),geladen=0
 const lauf=zuerich(s,{auf,hof}),id=lauf.id
 while(!lauf.fertig(s)){
  const vor=pos(s.enemies[id])
  step(s,lauf.eingabe(s),1/120,stumm)
  const e=s.enemies[id]
  assert(len(e,vor)<.12)
  if(!auf&&!hof&&(!geladen&&e.klinke&&s.sw.doors[e.klinke.id].open>.1||geladen===1&&e.y===10)){
   s=neu(s,id)
   const falsch=structuredClone(s)
   if(!geladen)falsch.enemies[id].klinke.id=800
   else falsch.enemies[id].spur.hinweis.y-=4
   assert.equal(lesen(JSON.stringify(falsch)),null)
   geladen++
  }
 }
 const b=lauf.bericht(s),türen=hof?[4,6]:[7,8]
 assert.equal(s.mode,'play')
 assert(b.wieder&&b.verloren&&b.ende,'Sichtverlust und erneute Begegnung')
 assert.deepEqual(b.türen.map(([i])=>i),auf?türen.reverse():türen)
 assert(b.türen.every(([i,t,d])=>d<=1.18&&s.sw.protokoll.filter(p=>p.figur===id&&p.aktion==='Tür '+i).length===1))
 assert.deepEqual(b.hoehen,Array.from({length:9},(_,i)=>auf?4+i:12-i))
 assert(b.räume.includes(hof?'Hofflur 8':'Hausflur 8'))
 if(!auf&&!hof)assert.equal(geladen,2)
 console.log('Zürich',stufe,auf?'auf':'ab',b.türen,b.räume.join(' → '),b.hoehen.join(' / '),
  'Letzter Hinweis',b.hinweise.at(-1),'Ziel',rund(s.t),'s, geladen',geladen)
 if(process.env.WEG)console.log(JSON.stringify(b))
}
function versteckt(stufe,gegen){
 const s=start(1,stufe),z=zuerich(s,{still:true,gegen}),spur=[]
 let ende
 for(let i=0;i<120*30;i++){
  step(s,z.eingabe(s),1/120,stumm)
  const e=s.enemies[z.id]
  if(i%10===0)spur.push([punkt(e),e.yaw,e.state,e.route.map(punkt),e.spur?.hinweis])
  if(e.state==='return'){ende=s.t;break}
 }
 const b=z.bericht(s),e=s.enemies[z.id],q=e.spur?.suche
 assert(b.ab&&ende&&!b.wieder&&q&&!q.sichern)
 assert(Math.abs(ende-q.beginn-({easy:6,normal:10,hard:15}[stufe]))<.01)
 return {spur,spieler:pos(s.p),beginn:q.beginn,ende}
}
function isoliert(n,von,ziel,d){
 const s=start(n,d),m=karte(s.op),ort=q=>typeof q==='string'?m.nodes[q]:q
 const e=s.enemies.find(q=>q.sw.rolle==='patrol'&&!q.board&&!q.sw.reserve)
 for(const o of s.enemies)if(o!==e)o.drillAbsent=true
 const a=ort(von),b=ort(ziel)
 assert(e&&a&&b,n+' '+von+' → '+ziel)
 Object.assign(e,pos(a))
 Object.assign(s.p,pos(m.points.find(q=>len(q,a)>50&&len(q,b)>50&&stand(s,q.x,q.y,q.z,.32))||m.start))
 return {s,e,m,a,b}
}
function alarm(s,b){
 notice(s,b,220,false,'explosion',-1)
}
function takt(s){
 s.t+=dt;tueren(s,dt,stumm);ai(s,dt,stumm)
}
function fall(n,von,ziel,block,d='normal'){
 const {s,e,m,a,b}=isoliert(n,von,ziel,d)
 if(block!=null)s.sw.doors[block].blocked=true
 assert(stand(s,a.x,a.y,a.z,.3)&&stand(s,b.x,b.y,b.z,.3))
 alarm(s,b)
 assert(e.spur?.hinweis,n+' kein Schall bei '+von)
 const graph=weg(s,e,b,true)
 let laenge=0
 while(s.t<180&&!e.spur.suche){
  const p=pos(e)
  takt(s)
  const delta=len(e,p)
  assert(delta<.36,n+' · Schritt '+delta)
  laenge+=delta
 }
 const q=e.spur.suche,türen=s.sw.protokoll.filter(p=>p.figur===e.id&&p.aktion.startsWith('Tür ')).map(p=>[p.aktion,rund(p.t)])
 console.log(n,von,'→',ziel,rund(laenge),'m',rund(s.t),'s',türen,'Suchzeit',q&&[rund(q.beginn),rund(q.ende)],'Ziel',punkt(b),'Wache',punkt(e))
 assert(q&&!q.sichern&&erreicht(s,e,b,.68),n+' · '+von+' → '+ziel+' · '+JSON.stringify({spur:e.spur,weg:graph}))
 if(n===1){
  assert(dist(a,b)<.01&&laenge>24&&q.beginn>6)
  const geladen=neu(s,e.id)
  geladen.enemies[e.id].spur.suche.ende+=3
  assert.equal(lesen(JSON.stringify(geladen)),null)
 }
 if(block!=null)assert(!s.sw.doors[block].open&&graph.every(p=>p.door!==block))
 return {s,e,m}
}
const faelle=[
 [1,'Hausflur 12','Hausflur 4',null,'easy'],[2,'Abflughalle','Galerie Nord'],
 [2,{...pos(karte('swiss02').nodes['Galerie Nord']),y:6},'Galerie Nord'],
 [3,'Gastraum','Lieferhof'],[3,'Gastraum','Lieferhof',4],
 [4,'Haupttreppe','Galerie'],[4,'Diensttreppe','Diensttreppe 5'],
 [5,'Kaistiege','Schiffskai'],[6,'Werkbank','Hallensteg'],
 [7,'Alte Strasse','Brückenansatz'],[8,'Schichtzimmer','Regie'],[8,'Filmarchiv','Bergportal'],
 [8,'Servicetreppe','Schachtende'],[9,'Hotelbar','Dachabsatz'],
 [10,'Ruheraum','Fernstation'],[11,'Umkleide','Montage'],
 [12,'Bühne','Rang'],[12,'Passage','Hoftreppe']
]
if(!process.argv[2]||process.argv[2]==='zuerich')for(const d of ['easy','normal','hard']){
 for(const auf of [false,true])for(const hof of [false,true])pruefeZuerich(d,auf,hof)
 const a=versteckt(d,false),b=versteckt(d,true)
 assert(len(a.spieler,b.spieler)>1.8)
 assert.deepEqual(a.spur,b.spur)
 console.log('Zürich',d,'verdeckt, identische Verfolgung von',a.spur.length,'Proben · Suche',rund(a.beginn),'→',rund(a.ende))
}
for(const f of faelle)if(!process.argv[2]||process.argv[2]==='wege'||process.argv[2].split(',').includes(String(f[0])))fall(...f)
