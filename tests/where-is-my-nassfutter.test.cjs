'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../where-is-my-nassfutter.html'),'utf8');
const src=html.slice(html.indexOf('/* @NF:LEVELS'),html.indexOf('/* @NF:RENDER'));
const NF={};new Function('globalThis',src)({NF});
function stroke(e,path,r=13){
  for(let i=1;i<path.length;i++)e.carve(...path[i-1],...path[i],r);
}
test('Die einfache Gerade gewinnt mit je einem Fisch in 12 und 38',()=>{
  for(const [id,path] of [[12,[[300,490],[300,332],[95,184]]],[38,[[135,496],[255,96]]]]){
    const e=new NF.Engine(id);
    stroke(e,path);
    for(let i=0;i<2000&&e.status==='playing';i++)e.step(1/60);
    assert.equal(e.status,'won');assert.equal(e.fish.filter(x=>x.got).length,1);
  }
});
test('50 Leitfäden einschliesslich aller vier Finalgänge, jeweils drei Fischmarken',()=>{
  for(let id=1;id<=50;id++){
    const e=new NF.Engine(id);
    for(let n=0;n<1000&&e.status==='playing';n++){
      const a=NF.guide(e,23);
      if(!a.wait){
        if(a.path)stroke(e,a.path);else e.activate(a.device);
      }
      for(let j=0;j<(a.wait?6:2);j++)e.step(1/60);
    }
    assert.equal(e.status,'won','Level '+id);
    assert.equal(e.fish.filter(f=>f.got).length,3,'Level '+id);
    if(id===50)assert.equal(e.round,3);
  }
});
