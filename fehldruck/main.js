import {visier88} from './werkhof-ego83.js'
import {standbild53} from './trefferhof53.js'
import {labor53} from './trefferfilm53.js'
import {kopie53} from './spritzer-bestand53.js'
import {wetterSicht142} from './wetter142.js'
import {flugmodelle136} from './arms-flug136.js'
import {spurProfil52} from './faehrte51.js'
import {fallProfil} from './dienst-sturz.js'
import {sicht51,dauer51} from './anzeige-spuren.js'
import {waermeVisier,nachtVisier} from './swiss-waerme.js'
import {sensor} from './spezial120.js'
import {amDach} from './werkhof-dach.js'
import {loslassen} from './werkhof-dachfeuer.js'
import {buche,credits} from './werkhof-kasse.js'
import {werkhofStart} from './werkhof.js'
import {spielplatz} from './werkhof-stand.js'
import {hofMenue} from './werkhof-menue.js'
import {blick as hofBlick} from './werkhof-luft.js'
import {monitor83} from './werkhof-monitor83.js'
import {atmosphaere} from './werkhof-atmosphaere82.js'
import {baueWerkhof} from './world-werkhof.js'
import {werkhofAnzeige} from './werkhof-anzeige.js'
import {sondermenue} from './sondermenue.js'
import {r17Bildbeginn,r17Gezeichnet,r17Text} from './swiss-zuerich-r17.js'
import {trainingsplatz} from './trainingsart.js'
import {torbild} from './swiss-kloten-torbild.js'
import {klotenBlick} from './swiss-kloten-verladung.js'
import {neuAntreten} from './training.js'
import {baueHof} from './world-training.js'
import {baueBahn142} from './world-schwer142.js'
import {FREI} from './kran.js'
import {blickfeld,projektion} from './blick.js'
import {resetFocus,discardInput,playerBlend} from './fokus.js'
import {unterwahl} from './unterwahl.js'
import {radUmbau} from './aktionen.js'
import {eingabeart} from './eingabeart.js'
import {paveAbbruch} from './swiss-pave-waffen.js'
import {eigeneFahrt} from './swiss-fuhrpark.js'
import {leitstand} from './leitstand.js'
import {career} from './laufbahn.js'
import {book,flushBook,recordEvent,countTime,trialHit,finishTrial,prepareTrial,fileRun} from './bilanz.js'
import {feldmenue53} from './einsatz53.js'
import {GUNS,VARIANTS,fitVariant,fundKonflikt} from './weapons.js'
import {spiegelregen} from './spiegelregen.js'
import {storyScene} from './world-nacht.js'
import {newsstand} from './ausgaben.js'
import {suggestion,outcome} from './story.js'
import {observe} from './spieltest.js'
import {tedPosition} from './layout.js'
import {spielorte as editions} from './extras.js'
import {kapitel} from './swiss-reihenfolge.js'
import {startauswahl} from './startauswahl.js'
import {swissMenue} from './swiss-menue.js'
import {buildSwiss} from './swiss-welt.js'
import {sichtbereich} from './swiss-sicht.js'
import {fahrtBlick} from './swiss-fahrt.js'
import {amPult,drohnenBlick,drohneZurueck,pultGriff} from './swiss-adlerauge-drohnen.js'
import * as fahrzeuge from './swiss-fuhrpark.js'
import {buildEdition} from './world-extras.js'
import {files} from './spuren.js'
import {buildWorld} from './world.js'
import {createFinds,createPickups} from './pickups.js'
import {cast} from './actors.js'
import {einsatzplan} from './swiss-einsatzplan.js'
import {createArms} from './arms.js'
import {createFX} from './fx.js'
import {createAudio} from './audio.js'
import {contactStrip} from './strip.js'
import {loadCast,negative,front,paperScene} from './paper.js'
import {createHUD} from './hud.js'
import {newGame,step,objective,names} from './mission.js'
import {load} from './save.js'
import {fresh,newPlus,vermerkeFund,collect,collected,score,discretion,variants,checkpoint as persist} from './progress.js'
import {secondShift} from './zweite-schicht.js'
import {archive} from './archive.js'
import {laufziel,vorlage} from './zielbild.js'
import {touchLayout} from './touch-layout.js'
import {unbewaffnet} from './swiss-auftakt.js'
import {materialausgabe} from './montage.js'
import {input} from './controls.js'
import {breath,weaponKick,resetTrigger} from './weapons.js'
import {eyes,clamp} from './space.js'

const $=id=>document.getElementById(id),T=globalThis.THREE
const optionKey='nassfutter.fehldruck.options.v1'
const options={
 bulletTime:true,quality:'auto',master:.82,music:.62,effects:.91,dialog:1,sensitivity:1,aimSensitivity:1,fov:67,dive:'sprint',impulse:.5,assist:.5,
 phoneMix:matchMedia('(pointer:coarse)').matches,autoAmmo:true,autoCare:true,invert:false,motion:matchMedia('(prefers-reduced-motion:reduce)').matches,flash:false,gore:'full',
 tropfen54:1,nachfedern54:1,blutmenge:1,kamera52:.62,ausruestung52:1,wand52:1,rufe52:1,spurdauer:.5,physik:'auto',koerper:'auto',schmerz:1,blutverlust:false,strip:'full'
}
const wahl51={
 gore:[['off','Aus'],['reduced','Reduziert'],['full','Voll'],['extreme','Extrem'],['uncut','Uncut']],
 physik:[['auto','Automatisch'],['voll','Voll'],['einfach','Einfach']],
 koerper:[['auto','Automatisch'],['6','6'],['12','12'],['alle','Alle']]
}
const captions={bulletTime:'Manueller Fokus',quality:'Bildqualität',phoneMix:'Telefonlautsprecher',autoAmmo:'Munition automatisch nehmen',autoCare:'Swissman · Verbände und Schutzplatten automatisch nehmen',master:'Gesamtlautstärke',music:'Musik',effects:'Effekte',dialog:'Dialog',sensitivity:'Freier Blick',aimSensitivity:'Im Visier',fov:'Sichtfeld',dive:'Hechtsprung',impulse:'Kameraimpuls',assist:'Zielhilfe auf Touch',invert:'Y-Achse umkehren',motion:'Bewegungsarm',flash:'Blitze reduzieren',gore:'Comicgewalt',
 tropfen54:'Tropfen an Verletzungen',nachfedern54:'Nachfedern beim Aufprall',blutmenge:'Blutmenge',kamera52:'Extrem / Uncut · Kameraspritzer',ausruestung52:'Extrem / Uncut · Hände und Ausrüstung',wand52:'Wandspuren',rufe52:'Gesprochene Hilferufe',
 spurdauer:'Spurdauer',physik:'Körperphysik',koerper:'Sichtbare Gefallene',
 schmerz:'Schmerzlaute',blutverlust:'Blutverlust bei Gegnern (bis 1 LP)',strip:'Kontaktstreifen'}
