// node tests/ted-wars-topology.test.cjs. Compare the untouched generator and
// the new terrain on the same 15 themes and seeds 0..49.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const base=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(base,file),'utf8');
for(const [,file,code] of read('ted-wars.html').matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){
  const src=file?read(file):code;
  if(!src.includes('window.WAR_ASSETS='))new Function(src)();
  if(globalThis.WarGame)break;
}
// Four-way connectivity in an 8 px raster above the initial waterline.
// Ignore fragments and small windows. An open pit is not a cave.
function measure(t){
  const w=200,h=103,bits=new Uint8Array(w*h),queue=new Uint16Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)bits[y*w+x]=t.data[(y*8+4)*1600+x*8+4];
  let land=0,caves=0;
  const add=(k,v)=>{if(bits[k]===v){bits[k]=2;queue[tail++]=k;}};
  let tail=0;
  for(let i=0;i<bits.length;i++){
    const value=bits[i];if(value===2)continue;
    let edge=false;tail=0;add(i,value);
    for(let j=0;j<tail;j++){
      const k=queue[j],x=k%w;
      if(!x||x===w-1||k<w||k>=bits.length-w)edge=true;
      if(x)add(k-1,value);if(x<w-1)add(k+1,value);
      if(k>=w)add(k-w,value);if(k<bits.length-w)add(k+w,value);
    }
    if(tail<48)continue;
    if(value)land++;else if(!edge)caves++;
  }
  return [land,caves];
}
const original=createHash('sha256'),totals=[{},{}];
const g=new WarGame({seed:1});
for(const theme of WarWorld.themes.slice(1)){
  const types=new Set(),connections=new Set(),rooms=new Set();
  for(let seed=0;seed<50;seed++){
    const old=new WarTerrain(seed,theme.id,null,1);
    original.update(old.data);original.update(old.materials);
    g.start({mode:'hotseat',rules:{count:4},theme:theme.id,seed,generator:2});
    const t=g.terrain;
    types.add(t.form);
    const pair=[measure(old),measure(t)];
    for(const [j,[land,caves]] of pair.entries()){
      const id=land+'/'+caves;totals[j][id]=(totals[j][id]||0)+1;
    }
    const [land,caves]=pair[1];connections.add(land);rooms.add(caves);
    const name=theme.id+' '+seed+' '+t.form;
    assert.equal(g.units.length,8);
    for(const u of g.units){
      assert.ok(u.grounded&&g._onFloor(u.x,u.y)&&!g._bodyBlocked(u.x,u.y)&&u.y<g.waterY-60,name);
      assert.ok(g.units.every(v=>u===v||Math.abs(u.x-v.x)>110),name);
      for(const dx of [-28,28])assert.ok(g._onFloor(u.x+dx,u.y)&&!g._bodyBlocked(u.x+dx,u.y),name);
    }
    for(let i=0;i<8;i+=2)assert.equal(g.units[i].y,g.units[i+1].y,name);
    assert.equal(g.props.length,5,name);
    for(const p of g.props){
      const distance=Math.min(...g.units.map(u=>Math.hypot(u.x-p.x,u.y-p.y)));
      assert.ok(distance>=(p.kind==='barrel'?80:44),name+' '+p.kind+' '+distance);
    }
    assert.equal(caves,t.caves.length,name);
    assert.equal(land,({Flussarme:3,Schachtanlage:1,Inselkette:5})[t.form],name);
  }
  assert.equal(types.size,3);assert.equal(connections.size,3);assert.ok(rooms.size>=4);
}
console.log('750 Paare, Landflächen/Höhlen',totals);
// Digest of the unmodified masks and materials in theme/seed order before v2.
assert.equal(original.digest('hex'),'99978a605de0869a03df3fd5a6dbac394255897503de851173c5ed78b5d6ff40');
