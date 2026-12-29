import {ladezeit} from './swiss-adlerauge-drohnen.js'
import {bordanzeige} from './swiss-fernstand.js'
import {GUNS,resetTrigger} from './weapons.js'
import {platznamen} from './trageplan.js'
import {fitsSlot,targetSlot} from './ausruestung.js'
import {katalog,angebot,buchen} from './werkhof-handel.js'
import {rest,bestwelle,starten} from './werkhof.js'
import {startLuft,endeLuft,prognose,blick,fussgegner} from './werkhof-luft.js'
import {aggregat,stationen} from './werkhof-plan.js'
import {dist,face,angle,clear,eyes,clamp,smokeFree,wall,add,len} from './space.js'
import {eingabeart} from './eingabeart.js'

const $=id=>document.getElementById(id)
const name={predator:'Predator',ac:'AC-130'}
const sek=t=>Math.max(0,Math.ceil(t-1e-8))+' s'
const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
function status(h,id){
 const a=h.luft
 return name[id]+' · '+(a?.art===id?'aktiv':h.zeit<h.bereit[id]-1e-8?'in '+sek(h.bereit[id]-h.zeit):'bereit')
}
function meldung(h){
 const alarm=h.hp<350?'HQ KRITISCH':''
 const gefahr=h.schaden>h.zeit?'HQ −85 · '+h.drohung:h.gefahr>h.zeit?'Sabotage · '+h.drohung:
  h.warnBis>h.zeit?h.meldung:h.wagen.some(v=>v.zielt)?'Beschuss · Fahrzeug':h.fund?'Werfer im HQ · kostenlos':''
 return alarm&&gefahr?alarm+' · '+gefahr:alarm||gefahr
}
export function werkhofAnzeige(state,controls,pad,emit){
 const shop=$('hofShop'),id=$('hofModell'),slot=$('hofPlatz')
 for(const [titel,ids] of katalog){
  const gruppe=document.createElement('optgroup');gruppe.label=titel
  for(const k of ids)gruppe.append(new Option(GUNS[k].name,k))
  id.append(gruppe)
 }
 function start(s){id.value='mp';anzeigen(s)}
 function plätze(){
  const s=state(),w=s.w
  slot.replaceChildren()
  for(const [j,g] of w.slots.entries())if(fitsSlot(id.value,j)){
   const option=new Option(platznamen[j]+' · '+(g?GUNS[g.id].name:'frei'),j)
   option.disabled=targetSlot(w,id.value,j)!==j
   slot.add(option)
  }
  slot.value=targetSlot(w,id.value)
 }
 function schliessen(lock=true){
  const s=state()
  if(shop.open)shop.close()
  if(!s.hof)return
  s.hof.shop=null;s.hof.sperre=true
  controls.flush();pad.freeze();resetTrigger(s.w)
  if(lock&&s.mode==='play')controls.lock()
 }
 function öffnen(){
  const s=state(),h=s.hof,key=h.shop
  if(shop.open||!key)return
  controls.flush();controls.unlock();pad.freeze()
  text('hofTitel',stationen[key].text)
  $('sortiment').hidden=key!=='schrank';$('luftwahl').hidden=key!=='pult'
  $('hofReparatur').hidden=key!=='reparatur'
  if(h.fund)id.value='rocket'
  plätze();text('quittung','');shop.showModal();shop.scrollTop=0
  anzeigen(s)
  const fokus=key==='schrank'?id:key==='pult'?$('predatorTaste'):$('hofReparatur')
  ;(fokus.disabled?$('hofZu'):fokus).focus()
 }
 function kauf(k){
  const s=state()
  if(!shop.open||!buchen(s,k,+slot.value))return
  emit({type:'sound',name:'latch'})
  text('quittung',k==='reparatur'?'Aggregat instand gesetzt':GUNS[k].name+' · ausgegeben')
  plätze();anzeigen(s)
 }
 id.onchange=()=>{plätze();text('quittung','');anzeigen(state())}
 slot.onchange=()=>anzeigen(state())
 $('hofKauf').onclick=()=>kauf(id.value)
 $('hofReparatur').onclick=()=>kauf('reparatur')
 $('hofZu').onclick=()=>schliessen()
 shop.oncancel=e=>{e.preventDefault();schliessen()}
 shop.onkeydown=e=>{if(e.repeat&&['Enter','Space'].includes(e.code))e.preventDefault()}
 for(const art of Object.keys(name))$(art+'Taste').onclick=()=>{
  const s=state()
  if(shop.open&&startLuft(s,art))schliessen()
 }
 $('sofort').onclick=()=>{const s=state();if(s.hof&&s.mode==='play')s.hof.luft?endeLuft(s):starten(s)}
 function anzeigen(s){
  const h=s.hof,a=h.luft,kampf=h.phase==='welle'
  if(shop.open&&!h.shop)schliessen()
  $('game').classList.toggle('hofLuft',!!a)
  const sensor=a?.art==='predator'
  $('game').classList.toggle('hofPredator',sensor)
  const richtung=kampf?'':(h.plan.titel?h.plan.titel+' · ':'')+h.plan.richtung+' · '+sek(h.bis-h.zeit)
  const zeile='Welle '+h.welle+' · '+rest(s)+' Gegner  /  HQ '+h.hp+' / 1000  ·  '+h.geld+' Cr'
  text('wellenText',sensor?'Welle '+h.welle+' · HQ '+h.hp:zeile)
  text('versorgung',status(h,'predator')+'   /   '+status(h,'ac'))
  const warnung=meldung(h)
  text('hqAlarm',warnung);$('hqAlarm').hidden=!warnung
  $('sofort').hidden=kampf&&!a
  const pad=eingabeart==='pad',taste=controls.mobile()?'':pad?a?'A · ':'LT + ↑ · ':a?'F · ':'H · '
  text('sofort',a?taste+'Verlassen':richtung+'  /  '+taste+'Welle starten')
  if(!shop.open)return
  text('hofZeit',zeile+' · '+(richtung||'Angriff')+(warnung?' · '+warnung:''))
  if(h.shop==='pult')for(const art of Object.keys(name)){
   const b=$(art+'Taste')
   b.disabled=!kampf||h.zeit+1e-8<h.bereit[art]
   text(b.id,status(h,art)+(kampf?' · bis Wellenende':' · ab Angriff'))
  }
  if(h.shop==='reparatur'){
   $('hofReparatur').disabled=kampf||h.geld<300||h.hp===1000||h.zeit<h.kasse
   text('hofReparatur',kampf?'Nur in Pausen':h.hp===1000?'HQ intakt':'+'+Math.min(150,1000-h.hp)+' HQ · 300 Cr')
  }
  if(h.shop!=='schrank')return
  const q=angebot(s,id.value,+slot.value)
  const bestand=q.links==null?q.teile+' '+q.mag:'Akimbo L/R '+q.links+' | '+q.mag
  text('hofPreis',q.platz+' · '+(q.besitz?'im Besitz':q.alt==='frei'?'frei':'ersetzt '+q.alt)+' · '+bestand+' · '+q.munition+' '+q.reserve+' / '+q.max)
  text('hofKauf',q.fund?'Fund nehmen · gratis':(q.besitz?q.reserve>=q.max?'Vorrat voll':'Reserve auffüllen':'Kaufen')+' · '+q.preis+' Cr')
  $('hofKauf').disabled=!q.kaufbar||h.zeit<h.kasse||!!s.w.reload
 }
 function bilanz(s){
  const h=s.hof
  schliessen(false)
  $('game').classList.remove('hofPredator','hofLuft')
  $('hofEnde').querySelector('h2').textContent=h.ursache
  $('hofEnde').querySelector('p').textContent='Überstanden · '+h.fertig+'   /   Erreicht · '+h.welle+
   '\nAbschüsse · '+s.stats.kills+'   /   Verdient · '+h.verdient+' Cr\nHQ · '+h.hp+' / 1000   /   Bestwelle · '+bestwelle()
  $('hofNeu').focus()
 }
 return {start,öffnen,schliessen,anzeigen,bilanz}
}
export function hofZeichen(s,c,w,h,project,text,marker,mobile){
 const u=s.hof,a=u.luft,x=w/2,y=h/2,hell='#a9ffed',gelb='#ffd070'
 if(!a){
  if(dist(s.p,aggregat)>10)marker({...aggregat,y:4.55},true,'HQ')
  if(!u.shop&&s.w.aim<.35&&dist(s.p,aggregat)<10)for(const [k,q] of Object.entries(stationen)){
   if(k==='reparatur'&&u.hp===1000||dist(s.p,q)<2.6)continue
   const b=project({...q,y:2.35})
   if(b.visible&&clear(s,eyes(s.p),{...q,y:2.35},.18)&&Math.hypot(b.x-x,b.y-y)>48)text(q.text,b.x,b.y,16,hell)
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
 if(a.art==='predator')return predatorBild(s,c,w,h,project,mobile)
 const q=project({...aggregat,y:4.6})
 const naheMitte=Math.abs(q.x-x)<37&&Math.abs(q.y-y)<43
 text('HQ',clamp(q.x,27,w-27),naheMitte?y-50:clamp(q.y,98,h*.88-33),20,hell)
 const klein=w<780||h<480,basis=clamp(h*.024,11,19)
 gegnerzeichen(s,c,h,project,klein)
 const hilfe=eingabeart==='pad'?'RB Kaliber · Y Zoom':mobile?'Kaliber · Zoom':'B Kaliber · M Zoom'
 c.save();bordanzeige(c,a,w,h,basis,klein);c.restore()
 text('AC-130 · '+Math.round(a.bildwinkel)+'° · '+hilfe,x,h-4.2*basis,basis*1.15,hell,0,w*.58)
 c.save();c.translate(x,y);c.strokeStyle=hell;c.lineWidth=2;c.shadowColor='black';c.shadowBlur=3
 c.beginPath();c.arc(0,0,16,0,2*Math.PI)
 for(let j=0;j<4;j++){c.rotate(Math.PI/2);c.moveTo(5,0);c.lineTo(31,0)}
 c.stroke();c.restore()
 if(u.quittung?.bis>u.zeit)text(u.quittung.text,x,y-46,19,gelb)
}

function gegnerzeichen(s,c,h,project,klein){
 const u=s.hof,b=blick(u),r=klein?4:5
 if(u.stoerung>u.zeit)return
 c.save()
 for(const e of [...s.enemies,...u.wagen]){
  const wagen=!!e.box
  if(wagen?e.hp<=0||e.abgerechnet:!fussgegner(s,e))continue
  const p=wagen?{x:e.x,y:e.box.high+.1,z:e.z}:eyes(e),v=project(p)
  if(!v.visible||v.y<h*.16||v.y>h*.82||!smokeFree(s,b,p)||!clear(s,b,p,.05,false,wagen?e.id:null))continue
  c.save();c.translate(v.x,v.y-(wagen?0:10));c.beginPath()
  if(wagen){
   for(let j=0;j<4;j++){
    c.moveTo(-2*r,-r);c.lineTo(-2*r,-2*r);c.lineTo(-r,-2*r);c.rotate(Math.PI/2)
   }
  }else{c.moveTo(-r,-r*.7);c.lineTo(0,r*.55);c.lineTo(r,-r*.7)}
  c.strokeStyle='#091416eb';c.lineWidth=4;c.stroke()
  c.strokeStyle='#ff8068';c.lineWidth=2;c.stroke();c.restore()
 }
 c.restore()
}

// Im Werkhof kann der erste sichtbare Bodenpunkt sofort beschossen werden.
// Die kleinen Klammern sind eine Zielhilfe, keine zusätzliche Wartezeit.
function predatorBild(s,c,w,h,project,mobile){
 const u=s.hof,a=u.luft,q=a.flug,b=blick(u),pad=eingabeart==='pad'
 const x=w/2,y=h/2,klein=w<780||h<480,px=klein?12:15,rand=klein?9:18
 const papier='#fffbed',mint='#9cf8df',gold='#ffd472',rot='#ff9877',tinte='#081316ed'
 const fov=b.fov,hoehe=wall(s,b,{x:0,y:-1,z:0},Math.max(1,b.y+3)).d
 const frei=a.frei===1&&u.zeit+1e-8>=a.schuss
 const sperre=a.grund==='Lädt'?'Lädt · '+sek(a.schuss-u.zeit):a.grund||'Ziel wählen'
 const ausloeser=pad?'RT':mobile?'Tippen':'Linksklick'
 const lenken=pad?'R-Stick':mobile?'Wischen':'Maus'
 const schmal=w<590,basis=rand+px*.8,limit=Math.min(w*(schmal?.266:.29),px*16)
 c.save()
 c.textBaseline='middle';c.textAlign='center';c.lineCap='square'
 function feld(str,X,Y,farbe=papier,max=limit,groesse=px){
  c.font='bold '+groesse+'px monospace'
  const breite=Math.min(max,c.measureText(str).width)
  c.fillStyle=tinte;c.fillRect(X-breite/2-6,Y-groesse/2-4,breite+12,groesse+8)
  c.fillStyle=farbe;c.fillText(str,X,Y+.5,breite+1)
 }
 function strich(farbe,dicke=1.5){
  c.lineWidth=dicke+2;c.strokeStyle='#051216b0';c.stroke()
  c.lineWidth=dicke;c.strokeStyle=farbe;c.stroke()
 }
 function klammern(X,Y,r,farbe){
  c.save();c.translate(X,Y);c.beginPath()
  for(let j=0;j<4;j++){
   c.moveTo(-r,-r*.55);c.lineTo(-r,-r);c.lineTo(-r*.55,-r)
   c.rotate(Math.PI/2)
  }
  strich(farbe);c.restore()
 }
 // Der Höhenmassstab folgt dem ersten Kontakt direkt unter der Kamera.
 const schritt=clamp(h/96,3,9)
 c.font='bold '+(px-2)+'px monospace'
 for(let m=0;m<100;m+=2){
  const Y=y+(hoehe-m)*schritt
  if(Y<h*.29||Y>h*.71)continue
  for(const j of [-1,1]){
   const X=x+j*w*.393
   c.beginPath();c.moveTo(X,Y);c.lineTo(X-j*(m%10?5:13),Y);strich(papier,1)
   if(m%10)continue
   c.strokeStyle=tinte;c.lineWidth=3;c.strokeText(m+' m',X+j*18,Y)
   c.fillStyle=papier;c.fillText(m+' m',X+j*18,Y)
  }
 }
 const nah=project({...aggregat,y:4.6})
 const hqX=clamp(nah.x,26,w-26),hqY=clamp(nah.y,h*.28,h*.77)
 feld('HQ',hqX,Math.hypot(hqX-x,hqY-y)<46?y-52:hqY,mint,45,px-1)
 if(!q)gegnerzeichen(s,c,h,project,klein)
 const r=q?11:klein?17:22
 c.save();c.translate(x,y);c.beginPath()
 for(let j=0;j<4;j++){
  c.moveTo(5,0);c.lineTo(r-1,0);c.rotate(Math.PI/2)
 }
 strich(papier);c.restore()
 if(!q){
  klammern(x,y,r+4,frei?mint:rot)
  const f=clamp(1-(a.schuss-u.zeit)/ladezeit)
  if(!frei&&f>0&&f<1){
   c.beginPath();c.arc(x,y,r+10,-Math.PI/2,Math.PI*2*f-Math.PI/2);strich(gold,2)
  }
 }else{
  // Die Flugkamera folgt der Rakete. Der Ring bleibt auch im Zoom zentriert.
  const flug=project(add(q.pos,q.v,8)),treffer=project(prognose(s))
  const achse=Math.atan2(q.v.y,Math.hypot(q.v.x,q.v.z))
  const fokus=h/2/Math.tan(fov*Math.PI/360)
  for(let grad=-90;grad<0;grad+=5){
   const delta=grad*Math.PI/180-achse
   if(Math.abs(delta)>.18)continue
   const Y=y-Math.tan(delta)*fokus
   for(const j of [-1,1]){
    c.beginPath();c.moveTo(x+j*30,Y);c.lineTo(x+j*(grad%10?35:42),Y);strich(papier,1)
   }
  }
  if(flug.visible){
   c.beginPath();c.arc(flug.x,flug.y,7,0,Math.PI*2);strich(mint)
   c.beginPath();c.moveTo(flug.x-13,flug.y);c.lineTo(flug.x-8,flug.y)
   c.moveTo(flug.x+8,flug.y);c.lineTo(flug.x+13,flug.y);strich(mint)
  }
  if(treffer.visible){
   c.beginPath();c.moveTo(treffer.x-3,treffer.y-3);c.lineTo(treffer.x+3,treffer.y+3)
   c.moveTo(treffer.x-3,treffer.y+3);c.lineTo(treffer.x+3,treffer.y-3);strich(gold,1)
  }
 }
 const links=rand+limit/2,rechts=w-(klein?43:58)-links
 feld(q?'PREDATOR · ANFLUG':'PREDATOR · WEST',links,basis)
 feld(q?q.boost?'BOOST':'NORMAL':'Werkhof · '+Math.round(fov)+'°',links,basis+px+8,q?.boost?gold:mint)
 const laedt=u.zeit+1e-8<a.schuss
 feld(laedt?'LÄDT · '+sek(a.schuss-u.zeit):'BEREIT · ∞',rechts,basis,laedt?gold:mint)
 feld(q?Number(q.speed.toFixed(1))+' m/s · '+Math.round(hoehe)+' m AGL':a.zoom?'3× ZOOM':'1× ZOOM',rechts,basis+px+8)
 const rest=Math.max(100,Math.min(w*(mobile?.45:.85),460)),unten=h-(klein?20:32)
 const info=q?lenken+' · Lenken':(a.artZiel||'Gelände')+' · '+Math.round(a.entfernung??len(b,{x:a.x,y:0,z:a.z}))+' m'
 const aktion=q?q.boost?'BOOST AKTIV':q.losgelassen?ausloeser+' · Beschleunigen':'Feuer loslassen':
  frei?ausloeser+' · Feuer':sperre
 feld(info,x,unten-px-9,papier,rest)
 feld(aktion,x,unten,q?.boost?gold:q||frei?mint:rot,rest)
 if(u.quittung?.bis>u.zeit)feld(u.quittung.text,x,y-51,gold,rest)
 else if(u.stoerung>u.zeit)feld('Datenlink gestört',x,y-51,rot,rest)
 c.restore()
}
