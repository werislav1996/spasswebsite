import test from 'node:test'
import assert from 'node:assert/strict'
import {crew,profile,research,bonuses,buy,settle,achievements,unlock,awards} from '../progress.js'
import {create,action,tick,levelUp,nextXP,choose,decide,endless,events,launch,gain} from '../engine.js'
import {dist,hurt} from '../common.js'
import {build,passives,take,placeReason,rollRarity} from '../combat.js'
import {spawn} from '../director.js'

test('Vier Einsatzprofile mit eigenen Startwaffen, Fähigkeiten und Abklingzeiten',()=>{
  for(const [char,c] of crew.entries()){
    const s=create({char})
    assert.equal(s.weapons[0].type,c.weapon)
    assert.equal(s.hero.max,[125,90,100,100][char])
    launch(s)
    const e=spawn(s,0,188,70)
    action(s,'skill',1,0)
    assert.ok(s.hero.cool>10 && s.hero.special>0)
    if(!char)assert.ok(s.hero.dash>0)
    if(char===2)assert.ok(e.marked>0)
    tick(s)
    if(char===3)assert.ok(s.drones.length===4)
    const cooldown=s.hero.cool
    action(s,'skill');assert.equal(s.hero.cool,cooldown)
    action(s,'dodge');assert.ok(s.hero.invuln>0)
  }
})
test('Treffer, Wiederbelebung und endgültiger Verlust',()=>{
  const s=create()
  s.mods.revive=1
  hurt(s,s.hero,10);assert.equal(s.hero.hp,116)
  hurt(s,s.hero,1000);assert.equal(s.hero.hp,116)
  s.hero.invuln=0;hurt(s,s.hero,1000);assert.equal(s.revives,1);assert.equal(s.hero.hp,75)
  s.hero.invuln=0;hurt(s,s.hero,1000,'Frost');assert.equal(s.phase,'loss');assert.match(s.cause,/Frost/)
  const t=create();hurt(t,t.core,t.core.max);assert.equal(t.phase,'loss');assert.match(t.cause,/Kern/)
})
test('60 kostenpflichtige Knoten mit Voraussetzung, Wirkung und Einmalbuchung',()=>{
  assert.equal(research.length,60)
  for(const n of research){
    const p=profile()
    p.gold=5000
    if(n.requires!=null)assert.equal(buy(p,n.id),false)
    for(let i=n.branch*10;i<n.id;i++)assert.ok(buy(p,i))
    const gold=p.gold,before=bonuses(p,0)
    assert.ok(buy(p,n.id))
    assert.equal(p.gold,gold-n.cost)
    assert.equal(buy(p,n.id),false)
    assert.ok(Math.abs(bonuses(p,0)[n.key]-(before[n.key]||0)-n.value)<1e-9,n.name)
    const s=create({},p)
    assert.equal(s.mods[n.key],bonuses(p,0)[n.key])
  }
  const p=profile();p.nodes=research.map(n=>n.id)
  const s=create({weapon:2},p)
  assert.equal(s.weapons[0].type,2)
  assert.equal(create({weapon:10},p).weapons[0].type,10)
  assert.equal(s.buildings[0].type,0)
  assert.ok(s.hero.shield&&s.cores&&s.rerolls>3&&s.bans>2)
  s.scrap=999
  assert.equal(placeReason(s,9,128,-128),'')
  assert.equal(placeReason(s,14,128,-128),'')
  s.xp=nextXP(s);levelUp(s);assert.equal(s.cards.length,4)
})
test('Passive Gegenstände beeinflussen eine tatsächlich gelesene Eigenschaft und haben ein Maximum',()=>{
  assert.equal(passives.length,86)
  for(const [type,p] of passives.entries()){
    const s=create()
    const before=s.mods[p.key]||0
    for(let i=0;i<p.max;i++)assert.ok(take(s,{kind:'passive',type,rarity:0}))
    assert.ok(Math.abs(s.mods[p.key]-before-p.value*p.max)<1e-6,p.name)
    assert.equal(take(s,{kind:'passive',type,rarity:0}),false)
  }
})
test('Die Wahl friert alle Zeitgeber ein. Neuwürfe und Verbannungen sind begrenzt.',()=>{
  const s=create()
  launch(s)
  s.xp=nextXP(s);levelUp(s)
  assert.equal(s.phase,'choice')
  const snap=JSON.stringify(s)
  for(let i=0;i<60;i++)tick(s,{x:1})
  assert.equal(JSON.stringify(s),snap)
  const banned=s.cards[0]
  choose(s,0,'ban')
  assert.equal(s.bans,1)
  for(let i=0;i<3;i++){
    assert.ok(choose(s,0,'roll'))
    assert.ok(!s.cards.some(c=>c.kind===banned.kind&&c.type===banned.type))
    assert.equal(new Set(s.cards.map(c=>c.kind+c.type)).size,s.cards.length)
  }
  assert.equal(choose(s,0,'roll'),false)
  const cash=s.scrap
  choose(s,0,'skip')
  assert.equal(s.scrap,cash+18);assert.equal(s.phase,'fight')
})
test('Ressourcen, Anziehung, automatisches Sammeln und Sieg mit Endlosentscheid',()=>{
  const s=create()
  launch(s)
  const d={x:s.hero.x+110,y:s.hero.y,kind:'xp',value:1}
  s.drops.push(d);tick(s);assert.ok(dist(d,s.hero)<110)
  s.enemies=[];s.director.remaining=0
  s.drops.push({x:-800,y:-850,kind:'scrap',value:22})
  tick(s)
  assert.equal(s.xp,1);assert.equal(s.stats.earned,65)
  s.wave=50;launch(s);s.director.remaining=0;s.enemies=[]
  tick(s);assert.equal(s.phase,'win')
  const saved=s.scrap
  endless(s);assert.equal(s.wave,51);assert.equal(s.scrap,saved);assert.equal(s.phase,'event');decide(s,false);launch(s)
  assert.ok(s.director.modifier);assert.ok(s.director.remaining>10)
})
test('Jedes der 15 Ereignisse hat eine auslösbare Folge und kann abgelehnt werden',()=>{
  const effects=[s=>s.drops[0]?.extra,s=>s.rerolls===5,s=>s.drops.length===5,s=>s.mods.energy>0,s=>s.phase==='choice',
    s=>s.enemies.some(e=>e.bounty===6),s=>s.core.hp>30,s=>s.blackout>0,s=>s.stats.damage.skill>0,s=>s.cores===1,
    s=>s.gold===4,s=>s.cores||s.rerolls>3||s.stats.earned>0,s=>s.enemies.filter(e=>e.bounty===2).length===3,s=>s.guard>0,s=>s.enemies.length>=2]
  assert.equal(events.length,15)
  for(let i=0;i<15;i++){
    const s=create()
    s.event=i;s.phase='event';s.scrap=500;s.core.hp=30
    const alt=structuredClone(s)
    assert.ok(decide(alt,false));assert.equal(alt.scrap,512)
    assert.ok(decide(s,true))
    launch(s)
    if(i===8){spawn(s,1,692,90);tick(s)}
    assert.ok(effects[i](s),events[i][0])
    assert.equal(decide(s,true),false)
  }
})
test('Dosen kaufen Figuren und Karten einmal, ohne den aktuellen Einsatz umzubauen',()=>{
  const p=profile();const s=create({},p)
  assert.equal(unlock(p,'chars',3),false)
  p.gold=500
  for(const [kind,n] of [['chars',4],['maps',6]])for(let i=0;i<n;i++){
    if(!p[kind].includes(i))assert.ok(unlock(p,kind,i))
    const gold=p.gold;assert.equal(unlock(p,kind,i),false);assert.equal(p.gold,gold)
  }
  assert.ok(buy(p,0))
  assert.ok(create({},p).hero.hp>s.hero.hp)
})
test('Alle Erfolgsziele reagieren auf Spielstatistiken, bleiben nach Vergabe einmalig',()=>{
  const p=profile()
  assert.ok(achievements.length>=50)
  assert.deepEqual(awards(p),[])
  for(let i=0;i<6;i++){
    const s=create({char:i%4,diff:i%5,map:i,seed:100+i})
    s.completed=100;s.wave=101;s.core.level=5
    s.stats.kills=10000;s.stats.built=100;s.stats.bosses=10
    s.stats.bossIds=Array.from({length:10},(_,j)=>j)
    s.stats.evolutions=Array.from({length:6},(_,j)=>(i*6+j)%24)
    s.usedTypes=Array.from({length:18},(_,j)=>j)
    s.weapons=s.stats.evolutions.map(type=>({type,level:8,evolved:true}))
    gain(s,2500)
    settle(p,s,true)
  }
  p.nodes=research.map(n=>n.id);p.maps=[0,1,2,3,4,5];p.chars=[0,1,2,3]
  awards(p)
  assert.equal(p.badges.length,achievements.length)
  const n=p.gold;assert.deepEqual(awards(p),[]);assert.equal(p.gold,n)
})

test('Letzter Platz warnt vor fehlendem Partner, aber nicht vor Ausbau',async()=>{
  const {missingPartners}=await import('../views.js')
  const s=create()
  s.passives=[1,2,3,4,5].map(type=>({type,level:1}))
  assert.equal(missingPartners(s,{kind:'passive',type:6}).length,1)
  assert.equal(missingPartners(s,{kind:'passive',type:1}).length,0)
  assert.equal(missingPartners(s,{kind:'passive',type:0}).length,0)
  assert.equal(missingPartners(s).length,1)
})
