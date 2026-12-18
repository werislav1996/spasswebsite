'use strict';
// Die sechs Durchläufe starten am regulären Kapiteleingang. Auch vorzeitige
// Einstiegsversuche und Rückzüge aus der Landezone verwenden Spieleingaben.
const test=require('node:test');
const assert=require('node:assert/strict');
const routeDriver=require('./left-4-ted-driver.js');
for(const part of ['world','nav','sim'])require('../left-4-ted/'+part+'.js');

function play(level,hz) {
  const game=L4.game({level,seed:7342+level,difficulty:0});
  const {state:s,map,nav}=game,p=s.heroes[0],r=s.rescue;
  const driver=routeDriver(game),exit=map.exit;
  const heli=r.kind==='heli',brake=r.kind==='gondola';
  const inside=a=>Math.abs(a.x-exit.x)<exit.w/2 && Math.abs(a.z-exit.z)<exit.d/2;
  const log=[];
  let last=0,called=0,interrupted=false,latched=false,leaving=false,delayed=false;
  let early=false,rejoined=false,arrival=0,point=null,next=0;
  function walkToExit(input){
    if(inside(p)){input.forward=input.right=0;return;}
    if(!point || next<s.time || Math.hypot(point.x-p.x,point.z-p.z)<.2){
      point=nav.next(p,exit);
      next=s.time+.2;
    }
    assert.ok(point);
    const yaw=Math.atan2(point.x-p.x,p.z-point.z)-input.yaw;
    input.forward=Math.cos(yaw);input.right=Math.sin(yaw);
  }
  for(let i=0;i<180*hz && s.status==='playing';i++) {
    const {input}=driver(i);
    if(r.phase==='defend')called=r.phaseAt;
    let drop=false,attempt=false;
    if(r.phase==='action'){
      assert.equal(s.stage,1);
      assert.equal(r.arrivalAt,0);
      assert.deepEqual(r.target,map.rescue.point);
      if(hz===60 && s.time<called+50){
        // Der letzte Angriff ist vorbei. Warten allein gibt den Einstieg nicht frei.
        input.use=false;walkToExit(input);
        if(s.time>called+49)delayed=true;
      }else if(!interrupted && r.progress>.20){
        if(heli && hz===30)leaving=true;
        else {
          drop=true;input.use=false;
          if(hz===60)game.setHumans([]);
        }
      }
      if(leaving)walkToExit(input);
      if(brake && r.latched && !latched){
        input.use=false;
        latched=true;
      }
    }
    if(r.phase==='approach'){
      assert.equal(s.stage,1);
      assert.deepEqual(r.target,exit);
      assert.ok(r.arrivalAt-r.phaseAt>=8-1e-6);
      const earliest=map.tasks.at(-1).seconds-(r.express?7:0);
      assert.ok(r.arrivalAt-called>=earliest-1/hz-1e-6);
      if(brake)assert.equal(!!r.express,hz===30);
      if(r.kind==='train')assert.equal(!!r.trackClear,hz===30);
      if(!rejoined && s.time-r.phaseAt>=.4){
        const before=JSON.parse(JSON.stringify(r));
        game.setHumans([]);
        game.step(.2);
        assert.ok(p.bot);
        game.setHumans([0]);
        assert.equal(p.bot,false);
        assert.deepEqual(JSON.parse(JSON.stringify(r)),before);
        rejoined=true;
      }
      if(inside(p) && !early){
        input.use=true;
        attempt=true;
      }
    }
    if(r.phase==='boarding'){
      assert.notEqual(p.prompt,'Einstieg gesperrt');
      if(s.heroes.every(q=>q.dead || inside(q) && !q.down && q.pinned==null)){
        assert.equal(p.useKind,'use');
        assert.equal(p.prompt,'E · '+exit.label);
      }
      arrival ||= s.time;
      assert.ok(s.time>=r.arrivalAt);
      assert.equal(s.stage,map.tasks.length);
      assert.equal(s.defend,0);
    }
    game.step(1/hz,{0:input});
    if(drop){
      if(hz===60)game.setHumans([0]);
      assert.equal(p.progress,0);
      assert.equal(r.progress,0);
      interrupted=true;
    }
    if(leaving && !r.progress){
      assert.ok(Math.hypot(p.x-r.target.x,p.z-r.target.z)>3);
      interrupted=true;leaving=false;
    }
    if(brake && latched && !input.use && r.phase==='action')assert.equal(r.progress,.5);
    if(attempt){
      assert.equal(p.useKind,'wait');
      assert.equal(s.status,'playing');
      early=true;
    }
    for(const e of s.events)if(e.id>last){
      last=e.id;
      if(['task','rescue','victory'].includes(e.kind))log.push(e);
    }
  }
  assert.equal(s.status,'won',s.objective);
  assert.ok(early && interrupted && rejoined);
  if(hz===60)assert.ok(delayed && r.arrivalAt>=called+58);
  assert.equal(latched,brake);
  assert.equal(r.phase,'depart');
  assert.ok(arrival>0 && s.time>=arrival);
  assert.deepEqual(log.filter(e=>e.kind==='task').map(e=>e.text),map.tasks.map(t=>t.label));
  const phases=log.filter(e=>e.kind==='rescue');
  assert.deepEqual(phases.map(e=>e.phase),['defend','action','approach','boarding','depart']);
  assert.ok(phases.every(e=>e.vehicle===r.kind));
  assert.equal(log.filter(e=>e.kind==='victory').length,1);
  assert.ok(s.heroes.every(q=>q.dead || inside(q) && !q.down && q.pinned==null));
  const time=s.time;
  game.step(.25,{0:{use:true}});
  assert.equal(s.time,time);
  assert.equal(s.events.filter(e=>e.kind==='victory').length,1);
}

