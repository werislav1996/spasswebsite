import {test} from 'node:test';
import assert from 'node:assert/strict';
import {create,DT} from '../engine.js';
import {maps,blocked,heightAt,terrainBlocked,restoreTerrain,routeDistance} from '../maps.js';
import {spawn,startWave,director} from '../director.js';
import {spawnDue} from '../waves.js';
import {hazards,warn} from '../hazards.js';

function arena(map) {
  const s=create({map,diff:1,silent:true,seed:27471});
  startWave(s);
  s.director.remaining=0;s.director.duration=0;
  return s;
}

test('Feste Ausgänge bleiben auch in den ersten vier Wellen am Kartenzeichen',()=>{
  for(const map of [1,2,5])for(const lane of maps[map].fixedSpawns)for(const wave of [1,2,3,4,17]){
    const s=arena(map);
    s.wave=wave;
    // Alle Portalachsen führen zum momentan aktiven Portal.
    if(map===5)s.portal=lane;
    const plan={type:0,boss:null,elite:false,at:0,lane:map===5?4:lane};
    Object.assign(s.director,{queue:[plan],total:1,remaining:1});
    spawnDue(s);
    const e=s.enemies[0];
    assert.deepEqual([e.x,e.y],maps[map].spawns[lane]);
    // Steht die Spielfigur direkt im Ausgang, hat der Sicherheitsabstand Vorrang.
    Object.assign(s.hero,{x:e.x,y:e.y});
    s.director.remaining=1;
    spawnDue(s);
    const next=s.enemies[1];
    assert.ok(Math.hypot(next.x-e.x,next.y-e.y)>210);
  }
});

test('Fünf Brücken verbinden die Ufer vollständig und bleiben von Gebäuden frei',()=>{
  let count=0;
  for(const [map,x,y] of [[0,-575,285],[2,485,652],[4,-422,210]]){
    const s=arena(map);
    assert.ok(terrainBlocked(map,x,y,0));
    assert.ok(blocked(s,x,y,14));
    for(const road of maps[map].roads.filter(r=>r.kind==='bridge')){
      const [[a,b],[c,d]]=road.points;
      for(let i=0;i<=50;i++){
        const u=a+(c-a)*i/50,v=b+(d-b)*i/50;
        assert.equal(terrainBlocked(map,u,v,14),false);
        // Die Dekoration am äusseren Brückenende darf den Zugang nicht sperren.
        const len=Math.hypot(c-a,d-b),side=road.width/2-15;
        assert.ok([0,side,-side].some(offset=>!blocked(s,u+(d-b)*offset/len,v-(c-a)*offset/len,14)));
      }
      assert.ok(blocked(s,(a+c)/2,(b+d)/2,30));
      count++;
    }
  }
  assert.equal(count,5);
});

test('Höhenwechsel am Gotthard sind nur über vier stufenlose Rampen möglich',()=>{
  const s=arena(2),p=maps[2].plateau;
  assert.equal(heightAt(0,0,0),0);
  assert.equal(heightAt(2,0,0),p.height);
  assert.equal(heightAt(2,630,0),0);
  assert.equal(p.ramps.length,4);
  for(const [x,y] of [[p.half,0],[-p.half,0],[0,p.half],[0,-p.half]]){
    assert.ok(terrainBlocked(2,x,y,14));
  }
  for(const r of p.ramps){
    for(let i=0;i<=p.depth;i+=2){
      const d=p.half+i;
      const x=r.side==='west'?-d:r.side==='east'?d:r.center;
      const y=r.side==='north'?-d:r.side==='south'?d:r.center;
      assert.equal(blocked(s,x,y,14),false);
      assert.ok(blocked(s,x,y,30));
      assert.ok(Math.abs(heightAt(2,x,y)-p.height*(1-i/p.depth))<1e-6);
    }
  }
});

function onBridge(e,road){
  const [[x,y],[a,b]]=road.points,dx=a-x,dy=b-y;
  const t=Math.max(0,Math.min(1,((e.x-x)*dx+(e.y-y)*dy)/(dx*dx+dy*dy)));
  return Math.hypot(e.x-x-t*dx,e.y-y-t*dy)<road.width/2;
}
test('Läufer und schwere Maschinen erreichen den Kern über alle Brücken und Rampen ohne Notversetzung',()=>{
  const seen=new Set(),ramps=new Set();
  for(const m of [0,2,4])for(const [x,y] of maps[m].spawns)for(const type of [0,3,8,20,-1]){
    const s=arena(m);
    Object.assign(s.hero,{x:920,y:930});
    const e=spawn(s,Math.max(type,0),x,y,false,type===-1?1:null);
    const bridges=maps[m].roads.filter(road=>road.kind==='bridge');
    for(let i=0;i<1500&&!e.cycle;i++){
      director(s,DT);
      assert.ok(!e.relocate&&!terrainBlocked(m,e.x,e.y,e.r),maps[m].name+' '+x+'/'+y+' '+e.name);
      for(const bridge of bridges)if(onBridge(e,bridge))seen.add(bridge);
      const h=heightAt(m,e.x,e.y);
      if(h>0&&h<maps[m].plateau.height){
        ramps.add(Math.abs(e.x)>Math.abs(e.y)?(e.x>0?'east':'west'):(e.y>0?'south':'north'));
      }
    }
    assert.ok(e.cycle>0,maps[m].name+' '+x+'/'+y+' '+e.name);
  }
  assert.equal(seen.size,5);
  assert.equal(ramps.size,4);
});

