// Lokale Eingabeproben mit definierten Startpositionen. Der Lauf ab dem
// Bootssteg benutzt durchgehend step(), auch für Schaden und automatische Hilfe.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,angle,face,eyes,dist} from '../space.js'
import {lesen} from '../swiss-lauf.js'
import {koerper} from '../impact-pose.js'
import {current,maxReserve} from '../weapons.js'
import {zielId} from '../eingabeart.js'
import {fundorte,menge,erreichbar,fundziel} from '../swiss-versorgung.js'

const m=karte('swiss05'),dt=1/120
const neu=(difficulty='normal')=>Object.assign(newGame(false,m.id),{difficulty})
const tick=(s,i,emit)=>step(s,{autoCare:false,autoAmmo:false,...i},dt,emit)
const blick=(p,q)=>({dx:angle(face(p,q)-p.yaw),dy:Math.atan2(q.y-eyes(p).y,dist(p,q))-p.pitch})
function wieder(s){
 const t=lesen(JSON.stringify(s))
 assert(t,'Laden '+s.difficulty)
 assert.deepEqual(t.sw.vorrat,s.sw.vorrat)
 return t
}
function anpeilen(s,f){
 const {p}=s,q=fundziel(f)
 for(const r of [1.23,1.92,.91])for(let i=0;i<16;i++){
  const x=f.x+r*Math.sin(i*Math.PI/8),z=f.z+r*Math.cos(i*Math.PI/8)
  if(untergrund(m,x,z,f.y)!==f.y||!stand(s,x,f.y,z))continue
  Object.assign(p,{x,y:f.y,z,yaw:face({x,z},q)})
  p.pitch=Math.atan2(q.y-eyes(p).y,r)
  if(!erreichbar(s,f))continue
  let ziel=focus(s)
  for(let n=0;n<ziel?.count;n++){
   if(ziel.key==='vorrat'&&ziel.extra===f.id)return ziel
   ziel=focus(s,true)
  }
 }
 assert.fail('Kein freier Zugriff auf '+f.id+' in '+f.raum)
}
// Werte vom Ausgangsstand mit MP5 und SG 550. Auch die gespeicherten
// Kennungen enthalten weiterhin den ursprünglichen Namen des Depots.
for(const [stufe,n,...budget] of [['easy',24,435,174,805],['normal',21,360,150,540],['hard',18,190,106,336]]){
 const s=neu(stufe),orte=fundorte(s)
 assert.equal(new Set(orte.map(f=>f.id)).size,n)
 assert.deepEqual(['hp','armor','ammo'].map(typ=>orte.filter(f=>f.typ===typ).reduce((a,f)=>a+menge(s,f),0)),budget)
 for(const [i,f] of orte.entries()){
  assert(dist(f,m.nodes.Bildwagen)>6.06,f.id+' bei der Kamera')
  assert.equal(untergrund(m,f.x,f.z,f.y),f.y,f.id)
  assert(stand(s,f.x,f.y,f.z,.36),f.id)
  const t=neu(stufe)
  t.p.hp=97;t.p.armor=27
  for(const g of t.w.slots)g.reserve=maxReserve(g.id)-3
  const ziel=anpeilen(t,f),vorher=menge(t,f),ereignisse=[]
  tick(t,{use:true,...(i%2?{touchZiel:zielId(t,ziel)}:{})},e=>{if(e.type==='versorgung')ereignisse.push(e)})
  assert.equal(ereignisse.length,1,f.id)
  assert.equal(ereignisse[0].id,f.id)
  const teil=f.art==='gross'?6:3
  assert.equal(ereignisse[0].amount,teil,f.id)
  assert.equal(menge(wieder(t),f),vorher-teil,f.id)
 }
 console.log(stufe,n,'Ablagen, Teilentnahme und Laden. Budget',...budget)
}
// Vom Raumzentrum aus muss der erste Griff der Weste gelten, auch wenn
// die Waffenauslage daneben ebenfalls in Reichweite ist.
for(const stufe of ['easy','normal']){
 const s=neu(stufe),p=s.p,{x,y,z}=m.nodes.Materialraum
 const f=fundorte(s).find(q=>q.id==='swiss05/Materialraum/armor')
 Object.assign(p,{x,y,z})
 for(let j=0;j<120&&dist(p,f)>1.5;j++)tick(s,{...blick(p,fundziel(f)),z:1})
 assert(dist(p,f)<=1.5,'Zugang zur Schutzweste im Materialraum')
 p.armor=0
 assert.equal(focus(s)?.extra,f.id)
 tick(s,{use:true})
 assert.equal(p.armor,30)
 assert.equal(menge(wieder(s),f),0)
}
{
 const s=neu(),f=fundorte(s).find(q=>q.raum==='Bootssteg'),p=s.p
 for(let j=0;j<1500;j++){
  tick(s,{...blick(p,fundziel(f)),z:dist(p,f)>1.26?1:0})
  if(p.hp<100&&dist(p,f)<1.48)break
 }
 assert(p.hp<100&&s.mode==='play')
 assert.equal(s.sw.vorrat.funde[f.id].genommen,0)
 const schaden=100-p.hp
 tick(s,{autoCare:true})
 assert.equal(p.hp,100)
 assert.equal(wieder(s).sw.vorrat.funde[f.id].genommen,schaden)
}
{
 const s=neu(),f=fundorte(s).find(q=>q.raum==='Bäckergasse'&&q.typ==='ammo'),g=current(s.w)
 g.reserve=0
 anpeilen(s,f)
 tick(s,{autoAmmo:false})
 assert.equal(g.reserve,0)
 tick(s,{autoAmmo:true})
 assert.equal(g.reserve,30)
 assert.equal(menge(wieder(s),f),0)
 const zoll=fundorte(s).find(q=>q.raum==='Zollhalle'&&q.typ==='hp')
 Object.assign(s.p,{x:zoll.x,y:zoll.y,z:m.nodes.Zollhalle.z-m.nodes.Zollhalle.d/2-.5})
 assert(dist(s.p,zoll)<2.46)
 assert(!erreichbar(s,zoll),'Durchgriff durch verglaste Aussenwand')
 Object.assign(s.p,{x:zoll.x,y:zoll.y+4,z:zoll.z})
 assert(!erreichbar(s,zoll),'Zugriff vom falschen Stockwerk')
 const t=neu('easy'),kiste=fundorte(t).find(q=>q.raum==='Kopfsteinplatz'&&q.typ==='ammo')
 Object.assign(t.p,{x:kiste.x,y:kiste.y,z:kiste.z+2.4})
 assert(stand(t,t.p.x,t.p.y,t.p.z))
 assert(!erreichbar(t,kiste),'Durchgriff durch die Transportkiste')
}
console.log('Automatik am Boot und in der Bäckergasse, Sicht und Geschosshöhe bestanden')

