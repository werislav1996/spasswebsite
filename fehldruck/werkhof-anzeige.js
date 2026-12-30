import {flugrahmen88,luftzeichen88,wolken88} from './werkhof-flugbild88.js'
import {reichweite,feuerrate} from './werkhof-upgrades.js'
import {dachstand} from './werkhof-dachfeuer.js'
import {amDach,sockel,dachplatz} from './werkhof-dach.js'
import {dach87} from './werkhof-hqbau84.js'
import {flugliste88,wartung88,repariere88,zielkarte88} from './werkhof-flug88.js'
import {flotte87} from './werkhof-flotte87.js'
import {flugbild87} from './werkhof-flugbild87.js'
import {restzeit86} from './werkhof-felder85.js'
import {orte86,schnell86,alarm86} from './werkhof-anflug86.js'
import {blick84,wechsel84} from './werkhof-monitor83.js'
import {bauHinweis83} from './werkhof-ego83.js'
import {aussenZiel,inReichweite} from './werkhof-aussen83.js'
import {predatorAnzeige} from './swiss-adlerauge-anzeige.js'
import {bordRahmen,bordRadius,bordVisier,bordInfo} from './swiss-fernstand.js'
import {treffersignal} from './swiss-trefferbild.js'
import {resetTrigger} from './weapons.js'
import {waffenschrank} from './werkstatt-schrank.js'
import {angriffsseiten} from './werkhof-karte80.js'
import {hofAnzeige80} from './werkhof-hud80.js'
import {bedarfKaufen,bedarfAngebote} from './werkhof-bedarf.js'
import {versorgung} from './werkhof-versorgung.js'
import {credits} from './werkhof-kasse.js'
import {buchen,reparaturPreis} from './werkhof-handel.js'
import {rest,starten} from './werkhof.js'
import {startLuft,endeLuft,ladezeit,blick,fussgegner,hofLadung} from './werkhof-luft.js'
import {hqHoehe,aggregat,stationen} from './werkhof-plan.js'
import {dist,face,angle,clear,eyes,clamp,smokeFree} from './space.js'
import {gasClear} from './wirkung.js'
import {eingabeart} from './eingabeart.js'

