import {GUNS,resetTrigger} from './weapons.js'
import {platznamen} from './trageplan.js'
import {fitsSlot,targetSlot} from './ausruestung.js'
import {katalog,angebot,buchen} from './werkhof-handel.js'
import {rest,bestwelle,starten} from './werkhof.js'
import {startLuft,endeLuft,prognose,blick} from './werkhof-luft.js'
import {aggregat,stationen} from './werkhof-plan.js'
import {dist,face,angle,clear,eyes,clamp} from './space.js'
import {eingabeart} from './eingabeart.js'

const $=id=>document.getElementById(id)
const name={predator:'Predator',ac:'AC-130'}
const sek=t=>Math.max(0,Math.ceil(t-1e-8))+' s'
const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
function status(h,id){
 const a=h.luft
 return name[id]+' · '+(a?.art===id?sek(a.bis-h.zeit):h.zeit<h.bereit[id]-1e-8?'in '+sek(h.bereit[id]-h.zeit):'bereit')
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
  const richtung=kampf?'':(h.plan.titel?h.plan.titel+' · ':'')+h.plan.richtung+' · '+sek(h.bis-h.zeit)
  const zeile='Welle '+h.welle+' · '+rest(s)+' Gegner  /  HQ '+h.hp+' / 1000  ·  '+h.geld+' Cr'
  text('wellenText',zeile)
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
   text(b.id,status(h,art)+(kampf?' · 30 s':' · ab Angriff'))
  }
  if(h.shop==='reparatur'){
   $('hofReparatur').disabled=kampf||h.geld<300||h.hp===1000||h.zeit<h.kasse
   text('hofReparatur',kampf?'Nur in Pausen':h.hp===1000?'HQ intakt':'+'+Math.min(150,1000-h.hp)+' HQ · 300 Cr')
  }
  if(h.shop!=='schrank')return
  const q=angebot(s,id.value,+slot.value)
  text('hofPreis',q.platz+' · '+(q.besitz?'im Besitz':q.alt==='frei'?'frei':'ersetzt '+q.alt)+' · Magazin '+q.mag+' · '+q.munition+' '+q.reserve+' / '+q.max)
  text('hofKauf',q.fund?'Fund nehmen · gratis':(q.besitz?q.reserve>=q.max?'Vorrat voll':'Reserve auffüllen':'Kaufen')+' · '+q.preis+' Cr')
  $('hofKauf').disabled=!q.kaufbar||h.zeit<h.kasse||!!s.w.reload
 }
 function bilanz(s){
  const h=s.hof
  schliessen(false)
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
 const q=project({...aggregat,y:4.6})
 const naheMitte=Math.abs(q.x-x)<37&&Math.abs(q.y-y)<43
 text('HQ',clamp(q.x,27,w-27),naheMitte?y-50:clamp(q.y,98,h*.88-33),20,hell)
 if(!(u.stoerung>u.zeit))for(const e of [...s.enemies,...u.wagen]){
  if(e.abgerechnet||e.hp<=0||e.resigned||e.escaped)continue
  const b=e.box?{x:e.x,y:e.box.high+.1,z:e.z}:eyes(e),v=project(b)
  if(v.visible&&clear(s,blick(u),b,.05,false,e.box?e.id:null))text('⌄',v.x,v.y-5,20,gelb)
 }
 const g=a.bord?.[a.waffe],ac=a.art==='ac'
 const bereit=ac?g.hot?'Kühlpause':g.reload||g.takt?sek(g.reload||g.takt):'bereit':a.schuss>u.zeit?sek(a.schuss-u.zeit):a.vorrat?'bereit':'leer'
 const hilfe=eingabeart==='pad'?'RB Kaliber · Y Zoom':mobile?'Kaliber · Zoom':'B Kaliber · M Zoom'
 const info=ac?({minigun:'25 mm',spreng:'40 mm',schwer:'105 mm'})[a.waffe]+' · '+(a.waffe==='minigun'?'∞':g.mag)+'  /  '+hilfe:
  'Predator · '+a.vorrat+' / 3'+(a.flug?' · '+Math.ceil(a.flug.pos.y)+' m · Lenken':' · Ziel wählen')
 text(info+' · '+bereit+' · '+sek(a.bis-u.zeit),x,h*.88,Math.min(22,w*.041),hell,0,w*.88)
 c.save();c.translate(x,y);c.strokeStyle=hell;c.lineWidth=2;c.shadowColor='black';c.shadowBlur=3
 c.beginPath();c.arc(0,0,16,0,2*Math.PI)
 for(let j=0;j<4;j++){c.rotate(Math.PI/2);c.moveTo(5,0);c.lineTo(31,0)}
 c.stroke();c.restore()
 if(a.flug){
  const p=prognose(s),v=project(p)
  text('×',v.x,v.y+6,22,gelb);text('Aufschlag · '+Math.round(p.y)+' m',x,y+57,15,gelb)
 }
 if(u.quittung?.bis>u.zeit)text(u.quittung.text,x,y-46,19,gelb)
}
