// Echte Waffen, echte Zeit. Kein injure-Aufruf und keine zweite Auswertung im Film.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {aufstellung53,aufnahme53,standbild53} from '../trefferhof53.js'
import {koerper} from '../impact-pose.js'
import {eyes,face,dist} from '../space.js'
const basis=newGame('combat')
function probe(id,ladung,anzahl,dauer,halten=1){
 const s=aufstellung53(structuredClone(basis),{id,ladung,anzahl,haltung:'stand',distanz:6,tempo:1,ziel:'chest'})
 const band=aufnahme53(),e=s.enemies[0]
 let flamme=0,glut=0,wunde=0
 for(let i=0;i<dauer*120;i++){
  if(id==='flamer'&&e.hp>0&&i<12+halten){
   const p=koerper(e,s.t).chest,a=eyes(s.p)
   s.p.yaw=face(a,p);s.p.pitch=Math.atan2(p.y-a.y,dist(a,p))
  }
  step(s,{fire:i>=12&&i<12+halten,pressed:i===12,released:i===12+halten},1/120,a=>band.event(s,a))
  band.bild(s)
  if(e.glow?.stark){flamme=e.glow.bisFlamme;glut=e.glow.until}
  wunde=Math.max(wunde,e.blut51?.bis||0)
 }
 const bilder=band.serie,ende=bilder.at(-1)
 assert(bilder.length<=450&&ende.t-bilder[0].t<=15)
 return {bilder,ende,flamme,glut,wunde,marken:bilder.flatMap(f=>f.marken)}
}
const test=process.argv[2]||'alle'
if(['alle','feuer'].includes(test)){
 const {bilder,marken}=probe('pistol','fire',1,5)
 const kontakt=bilder.find(f=>f.marken.includes('Schuss'))
 assert.equal(kontakt.marken.filter(m=>m.includes('Ziel 1')).length,1,'Doppelte Zündung')
 assert(kontakt.ereignisse.some(q=>q.type==='blood'))
 assert(kontakt.ereignisse.some(q=>q.name==='igniteBody'))
 assert(marken.some(m=>m.includes('Brand')))
}
if(['alle','druck'].includes(test)){
 const {bilder}=probe('m82','explosive',9,1)
 const f=bilder.find(q=>q.marken.includes('Schuss'))
 assert(f.marken.length>=5)
 const n=f.marken.findIndex(m=>m.startsWith('Ziel 2 ·'))
 assert(n>=0)
 assert.equal(f.ziele?.[n],1,'Kamera muss Ziel 2 auch im gemeinsamen Bild wählen können')
 assert.equal(new Set(f.ziele.filter(Number.isInteger)).size,f.marken.length-1)
 const {spruenge56,befund56}=await import('../labor-spur56.js')
 const liste=spruenge56(bilder)
 const s=standbild53(f)
 for(const q of liste.filter(q=>q.ziel!=null)){
  assert.equal(bilder[q.bild],f)
  assert.equal(befund56(bilder,q.bild,q.ziel,s),q.text)
  assert(q.text.startsWith('Ziel '+(q.ziel+1)+' · '))
 }
 assert.equal(new Set(liste.map(q=>q.key)).size,liste.length)
}
if(['alle','nachbrand'].includes(test)){
 const {ende,flamme,glut,marken}=probe('flamer','normal',1,14,150)
 assert(glut>flamme&&flamme>4)
 assert(ende.t>=glut,'Film endet bei '+ende.t+' vor der Glut bei '+glut)
 assert(marken.some(m=>m.includes('Glut erloschen')))
 assert(marken.some(m=>m.includes('Flammen aus')))
 console.log('Letzte Flamme',flamme,'Glutende',glut,'Filmende',ende.t)
}
if(['alle','spuren'].includes(test)){
 const {ende,wunde,bilder}=probe('m1911','normal',1,17)
 assert(wunde>8&&ende.t>=wunde&&ende.t<12)
 assert(!standbild53(ende).enemies[0].blut51)
 assert(bilder.some(f=>f.marken.includes('Schuss')))
}
{
 const {spruenge56,befund56,hilfemarke56,nachlauf56}=await import('../labor-spur56.js')
 const f=[{t:.1,marken:['Ziel 1 · Verband','Ziel 1 · Erste Hilfe'],ziele:[0,0]}]
 const s={t:0,enemies:[{id:0,hp:19,burn:{}}]}
 for(const q of spruenge56(f))assert.equal(befund56(f,0,0,s,q),q.text+' · 19 LP')
 for(const [action,attacker,partner] of [['quench',1,0],['doused',0,1],['treat',1,0]])
  assert.equal(hilfemarke56({type:'watch',action,attacker,partner}).ziel,0)
 const aktiv=nachlauf56(),liste=[],melden=m=>liste.push(m)
 assert(aktiv(s,melden))
 delete s.enemies[0].burn
 s.enemies[0].glow={until:.62}
 assert(aktiv(s,melden))
 s.t=.65
 assert(!aktiv(s,melden))
 assert.deepEqual(liste,['Flammen aus','Dampf verflogen'])
}
console.log('Trefferlabor 5.6 · '+test+' bestanden')
