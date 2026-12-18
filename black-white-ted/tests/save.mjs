import test from 'node:test';
import assert from 'node:assert/strict';
import {decode,save,read,resetSave,key,badges,fresh,milestone} from '../core/save.js';
import {lines} from '../audio/lines.js';
import {Game} from '../combat/game.js';
import {levels,propTypes} from '../levels/data.js';

const memory=()=>{const map=new Map([['other','safe']]);return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
test('Migration, Integrität, isolierte Rücksetzung und Rückfall auf Sicherung',()=>{
 const store=memory();
 const d=decode(JSON.stringify({version:1,unlocked:3,highscores:{1:55555}}));
 assert.deepEqual(d.completed,[0,1]);assert.equal(d.results[0].score,55555);
 assert.ok(save(d,store));d.settings.ink=3;assert.ok(save(d,store));
 assert.deepEqual(read(store),d);store.setItem(key,'{');assert.equal(read(store).settings.ink,1);
 assert.ok(resetSave(store));assert.deepEqual(read(store),fresh());assert.equal(store.getItem('other'),'safe');
});
test('Fehlender Speicher und ungültige Importe bleiben lokal',()=>{
 const denied={getItem(){throw Error()},removeItem(){throw Error()}};
 assert.deepEqual(read(denied),fresh());assert.equal(save(fresh(),denied),false);
 for(const s of ['null','{}','1','{"version":2}','{"version":3}','not-json'])assert.throws(()=>decode(s));
 const bad={...fresh(),hero:12,completed:[0,1,7,99],checkpoints:{6:5},settings:{resolution:-1,quality:50,lefty:3,evil:true},results:[{mode:'sandbox',score:80000}]};
 const out=decode(JSON.stringify(bad));assert.deepEqual(out.settings,fresh().settings);
 assert.equal(out.hero,0);assert.deepEqual(out.completed,[0,1]);assert.deepEqual(out.results,[]);assert.deepEqual(out.checkpoints,{});
});
test('Sandbox verändert weder Statistik noch Erfolge',()=>{
 const d=fresh(),g=new Game({mode:'sandbox'});
 for(const t of ['secret','hit','unlock','medal','pickup','bossWin','end'])assert.equal(milestone(d,g,t,{index:0,win:true,enemy:1,weapon:3}),false);
 assert.deepEqual(d,fresh());
});
test('Kontrollpunkte, Medaillen, Bossprotokoll, Kostüme und persönliche Rekorde',()=>{
 const d=fresh();
 for(let i=0;i<8;i++){
  const g=new Game({level:i,hero:i%4});g.checkpoint=5;
  milestone(d,g,'unlock',{});assert.equal(d.checkpoints[i],5);
  for(let k=0;k<2;k++){
   milestone(d,g,'medal',{index:k,medal:3});milestone(d,g,'medal',{index:k,medal:2});
   milestone(d,g,'secret',{index:k});
  }
  milestone(d,g,'bossWin',{index:i});g.score=100000;g.stats.bestRank=6;
  milestone(d,g,'end',{win:true});assert.equal(d.checkpoints[i],undefined);
 }
 assert.equal(d.secrets.length,16);assert.equal(d.completed.length,8);assert.equal(d.results.length,8);
 assert.ok(Object.values(d.medals).every(m=>m===3));d.costumes=[4,3,2,1];
 assert.deepEqual(decode(JSON.stringify(d)),d);
});
test('Katalog der Show',()=>{
 assert.equal(badges.length,50);assert.equal(new Set(badges.map(([s])=>s)).size,50);
 assert.equal(new Set(Object.values(lines).flat(2)).size,364);
 assert.equal(new Set(levels.flatMap(l=>l.weapons.map(w=>w[0]))).size,24);
 assert.equal(new Set(levels.flatMap(l=>l.props.map(w=>w[0]))).size,propTypes.length);
 assert.ok(propTypes.length>=50);
});