import {speicher50,breite50,weite50} from './teile50.js'
import {modellwinkel,werkstattlage} from './werkstatt-winkel.js'
import {detailProben,sonderproben,vorlagenproben} from './werkstatt-sonderprobe.js'
import {feldprobe} from './werkstatt-feld56.js'
import {drehgrenzen57} from './werkstatt-grenzen57.js'
import {kitDetails,kitStufe,kits,kitTraeger} from './werkstatt-kits.js'
import {modulText} from './werkstatt-33.js'
import {sdLauf,sdHinweis} from './werkstatt-sd.js'
import {waffenklassen} from './werkstatt-klassen.js'
import {modernisiert,freieUmbauten,vorlage,entwurf,geaendert} from './werkstatt-vorschlag.js'
import {belag} from './werkstatt-belag.js'
import {fundplaetze} from './swiss-planmarke.js'
// Die Werkbank läuft nur bei Eingaben im geöffneten Archiv. Die Vorlage
// einer Waffe wird getrennt von der Munition laufender Spielstände gehalten.
import {groups,validConfig,waehleTeil,config,festeMündung,muendungsText} from './ausruestung.js'
import {festerLauf} from './werkstatt-teile.js'
import {ansichten,sichtbareTeile,trenneSchild} from './werkstatt-schild.js'
import {schlittenVergleich} from './werkstatt-vergleich.js'
import {waffenbank} from './werkstatt-bank.js'
import {modelle as ids,modellsuche,fundTreffer} from './werkstatt-suche.js'
import {makeGun,profilwert,applyDefault} from './weapons.js'
import {printStats,vergleich} from './werkstatt-daten.js'
import {player} from './werkstatt-player.js'
import {benchModel} from './arms.js'
import {plateLight} from './arms-mesh.js'
import {unterTypen,unterName} from './unterlauf.js'
import {loadTypes,loadName,effectOf} from './munition.js'
import {GUNS,VARIANTS,weaponSpec,variantFor,loads,takesLoad,cartridge,usesMagazine} from './weapons.js'
import {profiles,saveProfiles} from './werkstatt-profil.js'
import {freigegeben,preferred,variants,waffenfunde} from './progress.js'
import {book} from './bilanz.js'

