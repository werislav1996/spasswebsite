'use strict';
window.createFlightBook=function({$,chapters,chapterFor,foes,onStart,onChange}){
  const key='ted.boarding.profile.2',dialog=$('logbook');
  const defaults={difficulty:1,sensitivity:100,focusSpeed:60,buttons:100,vibrate:false,music:65,fxLevel:92,dialogue:88};
  const data={prefs:{},best:[0,0,0],medals:[],slots:[],won:false,run:null,unlocked:[0,1],kit:[0,1],preferred:0,legacyBest:[]};
  let writable=true;
  function valid(c){
    return c&&Number.isInteger(c.stage)&&c.stage>=1&&c.stage<=6&&
      Number.isFinite(c.x)&&Number.isFinite(c.z)&&Number.isFinite(c.yaw)&&Number.isFinite(c.clock)&&
      c.story&&typeof c.story.route==='string'&&[0,1,2].includes(c.story.level)&&
      c.stats&&[0,1].includes(c.weapon)&&Array.isArray(c.health)&&c.health.length===foes.length&&
      c.health.every(Number.isFinite);
  }
  const gearId=n=>Number.isInteger(n)&&n>=0&&n<window.boardingGear.length;
  const isPair=pair=>Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&pair.every(gearId);
  function migrate(c){
    if(!valid(c))return null;
    // Keep the v1 save untouched. Old runs inside B7 or on board must not go back through locked doors.
    const beyond=c.stage>=5||c.story.gate;
    return {...c,gear:isPair(c.gear)?c.gear:[0,1],
      story:{legacySkip:!!beyond&&c.story.towerDone===undefined,towerDone:!!beyond,sorted:!!beyond,towerBonus:false,sortBonus:false,...c.story}};
  }
  try{
    const current=localStorage.getItem(key);
    const raw=JSON.parse(current||localStorage.getItem('ted.boarding.profile.1')||'null');
    if(raw){
      data.run=migrate(raw.run);
      if(Array.isArray(raw.unlocked))data.unlocked=[...new Set([0,1,...raw.unlocked.filter(gearId)])];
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
        if(current)data.best=times;else data.legacyBest=times;
      }
      if(Array.isArray(raw.legacyBest))data.legacyBest=raw.legacyBest.filter(Number.isFinite);
      data.won=raw.won===true;
      if(data.won&&!data.unlocked.includes(7))data.unlocked.push(7);
      for(const name in defaults){
        const value=raw.prefs?.[name];
        if(typeof defaults[name]===typeof value)data.prefs[name]=value;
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
  const size=()=>document.documentElement.style.setProperty('--size',Math.min(prefs.buttons/100,innerHeight<=390?1.05:1.15));
  for(const [key,value] of Object.entries(prefs)){
    const el=$(key);
    if(!el)continue;
    if(el.type==='checkbox')el.checked=value;
    else el.value=String(value);
    const update=()=>{
      prefs[key]=el.type==='checkbox'?el.checked:Number(el.value||0);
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
  $('done').onclick=()=>dialog.close();
  $('options').onclick=()=>{
    const best=data.best.map((t,i)=>t?levels[i]+' '+format(t):'').filter(Boolean);
    $('records').textContent=(best.length?'Bestzeiten   /   '+best.join(' · '):'Noch keine Bestzeit. Sammle drei goldene Pfoten und rette die Katze an Schalter 03.')+
      '\n'+(data.medals.length?'Auszeichnungen   /   '+data.medals.join('  ·  '):'Schliesse die Mission ab, um Kapitel freizuschalten.');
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
    prefs,
    hasChapter(i){return data.won&&(!i||!!data.slots[i]);},
    repeat(i){if(this.hasChapter(i))onStart(i?data.slots[i]:null,true);},
    current(){return data.run?chapterFor(data.run.stage,data.run.story):0;},
    get kit(){return data.kit.slice();},
    get preferred(){return data.preferred;},
    get unlocked(){return data.unlocked.slice();},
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
    clearRun(){data.run=null;resume.hidden=true;persist();},
    checkpoint(c,chapter){
      if(c.story.practice)return false;
      data.run=c;
      if(chapter>0)data.slots[chapter]=c;
      return persist();
    },
    finish(story,time,stats,bonus){
      if(story.practice)return 'Kapiteltraining';
      const award=name=>{if(!data.medals.includes(name))data.medals.push(name);};
      data.won=true;data.run=null;
      const level=story.level,record=!story.legacySkip&&story.towerDone&&story.sorted&&(!data.best[level]||time<data.best[level]);
      if(record)data.best[level]=time;
      if(!data.unlocked.includes(7))data.unlocked.push(7);
      award('Letzter Aufruf');
      if(story.towerBonus)award('Adlerauge');
      if(story.sortBonus)award('Gepäckprofi');
      if(story.rescued)award('Katzenretter');
      if(story.found===7)award('Goldpfote');
      if(!stats.retries)award('Direktflug');
      if(bonus)award('Stammgast');
      if(level===2)award('Veteran');
      if(story.route==='cafe')award('Crewmitglied');else award('Lounge-Gast');
      persist();
      const stars=1+Number(!stats.retries)+Number(story.rescued||story.found===7);
      return '★'.repeat(stars)+'☆'.repeat(3-stars)+'   /   '+levels[level]+(record?'   /   Bestzeit':'');
    }
  };
};
