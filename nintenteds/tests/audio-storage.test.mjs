// Node: node --test tests/audio-storage.test.mjs
// Browser: await (await import('./tests/audio-storage.test.mjs')).browserTest()
// Nur auf einem frischen Testursprung ausführen. Der Lauf legt lokale Probedaten an.
import {KEY, defaultState, validate, afterAbsence, save, load, addPhoto, photos, removePhoto,
  updatePhoto, exportGame, importGame, reset} from '../core/storage.js';
import {createAudio, soundNames} from '../core/audio.js';

if (typeof window === 'undefined') {
  const {test} = await import('node:test');
  const {default: assert} = await import('node:assert/strict');
  const {readFileSync} = await import('node:fs');

  test('Alle lokalen MP3-Quellen haben Nutzdaten', () => {
    const list = 'bird bite1 bite2 bite3 blob0 blob1 crunch drop0 drop1 drop2 katze_betteln katze_miau katze_schnurren mew mrr paper relay slide step0 step1 step2 switch water wood wood2';
    for (const file of list.split(' ')) {
      const bytes = readFileSync(new URL('../assets/audio/' + file + '.mp3', import.meta.url));
      assert.ok(bytes.byteLength >= 1024);
      assert.ok(bytes[0]===255 || bytes.toString('ascii',0,3)==='ID3');
    }
    assert.equal(soundNames.length, new Set(soundNames).size);
  });

  test('Audio bleibt bis zur Freigabe gesperrt und übersteht fehlendes Web Audio', async () => {
    const a = createAudio();
    assert.equal(a.play('trill'),false);
    a.update({purr:1});
    assert.equal(a.resume(),false);
    assert.equal(await a.unlock(),false);
    a.suspend();
    assert.equal(a.probe().state,'locked');
    assert.equal(a.mouth,0);
    assert.equal(a.micActive,false);
  });

  test('Besuche an mehreren Tagen, lange Pause, Uhr zurück', () => {
    const time = Date.UTC(2026,8,12);
    for (const trust of [0,20,40,60,80,100]) {
      const state = {...defaultState(time),trust};
      assert.deepEqual(afterAbsence(structuredClone(state),time-70000).needs,state.needs);
      const days = h => afterAbsence(structuredClone(state),time+h*3600000);
      assert.deepEqual(days(8),days(365*24));
      let s = state;
      for (let k=1;k<=31;k++) {
        s = afterAbsence(s,time+86400000*k);
        s.lastVisit = time+86400000*k;
        assert.equal(s.trust,trust);
        assert.ok(s.needs.hunger<=82 && s.needs.thirst<=80 && s.needs.social>=35);
      }
      assert.equal(s.visits,32);
    }
  });

  test('Sicherung, Migration, defektes JSON und Schreibfehler. Fremde Spielstände bleiben erhalten', () => {
    const items = new Map([['tedagotchi.save.v3','unverändert'],['catgpt.audio.v1','unverändert']]);
    globalThis.localStorage = {
      getItem: k => items.get(k) ?? null, setItem: (k,v) => items.set(k,v), removeItem: k => items.delete(k)
    };
    assert.equal(load().visits,1);
    const state = defaultState(17000000000);
    const old = JSON.stringify({version:1,needs:state.needs,items:['f01'],volumes:{music:0}});
    items.set('nintenteds.save.v1',old);
    const first = load();
    assert.equal(first.settings.volumes.music,0);
    assert.equal(first.litter,1);
    assert.equal(first.foodType,0);
    assert.deepEqual(first.unlocked,['f01']);
    assert.equal(save(first),true);
    const saved = items.get(KEY);
    first.coins = 400;
    first.foodType = 4;
    first.litter = .27;
    assert.equal(save(first),true);
    assert.equal(load().coins,400);
    assert.equal(load().foodType,4);
    assert.equal(load().litter,.27);
    assert.equal(items.get(KEY+'.backup'),saved);
    items.set(KEY,'{kaputt');
    assert.equal(load().coins,25);
    assert.equal(save(load()),true);
    assert.equal(items.get(KEY+'.damaged'),'{kaputt');
    assert.equal(items.get('nintenteds.save.v1'),old);
    assert.equal(items.get('catgpt.audio.v1'),'unverändert');
    assert.equal(items.get('tedagotchi.save.v3'),'unverändert');
    const previous = items.get(KEY);
    localStorage.setItem = () => { throw Error('QuotaExceededError'); };
    assert.equal(save(state),false);
    assert.equal(items.get(KEY),previous);
    delete globalThis.localStorage;
    assert.equal(save(state),false);
    assert.equal(load().visits,1);
  });

  test('Ungültige Werte, Eigentum, Einstellungen, Erinnerungen und Vorlieben', () => {
    const s = defaultState();
    s.coins = -2;
    s.foodType = 99;
    s.litter = -1;
    s.trust = 435;
    s.needs.energy = Infinity;
    s.settings.volumes.voice = 3;
    s.unlocked = ['f01','f01',13];
    s.layout = [{id:'f01',x:1,z:-1},{id:'f04',x:1,z:-1},{id:'f01',x:1,z:100}];
    s.preferences.toys[1] = 4;
    s.tricks[11] = 3;
    s.memories.push('Kraulen',{title:'Erster Besuch',date:170000000});
    s.scores = JSON.parse('{"__proto__":123,"Federjagd":7,"a":"falsch"}');
    const p = validate(s);
    assert.equal(p.trust,100);
    assert.equal(p.coins,0);
    assert.equal(p.foodType,5);
    assert.equal(p.litter,0);
    assert.equal(p.needs.energy,86);
    assert.equal(p.settings.volumes.voice,1);
    assert.deepEqual(p.layout,[s.layout[0]]);
    assert.deepEqual(p.unlocked,['f01',13]);
    assert.deepEqual(p.tricks,s.tricks);
    assert.deepEqual(p.scores,{'Federjagd':7});
    assert.deepEqual(p.preferences.toys,s.preferences.toys);
    assert.deepEqual(p.memories,s.memories);
    for (const bad of [null, [], {version:6}, {version:2,needs:{}}, {version:2,needs:{fake:1}}]) {
      assert.throws(() => validate(bad));
    }
  });
}

