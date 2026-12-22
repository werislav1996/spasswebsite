// Erst kloten-kontrollpunkte.mjs --sichern ausführen, dann hier ohne Argumente.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spielen} from './swiss-weg.mjs'
import {step} from '../mission.js'
import {fresh} from '../progress.js'
import {karte,untergrund} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {len,stand} from '../space.js'

const m=karte('swiss02'),orte=['Galerie Nord','Sortierband']
const datei=name=>join(tmpdir(),'kloten-02-alt-'+name+'.json')
if(process.argv.includes('--sichern')){
 const s=fresh(m.id),leitweg=m.guides[0].map(q=>q.name)
 leitweg.splice(leitweg.indexOf('Abflughalle')+1,0,'Galerie Nord','Ostzugang Nord','Osttreppe Nord','Abflughalle')
 const offen=new Set(orte)
 spielen(s,0,()=>{},{leitweg,nachTakt(q){
  for(const ort of offen)if(len(m.nodes[ort],q.p)<.55){
   const raw=JSON.stringify(q)
   assert(lesen(raw),ort)
   writeFileSync(datei(ort),raw)
   console.log('Gesichert',ort,q.t)
   offen.delete(ort)
  }
 }})
 assert.equal(offen.size,0)
}
for(const ort of orte){
 const s=lesen(readFileSync(datei(ort),'utf8'))
 assert(s,ort)
 const {x,y,z}=s.p
 assert(stand(s,x,y,z))
 assert(Math.abs(untergrund(m,x,z,y)-y)<.05)
 for(let j=0;j<50;j++)step(s,{z:1},1/120)
 assert.equal(s.mode,'play')
 assert(len(s.p,{x,y,z})>.3)
 assert.equal(s.p.y,y)
 console.log('Geladen und weitergegangen',ort,x,y,z)
}
