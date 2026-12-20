const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Rex:R}=require('../game.js');

function prepare(id,level,missing,reserve,fizz){
  const m=new R.Match(()=>.31);
  m.countdown=m.regen=1e5;m.time=23.4;m.give(id);
  const a=m.item;
  a.level=level;a.ammo=a.cap-missing;a.reserve=reserve;
  if(fizz)m.perks.add(4);
  m.fill();
  return m;
}

test('Single loading follows missing rounds and stock, with a single transfer at the end',()=>{
  for(const hz of [30,60,120])for(const fizz of [false,true]){
    for(const [id,level,missing,reserve] of [
      [19,0,1,12],[19,0,3,12],[19,0,6,12],[19,0,6,2],[19,3,11,13],
      [27,3,14,17],[41,3,9,1],[41,2,4,4]
    ]){
      const m=prepare(id,level,missing,reserve,fizz),a=m.item;
      const initial=a.ammo,start=m.time,duration=m.reloadDuration,count=Math.min(missing,reserve);
      const events=[];
      while(m.reload){
        m.tick(1/hz);
        for(const e of m.events.splice(0))if(e.type==='loadBeat'){
          assert.ok(e.at>m.time-1/hz-1e-8&&e.at<=m.time+1e-8);
          assert.equal(e.empty,!initial);
          events.push(e);
        }
        if(m.reload){
          assert.equal(a.ammo,initial);assert.equal(a.reserve,reserve);
        }
      }
      assert.ok(m.time>=start+duration-1e-8&&m.time<start+duration+1/hz+1e-8);
      assert.equal(a.ammo,initial+count);assert.equal(a.reserve,reserve-count);
      assert.deepEqual(events.map(e=>e.action),['grip',...Array(count).fill('shell'),...(!initial?['rack','close']:['ready'])]);
      const insertions=events.filter(e=>e.action==='shell');
      insertions.forEach((e,i)=>{
        assert.equal(e.index,i+1);assert.equal(e.count,count);
        assert.ok(!i||e.at>insertions[i-1].at);
      });
    }
  }
});

test('A switch after an audible shell gives no partial credit and no delayed sounds',()=>{
  const m=prepare(19,0,6,3,false),a=m.item;
  m.tick(.67);
  assert.equal(m.events.filter(e=>e.action==='shell').length,1);
  m.change(0);m.events=[];m.tick(1.5);
  assert.equal(a.ammo,0);assert.equal(a.reserve,3);
  assert.ok(!m.events.some(e=>e.type==='loadBeat'));
  m.change(1);m.fill();m.tick(2);
  assert.equal(m.events.filter(e=>e.action==='shell').length,3);
  assert.equal(a.ammo,3);assert.equal(a.reserve,0);
});

test('Only an empty pistol needs the slide and only hinged covers get lid sounds',()=>{
  for(const id of [18,33,23,38,26,29,40,43,44])for(const empty of [false,true]){
    const m=prepare(id,0,empty?R.gear[id].cap:1,100,false);
    m.tick(m.reloadDuration);
    const lid=[26,29,43].includes(id);
    assert.deepEqual(m.events.filter(e=>e.type==='loadBeat').map(e=>e.action),lid?
      ['grip','openLid','seat','gripLid','closeLid']:
      ['grip','release','seat',...(empty?['rack','close']:['check','ready'])]);
  }
});
