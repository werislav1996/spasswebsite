import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {leg}=await import('../ted/limb.js');
const {V}=await import('../ted/fur.js');
const {restMotion,restingLeg}=await import('../ted/rest.js');

function sample(s,front) {
  return leg(new THREE.Group(),s,front,new THREE.MeshBasicMaterial({vertexColors:true}));
}

// Count connected areas of pad, including neighbours joined across the UV seam.
function patches(geometry) {
  const ids=geometry.index.array,sole=geometry.attributes.soleData;
  const neighbours=Array.from({length:sole.count},()=>[]),remaining=new Set();
  for(let i=0;i<sole.count;i++)if(sole.getW(i)>.49)remaining.add(i);
  function join(i,j){neighbours[i].push(j);neighbours[j].push(i);}
  for(let i=0;i<ids.length;i+=3){
    for(let j=0;j<3;j++)join(ids[i+j],ids[i+(j+1)%3]);
  }
  for(let i=0;i<sole.count;i+=37)join(i,i+36);
  const groups=[];
  for(const start of remaining){
    const stack=[start],patch=[];
    remaining.delete(start);
    while(stack.length){
      const i=stack.pop();patch.push(i);
      for(const j of neighbours[i])if(remaining.delete(j))stack.push(j);
    }
    groups.push(patch);
  }
  return groups.sort((a,b)=>b.length-a.length);
}

test('Vier getrennte Zehenballen und ein grosser Sohlenballen bilden echtes Relief im Laufnetz',()=>{
  for(const front of [true,false])for(const s of [-1,1]){
    const l=sample(s,front),foot=V(.079*s,.0385,.01);
    l.set(V(.071*s,.355,0),foot,0,0);
    const g=l.skin.geometry,groups=patches(g),{position:p,color,soleData}=g.attributes;
    assert.equal(groups.length,5);
    assert.ok(groups[0].length>groups[1].length*4);
    assert.equal(l.skin.parent.children.filter(o=>o.isMesh).length,1);
    const inv=l.paw.quaternion.clone().invert();
    const local=i=>V().fromBufferAttribute(p,i).sub(l.paw.position).applyQuaternion(inv);
    const toes=[];
    for(const [index,group] of groups.entries()){
      const points=group.map(local);
      assert.ok(points.length>=14);
      const minY=Math.min(...points.map(v=>v.y));
      assert.ok(minY<=-.037&&minY>=-.0385,'Ballenhöhe '+minY);
      assert.ok(points.some(v=>v.y>minY+.002),'Die Wölbung fehlt');
      assert.ok(group.some(i=>color.getX(i)<.21&&soleData.getW(i)>.94));
      if(index)toes.push(points.reduce((sum,v)=>sum.add(v),V()).multiplyScalar(1/points.length));
    }
    toes.sort((a,b)=>a.x-b.x);
    assert.ok(toes[1].z>toes[0].z+.009&&toes[2].z>toes[3].z+.009);
    assert.ok(toes[0].x<-.027&&toes[3].x>.027);
  }
});

function pose(l,angle,time,kick=0) {
  const rest=restMotion()(1/60,time,angle,0,1,kick,.4);
  const top=V(l.s*(l.front?.065:.074),l.front?.17:.12,l.front?.2:-.23);
  const foot=V(.086*l.s,.0385,l.front?.375:-.105);
  const state=restingLeg(l,top,foot,rest);
  l.set(top,foot,0,1,state);
  return rest;
}

test('Angewinkelte Hinterläufe führen Knie und Sprunggelenk aussen über die Hüfte',()=>{
  for(const s of [-1,1]){
    const l=sample(s,false);
    for(const t of [.12,.44,1.48,2.35,3.24,5.1,7.4]){
      const rest=pose(l,2.94,t);
      const [,hip,knee,hock,wrist,foot]=l.joints;
      assert.ok(rest.back>.99);
      assert.ok((knee.x-hip.x)*s>.070&&(hock.x-hip.x)*s>.050);
      assert.ok(knee.z>hip.z+.10&&hock.z<hip.z-.025);
      assert.ok(knee.y>hock.y&&hock.y>foot.y&&wrist.y>foot.y);
      const normal=V(0,-1,0).applyQuaternion(l.paw.quaternion);
      assert.ok(normal.y<-.62&&normal.z>.14);
      assert.ok(l.skin.geometry.attributes.position.array.every(Number.isFinite));
      assert.equal(l.paw.position.distanceTo(foot),0);
    }
  }
});

