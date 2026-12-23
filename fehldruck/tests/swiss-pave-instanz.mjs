// Synthetische Kurve für die Instanzprüfung, ohne WebGL und ohne Spielstand.
// Echte Abschüsse, Ziele und Wasserereignisse prüft swiss-pave-bild.py im Spiel.
import './swiss-three.mjs'
import assert from 'node:assert/strict'
import {paveBild} from '../swiss-pave-bild.js'
import {strecke,lenktakt} from '../swiss-pave-rakete.js'

const T=globalThis.THREE,chargen=[]
function pool(g,max){
 const m=new T.InstancedMesh(g,new T.MeshBasicMaterial(),max)
 m.punkte=[];chargen.push(m)
 return m
}
function put(m,x,y,z,w,h,d,c,rx,ry,rz,st,rot){
 assert(m.punkte.length<m.instanceMatrix.count)
 assert([x,y,z,w,h,d,c].every(Number.isFinite))
 m.punkte.push({x,y,z,achse:rot&&new T.Vector3(0,1,0).applyQuaternion(rot)})
}
const punkte=name=>chargen.find(m=>m.name==='Pave · '+name).punkte
const bild=paveBild(pool,put),s={t:1,sw:{ride:{flug:[]}}}
function zeige(low=false){
 for(const m of chargen)m.punkte=[]
 bild.update(s,{low})
}
function kurve(nr,x,n){
 const q={nr,version:4,pave:'rakete',x,y:26,z:0,flug:0,bahn:[],ursprung:{x:0,y:0,z:-1}}
 const mitte=[]
 for(let k=0;k<n;k++){
  const a=k*.041,d=Math.sin(a),f=-Math.cos(a)
  if(k)q.bahn.push([k*lenktakt,d,0,f])
  q.richtung={x:d,y:0,z:f}
  q.alter=(k+1)*lenktakt
  const weg=strecke(q.alter)-q.flug
  mitte.push({x:q.x+d*weg/2,z:q.z+f*weg/2})
  q.x+=d*weg;q.z+=f*weg;q.flug+=weg
 }
 return {q,mitte}
}
const links=kurve(71,-110,12),rechts=kurve(72,110,8)
s.sw.ride.flug=[links.q,rechts.q,{pave:'rakete',flug:24}]
zeige()
assert.equal(punkte('Spitzen').length,2)
assert.equal(punkte('Leitwerke').length,4)
assert.equal(punkte('Abgas').length,20)
for(const [j,{q,mitte}] of [links,rechts].entries()){
 assert(punkte('Spitzen')[j].achse.distanceTo(q.richtung)<1e-8)
 for(const p of mitte)assert(punkte('Abgas').some(b=>Math.hypot(b.x-p.x,b.z-p.z)<1e-8))
}
const zweiter=punkte('Abgas').filter(p=>p.x>0)
s.sw.ride.flug.splice(0,1)
bild.event(s,{type:'boom',schuss:71,pave:'rakete',wasser:true,pos:{x:-105,y:-.019,z:-40}})
s.t+=.1;zeige()
assert.deepEqual(punkte('Abgas').filter(p=>p.x>0),zweiter)
assert(punkte('Abgas').some(p=>p.x<0))
assert.equal(punkte('Wasserringe').length,1)
assert(punkte('Gischt').length>1)
s.t+=.4;zeige(true)
assert.equal(punkte('Abgas').length,8)
assert.equal(punkte('Spitzen').length,1)
bild.reset();zeige()
assert.equal(punkte('Gischt').length,0)
assert.equal(punkte('Wasserringe').length,0)
assert.deepEqual(punkte('Abgas'),zweiter)
s.sw.ride.flug=[];s.t+=1;zeige()
assert(chargen.every(m=>!m.punkte.length))
console.log('Kurven, getrennte Schweife, Wasser, Laden und Ablauf geprüft.')
