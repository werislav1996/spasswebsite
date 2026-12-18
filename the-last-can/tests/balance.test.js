import test from 'node:test'
import assert from 'node:assert/strict'
import {fieldGuard,fieldRules,hurt} from '../common.js'
import {create,launch,action,tick,say,DT} from '../engine.js'
import {passives} from '../arsenal.js'
import {offers,build,combat,take,weaponDamage} from '../combat.js'
import {profile,settle} from '../progress.js'
import {decode} from '../storage.js'
import {line,situations} from '../voice.js'
import {climate} from '../climate.js'

test('Bewegung schützt im Feld stufenweise. Am Kern, im Stand und an Hindernissen entfällt der Bonus',()=>{
  const s=create({char:1}),h=s.hero
  launch(s)
  Object.assign(h,{x:100,y:0,moving:true,vx:180,vy:0})
  assert.equal(fieldGuard(s),0)
  h.x=(fieldRules.inner+fieldRules.outer)/2
  assert.equal(fieldGuard(s),fieldRules.guard*.5)
  h.x=500
  assert.equal(fieldGuard(s),fieldRules.guard)
  h.vx=0
  assert.equal(fieldGuard(s),0)
  h.x=78;h.vx=-188
  tick(s,{x:-1,y:0})
  assert.equal(h.vx,0)
  action(s,'skill')
  assert.equal(hurt(s,h,20),20*(1-fieldRules.rage))
  h.special=0;h.invuln=0
  assert.equal(hurt(s,h,20),20)
})

test('Am Kartenrand gibt es im Stand weder Feldschutz noch Schrittgeräusche',()=>{
  const s=create({map:1}),h=s.hero
  launch(s)
  Object.assign(h,{x:970,y:0})
  s.steps=-1
  tick(s,{x:1,y:0})
  assert.equal(h.x,970)
  assert.equal(h.vx,0)
  assert.equal(h.moving,false)
  assert.equal(fieldGuard(s),0)
  assert.equal(s.steps,-1)
})

test('Schrott im Feld heilt höchstens drei Mal. Wellenende, Kisten, Magnet am Kern und Nachladen umgehen die Sperre nicht',()=>{
  const s=create({char:1}),p=profile()
  launch(s)
  s.hero.hp=23
  function grab(a,kind='scrap',x=230) {
    Object.assign(a.hero,{x,y:0})
    a.drops.push({x,y:0,value:4,kind})
    tick(a)
  }
  grab(s,'scrap',105);grab(s,'crate');assert.equal(s.hero.hp,23)
  grab(s)
  assert.equal(s.hero.hp,23+fieldRules.heal)
  settle(p,s)
  const saved=decode(JSON.stringify(p)).run
  grab(saved)
  assert.equal(saved.hero.hp,s.hero.hp)
  for(let i=0;i<6;i++){
    saved.time+=fieldRules.delay+.01
    grab(saved)
  }
  assert.equal(saved.fieldKits,3)
  assert.equal(saved.hero.hp,23+fieldRules.heal*3)
  saved.fieldKits=0;saved.time+=5
  saved.director.remaining=0;saved.enemies=[]
  saved.drops.push({x:600,y:600,value:9,kind:'scrap'})
  const health=saved.hero.hp
  tick(saved)
  assert.equal(saved.phase,'build')
  assert.equal(saved.hero.hp,health+6)
  assert.equal(saved.fieldKits,0)
})

test('Belagerungsgranaten machen mehr Mauerschaden, der Kern bleibt gleich anfällig',()=>{
  const s=create({char:1}),wall=build(s,0,0,128)
  assert.ok(wall)
  assert.equal(hurt(s,wall,20,'Granate','Belagerung'),29)
  assert.equal(hurt(s,s.core,20,'Granate','Belagerung'),20)
  assert.equal(hurt(s,s.hero,20,'Granate','Belagerung'),15.4)
})

test('Schildgenerator schützt Gebäude weiter, auch wenn die Figur kürzlich getroffen wurde',()=>{
  const s=create()
  s.scrap=500;s.mapPower=12
  const b=build(s,13,128,0)
  b.ready=0;b.service=0
  s.time=5;s.hero.lastHit=4
  combat(s,DT)
  assert.equal(s.hero.shield,0);assert.ok(s.core.shield>0)
  b.service=0;s.time=7
  combat(s,DT)
  assert.equal(s.hero.shield,2)
})

test('Nach drei schwachen Angeboten kommt mindestens eine seltene Karte. Anzeige und angewandter Wert stimmen überein',()=>{
  const s=create({seed:1}),p=profile()
  let dry=0,upgraded=0
  for(let i=0;i<2400;i++){
    const before=structuredClone(s)
    const cards=offers(s)
    const better=cards.some(c=>c.rarity>=2)
    if(dry===3){
      const plain=offers({...before,dryOffers:0})
      assert.ok(better)
      if(!plain.some(c=>c.rarity>=2)){
        const card=cards.find(c=>c.rarity>=2)
        assert.equal(card.rarity,2)
        const scales=c=>c.kind==='weapon'||!passives[c.type].flat||!Number.isInteger(passives[c.type].value)
        if(plain.some(scales))assert.ok(scales(card))
        if(card.kind==='weapon'){
          assert.equal(take(before,card),true)
          const w=before.weapons.find(w=>w.type===card.type)
          assert.ok(card.after.endsWith(Math.round(weaponDamage(w))+' TP'))
          upgraded++
        }
      }
    }
    dry=better?0:dry+1
    assert.equal(s.dryOffers,dry)
    assert.ok(dry<4)
    if(dry===3&&p.run===null){
      settle(p,s)
      const restored=decode(JSON.stringify(p)).run
      assert.deepEqual(offers(restored),offers(structuredClone(s)))
    }
  }
  assert.ok(upgraded>3)
})

test('Alle 13 Funksituationen haben pro Figur drei verschiedene Varianten. Der Funk ändert den Spielzufall nicht',()=>{
  assert.equal(situations.length,13)
  for(let char=0;char<4;char++){
    const s=create({char}),p=profile(),seed=s.seed
    for(const event of situations){
      const choices=new Set()
      for(let i=0;i<3;i++){
        say(s,event,true)
        choices.add(line(s))
      }
      assert.equal(choices.size,3,event)
      assert.ok([...choices].every(x=>x.length>3))
    }
    assert.equal(s.seed,seed)
    settle(p,s)
    const restored=decode(JSON.stringify(p)).run
    assert.equal(line(restored),line(s))
    say(s,'boss',true);say(restored,'boss',true)
    assert.equal(line(restored),line(s))
    const raw=JSON.parse(JSON.stringify(p))
    delete raw.run.radioTurns
    delete raw.run.dryOffers
    delete raw.run.nextKit
    delete raw.run.fieldKits
    assert.ok(line(decode(JSON.stringify(raw)).run))
  }
})

test('Zeit und Wetter variieren auf allen sechs Karten und sind aus Spielzeit und Karte reproduzierbar',()=>{
  for(let map=0;map<6;map++){
    const skies=Array.from({length:420},(_,t)=>climate(map,t))
    assert.ok(skies.some(s=>s.night===0)&&skies.some(s=>s.night===1))
    for(const sky of skies)for(const key of ['night','wind','fog','rain','snow','storm'])
      assert.ok(sky[key]>=0&&sky[key]<=1)
    assert.deepEqual(skies[144],climate(map,144))
    assert.ok(new Set(skies.map(s=>Math.round(s.wind*10))).size>=3)
  }
  assert.ok(climate(2,0,true).snow>climate(2,0,false).snow)
  assert.ok(climate(1,0).rain>0)
})
