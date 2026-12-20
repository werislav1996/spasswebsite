import {directions} from './signs.js';
import {routes} from '../combat/rules.js';
import {variants} from '../combat/foeMoves.js';
import {heroes,weapons,ranks,titles} from '../combat/game.js';
import {levels} from '../levels/data.js';
const $=id=>document.getElementById(id);
const num=n=>Math.round(n).toLocaleString('de-CH');
const print=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
const fill=(id,f)=>$(id).style.transform='scaleX('+Math.max(0,Math.min(1,f))+')';
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const words=['KRAAASH','WHAM','KLANG','BOOM','KRONK','SPLAT','RUMMS','SCHEPPER'];
export class HUD{
 constructor(view,s){this.view=view;this.s=s;this.timers={};this.n=0}
 init(g){
  for(const k of ['bang','breakdown','banner','caption','offers','warnings','boss','assignment','mark','ko'])$(k).replaceChildren();
  this.offerKey='';this.timers={};this.hinted=false;this.helpUntil=0;this.lastRoute='';this.routeUntil=0;
 }
 say(id,text,duration=1.4){print(id,text);this.timers[id]=duration}
 event(type,d,g){
  if(['district','machineFinish','coverBreak','technique','chainChoice'].includes(type)){
   const word=type==='chainChoice'?'Richtung halten für Kontakt 4':type==='coverBreak'?d.name+' durchbrochen!':d.name;
   if(word&&type==='district'&&g.roomPrint?.start===g.time&&g.roomPrint.kill)
    this.say('banner',g.roomPrint.name+' · '+word,1.65);
   else if(word)this.say('banner',word,type==='district'?1.7:1);
  }
  if(type==='tell'&&d.ambush&&d.cue)this.say('banner',d.cue,1);
  if(type==='roomHit'){
   const text=(d.combo?'Doppelt! ':d.kill?'K. o. · ':'')+d.name;
   this.say('banner',text,d.combo?1.65:1.08);
   this.view.rig.shake=Math.max(this.view.rig.shake,d.kill?.2:.11);
   if(d.kill||d.combo)this.view.effects?.burst({...d,special:true,heavy:true},this.s,g.level);
  }
  if(type==='trap'&&d.slot!=null)return;
  if(type==='trap'||type==='finisher'){
   this.view.rig.shake=Math.max(this.view.rig.shake,.18);
   if(type==='finisher'||!g.training?.goal)
    this.say('banner',type==='finisher'?d.name+'!':(d.chain>1?d.chain+'er-Kette · ':'Volltreffer · ')+(d.mountName||d.name),1.15);
   this.view.effects?.burst({...d,special:true,heavy:true},this.s,g.level);
  }
  if(type==='hazard')this.say('banner','Achtung! '+d.name,1.35);
  if(type==='route'){
   this.lastRoute=d.name;this.routeUntil=g.time+1.38;
   if(g.mode!=='sandbox'&&!g.boss?.variant)this.say('banner',d.name,.72);
  }
  if(type==='airchain')this.say('banner','Luftserie × '+d.count,.68);
  if(type==='branch')this.say('banner',d.branch==='power'?'Kraftschluss!':'Eilfolge!',.79);
  if(type==='bossWin')this.say('ko',['Entwertet!','Eingestampft!','Abgeschleppt!','Ausverkauft!','Ausgelacht!','Weggesperrt!','Abgefüllt!','Abgewählt!'][g.level],2.3);
  if(type==='hit'){
   if(d.blocked){this.say('bang','KLANG',.22);$('bang').style.left='50%';$('bang').style.top='45%';$('bang').style.color='#fff';return;}
   this.view.rig.shake=Math.max(this.view.rig.shake,d.heavy?.155:.065);
   this.view.effects?.burst(d,this.s,g.level);
   
   const q=this.view.project(d,.56);
   if(!this.s.flashes&&!this.s.reduced)this.view.impact?.fire(q,d.special?1:d.heavy?.84:.41);
   if(!q.behind && (!this.timers.bang||d.heavy)){
    this.say('bang',words[this.n++%words.length],d.heavy?.43:.27);
    $('bang').style.left=Math.max(15,Math.min(85,100*q.x/innerWidth+10))+'%';
    $('bang').style.top=Math.max(32,Math.min(69,100*q.y/innerHeight))+'%';
    $('bang').style.color=d.heavy?'#ff1010':'#fff';
   }
  }
  if(type==='breakdown')this.say('breakdown','Grundwert  '+num(d.base)+'\nUmgebung  '+num(d.environment)+'\nKreativität  '+num(d.creativity)+'\nFaktor  × '+d.multiplier+'\nGesamt  '+num(d.total),2.5);
  if(type==='unlock')this.say('banner','Offen! '+d.name);
  if(type==='special')this.say('banner',heroes[g.hero].special,.93);
  if(type==='counter'||type==='perfect')this.say('banner',type==='counter'?'Konter!':'Perfekt!',.65);
  if(type==='secret')this.say('banner','Geheimakte gefunden!');
  if(type==='medal')this.say('banner',['Noch keine Medaille','Bronze!','Silber!','Gold!'][d.medal]+' · '+d.points);
  if(type==='phase')this.say('banner','Phase '+d.phase);
  if(type==='wave')this.say('banner','Welle '+d.wave);
 }
 draw(g,dt){
  for(const id in this.timers)if((this.timers[id]-=dt)<=0){print(id,'');delete this.timers[id]}
  const p=g.player,c=g.challenge,b=g.boss,level=levels[g.level],t=level.thresholds[g.unlocked];
  print('name',heroes[g.hero].name+'   '+Math.ceil(p.hp)+' / '+p.maxHp);
  fill('life',p.hp/p.maxHp);fill('power',p.energy/100);
  $('super').classList.toggle('ready',p.energy>=100);
  print('tool',p.weapon<0?(p.energy>=100?'Spezial bereit':heroes[g.hero].special+' '+Math.floor(p.energy)+'%'):weapons[p.weapon].name+' · '+p.durability);
  print('rank',ranks[g.rank]);$('rank').classList.toggle('long',g.rank>=5);print('score',num(g.score));print('combo',g.combo?g.combo+' Treffer  ×'+g.multiplier:titles[g.rank]);
  let task=g.mode==='story'?(t?'Ziel '+num(t)+' P.':'Boss verfügbar'):g.mode==='sandbox'?'Training':g.mode==='time'?'Zeitangriff':'Welle '+g.wave+(g.waveName?' · '+g.waveName:'');
  if(c)task=c.name+' · '+c.points+' / '+(c.targets.find(n=>n>c.points)||c.targets[2]);
  if(b)task=b.name+' · Phase '+b.phase;
  if(g.mode==='rush'&&b)task='0'+(g.level+1)+' / '+task;
  print('objective',task+'   /   '+clock(c?.remaining??g.remaining??g.time));
  fill('progress',b?b.hp/b.maxHp:c?c.remaining/c.time:t?g.score/t:g.remaining!=null?g.remaining/120:1);
  $('progress').parentElement.style.height=b?'.65em':'.23em';
  print('boss',b?(b.state==='windup'?'Achtung! '+(b.cue||b.pattern||'Angriff'):b.exposed>0?'Schwachstelle offen!':''):'');
  const foe=!b&&!c?g.enemies.find(a=>a.hp>0&&a.variant&&a.state==='windup'):null;
  if(foe)print('boss',foe.cue||variants[foe.type].cue);
  const objective=g.objective;
  print('assignment',objective&&!b&&!c?(objective.done?'Auftrag erfüllt':objective.label+' '+objective.progress+'/'+objective.goal+' oder '+objective.kills+'/'+objective.limit+' K. o.'):'');
  if(g.mode==='sandbox')print('assignment',this.routeUntil>g.time?'Zuletzt · '+this.lastRoute:
    foe?'':g.config.foeMode==='alternate'?variants[g.config.enemy??0].name:'Einzelziel · Gruppe · Rolle');
  const fourth=g.chainChoice;
  const pin=!fourth&&!g.held&&!c&&g.roomPin;
  const target=fourth?fourth.target:pin||(g.held&&p.state!=='finisher'&&g.throwAim);
  if(target){
   const q=this.view.project(target,2.26);
   const marked=fourth?'4 · '+(target.mountName||target.name||'Gerät'):pin?(pin.active?pin.name+' · '+Math.round(Math.hypot(p.x-pin.x,p.z-pin.z))+' m':'Fahrphase abwarten'):g.context;
   print('mark',q.behind?'Ziel hinter dir':marked+' ▼');
   $('mark').style.left=Math.max(13,Math.min(87,q.behind?50:q.x/innerWidth*100))+'%';
   $('mark').style.top=Math.max(26,Math.min(68,q.behind?63:q.y/innerHeight*100))+'%';
  }else print('mark','');
  const name=g.context||'Greifen',mobile=document.body.classList.contains('touch');
  print('verb',g.held?'Wurf':name==='Greifen'?'Griff':name==='Werfen'?'Wurf':'Aktion');
  const cast=g.throwAim?'Wurf':'Freier Wurf';
  const carry=mobile?'C · '+cast+'  /  Ziel  /  B · Finisher':g.padActive?'RB · '+cast+'  /  LB · Ziel  /  Y · Finisher':'E · '+cast+'  /  Tab · Ziel  /  K · Finisher';
  print('context',c?c.goal:g.held?(p.state==='finisher'?'Finisher':carry):p.aerial?(mobile?'A · Luftserie   /   B · Sturz':'J · Luftserie   /   K · Sturzschlag'):(mobile?'C':'E')+' · '+name+(p.energy>=100&&!mobile?'     Q · Spezial':''));
  if(!g.held&&!c&&!p.aerial){
   const route=routes[g.hero][p.routeReady];
   if(g.mode==='sandbox'){
    if(route)print('context',(mobile?'B':'K')+' antippen · '+route.title);
    else if(p.state==='route')print('context',p.move.title);
    else if(!g.context||g.context==='Greifen')print('context',mobile?'A B  /  A A B  /  D B':'J K  /  J J K  /  Leertaste K');
   }else if(g.mode==='story'&&g.level===0&&route&&!this.hinted&&p.routeReady==='single'){
    this.hinted=true;print('context',(mobile?'B':'K')+' kurz drücken · '+route.title);this.helpUntil=g.time+.8;
   }else if(this.helpUntil>g.time&&p.state!=='route'&&p.routeReady)print('context',(mobile?'B':'K')+' kurz drücken · '+route.title);
  }
  if(g.roomLink&&!g.held&&!c)print('context',(mobile?'C':g.padActive?'RB':'E')+' · '+g.context);
  if(fourth)print('context',fourth.target?'Richtung halten für Kontakt 4 · Loslassen zum Beenden':'Kein viertes Ziel frei');
  directions(this,g);
  const key=g.mode==='story'&&!c&&!b?(g.bossReady?5:Math.min(g.unlocked,4)):0;
  if(key!==this.offerKey){
   this.offerKey=key;
   $('offers').innerHTML=[[2,'challenge1','1 · '+g.trials[0].name],[4,'challenge2','2 · '+g.trials[1].name],[5,'boss','R · Boss']].filter(([n])=>key>=n).map(([,k,text])=>'<button data-key="'+k+'">'+text+'</button>').join('');
  }
  let count=0;const edges=[0,0];
  for(const a of g.enemies){
   if(a.hp<=0||a!==g.target&&a.state!=='windup')continue;
   const q=this.view.project(a,a.boss?3.4:2.25),off=q.behind||q.x<15||q.x>innerWidth-15||q.y>innerHeight;
   if(off&&a.state!=='windup'&&a!==g.lock)continue;
   let el=$('warnings').children[count++];
   if(!el){el=document.createElement('i');$('warnings').append(el)}
   const right=Math.sin(Math.atan2(a.x-p.x,a.z-p.z)-this.view.rig.yaw)>0;
   const row=off?edges[+right]++:0;
   el.style.setProperty('--until',Math.round(100*Math.min(1,a.t/a.duration))+'%');
   el.style.left=(off?(right?innerWidth-23:23):q.x)+'px';el.style.top=(off?innerHeight*.43+row*Math.min(48,innerHeight*.11):Math.max(62,q.y))+'px';
   el.className='warning'+(a.state==='windup'?'':' target');
   el.textContent=off?right?'! ›':'‹ !':a.state==='windup'?(a.variant&&a.plan?.beats?.length>1?'!!':'!'):'▼';
  }
  while($('warnings').children.length>count)$('warnings').lastChild.remove();
 }
}
