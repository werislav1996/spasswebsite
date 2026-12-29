// Erreichbarkeit im Ortsnetz einschliesslich Luft- und Seilfahrten.
// Pro Raum zusätzlich ein begehbarer Zugang vom Rand der Fläche zum
// Innenbereich. Kleine Hindernisse lassen sich im 33-cm-Raster umgehen.
// Die zeitabhängigen Fahrzeugzustände simuliert swiss-fahrt separat.
import assert from 'node:assert/strict'
import {karte,untergrund} from '../swiss-karte.js'
import {stand} from '../space.js'
import {newGame} from '../mission.js'
import {writeFileSync} from 'node:fs'

function zugang(s,m,r){
 const frei=(x,z)=>{
  const y=untergrund(m,x,z,r.y)
  return Math.abs(y-r.y)<.235&&stand(s,x,y,z,.33,1.76,q=>!!q.fahrzeug)
 }
 // Die Richtung des Anschlusses zählt auch bei einem L-förmigen Rückweg.
 const ziele=m.ways.filter(w=>[w.a.i,w.b.i].includes(r.i)).map(w=>w.a.i===r.i?w.b:w.a)
 const seiten=ziele.map(p=>{
  const dx=p.x-r.x,dz=p.z-r.z
  const t=Math.min(1,r.w*.5/(Math.abs(dx)||.0001),r.d*.5/(Math.abs(dz)||.0001))
  return [r.x+t*dx,r.z+t*dz,p.name]
 })
 const schritt=.33,d=1/schritt,k=(i,j)=>i*16384+j,offen=[],gesehen=new Set()
 const ziel=(x,z)=>seiten.some(([a,b])=>Math.hypot(a-x,b-z)<.55&&frei(a,b))
 function neu(i,j){
  if(Math.abs(i)*schritt>r.w/2+.1||Math.abs(j)*schritt>r.d/2+.1||gesehen.has(k(i,j)))return
  gesehen.add(k(i,j))
  if(frei(r.x+i*schritt,r.z+j*schritt))offen.push([i,j])
 }
 for(let i=-Math.floor(r.w*d*.18);i<=r.w*d*.18;i++)for(let j=-Math.floor(r.d*d*.18);j<=r.d*d*.18;j++)neu(i,j)
 for(const [i,j] of offen){
  if(ziel(r.x+i*schritt,r.z+j*schritt))return true
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]])neu(i+dx,j+dz)
 }
 return false
}
const daten=[],fehler=[]
for(let n=1;n<=13;n++){
 const s=newGame(false,'swiss'+String(n).padStart(2,0)),m=karte(s.op)
 for(const d of s.sw.doors)d.ziel=d.open=1
 s.sw.rollweg=1
 const besuch=new Set([m.start.i])
 for(const i of besuch){
  for(const [j] of m.links[i])besuch.add(j)
  for(const w of m.ways)if(['air','cable'].includes(w.kind)&&w.a.i===i)besuch.add(w.b.i)
 }
 for(const r of m.rooms){
  const anreise=besuch.has(r.i),fussweg=zugang(s,m,r)
  const q={n,ort:r.name,y:r.y,anreise,fussweg}
  daten.push(q)
  if(!anreise||!fussweg)fehler.push(q)
 }
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(daten,null,1))
console.log('Zugangsproben',daten.length,fehler)
// Vollständige aktuelle Karten einschliesslich der 33 Adlerauge-Räume.
// Die 29 zusätzlichen Einträge der Seitenflügel sind Teil der Prüfung.
// Pro Karte zählen, damit ein neuer Raum keinen entfallenen Zugang verdeckt.
assert.deepEqual(Array.from({length:13},(_,i)=>daten.filter(q=>q.n===i+1).length),
 [57,54,23,53,28,25,24,37,33,25,36,29,33])
assert.equal(fehler.length,0)
