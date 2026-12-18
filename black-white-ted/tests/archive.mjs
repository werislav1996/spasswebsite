import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../combat/game.js';
import {fresh,decode,milestone,badges} from '../core/save.js';
import {strips,readPage} from '../ui/comics.js';
import {archive,btn,face} from '../ui/menus.js';

test('Alle 16 Comicblätter sind am Fundort einsammelbar und haben eigene Dialoge',()=>{
 const data=fresh();
 assert.equal(readPage(data,0,btn,face),'');
 assert.ok(!archive(data,'pages').includes('data-go="page"'));
 for(let level=0;level<8;level++){
  const game=new Game({level,checkpoint:3},(name,d)=>milestone(data,game,name,d));
  for(const o of game.props.filter(o=>o.kind==='secret')){
   const p=game.player;
   p.x=o.x;p.z=o.z;p.y=o.y;
   game.step(1/60,{});
   assert.ok(!o.active);
  }
 }
 const saved=decode(JSON.stringify(data));
 assert.equal(new Set(strips.map(row=>row[0])).size,16);
 assert.equal(new Set(strips.flatMap(row=>[row[2],row[4]])).size,32);
 assert.equal(saved.secrets.length,16);
 assert.equal(archive(saved,'pages').match(/data-go="page"/g).length,16);
 for(const id of saved.secrets){
  const html=readPage(saved,id,btn,face);
  assert.ok(html.includes(strips[id][4]));
  assert.ok(html.includes('data-i="'+((id+1)%16)+'"'));
 }
});
test('Die 50 Erfolgsbedingungen reagieren auf gespeicherte Meilensteine',()=>{
 const data=fresh();
 assert.ok(badges.every(([,earned])=>!earned(data)));
 for(let level=0;level<8;level++){
   const g=new Game({level,hero:level%4});
   for(let k=0;k<2;k++){
    milestone(data,g,'secret',{index:k});
    milestone(data,g,'medal',{index:k,medal:3});
    milestone(data,g,'hit',{enemy:level*2+k,player:false});
   }
   milestone(data,g,'pickup',{weapon:level});
   Object.assign(g.stats,{kills:20,counters:4,throws:7,specials:5,props:10,air:2,creative:2,bestCombo:61,bestRank:6});
   g.wave=12;g.score=103500;
   milestone(data,g,'end',{win:true});
 }
 const check=decode(JSON.stringify(data));
 assert.deepEqual(badges.filter(([,earned])=>!earned(check)).map(row=>row[0]),[]);
 assert.equal(check.badges.length,50);
});
