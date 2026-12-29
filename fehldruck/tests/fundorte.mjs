import {alle142} from './arsenal142-liste.mjs'
import {werkhofStart} from '../werkhof.js'
import {angebot,buchen} from '../werkhof-handel.js'
// Lokale Erreichbarkeit und tatsächliche F-Aktion. Den zusammenhängenden Weg
// und die Reihenfolge der Kontrollpunkte prüft separat route.mjs.
import assert from 'node:assert/strict'
import './swiss-fundorte.mjs'
import {newGame,focus,step} from '../mission.js'
import {stand,point,eyes,dist,face,path,angle,clear,vec,wall} from '../space.js'
import {spots,floorAt} from '../layout.js'
import {current,GUNS,muzzle} from '../weapons.js'
import {targetSlot,fitsSlot} from '../ausruestung.js'
import {ausgaben,ausgabeort,displayPoint} from '../beute.js'
import {restore} from '../save.js'
import {editions} from '../extras.js'

const stages=[
  'call dual compact bar flare med1 bottle entrance',
  'mp ammo1 bow nail rivet hook roll ladder carbine',
  'rifle revolver lever mp5 shield fern power chair ashtray lock extinguisher table plate med2 bottle2',
  'ted shotgun double lmg flamer grenades med3 conveyor stop swap ammo2 extinguisher2 ammo3',
  'bundle press start newspaper'
]
const dt=1/120
function setup(key){
  const s=newGame(),f=s.flags
  s.t=30
  s.stage=stages.findIndex(keys=>keys.split(' ').includes(key))+1
  assert.ok(s.stage,key+' fehlt in der Abschnittsliste')
  if(s.stage>1||key==='entrance')Object.assign(f,{call:true})
  if(s.stage>1){f.entry=true;s.vanAt=1}
  if(s.stage>3||key==='plate')f.proof=true
  if(s.stage>3)f.plate=true
  if(s.stage===5||key==='stop'||key==='swap')f.side=true
  if(s.stage===5||key==='swap')f.stopped=true
  if(s.stage===5)f.swap=true
  if(key==='press')Object.assign(s.enemies.at(-1),{x:38.6,y:0,z:55,hp:70,shield:null})
  if(key==='newspaper'||key==='start'){f.bossDead=true;s.enemies.at(-1).hp=0}
  if(key==='newspaper'){f.started=true;s.printAt=14;f.stopped=false}
  if(key.startsWith('med')){s.p.hp=48;s.p.armor=2}
  if(key.startsWith('ammo'))s.w.slots[0].reserve=0
  return s
}
function approach(s,key,b,level){
  const p=s.p
  for(const r of [1.6,1.95,1.25,2.3,.9,2.56,3.1])for(let n=0;n<32;n++){
    const a=n*Math.PI/16,x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r
    const y=floorAt(x,z,level)
    if(Math.abs(y-level)>.48||!stand(s,x,y,z))continue
    const behind=[.17,.34,.51].every(k=>stand(s,x+k*Math.sin(a),y,z+k*Math.cos(a)))
    if(!behind)continue
    Object.assign(p,{x,y,z})
    p.yaw=face(p,b)
    p.pitch=Math.atan2(b.y-eyes(p).y,dist(p,b))
    if(Math.abs(p.pitch)>1.45||focus(s)?.key!==key)continue
    step(s,{use:true},dt)
    return [x,y,z].map(v=>v.toFixed(2)).join('/')
  }
  throw Error('Keine begehbare Position mit Fokus auf '+key)
}
function verify(s,key){
  const f=s.flags
  if(key.startsWith('med'))return f[key]&&s.p.hp===100&&s.p.armor===30
  if(key.startsWith('ammo'))return f[key]&&s.w.slots[0].reserve>0
  if(key.startsWith('extinguisher'))return f[key]&&s.clouds.length===1
  if(['bottle','bottle2','ashtray','chair'].includes(key))return s.heldKey===key&&s.held
  if(['hook','ladder'].includes(key)){
    assert.equal(s.transit?.kind,key)
    for(let n=0;n<210&&s.transit;n++)step(s,{},dt)
    return !s.transit&&s.p.y===5&&stand(s,s.p.x,s.p.y,s.p.z)
  }
  switch(key){
    case 'lock':case 'table':return s.mode===key
    case 'grenades':return s.w.grenades===2
    case 'swap':return s.pose?.id==='plate'
    case 'ted':return f.calledTed
    case 'press':return f.bossDead&&f.crushed
    case 'start':return f.started
    case 'stop':return f.stopped
    case 'entrance':return f.entry
    case 'newspaper':return s.mode==='ending'
    default:return f[key]
  }
}
let carried=newGame().w
const seen=new Set([current(carried).id]),errors=[]
for(const [key,location] of Object.entries(spots)){
  try{
    const s=setup(key),b=point(location),weapon=s.items[key]?.id
    const level=b.y>5?5:['hook','bow'].includes(key)?1:0
    if(weapon)s.w=carried
    const vorher=current(s.w),seite=s.w.slots[0],alt=seite.reserve,platz=weapon&&targetSlot(s.w,weapon)
    const from=approach(s,key,b,level)
    if(weapon){
      if(weapon==='dual'){
        assert.equal(vorher,current(s.w))
        if(seite.id==='pistol'){
          assert.equal(seite.reserve,alt+12)
          assert.equal(s.items.dual.left,0)
        }else assert.equal(s.items.dual.left,12)
      }else{
        assert.equal(current(s.w).id,weapon)
        assert.equal(s.w.slot,platz)
      }
      assert(s.w.slots.every((g,i)=>!g||fitsSlot(g.id,i)))
      assert.ok(s.w.slots.length===3)
      seen.add(weapon);carried=s.w
    }else assert.ok(verify(s,key),'F ohne erwartete Wirkung')
    console.log(key,from,weapon||'OK')
  }catch(e){errors.push([key,e.message])}
}
assert.deepEqual(errors,[])
// Von der regulären Startposition zu allen Ausgaben. Keine Positionssprünge.
// Die Wachen bleiben am Posten, damit der Lauf nur die Erreichbarkeit misst.
const stellen={
 tower:{mp5:[48,53]},
 depot:{uzi:[11,74],gl:[61,82],gatling:[47,61],taser:[109,71]},
 server:{sg550:[11,48]},
 vault:{eagle:[38,81]},
 port:{sechser:[23,53],akm:[24,74],m82:[53,43],quad:[47,65]},
 sturm:{rotation:[16,67],rocket:[24,48]},
 hotel:{taser:[14,8]}
}
for(const [op,orte] of Object.entries(ausgaben))for(const id of Object.keys(orte)){
 const s=newGame(false,op),{p,w}=s,b=ausgabeort(s,id)
 for(const e of s.enemies)e.stun=240
 const [x,z]=stellen[op][id],y=b.y>5?5:0,q={x,y,z}
 const weg=path(s,p,q,18000,.33)
 assert(weg.length&&dist(weg.at(-1),q)<.01&&Math.abs(weg.at(-1).y-y)<.01,id+' Zugang')
 for(const ziel of weg){
  let n=0
  while(dist(p,ziel)>.035){
   const alt={...p}
   step(s,{dx:angle(face(p,ziel)-p.yaw),z:1},dt)
   assert(++n<84&&dist(alt,p)<.036&&Math.abs(p.y-alt.y)<.04,id+' Weg bei '+JSON.stringify(ziel))
  }
 }
 assert(dist(p,q)<.04&&Math.abs(p.y-y)<.03)
 const v=wall(s,{...b,y:b.y+.65},vec(0,-Math.PI/2),1.2)
 assert(v.body&&b.y-v.body.high>.09&&b.y-v.body.high<.12,id+' Auflage fehlt')
 step(s,{dx:angle(face(p,b)-p.yaw),dy:Math.atan2(b.y-eyes(p).y,dist(p,b))-p.pitch},dt)
 const ziel=focus(s),j=targetSlot(w,id),alt=structuredClone(w.slots[j])
 assert.equal(ziel?.key,id)
 assert(ziel.text.includes(GUNS[alt.id].name)&&ziel.text.includes('tauschen'))
 step(s,{use:true},dt)
 assert.equal(current(w).id,id)
 assert.equal(w.slot,j)
 assert.deepEqual(s.items[id],alt)
 const kopie=restore(JSON.stringify(s),op)
 assert(kopie,id+' Erstausgabe nicht ladbar')
 assert.deepEqual(kopie.w.slots,w.slots)
 assert.deepEqual(kopie.items,s.items)
 if(id==='m82'){
  const post=s.enemies.find(e=>e.slot===24)
  const ziel=eyes(post)
  assert(dist(p,ziel)>41)
  step(s,{dx:angle(face(p,ziel)-p.yaw),dy:Math.atan2(ziel.y-eyes(p).y,dist(p,ziel))-p.pitch},dt)
  for(let k=0;k<125;k++)step(s,{aim:true},dt)
  assert.equal(w.aim,1)
  assert(clear(s,eyes(p),ziel)&&clear(s,muzzle(s),ziel),'Sicht auf Frachter oder Lauf verdeckt')
 }
 seen.add(id)
 console.log(op,id,'ab Start in',s.t.toFixed(2),'s,',weg.length,'Wegpunkte, Tausch und Laden')
}
// Auf dem Rollwagen dürfen weder Waffen noch Hinweise am Startpunkt
// schweben. Nach der Fahrt muss weiterhin die korrekte F-Aktion greifen.
for(const [op,key,id] of [['server','bonus5','flamer'],['server','sg550','sg550'],['sturm','rocket','rocket']]){
 const s=newGame(false,op),wagen=editions[op].cart
 const position=()=>key==='bonus5'?displayPoint(s):ausgabeort(s,key)
 const anfang=position()
 for(const e of s.enemies)e.stun=240
 for(const fortschritt of [0,.125,.5,.875,1]){
  s.cartProgress=fortschritt
  const b=position(),v=wall(s,{...b,y:b.y+.65},vec(0,-Math.PI/2),1.2)
  assert.equal(b.x,anfang.x+wagen.dx*fortschritt)
  assert.equal(b.z,anfang.z+wagen.dz*fortschritt)
  assert.equal(v.body?.dynamic,'cart')
  assert(Math.abs(v.body.high+.11-b.y)<1e-6)
 }
 const b=position()
 Object.assign(s.p,{x:b.x,z:b.z+1.7,y:0})
 assert(stand(s,s.p.x,0,s.p.z))
 assert(clear(s,eyes(s.p),b))
 s.p.yaw=face(s.p,b)
 s.p.pitch=Math.atan2(b.y-eyes(s.p).y,dist(s.p,b))
 assert.equal(focus(s)?.key,key)
 step(s,{use:true},dt)
 assert.equal(current(s.w).id,id)
 assert(restore(JSON.stringify(s),op))
}
// Die festen Fundorte bleiben unverändert. Die späteren Serien
// sind in der Materialausgabe des Werkhofs zugänglich.
const kampagne='akm bar bow carbine compact double dual eagle fern flare flamer gatling gl lever lmg m82 mp mp5 nail pistol pump quad revolver rifle rivet rocket rotation sechser sg550 shield taser uzi'
assert.deepEqual([...seen].sort(),kampagne.split(' ').sort())
for(const id of alle142){
 if(seen.has(id))continue
 const s=werkhofStart(newGame(),31)
 Object.assign(s.hof,{shop:'schrank',geld:10000})
 const platz=angebot(s,id).slot
 assert(buchen(s,id))
 assert.equal(s.w.slots[platz].id,id)
 seen.add(s.w.slots[platz].id)
}
assert.deepEqual([...seen].sort(),Object.keys(GUNS).sort())
// Zusätzliche bewegliche Ziele, die keinen eigenen Eintrag in spots haben.
{
  const s=setup('call'),guard=s.enemies[0]
  approach(s,'grip',eyes(guard),0)
  assert.ok(guard.ko&&!s.dropCard)
  assert(!spots.card&&!spots.jam&&!spots.bypass)
}
{
  const s=setup('bow'),bow=s.items.bow,before=bow.reserve
  s.w.slots[1]=bow;s.items.bow=null
  s.bolts.push({x:6.68,y:.94,z:55.2})
  approach(s,'bolt',s.bolts[0],0)
  assert.equal(bow.reserve,before+1)
  assert.equal(s.bolts.length,0)
}
console.log(Object.keys(spots).length,'Fundorte und Schalter, alle Waffen einschliesslich Doppel-Korrex, Griff ohne Kartenpflicht, Bolzen')
