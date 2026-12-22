// Die Geometrieprobe setzt zwei Prüfkörper an jedem Antritt ab.
// Der Durchlauf weiter unten beginnt anschliessend mit einem frischen Spiel.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {dachraum} from '../swiss-bau.js'
import {order} from '../combat.js'
import {move,stand,wall,len,dist} from '../space.js'
import {swissSound} from '../swiss-kulisse-ton.js'
import {bewegteBauten} from '../swiss-requisiten.js'
import {spielen} from './swiss-weg.mjs'

export const leitweg='Wohnküche|Küche|Balkontür|Balkonplatz|Loggia|Balkonplatz|Küche|Diele|Stockflur|Treppe 3. OG|Briefkästen|Kellerflur|Waschküche|Kellerflur|Briefkästen|Gemeinschaftshof|Tiefgarage|Garagenrampe|Tramhalt|Garagenrampe|Tiefgarage|Gemeinschaftshof|Spielhof|Trockenplatz|Servicetür|Hoftreppe|Garderobe|Diele|Stockflur|Treppe 3. OG|Briefkästen|Gemeinschaftshof|Tiefgarage|Fussgängerausgang|Garagentreppe|Parkausgang|Garagenrampe|Tramhalt|Marktplatz|Arkaden|Ladenpassage|Versand|Drucksaal|Lieferhof'.split('|')
function tramton(){
 const s=newGame(false,'swiss01'),geschichte=new Map(),ereignisse=[]
 Object.assign(s.p,karte(s.op).nodes.Tramhalt)
 function pruefe(fort,faehrt){
  s.sw.tram=fort
  const [ort]=bewegteBauten(s)
  let spur=0
  swissSound(s,geschichte,(name,q)=>{
   if(q.kind==='stram'){ereignisse.push(name);assert.equal(q.x,ort.x)}
  },(name,q,pegel)=>{
   if(name!=='railRun')return
   assert.equal(q.x,ort.x);assert.equal(q.z,ort.z)
   assert.equal(pegel>0,faehrt)
   spur++
  },()=>{},false)
  assert.equal(spur,1)
 }
 pruefe(0,false);pruefe(.15,true);pruefe(.32,true)
 pruefe(.32,false);pruefe(.48,true);pruefe(.98,true)
 pruefe(1,false);pruefe(1,false)
 assert.deepEqual(ereignisse,['lineBell','airValve'])
}
function gegenverkehr(von,nach){
 // Isolierter Auftrag auf dem Lauf. Die Wache benutzt den normalen
 // Wegplaner, Radius und Schritt. Martin geht am äusseren Handlauf.
 const s=newGame(false,'swiss01')
 const e=s.enemies.find(e=>e.sw?.dienst&&!e.board)
 const ort=(p,dx)=>({x:p.x+dx,y:p.y,z:p.z})
 const ziel=ort(von,.445)
 Object.assign(s.p,ort(von,-.44))
 Object.assign(e,ort(nach,.445),{route:[],think:0})
 for(let i=0;i<190;i++){
  s.t+=1/60
  if(i<170)move(s,s.p,0,(nach.z-von.z)/170)
  order(s,e,ziel,1.35,1/60,()=>{})
  assert(dist(s.p,e)>.63,von.name+' Gegenverkehr')
  assert(stand(s,e.x,e.y,e.z,.3,1.9),von.name+' Durchgangshöhe')
 }
 assert(len(e,ziel)<.39&&len(s.p,ort(nach,-.44))<.02,von.name+' Austritt')
}
function treppen(){
 const s=newGame(false,'swiss01'),m=karte(s.op)
 assert.equal(m.stiegen.length,12)
 for(const hof of [false,true]){
  const stiegen=m.stiegen.filter(v=>v.hof===hof)
  assert.deepEqual(stiegen.map(v=>v.a.y),[12,10,8,6,4,2])
  for(const {a,b,zahl,breite} of stiegen){
   gegenverkehr(a,b);gegenverkehr(b,a)
   assert.equal(zahl,12)
   assert.equal(a.y-b.y,2)
   assert(Math.abs(Math.abs(b.z-a.z)/zahl-.29)<.001)
   assert(breite>1.5&&breite<1.8)
   // Ein Charakter mit Spielerradius und eine Wache passieren sich
   // gegenläufig, jeweils links auf dem Weg zum gegenüberliegenden Podest.
   const p={...a,x:a.x-.367},q={...b,x:b.x+.367}
   const dz=(b.z-a.z)/160
   for(let i=1;i<=160;i++){
    move(s,p,0,dz)
    move(s,q,0,-dz)
    assert(Math.abs(p.x-q.x)>.66)
    for(const u of [p,q]){
     const pos=u.name+' bei Schritt '+i
     assert(Math.abs(u.y-(u===p?a.y-i/80:b.y+i/80))<.015,pos+' Bodenhöhe')
     assert(stand(s,u.x,u.y,u.z,.33,2.1),pos+' Kopffreiheit')
     assert(dachraum(m,u),pos+' Regen')
     const boden=wall(s,{...u,y:u.y+1.47},{x:0,y:-1,z:0},2)
     assert(boden.body,pos+' Schuss durch Treppe')
    }
   }
  }
 }
 for(const n of m.rooms.filter(r=>r.stiege)){
  for(const dx of [-1.32,0,1.32]){
   const x=n.x+dx
   assert.equal(untergrund(m,x,n.z,n.y),n.y)
   assert(stand(s,x,n.y,n.z,.33,2.1),n.name)
   assert(dachraum(m,{...n,x}),n.name)
   assert(wall(s,{x,y:n.y+1.27,z:n.z},{x:0,y:-1,z:0},1.7).body,n.name)
  }
 }
 const k=m.props.find(b=>b.room==='Küche'&&b.type==='kueche')
 assert(Math.abs(k.x-8.6)<.02&&k.z<.6&&k.angle===0,'Spüle unter den Wandschränken')
 const tv=m.props.find(b=>b.type==='fernseher')
 assert(Math.abs(tv.x-3.25)<.03&&tv.z<.6,'Blick auf die Nachrichtensendung')
}
if(process.argv[1]?.endsWith('swiss-zuerich.mjs')){
 treppen()
 tramton()
 console.log('Zwölf Treppenläufe und vierzehn Podeste geprüft')
 if(!process.argv.includes('--nur-bau')){
  const s=newGame(false,'swiss01')
  s.difficulty='normal'
  const ergebnis=spielen(s,0,()=>{},{leitweg})
  assert.equal(s.mode,'report')
  assert(ergebnis.meter>1300)
  console.log(JSON.stringify(ergebnis))
 }
}