test('Black Forest · Die Bergung des Belagerers verkürzt den Weg am Fluss wirklich',()=>{
  // Startwert 83 740 257, Welle 19. Der erste freie Platz am Bach ergab
  // 920 statt 580 m Restweg und führte in eine Endlosschleife.
  const s=arena(4),e=spawn(s,8,-577,336);
  Object.assign(s.director,{time:18.7,push:true});
  Object.assign(e,{bestRadius:580,check:0,stuck:2,cycle:0,lastCycle:0});
  director(s,DT);
  assert.ok(e.relocate);
  assert.ok(routeDistance(s,{...e,...e.relocate})<=520);
  assert.ok(Math.hypot(e.relocate.x-s.hero.x,e.relocate.y-s.hero.y)>144);
  assert.ok(s.hazards.some(h=>h.kind==='Portal'&&h.damage===0));
  for(let i=0;i<900&&!e.cycle;i++)director(s,DT);
  assert.ok(e.cycle>0);
});

test('Ein Rammbock stoppt vor dem Bach, Schüsse können das Wasser überqueren',()=>{
  const s=arena(0),e=spawn(s,17,-675,285);
  warn(s,e,'Ramme',e,20,.01,5,{x2:-455,y2:285});
  hazards(s,DT,new Map([[e.id,e]]));
  assert.ok(e.x>-675&&e.x<-610&&!terrainBlocked(0,e.x,e.y,e.r));
  const shot={x:-675,y:285,vx:300,vy:0,time:2,projectile:true,damage:1,r:4};
  s.hazards=[shot];
  for(let i=0;i<21;i++)hazards(s,DT,new Map());
  assert.ok(shot.x>-520);
});

test('Fortsetzen korrigiert nur unzulässige Standorte und erhält den Zufallszustand',()=>{
  const s=arena(2);
  const flyer=spawn(s,7,320,0),walker=spawn(s,0,-320,0);
  Object.assign(s.hero,{x:485,y:652});
  const other=structuredClone(s),seed=s.seed;
  restoreTerrain(s);restoreTerrain(other);
  assert.deepEqual(s,other);
  assert.equal(s.seed,seed);
  assert.ok(!terrainBlocked(2,walker.x,walker.y,walker.r));
  assert.equal(blocked(s,s.hero.x,s.hero.y,14),false);
  assert.deepEqual([flyer.x,flyer.y],[320,0]);
  restoreTerrain(s);
  assert.deepEqual(s,other);
});

test('Alte Positionen in Felstaschen führen beim Fortsetzen zurück auf einen offenen Weg',()=>{
  // Auch die zweite Position war beim Laden bereits trocken. Alle vier
  // Ausgänge waren aber zwischen Westwand, Rampenflanke und Felsen versperrt.
  for(const [x,y] of [[-376,-64],[-368,-40],[-320,-336]]){
    const s=arena(2);
    Object.assign(s.hero,{x,y});
    restoreTerrain(s);
    assert.ok(!blocked(s,s.hero.x,s.hero.y,14));
    assert.ok(Math.hypot(s.hero.x-x,s.hero.y-y)<=64);
    const queue=[[s.hero.x,s.hero.y]],seen=new Set();
    let exit=false;
    for(let i=0;i<queue.length;i++){
      const [a,b]=queue[i];
      if(Math.hypot(a,b)<185){exit=true;break}
      for(const [u,v] of [[a-6,b],[a+6,b],[a,b-6],[a,b+6]]){
        const key=v*4096+u;
        if(seen.has(key)||blocked(s,u,v,14))continue;
        seen.add(key);queue.push([u,v]);
      }
    }
    assert.ok(exit,'Kein Ausweg für '+x+'/'+y);
    const before=structuredClone(s.hero);
    restoreTerrain(s);
    assert.deepEqual(s.hero,before);
  }
});

test('Freie Positionen und offene Tore bleiben beim Laden auf den ursprünglichen Koordinaten',()=>{
  for(const [map,x,y] of [[0,-720.15,667.11],[2,-420.63,510.35],[4,-750.44,438.77]]){
    const s=arena(map);
    Object.assign(s.hero,{x,y});
    s.buildings.push({type:1,hp:140,x,y,r:30});
    const before=structuredClone(s);
    restoreTerrain(s);
    assert.deepEqual(s,before);
  }
});
