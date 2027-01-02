(() => {
  'use strict';
  const F=globalThis.FR,$=selector=>document.querySelector(selector);
  const panel=$('#panel'),content=$('#content'), warning=$('#warning');
  const key='nassfutter.feline-rider.settings.v1';
  const settings={hideRoad:false,hideArt:false,lockRoad:false,lockArt:false,smooth:.48,magnet:true,dark:false,sfx:.58,music:.22,solved:[],mastered:[]};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved){
      for(const k of ['smooth','sfx','music'])if(Number.isFinite(saved[k])&&saved[k]>=0&&saved[k]<=1)settings[k]=saved[k];
      for(const k of ['magnet','dark','hideRoad','hideArt','lockRoad','lockArt'])if(typeof saved[k]==='boolean')settings[k]=saved[k];
      if(Array.isArray(saved.solved))settings.solved=saved.solved.filter(n=>Number.isInteger(n)&&n>=1&&n<=15);
      if(Array.isArray(saved.mastered))settings.mastered=[...new Set(saved.mastered.filter(n=>
        Number.isInteger(n)&&F.masteries[n]&&settings.solved.includes(n)))];
    }
  }catch{}
  const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const findError=msg=>{warning.textContent=msg;warning.hidden=false};
  const images=new WeakMap();
  function download(blob,name){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function openDB(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('nassfutter.feline-rider',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('tracks',{keyPath:'id'});
      req.onblocked=req.onerror=()=>reject(Error('Kein Zugriff auf die Galerie.'));
      req.onsuccess=()=>resolve(req.result);
    });
  }
  function entry(db,op,data){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('tracks',op.startsWith('get')?'readonly':'readwrite');
      const req=tx.objectStore('tracks')[op](data);
      tx.oncomplete=()=>resolve(req.result);
      tx.onabort=tx.onerror=()=>reject(Error('Der Browser konnte die Strecke nicht speichern.'));
    });
  }
  function record(track,id){
    return {id,modified:Date.now(),...F.encode(track),image:id==='current'?null:F.preview(track)};
  }
  const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const noStore='Kein lokaler Speicher verfügbar. Bitte als JSON exportieren.';
  F.attachLibrary=g=>{
    g.prefs=settings;
    g.audio.mix(settings.sfx,settings.music);
    let db,timer,dirty=false,tab='library',rows=[],opening=0;
    function savePrefs(){
      try{localStorage.setItem(key,JSON.stringify(settings))}catch{g.notice('Einstellungen gelten für diese Sitzung.')}
    }
    function auto(){
      clearTimeout(timer);
      if(db)entry(db,'put',{...record(g.track,'current'),unsaved:dirty}).catch(()=>g.notice(noStore));
    }
    function edited(){
      dirty=true;clearTimeout(timer);timer=setTimeout(auto,320);
    }
    window.addEventListener('pagehide',auto);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)auto()});
    async function init(){
      try{db=await openDB()}catch{g.notice(noStore);return}
      try{
        const row=await entry(db,'get','current');
        if(row&&!dirty){
          g.load(F.decode(row));dirty=!!row.unsaved;
        }
      }catch{g.notice('Der letzte Entwurf ist nicht lesbar.')}
    }
    function show(title,html){
      opening++;
      if(g.mode==='play')g.toggle();
      $('#heading').textContent=title;content.innerHTML=html;warning.hidden=true;
      if(!panel.open)panel.showModal();
      panel.scrollTop=0;
    }
    function close(){panel.close();opening++}
    function prefs(){
      const slider=(k,label)=>'<label class="row">'+label+'<input type="range" data-pref="'+k+'" min="0" max="100" value="'+Math.round(settings[k]*100)+'"></label>';
      const option=(k,label)=>'<label class="row">'+label+'<input type="checkbox" data-pref="'+k+'" '+(settings[k]?'checked':'')+'></label>';
      show('Einstellungen',slider('smooth','Glättung beim Zeichnen')+option('magnet','Linienenden einrasten')+
        '<h3>Ebenen im Editor</h3>'+option('hideRoad','Fahrbahn ausblenden')+option('lockRoad','Fahrbahn sperren')+
        option('hideArt','Deko ausblenden')+option('lockArt','Deko sperren')+
        '<p>Unsichtbare Linien sind gesperrt. Bei der Fahrt sind beide Ebenen sichtbar.</p>'+
        option('dark','Dunkle Linien bei der Fahrt')+slider('sfx','Geräusche')+slider('music','Musik')+
        '<div class="row"><button data-do="full">Vollbild umschalten</button><button data-do="help">Steuerung</button><button data-do="close" class="cta">Fertig</button></div>');
    }
    function help(){
      show('Die Kartonphysik',`
        <p>Zeichne unter Ted von links nach rechts. Mit der <kbd>Leertaste</kbd> kannst du die Fahrt abspielen oder pausieren. Mit <kbd>Esc</kbd> kehrst du zum Zeichenbrett zurück. Mit <kbd>R</kbd> fährt Ted sofort wieder los.</p>
        <h2>Welcher Strich trägt?</h2>
        <p><b class="blue">1 Fahrbahn</b> trägt auf der Seite mit dem Pfeil. Von rechts nach links wird sie zur Decke. <b class="red">2 Schub</b> beschleunigt in Pfeilrichtung. <b class="green">3 Deko</b> lässt Ted durch.</p>
        <p><kbd>P</kbd> Stift · <kbd>L</kbd> Gerade · <kbd>K</kbd> Kurve. Zieh den Bogen in einem Zug. Beim Loslassen ist er fertig. Am gelben Punkt kannst du ihn nachbiegen. Mit <kbd>Alt</kbd> rastet nichts ein.</p>
        <p><kbd>V</kbd> Auswählen. Klicke einen Strich an oder ziehe einen Rahmen. Zieh am Strich zum Verschieben oder an einem Punkt zum Umformen. Mit Umschalt erweiterst du die Auswahl. Oben kannst du die Richtung umkehren. <kbd>E</kbd> radiert einzelne Stücke.</p>
        <p><kbd>Strg Z</kbd> rückgängig · <kbd>Strg Y</kbd> wiederholen · <kbd>S</kbd> Start versetzen · <kbd>O</kbd> Gegenstände. Bei Rätseln stehen die Vorgaben fest.</p>
        <h2>Unterwegs</h2>
        <p>Die Feder schnellt erst hoch, wenn der Karton weit genug auf der Platte steht. In der Pause zeigt ein kurzer Strich, wo die Bahn trägt. Der Pfeil markiert den letzten Absprung oder die Landung. Bei «Katzenlift» zählt für den Stern, wo die Kartonmitte beim ersten Aufsetzen liegt.</p>
        <p>Rechte oder mittlere Maustaste, Handwerkzeug oder zwei Finger verschieben das Blatt. Mausrad oder zwei Finger zoomen. <kbd>Tab</kbd> zeigt alles, <kbd>Pos1</kbd> findet Ted.</p>
        <p><kbd>F</kbd> merkt sich die Fahrt. <kbd>Enter</kbd> setzt sie dort fort, solange der Anlauf gleich bleibt. In der Pause gehst du mit den Pfeiltasten bildweise zurück oder vor. Mit dem Stift an der Zeitleiste bearbeitest du die aktuelle Stelle. Mit der Zahl neben «Abspielen» stellst du die Geschwindigkeit ein.</p>
        <p>Mit <kbd>N</kbd> beginnst du neu. Unter <b>Strecken</b> findest du ein leeres Blatt, Rätsel, Beispiele und deine Galerie. Der letzte Entwurf bleibt im Browser. Sichere wichtige Strecken als JSON.</p>
        <div class="row"><a class="hall" href="../index.html#spiele">Zur Spielübersicht</a><button data-do="close" class="cta">Verstanden</button></div>`);
    }
    const tabs={library:'Meine Strecken',demos:'Beispiele',challenges:'Rätsel'};
    async function library(which='library'){
      tab=which;
      show('Strecken',`<div class="tabs">${Object.entries(tabs).map(([k,v])=>'<button data-do="'+k+'" aria-pressed="'+(which===k)+'">'+v+'</button>').join('')}<button data-do="new" class="cta">Leeres Blatt</button></div>
        ${tab==='library'?'<form class="row" id="save" novalidate><input aria-label="Streckenname" name="name" type="text" required maxlength="80" value="'+escape(g.track.name)+'"><button class="cta" type="submit">Kopie speichern</button></form>':''}
        <div class="grid"></div>
        <div class="filebar"><button data-do="import">JSON laden</button><button data-do="export">JSON exportieren</button><button data-do="photo">Foto</button>
        <a id="offline" href="Feline-Rider-offline.html" download>Offline-Version herunterladen</a><a class="hall" href="../index.html#spiele">Zur Spielübersicht</a></div>`);
      if(g.canRecord()){
        const video=document.createElement('button');
        video.dataset.do='video';video.textContent='Fahrt als Video';
        video.title='Letzte Fahrt als stummes Video exportieren';
        $('.filebar').insertBefore(video,$('.filebar [data-do=photo]'));
      }
      const token=opening;
      let list;
      if(tab==='library'){
        try{
          const stored=db?await entry(db,'getAll'):[];
          if(token!==opening)return;
          rows=stored.filter(r=>r.id!=='current').sort((a,b)=>b.modified-a.modified);
          list=rows.map(r=>r.track);
          if(!db)findError(noStore);
        }catch{findError(noStore);return}
      }else list=tab==='demos'?[F.welcome(g.w<g.h*.82),...F.demos]:F.challenges;
      const grid=$('.grid');
      if(!list.length){
        grid.outerHTML='<p>Hier landen deine gespeicherten Strecken. Mit lokalem Speicher bleibt der letzte Entwurf automatisch erhalten.</p>';
        return;
      }
      for(const [i,t] of list.entries()){
        const card=document.createElement('article');
        const actions=tab==='library'?'<footer><button data-do="copy">Duplizieren</button><button data-do="rename">Umbenennen</button><button data-do="remove">Löschen</button></footer>':'';
        const title=tab==='challenges'?(i+1)+'. '+(settings.solved.includes(i+1)?'✓ ':''):'';
        const mastery=tab==='challenges'&&F.masteries[i+1];
        card.dataset.item=i;
        card.innerHTML='<button data-do="open"><img alt=""><span>'+title+escape(t.name)+'</span>'+(t.task?'<small>'+escape(t.task)+'</small>':'')+'</button>'+actions;
        if(mastery){
          const badge=document.createElement('small');
          badge.className='mastery';
          badge.textContent=(settings.mastered.includes(i+1)?'★ Gemeistert':'☆ Freiwillig')+' · '+mastery.task;
          card.querySelector('button').append(badge);
        }
        if(tab==='library')card.querySelector('img').src=rows[i].image;
        else{
          if(!images.has(t))images.set(t,F.preview(t));
          card.querySelector('img').src=images.get(t);
        }
        grid.append(card);
      }
    }
    async function save(t){
      if(!db)throw Error(noStore);
      await entry(db,'put',record(t,uid()));
    }
    async function switchTo(t){
      if(dirty&&db){
        try{await save(g.track)}catch{findError(noStore);return}
      }
      if(dirty&&!db&&!confirm('Dein Entwurf konnte nicht gespeichert werden. Trotzdem wechseln?'))return;
      dirty=false;g.load(t);close();auto();
    }
    function shot(){
      g.render(performance.now()/1000,true);
      g.canvas.toBlob(blob=>{if(blob)download(blob,'Feline-Rider.png')});
    }
    async function action(name,button){
      if(Object.hasOwn(tabs,name))return library(name);
      const index=Number(button?.closest('[data-item]')?.dataset.item);
      const row=rows[index];
      switch(name){
        case 'help':return help();
        case 'prefs':return prefs();
        case 'close':return close();
        case 'blank':case 'new':return switchTo(F.blank());
        case 'open':return switchTo(tab==='library'?F.decode(row):tab==='demos'?index?structuredClone(F.demos[index-1]):F.welcome(g.w<g.h*.82):structuredClone(F.challenges[index]));
        case 'copy':
          await save({...F.decode(row),name:('Kopie · '+row.track.name).slice(0,80)});
          return library();
        case 'rename':
          show('Strecke umbenennen','<form class="row" id="rename" novalidate data-item="'+index+'"><input type="text" aria-label="Neuer Name" name="name" maxlength="80" value="'+escape(row.track.name)+'" required><button class="cta" type="submit">Umbenennen</button><button type="button" data-do="library">Abbrechen</button></form>');
          $('#rename input').select();return;
        case 'remove':
          show('Strecke löschen?','<p>«'+escape(row.track.name)+'» aus der lokalen Galerie entfernen?</p><div class="row" data-item="'+index+'"><button data-do="library">Abbrechen</button><button data-do="delete" class="danger">Endgültig löschen</button></div>');return;
        case 'delete':await entry(db,'delete',row.id);return library();
        case 'photo':shot();return;
        case 'export':download(new Blob([JSON.stringify(F.encode(g.track))],{type:'application/json'}),'Feline-Rider-'+g.track.name.replace(/[^a-zA-Z0-9äöüÄÖÜ_-]/g,'-')+'.json');return;
        case 'import':$('#file').click();return;
      }
    }
    panel.addEventListener('submit',async ev=>{
      ev.preventDefault();
      const form=ev.target,name=form.elements.name.value.trim();
      if(!name)return findError('Gib der Strecke einen Namen.');
      try{
        if(form.id==='save'){
          await save({...g.track,name});g.track={...g.track,name};dirty=false;auto();
        }else{
          const row=rows[Number(form.dataset.item)];
          await entry(db,'put',{...row,track:{...row.track,name}});
        }
        library();
      }catch{findError(noStore)}
    });
    $('#file').onchange=async ev=>{
      const file=ev.target.files[0];ev.target.value='';
      if(!file)return;
      try{
        if(file.size>20*1024*1024)throw Error();
        const t=F.decode(JSON.parse(await file.text()));
        await switchTo(t);
      }catch{findError('Diese Datei ist keine gültige FELINE RIDER-Strecke bis 20 MB.')}
    };
    panel.addEventListener('input',ev=>{
      const k=ev.target.dataset.pref;
      if(!k)return;
      if(/^(lock|hide)/.test(k)){g.editor.reset();g.ui()}
      settings[k]=ev.target.type==='checkbox'?ev.target.checked:+ev.target.value/100;
      g.audio.mix(settings.sfx,settings.music);savePrefs();
    });
    panel.addEventListener('click',ev=>{
      const r=panel.getBoundingClientRect();
      if(ev.target===panel&&(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom))close();
    });
    Object.assign(g,{init,auto,edited,savePrefs,switchTo,download,libraryAction:(...args)=>action(...args).catch(()=>findError('Die Strecke konnte nicht verarbeitet werden. Prüfe den lokalen Speicher und die Streckendaten.'))});
  };
})();