test('Die Haut folgt der Drehung in beide Seitenlagen bis zum Kontakt mit der Decke',()=>{
  for(const s of [-1,1])for(const front of [false,true]){
    const l=sample(s,front);
    for(const angle of [-1.38,1.38,1.85,2.20]){
      const rest=pose(l,angle,1.48);
      const {position:p,normal:n}=l.skin.geometry.attributes;
      let min=Infinity;
      for(let i=0;i<p.count;i++){
        const gap=rest.pivot+p.getX(i)*Math.sin(angle)+(p.getY(i)-.181)*Math.cos(angle);
        min=Math.min(min,gap);
        if(i%37===0){
          assert.ok(V().fromBufferAttribute(p,i).distanceTo(V().fromBufferAttribute(p,i+36))<1e-6);
          assert.ok(V().fromBufferAttribute(n,i).distanceTo(V().fromBufferAttribute(n,i+36))<1e-6);
        }
      }
      assert.ok(min>=0,'Geometrie unter der Decke '+min);
    }
  }
});

test('Die Zehen beugen sich relativ zum Handgelenk, ohne die Sohlen voneinander zu lösen',()=>{
  const l=sample(-1,true),foot=V(-.09,-.04,.22);
  function toe(flex){
    l.set(V(-.07,.15,.18),foot,0,1,{back:1,side:0,flex,t:1});
    const p=l.skin.geometry.attributes.position,q=l.paw.quaternion.clone().invert();
    let tip=V(0,0,-1);
    for(let i=0;i<p.count;i++){
      const v=V().fromBufferAttribute(p,i).sub(foot).applyQuaternion(q);
      if(v.z>tip.z)tip=v;
    }
    return tip;
  }
  const straight=toe(-1),curled=toe(1);
  assert.ok(curled.y<straight.y-.002,'Zehenbeugung relativ zur Pfote');
});

test('Putzen, Spielen und Streicheln führen beide Vorderpfoten ohne Umschlagen durch das Handgelenk',()=>{
  const gestures=[
    [.15,.44,.22,.04], [.205,.54,.10,.36], // muzzle, ear
    [.065,.59,.40,.22], [.07,.27,.235,.10], // catch, bat
    [.057,.106,.185,.02] // offer paw
  ];
  for(const s of [-1,1]){
    const l=sample(s,true),top=V(s*.071,.37,.029);
    const pos=l.skin.geometry.attributes.position;
    const at=(i,j)=>V().fromBufferAttribute(pos,j*37+i);
    for(const [x,y,z,lift] of gestures){
      let previous;
      for(let f=0;f<=40;f++){
        const t=f/40,foot=V(s*.085,.0385,.105).lerp(V(s*x,y,z),t);
        l.set(top,foot,lift*t,0);
        const q=l.paw.quaternion,[,,elbow,arm,wrist]=l.joints;
        assert.ok(l.paw.position.distanceTo(foot)<1e-6);
        if(foot.y>.4)assert.ok(elbow.y<top.y-.05,'Ellenbogen über der Schulter');
        if(previous)assert.ok(previous.angleTo(q)<.14,'Pfote springt im Übergang');
        previous=q.clone();
        const down=V(0,-1,0).applyQuaternion(q);
        assert.ok(wrist.clone().sub(arm).angleTo(down)<.70,'Knick im Handgelenk');
        // Check the actual skin where the last six forearm rings meet
        // the base of the paw. No longitudinal edge may turn back on itself.
        for(let j=24;j<30;j++){
          const normal=at(6,j).sub(at(30,j)).cross(at(18,j).sub(at(0,j)));
          for(let i=0;i<36;i++)assert.ok(normal.dot(at(i,j+1).sub(at(i,j)))>0,'Falte am Pfotenansatz');
        }
      }
    }
  }
});
