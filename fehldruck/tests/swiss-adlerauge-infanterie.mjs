// Ergänzung zum Eingabelauf in swiss-adlerauge-barrett.mjs.
// Die Kamera sieht nur ihren regulären Zielpunkt. Auch die Korrekturen
// im Anflug gehen als Mausbewegungen durch step().
import assert from 'node:assert/strict'
import {angle,dist,face} from '../space.js'
import {drohnenBlick} from '../swiss-adlerauge-drohnen.js'

export function infanterie(s,{gehen,at,tick},wahl,ziele){
 const d=s.sw.adlerauge.drohnen,q=s.sw.adlerauge.zug
 const log=(...a)=>{if(process.env.WEG)console.log('Infanterie',...a)}
 const status=()=>JSON.stringify([s.t.toFixed(2),q.zeit.toFixed(1),q.x.toFixed(1),d.ladungen,d.aktiv?.grund,
  s.enemies.slice(10).filter(e=>e.hp&&!e.board&&!e.escaped).map(e=>[e.id,...[e.x,e.y,e.z].map(n=>+n.toFixed(1))])])
 if(!wahl)gehen('Leitstandzugang',at(-2.55,6),at(2.5,6),'Pultzugang','Pult')
 else gehen('Quergang Ost',at(2.5,6),'Pultzugang','Pult')
 for(const id of ziele){
  assert(s.enemies[id].hp>0)
  for(let j=0;j<480&&!d.aktiv;j++)tick({dx:-s.p.yaw,dy:-s.p.pitch,use:j%28===0})
  assert(d.aktiv,'Pult '+status())
  if(d.wahl!==wahl)tick({alt:true})
  const e=s.enemies[id],vorrat=d.ladungen[wahl]
  const eingabe=()=>{
   const b=drohnenBlick(s)
   return {dx:angle(face(b,e)-b.yaw)/.79,dy:(Math.atan2(e.y+1.17-b.y,dist(b,e))-b.pitch)/.79}
  }
  for(let i=0;i<480&&d.aktiv&&!d.angriff;i++){
   const schuss=d.aktiv.ziel===id&&d.aktiv.frei===1
   tick({...eingabe(),pressed:schuss,fire:schuss})
  }
  const flug=d.angriff
  assert(flug&&flug.art==='person'&&flug.ziel===id,'Keine Freigabe '+id+' '+status())
  assert.equal(d.ladungen[wahl],vorrat-1)
  for(let j=0;j<800&&d.aktiv;j++){
   const boost=j===12
   tick(flug.ende==null?{...eingabe(),fire:boost,pressed:boost}:{})
  }
  log('Kontakt',id,flug.ergebnis,flug.boost,s.t.toFixed(2),d.ladungen.slice())
  assert.equal(flug.ergebnis,'Treffer','Kontakt '+id+' '+status())
  assert(flug.boost&&!d.aktiv&&!d.angriff)
  assert.equal(e.hp,0)
 }
 gehen('Pultzugang',at(2.5,6))
 if(!wahl)gehen(at(-2.55,6),'Leitstandzugang','Funkplatz')
 else gehen('Quergang Ost',at(14,-1.45))
}
