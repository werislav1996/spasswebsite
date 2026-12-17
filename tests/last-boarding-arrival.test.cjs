'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const api={};
for(const name of ['navigation','ted-ai','field-events','feedback','gear','airport']){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../last-boarding/'+name+'.js'),'utf8'),{window:api});
}
test('Ted checks the desk alone, detours around the belt posts and walks on to the board',()=>{
  const p={x:0,z:17},story={},travel=[];
  const walkable=(x,z)=>x>=-15&&x<=15&&z>=4.32&&z<20&&!(x< -2.27&&z>8.31&&z<10.09);
  const ted=api.boardingTed({walkable,floorAt:()=>0,sight:()=>true,stepSound(){},assist(){},foes:[],
    obstacles:a=>api.boardingField.obstacles(a,p,story,0,0,[],null,api.boardingTravellers,false)});
  ted.reset(-1.24,13.43);
  for(let i=1;i<=720;i++){
    const {x,z}=ted.a;
    if(i===300){assert.equal(story.checkedDesk,true);assert.ok(Math.hypot(x+4.52,z-10.88)<.28);}
    if(i>300){p.yaw=i*.8;p.pitch=Math.sin(i);p.moving=i%2;}
    ted.tick(1/60,i/60,Number(i>300),story,p);
    const a=ted.a;
    travel.push([a.x,a.z]);
    assert.ok(walkable(a.x,a.z));
    assert.ok(Math.hypot(a.x-x,a.z-z)<.102);
    assert.ok(Math.abs(a.x+3.7)>=.48||Math.abs(a.z-12.45)>=1.12);
  }
  assert.ok(Math.hypot(ted.a.x-5.46,ted.a.z-6.12)<.3);
  assert.equal(ted.a.state,'WAIT');
  assert.ok(travel.some(([x,z])=>x>0&&z<8));
});
test('HUD opening responds to model, stance, movement, bursts and recovery in game time',()=>{
  const hud=api.boardingSpread(),models=api.boardingGear;
  const base=id=>hud.gap(models[id],0,false);
  assert.ok(base(9)>base(6));
  assert.ok(base(14)>base(6));
  const p={moving:0,sprint:0},stance={airborne:false,crouching:0};
  const advance=()=>{for(let i=0;i<60;i++)hud.tick(1/60,models[0],p,stance);};
  const idle=base(0);
  hud.shot(models[0]);const pulse=base(0);assert.ok(pulse>idle);
  hud.shot(models[0]);assert.ok(base(0)>pulse);
  assert.ok(hud.gap(models[0],0,true)<base(0));
  advance();assert.equal(base(0),idle);
  p.moving=1;advance();const jog=base(0);assert.ok(jog>idle);
  p.sprint=1;advance();assert.ok(base(0)>jog);
  p.moving=p.sprint=0;stance.airborne=true;advance();assert.ok(base(0)>idle);
  stance.airborne=false;stance.crouching=1;advance();assert.ok(base(0)<idle);
  assert.ok(hud.gap(models[0],1,false)<base(0));
  hud.reset();assert.equal(base(0),idle);
});
