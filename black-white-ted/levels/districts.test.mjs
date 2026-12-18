import test from 'node:test';
import assert from 'node:assert/strict';
import {levels,propTypes,ground} from './data.js';
import {Floor} from '../combat/collision.js';
import {Game} from '../combat/game.js';
import {activate} from '../combat/props.js';
import {hurl} from '../combat/machines.js';

// Eine Halbmeterrasterung entspricht ungefähr dem Spielerradius.
// Die Prüfung läuft über die echten Sperrflächen und den offenen Korridor.
function reachable(i,open) {
  const level=levels[i],floor=new Floor(i);
  floor.open=open;
  const key=(x,z)=>(x+64)*256+z+64;
  const points=[level.spawn],visited=new Set([key(...level.spawn)]);
  for(let n=0;n<points.length;n++){
    const [x,z]=points[n];
    for(const [u,v] of [[x-.5,z],[x+.5,z],[x,z-.5],[x,z+.5]]){
      const k=key(u,v);
      if(visited.has(k)||!floor.free({x:u,z:v},.48))continue;
      assert.ok(Math.abs(ground(i,x,z)-ground(i,u,v))<.45,'Zu steile Rampe');
      visited.add(k);points.push([u,v]);
    }
  }
  return (x,z)=>visited.has(key(Math.round(x*2)/2,Math.round(z*2)/2));
}

for(const [i,l] of levels.entries()){
  test(l.name+' · Zutritt, Wege und Objekte',()=>{
    const locked=reachable(i,false),open=reachable(i,true);
    assert.equal(locked(...l.gate),false,'Bossbereich zu früh erreichbar');
    assert.ok(open(...l.gate),'Bossbereich abgeschnitten');
    assert.ok(open(l.gate[0],l.gate[1]+4),'Boss-Start blockiert');
    assert.equal(l.areas.length,4);
    assert.equal(l.thresholds.length,5);
    assert.ok(l.thresholds.every((n,k)=>n>(l.thresholds[k-1]||0)));
    assert.ok(l.route.length>=6);
    for(const point of [l.spawn,...l.route])assert.ok(locked(...point),point.join(' / '));
    const floor=new Floor(i);
    for(let j=0;j<l.route.length;j++){
      const [x,z]=l.route[j], [u,v]=l.route[(j+1)%l.route.length];
      assert.ok(floor.clear({x,z,y:0},{x:u,z:v,y:0},.5),'Slalomübergang '+j+' blockiert');
    }
    for(const item of l.items){
      assert.ok(open(item.x,item.z),JSON.stringify(item)+' unerreichbar');
      if(item.kind==='prop')assert.ok(propTypes[item.type]);
      if(item.kind==='weapon')assert.ok(item.type>=0&&item.type<24);
    }
    assert.ok(l.items.filter(o=>o.kind==='secret').length>=2);
    assert.ok(l.items.some(o=>o.kind==='weapon'&&o.locked&&locked(o.x,o.z)));
    assert.ok(l.items.some(o=>o.kind==='prop'&&Math.hypot(o.x-l.gate[0],o.z-l.gate[1])<7.5));
    const game=new Game({level:i});
    const chain=game.props.filter(o=>o.kind==='prop'&&['blast','break'].includes(propTypes[o.type].effect)&&locked(o.x,o.z));
    assert.ok(chain.some(o=>{
      const before=game.stats.props;
      activate(game,o,0);
      return game.stats.props-before>=2;
    }),'Keine Kettenreaktion im Startteil');
  });
}

function district(level){
  const g=new Game({level,mode:'sandbox'});
  g.enemies.length=0;g.respawn=1000;
  return g;
}
function place(actor,x,y,z){
  Object.assign(actor,{x,y,z,vx:0,vy:0,vz:0});
}