const T=globalThis.THREE
const html=`
 <header><div><small>MORGENROT &nbsp; / &nbsp; MATERIALAUSGABE</small><h2 id="benchTitle">Werkstatt</h2></div>
   <div class="benchActions"><button id="benchTry">Am Schiessstand testen</button><button id="benchClose">Zurück</button></div></header>
 <div class="benchSearch">
  <label><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="10" cy="10" r="6.8"/><path d="M15 15l6 6"/></svg>
   <input type="search" id="benchSearch" aria-label="Modell, Teil, Munition, Klasse oder Fundort suchen" placeholder="Modell, Teil, Film, Update" autocomplete="off" spellcheck="false" enterkeyhint="search">
  </label>
  <div role="group" aria-label="Waffenklassen">
   <button data-katalog="alle">Alle</button>
   ${waffenklassen.map(k=>'<button data-katalog="'+k.key+'" title="'+k.name+' · '+k.ids.length+'">'+k.label+'</button>').join('')}
   <button data-katalog="142" title="Modelle 139–142">Feldausrüstung</button>
   <button data-katalog="138" title="Bodendrohne und Magnetgewehr">Prototypen</button>
   <button data-katalog="136" title="Modelle 129–136">Einsatz 8</button>
   <button data-katalog="128" title="Modelle 121–128">Doppelspiel</button>
   <button data-katalog="akimbo" title="Als Waffenpaar nutzbar">Akimbo</button>
  </div>
  <output id="benchCount" aria-live="polite"></output>
 </div>
 <div class="benchCollection">
  <div><span id="benchSammlung"></span><progress aria-label="Gefundene Modelle" id="benchProgress"></progress></div>
  <div role="group" aria-label="Nach Sammlung filtern">
   <button data-katalog="gefunden">Gefunden</button><button data-katalog="offen">Offen</button>
  </div>
 </div>
 <div id="benchEmpty" hidden><p>Kein Modell passt zu dieser Auswahl.</p><button>Alle Modelle anzeigen</button></div>
 <section class="benchSheet">
  <div class="benchArt">
   <div id="benchViews" role="group" aria-label="Schildansicht" hidden></div>
   <div class="benchStage">
    <canvas id="benchCanvas" tabindex="0" aria-label="3D-Modell drehen mit Ziehen oder Pfeiltasten"></canvas>
    <span id="benchNumber"></span><span id="benchPhase" hidden></span><span id="benchAngle"></span>
    <button id="benchGriffblick" aria-pressed="false">Griff ansehen</button>
   </div>
   <div id="benchClips" role="group" aria-label="Modell und Animationen">
    <button data-clip="model">Modell</button><button data-clip="shot">Schuss</button>
    <button data-clip="reload">Nachladen</button><button data-clip="inspect">Prüfen</button>
    <button data-clip="install" hidden>Einbau ansehen</button>
    <button data-clip="schaft" hidden>Schaft bewegen</button>
    <button data-clip="under" hidden>Unterlauf testen</button>
   </div>
   <div id="benchProben" role="group" aria-label="Sonderproben" hidden></div>
   <div id="benchWechsel" role="group" aria-label="Art des Magazinwechsels" hidden>
    <button id="benchLeer" title="Leeres Magazin wechseln">Leer</button>
    <button id="benchTaktisch" title="Restmagazin behalten">Taktisch</button>
    <button id="benchSchnell" title="Halbvolles Magazin abwerfen">Schnell</button>
    <button id="benchSprung" title="Beim Loslassen anhalten">Abwurf</button>
   </div>
   <div id="benchKameras" role="group" aria-label="Kamera der Animation" hidden>
    <button id="benchHand">Hand</button><button id="benchRundum">Rundum</button><button id="benchDetail">Detail</button>
    <button id="benchPaar" title="Beide Waffen und Hände gemeinsam verfolgen" hidden>Paar</button>
   </div>
   <div id="benchTransport" hidden>
    <button id="benchPlay">Pause</button>
    <input type="range" id="benchTime" min="0" max="1" step="0.001" value="0" aria-label="Position der Animation">
    <button id="benchSpeed" title="Halbe Geschwindigkeit" aria-label="Halbe Geschwindigkeit">½×</button>
    <button id="benchExtraLangsam" title="Achtfache Zeitlupe" aria-label="Achtfache Zeitlupe">⅛×</button>
    <button id="benchSound">Ton an</button>
   </div>
   <div id="benchSchritte" hidden>
    <button id="benchVorher" aria-label="Einen Takt zurück" title="Einen Takt zurück">−1</button>
    <select id="benchMarken" aria-label="Zu einem Handgriff springen"></select>
    <button id="benchNachher" aria-label="Einen Takt vor" title="Einen Takt vor">+1</button>
   </div>
   <div class="benchTools" id="benchTools">
    <button id="benchHome" title="Ansicht zurücksetzen" aria-label="Ansicht zurücksetzen">Zentrieren</button>
    <button id="benchAuswurf" hidden>Auswurf</button>
    <button id="benchAbwurf" hidden title="Magazinabwurf in Zeitlupe ansehen">Abwurf</button>
    <button id="benchHaende" hidden aria-pressed="true" aria-label="Hände in der Detailansicht anzeigen" title="Hände in der Detailansicht ein- oder ausblenden">Hände an</button>
    <label>Zoom <input type="range" id="benchZoom" min="70" max="210" value="100"></label>
   </div>
   <label class="benchSurface">Gebrauchsspuren
    <input id="benchPatina" type="range" min="0" max="100" step="1" value="18" aria-label="Gebrauchsspuren in der Vorschau">
    <output id="benchAbrieb" for="benchPatina">18 %</output>
   </label>
   <small id="benchRotate">Zum Drehen ziehen oder die Pfeiltasten verwenden.</small>
   <div id="benchMeasure">
    <div><button id="benchPaper">Papierprobe starten</button><button id="benchDiscard" hidden>Blatt A lösen</button></div>
    <small id="benchReference"></small>
   </div>
   <dl id="benchStats"></dl>
  </div>
  <div class="benchForm">
   <label>Modell<select id="benchGun"></select></label>
   <button id="benchWahl" aria-haspopup="dialog">Waffenwahl · Arsenal</button>
   <small id="benchFund" class="teilHinweis"></small>
   <section id="benchVorschlag" aria-labelledby="benchAuswahl">
    <div id="benchKit" hidden>
     <small id="benchKitName"></small>
     <div role="group" aria-labelledby="benchKitName">
      <button data-kit="serie">Original</button>
      <button data-kit="kitmodern">Modernisiert</button>
      <button data-kit="kittaktik">Taktisch</button>
     </div>
     <p id="benchKitInfo"></p>
    </div>
    <div class="musterkopf">
     <i id="benchMuster" aria-hidden="true"></i>
     <div><small id="benchAuswahl">Werkstattvorschlag</small><strong id="benchBelag"></strong></div>
    </div>
    <p id="benchGrund"></p>
    <div id="benchListe"></div>
    <div class="musterwahl">
     <button id="benchVorschau" aria-pressed="false">Vorschau</button>
     <button id="benchModern" hidden>Modernisieren</button>
     <button id="benchFrei" hidden>Freier Umbau</button>
     <button id="benchUebernehmen" hidden>Übernehmen</button>
    </div>
   </section>
   <button id="benchMap" aria-haspopup="dialog" hidden></button>
   <details id="benchCompare">
    <summary>Waffen und Umbauten vergleichen</summary>
    <div class="benchPair" role="group" aria-label="Vergleich wechseln">
     <button id="benchCompareModels" aria-pressed="true">Zwei Modelle</button>
     <button id="benchCompareBuilds" aria-pressed="false">Zwei Umbauten</button>
    </div>
    <label id="benchOtherLabel">Vergleichsmodell<select id="benchOther"></select></label>
    <div id="benchBuilds" hidden>
     <label>A · Vergleichsumbau<select id="benchBuild">
      <option value="serie">Original</option><option value="klassisch">Klassisch</option>
      <option value="modern">Modern</option><option value="frei">Freier Umbau</option>
      <option value="kitmodern">Kit I · Modernisiert</option><option value="kittaktik">Kit II · Taktisch</option>
      <option value="gemerkt" disabled>Eigener Umbau · gemerkt</option>
     </select></label>
     <div class="benchPair">
      <button id="benchPin">Aktuellen Umbau als A merken</button>
      <button id="benchUnpin" hidden>A lösen</button>
     </div>
     <small id="benchDifference" role="status"></small>
    </div>
    <table id="benchTable" aria-label="Spielwerte im Vergleich"></table>
    <small>Beim Doppelschuss siehst du den Gesamtschaden und die grössere Hörweite. Bei Salven zeigt der Takt den Abstand der ersten beiden Schüsse. Die Kapazität gilt pro Hand, Röhre oder Magazin. Ein Strich steht für Werte, die hier entfallen.</small>
   </details>
   <p id="benchAction"></p>
   <label>Umbau<select id="benchVariant"></select></label>
   <p id="benchVariantNote" class="teilSperre"></p>
   <label>Hauptmunition<select id="benchLoad" aria-describedby="benchLadung"></select></label>
   <p id="benchLadung"></p>
   <details id="benchFeld" hidden>
    <summary>Feldteile testen</summary>
    <p>Die Auswahl gilt für die Vorschau und den Schiessstand. Sie wird beim Schliessen verworfen.</p>
    <div id="benchFeldWahl" role="group" aria-label="Feldteile"></div>
    <small id="benchFeldInfo" role="status"></small>
   </details>
   <div id="benchParts"></div>
   <p id="benchNote"></p><p id="benchHandling"></p>
   <button id="benchReset">Dieses Modell zurücksetzen</button>
  </div>
 </section>
 <footer><span id="benchSaved" role="status"></span><span>Gilt für neue Partien und den Schiessstand.</span></footer>`
