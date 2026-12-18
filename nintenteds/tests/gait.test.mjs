import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {stridePose,turningSteps,adjustTurn,plant}=await import('../ted/gait.js');
const {V}=await import('../ted/fur.js');

test('Bei Drehungen in beide Richtungen wechseln sich die Pfoten ab und bleiben auf ihrer Körperseite',()=>{
  for(const hz of [15,30,60,120])for(const rate of [-3.85,-1.4,1.4,3.85])for(const spin of [false,true]){
    const root=new THREE.Group(),dt=1/hz,pivot=turningSteps();
    const legs=[-1,1].flatMap(s=>[true,false].map(front=>({s,front,steps:0,loaded:0})));
    root.position.set(.31,0,-.74);
    for(let i=0;i<2*hz;i++){
      const angle=dt*i*rate;
      root.rotation.y=.33+(spin?0:angle);
      const turn=pivot(dt,rate,1,spin?angle:0);
      let grounded=0;
      for(const l of legs){
        const foot=V(l.s*(l.front?.058:.086),.0385,l.front?.184:-.218);
        adjustTurn(l,foot,turn);
        const fresh=plant(l,foot,stridePose(l,0,.49,0,0),root,false,turn);
        assert.ok(foot.x*l.s>.038,'Pfote kreuzt die Körpermitte');
        if(fresh)l.steps++;
        if(!l.contact)continue;
        grounded++;
        const point=root.localToWorld(foot.clone().applyAxisAngle(V(0,1,0),turn.spin));
        assert.ok(Math.hypot(point.x-l.contact.x,point.z-l.contact.z)<1e-7);
        if(!fresh){
          l.loaded++;
          assert.ok(point.distanceTo(l.last)<1e-6,'Stützpfote rutscht');
        }
        l.last=point;
      }
      assert.ok(grounded>=1,'Keine der vier Pfoten am Boden '+JSON.stringify({hz,rate,i,recover:legs.map(l=>l.recover)}));
    }
    for(const l of legs)assert.ok(l.steps>=3&&l.loaded>0,JSON.stringify({hz,rate,spin,s:l.s,front:l.front,steps:l.steps,loaded:l.loaded}));
  }
});

test('Eine belastete Pfote löst sich beim Übergang in die Schwungphase ohne seitlichen Sprung',()=>{
  for(const hz of [30,60,120]){
    const root=new THREE.Group(),leg={front:true,s:1},dt=1/hz,pivot=turningSteps();
    let prior;
    for(let frame=0;frame<hz*.08+2;frame++){
      const track={cycle:0,down:frame<2};
      root.position.x=frame===0?0:.014;
      const foot=V(.063,.0385+(frame>=2?.022:0),.186);
      const turn=pivot(dt,0,1);
      plant(leg,foot,track,root,true,turn);
      const point=root.localToWorld(foot.clone());
      if(frame===1)assert.ok(point.distanceTo(prior)<1e-7);
      if(frame===2)assert.ok(Math.abs(point.x-prior.x)<.004,'Sprung beim Abheben');
      prior=point;
    }
  }
});
