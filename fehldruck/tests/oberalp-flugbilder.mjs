// Kamerastände vor und nach dem Grat aus einem ungestörten Flug.
// Anfangspunkt an der Einstiegstür, danach nur die Eingabe des Spiels.
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {eigeneFahrt,achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {fahrtBlick,fahrtZiel} from '../swiss-fahrt.js'
import {angle,clamp,dist,face,wall,len,vec} from '../space.js'
import {bordEingabe,sichtfenster} from './swiss-fahrer.mjs'

const ziel=process.argv[2],dt=1/120
assert(ziel,'Ausgabeordner für blick-*.json fehlt')
mkdirSync(ziel,{recursive:true})
const s=newGame(false,'swiss09'),m=karte(s.op)
assert.equal(m.name,'Weisser Tod')
s.difficulty='normal'
const v=s.sw.ride.flotte.find(q=>q.id==='heli'),p=achse(v,-fahrzeugMasse(v.kind).w/2-.94,.25)
Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
assert.equal(fahrtZiel(s,m)?.aktion,'ein')
step(s,{use:true},dt)
for(let i=0;i<200&&v.state!=='fahrt';i++)step(s,{},dt)
assert.equal(eigeneFahrt(s),v)
// Eine zweite Eingabefolge hält am Ende des ersten Bogens den hinteren
// Anschlag. Erst dort gibt die offene Seitentür den Blick aufs Hotel frei.
// Im ersten Anstieg verdeckt der Türrahmen von rechts den grössten Teil.
{
 const g=lesen(JSON.stringify(s)),h=eigeneFahrt(g),d=m.nodes.Dachgarten
 assert(h)
 for(let j=0;j<25.5*120;j++){
  const b=fahrtBlick(g,m)
  const dy=clamp(Math.atan2(d.y-b.y,dist(b,d))-.108-g.p.pitch,-.029,.029)
  step(g,{dx:.034,dy,aim:j>20*120},dt)
 }
 const b=fahrtBlick(g,m),raw=JSON.stringify(g)
 assert.equal(b.fov,31)
 assert(lesen(raw))
 writeFileSync(join(ziel,'blick-dach.json'),raw)
 console.log('dach',25.5,...[h.x,h.y,h.z,b.yaw,b.pitch].map(x=>x.toFixed(3)))
}
const blick=new Map([[19,'grat'],[29,'gratmitte'],[35,'gratende'],[81.1,'raupe2'],[108.9,'raupe1'],[138,'r3']])
for(let j=1;j<=190*120&&v.state==='fahrt';j++){
 const t=j/120,id=t<68?'leitung':t<95?'raupe2':t<111?'raupe1':'R3'
 const w=s.sw.konvoi.find(q=>q.id==='swiss09/'+id)
 let {dx,dy}=bordEingabe(s,m,{ziele:[id]})
 if(t<=4){
  // Vor dem ersten Kontakt durch die offene Seitentür zurücksehen.
  const d=m.nodes.Dachgarten,b=fahrtBlick(s,m)
  dx=.034
  dy=clamp(Math.atan2(d.y-b.y,dist(b,d))-s.p.pitch,-.029,.029)
 }
 step(s,{dx,dy,flare:!!v.flugschutz?.flug.length},dt)
 const name=blick.get(t)
 if(!name)continue
 const b=fahrtBlick(s,m),h=sichtfenster(s,m,w)
 if(name==='gratende')assert(s.sw.oberalp.erkannt)
 if(name==='gratmitte'){
  assert(s.sw.oberalp.verdeckt&&!s.sw.oberalp.erkannt)
  const yaw=face(b,w),pitch=Math.atan2(w.y+.85-b.y,dist(b,w))
  assert.equal(wall(s,b,vec(yaw,pitch),len(b,w)).body?.kind,'sflug')
 }else{
  assert(h,'Sicht auf '+id+' bei '+t)
  assert(Math.abs(angle(h.yaw-b.yaw))<.2&&Math.abs(h.pitch-b.pitch)<.2)
 }
 const raw=JSON.stringify(s)
 assert(lesen(raw),'Kontrollpunkt '+name)
 writeFileSync(join(ziel,'blick-'+name+'.json'),raw)
 console.log(name,t,...[v.x,v.y,v.z,b.yaw,b.pitch].map(x=>x.toFixed(3)))
 blick.delete(t)
}
assert.equal(blick.size,0)
assert(s.sw.passed.heli&&v.state==='halt'&&!s.sw.ride.schuss)
