'use strict';
// Paarweise Wegeprüfung für die zwölf Hauptszenen. Vorgegebene Routen und
// Startwerte prüfen die Begehbarkeit, sie messen keine Siegquote. Dieselben
// Eingaben steuern in jedem Paar einen Menschen mit drei regulären Bots.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const routeDriver=require('./left-4-ted-driver.js');
for(const part of ['world','nav','sim'])require('../left-4-ted/'+part+'.js');

const hz=30;
const levels=process.argv.slice(2).map(Number);
const full=Array.from({length:12},(_,i)=>i);
const results=[];

function run(level,scene){
  const runSeed=1;
  const variant={scene,incident:null,ambush:false,lane:null,cache:null};
  const g=L4.game({level,runSeed,difficulty:1,variant});
  const {state:s,map}=g,p=s.heroes[0],drive=routeDriver(g);
  const trace=[];
  let watch=0,last=0,travel=0,downs=0,damage=0,victories=0;
  for(let i=0;i<300*hz && s.status==='playing';i++){
    const {input}=drive(i);
    const {x,z,hp}=p;
    // Am Markt lauschen und die Glocke ausklingen lassen. Ohne Szene
    // spielt der Läufer dieselbe Pause am aufgezeichneten Zeitpunkt ab.
    if(level===1){
      const bell=s.scene;
      if(bell?bell.phase==='warning':i>=21.2*hz && i<23.7*hz){
        input.fire=false;
        input.shove=false;
        if(s.time-(bell?.at??21.2)>1.4)input.right=input.forward=0;
      }
      if((bell?bell.phase==='active':i<28.7*hz)&&p.prompt?.includes(map.tasks[0].label))input.use=false;
    }
    // Am Holzstapel in beiden Läufen erst das Poltern abwarten.
    // Ein sofortiger Tastendruck würde die Szene regulär abbrechen.
    if(level===9 && s.stage===0 && p.prompt?.includes(map.tasks[0].label)){
      if(!watch)watch=s.time+3.5;
      if(s.time<watch)input.use=false;
    }
    // In der Galerie beide Gruppen bis zur letzten Rauchfahne im Schutzraum
    // sammeln, bevor die Ausgangstür mit der normalen Taste geschlossen wird.
    if(level===10 && s.stage===map.tasks.length && s.time<67 && p.prompt?.includes(map.exit.label))
      input.use=false;
    g.step(1/hz,{0:input});
    travel+=Math.hypot(x-p.x,z-p.z);
    damage+=Math.max(0,hp-p.hp);
    for(const e of s.events){
      if(e.id<=last)continue;
      last=e.id;
      if(e.kind==='down')downs++;
      if(e.kind==='victory')victories++;
      if(['scene','task','rescue','victory'].includes(e.kind))
        trace.push({time:+e.time.toFixed(3),kind:e.kind,cue:e.cue||e.phase||e.taskKind});
    }
  }
  const result={level,chapter:map.name,seed:runSeed,hz,difficulty:'Normal',variant,
    mode:scene?'on':'off',phase:s.scene?.phase||'off',reason:s.scene?.reason,
    drawn:s.scene?.drawn,status:s.status,seconds:+s.time.toFixed(2),stage:s.stage,
    goals:map.tasks.length,travel:+travel.toFixed(1),damage:Math.round(damage),downs,victories,trace};
  results.push(result);
  console.log(level,map.name,result.mode,s.status,result.phase,result.reason||'',result.seconds);
}

for(const level of levels.length?levels:full){
  assert.ok(full.includes(level),'Unbekanntes Kapitel');
  run(level,true);
  run(level,false);
}
if(process.env.L4_SHOTS){
  fs.mkdirSync(process.env.L4_SHOTS,{recursive:true});
  fs.writeFileSync(path.join(process.env.L4_SHOTS,'szenen-wege.json'),
    JSON.stringify({controls:'routeDriver, Tastatur und Maus',graphics:'ohne Rendering',results},null,2)+'\n');
}
for(const r of results){
  const label=r.chapter+' · '+r.mode;
  assert.equal(r.status,'won',label);
  assert.equal(r.stage,r.goals,label);
  assert.equal(r.victories,1,label);
  assert.equal(r.phase,r.variant.scene?'done':'off',label);
  assert.deepEqual(r.trace.filter(e=>e.kind==='scene').map(e=>e.cue),
    r.variant.scene?['warning','active','done']:[],label);
}
console.log(results.length+' vollständige Wege mit allen Zielen und genau einem Sieg.');
