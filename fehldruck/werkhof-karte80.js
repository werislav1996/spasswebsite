// Norden liegt bei −Z. Routen, Hindernisse und Stationspunkte kommen aus
// demselben Grundriss wie die Physik. Nur die bewegten Symbole neu zeichnen.
import {randX,randZ,kanalZ,aggregat,stationen,werkhof,routen} from './werkhof-plan.js'
import {plan} from './werkhof-wellen.js'
import {vorschau} from './werkhof-wege81.js'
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
export function angriffsseiten(p,kurz=false){
 if(!kurz||p.fronten.length===1)return p.fronten.join(' + ')
 return p.fronten.length===4?'Alle Seiten':p.fronten.map(f=>f[0]).join(' + ')
}
function schwerpunkte(p){
 const schwer=[...new Set(p.pflicht.map(id=>gefahren[id]).filter(t=>t&&!p.titel.includes(t)))]
 return [p.titel,...schwer].filter(Boolean).join(' · ')
}
export function vorblick(h){
 const p=h.phase==='welle'?plan(h.seed,h.welle+1):h.plan
 return [p.n+' · '+p.menge+' Gegner · '+angriffsseiten(p),schwerpunkte(p)].filter(Boolean).join(' · ')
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
 c.fillStyle=ton;c.fill();c.strokeStyle=farbe.grund;c.lineWidth=Math.min(.8,r*.4);c.stroke()
}
function wort(c,t,x,z,px,col){
 c.font='bold '+px+'px monospace'
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=1.35;c.strokeStyle=farbe.grund;c.strokeText(t,x,z);c.fillText(t,x,z)
}
// Der HQ-Ausschnitt zeigt den Boden samt Durchgängen unter den Dachstegen.
function ausschnitt(c,f,nah){
 c.scale(f,f);c.translate(breite/2,hoehe/2)
 if(nah){c.scale(4,4);c.translate(0,-7)}
}
function hintergrund(gross,nah=false){
 const bild=document.createElement('canvas'),f=gross?5:1
 bild.width=breite*f;bild.height=hoehe*f
 const c=bild.getContext('2d')
 ausschnitt(c,f,nah)
 c.fillStyle=farbe.grund;c.fillRect(-breite/2,-hoehe/2,breite,hoehe)
 c.fillStyle='#22363b';c.fillRect(-randX,-randZ,2*randX,2*randZ)
 c.fillStyle='#235575';c.fillRect(-40,kanalZ-8,randX+40,15)
 const feld=nah?5:20
 for(let z=-80;z<95;z+=feld)linie(c,-randX,z,randX,z,'#33484c',feld*.014)
 for(let x=-100;x<120;x+=feld)linie(c,x,-randZ,x,randZ,'#33484c',feld*.014)
 // Dachflächen vor den Wänden zeichnen, damit die Eingänge sichtbar bleiben.
 for(const b of werkhof.solids)if(b.floor){
  c.fillStyle='#354c51';c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
 }
 for(const [x,r,z,t,achse,von,bis] of werkhof.ramps){
  if(nah&&von&&bis)continue
  c.fillStyle=von&&bis?'#516b75':'#758f94';c.fillRect(x,z,r-x,t-z)
  if(gross&&(!von||!bis)){
   for(let i=1;i<10;i++){
    const a=x+(r-x)*i/10,b=z+(t-z)*i/10
    if(achse==='x')linie(c,a,z,a,t,'#2f464a',.22)
    else linie(c,x,b,r,b,'#2f464a',.22)
   }
  }
 }
 for(const b of werkhof.solids){
  if(b.floor||b.damageId||b.nurStrahl||b.nurKoerper||b.y-b.h/2>2||b.w<1&&b.d<1&&!nah)continue
  const wand=b.art==='wand',klein=nah?.28:wand?1:.5
  c.fillStyle=wand?'#8c9f9e':b.h>1.6?'#566e71':'#475f63'
  const w=Math.max(b.w,klein),d=Math.max(b.d,klein)
  c.fillRect(b.x-w/2,b.z-d/2,w,d)
 }
 for(const {x,z,w,quer} of werkhof.sperrlinien){
  const dx=quer?w/2:0,dz=quer?0:w/2
  linie(c,x-dx,z-dz,x+dx,z+dz,farbe.gelb,1.4)
 }
 if(!gross){
  marke(c,aggregat.x,aggregat.z,7.4,farbe.gelb)
  wort(c,'N',0,-102,15,farbe.weiss)
 }
 return bild
}

