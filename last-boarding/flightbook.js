'use strict';
// Visual feedback is independent of the world detail tier and the sound bus.
// Resolve protection at use time, without overwriting the player's choices.
const weaponDefaults={weaponFX:2,flame:true,light:true,smoke:true,cases:true,marks:true,particles:true,
  weaponKick:true,cameraKick:true,softFlash:false,weaponMotion:100};
function weaponPreference(key,value,fallback){
  if(key==='weaponFX')return Number.isInteger(value)&&value>=0&&value<=3?value:fallback;
  if(key==='weaponMotion'||key==='cameraMotion'){
    return Number.isFinite(value)?Math.max(0,Math.min(100,value)):fallback;
  }
  return typeof value===typeof fallback?value:fallback;
}
window.boardingWeaponFX=function(prefs={},calm=false){
  const selected=weaponPreference('weaponFX',prefs.weaponFX,2);
  const level=calm?Math.min(1,selected):selected;
  const on=key=>level>0&&prefs[key]!==false;
  const softFlash=calm||prefs.softFlash===true;
  return {
    level,calm,softFlash,flame:!softFlash&&on('flame'),light:!softFlash&&on('light'),
    smoke:on('smoke'),cases:on('cases'),marks:on('marks'),particles:on('particles'),
    weaponKick:on('weaponKick')&&!calm,cameraKick:on('cameraKick')&&!calm,
    weaponMotion:calm?0:weaponPreference('weaponMotion',prefs.weaponMotion,100)/100,
    cameraMotion:calm?0:weaponPreference('cameraMotion',prefs.cameraMotion,70)/100
  };
};
window.createFlightBook=function({$,chapters,chapterFor,foes,onStart,onChange}){
  const key='ted.boarding.profile.2',dialog=$('logbook');
  const defaults={...weaponDefaults,leftHanded:false,showFPS:false,touchAlpha:75,cameraMotion:70,immersive:false,keepTask:false,dynamicStick:false,difficulty:1,sensitivity:100,focusSpeed:60,buttons:100,vibrate:false,music:65,fxLevel:92,dialogue:88};
  const issued=window.boardingKit?.available||[0,1];
  const data={revision:6,trial:null,trialBest:[0,0,0],combined:[],career:{wins:0,seconds:0,rescues:0,finds:0,oldTimes:[],finish:0},prefs:{},best:[0,0,0],medals:[],slots:[],won:false,run:null,unlocked:[...issued],mods:[],presets:[null,null,null],kit:[0,1],preferred:0,legacyBest:[]};
  let writable=true;
  function validEvent(c){
    const s=c.story;
    if(s.reel&&!((s.reel==='alarm'&&c.stage===2)||(s.reel==='pursuit'&&c.stage===4&&!s.sector)||
      (s.reel==='lift'&&s.sector==='tower')||(s.reel==='decoy'&&s.sector==='hall')||
      (c.stage===6&&(s.reel==='boarding'||s.reel==='challenge'))))return false;
    return !s.ride?.active||s.sector==='apron'&&s.beat===1&&
      ['start','fromX','fromZ','elapsed','x','z','yaw','motor'].every(k=>Number.isFinite(s.ride[k]));
  }
  function valid(c){
    return c&&Number.isInteger(c.stage)&&c.stage>=1&&c.stage<=6&&
      Number.isFinite(c.x)&&Number.isFinite(c.z)&&Number.isFinite(c.yaw)&&Number.isFinite(c.clock)&&
      c.story&&validEvent(c)&&typeof c.story.route==='string'&&[0,1,2].includes(c.story.level)&&
      c.stats&&[0,1].includes(c.weapon)&&Array.isArray(c.health)&&(c.health.length===foes.length||(foes.length>c.health.length&&[15,22,32].includes(c.health.length)))&&
      (!c.story.sector||c.stage===4&&window.boardingOperation?.valid(c.story)&&window.boardingOperation.open(c.story.sector,c.x,c.z))&&
      c.health.every(Number.isFinite);
  }
  const gearId=n=>Number.isInteger(n)&&n>=0&&n<window.boardingGear.length;
  const isPair=pair=>Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&pair.every(gearId);
  // Only field slots can contain two distinct versions of one model.
  function fieldPair(c){
    if(isPair(c.gear))return true;
    const ids=c.gear,mods=c.fieldMods,kit=window.boardingKit;
    return Array.isArray(ids)&&ids.length===2&&ids.every(gearId)&&Array.isArray(mods)&&mods.length===2&&
      mods.every(m=>m&&['iron','dot','holo','acog'].includes(m.optic))&&
      !kit.same(kit.normalize(ids[0],mods[0]),kit.normalize(ids[1],mods[1]));
  }
  function skins(){
    const result=['stock','night'];
    if(data.won||data.career.finds)result.push('sand');
    if(data.won)result.push('aurora');
    return result;
  }
  function options(id,record){
    const clean=window.boardingKit.normalize(id,record);
    if(clean.skin&&!skins().includes(clean.skin))delete clean.skin;
    return clean;
  }
  // A preset is a snapshot of its two models, independent of later changes to the workshop.
  function preset(record){
    if(!record||typeof record.name!=='string'||!isPair(record.kit)||
      !record.kit.every(id=>data.unlocked.includes(id))||!Array.isArray(record.mods)||
      record.mods.length!==2||![0,1].includes(record.preferred))return null;
    const name=record.name.trim().replace(/\s+/g,' ').slice(0,22);
    return name?{name,kit:record.kit.slice(),preferred:record.preferred,
      mods:record.kit.map((id,i)=>options(id,record.mods[i]))}:null;
  }
  function migrate(c){
    if(!valid(c))return null;
    // Keep the v1 save untouched. Old runs inside B7 or on board must not go back through locked doors.
    const beyond=c.stage>=5||c.story.gate;
    const health=c.health.concat(foes.slice(c.health.length).map(f=>f.maxHp));
    return {...c,health,gear:fieldPair(c)?c.gear:[0,1],
      fieldMods:fieldPair(c)&&Array.isArray(c.fieldMods)&&c.fieldMods.length===2?
        c.gear.map((id,i)=>window.boardingKit.normalize(id,c.fieldMods[i])):undefined,
      story:{legacySkip:!!beyond&&c.story.towerDone===undefined,towerDone:!!beyond,sorted:!!beyond,towerBonus:false,sortBonus:false,...c.story}};
  }
  try{
    const current=localStorage.getItem(key);
    const raw=JSON.parse(current||localStorage.getItem('ted.boarding.profile.1')||'null');
    if(raw){
      const a=raw.career;
      if(a){
        for(const name of ['wins','seconds','rescues','finds','finish'])
          if(Number.isFinite(a[name])&&a[name]>=0)data.career[name]=a[name];
        if(Array.isArray(a.oldTimes))data.career.oldTimes=a.oldTimes.filter(Number.isFinite);
      }
      data.run=migrate(raw.run);
      data.trial=migrate(raw.trial);
      if(data.run?.story.race){data.trial=data.run;data.run=null;}
      if(data.trial&&!data.trial.story.race)data.trial=null;
      if(data.run&&!(raw.revision>=4)&&data.run.stage>=4)data.run.story.legacySkip=true;
      if(Array.isArray(raw.unlocked))data.unlocked=[...new Set([...issued,...raw.unlocked.filter(gearId)])];
      data.won=raw.won===true;
      if(data.won&&!data.unlocked.includes(7))data.unlocked.push(7);
      if(Array.isArray(raw.presets)&&window.boardingKit)data.presets=data.presets.map((_,i)=>preset(raw.presets[i]));
      if(Array.isArray(raw.mods)&&window.boardingKit){
        data.mods=raw.mods.slice(0,window.boardingGear.length).map((v,id)=>options(id,v));
      }
      if(isPair(raw.kit)&&raw.kit.every(n=>data.unlocked.includes(n)))data.kit=raw.kit.slice();
      if(raw.preferred===1)data.preferred=1;
      if(Array.isArray(raw.slots)){
        for(const old of raw.slots){
          const slot=migrate(old);
          if(slot)data.slots[chapterFor(slot.stage,slot.story)]=slot;
        }
      }
      if(Array.isArray(raw.medals))data.medals=raw.medals.filter(x=>typeof x==='string');
      if(Array.isArray(raw.best)){
        const times=data.best.map((v,i)=>Number.isFinite(raw.best[i])?raw.best[i]:0);
        if(!current)data.legacyBest=times;
        else if(raw.revision>=5)data.best=times;
        else if(raw.revision===4)data.combined=times;
        else data.career.oldTimes=times;
      }
      for(const key of ['trialBest','combined']){
        if(Array.isArray(raw[key]))data[key]=[0,1,2].map(i=>Number.isFinite(raw[key][i])&&raw[key][i]>0?raw[key][i]:0);
      }
      if(Array.isArray(raw.legacyBest))data.legacyBest=raw.legacyBest.filter(Number.isFinite);
      for(const name in defaults){
        const value=raw.prefs?.[name];
        data.prefs[name]=weaponPreference(name,value,defaults[name]);
      }
    }
  }catch{}
  const prefs=data.prefs={...defaults,...data.prefs};
  const persist=()=>{
    try{localStorage.setItem(key,JSON.stringify(data));writable=true;}catch{writable=false;}
    return writable;
  };
  const levels=['Entspannt','Normal','Veteran'];
  const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const size=()=>{
    const css=document.documentElement.style;
    css.setProperty('--size',Math.min(prefs.buttons/100,innerHeight<=390?1.05:1.15));
    css.setProperty('--touch-alpha',Math.max(.35,Math.min(1,prefs.touchAlpha/100)));
    document.body.classList.toggle('keep-task',prefs.keepTask);
  };
  for(const [key,value] of Object.entries(prefs)){
    const el=$(key);
    if(!el)continue;
    if(el.type==='checkbox')el.checked=value;
    else el.value=String(value);
    const update=()=>{
      const value=el.type==='checkbox'?el.checked:el.value===''?undefined:Number(el.value);
      prefs[key]=weaponPreference(key,value,defaults[key]);
      if(el.type==='range')el.nextElementSibling.textContent=el.value+'%';
    };
    update();
    el.oninput=()=>{update();size();onChange();};
    el.onchange=()=>{update();size();onChange();persist();};
  }
  size();window.addEventListener('resize',size);
  const resume=$('resumeRun');
  resume.hidden=!data.run;
  if(data.run){
    resume.textContent='Fortsetzen · '+chapters[chapterFor(data.run.stage,data.run.story)];
    resume.onclick=()=>onStart(data.run,false);
  }
  $('saveCopy').onclick=()=>{
    const file=new Blob([JSON.stringify({game:'last-boarding',profile:data})],{type:'application/json'});
    const link=document.createElement('a');link.href=URL.createObjectURL(file);
    link.download='last-boarding-'+new Date().toISOString().slice(0,10)+'.json';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    $('copyStatus').textContent='Die Kopie enthält Kontrollpunkte, Rekorde, Freischaltungen und Ausrüstungsprofile.';
  };
  $('loadCopy').onclick=()=>$('saveFile').click();
  $('saveFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try{
      if(file.size>524288)throw Error();
      const {game,profile:v}=JSON.parse(await file.text());
      if(game!=='last-boarding'||![5,6].includes(v?.revision)||!Array.isArray(v.slots)||v.slots.length>chapters.length||
        !Array.isArray(v.unlocked)||!v.unlocked.every(gearId)||!isPair(v.kit)||
        ![v.best,v.trialBest].every(times=>Array.isArray(times)&&times.length===3&&times.every(Number.isFinite))||
        !Array.isArray(v.medals)||!v.medals.every(x=>typeof x==='string')||!v.career||!v.prefs||
        v.run?.story?.race||v.trial&&!v.trial.story?.race)throw Error();
      for(const c of [v.run,v.trial,...v.slots]){
        if(c==null)continue;
        if(!valid(c)||!fieldPair(c)||Math.abs(c.x)>60||(!c.story.sector&&Math.abs(c.z)>80)||c.clock<0||
           !['','lounge','cafe','shop'].includes(c.story.route)||!['retries','shots','hits'].every(k=>Number.isFinite(c.stats[k])))throw Error();
      }
      if(!confirm('Beide lokalen Spielstände, Rekorde und Einstellungen durch diese Kopie ersetzen?'))return;
      localStorage.setItem(key,JSON.stringify(v));location.reload();
    }catch{$('copyStatus').textContent='Die Kopie konnte nicht geladen werden. Dein bisheriger Spielstand bleibt erhalten.';}
  };
  function raceMenu(){
    const c=data.trial;
    $('raceResume').hidden=!c;
    if(c)$('raceResume').textContent='Fortsetzen · '+chapters[chapterFor(c.stage,c.story)];
    $('raceGo').textContent=c?'Zeitrennen neu starten':'Zeitrennen starten →';
    $('raceRecords').textContent='Zeitrennen   /   '+(data.trialBest.map((v,i)=>v?levels[i]+' '+format(v):'').filter(Boolean).join(' · ')||'Noch kein Rekord');
  }
  $('raceResume').onclick=()=>{if(data.trial){$('timeTrial').close();onStart(data.trial,false);}};
  raceMenu();
  $('done').onclick=()=>dialog.close();
  $('options').onclick=()=>{
    const best=data.best.map((t,i)=>t?levels[i]+' '+format(t):'').filter(Boolean);
    $('records').textContent=(best.length?'Kampagne   /   '+best.join(' · '):'Noch keine Bestzeit. Sammle sechs goldene Pfoten und rette die Katze an Schalter 03.')+
      '\n'+(data.medals.length?'Auszeichnungen   /   '+data.medals.join('  ·  '):'Schliesse die Mission ab, um Kapitel freizuschalten.');
    raceMenu();
    $('records').textContent+='\n'+$('raceRecords').textContent;
    if(data.combined.some(v=>v>0))$('records').textContent+='\nArchiv 4.0 (beide Modi)   /   '+data.combined.map((v,i)=>v?levels[i]+' '+format(v):'').filter(Boolean).join(' · ');
    if(data.career.oldTimes.some(v=>v>0))$('records').textContent+='\nArchiv 3.0   /   '+format(Math.min(...data.career.oldTimes.filter(v=>v>0)));
    const oldTimes=data.legacyBest.filter(t=>t>0);
    if(oldTimes.length)$('records').textContent+='\nArchiv 1.1   /   '+format(Math.min(...oldTimes));
    $('records').textContent+='\nAusrüstung   /   '+data.unlocked.length+' von '+window.boardingGear.length+' freigeschaltet';
    $('chapters').replaceChildren();
    if(data.won)chapters.forEach((name,i)=>{
      if(i&&!data.slots[i])return;
      const b=document.createElement('button');b.textContent=(i+1)+' · '+name;
      b.onclick=()=>{dialog.close();onStart(i?data.slots[i]:null,true);};
      $('chapters').append(b);
    });
    $('saveHint').textContent=writable?'Kontrollpunkte und Rekorde werden lokal gespeichert. Die Schwierigkeit gilt für neue Missionen. Kapitelwiederholungen zählen nicht als Bestzeit.':'Der Browser erlaubt gerade keine Speicherung. Dein Fortschritt gilt nur für diese Sitzung.';
    dialog.showModal();
  };
  return {
    prefs,raceMenu,
    record(level,race){return (race?data.trialBest:data.best)[level]||0;},
    hasChapter(i){return data.won&&(!i||!!data.slots[i]);},
    repeat(i){if(this.hasChapter(i))onStart(i?data.slots[i]:null,true);},
    current(){return data.run?chapterFor(data.run.stage,data.run.story):0;},
    profile(){
      const chapter=data.run?chapterFor(data.run.stage,data.run.story):0;
      return {...data.career,won:data.won,medals:data.medals.slice(),best:data.best.slice(),
        progress:data.won?100:Math.floor(chapter/chapters.length*100),chapter};
    },
    flag(i){
      if(!(data.career.finds&(1<<i))){data.career.finds|=1<<i;persist();}
    },
    paint(i){data.career.finish=i;persist();},
    get kit(){return data.kit.slice();},
    get preferred(){return data.preferred;},
    get unlocked(){return data.unlocked.slice();},
    get skins(){return skins();},
    get presets(){return data.presets.map(preset);},
    savePreset(index,record){
      if(![0,1,2].includes(index))return false;
      const copy=preset(record);
      if(!copy)return false;
      data.presets[index]=copy;
      return persist();
    },
    getMods(id){return options(id,data.mods[id]);},
    saveMods(id,record){
      if(!data.unlocked.includes(id))return;
      data.mods[id]=options(id,record);persist();
    },
    setKit(pair,slot){
      if(!isPair(pair)||!pair.every(id=>data.unlocked.includes(id)))return;
      data.kit=pair.slice();data.preferred=slot;persist();
    },
    unlock(...ids){
      const before=data.unlocked.length;
      for(const id of ids)if(gearId(id)&&!data.unlocked.includes(id))data.unlocked.push(id);
      if(before===data.unlocked.length)return false;
      persist();return true;
    },
    clearRun(race){if(race)data.trial=null;else{data.run=null;resume.hidden=true;}persist();},
    checkpoint(c,chapter){
      if(c.story.practice)return false;
      if(c.story.race){data.trial=c;return persist();}
      data.run=c;
      if(chapter>0)data.slots[chapter]=c;
      return persist();
    },
    finish(story,time,stats,bonus){
      if(story.practice)return 'Kapiteltraining';
      const award=name=>{if(!data.medals.includes(name))data.medals.push(name);};
      if(story.race)data.trial=null;else{data.won=true;data.run=null;}
      const best=story.race?data.trialBest:data.best;
      const level=story.level,record=!story.legacySkip&&story.towerDone&&story.sorted&&(!best[level]||time<best[level]);
      if(record)best[level]=time;
      if(!data.unlocked.includes(7))data.unlocked.push(7);
      award('Letzter Aufruf');
      if(story.towerBonus)award('Adlerauge');
      if(story.sortBonus)award('Gepäckprofi');
      if(story.rescued)award('Katzenretter');
      if((story.found&7)===7)award('Goldpfote');
      if(story.found===63)award('Spürnase');
      data.career.wins++;data.career.seconds+=Math.round(time);
      data.career.finds|=story.found;
      if(story.rescued)data.career.rescues++;
      if(!story.race&&!story.legacySkip&&time<=360)award('Expressflug');
      if(story.race&&!story.legacySkip&&time<=360)award('Gegen die Uhr');
      if(story.towerBonus&&story.sortBonus)award('Erste Klasse');
      if(!stats.retries)award('Direktflug');
      if(bonus)award('Stammgast');
      if(level===2)award('Veteran');
      if(story.route==='cafe')award('Crewmitglied');
      if(story.route==='lounge'||(story.found&2))award('Lounge-Gast');
      persist();
      const stars=1+Number(!stats.retries)+Number(story.rescued||story.found===63);
      return '★'.repeat(stars)+'☆'.repeat(3-stars)+'   /   '+levels[level]+(record?'   /   Bestzeit':'');
    }
  };
};
