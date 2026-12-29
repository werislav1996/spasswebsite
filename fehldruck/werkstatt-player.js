import {sdLauf,sdProfile} from './werkstatt-sd.js'
import {handansicht76} from './werkstatt-76.js'
import {vorfuehrproben} from './werkstatt-sonderprobe.js'
import {stuetze53,zweibein58} from './umbau53.js'
import {klappbar,einschiebbar} from './werkstatt-teile.js'
import {config,setConfig,usasTrommel,istTrommel} from './ausruestung.js'
import {usesMagazine,capacity} from './weapons.js'
import {vorfuehrung,hz,wechselwahl} from './werkstatt-probe.js'
import {werkstattkamera,startwinkel,bolzenzeit} from './werkstatt-kamera.js'
import {fenster,werkzeug} from './auswurf.js'

const austritt=id=>werkzeug(id)||id==='luchs'
const beimLaden=new Set(['rhino','saa','striker','sw500','revolver','flare','gl','sechser','double','rsh12','judge','nitro'])
const namen={
 swing:'Ausholen',abnehmen81:'Abnehmen',einsetzen81:'Wiedereinsetzen',anlegen:'Anlegen',absetzen:'Absetzen',aufgelegt:'Aufgelegt',eingeklappt:'Eingeklappt',
 aufstellen:'Lafette aufstellen',abbauen:'Lafette lösen',wurf:'Beil werfen',bergen:'Beil aufnehmen',markieren:'Markieren',loesen:'Haken lösen',haken:'Haken abschiessen',winde:'Einholen',
 suppressor:'Montage',underSwitch:'Unterlauf wählen',underOpen:'Modul öffnen',underInsert:'Patrone einsetzen',
 underMag:'Modul laden',underClose:'Modul schliessen',underPump:'Repetieren',
 abwurf:'Abwurf',halten:'Behalten',abflug:'Austritt',shot:'Schuss',eject:'Auswurf',grip:'Greifen',ready:'Bereit',insert:'Einsetzen',open:'Öffnen',
 out:'Entnehmen',lock:'Einrasten',latch:'Verriegeln',shell:'Laden',pumpBack:'Zurückziehen',
 pumpForward:'Vorschieben',boltBack:'Verschluss zurück',boltForward:'Verschluss vor',
 boltLift:'Entriegeln',boltClose:'Verriegeln',slide:'Schlitten',belt:'Gurt',index:'Trommel',
 valve:'Ventil',spring:'Feder',lever:'Hebel',string:'Sehne',tick:'Prüfen',grip2:'Umgreifen',
 hoch111:'Hoher Bogen',flach111:'Flacher Bogen',mode:'Umschalten',fold:'Einklappen',ping:'Laderahmen springt heraus',cock:'Hahn spannen',lid:'Deckel öffnen',unlatch:'Entriegeln',spin:'Drehung',mag:'Magazin',check:'Prüfen',click:'Rastpunkt',cover:'Deckel',pin:'Stift'
}
const sek=t=>t.toFixed(3).replace('.',',')+' s'
const name=(m,g)=>(m.art==='shot'&&g.id==='bar'?'Schlag':
 g.id==='compound'&&m.art==='shell'?'Pfeil auflegen':
 g.id==='compound'&&m.art==='latch'?'Einnocken':
 g.id==='steinwaechter'&&m.art==='aufstellen'?'Stativ aufstellen':
 g.id==='steinwaechter'&&m.art==='abbauen'?'Stativ aufnehmen':namen[m.art]||'Handgriff')+
 (m.rest!=null?' · '+m.rest+'/'+capacity(g):'')+(m.anzahl>1?' × '+m.anzahl:'')+(g.akimbo&&m.hand?' · '+m.hand:'')

