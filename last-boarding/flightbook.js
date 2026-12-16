'use strict';
window.createFlightBook=function({$,chapters,foes,onStart,onChange}){
  const key='ted.boarding.profile.1',dialog=$('logbook');
  const defaults={difficulty:1,sensitivity:100,buttons:100,vibrate:false,music:65,fxLevel:92,dialogue:88};
  const data={prefs:{},best:[0,0,0],medals:[],slots:[],won:false,run:null};
  let writable=true;
  function valid(c){
    return c&&Number.isInteger(c.stage)&&c.stage>=1&&c.stage<=6&&
      Number.isFinite(c.x)&&Number.isFinite(c.z)&&Number.isFinite(c.yaw)&&Number.isFinite(c.clock)&&
      c.story&&typeof c.story.route==='string'&&[0,1,2].includes(c.story.level)&&
      c.stats&&[0,1].includes(c.weapon)&&Array.isArray(c.health)&&c.health.length===foes.length&&
      c.health.every(Number.isFinite);
  }
  try{
    const raw=JSON.parse(localStorage.getItem(key)||'null');
    if(raw){
      if(valid(raw.run))data.run=raw.run;
      if(Array.isArray(raw.slots))data.slots=raw.slots.slice(0,5).map(c=>valid(c)?c:null);
      if(Array.isArray(raw.medals))data.medals=raw.medals.filter(x=>typeof x==='string');
      if(Array.isArray(raw.best))data.best=data.best.map((v,i)=>Number.isFinite(raw.best[i])?raw.best[i]:0);
      data.won=raw.won===true;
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
    resume.textContent='Fortsetzen · '+chapters[[0,0,1,1,2,3,4][data.run.stage]];
    resume.onclick=()=>onStart(data.run,false);
  }
  $('done').onclick=()=>dialog.close();
  $('options').onclick=()=>{
    const best=data.best.map((t,i)=>t?levels[i]+' '+format(t):'').filter(Boolean);
    $('records').textContent=(best.length?'Bestzeiten   /   '+best.join(' · '):'Noch keine Bestzeit. Sammle drei goldene Pfoten und rette die Katze an Schalter 03.')+
      '\n'+(data.medals.length?'Auszeichnungen   /   '+data.medals.join('  ·  '):'Schliesse die Mission ab, um Kapitel freizuschalten.');
    $('chapters').replaceChildren();
    if(data.won)chapters.forEach((name,i)=>{
      if(i&&!data.slots[i])return;
      const b=document.createElement('button');b.textContent=(i+1)+' · '+name;
      b.onclick=()=>{dialog.close();onStart(i?data.slots[i]:null,i!==0);};
      $('chapters').append(b);
    });
    $('saveHint').textContent=writable?'Kontrollpunkte und Rekorde werden lokal gespeichert. Die Schwierigkeit gilt für neue Missionen. Kapitelwiederholungen zählen nicht als Bestzeit.':'Der Browser erlaubt gerade keine Speicherung. Dein Fortschritt gilt nur für diese Sitzung.';
    dialog.showModal();
  };
  return {
    prefs,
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
      const level=story.level,record=!data.best[level]||time<data.best[level];
      if(record)data.best[level]=time;
      award('Letzter Aufruf');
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