function check(ok, why) { if (!ok) throw new Error(why); }
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));

async function testAlbum() {
  check(!Object.keys(localStorage).some(k=>k.startsWith('nintenteds.')) && (await photos()).length===0,
    'Das Testprofil muss leer sein.');
  const canvas = document.createElement('canvas');
  canvas.width = 50;
  canvas.height = 30;
  const render = canvas.getContext('2d');
  render.fillStyle = '#dd8000';
  render.fillRect(0,0,32,22);
  const blob = await new Promise(ok=>canvas.toBlob(ok,'image/png'));
  const a = await addPhoto({room:0, activity:'Kraulen', blob});
  await updatePhoto({...a, favorite:true, title:'Ein Fest'});
  const b = await addPhoto({room:'Garten', activity:'Blätter', blob});
  check((await photos()).length===2,'Zwei lokale Fotos');
  await removePhoto(b.id);
  const s = defaultState();
  s.tricks[5]=7;
  s.unlocked.push('f07');
  s.layout.push({id:'f07',x:5,z:0});
  s.memories.push({title:'Freunde',at:Date.now()});
  s.settings.weather='Regen';
  check(save(s),'Spielstand anlegen');
  const file = await exportGame(s);
  await reset();
  check((await photos()).length===0 && !localStorage.getItem(KEY),'Zurücksetzen');
  const result = await importGame(file);
  check(result.tricks[5]===7 && load().settings.weather==='Regen' && result.layout[0].x===5,'Import Spielstand');
  const [p] = await photos();
  check(p.favorite && p.title==='Ein Fest' && p.blob.size===blob.size && p.id===a.id,'Album-Rückimport');
  const payload = JSON.parse(await file.text());
  payload.album[0].data = 'data:image/png;base64,AA==';
  payload.state.coins = 900;
  let threw = false;
  try { await importGame(new Blob([JSON.stringify(payload)])); } catch { threw = true; }
  check(threw && load().coins===s.coins && (await photos())[0].id===a.id,'Defekter Import ändert keine Nutzdaten');
  await reset();
  return file.size;
}

