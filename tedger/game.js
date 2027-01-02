(() => {
  'use strict';
  const $=id=>document.getElementById(id),L=TedLevels,E=TedEngine;
  const icon=(id,cls='')=>'<svg aria-hidden="true" class="'+cls+'"><use href="#i-'+id+'"/></svg>';
  const button=(id,label,cls='action')=>'<button class="'+cls+'" data-do="'+id+'">'+label+'</button>';
  const back=(id='home',label='Zurück')=>button(id,label,'flat');
  const line=(label,value,cls='')=>'<div class="line'+(cls?' '+cls:'')+'"><span>'+label+'</span><b>'+value+'</b></div>';
  const assignment=task=>task?'<span class="task"><b>Freiwillig · '+task.name+'</b>'+task.description+'</span>':'';
  const nearText='Knapp vorbei! +50';
  const paws=n=>'<span class="paws" aria-label="'+n+' von 3 Pfoten">'+[1,2,3].map(i=>icon('paw',i<=n?'won':'')).join('')+'</span>';
  const modes={adventure:'Abenteuer',campaign:'Kampagne',classic:'Klassisch',race:'Zeitrennen',
    fish:'Fischli-Jagd',endless:'Endlos',daily:'Tagesroute',arcade:'Arcade'};
  const names=['Ohne Accessoire','Rote Schleife','Schirmmütze','Futterkrone'];
  const unlocks=[0,1,8,40],storeKey='tedger.v1';
  const coarse=matchMedia('(pointer:coarse)').matches, audio=TedSound();
  let saved={},storage=true;
  try {saved=JSON.parse(localStorage.getItem(storeKey))||{};} catch {storage=false;}
  const number=n=>Number.isFinite(n)&&n>=0?Math.floor(n):0;
  const data={...saved,arcadeBest:number(saved.arcadeBest),best:number(saved.best),distance:number(saved.distance),hat:number(saved.hat),
    marks:L.courses.map((_,i)=>Math.min(3,number(saved.marks?.[i]))),
    points:L.courses.map((_,i)=>number(saved.points?.[i])),
    journeys:L.adventures.map((_,i)=>Math.min(3,number(saved.journeys?.[i]))),
    adventurePoints:L.adventures.map((_,i)=>number(saved.adventurePoints?.[i])),
    catches:Array.from({length:48},(_,i)=>number(saved.catches?.[i])),
    times:{},trails:{},days:{},sound:saved.sound!==false,pad:saved.pad??coarse,hold:saved.hold===true,
    comments:saved.comments!==false,eco:saved.eco===true};
  for(const [key,val] of Object.entries(saved.days||{})) if(/^\d{8}$/.test(key)) data.days[key]=number(val);
  for(const [key,val] of Object.entries(saved.times||{})) if(/^(campaign|adventure|race|fish)\d+$/.test(key))data.times[key]=number(val);
  for(let i=0;i<L.adventures.length;i++){
    const trail=saved.trails?.[i];
    if(trail && number(trail.checkpoint)>0 && L.adventures[i][2][number(trail.checkpoint)]) data.trails[i]=trail;
  }
  const duration=ticks=>{
    const n=Math.round(ticks*100/E.HZ);
    return Math.floor(n/6000)+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0');
  };
  const bestTime=(mode,i)=>data.times[mode+i]?duration(data.times[mode+i]):'–:–';
  const totalFish=()=>s.level.fishTotal||3;
  const grade=()=>s.fish===totalFish()?3:s.fish?2:1;
  const timedMode=mode=>['adventure','campaign','race','fish'].includes(mode);
  const elapsed=()=>s.ticks+run.penalty;
  const completed=()=>data.marks.filter(Boolean).length;
  if(!(unlocks[data.hat]<=completed())) data.hat=0;
  function save() {
    try {localStorage.setItem(storeKey,JSON.stringify(data));storage=true;} catch {storage=false;}
  }
  const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replaceAll('-','');
  const formatDay=d=>d.slice(6)+'.'+d.slice(4,6)+'.'+d.slice(0,4);
  const lines = {
    start:['Wo ist mein Mittagessen?','Die Dose ruft!','Nur kurz über die Strasse.','Ich rieche Lachs.','Wer hat diese Strasse genehmigt?','Hunger kennt keine Ampel.'],
    idle:['Kommt der Napf auch hierher?','Ich verlange eine Fussgängerbrücke.','Das Futter wird kalt.','Warten zählt als Sport.','Ist heute Sonntag?','Eine Pfote nach der anderen.','Ich prüfe die Verkehrslage.','Mein Magen hat Vortritt.'],
    traffic:['Das war eindeutig grün.','Meine neun Leben sind kein Freipass!','Blinken wäre nett gewesen.','Ich wollte sowieso in diesen Karton.','Paket für Ted!','Rechts vor links vor Katze.','Die Bremsen sind Dekoration.','Das gibt eine schlechte Bewertung.'],
    water:['Meine Pfoten sind nass!','Ich wollte Fisch, kein Bad.','Wo ist mein Handtuch?','Dieser Bach ist zu flüssig.','Ich bin kein Seehund.','Jetzt rieche ich nach Ente.'],
    near:['Das war ein Schnurrhaar!','Alles unter Kontrolle. Fast.','Keiner hat es gesehen.','Ich hatte das genau so geplant.','Puh. Noch alles dran.'],
    fish:['Ein Fischli für unterwegs.','Vorspeise!','Häppchen zählen nicht.','Feinster Fang.','Nehme ich mit.'],
    win:['Schnurrrrr!','Mahlzeit!','Service tadellos.','Fünf Sterne für den Koch.','Endlich Nassfutter!','So schmeckt der Sieg.'],
    ice:['Wer hat den Boden poliert?','Meine Krallen haben frei.','Eiskalt serviert.'],
    horn:['Diana?!','Nicht so laut!','Meine Ohren!'],burger:['Martin, brems doch!','Mit Käse, bitte!'],
    snow:['Ich bin jetzt ein Schneekater.','Einmal auftauen, bitte.'],
    vacuum:['Der schon wieder!','Lass meine Haare in Ruhe!'],time:['Schon Ladenschluss?','Die Uhr geht vor!'],
    rocks:['Steine haben keinen Vortritt!'],edge:['Hier endet die Schweiz.'],
    machine:['Bitte ohne Katzenfüllung!','Keine Pfoten in die Maschine.']
  };
  const quote=group=>{const pool=lines[group]||lines.traffic;return pool[Math.floor(Math.random()*pool.length)];};
  let view;
  try { view=TedScene($('world'));view.economy(data.eco); }
  catch(error) {
    $('notice').hidden=false;$('notice').textContent='Die 3D-Ansicht braucht WebGL 2. Aktiviere die Hardwarebeschleunigung und lade TEDGER erneut.';
    console.error(error);return;
  }
  let run=null,s=null,stage='home',page=Math.max(0,Math.floor(data.marks.findIndex(n=>!n)/5));
  const held=new Map();
  let queued='',swipe=null,clock=0,age=0,talk=0,fear=0,relief=0,acc=0,previous=performance.now(),lastText='';
  let oldWarning='',lastComment=0;
  let selection=Math.max(0,data.journeys.findIndex(n=>!n)),picker='campaign',toastTime=0;
  const tile=(id,symbol,label)=>button(id,icon(symbol,'art')+'<span>'+label+'</span>',id==='adventure'?'tile highlight':'tile');
  $('modes').innerHTML=Object.keys(modes).map((id,i)=>tile(id,['compass','map','game','clock','fish','infinite','day','game'][i],
    modes[id])).join('');
  $('extras').innerHTML=tile('records','cup','Rekorde')+tile('hats','hat','Accessoires');
  $('pad').innerHTML=['up','left','down','right'].map((dir,i)=>'<button style="grid-area:'+dir+'" data-dir="'+dir+'" aria-label="'+['Hoch','Links','Runter','Rechts'][i]+'">'+icon('up').replace('<svg','<svg style="transform:rotate('+[0,-90,180,90][i]+'deg)"')+'</button>').join('');
  function volume() {
    $('volume').setAttribute('href',data.sound?'#i-sound':'#i-mute');
    $('volume').parentNode.parentNode.setAttribute('aria-label',data.sound?'Ton ausschalten':'Ton einschalten');
  }
  volume();
  function clearInput(){queued='';held.clear();swipe=null;acc=0;}
  function modal(id,kicker,heading,content,focus='button') {
    clearInput();stage=id;
    $('card').classList.toggle('atlas',id==='map');
    $('card').innerHTML='<small>'+kicker+'</small><h2 id="heading">'+heading+'</h2>'+content;
    $('veil').hidden=false;$('card').scrollTop=0;
    $('home').inert=true;$('field').inert=true;
    $('card').querySelector(focus)?.focus({preventScroll:true});
  }
  function close() {
    $('veil').hidden=true;$('home').inert=false;$('field').inert=false;
    $('card').replaceChildren();document.activeElement?.blur();
  }
  function home() {
    if(run) checkpoint();
    s=null;run=null;stage='home';clearInput();close();
    $('home').hidden=false;$('field').hidden=true;$('bubble').hidden=true;
  }
  function campaign() {
    const cards=L.courses.slice(page*5,page*5+5).map(([name],j)=>{
      const n=page*5+j;
      const badge=picker==='campaign'?paws(data.marks[n]):picker==='fish'?icon('fish')+data.catches[n]+'/3':'';
      return button('level'+n,'<span>'+String(n+1).padStart(2,'0')+' · '+name+'</span>'+badge+'<time>'+bestTime(picker,n)+'</time>','level'+(!data.marks[n] && data.marks.slice(page*5,n).every(Boolean)?' primary':''));
    }).join('');
    const pager='<div class="pager">'+button('prev',icon('go','turn'),'control')+'<span>Welt '+(page+1)+' / 8</span>'+button('next',icon('go'),'control')+'</div>';
    const link=picker==='campaign'?'':button('long',icon('compass')+' Abenteuerstrecken');
    modal('campaign',modes[picker]+(picker==='campaign'?' · '+completed()+' / 40':' · 40 kurze Strecken'),L.worlds[page],pager+cards+link+back(),'.level.primary, .level');
    $('card').querySelectorAll('.pager button').forEach((el,i)=>el.setAttribute('aria-label',i?'Nächste Welt':'Vorherige Welt'));
  }
  function atlas() {
    const n=selection,index=picker==='adventure'?n:40+n;
    const cleared=L.adventures.map((_,i)=>picker==='adventure'?data.journeys[i]:data.times[picker+(40+i)]);
    const points=[[11,69],[30,38],[49,58],[67,78],[88,56],[76,24],[54,22],[33,81]];
    const route='<svg class="trail" viewBox="0 0 500 210" preserveAspectRatio="none" aria-hidden="true">'+
      '<path d="M55 145 Q56 62 150 80 T245 122 Q305 195 335 164 T440 118 Q501 21 380 50 T270 46 Q215 14 200 43 T165 170"/></svg>';
    const markers=points.map(([x,y],i)=>'<button style="left:'+x+'%;top:'+y+'%" data-do="pin'+i+'" aria-label="'+L.adventures[i][0]+
      '" aria-pressed="'+(n===i)+'" class="pin'+(cleared[i]?' won':'')+'">'+(i+1)+'</button>').join('');
    const [name,,parts]=L.adventures[n],trail=picker==='adventure'&&data.trails[n];
    const rating=picker==='adventure'?paws(data.journeys[n]):picker==='fish'?data.catches[index]+' / '+parts.length+' Fischlis':'';
    const sub=picker==='race'?'Jeder Unfall kostet 3 Sekunden.':picker==='fish'?'Sammle in jedem Abschnitt das Fischli.':parts.length+' Abschnitte · '+(parts.length-1)+' Checkpoints';
    const resume=trail?button('continue','Weiter · '+parts[trail.checkpoint][0],'action primary'):'';
    modal('map',modes[picker]+' · '+cleared.filter(Boolean).length+' / 8','Zum Futternapf',
      '<div class="landscape">'+route+markers+'</div><h3>'+name+'</h3><div class="mapstats">'+rating+
      '<span>Bestzeit '+bestTime(picker,index)+'</span></div><p>'+sub+'</p>'+resume+
      button('depart',trail?'Von vorne starten':'Los geht’s','action'+(trail?'':' primary'))+
      (picker!=='adventure'?button('short','Kurze Strecken','flat'):'')+back(),'[aria-pressed=true]');
  }
  function records() {
    const recent=Object.keys(data.days).sort().reverse().slice(0,4);
    modal('records','Deine Bestleistungen','Rekorde',
      line('Kampagne',completed()+' / 40')+line('Pfoten',data.marks.reduce((a,b)=>a+b,0)+' / 120')+
      line('Kampagnenpunkte',data.points.reduce((a,b)=>a+b,0))+line('Klassisch',data.best+' Punkte')+line('Arcade',data.arcadeBest+' Punkte')+
      line('Abenteuer',data.journeys.filter(Boolean).length+' / 8')+
      line('Abenteuerpunkte',data.adventurePoints.reduce((a,b)=>a+b,0))+
      line('Zeitrennen',data.catches.filter((_,i)=>data.times['race'+i]).length+' / 48')+
      line('Fischli-Jagd',data.catches.reduce((a,b)=>a+b,0)+' / '+(120+L.adventures.reduce((v,a)=>v+a[2].length,0)))+
      line('Endlos',data.distance+' Felder')+(recent.length?recent.map(d=>line(formatDay(d),data.days[d]+' Punkte')).join(''):line('Tagesroute','Noch offen'))+
      (storage?'':'<p>Speicher gesperrt. Rekorde gelten nur in dieser Sitzung.</p>')+back());
  }
  function hats() {
    modal('hats',completed()+' Level geschafft','Accessoires',names.map((name,i)=>{
      const ok=completed()>=unlocks[i];
      const item=button('hat'+i,name+'<strong>'+(ok?(data.hat===i?'Aktiv':'Anziehen'):'Ab '+unlocks[i]+' Leveln')+'</strong>','action rowbtn'+(data.hat===i?' primary':''));
      return ok?item:item.replace('<button','<button disabled');
    }).join('')+back());
  }
  function settings() {
    const prefs={sound:'Ton',pad:'Richtungstasten',hold:'Gedrückt halten',comments:'Teds Sprüche',eco:'Sparmodus'};
    modal('settings','TEDGER','Einstellungen',Object.entries(prefs).map(([id,label])=>
      button('set-'+id,label+'<strong>'+(data[id]?'Ein':'Aus')+'</strong>','action rowbtn')).join('')+back(run?'pause':'home'));
  }
  function help() {
    modal('help','Spielanleitung','Ab zum Napf!',
      '<div class="helptext"><p><b>Ein Feld pro Sprung.</b> Wische oder nutze WASD und die Pfeiltasten. Im Flug merkt sich Ted eine weitere Richtung. Unter Einstellungen kannst du Bildschirmtasten und Wiederholen beim Gedrückthalten einschalten.</p>'+
      '<p>Stämme und Bänder tragen dich mit. Blasen warnen vor dem Abtauchen. Die vier Ecken zeigen, wo du voraussichtlich Halt findest. Achte trotzdem auf den Verkehr. Auf Eis gleitet Ted bis zur Feldmitte.</p>'+
      '<p><b>Knapp vorbei!</b> Springst du knapp an einem Fahrzeug vorbei, gibt es am nächsten neuen Ufer 50 Punkte. Jeder Treffer auf dem Weg dorthin streicht den Bonus, auch mit Karton oder in der Schonzeit.</p>'+
      '<p><b>Rastinseln.</b> Gelbe Pfeile tragen Ted zur grünen Pausemarke in der Mitte oder am Rand. Du kannst unterwegs abspringen oder die nächste Lücke dort abwarten.</p>'+
      '<p><b>Abenteuer.</b> Die türkisfarbene Insel mit dem kleinen Napf speichert deinen Abschnitt. Du hast fünf Leben und erhältst an jeder neuen Insel eines zurück. Die Karte lässt dich am letzten Napf weiterspielen.</p>'+
      '<p>Der markierte Durchgang bleibt frei. Beim Blitz öffnet sich eine Abkürzung. Tritt auf gelbe Druckplatten, um Tore zu öffnen. Bei Maschinen heisst Grün los, Gelb schnell weg und Rot warten. Ampeln gelten für die Autos.</p>'+
      '<p><b>Zeitrennen</b> misst deine Zeit ohne Hilfsdosen. In langen Rennen kostet jeder Unfall drei Sekunden. Bei der <b>Fischli-Jagd</b> geht es erst weiter, wenn du den Fisch auf deiner Insel hast.</p>'+
      '<p><b>Eine Pfote</b> für den Napf, zwei mit mindestens einem Fischli, drei mit allen Fischlis. Die freiwilligen Aufgaben in Level 3 und 17 gelten nur für diesen Versuch und bringen keine Extrapunkte. Im klassischen Spiel füllst du pro Runde drei Näpfe.</p>'+
      '<p>Die Dosen mit Kreuz helfen dir. Violett bremst die Welt, Rot zieht Fischlis an, Braun schützt vor einem Treffer. Blau löst bei einer verpassten Plattform einen Doppelsprung aus, Türkis lässt dich schwimmen und Gold verdreifacht Punkte für Felder und Fischlis.</p>'+
      '<p>Pause mit P oder Esc. R startet einen neuen Versuch. Tageswechsel um Mitternacht in Zürich.</p></div>'+button(run?'pause':'home','Verstanden','action primary'));
  }
  function pause() {
    if(!run || stage==='result' || stage==='summary') return;
    modal('pause',modes[run.mode],'Pause',assignment(E.task(s))+button('resume','Weiterspielen','action primary')+
      button('retry','Neu starten')+button('settings','Einstellungen')+button('help','Spielanleitung')+back('home','Hauptmenü'));
  }
  function start(mode,index=0,resume=false) {
    const date=day();
    run={mode,index,seed:mode==='daily'?Number(date):Math.floor(Math.random()*1e8),date,section:0,
      done:[],lives:mode==='classic'?9:mode==='arcade'?3:mode==='adventure'||index>=40?5:1,score:0,distance:0,penalty:0};
    load(0,resume);
  }
  function load(startX=0,resume=false) {
    const {mode,index,section,seed}=run;
    const wet=s?.reason==='water';
    let level;
    if(mode==='adventure')level=L.adventure(index);
    else if(mode==='campaign')level=L.campaign(index);
    else if(mode==='race'||mode==='fish')level=L.challenge(mode,index);
    else if(mode==='classic'||mode==='arcade') {
      level=L.classic(section,mode==='arcade');
      level.goals=level.goals.filter(x=>!run.done.includes(x));
    } else level=E.generate(seed,section,startX,mode==='daily');
    s=E.create(level,startX);
    run.intro=assignment(E.task(s));
    $('message').replaceChildren();
    if(wet)s.wetUntil=6*E.HZ;
    if(resume) {
      const trail=data.trails[index];
      for(const key of ['checkpoint','ticks','mask','score','unlocked','nearCount','nearBank'])s[key]=number(trail[key]);
      s.t=Number.isFinite(trail.t)?trail.t:s.ticks/E.HZ;
      s.fish=level.items.filter((item,i)=>item.kind==='fish' && s.mask&(1<<i)).length;
      s.until=s.until.map((_,i)=>number(trail.until?.[i]));
      E.revive(s);s.furthest=s.row;
    }
    clearInput();close();stage='run';age=talk=fear=relief=0;lastComment=0;oldWarning='';lastText='';
    $('field').querySelector('[data-do=pause]').disabled=false;
    $('home').hidden=true;$('field').hidden=false;$('bubble').hidden=true;$('pad').hidden=!data.pad;
    $('toast').hidden=true;
    $('progress').innerHTML='<i></i>'+(level.sections||[]).slice(1).map(part=>
      '<b style="left:'+100*part.start/level.end+'%"></b>').join('');
    $('mode').textContent=mode==='campaign'?'Level '+(index+1)+' / 40':mode==='daily'?formatDay(run.date):modes[mode]+' · '+(timedMode(mode)?index+1:section+1);
    $('name').textContent=mode==='arcade'?run.done.length+' / 5 Näpfe':mode==='classic'?run.done.length+' / 3 Näpfe':timedMode(mode)?level.name:L.worlds[level.world];
    hud();
  }
  function bankReached() {
    run.lives=Math.min(5,run.lives+1);
    if(run.mode!=='adventure')return;
    const {checkpoint,ticks,t,mask,score,unlocked,nearCount,nearBank,until}=s;
    if(number(data.trails[run.index]?.checkpoint)>checkpoint)return;
    data.trails[run.index]={checkpoint,ticks,t,mask,score,unlocked,nearCount,nearBank,until:until.slice()};
    save();
  }
  function toast(text) {
    $('toast').textContent=text;$('toast').hidden=false;toastTime=1.6;
  }
  function checkpoint() {
    if(!s) return;
    if(run.mode==='arcade') data.arcadeBest=Math.max(data.arcadeBest,run.score+s.score);
    if(run.mode==='classic') data.best=Math.max(data.best,run.score+s.score);
    if(run.mode==='endless') data.distance=Math.max(data.distance,run.distance+s.furthest);
    if(run.mode==='daily') data.days[run.date]=Math.max(data.days[run.date]||0,s.score);
    save();
  }
  function say(text) {
    if(!data.comments)return;
    $('bubble').lastElementChild.textContent=text;$('bubble').hidden=false;talk=1.96;
  }
  function finish() {
    stage='result';age=0;clearInput();checkpoint();
    $('field').querySelector('[data-do=pause]').disabled=true;
    const plunge=s.reason==='water' && !s.inWater;
    audio.play(s.win?'win':plunge?'water':'loss');
    if(!s.win) run.lives--;
    const {mode,index:n}=run;
    if(mode==='fish')data.catches[n]=Math.max(data.catches[n],s.fish);
    if(s.win && timedMode(mode)) {
      const key=mode+n;
      run.record=!data.times[key] || elapsed()<data.times[key];
      if(run.record)data.times[key]=elapsed();
      if(mode==='campaign'||mode==='adventure') {
        const marks=mode==='campaign'?data.marks:data.journeys,points=mode==='campaign'?data.points:data.adventurePoints;
        marks[n]=Math.max(marks[n],grade());points[n]=Math.max(points[n],s.score);
        if(mode==='adventure')delete data.trails[n];
      }
    }
    save();
    run.comment=s.win&&s.level.ending?s.level.ending:run.lives===8 && !s.win?'Ich habe noch acht Leben.':quote(s.win?'win':s.reason);
    say(run.comment);hud();
  }
  function result() {
    const {mode,index}=run;
    if(!s.win && run.lives>0 && E.revive(s)) {
      if(mode==='race')run.penalty+=3*E.HZ;
      stage='run';age=fear=relief=0;clearInput();lastText='';
      $('field').querySelector('[data-do=pause]').disabled=false;
      toast((s.checkpoint?'Zurück am Napf':'Noch ein Versuch')+(mode==='race'?' · +3 s':''));
      hud();return;
    }
    if((mode==='classic'||mode==='arcade') && (s.win||run.lives>0)) {
      run.score+=s.score;
      if(s.win) {
        run.done.push(Math.round(s.x));
        if(run.done.length===(mode==='arcade'?5:3)) {run.section++;run.done=[];}
      }
      load();return;
    }
    if(mode==='endless' && s.win) {
      run.distance+=s.level.end;run.score+=s.score;run.section++;load(s.x);return;
    }
    const task=E.task(s);
    const rating=s.win && ['campaign','adventure'].includes(mode)?'<div class="big">'+paws(grade())+'</div>':'';
    const next=s.win && timedMode(mode) && index<(mode==='adventure'?7:mode==='campaign'?39:47);
    const label=mode==='endless'?run.distance+s.furthest+' Felder':run.score+s.score+' Punkte';
    const h=s.win?(mode==='campaign'&&index===39 || s.level.adventure===7?'Festmahl!':'Napf erreicht!'):s.reason==='time'?'Zeit abgelaufen':mode==='classic'?'Neun Leben später …':'Knapp daneben!';
    modal('summary',modes[mode],h,rating+(data.comments?'<p>«'+run.comment+'»</p>':'')+
      line(label,s.fish+' / '+totalFish()+' Fischlis')+(s.nearCount?line('Beinaheunfälle × '+s.nearCount,'+'+50*s.nearCount):'')+
      (task?line(task.name,task.complete?'Erfüllt':'Verpasst',task.complete?'task':'task missed'):'')+
      (s.win&&timedMode(mode)?line(run.record?'Neue Bestzeit!':'Deine Zeit',duration(elapsed()))+(!run.record?line('Bestzeit',bestTime(mode,index)):''):'')+
      (next?button('advance','Nächstes Level','action primary'):'')+
      (!s.win&&mode==='adventure'&&data.trails[index]?button('continue','Ab Checkpoint','action primary'):'')+
      button('retry','Noch einmal','action'+(next?'':' primary'))+(timedMode(mode)?button(mode,'Level wählen'):'')+back('home','Hauptmenü'));
  }

  function command(id) {
    audio.unlock(data.sound);audio.play('tap');
    if(id==='home') home();
    else if(timedMode(id)) {
      const long=id==='adventure'||run?.index>=40;
      if(run){
        if(long)selection=run.index%40;else page=Math.floor(run.index/5);
        home();
      }
      picker=id;
      if(long)atlas();else campaign();
    }
    else if(id==='short')campaign();
    else if(id==='long')atlas();
    else if(id.startsWith('pin')) {selection=Number(id.slice(3));atlas();}
    else if(id==='depart'||id==='continue')start(picker,run?.index??(picker==='adventure'?selection:selection+40),id==='continue');
    else if(id==='advance')start(run.mode,run.index+1);
    else if(id==='prev'||id==='next') {page=(page+(id==='next'?1:7))%8;campaign();}
    else if(id.startsWith('level')) {page=Math.floor(Number(id.slice(5))/5);start(picker,Number(id.slice(5)));}
    else if(modes[id]) start(id);
    else if(id==='retry') {checkpoint();start(run.mode,run.index);}
    else if(id==='records') records();
    else if(id==='hats') hats();
    else if(id.startsWith('hat')) {const n=Number(id.slice(3));if(unlocks[n]<=completed()){data.hat=n;save();home();}}
    else if(id==='settings') settings();
    else if(id==='help') help();
    else if(id==='pause') pause();
    else if(id==='resume') {close();stage='run';clearInput();}
    else if(id==='sound'||id.startsWith('set-')) {
      const key=id==='sound'?id:id.slice(4);
      data[key]=!data[key];save();audio.unlock(data.sound);volume();view.economy(data.eco);
      $('pad').hidden=!data.pad;
      if(id!=='sound') {settings();$('card').querySelector('[data-do="'+id+'"]').focus();}
    }
  }
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-do]');
    if(b && !b.disabled)command(b.dataset.do);
    if(ev.detail===0 && ev.target.closest('[data-dir]')) input(ev.target.closest('[data-dir]').dataset.dir);
  });
  function input(dir,source) {
    if(stage!=='run')return;
    if(source!==undefined)held.set(source,dir);
    if(s.jump)queued ||= dir;
    else E.launch(s,dir);
  }
  const keys={w:'up',s:'down',a:'left',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'};
  addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const key=ev.key.toLowerCase(),dir=keys[key];
    if(dir && stage==='run') {
      ev.preventDefault();
      if(!ev.repeat)input(dir,key);
    }
    if(ev.repeat)return;
    if(key==='escape'||key==='p') {
      if(stage==='run')pause();
      else if(stage==='pause')command('resume');
      else if(stage==='settings'||stage==='help')command(run?'pause':'home');
      else if(!['home','result'].includes(stage))home();
    } else if(key==='r' && run) command('retry');
    else if((key===' '||key==='enter') && stage==='result') {
      ev.preventDefault();result();
    } else if(key===' ' && stage==='summary') {ev.preventDefault();command('retry');}
  });
  addEventListener('keyup',ev=>held.delete(ev.key.toLowerCase()));
  $('field').addEventListener('pointerdown',ev=>{
    if(stage!=='run'||!ev.isPrimary||ev.target.closest('[data-do]'))return;
    const d=ev.target.closest('[data-dir]')?.dataset.dir;
    ev.preventDefault();$('field').setPointerCapture(ev.pointerId);
    if(d)input(d,ev.pointerId);
    else swipe={x:ev.clientX,y:ev.clientY,id:ev.pointerId};
  });
  $('field').addEventListener('pointerup',ev=>{
    if(!ev.isPrimary)return;
    held.delete(ev.pointerId);
    if(!swipe||ev.pointerId!==swipe.id)return;
    const x=ev.clientX-swipe.x,y=ev.clientY-swipe.y;swipe=null;
    if(Math.max(Math.abs(x),Math.abs(y))<16)return;
    input(Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up'));
  });
  $('field').addEventListener('pointercancel',ev=>{
    held.delete(ev.pointerId);
    if(swipe?.id===ev.pointerId)swipe=null;
  });
  function interrupt(){if(stage==='run')pause();}
  addEventListener('blur',interrupt);
  addEventListener('pagehide',checkpoint);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();previous=performance.now();});
  function hud() {
    const {mode}=run,seconds=Math.max(0,Math.ceil(s.level.limit-s.ticks/E.HZ));
    const stopwatch=!!s.level.sections||mode==='race';
    const value=[run.lives,s.fish,stopwatch?Math.floor(elapsed()/3):seconds,run.score+s.score,s.furthest,s.row].join('/');
    if(value!==lastText) {
      $('life').innerHTML=mode==='endless'?run.distance+s.furthest+' m':icon('heart')+run.lives;
      $('count').innerHTML=icon('fish')+s.fish+'/'+totalFish();
      $('timer').innerHTML=icon('time')+(stopwatch?duration(elapsed()).slice(0,-1):seconds);
      $('timer').style.color=seconds<10?'#ff9684':'';
      if(s.level.sections) {
        const part=s.level.rows[s.row].section;
        $('mode').textContent=modes[mode]+' · '+(part+1)+' / '+s.level.sections.length;
        $('name').textContent=s.level.sections[part].title;
      }
      $('score').textContent=run.score+s.score;
      $('progress').firstElementChild.style.width=100*s.furthest/s.level.end+'%';
      lastText=value;
    }
    const warnings=[],here=s.level.rows[s.row],fish=here.safe&&E.missing(s,s.row);
    const direction=fish&&fish.x<s.x?'← ':'→ ';
    if(fish&&mode==='fish')warnings.push(direction+'Hol zuerst das Fischli!');
    if(here.safe && here.plate && s.unlocked<=s.row)warnings.push((here.plate<s.x?'← ':'→ ')+'Gelbe Druckplatte betätigen');
    for(const r of s.level.rows.slice(s.row,s.row+3)) {
      if(r.act==='vacuum') warnings.push('Saugroboter verfolgt dich!');
      else {
        const text=E.warning(r,s.t,s.x);
        if(text)warnings.push(text);
      }
    }
    const alert=warnings[0]||'';
    const sideHint=fish && !s.jump && Math.abs(fish.x-s.x)>=2 && innerWidth<innerHeight?
      direction+'Fischli · '+Math.abs(fish.x-s.x)+' Felder':'';
    if(alert!==oldWarning && alert.startsWith('Martin')) say(quote('burger'));
    oldWarning=alert;
    const help=mode==='arcade'?'Erreiche alle fünf Näpfe':mode==='classic'?'Erreiche alle drei Näpfe':mode==='endless'?'Überquere die Ziellinie':
      mode==='fish'?'Sammle alle Fischlis auf dem Weg!':s.level.sections?s.level.name:
      data.pad?'Wische oder tippe · Spring zum Napf!':'WASD oder ↑ ↓ ← → · Spring zum Napf!';
    const goals=s.level.goals||[s.level.goal];
    const nearest=goals.reduce((prev,x)=>Math.abs(x-s.x)<Math.abs(prev-s.x)?x:prev);
    const dx=nearest-Math.round(s.x);
    const guide=nearest!==null && s.row>=s.level.end-1 && !s.jump ?
      (dx===0?'↑ Zum Napf':(dx<0?'← ':'→ ')+Math.abs(dx)+(Math.abs(dx)===1?' Feld':' Felder')+' zum Napf'):'';
    const island=here.island||s.level.rows[s.row+1]?.island;
    const restHint=!island?'':here.island && E.restTarget(here,s.x)===s.x?'Sicherer Rastplatz':
      island==='middle'?'Grüne Rastinsel in der Mitte':'Grüne Rastinseln am Rand';
    const msg=stage==='result'?'':alert||guide||sideHint||restHint||(s.ticks<265 && !s.furthest && !s.jump?help:'');
    if(run.intro && stage==='run' && !s.jump && !alert) {
      if(!$('message').firstElementChild) {
        $('message').className='';$('message').innerHTML=run.intro;
      }
    } else if($('message').textContent!==msg) {
      $('message').textContent=msg;$('message').className=msg && msg===alert?'warn':'';
    }
    const active=L.powerNames.flatMap((name,i)=>E.active(s,i)?[name+' '+Math.ceil((s.until[i]-s.ticks)/60)+' s']:[]);
    if(mode==='race')active.push('Bestzeit '+bestTime(mode,run.index));
    const txt=active.join(' · ');
    if($('effect').textContent!==txt)$('effect').textContent=txt;
  }
  function simulate() {
    if(!s.jump && data.hold && held.size)E.launch(s,[...held.values()].at(-1));
    E.tick(s);
    // Consume only the first buffered direction, after footing and any automatic double jump.
    if(!s.jump && queued) {
      E.launch(s,queued);
      queued='';
    }
    let notice='';
    for(const key of s.signals) {
      audio.play(key);
      if(key==='hop')run.intro='';
      if(key==='horn'){fear=1;say(quote(key));}
      if(key==='near'){relief=1;say(quote(key));}
      if(key==='shield') {
        relief=talk=0;$('bubble').hidden=true;
        if($('toast').textContent.includes(nearText))$('toast').hidden=true;
      }
      if(key==='checkpoint') {
        bankReached();
        notice='Napf '+s.checkpoint+' erreicht · '+s.level.sections[s.checkpoint].title;
      }
      if(key==='plate')notice='Tor geöffnet!';
      if(key==='fish'||key==='burger')say(quote(key));
      if(key==='hop' && s.level.rows[s.row].ice)say(quote('ice'));
    }
    if(s.signals.includes('near'))notice=notice?notice+' · '+nearText:nearText;
    if(notice)toast(notice);
    s.signals.length=0;
    if(s.ticks>lastComment+380 && s.idle>230) {say(quote(s.furthest?'idle':'start'));audio.play('mew');lastComment=s.ticks;}
    if(s.win||s.reason)finish();
  }
  let lastDraw=0;
  function frame(now) {
    const dt=E.clamp((now-previous)*.001,0,.25);
    previous=now;
    if(document.hidden){requestAnimationFrame(frame);return;}
    if(stage==='run'||stage==='result'||!s) {
      clock+=dt;
      fear=Math.max(0,fear-dt*2.45);relief=Math.max(0,relief-dt);
      if(talk>0 && (talk-=dt)<=0) $('bubble').hidden=true;
      if(toastTime>0 && (toastTime-=dt)<=0)$('toast').hidden=true;
    }
    if(stage==='run'){
      acc+=dt*E.HZ;
      // Rounded frame timestamps can miss an exact tick boundary by a few ulps.
      while(acc>=1-1e-9 && stage==='run'){acc-=1;simulate();}
      if(stage==='run'){audio.environment(s);hud();}
    } else if(stage==='result' && (age+=dt)>(s.win?(s.level.sections?1.62:.94):.68)) result();
    if(now-lastDraw>=(data.eco?32:s && stage==='run'?0:1000/45)) {
      view.draw(s,clock,{age,fear,relief,hat:data.hat,done:run?.done,
        night:run?.mode==='endless'&&run.section%4>=2,
        weather:run?.mode==='endless'?[0,1,0,2,0][run.section%5]:0});
      lastDraw=now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