const $=id=>document.getElementById(id)
const name={predator:'Predator',ac:'AC-130',...Object.fromEntries(Object.entries(flotte87).map(([id,f])=>[id,f.name]))}
const beladung={predator:'Nachladen 2 s',ac:'25 / 40 / 105 mm'}
for(const [art,f] of Object.entries(flotte87))beladung[art]=f.modi.map(m=>m.name).join(' / ')
const sek=t=>Math.max(0,Math.ceil(t-1e-8))+' s'
const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
function status(h,id){
 const a=h.luft
 const wieder=h.systeme[id]?.schuss??0
 const z=h.systeme[id]?.zelle88??100
 return (flugliste88.indexOf(id)+1)+' · '+name[id]+' · '+(z<100?z+' % · ':'')+(a?.art===id?'aktiv':wieder>h.zeit+1e-8?'lädt '+sek(wieder-h.zeit):'bereit')
}
function meldung(h){
 const a=h.erobern84
 if(a)return a.r.name+' · '+(a.blockiert?'Umkämpft':Math.min(100,Math.floor(a.zeit*100/3))+' % · Position halten')
 const alarm=h.hp<h.maxHp*.35?'HQ KRITISCH':''
 const gefahr=h.schaden>h.zeit?'HQ −'+h.schadenWert+' · '+h.drohung:h.gefahr>h.zeit?'Sabotage · '+h.drohung:
  h.warnBis>h.zeit?h.meldung:h.phase==='pause'&&h.standHinweis?h.standHinweis:h.wagen.some(v=>v.zielt)?'Beschuss · Fahrzeug':h.fund?'Werfer im HQ · kostenlos':''
 return alarm&&gefahr?alarm+' · '+gefahr:alarm||gefahr
}
export function werkhofAnzeige(state,controls,pad,emit,karte){
 const shop=$('hofShop')
 const schrank=waffenschrank($('sortiment'),state,kauf,schliessen)
 const instrumente=hofAnzeige80(state,controls,emit,{...karte,schrank:schnellzugriff})
 const bedarf=versorgung($('hofBedarf'),state,emit)
 let nachschub=false,nr=0,ton=0,ausbau
 const zentrale=$('hofZentrale90')
 const eintraege=[
  ['waffen','Waffen','Kaufen, umbauen und verkaufen','M4 17L17 4l3 3L7 20H4v-3zm6-6 3 3M5 4l15 15'],
  ['munition','Ausrüstung','Munition, Schutz und Medizin','M3 8h18v12H3zM9 8V4h6v4M9 14h6m-3-3v6'],
  ['Geschütze','Verteidigung','Modelle verbessern und bauen','M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6'],
  ['Dachgeschütze','Dachgeschütze','7 Modelle · 12 Sockel','M3 21h18M6 21v-6h12v6M8 15v-4l5-3 3 3v4m-2-6 6-6 2 2-6 6'],
  ['Fluggeräte','Luftunterstützung','Fluggeräte verbessern','M12 2l2 3v4l8 5v2l-8-2v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 2v-2l8-5V5z'],
  ['ausbau','HQ-Ausbau','Stufen und Reparaturen','M3 21V4h4v4h3V4h4v4h3V4h4v17H3zm7 0v-6h4v6'],
  ['standorte','Aussenposten','Überblick, Ausbau und Schnellreise','M4 22V3l6-1 5 3 5-1v11l-5 1-5-3-6 1'],
  ['truppen','Truppen','Anheuern und Befehle geben','M8 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8zm-6 9v-3q6-8 12 0v3H2zm13-16a4 4 0 0 1 0 8m1 2q5 1 5 6h-4']
 ]
 zentrale.innerHTML='<nav aria-label="Waffenschrank">'+eintraege.map(([key,name,info,pfad])=>
  '<button data-fach="'+key+'"'+(key==='Dachgeschütze'?' id="hofDachShop"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+pfad+'"/></svg><strong>'+name+'</strong><small>'+info+'</small></button>').join('')+
  '</nav><div class="zentraleFuss"><label><input type="checkbox" id="hofHilfe90"> Leichte Zielhilfe für Dachgeschütze</label>'+
  '<label><input type="checkbox" id="hofAutoLaden91" aria-describedby="hofLadeInfo91"> Alle Geschütze automatisch nachladen</label>'+
  '<small id="hofLadeInfo91"></small><span>O · Bauen &nbsp; L · Karte &nbsp; Umschalt+B · Feuermodus</span></div>'
 $('hofHilfe90').onchange=()=>{const h=state().hof;h.zielhilfe90=$('hofHilfe90').checked;h.bauNr=(h.bauNr||0)+1}
 $('hofAutoLaden91').onchange=()=>{
  const h=state().hof
  h.autoLaden91=$('hofAutoLaden91').checked
  h.bauNr=(h.bauNr||0)+1
 }
 function schnellzugriff(){
  const s=state(),h=s.hof
  if(s.mode!=='play'||!h||h.shop||h.luft||h.mg83||h.fahrt84||s.pose||s.p.hp<=0||h.hp<=0||document.querySelector('dialog[open]'))return
  h.shop='schrank';h.fernkauf90=true;h.eintritt=s.p.hurt
  resetTrigger(s.w);öffnen()
 }
 window.addEventListener('keydown',e=>{
  if(e.code!=='KeyB'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing||e.target.matches?.('input,textarea,select'))return
  const s=state()
  if(!s.hof||s.hof.luft||s.hof.mg83||s.mode!=='play')return
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat){
   if(shop.open&&s.hof.shop==='schrank')schliessen()
   else schnellzugriff()
  }
 },true)
 function hauptseite(){
  const h=state().hof
  bedarf.schliessen();nachschub=false
  shop.classList.remove('waffenbank','versorgung80');shop.classList.add('zentrale90')
  for(const id of ['sortiment','hofMehr','hofZurueck90','hofAmmo87'])$(id).hidden=true
  zentrale.hidden=false
  $('hofHilfe90').checked=!!h.zielhilfe90
  $('hofAutoLaden91').checked=!!h.autoLaden91
  text('hofLadeInfo91','Bei Leerstand und nach jeder Welle · Alle Standorte · Normale Munitionspreise · '+
   (h.budget85?credits(h.budget85)+' pro Welle':'Kein Gesamtlimit')+
   ' · Baureserve '+credits(h.baureserve88||0)+(h.plan?.blockade88?' · Nachschub blockiert':''))
  text('hofTitel','Waffenschrank');text('hofZu','Schliessen');text('quittung','')
  zentrale.querySelector('button').focus()
 }
 $('hofZurueck90').onclick=hauptseite
 zentrale.onclick=e=>{
  const key=e.target.closest('[data-fach]')?.dataset.fach
  if(!key)return
  if(['munition','waffen','ausbau'].includes(key)){
   umschalten(key!=='waffen')
   if(key==='ausbau')shop.querySelector('[data-bereich=ausbau]').click()
  }else{
   schliessen(false)
   instrumente.bereich(key)
  }
 }
 function start(s){
  nr=s.hof.konto.nr;ton=0;ausbau=s.hof.maxHp
  schrank.start();instrumente.start(s);anzeigen(s)
 }
 function ende(){schliessen(false);instrumente.ende()}
 function umschalten(an){
  zentrale.hidden=true;shop.classList.remove('zentrale90');$('hofZurueck90').hidden=$('hofMehr').hidden=false
  nachschub=an
  $('hofAmmo87').hidden=an
  shop.classList.toggle('versorgung80',an)
  shop.classList.toggle('waffenbank',!an)
  $('sortiment').hidden=an
  text('hofMehr',an?'Waffen':'Versorgung')
  text('hofTitel',an?'Versorgung':stationen.schrank.text)
  text('quittung','');shop.scrollTop=0
  if(an)bedarf.öffnen()
  else{bedarf.schliessen();schrank.öffnen()}
 }
 function munition(s){
  const q=bedarfAngebote(s,'munition').liste[0]
  text('hofAmmo87',q.preis?'Munition · '+credits(q.preis):'Munition voll')
  $('hofAmmo87').disabled=!!q.sperre
 }
 $('hofAmmo87').onclick=()=>{
  const s=state()
  if(!shop.open||nachschub||s.hof?.shop!=='schrank')return
  const geld=s.hof.geld
  if(bedarfKaufen(s,'munition','alle')){
   text('quittung','Alle Reserven voll · −'+credits(geld-s.hof.geld))
   emit({type:'sound',name:'latch'});munition(s);schrank.aktualisieren()
  }
 }
 $('hofMehr').onclick=()=>{if(shop.open&&state().hof?.shop==='schrank')umschalten(!nachschub)}
 function kassenton(h){
  if(nr===h.konto.nr)return
  const bon=h.konto.posten.findLast(p=>p.nr>nr&&['welle','aufgabe'].includes(p.art))
  const p=bon||h.konto.posten.at(-1)
  nr=h.konto.nr
  if(!p||!bon&&ton>h.zeit)return
  ton=h.zeit+.11
  emit({type:'sound',name:bon?'hofBonus':p.betrag<0?'hofMinus':'hofPlus'})
 }
 function schliessen(lock=true){
  const s=state()
  if(shop.open)shop.close()
  if(nachschub)bedarf.schliessen()
  nachschub=false;shop.classList.remove('versorgung80','kampf80','waffenbank')
  if(!s.hof)return
  s.hof.shop=null;delete s.hof.fernkauf90;s.hof.sperre=true
  zentrale.hidden=true;shop.classList.remove('zentrale90');$('hofZurueck90').hidden=true
  controls.flush();pad.freeze();resetTrigger(s.w)
  if(lock&&s.mode==='play')controls.lock()
 }
 function öffnen(){
  const s=state(),h=s.hof,key=h.shop
  if(shop.open||!key)return
  controls.flush();controls.unlock();pad.freeze()
  text('hofTitel',stationen[key].text);text('hofZu','Zurück')
  $('hofMehr').hidden=$('hofAmmo87').hidden=key!=='schrank'
  $('sortiment').hidden=key!=='schrank';$('luftwahl').hidden=key!=='pult'
  if(key==='pult'){
   $('hofKurs86').value=''
   $('hofKurs86').querySelector('[value="-1"]').disabled=!h.marke83
   for(const o of $('hofKurs86').options)if(Number(o.value)>=5)o.disabled=!h.quartier84?.preset86?.[Number(o.value)-5]
   $('hofSchwarz').checked=!!h.schwarz
   $('hofRadius').checked=!h.radiusAus
   text('hofBlick84','Kamera · '+blick84[h.dachblick84||0])
   $('hofKamera83').checked=!!h.monitor83
   $('hofNachtsicht85').checked=!!h.nacht85
   $('hofWieder83').checked=!!h.wieder83
  }
  $('hofReparatur').hidden=key!=='reparatur'
  shop.classList.toggle('waffenbank',key==='schrank')
  text('quittung','');shop.showModal();shop.scrollTop=0
  if(key==='schrank')hauptseite()
  anzeigen(s)
  if(key==='schrank')return
  const fokus=key==='pult'?$('predatorTaste'):$('hofReparatur')
  ;(fokus.disabled?$('hofZu'):fokus).focus()
 }
 function kauf(k,platz,teile){
  const s=state()
  if(!shop.open||!buchen(s,k,platz,teile))return false
  kassenton(s.hof)
  if(k==='reparatur'){text('quittung','Aggregat instand gesetzt');anzeigen(s)}
  return true
 }
 $('hofBlick84').onclick=()=>{
  const h=state().hof;wechsel84(h)
  $('hofKamera83').checked=true;text('hofBlick84','Kamera · '+blick84[h.dachblick84])
 }
 $('hofKamera83').onchange=e=>{state().hof.monitor83=e.target.checked}
 $('hofNachtsicht85').onchange=e=>{state().hof.nacht85=e.target.checked}
 $('hofWieder83').onchange=e=>{state().hof.wieder83=e.target.checked}
 $('hofSchwarz').onchange=e=>{state().hof.schwarz=e.target.checked}
 $('hofRadius').onchange=e=>{state().hof.radiusAus=!e.target.checked}
 $('hofWartung88').onclick=()=>{
  const s=state()
  if(shop.open&&s.hof.shop==='pult'&&repariere88(s.hof,null,emit))anzeigen(s)
 }
 $('hofReparatur').onclick=()=>kauf('reparatur')
 $('hofZu').onclick=()=>{if(!zentrale.hidden||nachschub||state().hof?.shop!=='schrank'||!schrank.zurück())schliessen()}
 shop.oncancel=e=>{if(!e.defaultPrevented){e.preventDefault();schliessen()}}
 shop.onkeydown=e=>{if(e.repeat&&['Enter','Space'].includes(e.code))e.preventDefault()}
 for(const art of Object.keys(name))$(art+'Taste').onclick=()=>{
  const s=state()
  if(shop.open&&startLuft(s,art,emit)){
   const id=$('hofKurs86').value
   if(id==='-1')zielkarte88(s,s.hof.luft,s.hof.marke83)
   else if(id!=='')schnell86(s.hof,Number(id),emit)
   schliessen();anzeigen(s)
  }
 }
 $('sofort').onclick=()=>{const s=state();if(s.hof&&s.mode==='play')s.hof.luft?endeLuft(s,emit):starten(s)}
 $('hofWelle').onclick=()=>{const s=state();if(s.hof?.luft)starten(s)}
 function anzeigen(s){
  const h=s.hof,a=h.luft,kampf=h.phase==='welle'
  if(shop.open&&!h.shop)schliessen()
  instrumente.anzeigen(s);kassenton(h)
  $('game').classList.toggle('hofBaut83',!!(h.ego83||h.mg83))
  $('game').classList.toggle('hofDachHand',amDach(h.mg83))
  if(h.maxHp!==ausbau){
   emit({type:'sound',name:'hofAusbau'})
   ausbau=h.maxHp
  }
  $('game').classList.toggle('hofLuft',!!a)
  const sensor=a?.art==='predator'
  $('game').classList.toggle('hofPredator',sensor)
  const pad=eingabeart==='pad',mobil=controls.mobile(),eng=mobil||innerWidth<820||innerHeight<510
  const richtung=kampf?'':(h.plan.titel&&!eng?h.plan.titel+' · ':'')+angriffsseiten(h.plan,eng)+' · '+sek(h.bis-h.zeit)
  const warnung=meldung(h)||(kampf&&h.luftalarm85)||''
  text('hqAlarm',warnung);$('hqAlarm').hidden=!warnung
  $('sofort').hidden=kampf&&!a
  $('hofWelle').hidden=!a||kampf
  if(a&&!kampf)text('hofWelle',(mobil?'':pad?'LT + ↑ · ':'H · ')+'Start · '+sek(h.bis-h.zeit))
  const taste=mobil?'':pad?a?'A · ':'LT + ↑ · ':a?'F · ':'H · '
  text('sofort',a?taste+'Verlassen':richtung+'  /  '+taste+'Welle starten')
  if(!shop.open)return
  if(!zentrale.hidden)zentrale.querySelector('[data-fach=Dachgeschütze] small').textContent=h.versorgung.bauten.filter(amDach).length+' / '+sockel.length+' Sockel · 7 Modelle'
  shop.classList.toggle('kampf80',kampf)
  const zeile=(kampf?'Angriff läuft · ':'')+'Welle '+h.welle+' · '+rest(s)+' Gegner · HQ '+h.hp+'/'+h.maxHp+' · '+credits(h.geld)
  text('hofZeit',[zeile,kampf?angriffsseiten(h.plan,eng):richtung+' · Countdown pausiert',h.shop==='pult'&&warnung===h.luftalarm85?'':warnung].filter(Boolean).join(' · '))
  if(h.shop==='pult'){
   const kosten=wartung88(h)
   $('hofWartung88').hidden=!kosten
   $('hofWartung88').disabled=kosten>h.geld
   text('hofWartung88','Alle Fluggeräte reparieren · '+credits(kosten))
   $('hofAlarm85').hidden=!(kampf&&h.luftalarm85)
   text('hofAlarm85',kampf?h.luftalarm85||'':'')
  }
  if(h.shop==='pult')for(const art of Object.keys(name)){
   const b=$(art+'Taste')
   b.disabled=false;b.classList.toggle('angeschlagen88',h.systeme[art]?.zelle88<100)
   if(!b.firstElementChild){
    const info=document.createElement('small')
    info.textContent=beladung[art]
    b.append(document.createElement('span'),info)
   }
   const v=status(h,art)
   if(b.firstElementChild.textContent!==v)b.firstElementChild.textContent=v
  }
  if(h.shop==='reparatur'){
   const kosten=reparaturPreis(h)
   $('hofReparatur').disabled=kampf||h.geld<kosten||!kosten||h.zeit<h.kasse
   text('hofReparatur',kampf?'Nur in Pausen':!kosten?'HQ intakt':'+'+kosten/2+' HQ · '+credits(kosten))
  }
  if(!zentrale.hidden)return
  if(h.shop==='schrank'&&!nachschub)munition(s)
  if(h.shop==='schrank')(nachschub?bedarf:schrank).aktualisieren()
 }
 function bilanz(s){
  const h=s.hof
  ende()
  $('game').classList.remove('hofPredator','hofLuft')
  $('hofEnde').classList.toggle('zerstoert86',h.hp<=0)
  $('hofEnde').querySelector('h2').textContent=h.ursache
  $('hofNeu').focus()
 }
 return {start,öffnen,schliessen,anzeigen,bilanz,ende}
}
export function hofZeichen(s,c,w,h,project,text,marker,mobile,opt={}){
 const u=s.hof,a=u.luft,x=w/2,y=h/2,hell='#a9ffed',gelb='#ffd070'
 if(u.marke83){
  const m=u.marke83,t=project({...m,y:.9})
  if(t.visible)text('◎ '+Math.round(dist(s.p,m))+' m',t.x,t.y,15,hell)
 }
 if(!a){
  const bau=bauHinweis83(s)
  if((amDach(u.ego83)||amDach(u.ego83?.ursprung))&&Math.abs(s.p.y-hqHoehe)<.3){
   for(const platz of sockel){
    const p=project({...platz,y:platz.y+.85})
    if(!p.visible)continue
    const gewählt=dachplatz(u.ego83.punkt)===platz
    const belegt=u.versorgung.bauten.some(b=>b!==u.ego83.ursprung&&b.y===platz.y&&(dist(b,platz)<2.3||amDach(b)&&dachplatz(b)===platz))
    text(platz.id+' · '+(belegt?'belegt':Math.round(dist(s.p,platz))+' m'),p.x,p.y-16,mobile?13:16,belegt?'#ffac86':gewählt?gelb:hell)
   }
  }
  if(bau&&!u.shop&&!amDach(u.mg83))text(bau,x,h*.69,mobile?13:17,u.ego83?.sperre?'#ffac86':gelb,0,w*.78)
  if(u.fernblick86?.optik){
   const f=u.fernblick86,farb=f.nah?'#ff916e':hell,r=Math.min(w,h)*.13
   c.save()
   c.translate(x,y);c.strokeStyle='#101c20b3';c.lineWidth=3.5
   c.beginPath()
   for(const i of [-1,1]){
    c.moveTo(i*7,0);c.lineTo(i*r,0)
    c.moveTo(0,i*7);c.lineTo(0,i*r*.74)
    for(let j=1;j<=5;j++){
     const u=i*r*j/6,l=j%2===0?6:3
     c.moveTo(u,-l);c.lineTo(u,l)
    }
   }
   c.moveTo(-4,4);c.lineTo(0,-1);c.lineTo(4,4)
   c.stroke();c.strokeStyle=farb;c.lineWidth=1.6;c.stroke();c.restore()
   const taste=eingabeart==='touch'?'Nachladen':eingabeart==='pad'?'X':'R'
   text(['TAG','IR +','IR −'][f.waerme]+'  /  '+(f.zoom?'2.7×':'1×')+'  /  '+(f.nah?'Unter 8 m · Gesperrt':(f.meter??'–')+' m'),x,y-r,mobile?13:16,farb)
   text(taste+' · Wärmebild    /    Zielen · Zoom',x,h*.74,mobile?12:14,hell)
   return
  }
  if(amDach(u.mg83)){
   const b=u.mg83,size=mobile?15:19,zeile=h*.83
   const stand=dachstand(u,b),optik=u.fernblick86||{}
   const ton=stand.kontakt||stand.hilfe?'#ff806e':hell
   c.save()
   c.lineWidth=2;c.strokeStyle='#ff644e'
   for(const e of stand.marken||[]){
    if(e.hp<=0)continue
    const p=project({x:e.x,y:e.y+(e.box?3:2.12)-(e.duck||0),z:e.z})
    if(!p.visible)continue
    c.beginPath();c.moveTo(p.x-5,p.y-6);c.lineTo(p.x,p.y-2);c.lineTo(p.x+5,p.y-6);c.stroke()
   }
   c.restore()
   const meter=stand.meter==null?'—':Math.round(stand.meter)+' m'
   text(meter+'   /   '+(optik.zoom90||1).toFixed(1)+'×   /   '+['TAG','IR +','IR −'][optik.waerme||0],x,y-44,size,ton)
   if(stand.treffer>u.zeit)text(stand.tot?'✕  ABSCHUSS':'×  TREFFER',x,y+53,size+2,stand.tot?gelb:hell)
   else if(stand.hilfe)text(b.art==='kurzschluss'?'ZIEL ERFASST':'ZIELHILFE',x,y+53,size,ton)
   const hilfe=eingabeart==='pad'?'LT Zoom · X Wärmebild':mobile?'Zoom · IR für Wärmebild':'Q / E · Geschütz wechseln     Rechts + Rad · Zoom     R · Wärmebild     I · Zielhilfe '+(u.zielhilfe90?'an':'aus')
   text(hilfe,x,h*.92,mobile?12:15,hell,0,w*(mobile?.48:.78))
   c.save()
   c.font=size+'px Block'
   const breite=Math.min(c.measureText(bau).width+28,w*(mobile?.47:.78))
   c.fillStyle='#0e2025eb'
   c.fillRect(x-breite/2,zeile-size-5,breite,size+14)
   c.fillStyle=hell;c.fillRect(x-breite/2,zeile-size-5,3,size+14)
   c.restore()
   text(bau,x,zeile,size,gelb,0,breite-16)
   if(s.t-s.p.hurt<.75){
    const d=angle(s.p.from-b.yaw)
    text((Math.abs(d)>2.44?'↓':d<-.52?'◀':d>.52?'▶':'↑')+' DU WIRST GETROFFEN',x,h*.34,16,'#ff846a')
   }
   c.save();c.translate(x,y);c.strokeStyle=hell;c.lineWidth=1.5
   for(let j=0;j<4;j++){
    c.rotate(Math.PI/2);c.beginPath();c.moveTo(15,0);c.lineTo(31,0);c.stroke()
   }
   if(b.art==='durchschlag'){
    c.beginPath();c.arc(0,0,Math.min(w,h)*.38,0,Math.PI*2);c.stroke()
   }
   c.restore()
  }
  if(u.mg83||u.ego83){
   c.save();c.strokeStyle=hell;c.lineWidth=2
   c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.moveTo(x-3,y);c.lineTo(x+3,y);c.moveTo(x,y-3);c.lineTo(x,y+3);c.stroke();c.restore()
   return
  }
  const q=aussenZiel(u)
  if(q&&!u.shop&&s.w.aim<.5){
   if(inReichweite(s,q)){
    const v=u.bergung83
    if(v)text('Sichern · '+Math.floor(clamp((u.zeit-v.start)/1.6)*100)+' %',x,h*.63,17,gelb)
   }else marker({...q,y:q.y+2},true,q.ort+' · '+Math.round(dist(q,s.p))+' m')
  }
  if(dist(s.p,aggregat)>10||s.p.y<hqHoehe-1)marker({...aggregat,y:hqHoehe+2.65},true,'HQ ↑')
  if(!u.shop&&s.p.y>hqHoehe-.5&&s.w.aim<.35&&dist(s.p,aggregat)<10)for(const [k,q] of Object.entries(stationen)){
   if(k==='reparatur'&&u.hp>=u.maxHp||dist(s.p,q)<2.6)continue
   const b=project({...q,y:hqHoehe+2.35})
   if(b.visible&&clear(s,eyes(s.p),{...q,y:hqHoehe+2.35},.18)&&Math.hypot(b.x-x,b.y-y)>48)text(q.text,b.x,b.y,16,hell)
  }
  if(u.phase==='welle'&&rest(s)<=3){
   const ziel=[...s.enemies,...u.wagen].find(e=>e.hp>0&&!e.abgerechnet)
   if(ziel){
    const d=angle(face(s.p,ziel)-s.p.yaw)
    text((Math.abs(d)>2.45?'↓':d<-.48?'◀':d>.48?'▶':'↑')+' '+Math.round(dist(s.p,ziel))+' m',x,h*.79,17,gelb)
   }
  }
  return
 }
 const pad=eingabeart==='pad',klein=mobile||(a.art==='predator'?w<900||h<500:h<550)
 const b=blick(u)
 c.save()
 c.textAlign='center';c.textBaseline='middle'
 if(a.aussen88){
  flugrahmen88(c,u,w,h,klein,text,opt)
  c.restore();return
 }
 wolken88(c,u,w,h,opt)
 // Nur die Predator-Übersicht zeigt die optionale Bodenprojektion.
 if(a.art==='predator'&&!a.flug&&!u.radiusAus&&u.stoerung<=u.zeit){
  const radius=hofLadung.predator.radius*reichweite(u,'predator')
  c.save()
  c.strokeStyle='#ffd77bad';c.lineWidth=klein?1:1.6;c.setLineDash([5,5]);c.beginPath()
  for(let j=0;j<=48;j++){
   const t=j*Math.PI/24,p=project({x:a.x+radius*Math.cos(t),y:a.y,z:a.z+radius*Math.sin(t)})
   if(!j)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y)
  }
  c.stroke();c.restore()
 }
 const zielmarken=()=>{
  gegnerzeichen(s,c,h,project,klein)
  luftzeichen88(c,u,w,h,project,text,klein)
  if(!(u.stoerung>u.zeit)&&!u.radarDefekt84)for(let id=0;id<4;id++){
   const r=orte86[id],alarm=alarm86(u,id)
   if(!alarm&&!(u.reviere84&1<<id))continue
   const v=project({...r,y:r.y+2.8})
   if(!v.visible||v.y<h*.17||v.y>h*.79||Math.hypot(v.x-x,v.y-y)<56)continue
   text(alarm?'! '+r.k+' · '+restzeit86(u,id)+' s':r.k+' ◇',
    v.x,v.y,klein?12:16,alarm?gelb:hell)
  }
  const q=project({...aggregat,y:dach87(u)+2.65})
  if(q.visible&&Math.hypot(q.x-x,q.y-y)>54&&q.y>h*.17&&q.y<h*.78)text('HQ',q.x,q.y,klein?14:19,hell)
 }
 if(a.fach)flugbild87(c,u,b,w,h,pad,mobile,text,project,zielmarken)
 else if(a.art==='predator'){
  const rest=Math.max(0,a.schuss-u.zeit-1e-8)
  predatorAnzeige(c,s,w,h,mobile,pad,klein,opt,{
   drohnen:{aktiv:a,angriff:a.flug,wahl:a.wahl},blick:b,rest,dauer:ladezeit/feuerrate(u,'predator'),
   zeit:u.zeit,markierungen:zielmarken
  })
  if(a.flug?.ende===null&&!mobile)text((pad?'RB':'B')+' · Übersicht',x,h*.78,klein?14:18,hell,0,w*.46)
 }else{
  const basis=clamp(h*.022,12,22)
  bordRahmen(c,w,h)
  zielmarken()
  bordVisier(c,x,y,bordRadius(h,basis,a.pull),a.bord[a.waffe])
  bordInfo(c,a,w,h,basis,klein,b.fov,u.ladungen.filter(q=>!q.predator&&!q.art87).length,a.waerme)
  const quittung=u.quittung
  if(quittung?.art&&quittung.bis>u.zeit)treffersignal(c,{
   ...quittung,alter:u.zeit-quittung.ab,
   text:quittung.art==='abpraller'?'PANZERUNG':quittung.text.toUpperCase()
  },basis,w,h)
  if(!mobile)text(pad?'RB Kaliber · Y Zoom':'B Kaliber · M Zoom',x,h-basis*4.25,basis,hell,0,w*.5)
 }
 flugrahmen88(c,u,w,h,klein,text,opt)
 if(u.serie?.bis>u.zeit)text(u.serie.anzahl+' × Abschuss',x,h*.365,klein?14:19,gelb)
 c.restore()
}

