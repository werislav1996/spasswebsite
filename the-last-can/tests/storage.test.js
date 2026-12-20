import test from 'node:test'
import assert from 'node:assert/strict'
import {key,backup,decode,read,write,reset} from '../storage.js'
import {profile,settle,awards,research} from '../progress.js'
import {create,launch,choose,decide,tick,endless,nextXP,levelUp} from '../engine.js'
import {spawn} from '../director.js'
import {build,power} from '../combat.js'

class Store {
  data=new Map()
  getItem(k){return this.data.get(k)??null}
  setItem(k,v){this.data.set(k,v)}
  removeItem(k){this.data.delete(k)}
}
const snapshot=p=>decode(JSON.stringify(p))
function session(options={}){
  const p=profile(),s=create({seed:2347205,...options},p)
  settle(p,s)
  return p
}
function step(s,i){
  if(s.phase==='choice')choose(s,0)
  else if(s.phase==='event')decide(s,false)
  else tick(s,{x:.55*Math.cos(i/33),y:.55*Math.sin(i/33),skill:true,dodge:i%66===0})
}
function roundTrip(p){
  const s=p.run
  settle(p,s,s.phase==='loss')
  const raw=JSON.stringify(p)
  const restored=decode(raw)
  assert.deepEqual(restored,JSON.parse(raw))
  return restored
}

test('Ultra lässt Wetter, Blitzschutz, Partikel und Kamerawackeln unabhängig',()=>{
  const p=profile()
  for(const quality of ['auto','low','medium','high','ultra']){
    p.settings={quality,weather:false,flash:false,particles:true,shake:false}
    assert.deepEqual(snapshot(p).settings,p.settings)
  }
})

test('Alte Profile behalten Fortschritt und wechseln nur einmal auf Version 2',()=>{
  const p=snapshot({version:1,cans:87,research:[0,1,10],maps:[0,2],chars:[0,1,3],settings:{master:.75,auto:false}})
  assert.equal(p.version,2)
  assert.equal(p.gold,87)
  assert.deepEqual(p.nodes,[0,1,10])
  assert.deepEqual(p.settings,{master:.75,auto:false})
  assert.deepEqual(p.maps,[0,2])
  assert.deepEqual(p.chars,[0,1,3])
  assert.equal(p.run,null)
  assert.deepEqual(snapshot(p),p)
  assert.throws(()=>snapshot({version:1,cans:1,run:{}}))
  assert.throws(()=>snapshot({version:4,gold:0}))
})

test('Hauptstand, letzte gültige Sicherung, Schreibfehler und gezieltes Zurücksetzen',()=>{
  const db=new Store(),p=session()
  db.setItem('nassfutter.existing','behalten')
  assert.ok(write(p,db))
  const first=db.getItem(key)
  p.gold=9
  assert.ok(write(p,db))
  assert.equal(db.getItem(backup),first)
  assert.ok(write(p,db))
  assert.equal(db.getItem(backup),first)
  db.setItem(key,'unlesbar')
  const saved=read(db)
  assert.equal(saved.p.gold,0)
  assert.match(saved.warning,/Sicherung/)
  assert.ok(write(saved.p,db))
  assert.equal(db.getItem(backup),first)
  db.setItem(backup,'kaputt')
  db.setItem(key,'')
  assert.ok(read(db).warning)
  assert.deepEqual(read(db).p,profile())
  assert.deepEqual(reset(db),profile())
  assert.equal(db.getItem(backup),null)
  assert.equal(db.getItem('nassfutter.existing'),'behalten')
  assert.deepEqual(read(db).p,profile())
})