// Zusätzliche Waffen stammen aus dem regulären Dienst. Weder Beute noch
// Gegnerstatus werden angelegt bzw. geändert. Kein Erfolgsflag als Ersatz.
for(const [ort,id] of [['Laderampe','rifle'],['Zollhalle','lmg']]){
 const s=neu(),p=s.p,e=s.enemies.find(q=>q.sw.herkunft===ort)
 Object.assign(p,{x:e.x-1.7,y:e.y,z:e.z})
 assert(stand(s,p.x,p.y,p.z))
 const alt=current(s.w)
 for(let j=0;j<360&&!e.drop;j++)tick(s,{...blick(p,koerper(e,s.t).head),aim:true,fire:true,pressed:j%10===0})
 assert.equal(e.drop?.gun.id,id)
 for(let j=0;j<200&&dist(p,e.drop)>1.23;j++)tick(s,{...blick(p,e.drop),z:1})
 let ziel=focus(s)
 for(let i=1;i<ziel?.count&&ziel.key!=='loot';i++){tick(s,{cycleFocus:true});ziel=focus(s)}
 assert.equal(ziel?.key,'loot')
 tick(s,{use:true,touchZiel:zielId(s,ziel)})
 const g=current(s.w),mag=g.mag,reserve=g.reserve
 assert.equal(g.id,id)
 assert.equal(e.drop.gun,alt)
 assert.equal(current(wieder(s).w).id,id)
 for(let j=0;j<260&&g.mag===mag;j++)tick(s,{fire:true,pressed:j%12===0,dy:-.55-p.pitch})
 assert.equal(g.mag,mag-1)
 tick(s,{reload:true})
 for(let j=0;j<800&&g.mag<mag;j++)tick(s,{})
 assert.equal(g.mag,mag)
 const t=wieder(s)
 assert.equal(current(t.w).reserve,reserve-1)
 assert.equal(t.enemies[e.id].drop.gun.id,alt.id)
 console.log(ort,e.sw.key,id,'erbeutet, getauscht, abgefeuert, nachgeladen und geladen')
}
