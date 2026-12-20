import {lessons,lessonOrder,formations} from '../combat/training.js';
import {techniques} from '../combat/techniques.js';
import {routes} from '../combat/rules.js';

const prompts=[
  [],
  ['{grab} · Wache greifen','{target} · Gepäckschleuder wählen','{grab} · In die Schleuder werfen','Flug bis zur Tramtür verfolgen'],
  ['Wache vor dir halten','Noch warten. Die Wache holt aus.','Jetzt {dodge} · Zur Wache rollen'],
  ['{heavy} halten + {jump} antippen','{light} · In der Luft nachsetzen','{light} · Noch ein Lufttreffer','{heavy} · Sturzschlag'],
  ['{dodge} · Ohne Richtung rollen','Rolle begonnen. Kurz warten.','Jetzt {heavy} antippen','{heavy} loslassen'],
  ['{grab} · Wache greifen','{heavy} · Finisher auslösen']
];
const bindings={
  keys:{grab:'E',target:'Tab',dodge:'Leertaste',heavy:'K',light:'J',jump:'F',reset:'R',prev:'1',next:'2'},
  touch:{grab:'C',target:'Ziel',dodge:'D',heavy:'B',light:'A',jump:'Sprung',reset:'',prev:'',next:''},
  pad:{grab:'RB',target:'LB',dodge:'B',heavy:'Y',light:'X',jump:'A',reset:'↑',prev:'←',next:'→'}
};
export function drillPrompt(t,scheme){
  const k=bindings[scheme],messages=prompts[t.lesson];
  if(t.done)return 'Geschafft! Weiter zur nächsten Übung.';
  if(t.reason)return t.reason;
  if(t.goal){
    if(t.passed)return (k.reset||'Neu')+' · Zweiter Standort';
    if(t.blocked)return t.blocked;
    if(t.step===1)return k.target+' · '+t.goal.mountName+' wählen';
    if(t.step===2)return k.grab+' · Zur '+t.goal.mountName+' werfen';
    if(t.step===3)return t.flight?'Flug verfolgen':(k.reset||'Neu')+' · Neu aufstellen';
    return k.grab+' · Wache greifen';
  }
  return (messages[t.step]||'').replace(/\{(\w+)\}/g,(_,key)=>k[key]);
}
const write=(id,value)=>{
  const el=document.getElementById(id);
  if(el.textContent!==value)el.textContent=value;
};
export function drawTraining(g,view){
  const t=g.training;
  if(!t)return;
  const p=g.player,offers=document.getElementById('offers');
  const mode=navigator.getGamepads?.()?.[0]?'pad':document.body.classList.contains('touch')?'touch':'keys';
  const k=bindings[mode];
  if(!offers.querySelector('[data-drill="'+mode+'"]')||!!offers.querySelector('[data-key="formation"]')===!!t.lesson){
    const controls=[['challenge1',k.prev,'Zurück'],['boss',k.reset,'Neu'],['challenge2',k.next,'Weiter']];
    if(!t.lesson)controls.push(['formation',mode==='pad'?'↓':mode==='keys'?'T':'','Gruppe']);
    offers.innerHTML=controls.map(([key,prefix,name])=>'<button data-key="'+key+'" data-drill="'+mode+'">'+
      (prefix?prefix+' · ':'')+name+'</button>').join('');
  }
  if(t.goal){
    write('objective',lessons[t.lesson]+'  /  '+(t.round+1)+' von 2');
    write('assignment',t.done?'Übung geschafft':t.passed?'Winkel wechseln':t.goal.mountName);
    write('context',drillPrompt(t,mode));
    document.getElementById('progress').style.transform='scaleX('+((t.round+Number(!!t.passed))/2)+')';
    if(t.mark&&g.time<t.mark.until&&!g.held){
      const q=view.project(t.mark.station,2.35),mark=document.getElementById('mark');
      if(!q.behind){
        write('mark',t.mark.text+' ▼');
        mark.style.left='clamp(6.5em, '+q.x+'px, 100% - 6.5em)';
        const edge=innerHeight>innerWidth?'36%':'max(26%, 118px)';
        mark.style.top='clamp('+edge+', '+q.y+'px, 66%)';
      }
    }
  }else if(t.lesson){
    const n=prompts[t.lesson].length;
    write('objective',lessons[t.lesson]+'   /   '+Math.min(n,t.done?n:t.step+1)+' von '+n);
    write('assignment',t.done?'Übung geschafft':t.reason?'Noch einmal':'Übung '+lessonOrder.indexOf(t.lesson)+' von '+(lessons.length-1));
    write('context',drillPrompt(t,mode));
    document.getElementById('progress').style.transform='scaleX('+(t.done?1:t.step/n)+')';
  }else{
    write('objective',formations[t.form]+'  /  '+t.count+(t.count===1?' Wache':' Wachen'));
    const weapon=techniques[p.weapon],route=routes[g.hero][p.routeReady];
    if(g.held||g.chainChoice)return;
    if(mode==='pad'&&p.aerial)write('context','X · Luftserie   /   Y · Sturzschlag');
    else if(mode==='pad'&&g.context&&g.context!=='Greifen')write('context','RB · '+g.context);
    else if(route&&!g.held)write('context',k.heavy+' antippen · '+route.title);
    else if(!g.held&&!p.aerial&&p.state!=='route'&&(!g.context||g.context==='Greifen')){
      write('context',k.light+' '+k.heavy+'  /  '+k.light+' '+k.light+' '+k.heavy+'  /  '+k.dodge+' '+k.heavy);
    }
    if(weapon&&!g.enemies.some(e=>e.state==='windup')&&!document.getElementById('assignment').textContent.startsWith('Zuletzt'))
      write('assignment',weapon.chain+' / '+weapon.special);
  }
}
