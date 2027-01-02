'use strict';
// Reale Kollisionskörper, Strahlen und Wege. Ohne Regie bleibt der Vergleich
// für die Grundkarte und beide gesperrten Gassen deterministisch.
const test=require('node:test');
const assert=require('node:assert/strict');
require('../left-4-ted/world.js');
require('../left-4-ted/nav.js');

const dist=(p,t)=>Math.hypot(t.x-p.x,t.z-p.z);
const alarmSites={2:'carriage',3:'generator',4:'workshop',5:'grocery',8:'inn',11:'ticket'};
const campaign=(level,lane)=>Object.freeze({lane,cache:['auto','mini','m16'][level%3],
  medical:level%2?'kit':'pills',throwable:level%2?'pipe':'molotov',incident:'alarm',seed:122+level});
function walk(nav,a,waypoints){
  const actor={...a};
  for(const p of waypoints){
    nav.move(actor,p.x-actor.x,p.z-actor.z,.36);
    if(dist(actor,p)>.01)return false;
  }
  return true;
}
function reachable(nav,a,b,label){
  const path=nav.path(a,b);
  assert.ok(path.length&&dist(path.at(-1),b)<.53,label+' '+JSON.stringify(b));
}
for(const level of [2,6,8,0,1,3,4,5,7,9,10,11]){
  const base=L4.map(level);
  for(const lane of [null,0,1]){
    const variant=campaign(level,lane),m=L4.map(level,variant),q=m.zones.find(q=>q.bend?.loop);
    const {wing:f,cache,barrier,sensor}=m,{lanes,guide,sign}=q.bend;
    test(m.name+' · Ausrüstung mit '+(lane===null?'beiden Wegen':'gesperrter Gasse '+(lane+1)),()=>{
      const s={stage:0,open:{}},nav=L4.nav(m,s);
      assert.deepEqual(m.blocks.slice(0,base.blocks.length),base.blocks);
      assert.deepEqual(m.items.slice(0,base.items.length),base.items);
      assert.deepEqual(m.tasks,base.tasks);assert.deepEqual(m.rescue,base.rescue);
      assert.deepEqual(m.exit,base.exit);
      if(m.exit.doorIndex!=null)s.open[m.exit.doorIndex]=true;
      let prev=m.start;
      for(const [i,t] of m.tasks.entries()){
        reachable(nav,prev,t,t.label);
        if(t.relay)reachable(nav,t,t.relay,t.relay.label);
        if(m.blocks.some(b=>b.gate===i))assert.deepEqual(nav.path(t,m.exit),[]);
        if(m.rescue&&i===1){
          reachable(nav,t,m.rescue.point,'Letzter Auftrag');
          reachable(nav,m.rescue.point,m.exit,'Einstieg');
        }
        s.stage++;nav.invalidate();prev=t;
      }
      reachable(nav,prev,m.exit,'Ausgang');
      for(const p of [...m.spawns,...m.photos,...m.route,...m.flankRoute])assert.ok(nav.free(p.x,p.z,.3));
      for(const p of m.items){
        if(['alarm','burn'].includes(p.kind))continue;
        assert.ok(nav.free(p.x,p.z,.31));
        // Das Gebiet bis zum nächsten Portal ist ab dem vorherigen Kapitelziel erreichbar.
        const anchor=m.tasks.findLast(a=>a.z>=p.z)||m.start;
        reachable(nav,anchor,p,p.kind);
      }
      assert.ok(cache&&m.blocks[cache.index].locker&&!base.cache);
      const bonus=m.items.filter(p=>p.bonus);
      assert.deepEqual(bonus.map(a=>a.kind),[variant.cache,variant.medical,variant.throwable]);
      assert.equal(m.items.length,base.items.length+3);
      for(const entrance of [f.front-2,f.back+2]){
        const door={x:f.sideX-f.dir,z:entrance},inside={x:f.sideX+f.dir,z:entrance};
        assert.ok(walk(nav,door,[inside]));
        reachable(nav,door,cache,'Lager vom Seiteneingang');
        reachable(nav,cache,inside,'Rückweg vom Lager');
      }
      for(const p of bonus){
        assert.ok(Math.abs(p.x-f.x)<f.w/2&&Math.abs(p.z-f.z)<f.d/2);
        assert.ok(nav.sight({...cache,x:cache.x-f.dir*.48},{...p,eye:.11}));
        assert.ok(dist(cache,p)<1.4);
      }
      if(lane===null){
        assert.equal(barrier,null);
        for(const path of lanes)assert.ok(walk(nav,path[0],path.slice(1)));
      }else{
        assert.equal(barrier.lane,lane);
        assert.deepEqual(guide,lanes[1-lane]);
        assert.ok(walk(nav,guide[0],guide.slice(1))&&walk(nav,guide.at(-1),guide.slice(0,-1).reverse()));
        const closed=lanes[lane];
        assert.ok(!walk(nav,closed[0],closed.slice(1)));
        const b=m.blocks[barrier.index];
        assert.ok(b.obstruction&&!b.low&&!b.weak);
        for(const k of ['x','z','h','w','d'])assert.equal(barrier[k],b[k]);
        for(const z of [b.z-b.d/2+.08,b.z,b.z+b.d/2-.08]){
          const a={x:b.x-sign*(b.w/2+1),z,y:b.y+1.42};
          const hit=nav.ray(a,{x:sign,z:0,y:0},4);
          assert.equal(hit?.index,barrier.index);assert.ok(Math.abs(hit.distance-1)<1e-6);
          assert.ok(!nav.free(b.x,z,.36));
          assert.equal(nav.sight({x:a.x,z},{x:b.x+sign*(b.w/2+1),z}),false);
        }
        const end=guide.at(-1);
        reachable(nav,guide[0],end,'Ausweichroute');
        reachable(nav,end,guide[0],'Umkehr durch freie Gasse');
      }
      if(!alarmSites[level])assert.equal(sensor,null);
      else{
        const room=m.zones[sensor.zone],door=m.zones[sensor.zone-1].opening,box=m.blocks[sensor.index];
        assert.equal(room.bend?.theme||room.kind,alarmSites[level]);
        assert.ok(box.sensor&&!nav.free(box.x,box.z,.32)&&nav.free(sensor.x,sensor.z,.45));
        // Bedienpunkt und Signallampe aus beiden Hälften der Tür sichtbar.
        for(const side of [-1,0,1]){
          const start={x:door.x+side*(door.w/2-.45),z:room.front-.64};
          const ratio=Math.min(1,2.08/dist(start,sensor));
          const reach={x:sensor.x+(start.x-sensor.x)*ratio,z:sensor.z+(start.z-sensor.z)*ratio};
          assert.ok(nav.free(start.x,start.z,.36));
          assert.ok(nav.sight(start,{x:box.x,z:box.z+box.d/2+.03,eye:2.04}));
          assert.ok(nav.sight(start,sensor)&&nav.sight(reach,sensor));
          assert.ok(walk(nav,start,[reach,sensor]));
          assert.ok(dist(reach,sensor)<2.15&&dist(start,reach)/4.2+1.2<3);
        }
      }
      assert.deepEqual(L4.map(level,JSON.parse(JSON.stringify(variant))).blocks,m.blocks);
    });
  }
}
test('Fischmarkt · beide Quergänge und die Mittelgasse zwischen den Kühltheken',()=>{
  for(const lane of [null,0,1]){
    const m=L4.map(1,campaign(1,lane)),nav=L4.nav(m,{open:{},stage:m.tasks.length});
    const q=m.zones.find(q=>q.bend?.theme==='market'),{entry,sign,crossing,masses}=q.bend;
    const at=u=>entry+u*sign;
    for(const x of [at(13.2),crossing]){
      assert.ok(walk(nav,{x,z:q.front-2.55},[{x,z:q.back+2.6}]));
    }
    assert.ok(walk(nav,{x:at(13.2),z:q.z},[{x:at(33.5),z:q.z}]));
    const counters=masses.filter(b=>b.h<1.2);
    assert.equal(counters.length,4);
    for(const {x,z,d} of counters){
      const a={x,z:z-d/2-.7},b={x,z:z+d/2+.7};
      assert.ok(!walk(nav,a,[b]));
      assert.ok(nav.sight(a,b));
      assert.ok(!nav.sight({...a,eye:.86},{...b,eye:.86}));
    }
  }
});
test('Ungültige Kennungen lassen die Grundkarte und alle Gegenstands-IDs unverändert',()=>{
  const invalid=Object.freeze({lane:2,cache:'ammo',incident:'fremd'});
  for(let level=0;level<12;level++){
    const a=L4.map(level),b=L4.map(level,invalid);
    for(const k of ['blocks','items','tasks','barrier','cache','sensor','route'])assert.deepEqual(a[k],b[k]);
    assert.ok(!a.items.some(p=>p.bonus));
  }
});