function preferences(audio,qualityChanged){
 let data={}
 try{data=JSON.parse(localStorage.getItem(optionKey))||{}}catch{}
 for(const [key,v] of Object.entries(options)){
  const row=document.createElement('label'),el=document.createElement(typeof v==='string'?'select':'input')
  row.textContent=captions[key];row.append(el);el.id=key==='strip'?'pref-strip':key;$('prefs').append(row)
  if(typeof v==='string'){
   const entries=wahl51[key]??(key==='dive'?[['sprint','Sprint + Sprung'],['taste','Auch seitlich + J'],['off','Aus']]:key==='quality'?[['auto','Automatisch'],['ultra','Ultra']]:
    [['full','Voll'],key==='strip'?['compact','Kompakt']:['reduced','Reduziert'],['off','Aus']])
   for(const [id,name] of entries)el.add(new Option(name,id))
   el.value=data[key]??v;if(!el.value)el.value=v
  }else if(typeof v==='number'){
   const look=key==='sensitivity'||key==='aimSensitivity'
   el.type='range';el.min=key==='fov'?54:look?.3:0;el.max=key==='fov'?88:look?2.4:key==='spurdauer'?3:1;el.step=key==='fov'?1:.01
   if(key==='aimSensitivity'&&data[key]==null&&Number.isFinite(data.sensitivity))data[key]=data.sensitivity
   el.value=Number.isFinite(data[key])?data[key]:v
  }else{el.type='checkbox';el.checked=typeof data[key]==='boolean'?data[key]:v}
  function read(){if(key==='fov')row.firstChild.textContent='Sichtfeld '+el.value+'°'
   if(['schmerz','tropfen54','nachfedern54','blutmenge','kamera52','ausruestung52','wand52','rufe52'].includes(key))row.firstChild.textContent=captions[key]+' '+Math.round(el.value*100)+' %'
   if(key==='spurdauer')row.firstChild.textContent=captions[key]+' '+dauer51({spurdauer:+el.value})+' s'
   options[key]=typeof v==='string'?el.value:typeof v==='number'?+el.value:el.checked}
  read()
  el.oninput=()=>{read();if(key==='quality')qualityChanged();else audio.set(options);try{localStorage.setItem(optionKey,JSON.stringify(options,Object.keys(captions)))}catch{}}
 }
 audio.set(options)
}
async function boot(){
 const gl=$('view').getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!gl){$('loading').hidden=true;$('fail').hidden=false;return}
 const wetterNebel142=new T.FogExp2(0x869497,0)
 const renderer=new T.WebGLRenderer({canvas:$('view'),context:gl,alpha:false})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.048,196),audio=createAudio()
 preferences(audio,qualityChanged)
 const images=await loadCast(),photo=negative(images)
 const issues=newsstand(images,photo)
 const pages=[front(images,photo),front(images,photo,true),front(images,photo,false,null,true)]
 let openWorld=null,worldLoading=false
 let s=newGame(),previous=null,pausedMode='play',scale=1,samples=0,mean=0,elapsed=0,last=performance.now(),lag=0
 const story=new T.Group();scene.add(story)
 const world=buildWorld(story),night=storyScene(story,images),actors=cast(story,images,s,scene),papers=paperScene(story,pages,photo,images)
 const regen=spiegelregen(scene,story,renderer,camera)
 scene.background=story.background
 for(const light of story.children.filter(o=>o.isLight))scene.add(light)
 let hofAnlauf=false,hofWetter=null,west=null,besetzung=-1,edition=null,checkpoint=null,hof=null,bahn142=null,flotte=null
 const effektWelt=new T.Group(),effektFilm=new T.Group()
 scene.add(effektWelt,effektFilm);effektFilm.visible=false
 const finds=createFinds(scene),pickups=createPickups(story,scene),fx=createFX(effektWelt,flugmodelle136),arms=createArms({vorladen:false}),strip=contactStrip(renderer,scene,actors,camera,audio)
 const zweitbild=monitor83(renderer,scene)
 const hud=createHUD(camera,audio,images,pages,photo,files(story,photo)),controls=input(()=>s,()=>options,pause)
 const dt=1/120
 const playtest=new URLSearchParams(location.search).get('spieltest')==='1'?observe(names):null
 function qualityChanged(){
  scale=1;options.low=false;elapsed=mean=samples=0
  resize()
 }
 function resize(karte=openWorld?.grafik){
  if(karte)karte.resize(innerWidth,innerHeight,devicePixelRatio,controls.mobile())
  else{
   const cap=options.quality!=='ultra'&&controls.mobile()?1280:1920
   renderer.setPixelRatio(Math.min(devicePixelRatio,cap/Math.max(innerWidth,innerHeight))*scale)
   renderer.setSize(innerWidth,innerHeight,false)
  }
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 function dialog(id){
  $('modal').hidden=!id;$('menu').inert=!!id
  for(const k of ['labor53','gruppen','erstausgabe','hofEnde','alpenrot','settings','confirm','escape','editions','report','archive','career','rangeResult'])$(k).hidden=k!==id
 }
 function unlock(){controls.unlock()}
 function clear(probe=false){
  labor.ende(probe)
  if(s.hof){einsatz.sichern(s);hofUI.ende()}
  flushBook();controls.flush();audio.reset();strip.reset();hud.reset();fx.reset();previous=null;lag=0;last=performance.now()
  $('credits').hidden=$('skip').hidden=true;$('game').classList.remove('ending','fernstation','predator');dialog(null)
 }
 function selectMap(){
  const training=trainingsplatz(s)
  if(west&&!s.hof){zweitbild.reset();west.dispose();west=hofWetter=null}
  if(s.hof&&!west){west=baueWerkhof(scene);hofWetter=atmosphaere(scene,west)}
  besetzung=-1;$('game').classList.toggle('werkhof',!!s.hof);$('game').classList.remove('hofLuft','hofPredator');$('hofHud').hidden=!s.hof
  if(training&&!hof)hof=baueHof(scene)
  if(hof)hof.root.visible=training
  if(s.schwer142&&!bahn142)bahn142=baueBahn142(scene,s.schwer142.karte)
  if(bahn142)bahn142.root.visible=!!s.schwer142
  story.visible=!s.schwer142&&!s.hof&&!s.op&&!training;actors.select(s)
  if(edition?.id!==s.op){
   flotte?.dispose();flotte=null
   edition?.dispose()
   if(s.sw){
    const map=editions[s.op]
    edition=buildSwiss(scene,map,images,camera)
    flotte=fahrzeuge.fuhrpark(scene,camera,map,edition.kit,renderer)
   }else edition=s.op?buildEdition(scene,s.op,images):null
  }
  $('view').setAttribute('aria-label',s.schwer142?'Zielgelände für schwere Waffen':s.hof?'Werkhof West · Verteidige das HQ':training?'Freies Gefecht im Übungshof':s.op?editions[s.op].zone:'Das Druckhaus Morgenrot in Zürich-West')
 }
 function trainingStart(combat){
  begin(neuAntreten(fresh(null,combat==='schwer'?'schwer':combat?'combat':true),s))
 }
 function retry(){
  if(openWorld){openWorld.retry();return}
  if(s.probe53){labor.neu();return}
  if(s.hof){nochmal();return}
  if(s.duel){logbook.rematch(s);return}
  if(s.drill){begin(prepareTrial(fresh(null,true),s.drill.id));return}
  if(s.practice){trainingStart(s.schwer142?'schwer':trainingsplatz(s));return}
  const next=kopie53(checkpoint||load()||fresh())
  if(s.sw){
   next.sw.breach=0;delete next.sw.griff
   next.sw.nochmals=s.sw.nochmals+Math.max(0,s.sw.bildzeit-next.sw.bildzeit)
   next.sw.repeat=s.sw.repeat+Math.max(0,s.sw.active-next.sw.active)
   next.retries=(s.retries||0)+1
   begin(next,true);return
  }
  next.focusUsed||=s.focusUsed
  next.retries=(s.retries||0)+1
  next.stats.alarms=Math.max(next.stats.alarms,s.stats.alarms)
  next.stats.detections=Math.max(next.stats.detections||0,s.stats.detections||0)
  next.penalty=(s.penalty||0)+Math.max(0,(s.uiTime??s.t)-(next.uiTime??next.t))
  begin(next,true)
 }
 let replaceOp=null
 function launch(id,confirm=false){
  if(!confirm){
   if(id)startauswahl(fresh(id),q=>begin(q,true))
   else begin(fresh(),true)
   return
  }
  replaceOp=id
  $('confirm').querySelector('small').textContent=id?editions[id].name:'Neue Ausgabe'
  $('confirm').querySelector('p').textContent=id?'Wenn du neu beginnst, wird der bisherige Kontrollpunkt dieses Einsatzes auf dieser Stufe ersetzt. Bestzeiten und Funde bleiben erhalten.':'Der bisherige Kontrollpunkt wird beim Start überschrieben.'
  dialog('confirm')
  $('no').focus()
 }
 function keepProgress(){
  if(replaceOp){showMissions();$('restart-'+replaceOp)?.focus()}
  else sonder.erste('new')
 }
 function report(){
  if(s.hof){
   controls.flush();unlock();audio.pause(true);strip.reset();$('game').hidden=true
   dialog('hofEnde');hofUI.bilanz(s);einsatz.bilanz(s);return
  }
  if(s.sw){controls.flush();unlock();audio.pause(true);strip.reset();$('game').hidden=true;swiss.bericht(s);return}
  if(shift.report(s)){controls.flush();unlock();audio.pause(true);strip.reset();$('game').hidden=$('skip').hidden=true;return}
  controls.flush();unlock();audio.pause(true);strip.reset()
  $('game').hidden=true;dialog('report')
  const m=editions[s.op]
  $('report').querySelector('h2').textContent=m.title
  $('report').querySelector('p').textContent=s.op==='depot'&&s.flags.weiterfahrt?'Die Neun hält am Hardturm. Die falschen Zeitungen bleiben im Wagen.':m.result
  $('score').textContent=score(s)+'\n'+fileRun(s)+(s.flags.secret?'\nSonderdruck gesichert':'')
 }
 let startbonus=false
 function bonus(h){return buche(h,100000,'Bonus-Credits','bonus')}
 function überleben(optionen){
  const neu=werkhofStart(newGame(),undefined,optionen)
  neu.hof.platz83=spielplatz()
  if(startbonus&&bonus(neu.hof))startbonus=false
  begin(neu)
 }
 function nochmal(){überleben({stufe:s.hof.stufe,...s.hof.modus})}
 function menu(fokus){
  if(openWorld){
   scene.add(effektWelt);fx.reset()
   openWorld.dispose()
   openWorld=null
   options.low=scale<.72
   s.hof=null
   camera.near=.048;camera.far=196;camera.layers.set(0)
   camera.updateProjectionMatrix()
   $('view').setAttribute('aria-label','Das Druckhaus Morgenrot in Zürich-West')
   $('view').classList.remove('waermevisier','hofSchwarz','nachtvisier')
   $('game').classList.remove('morgenrot','opFahrt','opSprung','opBord','hofLuft','hofPredator','werkhof')
   $('hofHud').hidden=true
   fokus='huttwil'
   if(new URLSearchParams(location.search).get('einsatz')==='1')history.replaceState(null,'',location.pathname)
   resize()
  }
  const quelle=s.hof?'survival':s.sw?'swissman':s.practice?'practice':s.op||s.mode==='paused'?'sonder':null
  clear();s=newGame();s.mode='title';selectMap();checkpoint=null;unlock();audio.pause(true)
  $('menu').hidden=false;$('game').hidden=true;sonder.aktuell();einsatz.aktuell()
  const ziel=typeof fokus==='string'?fokus:quelle
  if(ziel==='secondShift')sonder.gruppen(ziel)
  else if(ziel)$(ziel)?.focus()
 }
 function begin(next,write=false){
  // Derselbe historische Kontrollpunkt erhält beim Laden dieselbe Nummer.
  if(!next.hof&&!next.practice&&!next.runId)next.runId=['alt',next.op||'story',next.difficulty||'normal',next.plus?1:0,next.checkpoint,Math.round(next.t*120),next.stats.shots].join('-')
  clear(next.probe53);s=next;bugAbbruch();resetFocus(s);checkpoint=s.hof?null:kopie53(s);selectMap();if(!s.hof)playtest?.begin(s,write&&!s.retries);resetTrigger(s.w);audio.unlock();audio.pause(false);controls.lock()
  $('menu').hidden=true;$('game').hidden=false;$('radio7').hidden=!!(s.duel||s.practice||s.sw||s.hof)
  labor.start(s)
  if(write&&!s.hof&&!(s.sw?swiss.speichern(s):persist(s,{chapterStart:!s.retries})))hud.event(s,{type:'hint',text:'Speicher gesperrt · Kontrollpunkte gelten in dieser Sitzung.'})
  hofAnlauf=!!s.hof
  if(s.hof){hofUI.start(s);last=performance.now()}
  else if(s.sw){
   // Die erste Zielzeile kommt aus demselben Auftrag wie Hilfe und Pause.
   last=performance.now()
  }
  else if(s.schwer142)hud.event(s,{type:'hint',text:'160 m · Bewegliche Ziele und zerstörbare Wände · '+(controls.mobile()?'⇄ halten':'Waffenrad öffnen'),duration:4})
  else if(s.probe53)return
  else if(trainingsplatz(s))hud.event(s,{type:'hint',text:controls.mobile()?'⇄ halten · Waffe wählen oder umbauen':(options.bulletTime?'Z Fokus   /   ':'')+'N Feldbefehle   /   U Umbauen   /   Mausrad · Waffen',duration:3.2})
  else if(s.practice&&!s.drill)hud.event(s,{type:'hint',text:controls.mobile()?'⇄ halten · Waffe wählen oder umbauen':'U Umbauen · Mausrad für die Waffenauswahl'})
 }
 function bugAbbruch(){
  const v=eigeneFahrt(s)
  if(v?.pave){discardInput(s);paveAbbruch(v);pad.freeze()}
 }
 function pause(){
  if(openWorld){
   if(s.mode==='feld53')feld53.schliessen(false)
   if(s.mode==='montage')montage.command('back',true)
   if(s.mode==='play')openWorld.pause()
   return
  }
  if(s.mode==='feld53')feld53.schliessen(false)
  bugAbbruch()
  if(s.mode==='montage')montage.command('back',true)
  if(!['play','table','lock','crane','ending','finale'].includes(s.mode))return
  if(s.sw?.n===1)r17Gezeichnet(s,false)
  drohneZurueck(s,emit)
  if(s.hof?.shop)hofUI.schliessen(false)
  if(amDach(s.hof?.mg83)){
   loslassen(s.hof,s.hof.mg83)
   s.hof.sperre=true
  }
  flushBook();if(!s.hof&&!s.sw)logbook.paused(s,checkpoint)
  discardInput(s);if(s.sw)delete s.sw.griff;pausedMode=s.mode;s.mode='paused';controls.flush();resetTrigger(s.w);unlock();audio.pause(true);dialog('escape')
  const training=trainingsplatz(s)
  $('planPause').hidden=!s.sw
  $('trainingChoice').hidden=!s.practice
  $('heavyMode').hidden=!!s.schwer142
  $('rangeMode').hidden=!s.schwer142&&!training&&!s.drill
  $('backToBench').hidden=training||!!s.drill
  $('backToBench').textContent=s.ausArsenal?'Zum Arsenal':s.papier?.vorher||s.papier?.serie.length?'Mit Blatt A zur Werkstatt':'Zur 3D-Werkstatt'
  labor.pause()
  $('combatMode').hidden=training&&!s.probe53
  $('trainingDamage').hidden=!training
  trainingLabel()
  $('checkpoint').textContent=s.probe53?'Probe neu starten':s.hof?'Einsatz neu starten':training?'Wachen neu starten':s.duel?'Duell neu starten':s.practice?'Übung neu starten':'Letzter Kontrollpunkt'
  $('chapter').textContent=s.hof?'Überleben · Werkhof West':s.op?(s.sw?kapitel(editions[s.op]):editions[s.op].name)+' / '+editions[s.op].sections[s.stage-1]:s.practice?'Üben':'Kontrollpunkt 0'+s.checkpoint+'  /  '+names[s.checkpoint]
  $('discretion').hidden=!!(s.hof||s.practice||s.replay)
  if(!$('discretion').hidden)$('discretion').textContent=discretion(s).status
  $('sideQuest').textContent=s.sw||s.hof?'':suggestion(s)
  $('sideQuest').hidden=!$('sideQuest').textContent
  $('pausedGoal').textContent=['ending','finale'].includes(pausedMode)?'Schlusssequenz':objective(s)[0]
 }
 function resume(){
  if(openWorld){openWorld.resume();return}
  if(s.mode!=='paused')return
  // Bei sehr kurzer Pause hat das Gamepad eventuell keinen Menü-Takt gesehen.
  if(s.sw?.dienstVersion===3&&(s.sw.seat==='heli'||s.sw.seat==='ac'))pad.freeze()
  controls.flush();resetTrigger(s.w);s.mode=pausedMode;lag=0;last=performance.now()
  audio.unlock();audio.pause(false);dialog(null);if(s.mode==='play')controls.lock()
 }
 function finish(){
  $('storyScore').textContent=score(s)+'\n'+fileRun(s)
  issues.conclude(s)
  s.mode='credits';unlock();controls.flush();$('game').hidden=true;$('credits').hidden=false
  document.querySelector('.coverpair').replaceChildren(pages[0],front(images,photo,true,s))
  audio.pause(true)
 }
 const logbook=career(dialog,begin,menu)
 const montage=materialausgabe(()=>s,controls,emit,(offen,blur)=>{
  lag=0;last=performance.now();previous=null;pad.freeze();audio.pause(offen||!!blur||!!openWorld?.muted())
  if(!offen&&openWorld)openWorld.synchronisieren()
 })
 const feld53=feldmenue53(()=>s,controls,audio,emit,()=>{pad.freeze();lag=0;last=performance.now();previous=null})
 const wahl=unterwahl(()=>s,pause,resume,dialog)
 const pad=leitstand(()=>s,pause,resume,dialog,emit,options,montage,wahl)
 // WebKit kann bei raschem Neuladen noch die Grafikspeicher alter Tabs halten.
 // Beim Zurückblättern aus dem Seitencache muss der Kontext intakt bleiben.
 let exiting=false,loading=true,losses=0,resuming=null,restored=null
 let restoreTimer
 const graphicsRetry='nassfutter.fehldruck.grafik.neustart'
 function restartGraphics(){
  // Ausschliesslich vor dem Hauptmenü. Ein Neustart pro Tab bis zum
  // nächsten erfolgreichen Bild, damit keine Ladeschleife entstehen kann.
  if(loading&&!exiting){
   try{
    if(!sessionStorage.getItem(graphicsRetry)){
     sessionStorage.setItem(graphicsRetry,'1')
     if(sessionStorage.getItem(graphicsRetry)==='1'){location.reload();return}
    }
   }catch{}
  }
  $('reloadGraphics').hidden=false
 }
 addEventListener('pagehide',e=>{
  if(openWorld)openWorld.save(true)
  else if(s.hof)einsatz.sichern(s)
  flushBook()
  if(e.persisted)return
  exiting=true
  world.surveillance.dispose()
  regen.dispose?.()
  renderer.dispose()
  renderer.forceContextLoss()
 })
 const werkstatt={arms,audio,options,blatt:null,plan:einsatzplan(()=>s)}
 const showMissions=archive(dialog,begin,launch,issues.refresh,werkstatt)
 const swiss=swissMenue({begin,menu,dialog,state:()=>s})
 // Die Einsatzkarte benutzt den laufenden FEHLDRUCK-Client mit
 // demselben Spiel-Renderer und denselben Eingabehandlern.
 async function morgenrot(){
  if(worldLoading||openWorld||s.mode!=='title')return
  worldLoading=true
  clear()
  const load=$('loading'),title=load.querySelector('strong'),status=load.querySelector('span')
  const caption=title.textContent
  $('menu').hidden=true;load.hidden=false
  title.textContent='HUTTWIL';status.textContent='Gelände und Aussenposten laden …'
  s=newGame();s.mode='loading';s.op='huttwil';s.enemies=[];s.items={};s.huttwil={}
  try{
   const {start}=await import('./huttwil/walk.js')
   openWorld=await start({state:s,renderer,camera,controls,pad,hud,arms,options,fehlAudio:audio,feldFX:fx,effektWelt,
    montage,wahl,feld53,emit,menu,pause,resizeView:resize,dialog,
    restartWorld(){
     openWorld.discard()
     menu('huttwil')
     morgenrot()
    },
    cancelInput(){controls.flush();pad.freeze();resetTrigger(s.w)},
    menus(i){
     if(i.einsatz53)return feld53.oeffnen()
     if(i.wahl&&wahl.open())return true
     if(i.umbau||i.load||i.underLoad)return montage.open(i.underLoad?'underLoad':i.load?'load':undefined)
     if(i.laser||i.silencer)radUmbau(s,i.laser?'laser':'silencer',emit)
     return false
    }})
   $('radio7').hidden=true
   $('game').classList.add('morgenrot')
   $('view').setAttribute('aria-label','Huttwil · Operation Morgenrot')
   load.hidden=true;title.textContent=caption
  }catch(error){
   scene.add(effektWelt);fx.reset()
   console.error('Huttwil',error)
   status.textContent='Huttwil konnte nicht geladen werden. '+error.message
   $('reloadGraphics').hidden=false
  }finally{worldLoading=false;last=performance.now()}
 }
 $('huttwil').onclick=morgenrot
 $('rundgang').onclick=()=>location.assign('./huttwil/')
 const sonder=sondermenue(dialog,begin,swiss)
 const shift=secondShift({begin,menu,dialog})
 const einsatz=hofMenue(begin,überleben)
 const hofUI=werkhofAnzeige(()=>s.huttwil?{mode:s.mode,hof:null}:s,controls,pad,emit,{pause:()=>{pause();dialog(null)},resume})
 touchLayout(controls,dialog)
 // Die Wiedergabe hat eine eigene Effektgruppe. Die Originalwelt
 // bleibt pausiert und behält auch ihre flüchtigen Partikel und Spuren.
 let filmFx
 const labor=labor53({dialog,begin,status:()=>s,optionen:options,stufen:wahl51.gore,ton:audio,
  neuerFilm(){
   $('game').hidden=true
   effektWelt.visible=false;effektFilm.visible=true
   filmFx??=createFX(effektFilm,flugmodelle136)
   filmFx.reset()
   audio.reset();audio.pause(false)
  },
  zeichnen(b,dt,k,o,ereignisse,ton,rueckblick){
   camera.position.set(k.x,k.y,k.z)
   camera.rotation.set(-k.neigung,-k.winkel,0,'YXZ')
   camera.fov=innerWidth<innerHeight?77:54
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   hof.update(b,o)
   o.film53=true
   o.versteckt51=sicht51(b,o)
   if(rueckblick)for(const {f,alter,treffer} of rueckblick){
    filmFx.abdruecke56(standbild53(f),treffer,alter,o,b)
   }
   if(ton)audio.update(b,dt,k)
   for(const e of ereignisse){
    if(ton){
     if(e.type==='sound')audio.play(e.name,e.pos,e.detail)
     if(e.type==='nachstoss')audio.play('nachstoss',e.at,e)
     if(e.type==='shot'||e.type==='mechanic')audio.waffenton(e,b.t)
     if(e.type==='hostile')audio.shot(e.id,false,e.pos,b.t,null,e.alt,e.attacker)
     if(e.type==='raupenschuss')audio.shot(e.id,false,e.pos,b.t)
     if(e.type==='say'&&e.actor!=null&&e.text&&!audio.speaking()){
      const figur=b.enemies[e.actor]
      if(figur?.hp)audio.voice(e.speaker||'Wache',e.pos,e.text,figur)
     }
    }
    filmFx.event(b,e,o)
   }
   actors.update(b,dt,{...o,camera,spielansicht:true,viewHeight:renderer.domElement.height})
   filmFx.update(b,dt,o)
   renderer.render(scene,camera)
  },
  schliessen(){
   $('game').hidden=false
   effektWelt.visible=true;effektFilm.visible=false
   audio.reset();audio.pause(true);actors.select(s)
   render(0);last=performance.now()
  }
 })
 const on=(id,fn)=>$(id).addEventListener('click',fn)
 on('survival',()=>überleben());on('hofNeu',nochmal);on('hofHeim',menu)
 on('archiveClose',sonder.aktuell)
 on('new',()=>launch(null,!!load()))
 on('no',keepProgress);on('yes',()=>launch(replaceOp))
 on('continue',()=>begin(load()||newGame()));on('practice',()=>begin(fresh(null,'combat')))
 on('rangeMode',()=>trainingStart(false))
 on('backToBench',()=>{
  const ziel=s.ausArsenal?'arsenal':'werkstatt'
  werkstatt.blatt=vorlage(s)??werkstatt.blatt
  menu('archiveButton')
  $('archiveButton').click()
  werkstatt.vonProbe=ziel
  try{$('benchOpen').click()}finally{werkstatt.vonProbe=false}
 })
 on('combatMode',()=>trainingStart(true))
 on('heavyMode',()=>trainingStart('schwer'))
 function trainingLabel(){
  const enabled=s.trainingDamage!==false
  $('trainingDamage').textContent='Spielerschaden · '+(enabled?'Ein':'Aus')
  $('trainingDamage').setAttribute('aria-pressed',String(enabled))
 }
 on('trainingDamage',()=>{s.trainingDamage=s.trainingDamage===false;trainingLabel()})
 on('again',()=>begin(s.plus?newPlus():fresh(),true))
 let tipps=0
 function einstellungen(){
  tipps=0;$('hofBonus').hidden=true
  dialog('settings');$('close').focus()
 }
 on('optionsTitel',()=>{
  if(++tipps!==5||s.huttwil||!s.hof&&s.mode!=='title')return
  const panel=$('hofBonus'),knopf=panel.querySelector('button'),anzeige=panel.querySelector('small')
  panel.hidden=false
  function anzeigen(){
   knopf.textContent=s.hof?'Überleben · +100’000 Cr':startbonus?'Startbonus entfernen':'Nächster Werkhof · +100’000 Cr'
   anzeige.textContent=s.hof?'Guthaben · '+credits(s.hof.geld):
    startbonus?'Aktiv für den nächsten neuen Einsatz':'Einmaliger Bonus für einen neuen Einsatz'
  }
  knopf.onclick=()=>{
   if(s.hof)bonus(s.hof)
   else startbonus=!startbonus
   anzeigen()
  }
  anzeigen()
 })
 on('options',einstellungen);on('pauseOpt',einstellungen)
 on('close',()=>{const pause=s.mode==='paused';dialog(pause?'escape':null);$(pause?'pauseOpt':'options').focus()})
 on('home',menu);on('pause',pause);on('resume',resume)
 // Nach einer Blickgeste kann ein Touch-Paar ohne anschliessenden Klick
 // eintreffen. Ein zweiter Aufruf beim regulären Klick ist im Pausenmodus inert.
 $('pause').addEventListener('pointerup',e=>{
  if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===$('pause')){
   e.preventDefault();pause()
  }
 })
 on('checkpoint',retry)
 on('creditsHome',menu)
 on('more',()=>{const id=s.op;menu();showMissions();$(id)?.focus()});on('repeat',()=>launch(s.op));on('backHome',menu)
 function skip(){
  if(s.mode==='crane'){s.kranWeiter=true;return}
  if(s.mode==='finale'){s.mode='report';report()}
  else if(s.mode==='ending')finish()
 }
 on('skip',skip)
 addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||$('ausgabeplan').open||wahl.aktiv()||$('issueReader').open||$('einsatzplan').open||$('bench')?.open)return
  if(['ending','finale'].includes(s.mode)&&['Space','Escape','KeyF'].includes(e.code)){
   e.preventDefault();skip();return
  }
  if(e.code!=='Escape')return
  if($('hofShop').open||$('hofKarte80')?.open||$('hofPlan80').open)return
  if(swiss.escape()||shift.escape()){e.preventDefault();return}
  if(!$('gruppen').hidden){$('gruppenZurueck').click();return}
  if(!$('erstausgabe').hidden){$('erstZurueck').click();return}
  if(!$('hofEnde').hidden){menu();return}
  if(!$('settings').hidden)$('close').click()
  else if(!$('confirm').hidden)keepProgress()
  else if(!$('career').hidden){if(s.mode==='credits')menu();else $('careerClose').click()}
  else if(!$('rangeResult').hidden)menu()
  else if(!$('editions').hidden)$('return').click()
  else if(!$('archive').hidden)$('archiveClose').click()
  else if(!$('report').hidden)$('more').click()
  else if(s.mode==='paused')resume()
 })
 addEventListener('pointercancel',bugAbbruch)
 addEventListener('resize',()=>{bugAbbruch();controls.flush();discardInput(s);resetTrigger(s.w);resize()})
 addEventListener('blur',()=>{controls.flush();pause()})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){controls.flush();pause();audio.pause(true)}
  else{last=performance.now();lag=0;if(s.mode==='ending')audio.pause(false)}
 })
 function lost(){
  if(resuming||exiting)return
  losses++;pause();controls.flush()
  resuming=new Promise(resolve=>{restored=resolve})
  restoreTimer=setTimeout(restartGraphics,loading?3800:8000)
  $('loading').querySelector('span').textContent='Grafik unterbrochen · Verbindung wird wiederhergestellt'
  $('loading').hidden=false
  openWorld?.grafikVerloren()
 }
 $('reloadGraphics').onclick=()=>location.reload()
 $('view').addEventListener('webglcontextlost',e=>{
  if(exiting)return
  e.preventDefault();lost()
 })
 $('view').addEventListener('webglcontextrestored',()=>{
  if(exiting)return
  clearTimeout(restoreTimer);$('reloadGraphics').hidden=true
  strip.reset()
  if(openWorld){
   try{openWorld.grafikWiederDa()}
   catch(error){
    console.error(error)
    $('loading').querySelector('span').textContent='Huttwil · Grafik konnte nicht wiederhergestellt werden'
    $('reloadGraphics').hidden=false
    return
   }
  }else resize()
  last=performance.now();lag=0
  $('loading').hidden=!loading
  restored?.();restored=resuming=null
 })
 function emit(e){
  if(s.probe53)labor.event(s,e)
  if(s.hof){
   if(e.type==='hofPause'){einsatz.abschluss(s);return}
   if(e.type==='hofLeitstelle'){
    $('hofKarteTaste').click()
    if($('hofKarte80').open)$('hofKommando85').click()
    return
   }
   if(e.type==='hofShop'){hofUI.öffnen();return}
   if(e.air){audio.waffenton(e,s.t);return}
   if(['say','save','extraSave','swissSave','storySave','collect','cutting','discovery','motif','werkhofEintritt'].includes(e.type))return
  }else playtest?.event(s,e)
  if(s.drill)trialHit(s,e)
  if(s.sw&&e.type==='waffenfund'){
   const fund=vermerkeFund(e.id)
   if(fund){
    const {anzahl,gesamt,gespeichert}=fund
    const titel=anzahl===gesamt?'Sammlung vollständig':'Archiv · '+GUNS[e.id].name
    hud.event(s,{type:'unlock',text:titel+' · '+anzahl+' / '+gesamt+(gespeichert?'':' · Nur Sitzung')})
   }
   return
  }
  if(e.type==='swissSave'){
   checkpoint=kopie53(s);checkpoint.sw.breach=0;delete checkpoint.sw.griff
   if(!swiss.speichern(s))hud.event(s,{type:'hint',text:'Kontrollpunkt nur in dieser Sitzung'})
   return
  }
  if(e.type==='paveton'){audio.paveton(e.aktion);return}
  if(e.type==='sitzwechsel'){discardInput(s);controls.flush();pad.freeze();previous=null;strip.reset();return}
  if(s.sw&&['cutting','discovery','extraSave','save','storySave','collect'].includes(e.type))return
  if(s.sw&&e.type==='hint'&&controls.mobile()){
   const text=e.text.replace('W / S · Gas und Bremse     A / D · Lenken','Stick · Gas, Bremse, Lenken ·')
    .replace('WASD · Fahren','Stick · Fahren').replace('Rad / M · Zoom    R · Wärmebild','Zoom und Wärmebild')
    .replace('B · Rückblick','Rückblick').replace('B · Kaliber','Kaliber wechseln').replace('B · Kanone / MG','Kanone / MG').replace('B wechselt die Ladung','Ladung wechseln')
    .replace('F zum Aussteigen','Aktion zum Aussteigen').replace('F zum Aufstehen','Aktion zum Aufstehen')
   e={...e,text}
  }else if(s.sw&&e.type==='hint'&&eingabeart==='pad'){
   e={...e,text:e.text.replace('W / S · Gas und Bremse     A / D · Lenken','Stick · Gas, Bremse, Lenken ·')
    .replace('WASD · Fahren','Stick · Fahren').replace('Rad / M · Zoom    R · Wärmebild','Y · Zoom    X · Wärmebild')
    .replace(/\bB\b/g,'RB').replace(/\bF\b/g,'A')}
  }
  const reward=!s.hof&&!s.sw&&recordEvent(s,e)
  if(reward)hud.event(s,{type:'hint',text:reward,duration:3.5})
  if(e.type==='paperSwitch'){
   controls.flush();pad.freeze();audio.reset();strip.reset();hud.reset();fx.reset()
   return
  }
  if(!s.practice&&e.type==='cutting'){book.paper[e.id]=true;flushBook(true)}
  if(!s.practice&&e.type==='discovery'&&Object.hasOwn(book.found,e.id)){
   book.found[e.id]=true
   const konflikt=fundKonflikt(s.w,e.id,s)
   const aktiv=!konflikt&&fitVariant(s.w,e.id,s),saved=flushBook(true)
   const meldung=aktiv?(saved?'Umbau aktiv und im Archiv':'Umbau für diese Sitzung'):
    (saved?'Im Archiv':'Für diese Sitzung')+' · '+(konflikt||'Reserve voll, aktuelle Ladung bleibt')
   hud.event(s,{type:'unlock',text:VARIANTS[e.id].name+' · '+meldung})
  }
  if(!s.practice&&!s.duel&&(e.type==='extraSave'||e.type==='save')){
   checkpoint=kopie53(s)
   if(!persist(s))hud.event(s,{type:'hint',text:'Sicherung nur für diese Sitzung'})
  }
  else if(e.type==='storySave'&&!s.replay&&!s.practice){
   checkpoint=kopie53(s)
   if(!persist(s,{chapterStart:false}))hud.event(s,{type:'hint',text:'Entscheidung nur in dieser Sitzung gesichert'})
  }
  else if(!s.practice&&e.type==='collect'){
   const n=collected().length,ok=collect(s.op),v=collected().length
   const reward=VARIANTS[Object.keys(variants).find(id=>variants[id]===v)]?.name
   const bonus=v>n&&reward?' · '+reward+' frei':''
   hud.event(s,{type:'hint',text:'Sonderdruck '+v+'/5'+(bonus||'')+(ok?'':' · Nur Sitzung')})
  }
  else if(e.type==='shot'||e.type==='mechanic'||e.type==='dry')audio.waffenton(e,s.t)
  else if(e.type==='raupenschuss')audio.shot(e.id,false,e.pos,s.t)
  else if(e.type==='hostile')audio.shot(e.id,false,e.pos,e.time??s.t,null,e.alt,e.attacker)
  else if(e.type==='motif')audio.motif(e.name)
  else if(e.type==='nachstoss')audio.play('nachstoss',e.at,e)
  else if(e.type==='sound')audio.play(e.name,e.pos,e.detail)
  else if(e.type==='focusStart'){strip.reset();audio.play('focusStart')}
  else if(e.type==='kill'&&!s.hof&&!s.sw?.seat&&!amPult(s))strip.start(s,e,options)
  else if(e.type==='dead'||e.type==='ending'||e.type==='finale'){bugAbbruch();controls.flush();unlock();strip.reset()}
  hud.event(s,e);fx.event(s,e,options,emit)
 }
 function render(delta){
  const title=s.mode==='title',end=s.mode==='ending',final=s.mode==='finale',crane=s.mode==='crane'&&s.kranZeit>=FREI,p=s.p
  if(s.mode==='table'||s.mode==='lock')delta=0
  const ratio=innerWidth/innerHeight
  options.leftHanded=$('touch').classList.contains('mirrored')
  const umbau=montage.view(options.leftHanded,options.motion)
  const hand=pultGriff(s,options)
  finds(s)
  if(!s.sw){
   sichtbereich(camera,s)
   if(edition&&!final)edition.update(s,delta,options)
  }
  if(final)edition.finale(camera,s,clamp((s.t-s.finalAt)/6),options)
  else if(crane)edition.crane(camera,s,options)
  else if(title){
   camera.fov=ratio<1?76:57
   camera.position.set(21.7,1.97,78.9)
   camera.lookAt(ratio<1?15.85:13.25,ratio<1?1.22:2.8,70.5)
  }else if(end){
   const ted=tedPosition(s),u=clamp((s.t-s.endAt)/1.7)
   const follow=options.motion?0:1-u*u*(3-2*u)
   const out=options.motion?0:clamp((s.t-s.endAt-4.4)/4.6),pull=out*out*(3-2*out)
   camera.fov=51+7*pull;camera.position.set(17.31+pull*.94,1.73+.76*pull,74.6+pull*.6)
   camera.lookAt(15.81+(ted.x-15.91)*follow,1.23+(ted.y-1.07)*follow,74.05+(ted.z-74.02)*follow)
   // Vier Schlusseinstellungen mit dem tatsächlich freigelegten Beleg.
   const age=s.t-s.endAt
   if(age>=9.59){
    const f=options.motion?.47:clamp((age-9.59)/5.61),d=f*f*(3-2*f)
    const [start,target,pan,focus]={
     original:[[17.32,1.27,74.26],[15.92,1.065,74.05],[-.35,.15,-.23],42],
     tour:[[17.21,1.43,75.29],[15.88,1.36,74.82],[-.56,.05,-.43],38],
     foto:[[17.25,1.52,72.97],[15.86,1.41,73.48],[-.6,-.07,.47],39],
     bund:[[17.17,1.56,74.1],[15.91,1.37,74.1],[1.51,.52,.32],54]
    }[outcome(s)]
    camera.fov=focus+(ratio<.9?15:0)
    camera.position.set(...start.map((v,i)=>v+pan[i]*d));camera.lookAt(...target)
   }
  }else{
   const eye=eyes(p),a=clamp(playerBlend(s,lag/dt))
   if(previous){eye.x+=(previous.x-eye.x)*(1-a);eye.y+=(previous.y-eye.y)*(1-a);eye.z+=(previous.z-eye.z)*(1-a)}
   camera.position.copy(eye)
   const kick=weaponKick(s,options.impulse,options.motion),drift=breath(s)
   camera.rotation.set(p.pitch+kick+drift.pitch,-p.yaw-drift.yaw,0,'YXZ')
   controls.frame(kick,drift,camera.rotation.x)
   camera.fov=blickfeld(umbau?{...s.w,aim:s.w.aim*Math.max(0,1-umbau.time/.14)}:s.w,ratio,options.fov)
  }
  const frei=!s.hof?.mg83&&!s.hof?.ego83&&!s.hof?.luft&&!s.sw?.seat&&!amPult(s)
  const fernbild=!title&&frei&&!end&&!final&&!crane&&!umbau&&!s.pose&&sensor(s)
  if(fernbild){
   camera.position.set(fernbild.x,fernbild.y,fernbild.z)
   camera.rotation.set(fernbild.pitch,-fernbild.yaw,0,'YXZ')
   camera.fov=fernbild.fov
  }
  if(s.hof){
   const q=hofBlick(s.hof)
   // Der gegenüberliegende Kartenrand muss auch vom äusseren Orbit
   // sichtbar bleiben. Beim Ausstieg stellt sichtbereich die Nähe zurück.
   camera.far=q?Math.max(540,q.far||0):s.hof.systeme.ac?630:350
   if(q){
    camera.near=q.y<2 ? .048 : .45
    camera.position.set(q.x,q.y,q.z);camera.rotation.set(q.pitch,-q.yaw,q.roll||0,'YXZ')
    s.hof.format=ratio;camera.fov=q.fov;controls.frame(0,{yaw:0,pitch:0},s.p.pitch)
   }
   if(s.hof.mg83&&!q){
    const b=s.hof.mg83
    camera.position.copy(visier88(b))
    const blick=amDach(b)?b:p
    camera.rotation.set(blick.pitch,-blick.yaw,0,'YXZ')
    camera.fov=amDach(b)?2*Math.atan(Math.tan(32*Math.PI/180)/(s.hof.fernblick86?.zoom90||1))*180/Math.PI:s.hof.fernblick86?.zoom?24:64
   }
   west.update(s,options,camera.position)
   const profil=s.hof.profil83
   hofWetter(s,camera.position,profil?{...options,low:profil===1}:options)
   // Kurzer optischer Rückstoss ohne Verstellung der Zielachse.
   if(q&&!options.motion&&s.hof.luft.pull)camera.fov+=q.fov*.045*s.hof.luft.pull**2*options.impulse
   if(besetzung!==s.hof.version){actors.select(s);besetzung=s.hof.version}
  }
  if(s.sw){
   const q=!hand&&drohnenBlick(s)||fahrtBlick(s,editions[s.op],options)
   sichtbereich(camera,s,q)
   if(q){
    camera.position.set(q.x,q.y,q.z)
    camera.rotation.set(q.pitch,-q.yaw,q.roll||0,'YXZ')
    camera.fov=q.fov
    controls.frame(0,{yaw:0,pitch:0},s.p.pitch)
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   // Sichtweite und Wärmebild brauchen die Pose dieses Bildes.
   edition.update(s,delta,options,camera.position)
   flotte.update(s,delta,options)
  }
  else{camera.updateProjectionMatrix();camera.updateMatrixWorld()}
  if(bahn142?.root.visible)bahn142.update(s,options)
  else if(hof?.root.visible)hof.update(s,options)
  else if(!west&&!edition){world.update(s,delta,options);papers(s);night(s,options)}
  pickups.update(s,delta)
  options.versteckt51=sicht51(s,options)
  actors.update(s,delta,{...options,camera,spielansicht:true,viewHeight:renderer.domElement.height})
  const inHand=!unbewaffnet(s)&&frei&&!umbau&&!title&&!end&&!final&&!crane&&s.mode==='play'
  camera.userData.laufziel=inHand&&!fernbild?laufziel(s,camera):null
  const handOptionen=camera.userData.laufziel?{...options,laufziel:camera.userData.laufziel}:options
  const outlet=inHand?arms.outlet(renderer,s,delta,handOptionen,camera,fx.auswurfOffen()):null
  fx.update(s,delta,options,outlet,clamp(lag/dt),inHand?arms.austritt:null,inHand?arms.auswurf:null)
  if(story.visible)world.surveillance(renderer,scene,s,options)
  regen(s,options)
  // Partikel, Himmel und der separate Waffenpass teilen dieselbe Palette.
  // HUD und Menüs liegen auf einer eigenen Zeichenfläche.
  renderer.domElement.classList.toggle('hofSchwarz',!!(s.hof?.luft?.waerme&&s.hof.schwarz||s.hof?.fernblick86?.waerme===2))
  renderer.domElement.classList.toggle('waermevisier',waermeVisier(s))
  renderer.domElement.classList.toggle('nachtvisier',nachtVisier(s))
  const wetter=wetterSicht142(s),nebel=scene.fog
  if(wetter<1){
   const f=1-wetter
   wetterNebel142.density=.045*f;scene.fog=wetterNebel142
  }
  if(s.hof)zweitbild.live(s)
  renderer.render(scene,camera)
  if(s.hof)zweitbild.wiederholung(s.hof)
  if(wetter<1)scene.fog=nebel
  if(title)return
  if(umbau){
   arms.render(renderer,{...s,montage:umbau},0,options)
   montage.lines(arms.anchors())
   return
  }
  if(frei&&!end&&!final&&!crane)strip.render(s,options)
  if(hand)arms.render(renderer,{...s,pose:{id:'use',start:s.sw.adlerauge.drohnen.aktiv.ab,duration:.21}},delta,options)
  if(!fernbild&&!unbewaffnet(s)&&frei&&!end&&!final&&!crane&&s.mode!=='dead')arms.render(renderer,s,delta,handOptionen)
  if(s.sw?.n===2)torbild(renderer,scene,camera,s)
  hud.draw(s,options,controls.mobile())
  if(s.hof)hofUI.anzeigen(s)
 }
 function trialReport(){
  s.mode='trial';controls.flush();unlock();audio.pause(true);strip.reset()
  $('game').hidden=true;logbook.result(s)
 }
 function aktionsmenü(input){
  if(s.hof?.mg83||s.hof?.ego83||s.hof?.luft||s.hof?.shop||s.hof?.sperre)return false
  if(unbewaffnet(s)||s.sw?.seat||amPult(s)||s.mode!=='play'||input.inputLocked)return false
  if(input.einsatz53)return feld53.oeffnen()
  if(input.wahl&&wahl.open())return true
  if((input.umbau||input.load||input.underLoad)&&montage.open(input.underLoad?'underLoad':input.load?'load':undefined)){
   render(0);return true
  }
  if(input.laser||input.silencer)radUmbau(s,input.laser?'laser':'silencer',emit)
  return false
 }
 function animate(now){
  requestAnimationFrame(animate)
  if(worldLoading)return
  if(openWorld){
   if(exiting||resuming||document.hidden)return
   if(s.mode!=='feld53')pad.poll(now)
   options.mobile=controls.mobile()
   last=now
   openWorld.frame(now)
   return
  }
  // Der Browser kann nach dem Kartenaufbau noch einen Zeitstempel von
  // vor dem Klick liefern. Erst nach dem ersten sichtbaren Bild beginnt
  // die Vorbereitung bzw. die gesicherte Wellenpause.
  if(s.hof&&now<last)return
  const elapsedMs=now-last;last=now
  if(s.mode==='feld53')return
  if(labor.aktiv){
   if(!document.hidden&&!gl.isContextLost())labor.frame(clamp(elapsedMs*.001,0,.1))
   return
  }
  if(!exiting&&!resuming&&!document.hidden)pad.poll(now)
  if(exiting||resuming||document.hidden||s.mode==='paused'||s.mode==='credits'||s.mode==='report'||s.mode==='trial')return
  if(s.mode==='dead'&&$('game').hidden)return
  if(hofAnlauf&&s.hof&&s.mode==='play'){
   hofAnlauf=false
   render(0);last=performance.now();return
  }
  if(s.mode==='montage'){render(0);return}
  if(s.sw&&s.mode==='play'){
   // Eigene Uhr für die Abnahme. Die Physik begrenzt die Nachholzeit bei
   // langsamen Bildern, die Zeit am sichtbaren Spielfeld läuft dennoch weiter.
   const sekunden=Math.max(0,elapsedMs/1000)
   if(s.sw.n===1)r17Bildbeginn(s,sekunden)
   s.sw.bildzeit+=sekunden
   s.sw.rows[s.stage-1].bildzeit+=sekunden
  }
  if(!s.hof)playtest?.frame(s,elapsedMs,options.phoneMix)
  const delta=clamp(elapsedMs*.001,0,.1)
  if(s.mode==='title'){if(!$('hofPlan80').open&&!$('bench')?.open&&!$('arsenal').open&&!$('einsatzplan').open){s.t+=delta;render(delta)}return}
  options.mobile=controls.mobile()
  spurProfil52(s,options)
  fallProfil(s,options)
  const worldBefore=s.t
  const ungedeckelt=lag+Math.max(0,elapsedMs*.001)
  lag=Math.min(lag+delta*(s.probe53?.tempo??1),.1)
  // Am Flugpult bleibt die Flugbahn im selben Zeitraster wie die Physik.
  // Sonst holt ein blockiertes Bild ganze Sekunden in zwölf Takten nach.
  const hofDt=s.hof?.luft?dt:dt+(ungedeckelt-lag)/Math.max(1,Math.floor((lag+1e-8)/dt))
  while(lag>=dt-1e-8){
   const before=eyes(s.p),time=s.t,mode=s.mode
   const input=pad.merge(controls.sample(now-lag*1000+dt*1000),s,dt)
   if(aktionsmenü(input))return
   if(!s.hof){playtest?.sample(s);if(!s.sw)countTime(s)}
   if(s.sw?.n===2&&!s.sw.evidence)klotenBlick(s,projektion,innerWidth/innerHeight,options.fov,lag-dt<dt-1e-8)
   if(s.hof){input.hofDt=hofDt;einsatz.sichern(s)}
   const luft=s.hof?.luft
   if(options.blutverlust)s.blutverlust51=true
   else if(s.blutverlust51)delete s.blutverlust51
   step(s,input,dt,emit);controls.applied(s,input);lag-=dt
   if(s.probe53)labor.bild(s)
   if(luft&&!s.hof.luft){controls.flush();pad.freeze();resetTrigger(s.w);previous=null}
   if(mode==='play'||s.t!==time)previous=before
   if(s.hof&&s.mode==='report')break
   if(s.duel&&logbook.finished(s)){trialReport();return}
   if(s.drill&&finishTrial(s)){trialReport();return}
   if(mode!==s.mode){
    controls.flush()
    if(s.mode==='table'||s.mode==='lock'){previous=null;resetTrigger(s.w);unlock()}
    if(s.mode==='crane'||mode==='crane'){previous=null;resetTrigger(s.w)}
    if(s.mode==='play')controls.lock()
   }
  }
  if(s.mode==='report'){report();return}
  if(s.mode==='dead'&&s.t-s.died>1.28){
   if(s.sw?.adlerauge?.zug.verloren){
    audio.pause(true);$('game').hidden=true
    swiss.niederlage(s,retry)
   }else retry()
   return
  }
  if(s.mode==='ending'&&s.t-s.endAt>15.32){finish();return}
  audio.update(s,delta);render(Math.max(0,s.t-worldBefore))
  if(s.sw?.n===1)r17Gezeichnet(s,s.mode==='play'&&!document.hidden&&!gl.isContextLost()&&
    !$('game').hidden&&!$('hint').hidden&&$('hint').textContent===r17Text)
  regulate(elapsedMs,delta)
 }
 function regulate(elapsedMs,delta){
  if(options.quality==='ultra')return
  if(elapsedMs<250){mean+=elapsedMs;samples++}
  elapsed+=delta
  if(elapsed>1.6&&samples>6){
   const ms=mean/samples,old=scale
   const target=controls.mobile()?33:19
   scale=clamp(scale+(ms>target*1.33?-.1:ms<target*.84?.06:0),controls.mobile()?.55:.65,1)
   if(scale!==old)resize()
   options.low=scale<.72;elapsed=mean=samples=0
  }
 }
 resize();menu();$('menu').hidden=true
 async function prepareGraphics(){
  render(0);fx.prepare(renderer)
  renderer.compile(scene,camera)
  // Auch verdeckte Hallen und die Handkamera brauchen beim ersten Einsatz
  // Vertexpuffer. Im Ladebild reicht ein winziges Zeichenfenster für den Upload.
  const warm=newGame()
  warm.stage=5;warm.t=1;warm.flags.swap=true;warm.bossAt=1
  Object.assign(warm.p,{x:47,y:0,z:36});actors.update(warm,0,options)
  renderer.setScissorTest(true);renderer.setScissor(0,0,4,4)
  try{arms.render(renderer,warm,0,options)}finally{renderer.setScissorTest(false)}
  try{await strip.prepare()}finally{fx.reset()}
 }
 // Beim Neustart können die ersten asynchronen Bildtransfers abbrechen,
 // während WebKit gerade den WebGL-Kontext erneuert.
 for(let attempt=0;attempt<3;attempt++){
  if(gl.isContextLost())lost()
  if(resuming)await resuming
  const turn=losses
  try{
   renderer.setRenderTarget(null)
   await prepareGraphics()
   if(!gl.isContextLost()&&turn===losses)break
  }catch(err){
   if(!gl.isContextLost()&&turn===losses)throw err
  }
  if(attempt===2)throw Error('Grafikkontext beim Laden mehrfach unterbrochen')
 }
 render(0)
 loading=false
 try{sessionStorage.removeItem(graphicsRetry)}catch{}
 $('menu').hidden=false;$('loading').hidden=true;last=performance.now();requestAnimationFrame(animate)
 if(new URLSearchParams(location.search).get('einsatz')==='1')morgenrot()
}
boot().catch(e=>{
 console.error(e?.message||String(e),e?.stack||'');$('loading').hidden=true;$('fail').hidden=false
 $('fail').querySelector('p').textContent='Die Druckerei konnte nicht geladen werden. Öffne das Spiel über einen lokalen HTTP-Server mit WebGL 2.'
})