// Die angekündigten Anmarschwege sind die möglichen Bodenrouten.
// Keine Markierung der eigentlichen, verdeckten Einsetzpunkte.
function anmarsch(c,s,gross,nah,eng,seiten){
 const px=eng?8.8:5,p=s.hof.plan
 if(gross){
  c.save()
  c.beginPath();c.rect(-randX,-randZ,2*randX,2*randZ);c.clip()
  c.setLineDash(nah?[.9,.66]:[3.4,2.4])
  c.lineJoin='round'
  c.lineWidth=nah?.32:eng?1.55:1.06
  c.strokeStyle=farbe.gelb
  c.globalAlpha=seiten.size>1?.69:.91
  c.beginPath()
  for(const front of seiten){
   const wege=routen[front]
   for(let j=0;j<(p.n<=4?2:wege.length);j++){
    const weg=vorschau(s,front,j)
    c.moveTo(...weg[0])
    for(let i=1;i<weg.length;i++)c.lineTo(...weg[i])
   }
  }
  c.stroke();c.restore()
 }
 if(nah)return
 for(const [seite,x,z,dreh] of [['Nord',0,-103,0],['West',-125,0,-Math.PI/2],['Ost',125,0,Math.PI/2],['Süd',-48,103,Math.PI]]){
  const aktiv=p.fronten.includes(seite)
  if(gross)wort(c,seite[0],x,z,px+1,aktiv?farbe.gelb:'#91a7aa')
  if(!aktiv)continue
  c.save()
  c.translate(x,z);c.rotate(dreh)
  const r=gross?eng?6:4:13
  c.translate(0,gross?12:22)
  c.strokeStyle=farbe.grund;c.lineWidth=gross?1:2.5;c.fillStyle=farbe.gelb
  c.beginPath();c.moveTo(0,r*1.28);c.lineTo(-r,-r);c.lineTo(0,-r*.45);c.lineTo(r,-r)
  c.closePath();c.fill();c.stroke();c.restore()
 }
}
function legende(c,s,nah,eng){
 const px=eng?8.8:5
 // Durchbrüche auch im Gesamtplan zeigen. Die niedrigen Brüstungen bleiben.
 for(const b of werkhof.bruch)if(!s.damage[b.damageId]?.level){
  const w=Math.max(b.w,nah?.32:1),d=Math.max(b.d,nah?.32:1)
  c.fillStyle=b.hofHolz?'#d99d69':'#90d1f2'
  c.fillRect(b.x-w/2,b.z-d/2,w,d)
 }
 if(nah){
  for(const {x,z,dx,dz,b} of Object.values(posten)){
   linie(c,x-b*dz,z+b*dx,x+b*dz,z-b*dx,'#0c161b',.55)
  }
 }
 c.save()
 // Beschriftungen bleiben in beiden Massstäben gleich gross.
 if(nah){
  c.scale(.25,.25)
  wort(c,'N ↑',0,-73,px+1,farbe.weiss)
  for(const [seite,{x,z,dx,dz}] of Object.entries(posten)){
   wort(c,seite,4*(x+5*dx),4*(z+5*dz),px,farbe.gelb)
  }
  wort(c,'Schrank',-49,9,px,'#cedcdb');wort(c,'Leitstand',50,9,px,'#cedcdb')
  wort(c,'Aggregat',0,43,px,farbe.gelb)
  linie(c,-116,122,-96,122,farbe.weiss,.75);wort(c,'5 m',-82,122,px,farbe.weiss)
 }else{
  for(const [t,x,z] of [['RANGIERBAHNHOF',39,-81],['BUSDEPOT',-88,-36],['UMSPANNWERK',82,-29],
   ['VERLADEKAI',0,75],['KANAL',52,102]])wort(c,t,x,z,px,'#cedcdb')
  if(!eng)for(const [t,x,z] of [['01',-30,0],['02',31,0],['Spedition',-58,28],['Tunnel',-32,30],['Wäsche',0,29]])wort(c,t,x,z,px,'#cedcdb')
  for(const [station,t,x,z] of [[stationen.schrank,'W',-16,-9],[stationen.pult,'L',16,-9],[aggregat,'HQ',0,19]]){
   linie(c,station.x,station.z,x,z,farbe.gelb,eng?1:.45)
   marke(c,station.x,station.z,1.65,farbe.gelb);wort(c,t,x,z,px+1.1,farbe.gelb)
  }
  linie(c,-116,102,-96,102,farbe.weiss,.65);wort(c,'20 m',-81,102,px,farbe.weiss)
 }
 c.restore()
}
function stellungen(c,v,nah){
 for(const [seite,{x,z,b,dx,dz}] of Object.entries(posten)){
  const q=v.posten[seite]
  if(q.halt)linie(c,x-b*dz,z+b*dx,x+b*dz,z-b*dx,farbe.mint,nah?.4:1.1)
  if(q.geschütz)marke(c,x+.45*dx,z+.45*dz,nah?.56:1.45,q.schuss?farbe.mint:'#829394')
  if(q.mine)wort(c,'×',x+2.6*dx,z+2.6*dz,nah?1.9:4,farbe.mint)
 }
 for(const [seite,{x,z}] of Object.entries(ladungen)){
  if(v.ladungen[seite])wort(c,'×',x,z,6,farbe.mint)
 }
}
function symbole(canvas,grund,s,gegner,gross,nah=false,eng=false,seiten=null){
 const c=canvas.getContext('2d'),p=s.p,f=canvas.width/breite
 c.drawImage(grund,0,0,canvas.width,canvas.height)
 c.save();ausschnitt(c,f,nah)
 anmarsch(c,s,gross,nah,eng,seiten)
 if(gross){
  legende(c,s,nah,eng)
  if(s.hof.versorgung)stellungen(c,s.hof.versorgung,nah)
 }
 for(const e of gegner){
  // Vor dem Betreten einer Zufahrt wird kein verdeckter Einstieg verraten.
  if(Math.abs(e.x)>randX||Math.abs(e.z)>(e.front==='Kanal'?kanalZ+6:randZ))continue
  const r=nah?.66:gross?1.75:5.5
  if(e.box||e.typ==='boss'){
   c.save();c.translate(e.x,e.z);c.rotate(Math.PI/4)
   c.fillStyle=farbe.rot;c.fillRect(-r,-r,2*r,2*r);c.strokeStyle=farbe.weiss;c.lineWidth=nah?.26:.75;c.strokeRect(-r,-r,2*r,2*r)
   c.restore()
  }else marke(c,e.x,e.z,r,farbe.rot)
 }
 c.translate(p.x,p.z);c.rotate(p.yaw)
 const r=nah?1.2:gross?3.8:12
 c.fillStyle=farbe.mint;c.strokeStyle=farbe.grund;c.lineWidth=nah?.26:gross?.85:2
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
  <header><h2 id="hofKartenkopf">Werkhof West <small>Pause</small></h2><button id="hofZoom81" aria-pressed="false">HQ-Detail</button><button id="hofKarteZu">Zurück</button></header>
  <div class="hofPlan">
   <canvas aria-label="Werkhof nach Norden ausgerichtet, 240 × 190 Meter"></canvas>
   <section>
    <div><small id="hofEinsatz80"></small><b id="hofStand80"></b>
     <small id="hofWege81">Anmarschwege</small>
     <div id="hofSeiten81" role="group" aria-labelledby="hofWege81"></div>
     <p id="hofMeldung80"></p></div>
    <div><small id="hofBudget80"></small><p id="hofAusrüstung80"></p><p id="hofSparen80"></p></div>
    <div><small id="hofHinweis81"></small><p id="hofVorschau80"></p></div>
    <div id="hofZiel80"><small>Aufgabe</small><p></p></div>
    <div class="hofLegende"><small>Legende</small><p><b>┄┄</b> Mögliche Wege</p><p><b>▲</b> Deine Position</p><p><b>W</b> Waffenschrank</p><p><b>L</b> Leitstand</p><p><b>HQ</b> Aggregat</p>
     <p><b style="color:#90d1f2">━</b> Fenster</p><p><b style="color:#d99d69">━</b> Holzteile</p>
     <p class="hofSchutz"><b>━ ●</b> Sperre und Geschütz</p><p class="hofSchutz"><b>×</b> Mine oder Ladung</p>
     <p><b>●</b> Gegner</p><p><b>◆</b> Fahrzeug oder Boss</p></div>
   </section>
  </div>
  <footer><button data-karte="mini">Minikarte</button><button data-karte="gegner">Gegner auf Karte</button></footer>`
 document.body.append(dialog)
 const el=sel=>dialog.querySelector(sel)
 const klein=taste.querySelector('canvas'),gross=el('canvas'),prefs=lesen()
 klein.width=breite;klein.height=hoehe;gross.width=breite*5;gross.height=hoehe*5
 const seiten=new Set()
 let grundKlein,grundGross,grundNah,zeit=-1,nah=false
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
  const eng=innerWidth<820||innerHeight<560
  for(const b of el('#hofSeiten81').children)b.setAttribute('aria-pressed',String(seiten.has(b.textContent)))
  el('#hofZoom81').setAttribute('aria-pressed',String(nah))
  el('#hofZoom81').textContent=nah?'Ganzer Hof':'HQ-Detail'
  gross.setAttribute('aria-label', (nah?'HQ-Detail':'Werkhof West, 240 × 190 Meter')+' · Norden oben · Angriff aus '+angriffsseiten(h.plan))
  const grund=nah?(grundNah??=hintergrund(true,true)):(grundGross??=hintergrund(true))
  symbole(gross,grund,s,prefs.gegner?l.aktiv:[],true,nah,eng,seiten)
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
  const läuft=h.phase==='welle',hinweis=läuft?vorblick(h):schwerpunkte(h.plan)
  el('#hofHinweis81').textContent=läuft?'Nächste Welle':'Schwerpunkt'
  el('#hofVorschau80').textContent=hinweis
  el('#hofVorschau80').parentElement.hidden=!hinweis
  el('#hofZiel80').hidden=!h.aufgabe
  if(h.aufgabe)el('#hofZiel80 p').textContent=aufgabe80(h.aufgabe)
 }
 window.addEventListener('resize',()=>{if(dialog.open)aktualisieren()})
 taste.onclick=()=>{
  const s=state()
  if(!s.hof||s.mode!=='play'||s.hof.shop||document.querySelector('dialog[open]'))return
  wechsel.pause()
  nah=false;seiten.clear()
  const tasten=el('#hofSeiten81')
  tasten.replaceChildren()
  for(const seite of s.hof.plan.fronten){
   seiten.add(seite)
   const b=document.createElement('button')
   b.textContent=seite
   b.title='Wege aus '+seite+' ein- oder ausblenden'
   b.onclick=()=>{if(!seiten.delete(seite))seiten.add(seite);aktualisieren()}
   tasten.append(b)
  }
  aktualisieren();dialog.showModal();el('#hofKarteZu').focus()
  el('.hofPlan section').scrollTop=0
 }
 for(const b of dialog.querySelectorAll('[data-karte]'))b.onclick=()=>{
  const k=b.dataset.karte
  prefs[k]=!prefs[k]
  try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
  aktualisieren()
 }
 el('#hofZoom81').onclick=()=>{nah=!nah;aktualisieren()}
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
