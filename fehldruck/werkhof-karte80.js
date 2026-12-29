// Norden liegt bei −Z. Routen, Hindernisse und Stationspunkte kommen aus
// demselben Grundriss wie die Physik. Nur die bewegten Symbole neu zeichnen.
import {randX,randZ,kanalZ,aggregat,stationen,werkhof} from './werkhof-plan.js'
import {plan} from './werkhof-wellen.js'
import {active} from './combat.js'
import {rest} from './werkhof.js'
import {eingabeart} from './eingabeart.js'
import {posten,ladungen} from './werkhof-schutz.js'
import {credits} from './werkhof-kasse.js'
import {stufen} from './werkhof-erfolg.js'

const farbe={mint:'#86f4e6',rot:'#ff795f',gelb:'#ffd070',weiss:'#fff9e7',grund:'#101c20'}
const breite=2*(randX+9),hoehe=2*(randZ+15)
const kompasse=['N','NO','O','SO','S','SW','W','NW']
const gefahren={tank:'Panzer',apc:'Schützenpanzer',heli:'Angriffsheli',transportheli:'Transportheli',boss:'Boss'}
const abstand=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export function peilung(a,b){
 return kompasse[(Math.round(Math.atan2(b.x-a.x,a.z-b.z)*4/Math.PI)+8)%8]
}
function ort(a,b){return peilung(a,b)+' '+Math.round(abstand(a,b))+' m'}
export function vorblick(h){
 const p=h.phase==='welle'?plan(h.seed,h.welle+1):h.plan
 const schwer=[...new Set(p.pflicht.map(id=>gefahren[id]).filter(t=>t&&!p.titel.includes(t)))]
 return [p.n+' · '+p.menge+' Gegner · '+p.richtung,p.titel,...schwer].filter(Boolean).join(' · ')
}
export function lage(s){
 const h=s.hof,p=s.p
 const aktiv=s.enemies.filter(e=>!e.abgerechnet&&active(s,e)).concat(h.wagen.filter(e=>e.hp>0))
 const gefahr=aktiv.find(e=>gefahren[e.typ]&&e.typ!=='boss')
 const saboteur=aktiv.filter(e=>e.auftrag&&e.y<3&&abstand(aggregat,e)<15)
  .sort((a,b)=>abstand(aggregat,a)-abstand(aggregat,b))[0]
 const warn=[]
 if(saboteur&&!(h.gefahr>h.zeit||h.schaden>h.zeit))warn.push('HQ bedroht · '+ort(aggregat,saboteur))
 if(gefahr)warn.push(gefahren[gefahr.typ]+' · '+ort(p,gefahr))
 const übrig=rest(s)
 const letzte=h.phase==='welle'&&übrig<=3?aktiv.map(e=>ort(p,e)).join(' · '):''
 return {aktiv,übrig,warnung:warn.join(' / '),letzte}
}

function linie(c,x,z,u,v,stil,dicke){
 c.strokeStyle=stil;c.lineWidth=dicke
 c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
}
function marke(c,x,y,r,ton){
 c.beginPath();c.arc(x,y,r,0,2*Math.PI)
 c.fillStyle=ton;c.fill();c.strokeStyle=farbe.grund;c.lineWidth=.8;c.stroke()
}
function wort(c,t,x,z,px,col){
 c.font='bold '+px+'px monospace'
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=1.35;c.strokeStyle=farbe.grund;c.strokeText(t,x,z);c.fillText(t,x,z)
}
function hintergrund(gross,eng=false){
 const bild=document.createElement('canvas'),f=gross?5:1
 bild.width=breite*f;bild.height=hoehe*f
 const c=bild.getContext('2d')
 c.scale(f,f);c.translate(breite/2,hoehe/2)
 c.fillStyle=farbe.grund;c.fillRect(-breite/2,-hoehe/2,breite,hoehe)
 c.fillStyle='#22363b';c.fillRect(-randX,-randZ,2*randX,2*randZ)
 c.fillStyle='#235575';c.fillRect(-40,kanalZ-8,randX+40,15)
 for(let z=-80;z<95;z+=20)linie(c,-randX,z,randX,z,'#33484c',.27)
 for(let x=-100;x<120;x+=20)linie(c,x,-randZ,x,randZ,'#33484c',.27)
 for(const b of werkhof.solids){
  if(b.art==='zufahrt'||b.w<1&&b.d<1)continue
  const wand=b.art==='wand'
  c.fillStyle=wand?'#8c9f9e':b.floor?'#516a71':'#44595c'
  const w=Math.max(b.w,wand?1:.5),d=Math.max(b.d,wand?1:.5)
  c.fillRect(b.x-w/2,b.z-d/2,w,d)
 }
 for(const [x,r,z,t] of werkhof.ramps){
  c.fillStyle='#93a8a5';c.fillRect(x,z,r-x,t-z)
 }
 for(const {x,z,w,quer} of werkhof.sperrlinien){
  const dx=quer?w/2:0,dz=quer?0:w/2
  linie(c,x-dx,z-dz,x+dx,z+dz,farbe.gelb,1.4)
 }
 if(gross){
  const px=eng?9:4.6
  for(const [t,x,z] of [['RANGIERBAHNHOF',0,-81],['BUSDEPOT',-88,-36],['UMSPANNWERK',82,-19],
    ['VERLADEKAI',0,75],['KANAL',52,102]])wort(c,t,x,z,px,'#cedcdb')
  if(!eng)for(const [t,x] of [['01',-30],['02',31]])wort(c,t,x,0,px,'#cedcdb')
  for(const [t,x,z] of [['N',0,-103],['S',0,103],['W',-125,0],['O',125,0]])wort(c,t,x,z,px+1,farbe.gelb)
  for(const [station,t,x,z] of [[stationen.schrank,'W',-16,-9],[stationen.pult,'L',16,-9],[aggregat,'HQ',0,21]]){
   linie(c,station.x,station.z,x,z,farbe.gelb,eng?1:.45)
   marke(c,station.x,station.z,1.65,farbe.gelb);wort(c,t,x,z,px+1.1,farbe.gelb)
  }
  linie(c,-116,102,-96,102,farbe.weiss,.6);wort(c,'20 m',-81,102,px,farbe.weiss)
 }else{
  marke(c,aggregat.x,aggregat.z,7.4,farbe.gelb)
  wort(c,'N',0,-103,14,farbe.weiss)
 }
 return bild
}

