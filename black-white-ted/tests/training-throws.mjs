import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../combat/game.js';
import {lessons,lessonOrder} from '../combat/training.js';
import {preview} from '../combat/throws.js';
import {angle,dist} from '../combat/rules.js';
import {drillPrompt} from '../ui/training.js';
import {fresh,milestone} from '../core/save.js';

function run(g,control={},count=1){
  for(let n=0;n<count;n++)g.step(1/60,control);
}
function press(g,button){
  run(g,{[button]:true});
  run(g);
}
function take(g){
  press(g,'grab');
  run(g,{},14);
  assert.equal(g.held,g.training.actor);
}
const cases=[
  [6,0,[['Vorplatzlüftung','Gepäcksortierung'],['Gepäcksortierung']]],
  [7,1,[['Einzugspresse'],['Lastwiege','Einzugspresse']]]
];

for(const [lesson,level,paths] of cases){
  test(lessons[lesson]+' · beide Standorte, vier Figuren, mit und ohne Zielhilfe',()=>{
    const source=new Game({mode:'arena',level});
    for(let hero=0;hero<4;hero++)for(const autoAim of [false,true]){
      const events=[],data=fresh();
      const g=new Game({mode:'sandbox',level:6,hero,lesson,autoAim,count:3,weapon:8,enemy:14},
        (k,d)=>events.push([k,d]));
      const e=g.training.actor,starts=[];
      assert.equal(g.level,level);
      assert.equal(g.floor.level,level);
      assert.deepEqual(g.enemies,[e]);
      for(const [round,path] of paths.entries()){
        const t=g.training,p=g.player;
        assert.equal(t.round,round);
        assert.equal(t.actor,e);
        assert.equal(e.hp,e.maxHp);
        assert.equal(g.player.weapon,-1);
        assert.equal(g.props.length,2);
        assert.equal(g.floor.machines,g.props);
        assert.equal(g.roomInventory,g.props);
        assert.ok(g.floor.free(p,p.radius)&&g.floor.free(e,e.radius)&&g.floor.clear(p,e,e.radius));
        assert.ok(dist(p,e)<2.08);
        starts.push([p.x,p.z,p.yaw]);
        for(const o of g.props){
          const ref=source.props.find(r=>r.mountName===o.mountName);
          assert.ok(ref);
          for(const k of ['id','x','y','z','mountYaw','type','trapStyle'])assert.equal(o[k],ref[k]);
          assert.equal(g.roomMounts.find(m=>m.source===o).name,o.mountName);
          assert.ok(o.active&&!o.cooldown&&!o.wreck&&g.floor.clear(p,o,e.radius));
          assert.ok(dist(p,o)<=11.5*g.c.grip/Math.sqrt(e.mass));
        }
        take(g);
        assert.equal(g.throwAim,t.other);
        assert.match(drillPrompt(t,'touch'),/^Ziel/);
        assert.match(drillPrompt(t,'pad'),/^LB/);
        press(g,'target');
        assert.equal(preview(g).target?.mountName,path[0]);
        assert.equal(g.throwAim,t.goal);
        assert.match(drillPrompt(t,'keys'),/^E /);
        const before=events.length;
        press(g,'grab');
        assert.equal(g.stats.trapHits,0);
        assert.ok(!t.passed&&!t.done);
        for(let frame=0;frame<140&&g.stats.trapHits<path.length;frame++){
          run(g);
          if(path.length===2&&g.stats.trapHits===1){
            assert.equal(t.passed,lesson===6);
            assert.equal(t.mark.station,t.goal);
          }
        }
        assert.ok(t.passed,t.reason);
        assert.equal(t.done,round===1);
        const hits=events.slice(before).filter(([k])=>k==='trap').map(([,d])=>d);
        assert.deepEqual(hits.map(d=>d.mountName),path);
        assert.ok(hits.every((d,i)=>d.fromThrow&&d.chain===i+1));
        assert.equal(g.stats.throws,1);
        assert.equal(g.stats.throwHits,1);
        assert.equal(g.stats.trapHits,path.length);
        assert.equal(t.mark.text,path.length===1?'Direkt getroffen':'Über die '+path[0]);
        assert.equal(t.mark.station.mountName,path.at(-1));
        assert.ok(g.roomMounts.find(m=>m.source===t.goal).motion>0);
        if(round===0){
          assert.match(drillPrompt(t,'touch'),/^Neu/);
          // Auch ein während des Trefferstopps gedrücktes Neu zählt nur einmal.
          press(g,'boss');run(g,{},12);
          assert.equal(g.stats.throws,0);
          assert.equal(g.score,0);
        }
      }
      assert.notDeepEqual(starts[0].slice(0,2),starts[1].slice(0,2));
      assert.notEqual(starts[0][2],starts[1][2]);
      run(g,{},70);
      assert.equal(events.filter(([k])=>k==='trained').length,1);
      for(const [k,d] of events)assert.equal(milestone(data,g,k,d),false);
      assert.deepEqual(data,fresh());
      press(g,'boss');
      assert.equal(g.training.round,0);
      assert.equal(g.training.done,false);
    }
  });

  test(lessons[lesson]+' · falsches Gerät, Neu im Flug und manuelles Lenken',()=>{
    const g=new Game({mode:'sandbox',lesson,autoAim:false}),e=g.training.actor;
    take(g);press(g,'grab');run(g,{},82);
    assert.ok(!g.training.done&&!g.training.passed);
    assert.match(g.training.reason,/Zuerst/);
    press(g,'boss');
    take(g);press(g,'target');press(g,'grab');
    assert.equal(e.state,'thrown');
    press(g,'boss');
    assert.equal(e.state,'idle');
    assert.equal(g.training.actor,e);
    assert.ok(!g.held&&!g.throwAim&&!g.throwLock&&!e.trapTarget&&!e.trapHistory);
    assert.equal(g.training.round,0);
    take(g);
    const yaw=angle(g.player,g.training.goal);
    const stick={x:Math.sin(yaw),z:Math.cos(yaw)};
    run(g,stick,5);
    assert.equal(preview(g).target,g.training.goal);
    run(g,{...stick,grab:true});run(g,{},120);
    assert.ok(g.training.passed);
  });

  test(lessons[lesson]+' · gesperrte Maschine, Abbruch beim Tragen und Rückkehr zum Standort',()=>{
    const g=new Game({mode:'sandbox',lesson});
    take(g);
    g.training.goal.cooldown=2;
    press(g,'target');
    assert.notEqual(g.throwAim,g.training.goal);
    assert.match(drillPrompt(g.training,'keys'),/gesperrt/);
    press(g,'boss');
    assert.ok(!g.held&&!g.throwAim&&!g.throwPlan);
    assert.equal(g.training.goal.cooldown,0);
    assert.equal(g.training.round,0);
    assert.equal(g.score,0);
  });
}

