'use strict';
window.boardingDispatch=function({$,book,chapters,calm,say,stopVoice,click,startRace}){
  const medalInfo=[
    ['Letzter Aufruf','Den Koffer zu Ted bringen'],['Adlerauge','Tower in einer Minute verlassen'],
    ['Gepäckprofi','Frachthalle in einer Minute durchqueren'],['Katzenretter','Die Katze am Schalter finden'],
    ['Goldpfote','Die ersten drei Akten in einer Mission'],['Spürnase','Alle sechs Akten in einem Lauf'],
    ['Direktflug','Ohne Neustart durchkommen'],['Stammgast','Den Snack im Shop finden'],
    ['Veteran','Auf Veteran gewinnen'],['Crewmitglied','Über Duty-free zum Ziel'],
    ['Lounge-Gast','Die Geheimakte in der Lounge sichern'],['Erste Klasse','Beide Stationsboni in einem Lauf'],
    ['Expressflug','Kampagne in höchstens sechs Minuten'],['Gegen die Uhr','Zeitrennen in höchstens sechs Minuten']
  ];
  const stops=['Ankunft','Lounge','Flugzeugheck','Gepäckausgabe','Personaltrakt','Fluggastbrücke'];
  const metric=$('campaignMeter'),record=book.profile();
  metric.querySelector('b').style.width=record.progress+'%';
  metric.querySelector('output').textContent=record.progress+' %';
  $('go').textContent=record.progress||!$('resumeRun').hidden?'Neue Kampagne':'Kampagne starten';
  $('chapter').textContent='MARTIN CITY    /    TERMINAL B';
  $('editGear').insertAdjacentHTML('beforeend','<span>Ausrüstung</span>');
  const make=(tag,host,text)=>{
    const el=document.createElement(tag);el.textContent=text;$(host).append(el);return el;
  };
  function dossier(){
    const info=book.profile();
    for(const id of ['career','uniforms','findList','awards'])$(id).replaceChildren();
    const best=info.best.filter(Boolean),t=Math.floor(Math.min(...best));
    const stats=[[info.wins,'Siege ab 4.0'],[info.rescues,'Rettungen'],[info.medals.length+'/'+medalInfo.length,'Medaillen'],
      [best.length?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'–','Kampagnenrekord']];
    for(const [v,k] of stats){
      const el=make('div','career','');const num=document.createElement('strong');num.textContent=v;el.append(num,k);
    }
    ['Feldgrün','Nachtblau','Bordeaux'].forEach((name,i)=>{
      const unlocked=!i||(i===1?info.won:info.medals.includes('Erste Klasse'));
      const b=make('button','uniforms',name+(unlocked?'':i===1?' · Sieg nötig':' · Erste Klasse nötig'));
      b.disabled=!unlocked;b.setAttribute('aria-pressed',String(info.finish===i));
      b.onclick=()=>{book.paint(i);dossier();};
    });
    stops.forEach((name,i)=>make('div','findList',((info.finds&(1<<i))?'◆  ':'◇  ')+name).classList.toggle('earned',!!(info.finds&(1<<i))));
    for(const [name,hint] of medalInfo){
      const el=make('div','awards','');el.classList.toggle('earned',info.medals.includes(name));
      const title=document.createElement('strong');title.textContent=name;el.append(title,hint);
    }
  }
  $('medalsBtn').onclick=()=>{dossier();$('dossier').showModal();};
  $('dossierClose').onclick=()=>$('dossier').close();
  $('raceBtn').onclick=()=>{book.raceMenu();$('timeTrial').showModal();};
  $('raceBack').onclick=()=>$('timeTrial').close();
  $('raceGo').onclick=()=>{$('timeTrial').close();startRace();};
  const scenes=[
    ['Martin','Sonderkurier und Vielflieger','„Wer hat im Cockpit schon wieder Katzenstreu verteilt?“'],
    ['Kapitänin Diana','Flugleitung und Umleitungen','„Der Rückflug ist gebucht. Diesmal fliegt der Koffer allein.“'],
    ['General Ted','Regie, Stunts und Verpflegung','„Schnitt! Das war Trockenfutter. Noch einmal ab Gate B7.“'],
    ['TED 141','Martin City → Mallorca','Danke fürs Mitfliegen. Bitte lasst die Sitzpolster diesmal im Flugzeug.']
  ];
  const takes=[0,1,2,3,0,2,1];
  for(const key of ['land','tin','spy']){
    const [speaker,line]=operationRadio[key];
    scenes.push([speaker,'Nach der Landung','„'+line+'“']);
  }
  let timer;
  const cards=scenes.map(([who,role,line])=>{
    const div=make('section','reel','');div.innerHTML='<strong>'+who+'</strong><small>'+role+'</small><p>'+line+'</p>';return div;
  });
  $('reel').replaceChildren(...cards);
  $('creditsBtn').onclick=()=>{
    const show=index=>{
      clearTimeout(timer);
      $('roll').dataset.take=String(takes[index]);
      $('afterRoll').hidden=calm||index>=4;
      cards.forEach((card,i)=>card.hidden=!calm&&i!==index);
      if(calm)return;
      if(index!==3)say(scenes[index][2].slice(1,-1),scenes[index][0]);
      if(index+1<cards.length)timer=setTimeout(()=>show(index+1),index<3?5300:3800);
    };
    $('afterRoll').onclick=()=>show(4);
    show(0);$('roll').showModal();$('roll').scrollTop=0;
  };
  $('quitRoll').onclick=()=>$('roll').close();
  $('roll').onclose=()=>{clearTimeout(timer);stopVoice();};
  const sync=()=>$('full').textContent=document.fullscreenElement?'Vollbild verlassen':'Vollbild';
  $('full').hidden=!document.fullscreenEnabled;
  $('full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
    catch{$('full').textContent='Vollbild nicht verfügbar';}
  };
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('click',e=>{if(e.target.closest('#brief button,dialog button'))click();},true);
  const channel=$('channel').querySelector('span');
  const start=performance.now();
  return seconds=>{
    const clock=Math.floor((seconds-start*.001)%60);
    const value='06:42:'+String(Math.max(0,clock)).padStart(2,'0');
    if(channel.textContent!==value)channel.textContent=value;
  };
};
