import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {tailMotion}=await import('../ted/tail.js');
const {V}=await import('../ted/fur.js');
const {spine}=await import('../ted/body.js');
const bones=[{position:V(0,.17,-.37)},{position:V(0,.18,-.30)}];
const params={dt:1/60,t:0,bones,sit:0,lie:0,sleep:0,walk:0,run:0,step:0,hunt:0,excite:0,
  turnRate:0,greet:0,touch:0,tipTouch:0,wrap:0,tailWash:0,dream:0,air:0,land:0,
  roll:0,rest:{amount:0,pivot:.181}};

test('Die Wirbel behalten ihre Länge beim Hinlegen, Umdrehen und Seitenwechsel',()=>{
  for(const hz of [15,30,60,120]){
    const simulate=tailMotion();
    let previous;
    for(let i=0;i<6*hz;i++){
      const t=i/hz,sit=t<2?1:0,lie=t>=2&&t<5?1:0;
      const roll=Math.PI*(1-Math.cos(Math.PI*Math.max(0,Math.min(2,t-2))));
      const line=simulate({...params,t,dt:1/hz,sit,lie,roll,tailWash:+(t>.35&&t<1.8),
        rest:{amount:Math.min(1,1-Math.cos(roll)),pivot:.181},touch:1});
      let length=0;
      for(let j=1;j<line.length;j++){
        const p=line[j];
        length+=line[j-1].distanceTo(p);
        const height=.181+Math.sin(roll)*p.x+Math.cos(roll)*(p.y-.181);
        assert.ok(height>=.0499,'Schwanz dringt in die Unterlage ein');
      }
      assert.ok(Math.abs(length-.625)<1e-6);
      // The torso turns under a resting tail. Measure the tip in room space.
      const tip=line.at(-1).clone();
      tip.y-=.181;
      tip.applyAxisAngle(V(0,0,1),roll);
      if(previous)assert.ok(tip.distanceTo(previous)*hz<4.2,'Sprung an der Spitze');
      previous=tip;
    }
  }
});

test('Schritt, Kurve und Berührung haben voneinander unabhängige Auswirkungen auf die Spitze',()=>{
  const straight=tailMotion(),turn=tailMotion(),stroke=tailMotion(),still=tailMotion();
  let lateral=0,tip=0,moving=0;
  for(let i=0;i<120;i++){
    const t=i/60,p={...params,t,step:10*t,walk:1};
    const line=straight(p),corner=turn({...p,turnRate:t<1?3.5:0});
    const touched=stroke({...p,tipTouch:+(t>.5&&t<.7)});
    lateral=Math.max(lateral,corner.at(-1).x-line.at(-1).x);
    tip=Math.max(tip,touched.at(-1).distanceTo(line.at(-1)));
    moving=Math.max(moving,line.at(-1).distanceTo(still({...params,t}).at(-1)));
    assert.ok(touched[4].distanceTo(line[4])<1e-6);
    assert.ok(line[0].equals(corner[0]));
  }
  assert.ok(lateral>.14&&tip>.07&&moving>.17);
});

test('Im Sitzen bewegt sich das freie Ende, im Schlaf wird Ted ruhiger',()=>{
  const active=tailMotion(),doze=tailMotion();
  let awake=0,sleep=0,prev,rest;
  for(let i=0;i<240;i++){
    const t=i/60;
    const p=active({...params,t,sit:1}).at(-1);
    const q=doze({...params,t,sleep:1,lie:1}).at(-1);
    if(i){awake+=p.distanceTo(prev);sleep+=q.distanceTo(rest);}
    prev=p.clone();rest=q.clone();
  }
  assert.ok(awake>.33&&sleep<.3*awake);
});

test('Im Profil bleibt ein beweglicher Bogen bis zur Spitze sichtbar',()=>{
  const pelvis=[{position:V(0,.34,-.432)},{position:V(0,.349,-.366)}];
  for(const pose of [{},{walk:1},{walk:1,run:1,excite:1},{hunt:1,excite:1}]){
    const simulate=tailMotion();
    let min=Infinity,max=0;
    for(let i=0;i<480;i++){
      const t=i/60;
      const line=simulate({...params,bones:pelvis,t,step:t*(pose.run?21.6:12.18),...pose});
      // Perpendicular distance from the chord in the side view. A rigid
      // rod swinging left and right would have zero curvature here.
      const a=line[0],b=line.at(-1),y=b.y-a.y,z=b.z-a.z;
      const bow=Math.max(...line.map(p=>Math.abs((p.y-a.y)*z-(p.z-a.z)*y)/Math.hypot(y,z)));
      min=Math.min(min,bow);max=Math.max(max,bow);
    }
    assert.ok(min>.035,'Gerader Schwanz im Profil '+JSON.stringify(pose));
    assert.ok(max-min>.025,'Starre Krümmung '+JSON.stringify(pose));
  }
});

test('Der Hals folgt dem Kopf beim Schnuppern und beim seitlichen Putzen',()=>{
  const body=spine(new THREE.Group(),new THREE.MeshBasicMaterial()),head=new THREE.Group();
  const rest={amount:0,angle:0,pivot:.181};
  for(const [x,y,z,care,scratch] of [[0,.28,.298,0,0],[-.071,.43,.216,1,0],[-.08,.415,.092,0,1]]){
    body.pose({lie:0,sit:scratch,breath:.4,step:0,walk:0,lower:0,arch:0,rear:0,wag:0,stretch:0});
    head.position.set(x,y,z);
    body.neck(head,rest,care,scratch);
    const base=body.bones[5].position;
    assert.ok(head.position.distanceTo(base)>.203);
    assert.ok(body.bones[8].position.distanceTo(head.position)<1e-6);
    assert.ok(body.bones[7].position.distanceTo(head.position)<.092);
    if(care||scratch)assert.ok(head.position.x<-.115);
  }
});
