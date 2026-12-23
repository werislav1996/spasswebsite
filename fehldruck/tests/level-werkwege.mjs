// Geteilte Platten, freier Durchlass, Gegenrichtung und Sicht an den Knoten.
// Schrittprobe mit ruhenden Wachen zusätzlich zu den vollen Kapitelläufen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,face,dist,angle,vec,wall} from '../space.js'
import {deckhaut} from '../swiss-belaege.js'

for(const id of ['swiss10','swiss11']){
 const m=karte(id),N=m.nodes,felder=m.podeste.filter(q=>q.ortsbelag)
 const s=newGame(false,id)
 s.difficulty='normal'
 for(const e of s.enemies)e.stun=1e5
 for(const r of felder){
  assert.deepEqual(deckhaut(m,r),[r.stil,r.farbe])
  for(const q of [...m.podeste,...m.rooms,...m.trottoirs]){
   if(q===r||q.y!==r.y)continue
   assert(Math.abs(r.x-q.x)>=(r.w+q.w)*.5-.001||Math.abs(r.z-q.z)>=(r.d+q.d)*.5-.001,
    'Doppelter Belag '+r.name+'/'+q.name)
  }
 }
 let proben=0
 for(const e of m.ways.filter(e=>e.werkspur)){
  assert(e.nurWeg&&e.kind==='road')
  const {a,b,w,length:L}=e,n=Math.ceil(L/.25)
  for(let j=0;j<=n;j++)for(const r of [-w/2,0,w/2]){
   const x=a.x+(b.x-a.x)*j/n+(b.z-a.z)*r/L,z=a.z+(b.z-a.z)*j/n-(b.x-a.x)*r/L
   assert(m.decks.some(([l,u,t,v,y])=>x>=l&&x<=u&&z>=t&&z<=v&&y===6),'Fehlender Belag '+[x,z])
   assert(stand(s,x,6,z,.32,2.9),'Unfreie Werkspur '+[x,z])
   proben++
  }
 }
 console.log(id,m.rooms.length,'Räume,',m.ways.length,'Wege,',felder.length,'Ortsplatten,',proben,'Werkspurproben')
 function gang(name,pfad){
  const lauf=structuredClone(s),p=lauf.p
  Object.assign(p,{x:pfad[0].x,y:pfad[0].y,z:pfad[0].z,yaw:0,pitch:0})
  let blicke=0
  for(const q of [...pfad.slice(1),...pfad.slice(0,-1).reverse()]){
   for(let j=0;dist(p,q)>.13;j++){
    assert(j<1800&&lauf.mode==='play','Blockiert '+name+' bei '+[p.x,p.y,p.z]+' → '+[q.x,q.z])
    step(lauf,{z:1,dx:angle(face(p,q)-p.yaw)},1/60)
    assert(Math.abs(p.y-untergrund(m,p.x,p.z,p.y))<.25,'Bodensprung '+[p.x,p.y,p.z])
   }
   const vor=p.yaw
   for(const d of [-Math.PI/2,Math.PI/2,Math.PI,0]){
    step(lauf,{dx:angle(vor+d-p.yaw)},1/60)
    const hit=wall(lauf,{x:p.x,y:p.y+p.eye,z:p.z},vec(p.yaw),250)
    assert(hit.d>.18,'Blick in der Wand '+q.name)
    blicke++
   }
  }
  console.log(name,lauf.sw.meters.toFixed(1),'m in beiden Richtungen,',blicke,'Blickproben')
 }
 const ebene=(x,z)=>({x,z,y:m.n===10?0:6})
 if(m.n===10){
  assert.equal(untergrund(m,-206,-57,1.08),1.08)
  assert.equal(untergrund(m,-86,-15,0),.14)
  assert(m.ways.filter(e=>e.a===N.Rollweg||e.b===N.Rollweg).every(e=>e.nurWeg))
  gang('H1 Dienstweg',[ebene(-97,-15),ebene(-67,-15),ebene(-54,-15)])
  gang('Haltelinie',[ebene(-67,-13),ebene(-67,28),ebene(-67,60),ebene(-31,60),ebene(-31,73)])
  gang('Planunterlagen',[ebene(104,-10),N.Reprografie,N.Druckvorstufe,N.Hofgasse])
  assert.equal(wall(s,{x:133,y:65,z:-41},vec(0,-Math.PI/2),90).body?.id,'Plangalerie')
 }else{
  for(const [a,b] of [[N.Messstrecke,N.Waschplatz],[N.Werkring,N.Ostring]]){
   assert(!m.ways.some(e=>e.a===a&&e.b===b))
   assert(!m.links[a.i].some(([i])=>i===b.i))
  }
  gang('Bahnquerung',[ebene(498,-43),ebene(517,-43),ebene(535,-43)])
  gang('Glasdach Nord',[ebene(1155,-17),ebene(1177,-17),ebene(1193,-17)])
  gang('Glasdach Süd',[ebene(1155,17),ebene(1185,17),ebene(1216,17)])
  gang('Hallengang',m.abstecher[0])
  for(const q of [N.Farbgang,N.Rollengang,N.Warenausgabe])
   assert.equal(wall(s,{...q,y:30},vec(0,-Math.PI/2),30).body?.id,'Kulissendach')
 }
}
