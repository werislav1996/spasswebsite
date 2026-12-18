'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
for(const f of ['world','nav','sim'])require('../left-4-ted/'+f+'.js');

const packs={pump:10,auto:10,uzi:64,m16:60,mini:21};
const configs=Object.keys(packs);

// Nur die Ausgangslage ist gestellt. Aufnahme, Wechsel, Behandlung und
// Nachladen laufen über dieselben Schritte wie im Koop-Dienst.
function setup(options={}){
  const g=L4.game({level:0,difficulty:1,seed:173,humans:[0,2,3],...options});
  const {state:s}=g,[human,bot,other,last]=s.heroes;
  s.enemies=[];s.items=[];
  for(const [i,p] of s.heroes.entries()){
    const x=[-.9,0,.92,2][i],z=0;
    assert.ok(g.nav.free(x,z,.32));
    Object.assign(p,{x,z,y:g.map.floor(x,z),yaw:0,kit:false});
  }
  const put=(kind,at=bot)=>{
    const item={id:8100+s.items.length,kind,x:at.x,y:at.y,z:at.z-.45,yaw:0};
    s.items.push(item);
    return item;
  };
  const step=(frames=1,inputs={})=>{
    for(let i=0;i<frames;i++)g.step(1/60,inputs);
    assert.equal(s.status,'playing');
  };
  return {g,s,human,bot,other,last,put,step};
}

test('Ab Normal erhalten nur Begleiter kleinere Taschen, alle beginnen mit vollem Magazin',()=>{
  for(const difficulty of [1,2,3])for(const primary of configs){
    const carry=Array.from({length:4},()=>({primary}));
    const {s}=setup({difficulty,carry,humans:[1,3]});
    for(const p of s.heroes){
      assert.equal(p.primary,primary);
      assert.equal(p.loaded,L4.weapons[primary].mag);
      assert.equal(p.stock,p.bot?packs[primary]:L4.weapons[primary].reserve);
      assert.equal(p.stock,p.reserve);
    }
  }
});

test('Einfach, Überleben und die Grundkarte behalten ihre normalen Reserven',()=>{
  for(const options of [{difficulty:0},{mode:'survival'},{variant:null}]){
    const {s}=setup(options);
    for(const p of s.heroes)assert.equal(p.stock,L4.weapons[p.primary].reserve);
  }
});

test('Begleiter füllen erst ab der halben Tasche nach und plündern die Kiste nicht fortlaufend',()=>{
  for(const primary of configs){
    const {s,bot,put,step}=setup({carry:[null,{primary}]});
    const ammo=put('ammo'),capacity=packs[primary];
    const justOver=Math.floor(capacity/2)+1;
    bot.stock=justOver;
    step();
    assert.equal(bot.stock,justOver);
    bot.stock=Math.floor(capacity/2);
    step(5);
    assert.equal(bot.stock,capacity);
    assert.ok(s.items.includes(ammo));
    assert.deepEqual(s.events.filter(e=>e.kind==='pickup').map(e=>[e.who,e.weapon]),[[bot.id,'ammo']]);
  }
});

test('Eine Füllung pro Bot und Kiste, auch nach erneutem Vorbeigehen',()=>{
  const {g,s,bot,put,step}=setup();
  const first=put('ammo');
  bot.stock=0;
  step();
  assert.equal(bot.stock,packs.pump);
  bot.stock=0;
  step(60);
  assert.equal(bot.stock,0);
  const second=put('ammo');
  step();
  assert.equal(bot.stock,packs.pump);
  assert.ok(s.items.includes(first) && s.items.includes(second));
  bot.stock=0;
  g.setHumans([0,1,2,3]);
  step(1,{1:{use:true}});
  assert.equal(bot.stock,L4.weapons.pump.reserve);
});

test('Auch der Wechsel auf eine gefundene Primärwaffe verwendet die passende Tasche',()=>{
  for(const primary of ['auto','m16','mini']){
    const {s,bot,put,step}=setup();
    for(const p of s.heroes.filter(h=>!h.bot))p.x-=6;
    const gun=put(primary),old=bot.primary;
    if(primary==='mini')bot.stock=0;
    const stock=bot.stock;
    step();
    assert.equal(bot.primary,primary);
    assert.equal(bot.stock,packs[primary]);
    assert.equal(bot.loaded,L4.weapons[primary].mag);
    assert.ok(!s.items.includes(gun));
    assert.equal(s.items.find(q=>q.kind===old)?.stock,stock);
  }
});

