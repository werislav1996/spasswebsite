import {ranks} from '../toys/activities.js';
import {icon,button as btn} from './icons.js';
import {gameNames,toyNames,trickNames,missionNames} from '../toys/play.js';
import {roomNames} from '../rooms/world.js';
import {foods,levels,rank} from '../ted/behavior.js';
import {modes} from '../core/view.js';
import * as storage from '../core/storage.js';
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const grid=s=>'<div class="grid">'+s+'</div>';
const list=(cmd,items,sym)=>grid(items.map((k,i)=>btn(cmd,k,sym,'',i)).join(''));
const select=(key,values,current)=>'<select aria-label="'+key+'" data-setting="'+key+'">'+Object.entries(values).map(([k,v])=>'<option value="'+k+'" '+(String(current)===k?'selected':'')+'>'+v+'</option>').join('')+'</select>';
const weather=['Sonne','Wolken','Regen','Wind','Gewitter','Schnee'];
const titles={menu:'Dein Besuch',play:'Spielzeit',games:'Minispiele',toys:'Spielzeugkorb',training:'Tricktraining',missions:'Fotomissionen',food:'Die Speisekarte',care:'Fell & Pflege',flat:'Wohnung',rooms:'Wohin mit Ted?',missing:'Aus dem Lager holen?',status:'Die Geschäftsleitung',album:'Dein Fotoalbum',collection:'Sammlung',settings:'Einstellungen',camera:'Kamera',photo:'Fotooptionen',sleep:'Schlafplatz',help:'So geht’s',confirm:'Spielstand löschen?',load:'Spielstand importieren?'};
export function createPanels(g){
  const {state:s,actor,world,view,audio,notify}=g;
  const sheet=document.querySelector('#sheet'),panel=document.querySelector('#panel');
  let current='',history=[],urls=[],photos=[],page=0,token=0;
  const entry=(k,l,i)=>btn('open',l,i,'',k);
  let listening=null;
  function silence(){
    const r=listening;
    listening=null;
    if(r)r.abort();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
  window.addEventListener('pagehide',silence);
  function listen(){
    const status=panel.querySelector('#voice-note');
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(listening){silence();status.textContent='Mikrofon aus.';return;}
    if(!Recognition || !('processLocally' in Recognition.prototype)){
      status.textContent='Dein Browser unterstützt keine lokale Spracherkennung. Wähle einen Trick per Taste.';return;
    }
    const r=new Recognition();
    r.lang='de-DE';r.processLocally=true;
    const end=msg=>{if(r===listening){listening=null;status.textContent=msg;}};
    r.onerror=()=>end('Bitte Mikrofon und lokales deutsches Sprachpaket prüfen oder per Geste trainieren.');
    r.onend=()=>end('Kein Kommando erkannt. Versuche es noch einmal.');
    r.onresult=e=>{
      if(r!==listening||document.hidden)return;
      const words=e.results[0][0].transcript.toLowerCase().replace(/[.!?,]/g,'').trim().replace(/^ted +/,'');
      const id=trickNames.findIndex(t=>t.toLowerCase()===words);
      if(id<0||!(s.tricks[id]>=3)){end('Sag den Namen eines gelernten Tricks.');return;}
      end('Gehört!');g.command('spoken',id);
    };
    audio.stopMic();
    listening=r;
    status.textContent='Jetzt sprechen. Erneut tippen zum Stoppen.';
    try{r.start();}catch{r.onerror();}
  }
  function clean(){silence();urls.forEach(url=>URL.revokeObjectURL(url));urls=[];token++;}
  function close(){sheet.close();current='';history=[];clean();photos=[];panel.replaceChildren();}
  sheet.addEventListener('cancel',e=>{e.preventDefault();back();});
  sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientY>r.bottom||e.clientX>r.right)close();}});
  const back=()=>history.length?show(history.pop(),true):close();
  function show(id,replace=false){
    if(id==='shop'){g.arrange();return;}
    if(!titles[id])return;
    g.cancelInput?.();
    if(current&&!replace)history.push(current);
    current=id;clean();
    document.querySelector('#heading').textContent=titles[id];
    document.querySelector('#back').style.visibility=history.length?'visible':'hidden';
    const times={real:'Ortszeit',fast:'24 Minuten pro Tag'};
    let out='';
    const menu=[['play','Spielen','play'],['flat','Wohnung','home'],['album','Fotoalbum','album'],['training','Training','star'],['collection','Sammlung','heart'],['settings','Einstellungen','settings'],['status','Wie geht’s Ted?','paw'],['help','Hilfe','eye']];
    switch(id){
      case 'menu':out=grid(menu.map(x=>entry(...x)).join(''))+btn('hide','Ruhemodus','moon')+btn('home','Hauptmenü','home')+'<a href="../index.html">Zurück zu Nassfutter Studios</a>';break;
      case 'play':out=btn('open','Minispiele','star','primary','games')+entry('toys','Freies Spielen','play')+entry('training','Tricks üben','paw')+entry('missions','Fotomissionen','camera')+'<p>Spiele mit Ted oder lass ihn selbst entscheiden. Mit × beendest du eine Runde.</p>';break;
      case 'games':out=list('game',gameNames)+gameNames.map((name,i)=>s.scores['game'+i]?'<small>'+name+' · Bestleistung '+s.scores['game'+i]+'</small>':'').join('');break;
      case 'toys':out=list('toy',toyNames);break;
      case 'training':{
        const known=trickNames.filter((_,i)=>s.tricks[i]>=3);
        out=btn('cup','Wohnzimmerpokal','star','primary')+
          '<small>Fünf Gesten · ab drei Treffern Bronze, vier Silber, fünf Gold. Bester Rang: '+(ranks[s.scores.cup]||'–')+'</small>'+
          (known.length?btn('speak','Ein Sprachkommando','call')+'<small id="voice-note" role="status">Nur lokal mit deutschem Sprachpaket. Sage einen Trick: '+known.join(', ')+'</small>':'<small>Nach drei Erfolgen pro Trick kannst du ihn auch per Stimme abrufen.</small>')+'<p>Wähle einen Trick und zeige die Geste in der Szene. Drei Erfolge festigen ihn. Ist Ted müde, hilft eine Pause.</p>'+list('train',trickNames.map((t,i)=>t+' · '+Math.min(3,s.tricks[i]||0)+'/3'));break;}
      case 'missions':out=list('mission',missionNames.map((n,i)=>n+(s.scores['photo'+i]?' ✓':'')));break;
      case 'food':out='<p>Eine Dose für die Geschäftsleitung. Ted hört das Öffnen auch im Nebenzimmer.</p>'+list('feed',foods,'feed')+btn('clean','Näpfchen spülen','check','','bowl')+'<small>Die Speisekarte ist Teil des Spiels.</small>';break;
      case 'care':out=btn('brush','Weiche Bürste','brush','','soft')+btn('brush','Massagebürste','brush','','massage')+
        '<p>Streiche langsam vom Nacken über den Rücken. Lass Ted gehen, wenn er genug hat.</p>'+entry('sleep','Schlafplatz wählen','moon')+
        '<h3>Kleine Handgriffe</h3>'+grid([['bowl','Napf spülen'],['litter','Klo reinigen'],['sand','Streu auffüllen'],['tidy','Spielzeug aufräumen'],['make','Decke richten']].map(([k,v])=>btn('clean',v,'','',k)).join(''));break;
      case 'sleep':out=grid(Object.entries({sofa:'Sofa',pillow:'Kissen',bed:'Bett',box:'Karton',window:'Fensterbank',cave:'Katzenhöhle',tree:'Kratzbaum',rug:'Teppich',sun:'Sonnenplatz',hammock:'Hängematte',blanket:'Fensterdecke'}).filter(([key])=>world.spots[key]).map(([k,v])=>btn('sleep',v,'moon','',k)).join(''))+
        (world.stored.length?btn('warehouse','Lager öffnen','home'):'');break;
      case 'flat':out=btn('open','Wohnung einrichten','home','primary','shop')+entry('rooms','Raum wechseln','room')+entry('sleep','Schlafplätze','moon')+entry('care','Pflege','brush')+'<h3>Nur umsehen</h3>'+list('see',roomNames);break;
      case 'rooms':out=list('room',roomNames,'room')+entry('shop','Einrichten','home')+entry('flat','Wohnung & Pflege','heart')+'<p>Tippe in der Raumansicht auf ein Möbelstück oder eine freie Stelle. Ted sucht seinen Weg.</p>';break;
      case 'missing':{
        const item=g.need.item;
        out='<p>Für diese Aktion braucht Ted „'+esc(item.name)+'“. Das Stück liegt im Lager.</p>'+
          btn('bringBack','Zurückstellen und starten','check','primary')+
          btn('warehouse','Im Lager ansehen','home')+btn('back','Zurück','left');break;
      }
      case 'status':{
        const captions={hunger:'Sättigung',thirst:'Wasser',energy:'Energie',play:'Spiellaune',curiosity:'Neugier',social:'Nähe',comfort:'Wohlbefinden'};
        out='<div class="note">'+levels[rank(s.trust)]+' · Stufe '+(rank(s.trust)+1)+' von 6</div>';
        for(const [key,name] of Object.entries({...captions,trust:'Vertrauen'})){
          let v=Math.round(key==='trust'?s.trust:s.needs[key]);if(['hunger','thirst'].includes(key))v=100-v;
          out+='<div>'+name+' · '+v+'<div class="meter"><i style="width:'+v+'%"></i></div></div>';
        }
        out+=grid(entry('food','Füttern','feed')+entry('sleep','Schlafen','moon'));break;}
      case 'collection':{
        const favorite=d=>Object.keys(d).sort((a,b)=>d[b]-d[a])[0];
        const fav=toyNames[favorite(s.preferences.toys)],dish=foods[favorite(s.preferences.food)];
        out='<div class="note">'+s.coins+' Münzen · '+s.visits+' Besuche · '+levels[rank(s.trust)]+'</div>'+
          (fav?'<p>Lieblingsspielzeug · '+fav+'</p>':'')+(dish?'<p>Häufig bestellt · '+dish+'</p>':'')+
          entry('shop','Einrichten','home')+entry('album','Fotoalbum','album')+'<h3>Erinnerungen</h3>'+
          (s.memories.map(m=>'<small>'+esc(m.title||m.text||m)+' '+(m.date?' · '+new Date(m.date).toLocaleDateString('de-CH'):'')+'</small>').join('')||'<p>Streichele Ted für die erste gemeinsame Erinnerung.</p>')+
          '<h3>Gemeinsam geschafft</h3><p>'+s.achievements.map(esc).join(' · ')+'</p>';break;}
      case 'album':if(g.dev)out='<p>Die Werkstatt hat keinen Zugriff auf dein Fotoalbum.</p>';else{out='<p>Das Album wird geladen …</p>';album(token);}break;
      case 'camera':out=grid(Object.entries(modes).map(([k,v])=>btn('mode',v,'',view.mode===k?'selected':'',k)).join(''))+btn('shot','Jetzt fotografieren','camera','primary')+entry('album','Fotoalbum','album')+
        '<a class="button" href="./tools/posen.html?id=15" target="_blank" rel="noopener">Teds 33 Fotoposen in 3D</a>';break;
      case 'photo':out='<label>Licht '+select('hour',{'-1':'Wie im Spiel',6:'Morgenrot',9:'Vormittag',12:'Mittag',16:'Nachmittag',18:'Dämmerung',22:'Nacht'},g.photoHour)+'</label><label>Filter '+select('filter',{none:'Original',warm:'Honig',cool:'Seeluft',mono:'Silber'},g.filter)+'</label>'+entry('album','Album ansehen','album')+'<p>Ziehe zum Drehen. Zwei Finger verschieben und zoomen. Der Auslöser speichert nur die Szene.</p>';break;
      case 'settings':{
        out='<h3>Bild & Zeit</h3><label>Grafik '+select('quality',{auto:'Automatisch',low:'Niedrig',medium:'Mittel',high:'Hoch'},s.settings.quality)+'</label>'+
        '<label>Tageslauf '+select('time',times,s.settings.time)+'</label><label>Wetter '+select('weather',Object.fromEntries(weather.map(w=>[w,w])),s.settings.weather)+'</label>';
        if(document.fullscreenEnabled)out+=btn('full',document.fullscreenElement?'Vollbild verlassen':'Vollbild','view');
        out+='<h3>Ton</h3>';
        for(const [k,v] of Object.entries({master:'Gesamt',voice:'Stimme',purr:'Schnurren',ambience:'Umgebung',toys:'Spielzeuge',music:'Musik',ui:'Menüs'}))out+='<label>'+v+'<input type="range" data-volume="'+k+'" min="0" max="1" step=".01" value="'+s.settings.volumes[k]+'"></label>';
        if(navigator.mediaDevices?.getUserMedia)out+=btn('mic',audio.micActive?'Mikrofon ausschalten':'Auf Klatschen reagieren','call')+'<small>Nur lokale Lautstärkeerkennung. Keine Wörter, keine Aufnahmen. Beim Tabwechsel schaltet sich das Mikrofon aus.</small>';
        out+='<a class="button" href="./tools/hoerprobe.html" target="_blank" rel="noopener">Hörprobe öffnen</a><a href="./AUDIO.md" target="_blank" rel="noopener">Ton & Lizenzen</a>';if(g.dev)break;out+='<h3>Spielstand und Album</h3>'+grid(btn('export','Sichern','save')+entry('load','Importieren','plus'))+btn('open','Zurücksetzen','','danger','confirm');break;}
      case 'confirm':out='<p>Alle Fortschritte und Fotos von NINTENTEDS auf diesem Gerät endgültig löschen?</p>'+btn('reset','Ja, alles löschen','','danger')+btn('back','Abbrechen');break;
      case 'load':out='<p>Eine gültige Sicherung ersetzt deinen Spielstand und das darin enthaltene Album.</p>'+btn('load','Sicherung auswählen','plus')+btn('back','Abbrechen');break;
      case 'help':out='<p>Streiche Ted langsam über die Wange oder unter das Kinn. Wenn der Schwanz schlägt, gönn ihm eine Pause.</p><p>Ziehe auf freier Fläche zum Drehen, nutze zwei Finger zum Zoomen und Verschieben. Mit der Maus funktionieren Rad und rechte Taste. Zweimal auf Ted tippen holt ihn näher.</p><p>Unter „Wohnung einrichten“ kannst du Möbel antippen, einlagern und kostenlos zurückholen.</p><p>Tippe auf den Boden oder Möbel. Mit Rufen kommt Ted zu dir. Beim Spielen zählt die Geste über der Szene.</p><p>Vertrauen wächst mit der Zeit. Gemeinsame Aktivitäten bringen Münzen für die Wohnung. Längere Pausen schaden eurer Beziehung nicht.</p>'+entry('status','Teds Bedürfnisse','paw');break;
    }
    panel.innerHTML=out;if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
  }
  async function album(rev){
    try{
      const result=await storage.albumPage(page);if(rev!==token)return;
      const {rows,total}=result;photos=rows;page=result.page;
      panel.innerHTML=(total?'<small>'+total+' von 100 Bildern · Favoriten zuerst</small>':'<p>Noch kein Bild. Nimm im Fotomodus deinen ersten Schnappschuss auf.</p>')+btn('mode','Fotomodus','camera','primary','photo')+
        photos.map((p,i)=>{
          const url=URL.createObjectURL(p.blob);urls.push(url);
          return '<article class="card"><img alt="Spielfoto von Ted" src="'+url+'"><small>'+new Date(p.date).toLocaleString('de-CH')+' · '+esc(roomNames[p.room]||p.room)+' · '+esc(p.activity)+'</small>'+
            '<input type="text" data-title="'+i+'" placeholder="Titel hinzufügen" maxlength="120" value="'+esc(p.title)+'"><div class="row">'+btn('favorite',p.favorite?'Favorit entfernen':'Favorit','heart',p.favorite?'selected':'',i)+
            '<a class="button" href="'+url+'" download="Ted-'+p.date+'.png">PNG</a>'+btn('delete','Löschen','close','iconOnly danger',i)+'</div></article>';
        }).join('')+grid((page?btn('prev','Zurück','left'):'')+((page+1)*6<total?btn('next','Weiter','right'):''));
    }catch(e){if(rev===token)panel.textContent=e.message;}
  }
  panel.addEventListener('input',e=>{
    const k=e.target.dataset.volume;if(!k)return;
    s.settings.volumes[k]=+e.target.value;audio.setVolumes(s.settings.volumes);
  });
  panel.addEventListener('change',async e=>{
    const {setting:key,title}=e.target.dataset,val=e.target.value;
    if(title!=null){try{photos[title].title=val;await storage.updatePhoto(photos[title]);}catch(err){notify(err.message);}return;}
    if(key==='hour')g.photoHour=+val;
    else if(key==='filter'){g.filter=val;g.canvas.style.filter=g.filters[val];}
    else if(key){s.settings[key]=val;view.resize();}
    g.save();
  });
  document.querySelector('#import').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    g.saving=false;
    try{await storage.importGame(file);location.reload();}
    catch(err){g.saving=true;close();notify(err.message);}
  };
  async function action(cmd,val){
    switch(cmd){
      case 'close':close();break;
      case 'back':back();break;
      case 'open':show(val);break;
      case 'prev':case 'next':page+=cmd==='prev'?-1:1;show('album',true);break;
      case 'favorite':await storage.updatePhoto({...photos[val],favorite:!photos[val].favorite});show('album',true);break;
      case 'delete':if(confirm('Dieses Foto endgültig löschen?')){await storage.removePhoto(photos[val].id);show('album',true);}break;
      case 'reset':g.saving=false;try{await storage.reset();location.reload();}catch(e){g.saving=true;throw e;}break;
      case 'export':{
        const link=document.createElement('a');link.download='NINTENTEDS.json';link.href=URL.createObjectURL(await storage.exportGame(s));link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),20000);break;}
      case 'load':document.querySelector('#import').click();break;
      case 'speak':listen();break;
      case 'mic':if(audio.micActive)audio.stopMic();else await audio.startMic(()=>g.call());show('settings',true);break;
      case 'full':if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();show('settings',true);break;
      default:return false;
    }
    return true;
  }
  return {show,close,back,action,get current(){return current;}};
}