function turntable(el,vorschau){
 const canvas=el('Canvas'),zoom=el('Zoom'),home=el('Home'),angle=el('Angle')
 const probe=player(el,vorschau,repaint)
 let start,renderer,model,width,height,ratio,yaw,pitch,span,drag,griff,nah=false,frame=0
 const blick=el('Griffblick')
 function fokus(an){
  nah=!!(an&&griff)
  blick.setAttribute('aria-pressed',String(nah))
  blick.textContent=nah?'Gesamtansicht':'Griff ansehen'
 }
 blick.onclick=()=>{fokus(!nah);zoom.value='100';repaint()}
 const scene=new T.Scene(),pivot=new T.Group(),bounds=new T.Box3(),size=new T.Vector3()
 let grenzen
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,7000)
 camera.position.z=3100;scene.add(pivot)
 function repaint(){
  if(frame||!canvas.clientWidth)return
  frame=requestAnimationFrame(jetzt=>{
   frame=0
   if(!model||!canvas.clientWidth||!canvas.clientHeight)return
   if(!renderer){
    renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
   }
   const w=canvas.clientWidth,h=canvas.clientHeight
   const sparsam=vorschau?.options?.low&&vorschau.options.quality!=='ultra'
   const aufloesung=Math.min(devicePixelRatio,sparsam?Math.min(1,1024/Math.max(w,h)):1.75)
   if(aufloesung!==ratio){ratio=aufloesung;renderer.setPixelRatio(ratio)}
   if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false);span=0}
   const game=document.getElementById('view')
   if(probe.aktiv){
    probe.bild(renderer,jetzt)
    plateLight(game.width,game.height,0)
    return
   }
   const aspect=w/h
   if(!span){
    pivot.rotation.set(start.pitch,start.yaw,-.045)
    grenzen(bounds).getSize(size)
    span=Math.max(size.x/aspect,size.y)*.61
   }
   pivot.rotation.set(pitch,yaw,-.045)
   grenzen(bounds,nah).getSize(size)
   const top=(nah?Math.max(42,size.x/aspect*.81,size.y*.81):Math.max(span,size.x/aspect*.55,size.y*.55))*100/Number(zoom.value)
   bounds.getCenter(size)
   camera.position.set(size.x,size.y,3100)
   Object.assign(camera,{left:-top*aspect,right:top*aspect,top,bottom:-top})
   camera.updateProjectionMatrix()
   plateLight(canvas.width,canvas.height,0,{patina:Number(el('Patina').value)/100})
   renderer.render(scene,camera)
   plateLight(game.width,game.height,0)
   angle.textContent=((Math.round(yaw*180/Math.PI)%360+360)%360)+'°  /  '+zoom.value+' %'
  })
 }
 function reset(){
  if(probe.aktiv){probe.reset();return}
  fokus(false);pitch=start.pitch;yaw=start.yaw;zoom.value='100';repaint()
 }
 function rotate(dx,dy){
  if(probe.aktiv){probe.drehen(dx,dy);return}
  yaw+=dx;pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch+dy));repaint()
 }
 canvas.onpointerdown=e=>{
  if(probe.gesperrt||e.button!==0||drag)return
  canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 }
 canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  rotate((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.011)
  drag.x=e.clientX;drag.y=e.clientY
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(e.pointerId===drag?.id)drag=null}
 canvas.onwheel=e=>{
  if(probe.gesperrt||!probe.aktiv||e.ctrlKey)return
  e.preventDefault()
  zoom.value=+zoom.value+(e.deltaY<0?10:-10);repaint()
 }
 canvas.onkeydown=e=>{
  if(probe.gesperrt)return
  const moves={ArrowRight:[.18,0],ArrowLeft:[-.18,0],ArrowDown:[0,.13],ArrowUp:[0,-.13]}
  if(e.key==='Home')reset()
  else if(moves[e.key])rotate(...moves[e.key])
  else return
  e.preventDefault()
 }
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',repaint)
 // Nach einer schnellen Drehgeste liefert Chrome gelegentlich pointerup
 // ohne anschliessenden Klick. Zentrieren darf gefahrlos zweimal eintreffen.
 home.onpointerup=e=>{
  if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)===home)reset()
 }
 home.onclick=reset;zoom.oninput=repaint
 el('Patina').oninput=()=>{
  el('Abrieb').textContent=el('Patina').value+' %'
  repaint()
 }
 new ResizeObserver(repaint).observe(canvas)
 return {
  show(id,mods,fresh,exemplar,ansicht){
   drag=null;probe.modell(exemplar,mods,ansicht)
   pivot.clear()
   model=benchModel(id,mods,exemplar.alt,false,exemplar)
   if(ansicht)trenneSchild(model,ansicht,exemplar)
   werkstattlage(model,id)
   griff=null
   model.traverseVisible(n=>{if(n.userData.griff&&!griff&&n.children.length)griff=n})
   blick.hidden=!griff
   fokus(nah)
   bounds.setFromObject(model).getCenter(size)
   model.position.sub(size);pivot.add(model);span=0
   start=modellwinkel(id)
   const neu=canvas.dataset.model!==id
   // Beim Drehen ändert sich nur der Drehteller. Im Sparmodus die lokalen
   // Matrizen seiner starren Kopie einmal berechnen. Der Film verwendet
   // ein eigenes, bewegliches Modell und bleibt davon unabhängig.
   if(vorschau?.options?.low&&vorschau.options.quality!=='ultra'){
    model.traverse(n=>{
     if(n.matrixAutoUpdate){n.updateMatrix();n.matrixAutoUpdate=false}
    })
   }
   grenzen=drehgrenzen57(pivot,model,griff)
   canvas.dataset.model=id
   if(fresh||neu)reset();else repaint()
  },
  stop:probe.ende,
  hide(){probe.ende();drag=null;pivot.clear();model=null;griff=null;grenzen=null;renderer?.renderLists.dispose()}
 }
}

