// Die Geometrie der Regenschatten muss zu den gepackten GPU-Daten passen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {einfall,dachfelder,ueberdacht,wetterFelder} from '../swiss-wetter.js'
import {fluganteil} from '../swiss-fahrt.js'

let anzahl=0,schraeg=0
for(const n of folge){
 const m=karte(kennung(n)),felder=dachfelder(m),p=wetterFelder(m)
 const {richtung,licht}=einfall(n)
 assert(Math.abs(Math.hypot(...richtung)-1)<1e-10)
 assert(licht>0&&licht<=1&&richtung[1]>0)
 assert.equal(p.anzahl,felder.length)
 assert.equal(p.lage.length,4*p.anzahl)
 assert.equal(p.form.length,p.lage.length)
 for(const [i,f] of felder.entries()){
  assert.deepEqual([...p.lage.slice(i*4,i*4+4)],[f.x,f.z,f.oben,f.steigung].map(Math.fround))
  assert.deepEqual([...p.form.slice(i*4,i*4+4)],[f.c,f.s,f.halb,f.tief].map(Math.fround))
  anzahl++
  if(n===3&&f.steigung&&Math.abs(f.s)>.001)schraeg++
  for(const u of [-.94,0,.94]){
   const l=f.tief*u,x=f.x+l*f.s,z=f.z+l*f.c,y=f.oben+l*f.steigung
   assert(ueberdacht([f],x,y-.12,z))
   assert(!ueberdacht([f],x,y+.12,z))
   for(const seite of [-1,1]){
    const r=(f.halb+.1)*seite
    assert(!ueberdacht([f],x+f.c*r,y-.12,z-f.s*r))
   }
  }
 }
 for(const r of m.rooms)if(r.inside)assert(ueberdacht(felder,r.x,r.y+1.65,r.z),m.id+' '+r.name)
}
assert(schraeg>0,'Geneigter Tunnel im Mittelland')
const s=newGame(false,'swiss09'),m=karte(s.op)
assert.equal(fluganteil(m,s.sw),0)
s.sw.passed.heli=true
assert.equal(fluganteil(m,s.sw),1)
console.log({anzahl,schraeg,kapitel:folge.length})
