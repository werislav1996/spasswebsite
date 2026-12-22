// Physische Schwellen, Richtungswechsel und Steigungen im erzeugten Plan.
// Die vier Hindernisse aus umlauf() haben noch eine alte Bodenachse, aber
// keinen direkten Lauf-Link. Getestet werden beide echten Umgehungen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {floorAt} from '../layout.js'
import {dist,stand,wall,move} from '../space.js'
import {gang,oeffnen,tueren} from '../swiss-wege.js'
import {fahrtZiel} from '../swiss-fahrt.js'

const m=karte('swiss08'),N=m.nodes,s=newGame(false,m.id),dt=1/120
assert.deepEqual([m.id,m.n,m.name,m.start.name,m.exit.name],
 ['swiss08',8,'Réduit','Fahrzeughalle','Bergportal'])
// Der erste Spieltakt stellt die Gitter am leeren Schacht bereit.
step(s,{},dt)
const radius=.32,hoehe=1.76,sprung=2.46 // aufgerundet aus 1,76 + 4,4² / (2 · 14)
const rund=x=>+x.toFixed(3),ort=p=>[p.x,p.y,p.z].map(rund)
const boden=p=>floorAt(p.x,p.z,p.y,s)
const frei=(p,h=hoehe)=>stand(s,p.x,p.y,p.z,radius,h)
const kopf=p=>wall(s,{...p,y:p.y+.3},{x:0,y:1,z:0},10).d+.3
const linie=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t})
const fuss=q=>({...q,y:q.y-q.h/2})
for(const q of m.doors){
 assert(!frei(fuss(q)),'Blatt offen vor Bedienung '+q.id)
 assert(oeffnen(s,q.id,()=>{},'normal'))
}
for(let i=0;i<50;i++)tueren(s,dt,()=>{})
for(const q of m.doors){
 assert.equal(s.sw.doors[q.id].open,1)
 assert(frei(fuss(q)),'Blatt blockiert '+q.id)
}

// Die gemeinsame Schnittliste nennt jede Seite der Kernräume einzeln.
// Am West- und Ostende der Brücke markiert der erhöhte Treppenknoten
// die Öffnung im Geländer. Die alte Wandmitte liegt daneben.
const zargen=new Map()
let schnitte=0
for(const r of m.rooms)for(const [seite,spannen] of Object.entries(r.sides||{})){
 const quer='NS'.includes(seite),vorzeichen='NW'.includes(seite)?-1:1
 for(const [l,u] of spannen){
  schnitte++
  const x=quer?(l+u)/2:r.x+vorzeichen*r.w/2,z=quer?r.z+vorzeichen*r.d/2:(l+u)/2
  const steg=!quer&&m.links[N.Wartungsbrücke.i].map(([j])=>m.points[j])
   .find(t=>t.x===x&&t.z>l&&t.z<u)
  const p=steg||{x,y:r.y,z}
  zargen.set(ort(p).join('/'),{ort:r.name,p,dx:quer?0:1,dz:quer?1:0})
 }
}
for(const d of m.doors)assert(zargen.has(ort(fuss(d)).join('/')),'Zarge fehlt '+d.id)
// Der Liftvorraum und der Vorplatz sind Aussenflächen ohne r.sides.
const aus=m.ways.find(e=>e.a===N.Abluft&&e.b.i===N.Bergportal.i)
const l=dist(aus.a,aus.b)
zargen.set('Vorplatz',{ort:'Abluftaustritt',p:aus.b,dx:(aus.b.x-aus.a.x)/l,dz:(aus.b.z-aus.a.z)/l})
zargen.set('Treppenzarge',{ort:'Mannschaftstreppe',p:N.Mannschaftstreppe,dx:0,dz:1})
let lichte=Infinity
for(const q of zargen.values()){
 const proben=[-.45,0,.45].map(d=>{
  const p={x:q.p.x+d*q.dx,y:q.p.y,z:q.p.z+d*q.dz}
  p.y=boden(p)
  const h=kopf(p)
  assert(Math.abs(p.y-q.p.y)<.3&&frei(p,2.12)&&h>=2.12,q.ort+' '+ort(p)+' Höhe '+h)
  lichte=Math.min(lichte,h)
  return p
 })
 assert(Math.abs(proben[1].y-q.p.y)<.01,q.ort+' Zarge')
 if(process.env.WEG)console.log('Schwelle',q.ort,proben.map(ort),'lichte Höhe',proben.map(p=>rund(kopf(p))))
}