test('Keine Teilbuchung bei vollem Speicher oder gesperrtem Zugriff',()=>{
  const db=new Store(),p=session()
  assert.ok(write(p,db))
  const raw=db.getItem(key)
  db.setItem=()=>{throw Error('QuotaExceededError')}
  p.gold=100
  assert.equal(write(p,db),false)
  assert.equal(db.getItem(key),raw)
  assert.equal(reset(db),null)
  db.getItem=()=>{throw Error('SecurityError')}
  assert.deepEqual(read(db).p,profile())
  assert.ok(read(db).warning)
  assert.equal(write(p,db),false)
})
test('Dosen, Erfolge und Schaden werden nach Import oder Fortsetzen nicht erneut gebucht',()=>{
  let p=session()
  const s=p.run
  s.gold=17;s.stats.kills=31;s.stats.earned=45;s.stats.damage.w0=73
  s.completed=1;s.wave=2;s.time=26
  settle(p,s)
  const gold=p.gold
  assert.ok(gold>17)
  for(let i=0;i<5;i++){
    p=snapshot(p)
    assert.deepEqual(settle(p,p.run),[])
    assert.deepEqual(awards(p),[])
  }
  assert.equal(p.gold,gold)
  assert.equal(p.kills,31)
  assert.equal(p.runs,1)
  assert.equal(p.seconds,26)
  assert.equal(p.damage.w0,73)
  const current=p.run
  current.gold++;current.time+=1;current.stats.damage.w0+=18
  settle(p,current,true)
  assert.equal(p.gold,gold+1)
  assert.equal(p.damage.w0,91)
  assert.equal(p.run,null)
  assert.deepEqual(settle(p,current,true),[])
  assert.equal(snapshot(p).gold,gold+1)
  const debug=create({debug:true})
  debug.gold=9999
  assert.deepEqual(settle(p,debug),[])
  assert.equal(p.gold,gold+1)
})
test('Bau, Ereignis, Aufstieg, Sieg und Endlosmodus sind gültige Fortsetzungspunkte',()=>{
  const p=session(),s=p.run
  roundTrip(p)
  s.phase='event';s.event=4;s.wave=3;s.completed=2
  roundTrip(p)
  decide(s,true)
  assert.equal(s.phase,'choice')
  assert.equal(s.resume,'build')
  const pause=roundTrip(p)
  assert.deepEqual(pause.run.cards,s.cards)
  choose(s,0)
  s.wave=s.completed=50;s.phase='win'
  const win=roundTrip(p)
  settle(win,win.run)
  assert.equal(win.victories,1)
  endless(win.run)
  assert.equal(win.run.wave,51)
  roundTrip(win)
  decide(win.run,false);launch(win.run)
  roundTrip(win)
  assert.equal(win.victories,1)
})
test('Unterbrochene Echtzeitpartie mit fliegenden Geschossen bleibt deterministisch',()=>{
  const p=session(),s=p.run
  launch(s)
  spawn(s,5,244,80)
  let i=0
  for(;i<180&&!s.shots.length;i++)step(s,i)
  assert.ok(s.shots.length)
  const copy=roundTrip(p)
  for(;i<1100;i++){step(s,i);step(copy.run,i)}
  assert.ok(s.wave>=2)
  assert.deepEqual(JSON.parse(JSON.stringify(s)),JSON.parse(JSON.stringify(copy.run)))
})
test('Alle 24 entwickelten Waffen, Gebäudetypen und zehn Bosskämpfe lassen sich im Flug sichern',()=>{
  const kinds=new Set(),buildings=new Set()
  for(let k=0;k<12;k++){
    const p=profile()
    p.nodes=research.map(n=>n.id)
    const s=create({map:k%6,char:k%4,diff:k%5,seed:2985+k},p)
    s.wave=50;s.completed=49;s.scrap=40000
    for(const [i,[x,y]] of [[128,0],[0,128],[0,-128]].entries()){
      const b=build(s,(k*3+i)%19,x,y)
      if(b){b.ready=0;buildings.add(b.type)}
    }
    power(s)
    s.weapons=Array.from({length:6},(_,i)=>({type:(k*2+i)%24,cd:0,level:8,evolved:true}))
    launch(s)
    spawn(s,0,270,45,false,k%10)
    for(let n=0;n<7;n++)spawn(s,5,175+n*7,n*11)
    for(let i=0;i<190&&s.phase!=='loss';i++){
      step(s,i)
      for(const a of s.shots)kinds.add(a.kind)
      if(i%21===0||s.phase==='choice'){
        settle(p,s,s.phase==='loss')
        snapshot(p)
      }
    }
  }
  for(const k of ['bullet','rocket','grenade','mortar','plasma','boomerang','saw','mine','orbital','gravity'])assert.ok(kinds.has(k),k)
  assert.equal(buildings.size,19)
})

test('Fehlerhafte Importe werden abgelehnt, ohne die gute Kopie zu verändern',()=>{
  const p=session(),s=p.run
  launch(s)
  spawn(s,5,198,33)
  tick(s);s.xp=nextXP(s);levelUp(s)
  settle(p,s)
  const db=new Store()
  assert.ok(write(p,db))
  const old=db.getItem(key)
  const tests=[
    p=>p.nodes.push(72),p=>p.maps.push(0),p=>p.gold=-1,p=>p.settings.master='1',
    p=>p.settings.quality='irgendwas',p=>p.damage.bad=5,p=>p.ledger.kills++,
    p=>p.ledger.damage.w1=22,p=>p.run.stats.damage.bad=999,p=>p.run.stats.offered['weapon:99']=1,
    p=>p.run.debug=true,p=>p.run.silent=true,p=>p.run.accounted=false,p=>p.run.aim={},
    p=>p.run.hero.hp='3',p=>p.run.hero.marks={},p=>p.run.hero.weapon=24,p=>p.run.core.level=9,
    p=>p.run.mods.droneCount=100000,p=>p.run.cards[0].kind='bad',p=>p.run.cards[0].desc='<b>Test</b>',
    p=>p.run.cards[0].before={},p=>p.run.plan=[{}],p=>p.run.enemies[0].boss=11,
    p=>p.run.enemies[0].id=0,p=>p.run.enemies[0].volley={count:1e12},
    p=>p.run.props[0].x++,p=>p.run.shots.push({}),p=>p.run.drops.push('gold'),
    p=>p.run.hazards.push({projectile:true}),p=>p.run.buildings.push({}),p=>p.run.fx.push({kind:'text'}),
    p=>p.run.director.queue=null,p=>p.run.director.queue[0].lane=55,p=>p.run.director.remaining++,
    p=>p.run.director.total=0,p=>p.run.custom={data:[]},p=>p.unknown={},p=>p.run.weapons[0].level=0
  ]
  for(const mutate of tests){
    const bad=JSON.parse(old)
    mutate(bad)
    assert.throws(()=>snapshot(bad),undefined,String(mutate))
    assert.equal(write(bad,db),false)
    assert.equal(db.getItem(key),old)
  }
  for(const raw of ['null','[]','{',' '.repeat(5000001),old.replace('"gold":0','"gold":1e999'),
    old.replace('{"version":2','{"__proto__":{"x":1},"version":2'),
    old.replace('{"version":2','{"constructor":{},"version":2')])assert.throws(()=>decode(raw))
})