for(const [i,l] of levels.entries()){
  const [left,right,front,back,top]=l.annex.bridge;
  const mid=(front+back)/2;
  test(l.name+' · zwei Auffahrten, freie Unterführung und getrennte Ebenen',()=>{
    const g=district(i),p=g.player;
    assert.ok(l.annex.end-l.annex.start>=20);
    assert.equal(l.annex.ramps.length,2);
    for(const [x,start,,end] of l.annex.ramps){
      const dir=Math.sign(end-start);
      place(p,x,ground(i,x,start),start);
      for(let k=0;k<160&&dir*(p.z-end)<1.5;k++)g.step(1/60,{z:dir});
      assert.ok(g.floor.underpass(p),'Oberdeck verfehlt');
      assert.equal(p.y,top);
      for(let k=0;k<160&&dir*(p.z-start)>-.35;k++)g.step(1/60,{z:-dir});
      assert.ok(dir*(p.z-start)<=0,'Beim Abstieg hängen geblieben');
      assert.equal(p.y,ground(i,p.x,p.z));
    }
    place(p,left-1,ground(i,left-1,mid),mid);
    for(let k=0;k<470&&p.x<right+.72;k++){
      g.step(1/60,{x:1});
      assert.ok(p.y<top-.5,'Unterführung versehentlich verlassen');
    }
    assert.ok(p.x>right,'Unterführung blockiert');
    place(p,0,0,mid);
    p.vy=23;
    for(let k=0;k<130;k++){
      g.floor.integrate(p,1/60);
      assert.ok(p.y<=top-2,'Sprung durch das Oberdeck');
    }
    const secret=g.props.find(o=>o.kind==='secret'&&o.deck);
    assert.equal(secret.y,top);
    place(p,secret.x,0,secret.z);
    assert.equal(g.floor.clear(p,secret),false);
    g.step(1/60,{});
    assert.ok(secret.active,'Comic durch die Decke eingesammelt');
    place(p,secret.x,top,secret.z);
    g.step(1/60,{});
    assert.equal(secret.active,false,'Comic auf dem Steg nicht erreichbar');
  });
  test(l.name+' · Wurfgeräte und Entdeckungen',()=>{
    const traps=l.items.filter(o=>o.trap);
    assert.equal(traps.length,16);
    assert.ok(traps.some(o=>o.deck));
    assert.ok(traps.filter(o=>o.z<l.areaGate[1]).length>=3);
    assert.ok(traps.some(o=>Math.hypot(l.spawn[0]-o.x,l.spawn[1]-o.z)<6));
    assert.ok(new Set(traps.map(o=>o.trapStyle)).size>=3);
    assert.ok(traps.every(o=>o.kind==='prop'&&o.trapStyle&&Number.isFinite(o.mountYaw)));
    assert.equal(l.items.filter(o=>o.kind==='weapon').length,9);
    assert.ok(l.items.some(o=>o.deck&&o.kind==='weapon'));
    assert.equal(l.items.filter(o=>o.kind==='secret').length,2);
    for(const o of traps)for(const other of l.items){
      if(o===other||!!o.deck!==!!other.deck)continue;
      assert.ok(Math.hypot(o.x-other.x,o.z-other.z)>=1.8,'Wurfgerät überschneidet ein anderes Objekt');
    }
  });
  test(l.name+' · Körperwurf in jedes Gerät aus 3,9 m Entfernung',()=>{
    // Für jedes Gerät muss es mindestens eine freie Anlaufrichtung geben.
    // Der Test lässt nach dem Abwurf den normalen Physikschritt laufen.
    for(const [id,plan] of l.items.entries()){
      if(!plan.trap)continue;
      let triggered=false;
      for(let n=0;n<16&&!triggered;n++){
        const g=new Game({mode:'sandbox',level:i}),o=g.props[id];
        const angle=plan.mountYaw+n*Math.PI/8;
        const x=o.x+Math.sin(angle)*3.9,z=o.z+Math.cos(angle)*3.9;
        const y=g.floor.height({x,z,y:o.y}),start={x,y,z};
        if(Math.abs(y-o.y)>1.5||!g.floor.free(start,.54)||!g.floor.clear(start,o,.46))continue;
        place(g.player,x,y,z);
        g.player.yaw=angle+Math.PI;
        g.held=g.enemies[0];
        g.throwLock=o;
        hurl(g,{});
        for(let k=0;k<60&&!(o.trip>0);k++)g.step(1/60,{});
        triggered=o.trip>0&&g.stats.trapHits>0;
      }
      assert.ok(triggered,'Wurfgerät '+id+' verfehlt');
    }
  });
  test(l.name+' · Verfolgung auf den Steg und wieder hinunter',()=>{
    for(const up of [true,false]){
      const g=district(i),e=g.spawn(0,l.spawn);
      if(!up)place(e,2,top,mid);
      place(g.player,0,up?top:0,mid);
      for(let k=0;k<1800&&!g.stats.damage;k++)g.step(1/60,{});
      assert.ok(g.stats.damage>0,'Gegner findet keinen Weg '+(up?'hinauf':'hinunter'));
      assert.ok(Math.abs(e.y-g.player.y)<1.8,'Treffer durch die Brücke');
    }
  });
}