// Nur bis zur Ruf- und Einstiegsfläche laufen. Mitfahrt, Türblatt am
// Schacht und Leerfahrt werden in reduit-lift.mjs in Echtzeit geprüft.
const halt=p=>p===N.Lastenlift||p===N['Lift oben']?{...p,x:p.x+(p.y?2.64:-2.64)}:p
for(const q of m.routes.lift){
 Object.assign(s.p,halt(q))
 assert.equal(fahrtZiel(s,m)?.aktion,q.y?'ruf':'ein')
}
const kanten=m.ways.filter(e=>m.links[e.a.i].some(([j])=>j===e.b.i))
assert.equal(m.ways.length-kanten.length,m.umläufe.length+1) // alte Bodenachsen und Seil
assert.equal(m.umläufe.length,4)
const geprueft=new Set(),antritte=[]
let schritte=0,minStiege=Infinity,maxKante=0,treppen=0
function laufen(a,b,stiege){
 const n=Math.ceil(dist(a,b)/.075),dx=(b.x-a.x)/n,dz=(b.z-a.z)/n
 const p={x:a.x,y:a.y,z:a.z,ground:true}
 assert(gang(s,a,b),[a.name||a.i,b.name||b.i].join(' → '))
 for(let j=0;j<=n;j++){
  const y=p.y,ziel=linie(a,b,j/n)
  if(j)move(s,p,dx,dz,radius,true)
  const dh=Math.abs(p.y-y)
  maxKante=Math.max(maxKante,dh)
  assert(dist(ziel,p)<.002&&dh<.235&&Math.abs(p.y-boden(p))<.001,'Schritt '+ort(p)+' → '+ort(ziel))
  assert(frei(p,stiege?sprung:hoehe),'Kopffreiheit '+ort(p))
  if(stiege){
   assert(Math.abs(ziel.y-p.y)<.001,'Profil '+ort(p)+' statt '+ort(ziel))
   minStiege=Math.min(minStiege,kopf(p))
  }
  schritte++
 }
 assert(Math.abs(p.y-b.y)<.001,'Ende '+ort(p))
 geprueft.add(a.i+'/'+b.i)
}
for(const e of kanten){
 const a=halt(e.a),b=halt(e.b),stiege=e.kind==='stairs'
 laufen(a,b,stiege)
 laufen(b,a,stiege)
 if(stiege){treppen++;antritte.push(linie(a,b,.5))}
}
for(const u of m.umläufe)for(const arm of u.arme){
 const punkte=[...arm,u.ende]
 for(let i=1;i<punkte.length;i++){
  const a=punkte[i-1].i,b=punkte[i].i
  assert(geprueft.has(a+'/'+b)&&geprueft.has(b+'/'+a),u.ort)
 }
}

// Jede Stiege und jedes Podest einmal mit dem echten Sprungimpuls prüfen.
// Nur die Startpose ist vorgegeben. Kein Eingriff zwischen Absprung und Landung.
let minSprung=Infinity
for(const p of [...antritte,...m.podeste]){
 const spiel=newGame(false,m.id)
 for(const e of spiel.enemies)e.drillAbsent=true
 const f=spiel.p
 Object.assign(f,{x:p.x,y:p.y,z:p.z,yaw:0,ground:true})
 assert(frei(p,sprung),'Absprung '+ort(p))
 let spitze=0
 for(let j=0;j<120;j++){
  step(spiel,{jump:j===0},dt)
  spitze=Math.max(spitze,f.y-p.y)
  assert(!spiel.transit,'Unerwartetes Übersteigen '+ort(p))
  if(f.ground)break
 }
 assert(f.ground&&spitze>.63&&Math.abs(f.y-p.y)<.02,'Landung '+ort(p)+' '+ort(f)+' '+spitze)
 minSprung=Math.min(minSprung,spitze)
}
console.log(JSON.stringify({schnitte,zargen:zargen.size,tueren:m.doors.length,lichte:rund(lichte),
 kanten:kanten.length,richtungen:geprueft.size,umlaeufe:m.umläufe.length,schritte,maxKante:rund(maxKante),
 treppen,minStiege:rund(minStiege),podeste:m.podeste.length,minSprung:rund(minSprung)}))