test('Gesperrtes Folgegerät · der Lüfter reicht in Zürich, die Lastwiege allein genügt nicht',()=>{
  for(const lesson of [6,7]){
    const g=new Game({mode:'sandbox',lesson});
    if(lesson===7){
      take(g);press(g,'target');press(g,'grab');run(g,{},85);press(g,'boss');
      assert.equal(g.training.round,1);
    }
    take(g);press(g,'target');
    const t=g.training;
    t.other.cooldown=4;
    run(g);
    assert.equal(g.throwAim,t.goal);
    press(g,'grab');run(g,{},65);
    assert.equal(g.stats.trapHits,1);
    assert.equal(t.passed,lesson===6);
    assert.ok(!t.done);
    if(lesson===7)assert.match(t.reason,/Keine Umlenkung/);
    else assert.equal(t.mark.station,t.goal);
  }
});

test('Wurfvarianten folgen auf die Wurfkette und geben den gewählten Bezirk wieder frei',()=>{
  assert.deepEqual(lessonOrder,[0,1,6,7,2,3,4,5]);
  for(let level=0;level<8;level++){
    const g=new Game({mode:'sandbox',level,lesson:1,weapon:4,count:3,formation:2});
    const path=[[1,level],[6,0],[7,1],[2,level]];
    for(const [key,steps] of [['challenge2',path.slice(1)],['challenge1',path.slice(0,-1).reverse()]]){
      for(const [lesson,expected] of steps){
        press(g,key);
        assert.equal(g.training.lesson,lesson);
        assert.equal(g.config.level,level);
        assert.equal(g.level,expected);
        assert.equal(g.floor.level,expected);
        assert.equal(g.enemies.length,1);
      }
    }
    press(g,'challenge1');
    assert.equal(g.training.lesson,0);
    assert.equal(g.level,level);
    assert.equal(g.player.weapon,4);
    assert.equal(g.enemies.length,3);
  }
});
