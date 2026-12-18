'use strict';
// Alle Kartenformen mit einer menschlichen Eingabespur und drei Bots.
// Nur vor dem Aufbau die Ziehung festlegen. Keine Eingriffe in den Lauf.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const routeDriver=require('./left-4-ted-driver.js');
for(const script of ['world','nav','sim'])require('../left-4-ted/'+script+'.js');
const results=[];
for(let level=0;level<12;level++){
  for(const lane of [null,0,1]){
    const seed=7342;
    const alarm=[2,3,4,5,8,11].includes(level);
    const incident=lane===0 && alarm?'alarm':lane===1 && ![1,7].includes(level)?'blackout':null;
    let variant=L4.variation(seed,level);
    // Die Auswahl für den Lagerinhalt aus der Spielregie übernehmen.
    for(let n=0;!variant.cache;n++)variant=L4.variation(n,level);
    Object.assign(variant,{seed,lane,incident,ambush:!incident && level!==7});
    const g=L4.game({level,seed:seed+level,runSeed:seed,difficulty:0,variant});
    const {state:s,map}=g,drive=routeDriver(g),events=[];
    assert.equal(map.barrier?.lane??null,lane);
    assert.equal(s.incident?.kind??null,incident);
    assert.equal(s.items.filter(x=>x.bonus).length,3);
    let last=0;
    for(let i=0;i<30*195 && s.status==='playing';i++){
      g.step(1/30,{0:drive(i).input});
      for(const e of s.events)if(e.id>last){
        last=e.id;
        if(['approach','incident','push','skip','horde','task','door','victory'].includes(e.kind))events.push(e);
      }
    }
    results.push({level,name:map.name,lane,status:s.status,stage:s.stage,goals:map.tasks.length,
      duration:s.time,variant:s.variant,incident:s.incident,events});
    console.log(level,lane??'-',map.name,s.status,s.time.toFixed(1),incident||'-',s.incident?.phase||'-',
      events.filter(e=>e.kind==='approach').map(e=>e.effect).join('/'));
  }
}
if(process.env.L4_SHOTS){
  fs.mkdirSync(process.env.L4_SHOTS,{recursive:true});
  fs.writeFileSync(path.join(process.env.L4_SHOTS,'wege.json'),JSON.stringify(results,null,2)+'\n');
}
const failures=results.filter(r=>r.status!=='won'||r.stage!==r.goals||r.events.filter(e=>e.kind==='victory').length!==1);
assert.deepEqual(failures.map(r=>[r.name,r.lane,r.status,r.stage]),[]);
console.log(results.length+' Wege mit allen Pflichtzielen und je genau einem Sieg.');