test('Das Präzisionsgewehr bleibt bei vorhandener Reserve für Menschen liegen',()=>{
  for(const difficulty of [1,2]){
    const {s,bot,put,step}=setup({difficulty});
    for(const p of s.heroes.filter(h=>!h.bot))p.x-=6;
    const gun=put('mini');
    bot.stock=1;
    step();
    assert.ok(s.items.includes(gun));
    assert.equal(bot.primary,'pump');
    bot.stock=0;
    step();
    assert.ok(!s.items.includes(gun));
    assert.equal(bot.primary,'mini');
    assert.equal(bot.stock,packs.mini);
  }
});

test('Die Steuerungsübergabe schenkt oder entzieht keine Munition und Menschen können normal auffüllen',()=>{
  const {g,bot,human,put,step}=setup();
  const old=bot.stock,full=human.stock;
  g.setHumans([1,2,3]);
  assert.equal(human.stock,full);
  assert.equal(bot.stock,old);
  put('ammo');
  step(1,{1:{use:true}});
  assert.equal(bot.stock,L4.weapons[bot.primary].reserve);
  assert.equal(human.stock,full);
  g.setHumans([0,2,3]);
  step(2);
  assert.equal(bot.stock,L4.weapons[bot.primary].reserve);
  assert.equal(human.stock,full);
});

test('Für einen gesunden Begleiter bleibt das Set neben einem Menschen ohne Verband liegen',()=>{
  const {s,human,bot,put,step}=setup();
  const kit=put('kit');
  step(4);
  assert.ok(!bot.kit && s.items.includes(kit));
  step(1,{0:{use:true}});
  assert.ok(human.kit && !bot.kit && !s.items.includes(kit));
  assert.equal(s.events.filter(e=>e.kind==='pickup'&&e.weapon==='kit').length,1);
});

test('Ein schwer verletzter Begleiter darf das bereitliegende Set im Notfall selbst nehmen',()=>{
  const {s,bot,put,step}=setup();
  bot.hp=22;
  const kit=put('kit');
  step();
  assert.ok(bot.kit && !s.items.includes(kit));
  step(260);
  assert.ok(bot.hp>80 && !bot.kit);
  assert.ok(s.events.some(e=>e.kind==='heal'&&e.who===bot.id&&e.helper===bot.id));
});

test('Das letzte Set bleibt bei 35 HP erhalten, nach zwei Stürzen hat dieselbe Person Vorrang',()=>{
  const {s,human,bot,other,step}=setup();
  human.hp=35;bot.kit=true;
  step(30);
  assert.equal(bot.slot,1);
  assert.ok(bot.kit);
  human.downs=2;other.hp=14;
  step(35);
  assert.equal(human.critical,true);
  assert.equal(bot.aidTarget,human.id);
  step(240);
  assert.equal(human.downs,0);
  assert.ok(human.hp>80 && !human.critical && !bot.kit);
  assert.equal(other.hp,14);
  assert.deepEqual(s.events.filter(e=>e.kind==='heal').map(e=>[e.who,e.helper]),[[human.id,bot.id]]);
});

test('Bei zwei Stürzen setzt der Begleiter zuerst den Verband ein und spart die Tabletten',()=>{
  const {bot,step}=setup();
  Object.assign(bot,{kit:true,pills:true,hp:22,downs:2});
  step(270);
  assert.ok(bot.pills && !bot.kit && !bot.critical);
  assert.equal(bot.downs,0);
  assert.ok(bot.hp>80);
});

test('Bei gleichen Eingaben ändern Statistikzähler weder Gegner noch Botentscheidungen oder Vorräte',()=>{
  function sample(shots){
    const g=L4.game({level:0,difficulty:1,seed:9137});
    const s=g.state,p=s.heroes[0];
    const e=s.enemies.find(q=>q.kind==='common'&&!q.gear);
    Object.assign(p,{shots,hits:shots,kills:shots,headshots:shots});
    Object.assign(e,{x:0,z:-4,y:g.map.floor(0,-4),yaw:Math.PI});
    assert.ok(g.nav.free(e.x,e.z,.32) && g.nav.sight(p,e));
    for(let i=0;i<200;i++)g.step(1/30,{0:{yaw:0}});
    assert.ok(s.heroes.slice(1).some(q=>q.shots>0),'Es muss ein echter Kampf stattfinden');
    for(const key of ['shots','hits','kills','headshots'])p[key]-=shots;
    return s;
  }
  assert.deepEqual(sample(0),sample(1000));
});
