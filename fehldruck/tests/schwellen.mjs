// Zusätzliche Fahrten auf Kopien des echten Zustands direkt am Übergang.
// POSTENPROBE=1 SCHWELLEN=1 node tests/sondereinsaetze.mjs tower
import assert from 'node:assert/strict'
import {step,focus} from '../mission.js'
import {spots} from '../layout.js'
import {restore} from '../save.js'
import {active,notice} from '../combat.js'
import {focusLeft} from '../fokus.js'
import {point,eyes,dist,clear,smokeFree,face,angle} from '../space.js'
import {projektion} from '../blick.js'
import {deployed} from '../dienst.js'

const dt=1/120
export function grenzgang(id,route){
 const stats={id,route,wechsel:0,laden:0,bedient:0,pendeln:0,bewegung:0,winkel:0,linien:0,imBild:0,ausserhalb:0,fokus:0,laerm:0,pausen:0}
 let ticker=0,vor,letzter
 function start(s){
  if(ticker++%10===0){vor=letzter;letzter=structuredClone(s)}
 }
 function pruefe(s,von){
  const visible=projektion(s,stats.winkel%2===0?16/9:844/390)
  const a=eyes(s.p)
  for(const e of s.enemies){
   const pre=von[e.id]
   assert.equal(e.posten??e.id,pre.name,'Postenwechsel '+id+' '+e.id)
   assert(!pre.tot||e.hp<=0,'Rückkehr eines Gefallenen '+id+' '+e.id)
   if(!e.hp||e.escaped)continue
   assert.equal(deployed(s,e),pre.da,'Unangekündigter Eintritt '+id+' '+e.id)
   assert(dist(pre,e)<.088&&Math.abs(pre.y-e.y)<.36,'Sprung '+[id,e.id,s.t])
   if(active(s,e))assert(deployed(s,e))
   for(const h of [1.59,1.05,.32]){
    const b={x:e.x,y:e.y+h-(h>.4?e.duck||0:0),z:e.z}
    stats.linien++
    if(clear(s,a,b)&&smokeFree(s,a,b)){
     if(visible(b))stats.imBild++
     else stats.ausserhalb++
    }
   }
  }
  stats.winkel++
 }
 const merken=s=>s.enemies.map(e=>({name:e.posten??e.id,tot:e.hp<=0,x:e.x,y:e.y,z:e.z,da:deployed(s,e)}))
 function laufen(s,i){
  if(s.mode!=='play')return false
  const vor=merken(s)
  step(s,i,dt,()=>{})
  pruefe(s,vor)
  return s.mode==='play'
 }
 function wechsel(s){
  if(!vor||s.mode!=='play')return
  stats.wechsel++
  const geladen=restore(JSON.stringify(s),s.op||null)
  assert(geladen,'Kontrollpunkt abgelehnt '+[id,s.stage,s.t])
  stats.laden++
  pruefe(geladen,merken(s))
  const q=vor.mode==='play'&&vor.stage!==s.stage?structuredClone(vor):structuredClone(geladen)
  const abstand=dist(q.p,s.p),richtung=abstand>.025?face(q.p,s.p):q.p.yaw
  // Anhalten und umdrehen. Aus der Bewegung heraus rückwärts dieselbe Linie überqueren.
  for(let j=0;j<9;j++)laufen(q,{})
  const w=angle(richtung+Math.PI-q.p.yaw)
  for(let j=0;j<15;j++)laufen(q,{dx:w/15})
  const ziel=s.stage
  if(abstand>.025&&q.stage!==ziel){
   // Die Hoftür ohne Ted und die Platte im Fotolabor sind Handgriffe.
   // Auch rückwärts anfahren, dann den Griff anvisieren und wirklich benutzen.
   const griff=id==='story'&&(ziel===4?'plate':ziel===2&&!q.flags.remoteEntry?'entrance':null)
   if(griff){
    const pos=point(spots[griff])
    for(let j=0;j<25&&dist(q.p,s.p)>.13;j++)laufen(q,{z:-.72})
    const a=eyes(q.p)
    laufen(q,{dx:angle(face(a,pos)-q.p.yaw),dy:Math.atan2(pos.y-a.y,dist(a,pos))-q.p.pitch})
    assert.equal(focus(q)?.key,griff,'Rückweg '+route+' '+griff)
    laufen(q,{use:true})
    assert.equal(q.stage,ziel,'Bedienung am Rückweg '+griff)
    stats.bedient++
   }else{
    stats.bewegung++
    for(let j=0;j<90&&q.stage!==ziel;j++)laufen(q,{z:-.72})
    assert.equal(q.stage,ziel,'Schwelle rückwärts '+id+' '+route+' '+ziel)
    stats.pendeln++
   }
  }
  for(let j=0;j<32;j++)laufen(q,{z:.68})
  for(let j=0;j<36;j++)laufen(q,{dx:Math.PI/18,aim:j<18})
  for(let j=0;j<32;j++)laufen(q,{z:-.68})
  // Getrennter Zweig, Meldung und Bewegung laufen über die normalen Spielregeln.
  const k=geladen
  notice(k,k.p,28);stats.laerm++
  for(let j=0;j<66;j++){
   if(!laufen(k,{slowPress:j===0||j===42&&!focusLeft(k),dx:Math.PI/33,pressed:j===12,fire:j===12}))break
   if(focusLeft(k))stats.fokus++
  }
  assert(k.checkpoint>=s.checkpoint)
  stats.pausen+=+(k.mode==='dead')+ +(q.mode==='dead')
 }
 function fertig(){console.log('SCHWELLEN '+JSON.stringify(stats));assert(stats.wechsel>0&&stats.linien>0)}
 return {start,wechsel,fertig}
}