export function attachBench(onclose,testen,vorschau){
 const link=document.createElement('link')
 link.rel='stylesheet';link.href=new URL('./werkstatt.css',import.meta.url);document.head.append(link)
 const open=document.createElement('button')
 open.id='benchOpen';open.textContent='3D-Werkstatt öffnen';open.setAttribute('aria-haspopup','dialog')
 document.getElementById('variantInfo').after(open)
 const box=document.createElement('dialog')
 box.id='bench';box.setAttribute('aria-labelledby','benchTitle');box.innerHTML=html
 document.body.append(box)
 const el=name=>box.querySelector('#bench'+name)
 const gun=el('Gun'),variant=el('Variant'),load=el('Load'),status=el('Saved')
 const table=turntable(el,vorschau),vergleichen=vergleich(el,ids)
 const feld=feldprobe(el,refresh)
 let funde=new Set()
 function fundZeigen(){
  const id=gun.value,{ort,titel}=fundTreffer(id,el('Search').value)
  const gefunden=funde.has(id)
  el('Fund').textContent=(gefunden?'✓ Gefunden':'Offen')+' · '+titel
  el('Fund').classList.toggle('gefunden',gefunden)
  const anzahl=fundplaetze(id).length
  el('Map').hidden=!vorschau?.plan
  el('Map').textContent=anzahl>1?anzahl+' Fundorte auf der Karte':'Fundort auf der Karte'
  el('Map').onclick=()=>{table.stop();vorschau.plan(id,null,ort.n)}
 }
 // Während der Vorschau bearbeiten alle bestehenden Auswahllisten eine
 // eigene Kopie. Nur Übernehmen darf daraus ein Werkstattprofil machen.
 let mods={},ansicht=null,original=null,bearbeitet=false,modern=false,rueckkehr=null
 function verwerfen(){
  if(original)mods=original
  original=null;bearbeitet=false;modern=false;status.textContent=''
 }
 function muster(id,g,variant){
  const aktiv=!!original,b=belag(id),probe=el('Muster')
  probe.dataset.art=b.art
  for(const k of ['hell','dunkel','flaeche'])probe.style.setProperty('--'+k,'#'+b[k].toString(16).padStart(6,'0'))
  const aktuell=config(g,variant)
  const passt=ziel=>!variant&&Object.keys(ziel).every(k=>ziel[k]===aktuell[k])
  const montiertAls=art=>{
   const p=entwurf(id,null,art)
   return (!p.load||p.load===g.selected)&&passt(p.config)
  }
  const kit=kits[id],stufe=kitStufe(g)
  const frei=freieUmbauten[id]?.teile
  const filme=frei?sonderproben(g.gehaeuse===frei.gehaeuse?g:{id,...frei}).map(o=>o.name).join(' · '):''
  const klassik=vorlagenproben(id,false)[0]?.name,neu=vorlagenproben(id,true)[0]?.name
  el('Vorschau').title=klassik&&!aktiv?'Sonderprobe · '+klassik:''
  el('Modern').title=neu?'Sonderprobe · '+neu:''
  const art=aktiv?modern:stufe?g.gehaeuse:freieUmbauten[id]&&montiertAls('frei')?'frei':!!modernisiert[id]&&montiertAls(true)
  const vorschlag=vorlage(id,art)
  el('Kit').hidden=!kit
  if(kit){
   el('KitName').textContent='Modernisierungskit · '+kit.kitmodern.name
   for(const b of el('Kit').querySelectorAll('button')){
    const film=b.dataset.kit!=='serie'&&vorlagenproben(id,b.dataset.kit)[0]
    b.title=film?'Sonderprobe · '+film.name:''
    b.setAttribute('aria-pressed',String(aktiv&&!bearbeitet?art===b.dataset.kit:montiertAls(b.dataset.kit)))
    b.disabled=aktiv&&bearbeitet
   }
   const film=detailProben[id],option=kitDetails[id]?.options[1].label
   const probeName=stufe!==2&&sonderproben(g).map(o=>o.name).join(' · ')
   el('KitInfo').textContent=probeName?'Sonderprobe · '+probeName:
    filme&&g.gehaeuse===frei.gehaeuse?'Sonderprobe · '+filme:
    film&&stufe===2?
    (g.detail==='plus'?'Sonderprobe · '+film.name:'Wähle «'+option+'» für die Sonderprobe «'+film.name+'».'):
    aktiv&&bearbeitet?'Eigene Änderungen zuerst übernehmen oder verwerfen.':
    film?'Mit Taktisch siehst du die Sonderprobe «'+film.name+'».':
    kitDetails[id]&&stufe===2&&!g.under?kitDetails[id].label+' separat wählen und in der Vorschau prüfen.':
    kitDetails[id]&&stufe===1?'Mit Taktisch kannst du «'+kitDetails[id].label+'» separat wählen.':
    kitTraeger(id)?g.under?'Unterlauf testen zeigt Wechsel, Laden und Schuss. Im Einsatz mit T umschalten.':
     modulText(id)+' Licht und Laser bleiben separat.':
     stufe?'Original, Modernisiert oder Taktisch wählen und die Teile einzeln anpassen.':kit.kitmodern.text
  }
  const ziel=entwurf(id,null,art).config
  const montiert=passt(ziel)
  const titel=art==='serie'?'Serie':art==='kitmodern'?'Kit I':art==='kittaktik'?'Kit II':art==='frei'?'Freier Umbau':'Modernisiert'
  const detail=vorschlag.name||(vorschlag.load?loadName(id,vorschlag.load):b.name)
  const eigen=aktiv?bearbeitet:!!stufe&&!montiert
  const muster=(eigen?aktuell:ziel).grip==='struktur'
  const teile=eigen?geaendert(id,aktuell,variant):geaendert(id,ziel).filter(t=>t.key!=='grip'||!muster)
  el('Vorschlag').classList.toggle('aktiv',aktiv)
  el('Auswahl').textContent=aktiv?'Vorschau · nicht gespeichert':eigen?'Montierte Teile':montiert?'Werkstattvorschlag · montiert':'Werkstattvorschlag'
  el('Belag').textContent=eigen?'Eigener Entwurf':art?titel+' · '+detail:b.name
  el('Grund').textContent=eigen?'Teste deine Änderungen am Schiessstand oder übernimm sie für dieses Modell.':vorschlag.text
  // Gegen die gespeicherte Waffe vergleichen, auch nach mehreren
  // Änderungen innerhalb derselben noch offenen Vorschau.
  if(aktiv&&original[id]?.config){
   const alt=makeGun(id),w={mods:original,variant:preferred().variant,load:book.load}
   applyDefault(w,alt)
   const v=variantFor(w,alt),vorher=config(alt,v)
   const weg=geaendert(id,vorher,v).filter(t=>t.key!=='gehaeuse'&&vorher[t.key]!==aktuell[t.key])
   if(weg.length)el('Grund').textContent+=' Entfällt beim Übernehmen · '+weg.map(t=>t.teil).join(' / ')
  }
  el('Liste').textContent=teile.map(t=>t.teil).join('  /  ')
  el('Liste').hidden=!teile.length
  probe.hidden=!muster
  el('Vorschau').textContent=aktiv?'Verwerfen':kit||freieUmbauten[id]?'Klassisch':art?'Klassisch ansehen':montiert?'Als Entwurf öffnen':'Umbau ansehen'
  el('Vorschau').setAttribute('aria-pressed',String(aktiv))
  el('Modern').hidden=aktiv||!modernisiert[id]
  el('Modern').textContent=freieUmbauten[id]?'Modern':art?'Als Entwurf öffnen':'Modernisieren'
  el('Frei').hidden=aktiv||!freieUmbauten[id]
  el('Frei').title=filme?'Sonderprobe · '+filme:''
  el('Vorschlag').classList.toggle('drei',!!freieUmbauten[id]&&!aktiv)
  el('Uebernehmen').hidden=!aktiv
 }
 for(const b of el('Kit').querySelectorAll('button'))b.onclick=()=>{
  if(original)verwerfen()
  vorschauOeffnen(b.dataset.kit)
 }
 el('Frei').onclick=()=>vorschauOeffnen('frei')
 el('Modern').onclick=()=>vorschauOeffnen(true)
 el('Vorschau').onclick=()=>vorschauOeffnen(false)
 function vorschauOeffnen(neu){
  if(original)verwerfen()
  else{
   const id=gun.value
   original=mods;mods=structuredClone(original)
   modern=neu
   mods[id]=entwurf(id,original[id],modern)
   if(id==='pistol'&&mods.dual)delete mods.dual.grip
   if(ansicht==='shield')ansicht='all'
   status.textContent='Vorschau · nicht gespeichert'
  }
  refresh()
 }
 el('Uebernehmen').onclick=()=>{
  if(!original)return
  original=null;bearbeitet=false;modern=false;store()
  el('Vorschau').focus({preventScroll:true})
 }
 for(const {value,label} of ansichten){
  const b=document.createElement('button')
  b.dataset.view=value;b.textContent=label
  b.onclick=()=>{ansicht=value;refresh(true)}
  el('Views').append(b)
 }
 function refresh(fresh=false){
  const id=gun.value,g=makeGun(id),p=mods[id]||{},global=preferred().variant
  const w={mods,variant:global,load:book.load}
  const active=variantFor(w,g)
  applyDefault(w,g)
  muster(id,g,active)
  fundZeigen()
  vergleichen(id,w)
  const spec=weaponSpec(w,g)
  if(id!=='shield')ansicht=null
  else ansicht??='all'
  el('Views').hidden=!ansicht
  for(const b of el('Views').children)b.setAttribute('aria-pressed',String(ansicht===b.dataset.view))
  const schutz=ansicht==='shield',pistole=!ansicht||ansicht==='pistol'
  const teile=sichtbareTeile(groups(g,active),ansicht)
  el('Parts').replaceChildren()
  for(const row of teile){
   const lab=document.createElement('label'),sel=document.createElement('select')
   lab.textContent=row.label;sel.dataset.part=row.key
   if(row.key==='grip')sel.id='benchGrip'
   let ziel=sel
   for(const o of row.options){
    if(row.key==='barrel'&&sdLauf(o.value)&&ziel===sel){
     ziel=document.createElement('optgroup')
     ziel.label='SD-Läufe'
     sel.append(ziel)
    }
    const option=new Option(o.label+(o.disabled&&row.key!=='muzzle'?' · '+o.disabled:''),String(o.value))
    option.title=o.disabled||o.hint
    option.disabled=!!o.disabled;ziel.append(option)
   }
   if(row.key==='muzzle'&&sdLauf(g.barrel)){
    sel.disabled=true
    lab.className='integriert'
   }
   sel.value=String(g[row.key]);lab.append(sel);el('Parts').append(lab)
   const wahl=row.options.find(o=>o.value===g[row.key])
   if(row.key==='slide'&&g.slide!=='standard'){
    const vergleich=document.createElement('div')
    vergleich.className='vergleich'
    vergleich.innerHTML='Standard → '+wahl.label+schlittenVergleich(w,g)
    lab.after(vergleich)
   }else if(row.key==='akimbo'&&g.akimbo||speicher50[id]&&['magazine','schaft'].includes(row.key)||['barrel','muzzle','carrier','slide','gehaeuse','vorderschaft','detail','zubehoer','beschlag'].includes(row.key)||['grip','support','optic','laser'].includes(row.key)&&!['factory','none','iron'].includes(wahl.value)){
    const info=document.createElement('small')
    info.className='teilHinweis';info.textContent=wahl.hint;lab.after(info)
   }
   const grund=row.options.find(o=>o.disabled)?.disabled
   if(grund&&!sel.disabled){
    const hinweis=document.createElement('small')
    const namen=row.options.filter(o=>o.disabled).map(o=>o.label).join(', ')
    hinweis.textContent=grund.startsWith(namen+' ')?grund:namen+' · '+grund
    hinweis.className='teilSperre';lab.after(hinweis)
   }
   sel.onchange=()=>{
    const value=row.options.find(o=>String(o.value)===sel.value&&!o.disabled)
    if(!value)return
    const c=waehleTeil(g,row.key,value.value,active)
    if(!validConfig(g,active,c))return
    const sdWechsel=row.key==='barrel'&&sdLauf(value.value)
    const kitWechsel=row.key==='gehaeuse'&&kitStufe(g)>kitStufe(c)&&
     Object.keys(c).some(k=>k!=='gehaeuse'&&c[k]!==g[k])
    const paarWechsel=row.key==='akimbo'
     ?['schaft','support','barrel','zubehoer','beschlag'].some(k=>g[k]!==c[k])
     :g.akimbo!==c.akimbo||id==='rsh12'&&['schaft','support'].some(k=>row.key!==k&&g[k]!==c[k])
    if(!original&&(kitWechsel||paarWechsel||sdWechsel&&(g.muzzle!=='standard'||g.slide==='extended'))){
     original=mods;mods=structuredClone(original);modern=false
     status.textContent='Vorschau · nicht gespeichert'
    }
    if(id==='pistol'&&row.key==='grip'&&mods.dual)delete mods.dual.grip
    if(row.key==='barrel'&&sdLauf(g.barrel)&&!sdWechsel&&original?.[id]?.config){
     const vorher=original[id].config
     const probe={...c,muzzle:vorher.muzzle}
     if(validConfig(g,active,probe))c.muzzle=vorher.muzzle
    }
    const profil=mods[id]??={}
    // Eine geerbte Variante kann ausserhalb der Werkbank wechseln. Ihre
    // festen Teile überlagern die freie Auswahl nur, solange sie aktiv ist.
    if(!profil.variant&&active){
     if(festeMündung(id,active))c.muzzle=profil.config?.muzzle??'standard'
     if(festerLauf(id,active))c.barrel=profil.config?.barrel??'standard'
     if(active==='prisma'&&c.extra==='fine')profil.variant=active
    }
    profil.config=c
    if(!unterTypen(c).includes(mods[id].underLoad))delete mods[id].underLoad
    store()
    el('Parts').querySelector('[data-part='+row.key+']')?.focus({preventScroll:true})
   }
  }
  if(g.under){
   const lab=document.createElement('label'),sel=document.createElement('select')
   lab.textContent='Unterlauf\u00admunition';sel.dataset.part='underLoad'
   for(const k of unterTypen(g))sel.add(new Option(unterName(g,k),k))
   sel.value=g.under.selected
   sel.onchange=()=>{mods[id].underLoad=sel.value;store()}
   lab.append(sel);el('Parts').append(lab)
  }
  const griff=profilwert(w,g,'grip')
  variant.replaceChildren()
  const inherited=VARIANTS[global]?.id===id?VARIANTS[global].name:'Serie'
  variant.add(new Option('Vorgabe · '+inherited,'auto'))
  variant.add(new Option('Serie',''))
  let count=0
  for(const [key,v] of Object.entries(VARIANTS)){
   if(v.id!==id)continue
   const unlocked=freigegeben(key)
   const option=new Option(v.name+(unlocked?'':variants[key]?' · ab '+variants[key]+' Funden':' · versteckt'),key)
   option.disabled=!unlocked;variant.add(option);count++
  }
  variant.value=p.variant??'auto'
  variant.parentElement.hidden=!count
  const sperren=new Set()
  for(const option of variant.options){
   if(option.disabled||option.selected)continue
   const ziel=option.value==='auto'?(VARIANTS[global]?.id===id?global:null):option.value||null
   if(ziel===active)continue
   const grund=[]
   if(festeMündung(id,ziel)&&sdLauf(g.barrel))grund.push(sdHinweis)
   if(festerLauf(id,ziel)&&g.barrel!=='standard')grund.push('Dafür zuerst den Serienlauf wählen.')
   if(festeMündung(id,ziel)&&!festeMündung(id,active)&&g.muzzle!=='standard')grund.push('Zuerst die Mündung auf Serie stellen.')
   if(g.extra==='fine'&&ziel!=='prisma')grund.push('Zuerst das Zielfernrohr wählen und „Feines Absehen“ zurücksetzen.')
   if(p.load&&!loadTypes(id,ziel).includes(p.load))grund.push('Zuerst eine passende Hauptmunition oder die Vorgabe wählen.')
   if(!grund.length)continue
   option.disabled=true
   option.title=grund.join(' ')
   sperren.add(option.textContent+' · '+option.title)
  }
  el('VariantNote').textContent=[...sperren].join(' ')
  load.parentElement.firstChild.textContent=id==='murmeltier'?'Drohnenmodul':'Hauptmunition'
  load.parentElement.hidden=!takesLoad(id)||!pistole
  const options=loadTypes(id,active)
  load.replaceChildren()
  load.add(new Option('Vorgabe · '+loadName(id,options.includes(book.load)?book.load:options[0]),'auto'))
  for(const key of options)load.add(new Option(loadName(id,key)+(active==='prisma'&&key==='hard'?' · Vorgabe':''),key))
  load.value=profilwert(w,g,'load')||'auto'
  load.disabled=false
  const belegung=id==='judge'?'Kammern':id==='snake'?'Magazine':''
  el('Ladung').textContent=load.parentElement.hidden?'':belegung?
   'Die Hauptmunition gilt nur für '+belegung+' mit der Einstellung «Wie Hauptladung». Feste Sorten bleiben beim Nachladen erhalten.':
   effectOf(id,cartridge(w,g))
  const close=id==='bar'
  const gripHelp=griff==='weight'?(close?'Mehr Schaden, kürzere Reichweite.':'Ruhigerer Lauf, langsamer im Anschlag.'):
   griff==='rush'?(close?'Längerer Ausfall, weniger Schaden.':'Schneller im Anschlag, mehr Streuung.'):''
  el('Note').textContent=[griff==='rubber'?'Gedämpfter Rücklauf, etwas langsamer im Anschlag.':gripHelp,active?VARIANTS[active].hint+'.':''].filter(Boolean).join(' ')
  el('Number').textContent='NR. '+String(ids.indexOf(id)+1).padStart(2,'0')+'  /  '+ids.length
  const integriert=sdLauf(g.barrel)?sdHinweis:muendungsText(id,active)
  el('Action').textContent=ansicht?ansichten.find(v=>v.value===ansicht).hint:
   g.akimbo&&id==='chronos'?'B aktiviert den Fokus. Beide Hände teilen sich fünf Markierungen.':
   !g.akimbo&&g.optic==='variable'?'Wechselglas · M wechselt zwischen Leuchtring 1× und Feinabsehen 6×.':
   !g.akimbo&&g.optic==='thermal'?'AC-130-Wärmebild · M wechselt zwischen 2× und 5×.':
   integriert?spec.name+' · '+integriert:id==='g36c'?spec.hint:GUNS[id].hint
  el('Note').hidden=el('Handling').hidden=!pistole
  el('Handling').textContent=g.akimbo?'M schaltet auf getrennte Abzüge. Die linke und rechte Maustaste steuern dann je eine Hand. Am Controller LT und RT, auf Touch Links und Rechts.':
   id==='steinwaechter'?speicher50[id][g.magazine]+' mit '+spec.cap+' Schuss. T stellt das Geschütz auf oder nimmt es wieder auf. B öffnet die Turmkamera.':
   id==='gletscher'?'Feuer halten zum Sprühen. Der Strahl ist '+breite50(g).toLocaleString('de-DE')+' m breit und reicht '+weite50(g).toLocaleString('de-DE')+' m weit.':
   id==='metalstorm'?speicher50[id][g.magazine]+' mit vier Reihen zu je '+spec.cap/4+' Plätzen. B wählt einen, drei oder sechs Schüsse pro Abzug.':
   id==='alpenblick'?spec.cap+' Karten für je einen Einsatz. Feuer halten und nach der Zielerfassung loslassen. M wechselt die Vergrösserung der Optik.':
   id==='murmeltier'?'MG, EMP und Granatwerfer teilen die Bordmunition. R holt die Drohne zurück. Unter Drohnenmodul wechselst du die Ausrüstung, T füllt bei der Wartung auf.':
   id==='gotthard'?'Feuer halten und zum Schiessen loslassen. Voll aufgeladen steigt der Durchschlag, danach kühlt das Gewehr ab.':
   id==='chronos'?'Ohne Bullet Time feuert die Chronos Einzelschüsse. Die Fokuszelle spart beim Markieren Bullet Time.':
   id==='gaemse'?'Zielen und T drücken, um ein Seil zu spannen. Am Seilende ohne Zielen mit T einsteigen, mit B absteigen.':
   id==='javelin'?'Fahrzeuge können Raketen ablenken. Warte auf die zweite Erfassungsstufe oder feuere frei. Der Zusatzsensor beschleunigt die Erfassung.':
   id==='intervention'?'M wechselt die Vergrösserung des Zielfernrohrs. B stellt die Schussentfernung ein.':
   id==='tomahawk'?'Magazin, Lauf und Munition gehören zur Pistole. Die linke Hand zieht das Beil wieder aus dem Holz, sobald du nahe genug bist.':
   id==='billard'?'Gummi für Abpraller, Rauch für Deckung und EMP für elektronische Ziele.':
   id==='hornisse'?'Springen und Ducken regeln die Höhe. Sprinten erhöht das Tempo. In der Aufklärung ruft R die Drohne zurück.':
   id==='m2'?'Gurtkasten mit '+spec.cap+' Patronen. Für den Schildschutz zuerst aufstellen. Ab 45 % Hitze wechselt T den Lauf.':
   id==='mg42'||id==='pkm'?'Der Gurt fasst '+spec.cap+' Patronen. Ab 45 % Hitze wechselt T den Lauf.':
   id==='sticky'?'T wählt alle Ladungen, eine einzelne oder den Näherungszünder für neue Ladungen. B zündet die Auswahl.':
   id==='harpoon'?'T schaltet die Verbindung zwischen zwei Treffern ein oder aus. Einholbare Harpunen kannst du bergen.':
   id==='saw'?'Halte die laufende Kette an eine Holztür oder ein dünnes Holzhindernis, bis sie es durchtrennt.':
   id==='snake'?'Zwei Magazine mit je '+spec.cap/2+' Plätzen. Beim Wechsel wird jede Seite getrennt abgerechnet.':
   id==='rsh12'?'Mit Stützgriff wird der Karabinerrahmen montiert. Akimbo nimmt Schaft und Stützgriff ab.':
   id==='judge'?'Fünf Kammern. B dreht zur nächsten geladenen Patrone. Mit Schnelllader werden freie Plätze gemeinsam bestückt.':
   id==='af2011'?'Zwei Läufe mit je '+spec.cap/2+' Patronen. M trennt die Abzüge im Akimbo-Modus.':
   id==='nitro'?'Nach einem Einzelschuss ersetzt die Stützhand nur die verbrauchte Patrone.':
   id==='axe'?'Der grosse Drehbügel ermöglicht das Repetieren mit einer Hand. Akimbo nimmt den Schaft ab.':
   id==='luchs'?'Bei Normalbolzen wählt T Kamera, Seil oder Standard. B öffnet das Kamerabild. Am Seilende ohne Zielen mit T einsteigen, mit B absteigen.':
   g.magazine==='coil'?'Nagelrolle mit '+spec.cap+' Plätzen. '+(id==='nail'?'Hochdruck verbraucht zwei Nägel pro Schuss.':'Der Durchschlag verbraucht zwei Bolzen pro Schuss.'):
   g.magazine==='cassette'?'Vier Bolzen. Nach dem Schuss spannt die Stützhand die Sehne. R füllt die Kassette nach.':
   g.magazine==='drum'&&!usesMagazine(id)?'Der Gurt fasst '+spec.cap+' Patronen. Beim Nachladen wird der Deckel geöffnet und der Gurt eingelegt.':
   g.magazine==='coupled'?'Kasten A und B behalten ihren eigenen Vorrat. Beim Schwenken bleibt die Reserve unverändert.':usesMagazine(id)&&spec.cap>1?'Nachladen → Taktisch behält das Restmagazin. Schnell wirft es ab. Im Spiel dafür zweimal kurz nachladen.':
   ({ksg:'Zwei Röhren mit je 7 Plätzen. Eine zugeführte Patrone zählt in ihrer ursprünglichen Röhre mit.',
    sw500:'Fünf feste Kammern. Mit Schnelllader rasten die freien Plätze gleichzeitig ein.',
    sks:'Das feste Magazin nimmt einen Streifen oder einzelne Restpatronen auf.',
    c96:'Der Ladestreifen sitzt vor dem Abzug. Der Holzschaft rastet am Griff ein.',
    k31:'Die Verschlusshand zieht gerade zurück. Von oben mit Ladehilfe nachfüllen.',
    flare:'Eine Signalpatrone. Erst beim Öffnen des Kipplaufs springt die Hülse heraus.',
    fern:'Nach dem Auswurf schliesst die Hand den Verschluss. Mit Zielfernrohr wechselt M zwischen 5× und 10×.',
    flamer:spec.cap+' Einheiten. B verbreitert die Front bei doppeltem Verbrauch. Flammen am Boden brennen nach.',
    bar:'Der schwere Schlag reicht weiter und braucht mehr Zeit zum Ausholen.',
    bow:'Nach jedem Schuss spannt die Stützhand die Sehne.',
    nail:'Ein verstärkter Schuss verbraucht zwei Nägel.',
    pump:'Du kannst das Befüllen mit einem Schuss unterbrechen.',
    lever:'Beim Laden kannst du nach der ersten Patrone wieder schiessen.',
    revolver:'Sechs Kammern. Der Auswerferstern hebt die leeren Hülsen aus der Trommel.',
    double:'Zwei Patronen. Bei nur einer Ladung feuert auch im Doppelmodus ein einzelner Lauf.',
    gl:'Beim Aufklappen wird die leere Hülse ausgeworfen.',rocket:'Schulterwerfer mit eigener Reserve.',taser:'Eine Kartusche verschiesst zwei Kontakte.',
    sechser:'Sechs Kammern. Jede Ladung rastet einzeln ein. Schiessen unterbricht den Wechsel.',
    quad:'Vier Rohre pro Kassette. Rauch und Signal sind nur im freien Modus verfügbar.',gatling:'B startet den Motor. Nach 60 Schüssen muss das Bündel abkühlen.',
    spas:g.fireMode==='pump'?'Nach jedem Schuss bewegt sich die Stützhand zurück und nach vorn.':'Die Stützhand bleibt am Vorderschaft.',
    lmg:'Der Gurt führt '+spec.cap+' Patronen zu. In der Hocke lässt sich der Lauf ruhiger führen.'})[id]||''
  el('Stats').innerHTML=printStats(id,spec,{...g,variant:active})
  el('Stats').hidden=schutz
  el('Reset').disabled=!!original||!mods[id]&&!(id==='pistol'&&mods.dual)
  const a=vorschau.blatt
  el('Measure').hidden=id==='bar'||schutz
  el('Discard').hidden=!a
  el('Paper').textContent=a?'Mit Blatt A vergleichen':'Papierprobe starten'
  el('Reference').textContent=a?'A · '+a.name+' · '+a.serie.length+' Schüsse · R90 '+a.werte.r90.toFixed(1).replace('.',',')+' cm':
   '12 m · Über die Pause kannst du Blatt A für einen Vergleich mitnehmen.'
  table.show(id,{...p,grip:griff,variant:active||''},fresh,feld.zeige(g),ansicht)
 }
 function store(){
  if(original){bearbeitet=true;refresh();return}
  const ok=saveProfiles(mods)
  status.textContent=ok?'Gespeichert':'Nur für diese Sitzung'
  refresh()
 }
 for(const [select,key] of [[variant,'variant'],[load,'load']])select.onchange=()=>{
  const id=gun.value,p=(mods[id]??={})
  const vorher=p.variant
  if(select.selectedOptions[0]?.disabled){refresh();return}
  if(key==='variant'&&select.value!=='auto'&&select.value&&!freigegeben(select.value)){refresh();return}
  if(id==='pistol'&&mods.dual&&key!=='variant')delete mods.dual[key]
  if(select.value==='auto'||select.value==='factory')delete p[key];else p[key]=select.value
  if(key==='variant'&&p.config){
   const teile={id,...p.config}
   if(festeMündung(id,vorher))teile.muzzle='standard'
   p.config=config(teile,p.variant||null)
  }
  if(!Object.keys(p).length)delete mods[id]
  store()
 }
 el('Reset').onclick=()=>{feld.loesche(gun.value);delete mods[gun.value];if(gun.value==='pistol')delete mods.dual;store()}
 const vorbereiten=modellsuche(box,()=>{verwerfen();ansicht=null;refresh(true)},table.stop,()=>funde,fundZeigen)
 el('Discard').onclick=()=>{
  vorschau.blatt=null
  refresh()
  el('Paper').focus({preventScroll:true})
 }
 el('Try').onclick=()=>start(false)
 el('Paper').onclick=()=>start(true)
 function start(papier,ausArsenal=false){
  if(!gun.value)return
  const probe=original?mods:null
  // Nur für den direkten Rückweg aus diesem Probelauf. Änderungen am
  // Schiessstand gelten dort lokal und gelangen nicht ins Archivprofil.
  rueckkehr=probe?{id:gun.value,mods:probe,modern,bearbeitet,ansicht}:null
  table.stop()
  box.close('probe')
  testen(gun.value,papier,probe,feld.wahl(gun.value),ausArsenal)
 }
 const arsenal=document.getElementById('arsenal'),einstieg=document.getElementById('arsenalOpen')
 const bank=waffenbank(document.getElementById('waffenwahl'),{
  ansehen:id=>auswählen(id,false),probe:id=>auswählen(id,true),schliessen:()=>arsenal.close()
 })
 let vonBank=false
 function auslage(id){
  arsenal.showModal()
  bank.öffnen(id===bank.id()?null:id,waffenfunde())
 }
 function auswählen(id,testen){
  arsenal.close()
  vonBank=true
  if(box.open){
   if(gun.value!==id)vorbereiten(id)
   box.scrollTop=0
  }else werkstatt(id)
  if(testen)start(false,true)
 }
 einstieg.onclick=()=>auslage()
 document.getElementById('arsenalZu').onclick=()=>arsenal.close()
 el('Wahl').onclick=()=>{table.stop();auslage(gun.value)}
 box.onkeydown=e=>e.stopPropagation()
 el('Close').onclick=()=>box.close()
 box.onclose=()=>{
  verwerfen()
  table.hide()
  if(box.returnValue==='probe')return
  onclose?.()
  if(vonBank)auslage()
  else open.focus({preventScroll:true})
 }
 open.onclick=()=>{
  if(!vorschau?.vonProbe)vonBank=false
  if(vorschau?.vonProbe==='arsenal'){rueckkehr=null;auslage();return}
  werkstatt()
 }
 function werkstatt(id){
  if(!vorschau?.vonProbe)feld.leeren()
  funde=waffenfunde()
  mods=profiles(freigegeben);status.textContent=''
  vorbereiten(id)
  if(vorschau?.vonProbe&&rueckkehr?.id===gun.value){
   original=mods
   ;({mods,modern,bearbeitet,ansicht}=rueckkehr)
   status.textContent='Vorschau · nicht gespeichert'
  }
  rueckkehr=null
  box.returnValue='';box.showModal();box.scrollTop=0;refresh(true)
 }
}
