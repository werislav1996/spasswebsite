import test from 'node:test';
import assert from 'node:assert/strict';
import {levels} from './data.js';
import {Game} from '../combat/game.js';
import {opponent} from '../combat/opponents.js';
import {danger,activeHazard,contains} from './danger.js';

function marked(level,phase=2){
  const g=new Game({mode:'story',level,checkpoint:5});
  g.startBoss();
  const b=g.boss,p=g.player,events=[];
  g.emit=(type,event)=>{if(type==='hazard')events.push(event);};
  p.inv=0;b.hp=b.maxHp*(phase===3?.25:.48);
  for(let i=0;i<31;i++)opponent(g,b,1/60);
  const a=activeHazard(g);
  assert.ok(a,'Keine Warnung nach dem Phasenwechsel');
  assert.equal(b.phase,phase);
  assert.deepEqual(events,[{name:a.name,level}]);
  assert.ok(contains(a,p)&&a.left>1.2);
  return {g,p,b,a,events};
}
function velocity(p){return [p.vx,p.vy,p.vz];}

for(const [level,l] of levels.entries()){
  test(l.name+' · stationäre Vorwarnung und einmaliger Bodenimpuls',()=>{
    const {g,p,b,a,events}=marked(level);
    const health=p.hp;
    danger(g,b,a.left-.01);
    assert.deepEqual(velocity(p),[0,0,0]);
    danger(g,b,.02);
    const speed=velocity(p);
    assert.ok(Math.hypot(...speed)>4);
    assert.equal(p.hp,health);
    danger(g,b,.12);
    assert.deepEqual(velocity(p),speed);
    danger(g,b,.2);
    assert.equal(activeHazard(g),null);
    danger(g,b,4.2);
    assert.equal(events.length,2);
    assert.ok(activeHazard(g).left>1.5);
  });
  test(l.name+' · rechtzeitig ausweichen, springen und Deckung nutzen',()=>{
    for(const evade of ['dodge','jump','outside','cover','dead','invulnerable']){
      const {g,p,b,a}=marked(level);
      if(evade==='dodge')p.state='dodge';
      if(evade==='jump')p.y+=.57;
      if(evade==='invulnerable')p.inv=.29;
      if(evade==='outside'){
        [p.x,p.z]=l.spawn;p.y=g.floor.height(p);
        assert.ok(!contains(a,p));
      }
      if(evade==='cover'){
        g.floor.open=false;
        b.x=l.areaGate[0];b.z=l.areaGate[1]+2;b.y=g.floor.height(b);
        assert.equal(g.floor.clear(b,p),false);
      }
      if(evade==='dead'){
        b.hp=0;
        assert.equal(activeHazard(g),null);
      }
      danger(g,b,a.left+.04);
      assert.deepEqual(velocity(p),[0,0,0],evade);
    }
  });
}
test('Jedes Warnmuster ist eigenständig, das Sendekreuz ersetzt die laufende Bildstörung',()=>{
  const patterns=levels.map((l,i)=>marked(i).a);
  const {g,b,p,a}=marked(7);
  b.hp=.2*b.maxHp;
  opponent(g,b,1/60);
  assert.equal(activeHazard(g),null);
  assert.equal(b.phase,3);
  danger(g,b,.47);
  const next=activeHazard(g);
  assert.ok(next.left<a.lead&&next.left>1.25);
  assert.deepEqual(velocity(p),[0,0,0]);
  patterns.push(next);
  assert.equal(new Set(patterns.map(q=>q.cells.join(''))).size,9);
  assert.equal(new Set(patterns.map(q=>q.name)).size,9);
  danger(g,b,next.left+.01);
  assert.ok(p.vy>0);
});