export async function browserTest() {
  check(location.hostname==='127.0.0.1' && location.search==='?nintenteds-audio-test','Nur im lokalen Testprofil ausführen.');
  const exportBytes = await testAlbum(), a = createAudio();
  check(!a.micActive && a.probe().state==='locked' && !a.play('greet'),'Audio vor der Interaktion');
  if (!globalThis.AudioContext && !globalThis.webkitAudioContext) {
    check(!await a.unlock(),'Ohne Web Audio bleibt der Mixer gesperrt');
    return {exportBytes,audio:'Web Audio in diesem Browser nicht verfügbar'};
  }
  check(await a.unlock(),'Audio freigeben');
  await a.unlock();
  let peak = 0, maxActive = 0, maxMouth = 0, loud = 0;
  const observe = async (ms, opts) => {
    let rms=0, count=0;
    const until=performance.now()+ms;
    while (performance.now()<until) {
      a.update(opts);
      const q=a.probe();
      peak=Math.max(peak,q.peak);
      maxActive=Math.max(maxActive,q.active);
      maxMouth=Math.max(maxMouth,a.mouth);
      rms+=q.rms;
      count++;
      await sleep(25);
    }
    return rms/count;
  };
  a.setVolumes({ambience:0,music:0,voice:0,purr:1});
  const close = await observe(1900,{distance:.68,purr:1,breath:.83});
  const far = await observe(1200,{distance:6,catRoom:1,room:0,purr:1});
  check(close>.002 && close>far*2,'Schnurren und Raumdämpfung');
  a.setVolumes({master:0});
  await observe(510,{purr:1});
  const silent = await observe(220,{purr:1});
  check(silent<.000005,'Stumm');
  a.setVolumes({master:1,voice:1,music:.33,ambience:.35});
  check(a.play('greet') && !a.play('greet'),'Keine doppelte Stimme');
  const meow = await observe(1000,{purr:0,music:'menu'});
  check(maxMouth>.12 && !a.mouth && meow>.002,'Synchroner Kiefer');
  await a.suspend();
  check(a.probe().state==='suspended' && !a.play('ball'),'Pause');
  await a.resume();
  // Sichtbarkeitsereignisse können ohne Wartezeit direkt aufeinander folgen.
  for (let i=0;i<6;i++) {
    const hidden=a.suspend(), shown=a.resume();
    await Promise.all([hidden,shown]);
    check(a.probe().state==='running','Rasche Rückkehr in den Tab');
  }
  await observe(190,{breath:.08,distance:.7,pan:-.94,purr:1});
  const before=a.probe().breaths;
  await observe(540,{breath:.66,distance:.7,pan:-.94,purr:1});
  const left=a.probe();
  check(left.breaths===before+1,'Exakt ein Geräusch pro Einatmung');
  check(left.stereo[0]>left.stereo[1]*1.7,'Stereoposition links');
  await observe(460,{breath:.84,distance:.7,pan:.94,purr:1});
  const right=a.probe();
  check(right.breaths===left.breaths && right.stereo[1]>right.stereo[0]*1.7,'Stereoposition rechts, kein doppelter Atemzug');
  const modes = ['menu','morning','afternoon','play','garden','evening','sleep','album'];
  let i=0;
  for (const name of soundNames) {
    let attempts = 0;
    while (!a.play(name) && attempts++<28) await observe(95,{music:modes[i%8]});
    check(attempts<=28,'Klang blieb gesperrt '+name);
    await observe(117,{music:modes[i%8],room:i%6,weather:'Regen'});
    i++;
  }
  for (const surface of ['wood','tile','carpet','grass','sofa','pillow']) {
    a.play('step',{surface});
    a.play('land',{surface});
    await observe(210,{room:5,music:'garden',hour:8,weather:'Sonne'});
  }
  const media = navigator.mediaDevices;
  if (media && globalThis.AudioContext) {
    const g = new AudioContext(), source = g.createOscillator(), gain = g.createGain(), track = g.createMediaStreamDestination();
    source.connect(gain).connect(track);
    gain.gain.value = 0;
    source.start();
    const original=media.getUserMedia;
    try {
      media.getUserMedia=async()=>track.stream;
      check(await a.startMic(()=>loud++),'Synthetische Mikrofonspur');
      await observe(750,{});
      gain.gain.value = .37;
      await observe(600,{});
      check(loud===1,'Pegelreaktion');
      a.stopMic();
      check(!a.micActive && track.stream.getAudioTracks()[0].readyState==='ended','Mikrofon freigeben');
    } finally { media.getUserMedia=original; await g.close(); }
  }
  const q=a.probe();
  check(q.failed===0 && maxActive<=24 && peak<.90,'Pegel, Stimmen- und Fehlergrenzen');
  await a.dispose();
  return {exportBytes,close,far,silent,meow,peak,maxActive,maxMouth,loud,breaths:q.breaths,stereoL:left.stereo,stereoR:right.stereo,decoded:q.decoded,failed:q.failed,events:soundNames.length};
}