function gegnerzeichen(s,c,h,project,klein){
 const u=s.hof,b=blick(u),r=klein?4:5
 if(u.stoerung>u.zeit)return
 c.save()
 for(const e of [...s.enemies,...u.wagen]){
  const wagen=!!e.box
  if(wagen?e.hp<=0||e.abgerechnet:!fussgegner(s,e))continue
  const p=wagen?{x:e.x,y:e.box.high+.1,z:e.z}:eyes(e),v=project(p)
  if(!v.visible||v.y<h*.16||v.y>h*.82||!smokeFree(s,b,p)||!gasClear(s,b,p)||!clear(s,b,p,.05,false,wagen?e.id:null))continue
  c.save();c.translate(v.x,v.y-(wagen?0:10));c.beginPath()
  if(wagen){
   for(let j=0;j<4;j++){
    c.moveTo(-2*r,-r);c.lineTo(-2*r,-2*r);c.lineTo(-r,-2*r);c.rotate(Math.PI/2)
   }
  }else if(e.typ==='boss'){
   c.moveTo(-2*r,-1.75*r);c.lineTo(-r,0);c.lineTo(r,0);c.lineTo(2*r,-1.75*r)
   c.lineTo(.7*r,-r);c.lineTo(0,-2.4*r);c.lineTo(-.7*r,-r);c.closePath()
  }else{c.moveTo(-r,-r*.7);c.lineTo(0,r*.55);c.lineTo(r,-r*.7)}
  c.strokeStyle='#091416eb';c.lineWidth=4;c.stroke()
  const gefahr=e.typ==='kommandeur'||e.aktion85
  c.strokeStyle=gefahr?'#ff932d':e.typ==='boss'||e.markiert83>u.zeit?'#ffd070':'#ff8068';c.lineWidth=gefahr?2.5:2;c.stroke()
  if(!klein&&(e.typ==='boss'||wagen)){
   c.font='bold 13px monospace';c.fillStyle=c.strokeStyle;c.strokeStyle='#091416';c.lineWidth=3
   const t=e.typ==='boss'?'BOSS':e.typ.toUpperCase()
   c.strokeText(t,0,-18);c.fillText(t,0,-18)
  }
  c.restore()
 }
 c.restore()
}
