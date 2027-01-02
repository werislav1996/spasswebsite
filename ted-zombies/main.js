(function(){
'use strict';
const $=id=>document.getElementById(id),R=Rex,storeKey='rex-1957.v1',canvas=$('screen');
const opts={quality:'auto',hero:0,record:0,best:0,mute:false,touchOpt:matchMedia('(pointer:coarse)').matches,reduce:false,captions:true,sense:70,effects:78,music:44,voices:80,trackMode:'direct'};
try{Object.assign(opts,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
if(opts.quality!=='ultra')opts.quality='auto';
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(opts));volatileScores=false}catch{volatileScores=true}};
let volatileScores=false,currentRun=null;
opts.runs=R.rankRuns(opts.runs);
const found=new Set([R.starter,...(Array.isArray(opts.found)?opts.found:[]).filter(id=>Number.isInteger(id)&&R.gear[id])]);
const archive=R.archive(found,opts);
function leaderboard(){
  const rows=$('rows');rows.replaceChildren();
  const row=(values,active=false)=>{
    const line=document.createElement('div');
    if(active)line.className='mine';
    for(const value of values){
      const col=document.createElement('span');col.textContent=value;line.append(col);
    }
    rows.append(line);
  };
  if(opts.runs.length){
    row(['#','Figur','Datum','Runde','Punkte','Besiegt']);
    opts.runs.forEach((r,i)=>row([String(i+1).padStart(2,'0'),R.names[r.hero]+(r.won?' ★':''),
      new Date(r.date).toLocaleDateString('de-CH'),r.round,r.earned.toLocaleString('de-CH'),r.kills],r===currentRun));
  }else row(['Noch keine abgeschlossene Vorstellung.']);
  txt('rankNote',volatileScores?'Speichern nicht möglich. Die Liste gilt nur für diese Sitzung.':
    'Nur in diesem Browser gespeichert. Bei gleicher Runde entscheiden die Punkte, dann die Anzahl besiegter Gegner. ★ Mit der Gondel entkommen.');
}
function finishRun(){
  const m=match;
  if(m instanceof R.RangeMatch)return;
  currentRun={hero:opts.hero,won:m.status==='escaped',date:Date.now(),round:m.round,earned:m.earned,kills:m.kills};
  opts.runs=R.rankRuns(opts.runs,currentRun);
  opts.record=Math.max(opts.record,m.round);opts.best=Math.max(opts.best,m.earned);updateOptions();
  const rank=opts.runs.indexOf(currentRun);
  txt('place',volatileScores?'Ergebnis nur für diese Sitzung gespeichert':rank<0?'Ausserhalb der Top 10':'Lokale Bestenliste · Platz '+(rank+1));
}
function rollCredits(clip){
  setState('closing');release();snd.stopTrack(true);finishRun();
  match.outro=0;match.lastLine=clip;$('curtain').style.setProperty('--fade',0);
  show('curtain',true);
  txt('finalCut',match.status==='escaped'?'Gondel 07 · Talfahrt':'Film gerissen');
  $('curtain').classList.toggle('won',match.status==='escaped');
}
function closeShot(){
  if(state==='closing')end(match.lastLine);
}
$('cutSkip').onclick=closeShot;
function floatScore(value,label){
  const parent=$('pointsPop'),item=document.createElement('div');
  item.textContent=(value>0?'+':'')+value.toLocaleString('de-CH')+(label?'  '+label:'');
  if(value<0)item.className='debit';
  if(parent.children.length>=3)parent.firstElementChild.remove();
  parent.append(item);
  const fade=item.animate([{opacity:1},{opacity:1,offset:.66},{opacity:0,transform:opts.reduce?'none':'translateY(-9px)'}],{duration:890});
  fade.onfinish=()=>item.remove();
}

const art=['martin','lara','diana','ted'].map(x=>'../assets/cast/'+x+'.webp');
const director=new R.Director(),snd=new R.Sound(opts),keys=new Set(),fingers=new Map();
let match,world,state='menu',tab='floor',modal='',last=0,stick={x:0,y:0},focusing=false,firing=false,using=false,fireTap=null;
let shotSerial=0,messageAt=0,captionAt=0,bannerAt=0,hitAt=0,trackError=false,previousWave=-1,prevZone=-1,uiAt=0;
const txt=(id,v)=>{const el=$(id);if(el.textContent!==String(v))el.textContent=v};
const show=(id,b)=>{$(id).hidden=!b};
const timed=(id,v)=>{txt(id,v);return match.time};
function message(s,d=2){messageAt=timed('notice',s)+d}
function banner(s){
  bannerAt=timed('banner',s)+2.1;
  if(!opts.reduce)$('banner').animate([
    {transform:'translateX(-50%) scale(1.33)',filter:'blur(6px)'},
    {transform:'translateX(-50%) scale(.97)',offset:.4,filter:'none'},
    {transform:'translateX(-50%) scale(1)',filter:'none'}
  ],{duration:620,easing:'ease-out'});
}
let dialogueLine='';
function quote(s,d=3){if(opts.captions){dialogueLine=s;captionAt=match.time+d}}
const weather=$('weather'),wg=weather.getContext('2d'),flakes=Array.from({length:155},()=>[Math.random(),Math.random(),Math.random()]);
function resize(){weather.width=innerWidth;weather.height=innerHeight;if(world)world.resize()}
resize();addEventListener('resize',resize);
function snow(t){
  wg.clearRect(0,0,innerWidth,innerHeight);
  if(opts.reduce)return;
  // A splice passing the projector gate leaves a few brief emulsion scratches.
  const frame=Math.floor(t*14);
  if(frame%61<4){
    wg.fillStyle='#fce8c226';
    wg.fillRect(innerWidth*(.65+.29*Math.sin(Math.floor(frame/61)*2.2)),0,1,innerHeight);
  }
  for(const [u,v,k] of flakes){
    const x=(u*innerWidth+t*(7+k*17)+Math.sin(t+v*12)*7)%innerWidth,y=(v*innerHeight+t*(9+k*20))%innerHeight;
    wg.fillStyle=k>.95?'#ff994099':'#dff4ff4d';wg.fillRect(x,y,.55+k*1.45,.7+k*1.4)
  }
}
function updateQuality(){
  $('quality').value=opts.quality;
  world?.setQuality(opts.quality);
  const missing=world&&opts.quality==='ultra'&&!world.antialias;
  show('qualityHint',missing);
  if(missing)txt('qualityHint','Kantenglättung ist hier nicht verfügbar. Ultra bleibt aktiv. Alternativ Automatisch wählen oder einen anderen Browser verwenden.');
}
$('quality').onchange=e=>{opts.quality=e.target.value;updateQuality();save()};
function updateOptions(persist=true){
  updateQuality();
  document.body.classList.toggle('touch',opts.touchOpt);document.body.classList.toggle('reduced',opts.reduce);
  $('mute').checked=opts.mute;txt('sound',opts.mute?'TON AUS':'TON AN');txt('selected','/ '+R.names[opts.hero]);txt('stub',R.names[opts.hero]);
  $('record').innerHTML='BESTE RUNDE &nbsp; <strong>'+(opts.record||'—')+'</strong> &nbsp; / &nbsp; '+opts.best.toLocaleString('de-CH')+' P.';
  $('trackMode').value=opts.trackMode;
  txt('fileName',snd.title+(snd.local?' · nur in dieser Sitzung':' · Endlosschleife'));
  show('defaultSong',!!snd.local);snd.update();if(persist)save();
}
for(const key of ['sense','music','effects','voices','reduce','captions','touchOpt','mute']){
  const el=$(key),flag=el.type==='checkbox',prop=flag?'checked':'value';el[prop]=opts[key];
  el.oninput=()=>{opts[key]=flag?el.checked:+el.value;updateOptions()}
}
$('trackMode').onchange=e=>{opts.trackMode=e.target.value;trackError=false;updateOptions()};
$('song').onchange=e=>{
  if(!e.target.files[0])return;
  snd.select(e.target.files[0]);opts.trackMode='direct';trackError=false;updateOptions()
};
$('defaultSong').onclick=()=>{snd.select(null);$('song').value='';opts.trackMode='direct';trackError=false;updateOptions()};
$('sound').onclick=()=>{opts.mute=!opts.mute;if(!opts.mute)snd.unlock();updateOptions()};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})};
updateOptions(false);
function roster(){
  const g=$('roster');g.replaceChildren();
  for(let i=0;i<3;i++){
    const b=document.createElement('button');b.setAttribute('aria-pressed',String(opts.hero===i));
    b.innerHTML='<img alt="" src="'+art[i]+'">'+R.names[i]+'<small>'+(i===opts.hero?'GEWÄHLT':'AUSWÄHLEN')+'</small>';
    b.onclick=()=>{opts.hero=i;updateOptions();roster()};g.append(b)
  }
}
const info=(k,v)=>'<article><b>'+k+'</b><span>'+v+'</span></article>';
function floorMap(m){
  const f=R.floor,open=m?.open||new Set([7]),p=m?.player||{x:0,z:24.5,yaw:0};
  const key=[],numbers=[];
  const links=f.corridors.map(g=>{
    const x=g.x+g.dx*g.length,z=g.z+g.dz*g.length;
    const lock=g.lock==='return'?'return':g.lock&&!m?.power?'power':'price';
    return '<line class="'+(m?.pass(g)?'open':'locked '+lock)+'" x1="'+10*g.x+'" y1="'+10*g.z+'" x2="'+10*x+'" y2="'+10*z+'"/>';
  });
  const areas=f.outlines.map((poly,i)=>{
    const c=R.center(i),here=(m?.room??7)===i;
    // The side doors of the auditorium are free. The door from the lobby
    // only opens after reaching the switch from the workshop or engine room.
    const closed=i===4&&!m?.power?'Über 4 / 6':R.costs[i]||'Gratis';
    const label=(i===(m?.boxRoom??3)?'Box · ':'')+(open.has(i)?(i===4?(m?.power?'Strom an':'Stromhebel'):i===2?'Gondel':i===1?'Presse':'Offen'):closed);
    const state=here?'here':open.has(i)?'open':'';
    key.push('<li class="'+state+'"><b>'+(i+1)+'</b><span>'+R.rooms[i]+'</span><strong>'+label+'</strong></li>');
    // Keep the marker at its actual coordinates. Move just the number on the
    // north-up plan, including when the player is crossing a threshold.
    const near=Math.abs(c.x-p.x)<6.2&&Math.abs(c.z-p.z)<6.2;
    let x=c.x,z=c.z;
    if(near){
      const dir=p.x>=c.x?-1:1;
      // Leave the two balcony stairs and the narrow side rooms unobstructed.
      if(i!==4&&R.roomAt(x+dir*7.8,z)===i)x+=dir*6.2;
      else if(i===11)z=29.5; // The toilets have no spare space inside.
      else z+=p.z>=c.z?-6.2:6.2;
    }
    numbers.push('<text x="'+10*x+'" y="'+10*z+'">'+(i+1)+'</text>');
    return '<polygon class="'+state+'" points="'+poly.map(([x,z])=>[x*10,z*10]).join(',')+'"/>';
  });
  const {inner,outer,foot,front,back}=f.gallery,stair=(inner+outer)*5;
  const deck='<path class="balcony'+(p.upper?' here':'')+'" d="M-'+stair+' '+foot*10+'V'+(front+back)*5+'H'+stair+'V'+foot*10+'"/>';
  const dot='<path class="pointer" d="M0 -22L17 15L0 9L-17 15Z" fill="#fff4b9" stroke="#101e28" stroke-width="5" stroke-linejoin="round" transform="translate('+10*p.x+' '+10*p.z+') rotate('+p.yaw*180/Math.PI+')"/>';
  const legend='<div class="locks"><span class="open">Offen</span><span class="price">Zu</span>'+
    (m?.power?'':'<span class="power">Strom nötig</span>')+'<span class="return">Rückweg</span></div>';
  return '<div class="floorplan"><div><svg id="floor" role="img" aria-label="Bergkino Rex · Standort '+(p.upper?'Galerie im Kinosaal':R.rooms[m?.room??7])+'" viewBox="-561 -342 1090 666">'+
    links.join('')+areas.join('')+deck+numbers.join('')+dot+'</svg>'+legend+'</div><ol>'+key.join('')+'</ol></div>'+
    '<p><strong>Galerie im Saal</strong> · Die gestrichelte U-Form markiert das Obergeschoss. Beide Aufgänge beginnen neben den vorderen Sitzreihen. Rückwege öffnen sich mit Strom, sobald beide Räume zugänglich sind.</p>';
}
function guide(){
  const m=state==='paused'?match:null;
  document.querySelectorAll('[data-tab]').forEach(e=>e.classList.toggle('active',tab===e.dataset.tab));
  let html='';
  if(tab==='floor'){
    html=floorMap(m)+'<p><strong>Strom im Kinosaal</strong> · Nimm ab der Kasse den Weg über Buffet und Werkstatt oder Perron und Maschinenraum. Beide Wege kosten 1’750 Punkte. Der Strom öffnet das Mittelportal und gibt den Aufgang zur Vorführung frei.</p><p>Vom Buffet kommst du gratis über den Innenhof in Saal II. Vom Perron führen die Toiletten zum Personalbereich. Die Logen liegen unter der Galerie. Sammle drei Rollen für die Geheimvorstellung. Unter Optionen kannst du den Soundtrack bis dahin aufsparen. Hörst du ein Telefon? Heb mit E ab. Drei Nebenstellen spielen ein geheimes Stück auf Radio Rex. Nach Runde 15 und danach alle fünf Runden kannst du an der Bergstation die Gondel rufen.</p>';
  }else if(tab==='guide'){
    html=info('Serien','Innerhalb von 2,25 Sekunden gibt es bis zu 30 Extrapunkte pro Gegner. Die ersten drei einfachen Treffer zählen je 10 Punkte. Volltreffer zum Abschluss geben 25 extra.')+
    info('Fallen','Nach dem Stromstart mit E aktivieren. Der Popcornsturm am Buffet kostet 600 Punkte und bremst die Gäste 7 Sekunden lang. Der Projektor im Kinosaal hält sie für 800 Punkte 9 Sekunden an.')+
    info('Bewegen','W A S D oder linker Stick. Umschalt zum Sprinten. Auf dem Handy den Stick ganz auslenken.')+
    info('Umsehen','Maus oder rechts wischen. Ohne Mausfang ziehen oder Pfeiltasten verwenden.')+
    info('Aktion','Linksklick oder Leertaste halten. Für Halbautomaten einzeln drücken. Loge schaltet ab Polarlicht auf Automatik. Zum Zielen rechte Maustaste oder C halten. Auf dem Handy ⊕ antippen und mit ◎ feuern. Beides funktioniert gleichzeitig. R füllt dein Gerät auf. 1 / 2, Q oder Mausrad wechseln den Platz. Mit I oder dem Auge siehst du dein Modell von der Seite.')+
    info('Treffer','Bewegung und Schüsse öffnen das Fadenkreuz. Zielen verengt es. Schrotflinten haben einen runden Streukreis und verlieren auf Distanz Wirkung. Weisses X für Körper, rotes X für Kopf. Doppelstriche zeigen einen Abschuss.')+
    info('Ausweichen','Diana und Ted legen beim Ausholen die Richtung fest. Geh seitlich aus der Bahn. Die Untertitel zeigen dir, wo der Angriff beginnt.')+
    info('Interagieren','E an Türen, Automaten und Fundstücken. An Fenstern E halten, um Bretter anzubringen. Im offenen Rahmen kannst du sichtbare Gäste schon beim Einstieg treffen. Geht der Vorrat aus, kannst du an der Kasse den Colt gratis holen.')+
    info('Pause','Esc oder P pausiert. M öffnet die Karte. N startet in der Pause zwischen Wellen die nächste Runde.')+
    info('Gondel','Nach dem Ruf 45 Sekunden durchhalten. Dann bleiben 15 Sekunden zum Einsteigen mit E. Wer bleibt, spielt weiter.');
  }else if(tab==='store'){
    html='<p><strong>Pack-a-Punch · Vorführung</strong> · Nach dem Stromstart kostet die Goldkopie 4’000, Polarlicht 7’500 und Premiere 12’000 Punkte. Nach 2,65 Sekunden kommt das Modell automatisch zurück. Währenddessen ist der zweite Platz verfügbar. Die Anzeige zeigt Magazin / Reserve. Beide wachsen mit jeder Stufe. Ab Goldkopie leuchten die Spuren rot und der Schuss klingt anders. Jedes Modell hat eine eigene Fähigkeit. Die drei Zeilen darunter zeigen, was an der Presse dazukommt.</p>'+
      '<p><strong>Waffenbox · 950 Punkte</strong> · Nach drei Sekunden hast du zehn Sekunden zum Zugreifen. Nur die Box enthält Superwaffen. Nach fünf Ziehungen ohne Wunderwaffe ist die nächste garantiert. Ein Tausch braucht zwei Bestätigungen.</p>'+
      R.families.map((family,n)=>'<h3 class="family">'+family+'</h3>'+R.gear.filter(g=>g.family===n).map(g=>{
        const wall=R.sites.find(s=>s.kind==='wall'&&s.id===g.id);
        const origin=wall?R.rooms[wall.r]+' · '+(g.cost?g.cost+' P':'Gratis'):'Nur Box';
        const levels=g.levels.slice(1).map((v,i)=>'<span style="--tier:'+R.tierColors[i+1]+'"><em>'+R.stages[i+1]+'</em>'+v.effect+'</span>').join('');
        return '<article class="model"><header><b>'+g.name+'</b><small>→ '+g.better+'<br>'+origin+'</small></header>'+
          '<div>'+g.description+'<div class="tiers">'+levels+'</div></div></article>';
      }).join('')).join('');
  }else{
    html='<p><strong>Perk-O-Cola</strong> · Vier Plätze. Katzenleben funktioniert auch ohne Strom und bringt dich nach drei Sekunden automatisch zurück. Die übrigen Flaschen benötigen den Hebel im Saal.</p>'+
    R.perks.map(([a,b,c],i)=>info(a,['Kasse','Buffet','Perron','Kinosaal','Dachkino'][i]+' · '+b+' P. · '+c)).join('')+
    '<p><strong>Power-ups</strong> · Grüne Funde aufsammeln. Doppelte Punkte (20 s), voller Vorrat, neue Bretter, Standbild (10 s), Goldrausch (15 s) oder Schutzschild (5 s). Nach Teds Jagd gibt es garantiert einen Vorrat.</p>';
  }
  $('guidebody').innerHTML=html;
}
function panel(id=''){
  modal=id;show('veil',!!id);document.querySelectorAll('.dialog').forEach(x=>x.hidden=x.id!==id);
  if(id==='archive')archive.show();
  if(id==='booth')booth.open(match,opts.touchOpt);
  if(id){if(id==='ranking')leaderboard();$(id).scrollTop=0;if(id==='plan'){tab='floor';guide()}if(id==='cast')roster();$(id).querySelector('button')?.focus({preventScroll:true})}
}
document.querySelectorAll('[data-tab]').forEach(e=>e.onclick=()=>{tab=e.dataset.tab;guide()});
document.querySelectorAll('[data-panel]').forEach(e=>e.onclick=()=>panel(e.dataset.panel));
document.querySelectorAll('.close').forEach(e=>e.onclick=()=>panel(state==='paused'?'pause':state==='end'?'ending':''));
function setState(s){state=s;document.body.dataset.view=s==='menu'?'menu':s==='play'?'play':'paused';show('hud',s==='play');last=0}
function release(){
  keys.clear();fingers.clear();fireTap=null;focusing=firing=using=false;$('aim').setAttribute('aria-pressed','false');stick.x=stick.y=0;$('stick').firstElementChild.style.transform='';
  if(document.pointerLockElement)document.exitPointerLock();
}
function lock(){
  if(opts.touchOpt||!canvas.requestPointerLock||document.pointerLockElement)return;
  try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
}
const rangeURL=new URLSearchParams(location.search).has('waffentest');
const booth=R.rangeBooth(resume,menu);
if(rangeURL){
  txt('start','Waffentest starten');txt('rangeStart','Solo starten');
}
function start(testing=rangeURL){
  panel();show('loading',true);snd.pause(true);snd.unlock();
  try{
    err=false;
    if(!world){
      world=new R.Theater(canvas);
      world.caseSound=(id,material)=>snd.cue({type:'casing',id,material},match);
    }
    updateQuality();
    $('pointsPop').replaceChildren();show('curtain',false);
    match=testing?new R.RangeMatch():new R.Match();
    world.begin(match,opts);
    booth.activate(testing);shotSerial=0;previousWave=-1;prevZone=-1;trackError=false;director.reset();
    messageAt=captionAt=bannerAt=hitAt=0;uiAt=0;
    $('avatar').src=art[opts.hero];txt('who',R.names[opts.hero]);
    setState('play');lock();hud(true);snd.syncTrack(match,true);
    if(!testing){
      director.request(0,'start',2);
      message(opts.touchOpt?'Links laufen · Rechts schauen · ◎ halten':'WASD laufen · Linksklick halten · E kaufen · M Karte',6);
    }
    show('loading',false);
  }catch(e){
    console.error(e);$('loading').textContent='3D konnte nicht starten. Bitte WebGL 2 aktivieren und neu laden.';release();
  }
}
function pause(which='pause'){
  if(state!=='play')return;
  setState('paused');release();snd.pause();panel(which);
}
function resume(){
  if(state!=='paused')return;panel();snd.resume(match);setState('play');lock();
}
function menu(){
  setState('menu');panel();release();snd.pause(true);snd.unlock();booth.activate(false);updateOptions(false)
}
function end(spoken){
  show('curtain',false);setState('end');release();snd.stopTrack(true);
  const won=match.status==='escaped';
  const extra=[['Beste Serie',match.bestChain],['Volltreffer',match.criticals],['Reparaturen',match.repairsTotal],['Ausgaben',match.spent],['Gerettet',match.lives],['Fallen-Kills',match.trapKills]];
  txt('endLabel',won?'GONDEL 07  /  TALFAHRT':'REX AM GRAT  /  FILMRISS');
  txt('endTitle',won?'Entkommen!':'Vorstellung vorbei');
  txt('endingLine',won?'Ein Billett für vier. Drei Hände klopfen ans Fenster. Draussen miaut es.':
    R.names[opts.hero]+' blieb im Kino. '+match.reels.size+' von 3 Filmrollen gefunden.');
  txt('finalVoice',opts.captions?'Kinodirektor · «'+spoken[2]+'»':'');
  $('stats').innerHTML=[['Runde',match.round],['Punkte',match.earned],['Besiegt',match.kills],['Räume',match.open.size+'/'+R.rooms.length],['Minuten',Math.floor(match.time/60)+':'+String(Math.floor(match.time%60)).padStart(2,'0')],['Treffer',Math.round(100*match.hits/Math.max(1,match.shots))+'%'],...extra].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
  panel('ending');
}
$('start').onclick=()=>start(rangeURL);$('rangeStart').onclick=()=>start(!rangeURL);
$('again').onclick=()=>start(false);$('resume').onclick=resume;$('pauseButton').onclick=()=>pause();
$('mapButton').onclick=()=>pause(match instanceof R.RangeMatch?'booth':'plan');
$('rangePause').onclick=()=>panel('booth');
$('abort').onclick=$('backHome').onclick=menu;
$('skip').onclick=()=>match.skip();
function inspect(){
  if(state!=='play'||match.recovery||match.reload||match.pack?.item===match.item)return;
  match.inspection=match.inspection?null:{start:match.time,item:match.item,shots:match.shots};
}
$('inspect').onclick=inspect;
const held=k=>keys.has(k)?1:0;
// Keep short taps between animation frames. An edge belongs to one item and one tick.
function triggerPress(){
  if(!match.recovery&&!match.reload&&match.pack?.item!==match.item)fireTap=match.item;
}
function pointerFire(){
  if(!firing)triggerPress();
  firing=true;
}
// Chorded mouse buttons can arrive as pointermove without a second
// pointerdown or a compatibility mousedown (notably in Firefox).
function mouseButtons(e){
  focusing=!!(e.buttons&2);
  if(e.buttons&1)pointerFire();else firing=false;
}
$('drinks').onclick=e=>{
  const button=e.target.closest('[data-perk]');
  if(state!=='play'||!button)return;
  message(button.title,2.5);
};
addEventListener('keydown',e=>{
  if(state==='closing'&&['Escape','Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)closeShot();return}
  if(e.code==='Escape'||e.code==='KeyP'||e.code==='KeyM'){
    if(e.repeat)return;
    if(state==='play')pause(e.code==='KeyM'?(match instanceof R.RangeMatch?'booth':'plan'):'pause');
    else if(modal==='booth')resume();
    else if(modal==='pause'||modal==='plan'&&state==='paused'&&e.code==='KeyM')resume();
    else if(['settings','cast','plan','ranking','archive'].includes(modal))panel(state==='paused'?'pause':state==='end'?'ending':'');
    return
  }
  if(state!=='play')return;
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();
  if(e.repeat)return;
  keys.add(e.code);if(e.code==='Space')triggerPress();
  switch(e.code){
    case 'KeyE':match.use();break;
    case 'KeyQ':match.change();break;
    case 'Digit1':case 'Digit2':match.change(Number(e.code.at(-1))-1);break;
    case 'Digit3':case 'Digit4':if(match instanceof R.RangeMatch)match.change(Number(e.code.at(-1))-1);break;
    case 'KeyR':match.fill();break;
    case 'KeyI':inspect();break;
    case 'KeyN':match.skip();break;
  }
});
addEventListener('keyup',e=>keys.delete(e.code));
function look(dx,dy,touch=false){
  if(match.recovery)return;
  const p=match.player,k=opts.sense*(match.focus?.61:1)*(touch?.000067:.000034);
  p.yaw+=dx*k;p.pitch=R.clamp(p.pitch-dy*k,-1.18,1.11);
}
document.addEventListener('mousemove',e=>{
  if(document.pointerLockElement===canvas&&state==='play')look(e.movementX,e.movementY)
});
document.addEventListener('pointerlockchange',()=>{
  if(state==='play'&&!document.pointerLockElement&&!opts.touchOpt)pause()
});
canvas.addEventListener('wheel',e=>{if(state==='play')match.change()});
document.addEventListener('contextmenu',e=>e.preventDefault());
function pad(e){
  const b=$('stick').getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  const n=Math.max(Math.hypot(x,y),b.width*.36);
  stick={x:x/n,y:y/n};$('stick').firstElementChild.style.transform='translate('+stick.x*b.width*.32+'px,'+stick.y*b.width*.32+'px)';
}
for(const id of ['screen','stick','action','fire','aim','change','loadButton']){
  $(id).onpointerdown=e=>{
    if(state!=='play')return;
    e.preventDefault();try{$(id).setPointerCapture(e.pointerId)}catch{}
    fingers.set(e.pointerId,{id,x:e.clientX,y:e.clientY});
    if(id==='screen'&&e.pointerType==='mouse'){lock();mouseButtons(e)}
    if(id==='stick')pad(e);
    if(id==='fire')pointerFire();
    if(id==='aim')$('aim').setAttribute('aria-pressed',String($('aim').getAttribute('aria-pressed')!=='true'));
    if(id==='action'){using=true;match.use()}
    if(id==='change')match.change();
    if(id==='loadButton')match.fill();
  };
}
addEventListener('pointermove',e=>{
  const f=fingers.get(e.pointerId);if(!f||state!=='play')return;
  if(f.id==='stick')pad(e);
  if(f.id==='screen'&&e.pointerType==='mouse'&&e.button!==-1)mouseButtons(e);
  if((f.id==='screen'||f.id==='fire')&&!document.pointerLockElement)look(e.clientX-f.x,e.clientY-f.y,e.pointerType!=='mouse');
  f.x=e.clientX;f.y=e.clientY;
});
document.addEventListener('mousedown',e=>{
  if(state==='play'&&e.target===canvas){if(e.button===2)focusing=true;if(e.button===0)pointerFire()}
});
document.addEventListener('mouseup',e=>{if(e.button===2)focusing=false;if(e.button===0)firing=false});
function up(e){
  const f=fingers.get(e.pointerId);if(!f)return;
  if(f.id==='stick'){stick={x:0,y:0};$('stick').firstElementChild.style.transform=''}
  const mouse=f.id==='screen'&&e.pointerType==='mouse';
  if(mouse)focusing=false;
  if(f.id==='fire'||mouse){
    firing=false;
    if(e.type==='pointercancel')fireTap=null;
  }
  if(e.type==='pointercancel'&&f.id==='aim')$('aim').setAttribute('aria-pressed','false');
  if(f.id==='action')using=false;fingers.delete(e.pointerId)
}
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('blur',()=>pause());document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function roundMark(n){
  const g=$('slashes').getContext('2d');g.clearRect(0,0,250,104);
  g.fillStyle='#ed3c23';g.strokeStyle='#b82c18';g.lineWidth=2;
  if(n>10){
    g.textAlign='center';g.font='92px Scrawl, Impact, sans-serif';g.fillText(String(n),125,85);return;
  }
  g.save();g.translate(n>5?15:74,0);
  for(let i=0;i<Math.max(1,n);i++){
    g.save();g.translate(Math.floor(i/5)*119,0);
    if(i%5===4){g.translate(-3,83);g.rotate(-1.98)}else g.translate(i%5*23,0);
    g.beginPath();g.moveTo(0,95);g.lineTo(18,8+i%3*5);g.lineTo(29,3);g.lineTo(13,65);g.lineTo(11,60);g.lineTo(9,88);g.closePath();g.stroke();g.fill();g.restore();
  }g.restore();
}
// Point toward nearby threats outside the central field of view.
const compass=$('threats').getContext('2d');
function warnings(m){
  const p=m.player,g=compass,alerts=[];
  g.clearRect(0,0,300,300);
  for(const e of m.enemies){
    const d=R.dist(p,e);
    const a=Math.atan2(e.x-p.x,p.z-e.z)-p.yaw;
    if(opts.captions&&e.type>=2&&e.stage==='wind'&&!m.effects.freeze&&!m.projected(e)){
      const direction=['vorn','rechts','hinten','links'][(Math.round(a*2/Math.PI)%4+4)%4];
      alerts.push((e.type===3?'Ted springt':'Diana sprintet')+' · '+direction);
    }
    if(d>13||!e.inside&&m.boards[e.entry.id]>1||!m.clear(p,e))continue;
    if(Math.cos(a)>.88&&d>1.5)continue;
    g.save();g.translate(150,150);g.rotate(a);
    g.globalAlpha=Math.max(.3,1-d/16);
    g.fillStyle=e.type===3?'#ffba37':'#ff4326';g.strokeStyle='#260c04';g.lineWidth=2;
    g.beginPath();g.moveTo(0,-137);g.lineTo(15,-118);g.lineTo(0,-124);g.lineTo(-15,-118);g.closePath();g.fill();g.stroke();g.restore();
  }
  return alerts.join('  /  ');
}
function hud(force=false){
  const m=match,p=m.player,a=m.item,g=R.gear[a.id],t=m.time;
  show('rescue',!!m.recovery);
  $('hud').classList.toggle('downed',!!m.recovery);
  if(m.recovery){
    $('rescue').style.setProperty('--progress',100*(1-m.recovery/R.revivalTime)+'%');
    $('hp').style.width='0%';uiAt=0;return;
  }
  const reticle=$('cross'),scale=innerHeight/(2*Math.tan((world?.camera.fov||70)*Math.PI/360));
  const gap=g.reticle==='halo'?16:(g.reticle==='ring'?0:3)+scale*m.spread;
  reticle.className=g.reticle;
  reticle.style.setProperty('--gap',gap.toFixed(2)+'px');
  reticle.style.visibility=m.inspection||m.reload||world?.prop.sighted?'hidden':'';
  $('hud').classList.toggle('reloading',m.reload>0);
  const offset=world?.aimOffset;
  const shift=offset&&(offset.x||offset.y)?(offset.x*innerWidth/2)+'px '+(-offset.y*innerHeight/2)+'px':'';
  reticle.style.translate=$('hit').style.translate=shift;
  $('hit').style.opacity=t<hitAt&&!m.inspection?1:0;
  if(!force&&uiAt>t)return;uiAt=t+.047;
  const testing=m instanceof R.RangeMatch,alert=testing?'':warnings(m);
  const device=R.traps.findIndex(spec=>spec.room===m.room);
  const active=m.traps[device]?.left;
  txt('localTrap',active>0?R.traps[device].name+' · '+Math.ceil(active)+' s':'');
  if(previousWave!==m.round){roundMark(m.round);previousWave=m.round}
  const zone=m.player.upper?'Galerie · Kinosaal':R.rooms[m.room];
  if(prevZone!==zone){txt('zone',zone);prevZone=zone}
  txt('mission',m.mission.toUpperCase());
  $('hud').classList.toggle('hunt',!!m.hounds&&!m.countdown);
  const offer=m.offer&&m.offer.wait<=0?R.gear[m.offer.id].name+' · '+Math.ceil(m.offer.ttl)+' s':'';
  txt('signal',offer|| (m.onAir?'♫  RADIO REX':m.calls.size&&m.calls.size<3?'☎  '+m.calls.size+' / 3':''));
  txt('pts',m.points.toLocaleString('de-CH')+' P');$('hp').style.width=p.hp/m.maxHP*100+'%';$('stam').style.width=p.stamina*100+'%';
  txt('wave',m.hounds?'TEDS JAGD':m.silent?'STUMMFILM':m.premiere?'PREMIERE':'RUNDE '+Math.max(m.round,1));
  txt('counter',m.countdown>0?(m.round?'PAUSE ':'START ')+Math.ceil(m.countdown)+' s':m.count+' ÜBRIG');
  txt('call',m.boarding?'ZUR KABINE · E':m.exfil?'GONDEL UNTERWEGS':m.canCall()?'ABFAHRT MÖGLICH':'');
  show('skip',m.countdown>0&&m.round>0&&!m.canCall());txt('skip',opts.touchOpt?'Weiter ›':'N · Nächste Runde');
  const busy=m.pack?.item===a;
  const icon=$('outline');
  if(icon.dataset.id!==String(a.id)){
    const ctx=icon.getContext('2d');ctx.clearRect(0,0,220,94);
    ctx.drawImage(world.prop.icon(a.id),0,0);icon.dataset.id=a.id;
  }
  const low=a.ammo<=Math.max(1,a.cap*.22),lastMag=a.reserve<a.cap;
  $('load').classList.toggle('low',low||lastMag);
  txt('stage',R.stages[a.level]+(g.wall?' · '+g.model:''));
  $('stage').style.color=R.tierColors[a.level];
  show('loadingBar',m.reload>0);
  if(m.reload)$('loadingBar').style.transform='scaleX('+(1-m.reload/m.reloadDuration)+')';
  txt('mag',busy?'⚙':a.ammo);txt('reserve',busy?'':' / '+a.reserve);
  const bonus=busy?'Im Automaten':m.reload?'Nachladen · '+(Math.ceil(m.reload*10)/10).toLocaleString('de-CH')+' s':
    !a.ammo&&!a.reserve?'Leer · Wechseln':lastMag?'Reserve knapp':low?'Magazin knapp':R.meter(a,t);
  txt('ability',bonus);$('ability').classList.toggle('hot',a.id===26&&a.heat>=1||a.id===18&&a.ammo===1);
  txt('device',a.plus?g.name+' · '+g.better:g.name);$('device').style.color=a.plus?R.tierColors[a.level]:g.wonder?g.color:'';
  const pack=m.pack;show('press',!!pack);
  if(pack){
    txt('pressName',R.stages[pack.next]+' · '+pack.left.toFixed(1).replace('.',',')+' s');
    $('pressBar').style.width=100*(1-pack.left/R.cycleTime)+'%';
    $('press').style.color=R.tierColors[pack.next];
  }
  if(testing)booth.hud(m,opts.touchOpt);
  else txt('slotinfo','0'+(m.slot+1)+'  /  '+(m.slots[1-m.slot]?'⇄ '+R.displayName(m.slots[1-m.slot]):'Platz frei'));
  const drinks=[...m.perks].join(',');
  if($('drinks').dataset.content!==drinks){
    $('drinks').dataset.content=drinks;
    $('drinks').replaceChildren(...[...m.perks].map(i=>{
      const button=document.createElement('button'),[name,,effect]=R.perks[i];
      button.dataset.perk=i;button.title=name+' · '+effect;
      button.setAttribute('aria-label',button.title);
      button.style.setProperty('--soda',['#9c521e','#246343','#214d78','#a22527','#6a3a8e'][i]);
      button.textContent='KMSPF'[i];return button;
    }));
  }
  txt('fx',Object.entries(m.effects).filter(([,v])=>v>0).map(([k,v])=>({double:'2× Punkte',freeze:'Standbild',snow:'Schnee',gold:'Goldrausch'}[k])+' '+Math.ceil(v)+'s').join(' · ')+(m.safe>1?'  ◆ '+Math.ceil(m.safe)+'s':''));
  const s=m.closest(),d=m.describe(s);
  if(busy)txt('hint',m.slots[1-m.slot]?'⇄ Zweiter Platz verfügbar':'Das Modell kommt automatisch zurück');
  else if((s?.kind==='phone'&&m.calls.has(s.id)&&m.lineBusy>0)||(s?.kind==='trap'&&m.traps[s.id].left>0))txt('hint','');
  else if(m.inspection){
    const effect=R.profile(a).effect;
    txt('hint',R.displayName(a)+' · '+(a.plus?R.stages[a.level]:R.families[g.family])+' · '+R.capacityText(a)+'\n'+effect);
  }else if(s?.kind==='perk'){
    const [name,price,effect]=R.perks[s.id];
    txt('hint',(d.locked?'':'E  /  ')+name+' · '+price.toLocaleString('de-CH')+' P'+(d.locked?' · '+d.locked:'')+'\n'+effect);
  }else if(s?.kind==='upgrade'){
    const price=d.cost?' · '+d.cost.toLocaleString('de-CH')+' P':'';
    const next=(m.power?'E  /  ':'Kein Strom · ')+d.title+price;
    txt('hint',m.pack||!d.cost?d.locked+'\n'+R.profile(a).effect+' · '+R.capacityText(a):next);
  }else if(s?.kind==='wall'){
    const cost=d.cost?d.cost.toLocaleString('de-CH')+' P':'Gratis';
    const missing=m.points<d.cost?' · Es fehlen '+(d.cost-m.points)+' P':'';
    txt('hint',(d.locked?'':'E  /  ')+d.title+' · '+cost+
      (d.locked?' · '+d.locked:missing)+(d.take!==null?'\nMunition '+(R.gear[s.id].refill||'gratis')+(R.gear[s.id].refill?' P':'')+' · '+R.gear[s.id].description:''));
  }else if(s?.kind==='box'&&!m.offer){
    txt('hint','E  /  Filmkiste · '+d.cost+' P'+(m.points<d.cost?' · Es fehlen '+(d.cost-m.points)+' P':''));
  }else if(d&&d.take!==null&&!d.locked){
    const cost=d.cost?' · '+d.cost.toLocaleString('de-CH')+' P':'';
    txt('hint','E  /  '+d.title+cost+'\n'+R.gear[d.take].description);
  }else txt('hint',d&&d.locked&&t<messageAt&&d.locked===$('notice').textContent?'':d?(d.locked||'E  /  '+d.title+(d.cost?'  ·  '+d.cost+' P':'')+(m.repair?'  '+Math.round(100*m.repair)+'%':'')):'');
  $('hint').classList.toggle('lock',!!d&&(!!d.locked||m.points<d.cost));
  $('action').style.borderColor=d&&!d.locked?'#ffc667':'';
  $('danger').style.opacity=Math.min(opts.reduce?.28:.94,Math.max(0,1-(t-m.lastHurt)*2.4)+(p.hp<=25?.34:0));
  // REX_POWER_SEQUENCE — use a spare subtitle slot, never queue over story cues.
  if(m.power&&!m.rexAnnounced&&t-m.powerAt>=5){
    m.rexAnnounced=true;
    if(opts.captions&&!m.song&&!m.exfil&&!m.boarding&&!m.canCall()&&!m.recovery){
      const line='Bergkino Rex. Die Vorstellung läuft bereits.';
      if(t>=messageAt)message(line,2.45);
      else if(t>=captionAt)quote(line,2.45);
    }
  }
  if(!opts.captions)captionAt=0;
  if(snd.failed&&!trackError){trackError=true;message('Titel nicht abspielbar · Instrumentalmusik aktiv',4)}
  txt('line',alert||dialogueLine);
  for(const [id,at] of [['notice',messageAt],['line',alert?t+1:captionAt],['banner',bannerAt]])$(id).style.opacity=Math.max(0,Math.min(1,(at-t)*4));
}
function events(){
  const m=match,request=(key,priority,source)=>director.request(m.time,key,priority,source);
  for(const e of m.events.splice(0)){
    // One ordered stream for sound, hands and the world, including catch-up ticks.
    if(e.type==='shot'){
      if(e.serial<=shotSerial)continue;
      shotSerial=e.serial;
    }
    world.event(e,m);snd.cue(e,m);
    switch(e.type){
      case 'say':message(e.text);break;
      case 'impact':
        if(!e.crit&&!e.lethal&&m.time<hitAt&&$('hit').classList.contains('critical'))break;
        hitAt=m.time+(e.lethal?.22:e.crit?.19:.14);
        $('hit').classList.toggle('lethal',!!e.lethal);
        $('hit').classList.toggle('critical',e.crit);
        break;
      case 'score':floatScore(e.value,e.label);break;
      case 'hurt':if(!m.recovery&&m.player.hp>0&&m.player.hp<=50)director.react(m.time,opts.hero,'hurt');break;
      case 'fallen':messageAt=bannerAt=captionAt=0;director.reset();break;
      case 'round':
        banner(m.hounds?'TEDS HÖLLENJAGD':m.premiere?'PREMIERE · '+e.n:m.silent?'STUMMFILM':'RUNDE '+e.n);
        if(m.hounds)director.react(m.time,opts.hero,'ted');
        if(e.n===30)request('thirty',3);
        else if(m.hounds||m.premiere||m.silent)request(m.hounds?'ted':m.premiere?'boss':'silent',3);
        else if(e.n>1)request('round',1);
        break;
      case 'buy':
        if(!(m instanceof R.RangeMatch)&&e.received&&!found.has(e.weapon)){
          found.add(e.weapon);opts.found=[...found];save();
        }
        m.inspection=null;
        if(['trap','power','door','reel'].includes(e.kind))director.react(m.time,opts.hero,e.kind==='reel'?'relic':e.kind);
        if(e.kind==='trap')messageAt=0;
        if(e.kind==='phone')director.phone(m.time,e.id);
        if(e.kind==='power')request('power');
        if(e.kind==='music')request('secret',3);
        if(e.kind==='box')request(e.received?'takeBox':'openBox',1);
        if(e.kind==='perk')request('perk'+e.id);
        if(e.kind==='upgrade')request('upgrade');
        if(e.kind==='reel')request(m.reels.size===3?'allReels':'reel');
        if(e.kind==='cable')request('call',4);
        break;
      case 'drop':request('drop'+e.kind,2);break;
      case 'packReady':if(!(m instanceof R.RangeMatch))banner('STUFE '+e.level+' · '+R.stages[e.level].toUpperCase());break;
      case 'revive':request('revive',3);director.react(m.time,opts.hero,'revive');break;
      case 'clear':if(m.round%2===0)request('clear',1);else director.react(m.time,opts.hero,'clear');break;
      case 'missed':request('missed',3);break;
      case 'boarding':request('gondola',4);break;
      case 'arrive':
        if(!m.silent&&e.typeId<3&&m.time>8)request(['martin','lara','diana'][e.typeId],0,e.source);
        break;
      case 'end':{
        if(m instanceof R.RangeMatch){menu();return}
        const clip=director.draw(e.status==='escaped'?'escape':'lost');
        snd.speak(m,clip);rollCredits(clip);return;
      }
    }
  }
  if(m.recovery)return;
  const cue=director.next(m.time);
  if(cue){
    const {clip,source,speaker}=cue;
    const name=cue.hero!=null?R.names[cue.hero]+' (du)':speaker?'☎ '+R.names[['martin','lara','diana'].indexOf(speaker)]:source?R.names[source.type]:'Kinodirektor';
    snd.speak(m,clip,source);
    quote(name+' · «'+clip[2]+'»',clip[1]+.26);
  }
}
// Browsers start menu audio on the first intentional interaction.
for(const event of ['pointerdown','keydown'])addEventListener(event,e=>{
  if(state==='menu'&&!opts.mute&&e.target!==$('start'))snd.unlock();
},{capture:true});
let err=false;
function frame(ms){
  requestAnimationFrame(frame);
  const elapsed=last?(ms-last)/1000:.016;last=ms;
  const dt=Math.min(.13,elapsed)*(match?.slowMotion ? .25 : 1);
  if(state==='menu'){if(modal==='archive')archive.render(ms/1000);snow(ms/1000);if(!document.hidden)snd.lobby();return}
  if(state==='closing'){
    match.outro=Math.min(1,match.outro+dt/(opts.reduce?.65:2.48));
    $('curtain').style.setProperty('--fade',match.outro);
    try{world.update(match,dt,match.time,opts)}catch(e){console.error(e);closeShot();return}
    if(match.outro>=1)closeShot();return;
  }
  if(state!=='play'||err)return;
  try{
    match.focus=!match.recovery&&(focusing||!!held('KeyC')||opts.touchOpt&&$('aim').getAttribute('aria-pressed')==='true');
    const input={forward:held('KeyW')-held('KeyS')-stick.y,side:held('KeyD')-held('KeyA')+stick.x,fire:firing||held('Space'),pressed:fireTap===match.item,use:using||held('KeyE'),run:held('ShiftLeft')||held('ShiftRight')||Math.hypot(stick.x,stick.y)>.94,touch:opts.touchOpt};
    if(!match.recovery)match.player.yaw+=(held('ArrowRight')-held('ArrowLeft'))*dt*2.24;
    if(!match.recovery)match.player.pitch=R.clamp(match.player.pitch+(held('ArrowUp')-held('ArrowDown'))*dt*1.6,-1.18,1.1);
    for(let remain=dt;remain>0;remain-=1/60){
      match.tick(Math.min(1/60,remain),input);
      input.pressed=false;fireTap=null;
    }
    const inspect=match.inspection;
    if(inspect&&(match.time-inspect.start>2.55||inspect.item!==match.item||match.reload||match.focus||
      inspect.shots!==match.shots||input.fire||match.running||match.lastHurt>=inspect.start))match.inspection=null;
    world.begin(match,opts);events();if(state!=='play')return;snd.tick(match);
    world.speaking=match.time<director.until||match.time<captionAt||match.time<messageAt;
    world.update(match,dt,match.time,opts);hud();
    if(match instanceof R.RangeMatch)booth.draw(match,world,elapsed);
  }catch(e){err=true;console.error(e);pause()}
}
window.rexGame={get match(){return match},get world(){return world},get audio(){return snd},get state(){return state},start,pause,resume,menu};
requestAnimationFrame(frame);
})();