// Isolierte Bedienversuche mit gewöhnlichen Spieleingaben. Gegner und
// zufällige Begegnungen bleiben aus, damit nur die Platzierung geprüft wird.
require('../left-4-ted/sim.js');
for(let level=0;level<12;level++){
  const title=L4.chapterNames[level],variant=campaign(level,level%2);
  test(title+' · alle drei Gegenstände aus dem Standbereich nehmen',()=>{
    const {map,state:s,step}=L4.game({level,variant,seed:318,humans:[0,1,2,3]});
    const p=s.heroes[0],f=map.wing,point=map.cache;
    s.enemies=[];
    Object.assign(p,{x:point.x-.39*f.dir,z:point.z,y:f.y,kit:false,pills:false,throwable:null});
    const items=s.items.filter(item=>item.bonus);
    for(const a of items){
      for(let k=0;k<34&&Math.abs(a.z-p.z)>.095;k++){
        step(1/60,{0:{yaw:a.z>p.z?Math.PI:0,forward:1}});
      }
      const yaw=Math.atan2(a.x-p.x,p.z-a.z);
      step(1/60,{0:{yaw}});
      step(1/60,{0:{yaw,use:true}});
      assert.ok(!s.items.includes(a),a.kind+' von der markierten Fläche aufgenommen');
    }
    assert.equal(p.primary,variant.cache);
    assert.equal(p.throwable,variant.throwable);
    assert.equal(p[variant.medical],true);
    assert.equal(s.items.filter(a=>a.bonus).length,0);
  });
  if(!alarmSites[level])continue;
  test(title+' · Alarm von beiden Türrändern und aus der Mitte abschalten',()=>{
    for(const side of [-1,0,1]){
      const {map,state:s,step,nav}=L4.game({level,variant,seed:22,humans:[0,1,2,3]});
      const {sensor}=map,room=map.zones[sensor.zone],door=map.zones[sensor.zone-1].opening;
      s.time=15.02;s.enemies=[];s.events=[];
      s.stage=map.tasks.filter(t=>t.z>sensor.z).length;
      for(const [i,b] of map.blocks.entries())if(b.door)s.open[i]=true;
      nav.invalidate();
      const p=s.heroes[0];
      Object.assign(p,{x:door.x+side*(door.w/2-.45),z:room.front-.64,y:room.y,light:false});
      let alarmAt=null;
      for(let k=0;k<180;k++){
        const use=dist(p,sensor)<2.06;
        const yaw=Math.atan2(sensor.x-p.x,p.z-sensor.z);
        step(1/60,{0:{forward:use?0:1,yaw,use}});
        if(s.incident.phase==='warning'&&alarmAt==null)alarmAt=s.time;
        if(s.incident.phase==='cancelled')break;
      }
      assert.ok(alarmAt!==null);
      assert.equal(s.incident.phase,'cancelled');
      assert.ok(s.time-alarmAt>=1.2-1e-5&&s.time-alarmAt<3,'Entschärfen im Zeitfenster');
      assert.equal(s.wave,0);
    }
  });
}
