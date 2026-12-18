'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./crimson-ted-run.cjs');
const {Game,missions,angle,dist} = CT;
for (const m of missions.filter(m => ['escape','escort'].includes(m.type))) {
  test('Sperre und beide Wege in Einsatz ' + (m.id+1), () => {
    const exits = [];
    for (const short of [false,true]) {
      const g = new Game({mode:0,mission:m.id,seed:7});
      const old = {...g.targets[2]};
      const travel = target => {
        const count = g.targets.length;
        for(let i=0;i<600 && g.targets.length===count && g.state==='play';i++) {
          if(dist(g.p,target)>4) g.move(g.p,angle(g.p,target),3.5);
          g.handleMission(1/60);
        }
        assert.ok(g.targets.length<count || g.state==='won');
      };
      travel(g.targets[0]);
      assert.ok(g.shortcut && g.props.filter(p=>p.shutter).length===5);
      const start={...g.p};
      const middle=g.props.filter(p=>p.shutter)[2];
      const probe={...start};
      for(let i=0;i<160;i++)g.move(probe,angle(start,middle),3.5);
      assert.ok(dist(probe,start)<dist(start,middle));
      if(g.ally) {
        Object.assign(g.p,g.shortcut);
        g.handleMission(1/60);
        assert.equal(g.targets.length,2);
        Object.assign(g.p,start);
      }
      travel(short ? g.shortcut : g.targets[0]);
      exits.push({...g.targets[0]});
      assert.ok(dist(old,g.targets[0])>150);
      assert.equal(!!g.usedShortcut,short);
      travel(g.targets[0]);
      assert.equal(g.state,'won');
    }
    assert.ok(dist(...exits)>300);
  });
}
