// node --test tests/feline-editor.test.cjs
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
for(const name of ['physics','levels','model','editor'])require('../feline-rider/'+name+'.js');
const F=globalThis.FR;

for(const portrait of [false,true]){
  test('Erstes Blatt mit drei Dosen und Looping · '+(portrait?'Hochformat':'Querformat'),()=>{
    const track=F.welcome(portrait);
    const run=new F.Ride(F.decode(JSON.parse(JSON.stringify(F.encode(track)))));
    while(run.state.tick<1200&&!run.state.wonAt)run.step();
    assert.ok(run.state.wonAt);
    assert.equal(run.state.turns,1);
    assert.deepEqual(run.state.collected,[0,1,2]);
    assert.ok(!run.state.detached);
  });
}
test('Kurven treffen die Enden und benutzen die tatsächliche Kontrollpunktposition',()=>{
  const a={x:-112,y:55},b={x:220,y:55},p={x:54,y:-90};
  const pts=F.curve(a,b,p,2);
  assert.deepEqual(pts[0],a);
  assert.deepEqual(pts.at(-1),b);
  assert.ok(Math.abs(Math.min(...pts.map(v=>v.y))+17.5)<.1);
  const stroke=F.stroke(pts,'red',4);
  assert.equal(stroke.length,pts.length-1);
  assert.ok(stroke.every((l,i)=>l.type==='red'&&l.group===4&&(!i||
      (l.x1===stroke[i-1].x2&&l.y1===stroke[i-1].y2))));
});
test('Freihand reduziert Zittern, lässt Ecken und Endpunkte stehen',()=>{
  const samples=Array.from({length:180},(_,i)=>({x:i,y:Math.abs(i-90)*2+Math.sin(i)*.3}));
  const line=F.smooth(samples,.7,1);
  assert.deepEqual(line[0],samples[0]);
  assert.deepEqual(line.at(-1),samples.at(-1));
  assert.ok(line.length<10&&line.some(p=>Math.abs(p.y)<2));
  assert.deepEqual(F.smooth(samples,0,1),samples);
});
test('Dateiprüfung verwirft ungültige Typen, Zahlen und manipulierte Vorlagen',()=>{
  const sample=F.encode(F.welcome());
  for(const change of [
    d=>d.version=2,d=>d.track.name='',d=>d.track.objects[0].type='toString',
    d=>d.track.lines[0].type='speed',d=>d.track.lines[0].x1=Infinity,
    d=>d.track.start.dir=0,d=>d.track.start.speed=-1,d=>d.track.lines[0].group=-1,
    d=>d.track.objects[0].x=null,d=>d.track.demo=2,d=>d.track.challenge=500,
    d=>d.track.lines=new Array(100001)
  ]){
    const d=structuredClone(sample);change(d);
    assert.throws(()=>F.decode(d));
  }
  const track=structuredClone(F.challenges[11]);
  track.lines[0].x1+=1e-10;
  assert.deepEqual(F.decode(F.encode(track)).lines,F.challenges[11].lines);
  track.lines[0].x1++;
  assert.throws(()=>F.decode(F.encode(track)));
});
test('Vergrösserte Snapshot-Abstände behalten auch sehr frühe Bilder',()=>{
  const t=F.blank();
  t.start.speed=0;
  t.lines=F.stroke([{x:-100,y:14},{x:100,y:14}],'blue',1);
  const ride=new F.Ride(t),probes=new Map();
  for(let i=0;i<36080;i++){
    ride.step();
    if([1,55,370,15000,36022].includes(ride.state.tick))
      probes.set(ride.state.tick,structuredClone(ride.state));
  }
  assert.equal(ride.interval,60);
  for(const [k,v] of [...probes].reverse())assert.deepEqual(ride.seek(k),v);
});