for(const [level,label] of [[3,'Rangierfeld'],[7,'Über den Dächern'],[11,'Bergstation']]){
  for(const hz of [30,60])test(label+' · '+hz+' Hz · Aufgabe abbrechen, vorzeitig einsteigen, wiederverbinden und gemeinsam abfahren',()=>play(level,hz));
}

// Einzelne Grenzfälle nach dem regulären Erreichen der jeweiligen Phase.
// Die Aufstellung simuliert Situationen, die der Läufer oben gezielt vermeidet.
function scene(level,phase){
  const game=L4.game({level,seed:7342+level,difficulty:0});
  const {state:s,map}=game,drive=routeDriver(game);
  const common=s.enemies.find(e=>e.kind==='common');
  for(let i=0;i<180*30 && s.status==='playing' && s.rescue.phase!==phase;i++){
    game.step(1/30,{0:drive(i).input});
  }
  assert.equal(s.rescue.phase,phase);
  game.setHumans([0,1,2,3]);
  s.enemies=[];s.projectiles=[];
  function put(a,{x,z}){Object.assign(a,{x,z,y:map.floor(x,z)});}
  return {game,s,map,common,put};
}
test('Die Landezone reagiert auf einen unmittelbaren Angriff, aber nicht auf einen Gegner hinter der Lüftung',()=>{
  const {game,s,map,common,put}=scene(7,'action');
  const p=s.heroes[0],r=s.rescue,point=map.rescue.point;
  put(p,point);
  game.step(.2);
  const before=r.progress;
  assert.ok(before>0);
  assert.equal(p.useKind,'zone');
  put(common,{x:point.x+1,z:point.z});
  Object.assign(common,{dead:false,hp:100});
  s.enemies=[common];
  game.step(1/30);
  assert.equal(r.contested,true);
  assert.equal(r.progress,before);
  put(common,{x:8,z:-170});
  assert.equal(game.nav.sight(p,common),false);
  game.step(1/30);
  assert.equal(r.contested,false);
  assert.ok(r.progress>before);
});
test('Die Halbraste bleibt nach dem Tod der ersten Person für eine zweite erreichbar',()=>{
  const {game,s,map,put}=scene(11,'action');
  const [p,q]=s.heroes;
  put(p,map.rescue.point);
  for(let i=0;i<60;i++)game.step(1/30,{0:{use:true}});
  assert.ok(s.rescue.latched && p.progress>.5);
  p.dead=true;p.hp=0;
  put(q,map.rescue.point);
  game.step(1/30,{1:{use:true}});
  assert.ok(q.progress>.5 && q.progress<.52);
  for(let i=0;i<55;i++)game.step(1/30,{1:{use:true}});
  assert.equal(s.rescue.phase,'approach');
  assert.equal(q.progress,0);
});
test('Beim Einstieg zählen nur handlungsfähige Lebende im richtigen Gleis, Tote dürfen zurückbleiben',()=>{
  const {game,s,map,put}=scene(3,'boarding');
  const exit=map.exit,q=s.heroes[1];
  for(const a of s.heroes)put(a,{x:exit.x+a.id*.6,z:exit.z});
  function tryExit(){
    game.step(1/30);
    game.step(1/30,{0:{use:true}});
    return s.status;
  }
  put(q,{x:exit.x+exit.w/2+.4,z:exit.z});
  assert.equal(tryExit(),'playing');
  put(q,exit);
  q.pinned=999;
  assert.equal(tryExit(),'playing');
  assert.ok(s.objective.endsWith('3/4'));
  Object.assign(q,{pinned:null,down:true,hp:0,bleed:100});
  assert.equal(tryExit(),'playing');
  assert.equal(s.heroes[0].useKind,'revive');
  Object.assign(q,{down:false,dead:true});
  assert.equal(tryExit(),'won');
});
test('Überleben verwendet auch im Finale die letzte reguläre Stellung und keinen Rettungsauftrag',()=>{
  for(const level of [3,7,11]){
    const {state:s,map}=L4.game({level,mode:'survival',seed:1234});
    assert.equal(s.rescue,null);
    assert.equal(s.stage,map.tasks.length);
    const rally=map.tasks.at(-1);
    for(const p of s.heroes)assert.ok(Math.hypot(p.x-rally.x,p.z-rally.z)<2);
  }
});