// Die Werkstatt ist nur im Hauptmenü offen. Sie verwendet die vorhandene
// Handkamera und den Effektkanal, ohne eine zweite Spielwelt aufzubauen.
export function player(el,{arms,audio,options},repaint){
 const knoepfe=el('Clips').querySelectorAll('button')
 const pause=el('Play'),zeit=el('Time'),tempo=el('Speed'),ton=el('Sound')
 const canvas=el('Canvas'),winkel=el('Angle')
 const zoom=el('Zoom'),zeitlupe=el('ExtraLangsam'),liste=el('Marken'),phase=el('Phase')
 const kameras={hand:el('Hand'),rundum:el('Rundum'),detail:el('Detail'),paar:el('Paar')}
 const griff=el('Haende')
 let haende=true
 griff.onclick=()=>{
  haende=!haende
  griff.textContent=haende?'Hände an':'Hände aus'
  griff.setAttribute('aria-pressed',String(haende))
  repaint()
 }
 let g,profil,film,ablauf,art,kamera,laeuft=false,stumm=false,rate=1,t=0,letztes=null
 const varianten={leer:el('Leer'),taktisch:el('Taktisch'),schnell:el('Schnell')}
 let ansicht='hand',blick,modellZoom,sonder,vorherigesTempo
 const proben=el('Proben')
 function probenwahl(){
  if(!proben?.replaceChildren)return
  const liste=el('Clips').hidden?[]:[...vorfuehrproben(g)]
  if(!el('Clips').hidden&&stuetze53(g))liste.push({
   name:zweibein58(g)?'Zweibein auflegen':'Kantenstütze ausfahren',
   art:'aim',wechsel:'auflage58',kamera:'detail',hoehe:195,yaw:-1.23,pitch:-.18,tempo:.5
  })
  if(sdLauf(g.barrel)&&!el('Clips').hidden){
   // Der Schiessstand benutzt Kopien desselben Exemplars mit identischer Ladung.
   for(const [name,barrel,muzzle] of [['Knall · Serie','standard','standard'],
    ['Knall · Aufsatz','standard','suppressor'],['Knall · '+sdProfile[g.barrel].name,g.barrel,'standard']]){
    liste.push({name,art:'shot',kamera:'hand',vergleich:{barrel,muzzle}})
   }
  }
  proben.hidden=!liste.length
  proben.replaceChildren(...liste.map(probe=>{
   const b=document.createElement('button')
   if(probe.fahrt76)b.dataset.probe76=g.id
   if(probe.teil112)b.dataset.probe112=probe.key112+'-'+probe.teil112
   if(probe.teil110)b.dataset.probe110=probe.teil110
   if(probe.teil106)b.dataset.probe106=probe.teil106
   if(probe.teil105)b.dataset.probe105=probe.teil105
   if(probe.teil101)b.dataset.probe101=probe.teil101
   if(probe.teil100)b.dataset.probe100=probe.teil100
   if(probe.teil99)b.dataset.probe99=probe.teil99
   if(probe.teil96)b.dataset.probe96=probe.teil96
   if(probe.teil95)b.dataset.probe95=probe.teil95
   if(probe.teil94)b.dataset.probe94=probe.teil94
   if(probe.teil92)b.dataset.probe92=probe.teil92
   if(probe.teil90)b.dataset.probe90=probe.teil90
   if(probe.teil91)b.dataset.probe91=probe.teil91
   if(probe.teil86)b.dataset.probe86=probe.teil86
   if(probe.fahrt81)b.dataset.probe81=probe.montage81??g.id
   b.textContent=probe.name
   b.onclick=()=>auswahl(probe.art,false,probe.wechsel,probe)
   return b
  }))
 }
 function reset(){
  blick=ansicht==='paar'?{yaw:-2.52,pitch:.26}:startwinkel(g.id,ansicht==='detail',art)
  if(sonder?.kamera===ansicht&&(ansicht==='detail'||sonder.teil92||sonder.teil95)){
   blick={yaw:sonder.yaw,pitch:sonder.pitch,probe:sonder}
  }
  zoom.value='100';repaint()
 }
 function sicht(key){
  ansicht=key
  const hand=key==='hand'
  for(const k in kameras)kameras[k].setAttribute('aria-pressed',String(k===key))
  canvas.tabIndex=film&&hand?-1:0
  canvas.dataset.kamera=film?key:'modell'
  canvas.setAttribute('aria-label',film&&hand?'Handkamera · '+el('Gun').selectedOptions[0].textContent:'3D-Modell drehen mit Ziehen oder Pfeiltasten')
  el('Tools').hidden=!!film&&hand
  griff.hidden=!film||key!=='detail'||!handansicht76(art,ablauf.anfang.w.slots[0].akimbo||g.akimbo)
  el('Rotate').hidden=!!film
  if(!hand)reset()
  repaint()
 }
 for(const k in kameras)kameras[k].onclick=()=>sicht(k)
 function drehen(dx,dy){
  blick.yaw-=dx;blick.pitch=Math.max(-1.55,Math.min(1.55,blick.pitch+dy))
  repaint()
 }
 // Beim Ziehen des Zeitreglers kommen viele Eingaben hintereinander.
 // Nur die erste muss die noch klingenden Stimmen und den Hall löschen.
 let tonAktiv=false
 function tonAn(){
  tonAktiv=true
  audio.unlock()
 }
 function tonAus(){
  if(!tonAktiv)return
  tonAktiv=false
  audio.pause(true)
  audio.reset(true)
 }
 function lauf(an){
  laeuft=an
  letztes=null
  if(an&&!stumm)tonAn()
  else if(film)tonAus()
  status()
  repaint()
 }
 function status(){
  if(!film)return
  zeit.value=String(t)
  const stand=t.toFixed(3).replace('.',',')+' / '+sek(film.dauer)
  winkel.textContent=stand
  zeit.setAttribute('aria-valuetext',stand)
  pause.textContent=laeuft?'Pause':t>=film.dauer?'Nochmal':'Weiter'
  ton.setAttribute('aria-pressed',String(!stumm))
  ton.textContent=stumm?'Ton aus':'Ton an'
  tempo.setAttribute('aria-pressed',String(rate===.5))
  zeitlupe.setAttribute('aria-pressed',String(rate===.125))
  el('Vorher').disabled=t<=0
  el('Nachher').disabled=t>=film.dauer
  const i=ablauf.marken.findLastIndex(m=>m.zeit<=t+1e-6)
  const m=ablauf.marken[i]
  if(liste.selectedIndex!==i+1)liste.selectedIndex=i+1
  phase.hidden=!m
  if(m)phase.textContent=name(m,g)
 }
 function auswahl(key,still=false,wechsel='leer',probe=null){
  if(sonder?.tempo)rate=vorherigesTempo
  if(probe?.tempo){vorherigesTempo=rate;rate=probe.tempo}
  sonder=probe
  canvas.dataset.licht=probe?.dunkel?'nacht':'tag'
  for(const b of proben?.children??[])b.setAttribute('aria-pressed',String(b.textContent===probe?.name))
  if(film)tonAus()
  if(!film)modellZoom=zoom.value
  else zoom.value=modellZoom
  art=key
  let exemplar=g,p=profil
  if(probe?.vergleich){
   const c={...config(g),...probe.vergleich}
   exemplar=setConfig(structuredClone(g),c)
   p={...profil,config:c}
  }
  film=key==='model'?null:vorfuehrung(exemplar,p,key,wechsel)
  kamera?.leeren()
  ablauf=film?.ablauf()
  if(film&&key==='shot'&&(austritt(g.id)||probe?.muendung||g.id==='mortar')){
   const i=ablauf.marken.findIndex(m=>m.art==='shot')
   if(i>=0)ablauf.marken.splice(i+1,0,{art:'abflug',zeit:ablauf.marken[i].zeit+(probe?.muendung||g.id==='mortar' ? .009 : g.id==='luchs'?bolzenzeit(g):g.id==='nail'?.002:.004)})
  }
  if(film&&liste.replaceChildren){
   liste.replaceChildren(new Option('Anfang','0'),...ablauf.marken.map(m=>new Option(sek(m.zeit)+'  /  '+name(m,g),String(m.zeit))))
  }
  phase.hidden=true
  el('Auswurf').hidden=!!film||!fenster[g.id]&&!beimLaden.has(g.id)&&!austritt(g.id)||el('Clips').hidden
  el('Auswurf').textContent=austritt(g.id)?'Austritt':'Auswurf'
  el('Abwurf').hidden=!!film||g.id==='snake'||!usesMagazine(g.id)||el('Clips').hidden
  el('Wechsel').hidden=key!=='reload'||!wechselwahl(g)
  el('Sprung').title=ablauf?.magazine.length?'Beim Loslassen anhalten':'Zum schnellen Abwurf wechseln'
  for(const k in varianten)varianten[k].setAttribute('aria-pressed',String(k===wechsel))
  el('Kameras').hidden=el('Schritte').hidden=!film
  for(const b of knoepfe)b.setAttribute('aria-pressed',String(b.dataset.clip===key))
  el('Transport').hidden=!film
  canvas.dataset.clip=key
  const paar=!!ablauf?.anfang.w.slots[0].akimbo
  kameras.paar.hidden=!paar
  sicht(probe?.kamera??(film&&(ansicht!=='paar'||paar)?ansicht:'hand'))
  t=0
  if(film)zeit.max=String(film.dauer)
  lauf(!!film&&!still)
 }
 for(const b of knoepfe)b.onclick=()=>{
  if(b.dataset.clip==='schaft'){
   const schub=einschiebbar(g.schaft)
   return auswahl('schaft',false,undefined,{kamera:'detail',tempo:.5,
    yaw:-1.35,pitch:schub?.23:1.11,hoehe:schub?196:237})
  }
  auswahl(b.dataset.clip)
 }
 for(const k in varianten)varianten[k].onclick=()=>auswahl('reload',false,k)
 el('Abwurf').onclick=el('Sprung').onclick=()=>{
  if(!ablauf?.magazine.length)auswahl('reload',true,wechselwahl(g)?'schnell':'leer')
  sicht('detail')
  rate=.125
  suche((ablauf.magazine[0]?.zeit??0)+4/hz)
 }
 function aufprall(e){
  audio.play('magazinFall',null,{id:e.id,remaining:e.remaining,surface:'concrete',
   drum:istTrommel(e.magazine)||e.id==='rotation'&&usasTrommel(e.magazine)})
 }
 pause.onclick=()=>{
  if(t>=film.dauer)t=0
  lauf(!laeuft)
 }
 zeit.oninput=()=>{
  t=+zeit.value
  lauf(false)
 }
 function suche(neu){
  t=Math.max(0,Math.min(film.dauer,neu))
  lauf(false)
 }
 liste.onchange=()=>suche(+liste.value)
 el('Vorher').onclick=()=>suche((Math.ceil(t*hz-1e-6)-1)/hz)
 el('Nachher').onclick=()=>suche((Math.floor(t*hz+1e-6)+1)/hz)
 tempo.onclick=()=>{rate=rate===.5?1:.5;status()}
 zeitlupe.onclick=()=>{rate=rate===.125?1:.125;status()}
 el('Auswurf').onclick=()=>{
  auswahl(beimLaden.has(g.id)?'reload':'shot',true)
  sicht('detail')
  rate=.125
  // Wenige Takte nach der Übergabe ist der Hülsenboden frei sichtbar.
  const abflug=ablauf.marken.find(m=>m.art==='abflug')
  suche(abflug?.zeit??(ablauf.auswurf[0]?.zeit??0)+4/hz)
 }
 ton.onclick=()=>{
  stumm=!stumm
  if(stumm)tonAus()
  else if(laeuft)tonAn()
  status()
 }
 function anhalten(){if(laeuft)lauf(false)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)anhalten()})
 canvas.addEventListener('webglcontextlost',anhalten)
 return {
  get aktiv(){return !!film},
  get gesperrt(){return !!film&&ansicht==='hand'},
  drehen,reset,
  modell(exemplar,p,ansicht){
   g=exemplar;profil=p
   knoepfe[1].textContent=g.id==='bar'?'Schlag':'Schuss'
   knoepfe[2].disabled=g.id==='bar'
   for(const b of knoepfe){
    if(b.dataset.clip==='install')b.hidden=g.gehaeuse==='none'&&!sdLauf(g.barrel)&&!Object.values(g.bau53??{}).some(Boolean)
    if(b.dataset.clip==='schaft'){
     b.hidden=!klappbar(g.schaft)
     b.textContent=einschiebbar(g.schaft)?'Schaft schieben':'Schaft klappen'
    }
    if(b.dataset.clip==='under')b.hidden=!g.under
   }
   el('Clips').hidden=!!ansicht&&ansicht!=='all'
   probenwahl()
   auswahl('model')
  },
  ende(){if(film)auswahl('model')},
  bild(renderer,jetzt){
   const dt=laeuft&&letztes!==null?Math.min(.1,(jetzt-letztes)*.001)*rate:0
   letztes=jetzt
   t=Math.min(t+dt,film.dauer)
   const s=film.zeige(t,laeuft&&!stumm?e=>audio.waffenton(e,undefined,art==='under'?{...g,under:{...g.under,active:true}}:g):undefined)
   audio.probeton?.(laeuft&&!stumm&&t<film.dauer?s:null)
   s.w.patina=Number(el('Patina').value)/100
   renderer.clear()
   if(arms.probe){
    kamera??=werkstattkamera(arms,options)
    kamera.bild(renderer,s,dt,ablauf,t,art,ansicht,{...blick,dauer:film.dauer,zoom:+zoom.value,haende:!griff.hidden&&haende},laeuft&&!stumm?aufprall:null)
   }else arms.render(renderer,s,dt,options)
   if(t>=film.dauer)laeuft=false
   status()
   if(laeuft)repaint()
  }
 }
}
