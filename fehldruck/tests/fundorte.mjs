// Lokale Erreichbarkeit und tatsächliche F-Aktion. Den zusammenhängenden Weg
// und die Reihenfolge der Kontrollpunkte prüft separat route.mjs.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {stand,point,eyes,dist,face} from '../space.js'
import {spots,floorAt} from '../layout.js'
import {current,GUNS} from '../weapons.js'

const stages=[
  'call card dual compact bar flare med1 bottle entrance',
  'mp ammo1 bow nail rivet hook roll ladder carbine',
  'rifle revolver lever paint shield baton power chair ashtray lock extinguisher table plate med2 bottle2',
  'ted shotgun double lmg air grenades med3 conveyor jam bypass stop swap ammo2 extinguisher2 ammo3',
  'bundle press start newspaper'
]
const dt=1/120
function setup(key){
  const s=newGame(),f=s.flags
  s.t=30
  s.stage=stages.findIndex(keys=>keys.split(' ').includes(key))+1
  assert.ok(s.stage,key+' fehlt in der Abschnittsliste')
  if(s.stage>1||key==='entrance')Object.assign(f,{call:true,card:true})
  if(s.stage>1){f.entry=true;s.vanAt=1}
  if(s.stage>3||key==='plate')f.proof=true
  if(s.stage>3)f.plate=true
  if(s.stage===5||['stop','swap'].includes(key))f.jam=true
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
    case 'bypass':return f.jam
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
    const from=approach(s,key,b,level)
    if(weapon){
      assert.equal(current(s.w).id,weapon)
      assert.equal(s.w.slots[0].id,seen.has('dual')||weapon==='dual'?'dual':'pistol')
      assert.ok(s.w.slots.length===3)
      seen.add(weapon);carried=s.w
    }else assert.ok(verify(s,key),'F ohne erwartete Wirkung')
    console.log(key,from,weapon||'OK')
  }catch(e){errors.push([key,e.message])}
}
assert.deepEqual(errors,[])
assert.deepEqual([...seen].sort(),Object.keys(GUNS).sort())
// Zusätzliche bewegliche Ziele, die keinen eigenen Eintrag in spots haben.
{
  const s=setup('call'),guard=s.enemies[0]
  approach(s,'grip',eyes(guard),0)
  assert.ok(guard.ko&&s.dropCard)
  for(let n=0;n<80;n++)step(s,{},dt)
  approach(s,'card',s.dropCard,0)
  assert.ok(s.flags.card&&!s.dropCard)
}
{
  const s=setup('bow'),bow=s.items.bow,before=bow.reserve
  s.w.slots[1]=bow;s.items.bow=null
  s.bolts.push({x:6.68,y:.94,z:55.2})
  approach(s,'bolt',s.bolts[0],0)
  assert.equal(bow.reserve,before+1)
  assert.equal(s.bolts.length,0)
}
console.log(Object.keys(spots).length,'Fundorte und Schalter, alle Waffen einschliesslich Doppel-Korrex, Griff, zweite Karte, Bolzen')
