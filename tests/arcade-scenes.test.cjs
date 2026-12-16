const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
function load(file, from, until) {
  const html = read(file);
  const start = html.indexOf(from);
  const end = html.indexOf(until, start + from.length);
  assert.ok(start >= 0 && end > start, file);
  const scope = {};
  runInNewContext(html.slice(from.startsWith('/*') ? start : start + from.length, end), scope, {filename:file});
  return scope;
}
const {NF} = load('where-is-my-nassfutter.html', '/* @NF:LEVELS', '/* @NF:APP');
const {AT} = load('age-of-ted.html', '/* @AT:AUDIO', '/* @AT:APP');
const {OfficeAudio} = load('corporate-ladder/index.html', '<script id="audio-engine">', '</script>');
const {BomberAudio} = load('bomber-ted.html', '/* SUCHANKER: BOMBER_SOUNDDESIGN', '</script>');

test('Bowl events use the mass-weighted contact point without changing delivered food', () => {
  const e = new NF.Engine(1);
  const cells = e._bowlCells;
  const a = cells[0], b = cells.at(-1);
  e.time = 1;
  e.fluid[0][a] = .25;
  e.fluid[0][b] = .75;
  e._collectAndDrain();
  const cue = e.events.find(ev => ev.type === 'feed');
  const center = i => (i % NF.WORLD.cols + .5) * NF.WORLD.cell;
  assert.equal(cue.x, center(a) * .25 + center(b) * .75);
  assert.equal(cue.amount,1);
  assert.equal(e.bowl.filled,1);
  assert.equal(e.fluid[0][a] + e.fluid[0][b],0);
});

test('Splashes have a bounded lifetime and respect reduced motion', () => {
  const r = Object.assign(Object.create(NF.Renderer.prototype), {effects:[],reaction:{},clock:1});
  const feed = {type:'feed', x:180, y:503, amount:.64};
  r.reduced = true;
  r.events([feed]);
  assert.equal(r.effects.length,0);
  r.reduced = false;
  r.events(Array(70).fill(feed));
  assert.equal(r.effects.length,64);
  for (const d of r.effects) {
    assert.ok(d.life > 0 && d.life < 1);
    assert.ok(Math.abs(d.vy*d.life + 165*d.life**2) < .001);
  }
  r.reset();
  assert.equal(r.splash,null);
  assert.equal(r.effects.length,0);
});

test('New game-specific sound banks only contain the clips they use', () => {
  for (const [key,names] of [
    ['bowl','blob0 blob1 drop0 drop1 drop2 purr mrr'],
    ['office','tap0 tap1 tap2 print brew cup']
  ]) {
    const window = {};
    runInNewContext(read('assets/audio/'+key+'.js'), {window});
    assert.deepEqual(Object.keys(window.TED_SOUNDS).sort(),names.split(' ').sort());
    for (const data of Object.values(window.TED_SOUNDS)) {
      const bytes = Buffer.from(data,'base64');
      assert.ok(bytes.length>900 && bytes.length<30000);
      assert.equal(bytes[0],0xff);
    }
  }
});

test('Office sounds use independent key and machine controls, with a telephone cooldown', () => {
  const settings = {enabled:true,muted:false,work:.5,effects:.5,music:0};
  const sound = new OfficeAudio.OfficeAudio(()=>settings);
  const clips = [], notes = [];
  sound.ctx = {currentTime:1,state:'running'};
  sound.keys = sound.desk = {play(name) {clips.push(name);return true;}};
  sound.voice = n=>notes.push(n);
  sound.effect('work');
  sound.effect('work');
  assert.deepEqual(clips,['tap0']);
  settings.work = 0;
  sound.ctx.currentTime=3;
  sound.effect('work');
  sound.device('print');
  sound.device('brew');
  sound.device('call');
  sound.device('call');
  assert.deepEqual(clips,['tap0','print','brew','cup']);
  assert.equal(notes.length,8);
  settings.effects = 0;
  sound.ctx.currentTime=20;
  sound.device('print');
  sound.device('call');
  assert.equal(clips.length,4);
  assert.equal(notes.length,8);
});

test('The four victors have distinct fanfares and a draw has no applause', () => {
  const sound = new BomberAudio(), fanfares = new Set();
  let applause = 0;
  sound._notes = notes=>fanfares.add(notes.join(','));
  sound._tone = ()=>{};
  sound._noise = ()=>applause++;
  for (const id of ['ted','martin','diana','lara']) sound._roundEnding(id);
  assert.equal(fanfares.size,4);
  assert.equal(applause,24);
  sound._roundEnding(null);
  assert.equal(applause,24);
});

test('All seven periods have a distinct landscape mix with space for louder events', () => {
  const sound = new AT.Audio(), signatures = new Set();
  let sounds = [];
  sound._tone = (f,d,v,opts)=>sounds.push([f,opts]);
  sound._noise = (d,v,opts)=>sounds.push([opts.frequency,opts]);
  for (let era=0;era<7;era++) {
    sound.setEra(era);
    sounds = [];
    sound._landscapeSound(3);
    assert.ok(sounds.length>=2 && sounds.length<=6);
    assert.ok(sounds.every(([,o])=>o.channel==='game' && o.tag==='landscape'));
    signatures.add(sounds.map(([hz])=>hz).join(','));
    assert.ok(sound._soundscapeAt>6);
  }
  assert.equal(signatures.size,7);
  sounds = [];
  sound._danger=1;
  sound._landscapeSound(20);
  assert.equal(sounds.length,0);
});

test('Era changes bridge only the internal score and preserve an original track', () => {
  const sound = new AT.Audio(), cues = [];
  sound.ctx={currentTime:10};
  sound._canPlay = ()=>true;
  sound._wanted = true;
  sound._lead = (f,at,d,theme)=>cues.push(theme.name);
  sound._musicMode='own';
  sound.setEra(2);
  assert.deepEqual(cues,['egyptian','egyptian','egyptian']);
  sound._musicMode='original';
  sound._originalStatus='ready';
  sound._originalBuffer={};
  const original = {channel:'music',tag:'original'};
  sound._voices.add(original);
  sound._releaseVoice = ()=>assert.fail('original track interrupted');
  sound.setEra(3);
  sound._musicMode='off';
  sound.setEra(4);
  assert.equal(cues.length,3);
});