function stellungen(c,v){
 for(const [seite,{x,z,b,dx,dz}] of Object.entries(posten)){
  const q=v.posten[seite]
  if(q.halt)linie(c,x-b*dz,z+b*dx,x+b*dz,z-b*dx,farbe.mint,1.1)
  if(q.geschütz)marke(c,x+.45*dx,z+.45*dz,1.45,q.schuss?farbe.mint:'#829394')
  if(q.mine)wort(c,'×',x+2.6*dx,z+2.6*dz,4,farbe.mint)
 }
 for(const [seite,{x,z}] of Object.entries(ladungen)){
  if(v.ladungen[seite])wort(c,'×',x,z,6,farbe.mint)
 }
}
function symbole(canvas,grund,s,gegner,gross){
 const c=canvas.getContext('2d'),p=s.p,f=canvas.width/breite
 c.drawImage(grund,0,0,canvas.width,canvas.height)
 c.save();c.scale(f,f);c.translate(breite/2,hoehe/2)
 if(gross&&s.hof.versorgung)stellungen(c,s.hof.versorgung)
 for(const e of gegner){
  // Vor dem Betreten einer Zufahrt wird kein verdeckter Einstieg verraten.
  if(Math.abs(e.x)>randX||Math.abs(e.z)>(e.front==='Kanal'?kanalZ+6:randZ))continue
  const r=gross?1.75:5.5
  if(e.box||e.typ==='boss'){
   c.save();c.translate(e.x,e.z);c.rotate(Math.PI/4)
   c.fillStyle=farbe.rot;c.fillRect(-r,-r,2*r,2*r);c.strokeStyle=farbe.weiss;c.lineWidth=.75;c.strokeRect(-r,-r,2*r,2*r)
   c.restore()
  }else marke(c,e.x,e.z,r,farbe.rot)
 }
 c.translate(p.x,p.z);c.rotate(p.yaw)
 const r=gross?3.8:12
 c.fillStyle=farbe.mint;c.strokeStyle=farbe.grund;c.lineWidth=gross?.85:2
 c.beginPath();c.moveTo(0,-r*1.15);c.lineTo(r*.78,r);c.lineTo(0,r*.6);c.lineTo(-r*.78,r);c.closePath();c.fill();c.stroke()
 c.restore()
}
const key='nassfutter.fehldruck.werkhof.karte.v1'
function lesen(){
 try{const alt=JSON.parse(localStorage.getItem(key));return {mini:alt?.mini!==false,gegner:alt?.gegner!==false}}
 catch{return {mini:true,gegner:true}}
}
export function karte80(state,controls,wechsel,taste){
 const dialog=document.createElement('dialog')
 dialog.id='hofKarte80';dialog.setAttribute('aria-labelledby','hofKartenkopf')
 dialog.innerHTML=`
  <header><h2 id="hofKartenkopf">Werkhof West <small>Pause</small></h2><button id="hofKarteZu">Zurück</button></header>
  <div class="hofPlan">
   <canvas aria-label="Werkhof nach Norden ausgerichtet, 240 × 190 Meter"></canvas>
   <section>
    <div><small id="hofEinsatz80"></small><b id="hofStand80"></b><p id="hofMeldung80"></p></div>
    <div><small id="hofBudget80"></small><p id="hofAusrüstung80"></p><p id="hofSparen80"></p></div>
    <div><small>Nächste Welle</small><p id="hofVorschau80"></p></div>
    <div id="hofZiel80"><small>Aufgabe</small><p></p></div>
    <div class="hofLegende"><small>Legende</small><p><b>▲</b> Deine Position</p><p><b>W</b> Waffenschrank</p><p><b>L</b> Leitstand</p><p><b>HQ</b> Aggregat</p>
     <p class="hofSchutz"><b>━ ●</b> Sperre und Geschütz</p><p class="hofSchutz"><b>×</b> Mine oder Ladung</p>
     <p><b>●</b> Gegner</p><p><b>◆</b> Fahrzeug oder Boss</p></div>
   </section>
  </div>
  <footer><button data-karte="mini">Minikarte</button><button data-karte="gegner">Gegner auf Karte</button></footer>`
 document.body.append(dialog)
 const el=sel=>dialog.querySelector(sel)
 const klein=taste.querySelector('canvas'),gross=el('canvas'),prefs=lesen()
 klein.width=breite;klein.height=hoehe;gross.width=breite*5;gross.height=hoehe*5
 let grundKlein,grundGross,eng,zeit=-1
 function zeichnen(s,ziele){
  const h=s.hof
  const zeigen=prefs.mini&&!h.luft
  const hinweis=controls.mobile()?'Karte':eingabeart==='pad'?'Ansicht':'L · Karte'
  if(taste.lastElementChild.textContent!==hinweis)taste.lastElementChild.textContent=hinweis
  if(klein.hidden===zeigen)klein.hidden=!zeigen
  if(!zeigen||h.zeit<zeit&&h.zeit>zeit-.2)return
  zeit=h.zeit+.1
  symbole(klein,grundKlein??=hintergrund(false),s,prefs.gegner?ziele:[],false)
 }
 function aktualisieren(){
  const s=state(),h=s.hof,l=lage(s)
  for(const b of dialog.querySelectorAll('[data-karte]')){
   const an=prefs[b.dataset.karte]
   b.setAttribute('aria-pressed',String(an))
   b.textContent=(b.dataset.karte==='mini'?'Minikarte':'Gegner auf Karte')+(an?' · an':' · aus')
  }
  const schmal=innerWidth<820||innerHeight<560
  if(schmal!==eng){eng=schmal;grundGross=hintergrund(true,eng)}
  symbole(gross,grundGross,s,prefs.gegner?l.aktiv:[],true)
  zeit=-1;zeichnen(s,l.aktiv)
  el('#hofEinsatz80').textContent=[stufen[h.stufe],h.modus.tempo?'Schnell':'',h.modus.ohneHeilung?'Ohne Autoheilung':''].filter(Boolean).join(' · ')
  el('#hofBudget80').textContent='Guthaben · '+credits(h.geld)
  el('#hofSparen80').textContent=h.sparziel?h.sparziel.name+' · '+credits(h.sparziel.preis):''
  const v=h.versorgung
  el('#hofAusrüstung80').textContent='Helm '+(v?.helm||0)+'/25 · Weste '+s.p.armor+'/'+(v?.weste?60:30)
  el('#hofStand80').textContent='Welle '+h.welle+' · '+l.übrig+' Gegner'
  const meldung=el('#hofMeldung80')
  const alarm=h.schaden>h.zeit?'HQ −'+h.schadenWert+' · '+h.drohung:h.gefahr>h.zeit?'Sabotage · '+h.drohung:''
  meldung.textContent=[alarm||'HQ · '+h.hp+' / '+(h.maxHp??1000),l.warnung,l.letzte].filter(Boolean).join(' / ')
  meldung.classList.toggle('alarm',!!(l.warnung||alarm||h.hp<h.maxHp*.35))
  el('#hofVorschau80').textContent=vorblick(h)
  el('#hofZiel80').hidden=!h.aufgabe
  if(h.aufgabe)el('#hofZiel80 p').textContent=aufgabe80(h.aufgabe)
 }
 window.addEventListener('resize',()=>{if(dialog.open)aktualisieren()})
 taste.onclick=()=>{
  const s=state()
  if(!s.hof||s.mode!=='play'||s.hof.shop||document.querySelector('dialog[open]'))return
  wechsel.pause()
  aktualisieren();dialog.showModal();el('#hofKarteZu').focus()
 }
 for(const b of dialog.querySelectorAll('[data-karte]'))b.onclick=()=>{
  const k=b.dataset.karte
  prefs[k]=!prefs[k]
  try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
  aktualisieren()
 }
 function schliessen(){
  if(!dialog.open)return
  dialog.close();wechsel.resume()
 }
 dialog.onkeydown=e=>{
  if(!['Escape','KeyL','KeyP'].includes(e.code))return
  e.preventDefault();e.stopPropagation()
  if(!e.repeat)schliessen()
 }
 dialog.oncancel=e=>{e.preventDefault();schliessen()}
 el('#hofKarteZu').onclick=schliessen
 return {zeichnen,ende(){zeit=-1;if(dialog.open)dialog.close()}}
}
export const aufgabe80=a=>a.text+' · '+(a.fertig?'Erfüllt':a.wert+'/'+a.ziel)+' · +'+a.bonus+' Cr'
