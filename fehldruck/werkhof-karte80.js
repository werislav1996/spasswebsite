import {express87,pult87,pult88,helipad88,flugdeck87,sani88,karte88,turmorte87,dach87} from './werkhof-hqbau84.js'
import {kartenwahl88} from './werkhof-kartenwahl88.js'
import {marschweg88} from './werkhof-marsch88.js'
import {current} from './weapons.js'
// Norden liegt bei −Z. Routen, Hindernisse und Stationspunkte kommen aus
// demselben Grundriss wie die Physik. Nur die bewegten Symbole neu zeichnen.
import {status86,haeuser86,ausbau86,zentrum85,nutzen86} from './werkhof-felder85.js'
import {standorte} from './werkhof-standorte90.js'
import {install85} from './werkhof-leitstand85.js'
import {aktiv85} from './werkhof-posten85.js'
import {sockel,amDach} from './werkhof-dach.js'
import {bauGeschuetz,feldkarte} from './werkhof-schussfeld91.js'
import {symbole87} from './werkhof-karte87.js'
import {aufzug87,bruecken87,tunnel87,schaechte87} from './werkhof-stadt87.js'
import {kanal86,bahnhof86} from './werkhof-stadt86.js'
import {trassen85,schaechte85} from './werkhof-trassen85.js'
import {gang84} from './werkhof-fabrik84.js'
import {bezirke84,imBesitz} from './werkhof-bezirke84.js'
import {blick84,wechsel84} from './werkhof-monitor83.js'
import {clear,eyes,smokeFree} from './space.js'
import {bauMenü,baukarte,etagen,stock,zoom} from './werkhof-baukarte82.js'
import {pollerHalt,uebergaenge83} from './werkhof-bruecken83.js'
import {aussenZiel} from './werkhof-aussen83.js'
import {flugkarte88} from './werkhof-flugkarte88.js'
import {details83,kartenAktionen} from './werkhof-lage83.js'
import {module82} from './werkhof-basis82.js'
import {wetterlage} from './werkhof-wetter82.js'
import {hqHoehe,randX,randZ,kanalZ,aggregat,stationen,werkhof,routen} from './werkhof-plan.js'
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
 return [...new Set([p.titel,p.spezial,p.zweite,...schwer])].filter(Boolean).join(' · ')
}
export function vorblick(h){
 const p=h.phase==='welle'?plan(h.seed,h.welle+1):h.plan
 return [p.n+' · '+p.menge+' Gegner · '+angriffsseiten(p),schwerpunkte(p)].filter(Boolean).join(' · ')
}
export function lage(s){
 const h=s.hof,p=s.p
 const aktiv=s.enemies.filter(e=>!e.abgerechnet&&active(s,e)).concat(h.wagen.filter(e=>e.hp>0))
 const gefahr=aktiv.find(e=>gefahren[e.typ]&&e.typ!=='boss')
 const saboteur=aktiv.filter(e=>e.auftrag&&abstand(aggregat,e)<15)
  .sort((a,b)=>b.y-a.y||abstand(aggregat,a)-abstand(aggregat,b))[0]
 const warn=[]
 for(const r of bezirke84)if(h.druck84?.[r.id]>0)warn.push(r.name+' · '+status86(h,r))
 if(saboteur&&!(h.gefahr>h.zeit||h.schaden>h.zeit))warn.push('HQ bedroht · '+(stock(saboteur.y)>0?etagen[stock(saboteur.y)]+' · ':'')+ort(aggregat,saboteur))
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
 c.lineJoin='round';c.font='bold '+px+'px monospace'
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=1.35;c.strokeStyle=farbe.grund;c.strokeText(t,x,z);c.fillText(t,x,z)
}
// Der HQ-Ausschnitt zeigt den Boden samt Durchgängen unter den Dachstegen.
function ausschnitt(c,f,nah,y,zentrum=zentrum85){
 c.scale(f,f);c.translate(breite/2,hoehe/2)
 if(nah){c.scale(zoom(y),zoom(y));c.translate(-zentrum.x,-zentrum.z)}
}
export function hintergrund(gross,maxHp,nah=false,y=0,zentrum){
 const bild=document.createElement('canvas'),f=gross?5:1
 bild.width=breite*f;bild.height=hoehe*f
 const c=bild.getContext('2d')
 ausschnitt(c,f,nah,y,zentrum)
 c.fillStyle=farbe.grund;c.fillRect(-breite/2,-hoehe/2,breite,hoehe)
 c.fillStyle=y?'#142427':'#22363b';c.fillRect(-randX,-randZ,2*randX,2*randZ)
 c.fillStyle='#235575';c.fillRect(-40,kanalZ-8,randX+40,15)
 const feld=nah?5:20
 for(let z=feld*Math.ceil(-randZ/feld);z<randZ;z+=feld)linie(c,-randX,z,randX,z,'#33484c',feld*.014)
 for(let x=-randX;x<randX;x+=feld)linie(c,x,-randZ,x,randZ,'#33484c',feld*.014)
 // Dachflächen vor den Wänden zeichnen, damit die Eingänge sichtbar bleiben.
 for(const b of werkhof.solids)if(b.floor&&!b.damageId&&(nah||b.y>0)&&(!nah||Math.abs(b.y+b.h/2-y)<.01)){
  c.fillStyle='#354c51';c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
 }
 for(const [x,r,z,t,achse,von,bis] of werkhof.ramps){
  if(nah&&Math.min(Math.abs(von-y),Math.abs(bis-y))>.01)continue
  c.fillStyle=von&&bis?'#516b75':'#758f94';c.fillRect(x,z,r-x,t-z)
  if(gross&&(nah||!von||!bis)){
   for(let i=1;i<10;i++){
    const a=x+(r-x)*i/10,b=z+(t-z)*i/10
    if(achse==='x')linie(c,a,z,a,t,'#2f464a',.22)
    else linie(c,x,b,r,b,'#2f464a',.22)
   }
  }
 }
 for(const b of werkhof.solids){
  if(b.tor84||b.abAusbau>maxHp||b.floor||b.damageId||b.nurStrahl||b.nurKoerper||b.y-b.h/2>y+2||b.y+b.h/2<=y+.15||b.w<1&&b.d<1&&!nah)continue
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
  wort(c,'N',0,-randZ-7,15,farbe.weiss)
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
 for(const [seite,x,z,dreh] of [['Nord',0,-randZ-8,0],['West',-randX-5,0,-Math.PI/2],['Ost',randX+5,0,Math.PI/2],['Süd',-48,randZ+8,Math.PI]]){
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
function legende(c,s,nah,eng,{y}){
 const px=eng?8.8:5
 // Durchbrüche auch im Gesamtplan zeigen. Die niedrigen Brüstungen bleiben.
 for(const b of werkhof.bruch)if(!s.damage[b.damageId]?.level&&(!nah||b.y-b.h/2<y+2&&b.y+b.h/2>y)){
  const w=Math.max(b.w,nah?.32:1),d=Math.max(b.d,nah?.32:1)
  c.fillStyle=b.hofHolz?'#d99d69':b.hofBruch?'#b5b3a7':'#90d1f2'
  c.fillRect(b.x-w/2,b.z-d/2,w,d)
 }
 if(nah&&!y){
  for(const {x,z,dx,dz,b} of Object.values(posten)){
   linie(c,x-b*dz,z+b*dx,x+b*dz,z-b*dx,'#0c161b',.55)
  }
 }
 c.save()
 // Beschriftungen bleiben in beiden Massstäben gleich gross.
 if(nah&&y){
  c.scale(1/zoom(y),1/zoom(y))
  wort(c,'N ↑',0,-35,px+1,farbe.weiss)
  if(y===hqHoehe){
   for(const [key,t] of [['schrank','Shop'],['pult','Leitstand'],['reparatur','Kern']]){
    const p=stationen[key],x=p.x*zoom(y),z=(p.z-7)*zoom(y)
    marke(c,x,63+z,4,farbe.gelb)
    wort(c,t,x,74+z,px+1,farbe.gelb)
   }
  }
  if(y>hqHoehe){
   const f=zoom(y),h=s.hof
   wort(c,'Lift',express87.x*f,express87.z*f,px,farbe.gelb)
   for(const p of [...pult87,...pult88])if(p.y===y)wort(c,pult88.includes(p)?'Flugpult':'Leitstelle',p.x*f,p.z*f,px,farbe.gelb)
   for(const [p,t] of [[helipad88,'Heliport'],[flugdeck87,'Flugdeck'],[sani88,'+'],[karte88,'Karte']])if(p.y===y)wort(c,t,p.x*f,p.z*f,px,farbe.gelb)
   if(y===dach87(h))for(const p of turmorte87(h))wort(c,'◎',p.x*f,p.z*f,px+2,farbe.mint)
  }else for(const a of [-1,1])wort(c,y===hqHoehe?'Abstieg':'Aufstieg',a*3.25*zoom(y),63,px,farbe.weiss)
  wort(c,'5 m',-81,157,px,farbe.weiss)
  linie(c,-116,149,-71,149,farbe.weiss,.75)
 }else if(nah){
  c.scale(.25,.25)
  wort(c,'N ↑',0,-73,px+1,farbe.weiss)
  for(const [seite,{x,z,dx,dz}] of Object.entries(posten)){
   const u=x+5*dx,v=z+5*dz
   wort(c,seite,4*u,4*v,px,farbe.gelb)
  }
  wort(c,'↑',-13,28,px+1,farbe.weiss);wort(c,'↑',13,28,px+1,farbe.weiss)
  linie(c,-116,122,-96,122,farbe.weiss,.75);wort(c,'5 m',-82,122,px,farbe.weiss)
 }else{
  for(const [t,x,z] of [['RANGIERBAHNHOF',39,-81],['BUSDEPOT',-88,-36],['UMSPANNWERK',82,-29],
   ['VERLADEKAI',0,75],['KANAL',52,kanalZ],['GÜTERHOF',70,-112],['PANZERZUG',-51,-112],['WOHNHOF',-135,-64],['KRAFTWERK',134,-68],['WERFT',-93,109],['FRACHTER',1,115],['KRÄNE',95,120]])wort(c,t,x,z,px,'#cedcdb')
  if(!eng)for(const [t,x,z] of [['Markt',-137,2],['Werkstatt',-137,45],['Trafo',137,2],['Industrie',137,59],['01',-30,0],['02',31,0],['Spedition',-58,28],['Tunnel',-32,30],['Wäsche',0,29]])wort(c,t,x,z,px,'#cedcdb')
  for(const [station,t,x,z] of [[stationen.schrank,'W',-16,-9],[stationen.pult,'L',16,-9],[aggregat,'HQ',0,19]]){
   linie(c,station.x,station.z,x,z,farbe.gelb,eng?1:.45)
   marke(c,station.x,station.z,1.65,farbe.gelb);wort(c,t,x,z,px+1.1,farbe.gelb)
  }
  linie(c,-146,138,-126,138,farbe.weiss,.65);wort(c,'20 m',-111,138,px,farbe.weiss)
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
function posten82(c,h,nah,{y}){
 const f=nah?zoom(y):1
 for(const w of h.wracks||[]){
  if(w.geborgen||h.zeit>=w.bis||nah&&stock(w.y)!==stock(y))continue
  const brand=!w.wasser&&h.zeit<w.ab+9
  if(brand&&nah){
   const r=w.impuls==null?2.75:5.25
   c.fillStyle='#ff9b5638';c.beginPath();c.arc(w.x,w.z,r,0,2*Math.PI);c.fill()
  }
  wort(c,'×',w.x,w.z,9/f,brand?'#ff9b56':'#89949a')
 }
 for(const b of h.versorgung.bauten||[]){
  if(nah&&b.y!==y)continue
  const col=!aktiv85(h,b)?"#7b7572":b.ausBis83>h.zeit?farbe.rot:b.rest?farbe.mint:'#829394'
  if(nah){
   const a=b.grundwinkel||0,d=Math.max(1.15,7/f)
   linie(c,b.x,b.z,b.x+Math.sin(a)*d,b.z-Math.cos(a)*d,col,1.55/f)
  }
  marke(c,b.x,b.z,(amDach(b)?6.8:3.9)/f,col)
  c.fillStyle=farbe.grund;c.font='bold '+(6/f)+'px monospace'
  c.textAlign='center';c.textBaseline='middle'
  c.fillText(module82[b.art].zeichen,b.x,b.z)
 }
}
export function kontakte84(s,gegner,prefs){
 if(!prefs.gegner)return []
 if(!prefs.ortung||s.hof.signal83>s.hof.zeit||rest(s)<=3)return gegner
 const a=eyes(s.p),dx=Math.sin(s.p.yaw),dz=-Math.cos(s.p.yaw)
 return gegner.filter(e=>{
  if(e.markiert83>s.hof.zeit)return true
  const d=abstand(a,e)
  if(d>45||(e.x-a.x)*dx+(e.z-a.z)*dz<d*.48)return false
  const b=e.box?{x:e.x,y:e.box.y,z:e.z}:eyes(e)
  return clear(s,a,b,.22,true,e.box?e.id:null)&&smokeFree(s,a,b)
 })
}
function reviere(c,h,gross,ug){
 if(ug){
  c.fillStyle='#94ccff88'
  for(const [x,u,z,v] of [...gang84,...trassen85,...kanal86,...tunnel87,[33,65,-21,-17],[65,69,-34,2]])c.fillRect(x,z,u-x,v-z)
  for(const a of [...schaechte85,bahnhof86,...schaechte87])marke(c,a.x,a.z,gross?2:3,'#94ccff')
  if(gross)for(const [t,x,z] of [['UG',26,13],['U-Bahn',-40,-121],['Tiefgarage',-137,-39],['Bunker',118,-21],['Kanal',31,101]])wort(c,t,x,z,4.6,'#b5ddff')
 }
 for(const m of h.mobil84||[]){
  c.fillStyle='#dcad73';c.fillRect(m.left,m.back,m.w,m.d)
 }
 for(const r of bezirke84){
  const col=h.druck84?.[r.id]>0||h.besetzt86&1<<r.id?farbe.rot:imBesitz(h,r)?farbe.mint:farbe.gelb
  marke(c,r.x,r.z,gross?4.2:5.4,col)
  if(gross){
   wort(c,r.k,r.x,r.z,6,farbe.weiss)
   const q=haeuser86[r.id]
   c.strokeStyle=col;c.lineWidth=.48;c.strokeRect(q.x-3,q.z-2,6,4)
   wort(c,String(ausbau86(h.versorgung,r.id)),q.x,q.z,3.5,farbe.weiss)
  }
 }
}
// Die Karte pausiert die Simulation. Nur beim Setzen der Marke und
// erneuten Öffnen eine begrenzte Wegsuche, nie im Minikarten-Takt.
export function laufweg87(s,ziel){
 const p=s.p,g=marschweg88(s,p,ziel,true),an=g.at(-1)||p
 const tempo=3.45*({gatling:.78,quad:.85}[current(s.w).id]??1)
 const erreichbar=abstand(an,ziel)<1&&Math.abs(an.y-ziel.y)<.6
 if(!erreichbar){
  const direkt=abstand(p,ziel)
  return {weg:[],text:Math.round(direkt)+' m Luftlinie · mind. '+Math.floor(direkt/tempo)+' s zu Fuss'}
 }
 let d=0,von=p,zeit=0
 for(const q of g){d+=abstand(von,q);zeit+=q.fahrt88||0;von=q}
 return {weg:g,text:Math.round(d)+' m · ca. '+Math.ceil(d/tempo+zeit)+' s '+(zeit?'mit Aufzug / Leiter':'zu Fuss')}
}
function wege87(c,s,bau){
 for(const q of aufzug87)wort(c,'↕',q.x,q.z,6.6,farbe.mint)
 for(const [l,r,a,b,,name] of bruecken87){
  const id='hof-stadt87-Steg-'+name
  if(s.damage[id]?.level)wort(c,'×',(l+r)/2,(a+b)/2,6.5,farbe.rot)
  else linie(c,l+(r-l>3?0:1.5),a+(b-a>3?0:1.5),r-(r-l>3?0:1.5),b-(b-a>3?0:1.5),farbe.mint,1)
 }
 if(!bau.laufweg?.length)return
 c.save();c.strokeStyle=farbe.mint;c.lineWidth=1.42;c.beginPath();c.moveTo(s.p.x,s.p.z)
 for(const q of bau.laufweg)c.lineTo(q.x,q.z)
 c.stroke();c.restore()
}
function symbole(canvas,grund,s,gegner,gross,nah=false,eng=false,seiten=null,bau={y:0},ug=false){
 const c=canvas.getContext('2d'),p=s.p,f=canvas.width/breite
 c.drawImage(grund,0,0,canvas.width,canvas.height)
 const y=bau.y,stockwerk=stock(y)
 c.save();ausschnitt(c,f,nah,y,bau.zentrum)
 if(!y)anmarsch(c,s,gross,nah,eng,seiten)
 if(!nah){
  reviere(c,s.hof,gross,ug||p.y< -1)
  const ziel=aussenZiel(s.hof)
  if(ziel){
   marke(c,ziel.x,ziel.z,gross?4:8,farbe.gelb)
   wort(c,'+',ziel.x,ziel.z,gross?7:13,farbe.grund)
  }
  const m=s.hof.marke83
  if(m)wort(c,'◎',m.x,m.z,gross?12:19,farbe.mint)
 }
 if(gross){
  const r=bau.zentrum
  if(nah&&r?.id!=null){
   const col=imBesitz(s.hof,r)?farbe.mint:farbe.gelb
   c.save();c.strokeStyle=col;c.lineWidth=.24;c.setLineDash([1,.6]);c.strokeRect(r.x-18,r.z-15,36,30);c.restore()
   wort(c,r.k+' · '+r.name,r.x,r.z-14.5,1.9,col)
   marke(c,r.x,r.z,1.2,col)
   const a=schaechte85[r.id]
   wort(c,'UG',a.x,a.z,1.55,'#94ccff')
  }else legende(c,s,nah,eng,bau)
  if(!y&&s.hof.versorgung)stellungen(c,s.hof.versorgung,nah)
  if(nah&&stockwerk===1&&s.hof.maxHp>=2200)for(const {x,z,dx,dz,b,ort} of uebergaenge83){
   linie(c,x-b*dz,z+b*dx,x+b*dz,z-b*dx,pollerHalt(s.hof,ort)?farbe.mint:farbe.rot,.32)
  }
  if(nah&&s.hof.quartier84?.tore)for(const b of werkhof.solids){
   if(b.art!=='sperre84'||!(s.hof.quartier84.tore[b.tor84]>0)||Math.abs(b.y-b.h/2-y)>.3)continue
   c.fillStyle=farbe.rot;c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
  }
  if(!nah)wort(c,'KRAN',85,70,5,farbe.mint)
  if(!y)for(const b of s.hof.blech83||[])wort(c,'▰',b.x,b.z,nah?2.6:5,'#d3c6aa')
  if(bau.sockel)for(const q of sockel){
   const besetzt=s.hof.versorgung.bauten?.some(b=>b.y===q.y&&Math.hypot(b.x-q.x,b.z-q.z)<2.3)
   if(!besetzt)marke(c,q.x,q.z,.79,'#316765')
   wort(c,q.id,q.x,q.z-1.5,1.08,besetzt?farbe.gelb:farbe.weiss)
  }
  posten82(c,s.hof,nah,bau)
 }
 if(gross&&!nah)wege87(c,s,bau)
 symbole87(c,s,{gross,nah,y,wort,marke})
 for(const e of gegner){
  // Vor dem Betreten einer Zufahrt wird kein verdeckter Einstieg verraten.
  if(Math.abs(e.x)>randX||Math.abs(e.z)>(e.front==='Kanal'?kanalZ+6:randZ))continue
  if(nah&&stock(e.y??0)!==stockwerk)continue
  const r=nah?(y?.34:.66):gross?1.75:5.5
  if(e.markiert83>s.hof.zeit||s.hof.signal83>s.hof.zeit){
   c.strokeStyle=farbe.gelb;c.lineWidth=r*.44;c.beginPath();c.arc(e.x,e.z,r*1.65,0,Math.PI*2);c.stroke()
  }
  if(!gross&&!e.box&&Math.abs(e.x)<8.3&&Math.abs(e.z-7)<6.3&&e.y>=0){
   // Ein Stockwerk höher bleibt der Alarm auch bei stillstehendem Gegner sichtbar.
   c.strokeStyle=farbe.gelb;c.lineWidth=1.6
   c.beginPath();c.arc(e.x,e.z,r+1.6+Math.sin(s.hof.zeit*6),0,Math.PI*2);c.stroke()
  }
  if(e.box||e.typ==='boss'){
   c.save();c.translate(e.x,e.z);c.rotate(Math.PI/4)
   c.fillStyle=farbe.rot;c.fillRect(-r,-r,2*r,2*r);c.strokeStyle=farbe.weiss;c.lineWidth=nah?.26:.75;c.strokeRect(-r,-r,2*r,2*r)
   c.restore()
  }else marke(c,e.x,e.z,r,farbe.rot)
 }
 if(nah&&stock(p.y)!==stockwerk){c.restore();return}
 c.translate(p.x,p.z);c.rotate(p.yaw)
 const r=nah?(y?.58:1.2):gross?3.8:12
 c.fillStyle=farbe.mint;c.strokeStyle=farbe.grund;c.lineWidth=nah?.26:gross?.85:2
 c.beginPath();c.moveTo(0,-r*1.15);c.lineTo(r*.78,r);c.lineTo(0,r*.6);c.lineTo(-r*.78,r);c.closePath();c.fill();c.stroke()
 c.restore()
}
const key='nassfutter.fehldruck.werkhof.karte.v1'
function lesen(){
 try{const alt=JSON.parse(localStorage.getItem(key));return {ortung:alt?.ortung!==false,ug:!!alt?.ug,mini:alt?.mini!==false,gegner:alt?.gegner!==false}}
 catch{return {ortung:true,mini:true,gegner:true}}
}
export function karte80(state,controls,wechsel,taste,emit=()=>{}){
 const dialog=document.createElement('dialog')
 dialog.id='hofKarte80';dialog.setAttribute('aria-labelledby','hofKartenkopf')
 dialog.innerHTML=`
  <header><h2 id="hofKartenkopf">Werkhof West <small>Pause</small></h2><button id="hofSchrank90">B · Schrank</button><button id="hofKommando85" aria-pressed="false">Leitstelle</button><button id="hofZoom81" aria-pressed="false">HQ-Detail</button><button id="hofKarteZu">Zurück</button></header>
  <div class="hofPlan">
   <canvas aria-label="Werkhof nach Norden ausgerichtet, 320 × 260 Meter"></canvas>
   <section>
    ${bauMenü}
    <div id="hofHaus83"><small id="hofStufe83"></small><div id="hofStock83"></div><p id="hofWache83"></p><details id="hofBilanz83" hidden><summary></summary><p></p></details></div>
    <details id="hofReviere84">
     <summary></summary>
     <p>Relais markieren, vor Ort F drücken und drei Sekunden bleiben. Feinde im Umkreis stoppen die Einnahme.</p>
     <div></div>
     <label><input id="hofOrtung84" type="checkbox"> Nur Sichtkontakt und Ortung, ausser den letzten drei Gegnern</label>
     <label><input id="hofUnten84" type="checkbox"> Untergrund und Schächte</label>
    </details>
    <div id="hofAufgaben83">
     <small id="hofOrt83"></small><p></p>
     <button id="hofAuftrag83" aria-pressed="false"></button>
     <p id="hofWeg87" hidden></p>
     <button id="hofZielpunkt83" aria-pressed="false">Ziel markieren</button>
     <button id="hofBlickTaste84"></button>
     <button id="hofMonitorTaste83" hidden></button>
    </div>
    <div><small id="hofKlima"></small><p id="hofStandort"></p></div>
    <div><small id="hofEinsatz80"></small><b id="hofStand80"></b>
     <small id="hofWege81">Anmarschwege</small>
     <div id="hofSeiten81" role="group" aria-labelledby="hofWege81"></div>
     <p id="hofMeldung80"></p></div>
    <div><small id="hofBudget80"></small><p id="hofAusrüstung80"></p><p id="hofSparen80"></p></div>
    <div><small id="hofHinweis81"></small><p id="hofVorschau80"></p></div>
    <div id="hofZiel80"><small>Aufgabe</small><p></p></div>
    <div class="hofLegende"><small>Legende</small><p><b>┄┄</b> Mögliche Wege</p><p><b>▲</b> Deine Position</p><p><b>W</b> Waffenschrank</p><p><b>L</b> Leitstand</p><p><b>HQ</b> Kern auf dem Dach</p>
     <p><b>+</b> Aussenauftrag</p><p><b>◎</b> Zielmarke</p><p><b>↕</b> Aufzug</p><p><b>━</b> Dachsteg oder Fussweg</p>
     ${Object.values(module82).map(q=>'<p class="hofSchutz"><b>'+q.zeichen+'</b> '+q.name+'</p>').join('')}
     <p><b style="color:#90d1f2">━</b> Fenster</p><p><b style="color:#d99d69">━</b> Holzteile</p>
     <p><b style="color:#b5b3a7">━</b> Zerstörbare Deckung</p>
     <p><b style="color:#ff9b56">×</b> Brandstelle</p>
     <p class="hofSchutz"><b>━ ●</b> Sperre und Geschütz</p><p class="hofSchutz"><b>×</b> Mine oder Ladung</p>
     <p><b>●</b> Gegner</p><p><b>◆</b> Fahrzeug oder Boss</p></div>
   </section>
  </div>
  <footer><button id="hofProfil83" type="button">Effekte</button><button id="hofMessung83" type="button">FPS</button><button data-karte="mini">Minikarte</button><button data-karte="gegner">Gegner auf Karte</button></footer>`
 document.body.append(dialog)
 const el=sel=>dialog.querySelector(sel)
 const klein=taste.querySelector('canvas'),gross=el('canvas'),prefs=lesen()
 klein.width=breite;klein.height=hoehe;gross.width=breite*5;gross.height=hoehe*5
 let feld
 const seiten=new Set()
 let grundKlein,grundGross,zeit=-1,nah=false
 let grundNah={},stufe,weg87
 const relais=el('#hofReviere84')
 for(const [id,key84] of [['#hofOrtung84','ortung'],['#hofUnten84','ug']]){
  const feld=el(id)
  feld.checked=prefs[key84]
  feld.onchange=()=>{
   prefs[key84]=feld.checked
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
   aktualisieren()
  }
 }
 el('#hofBlickTaste84').onclick=()=>{wechsel84(state().hof);aktualisieren()}
 for(const r of bezirke84){
  const taste=document.createElement('button')
  taste.onclick=()=>{
   const h=state().hof
   h.marke83={x:r.x,z:r.z,y:0};h.zielwahl83=false;nah=false
   aktualisieren()
  }
  relais.querySelector('div').append(taste)
 }
 function bezirksliste(h){
  const n=bezirke84.filter(r=>imBesitz(h,r)).length
  relais.querySelector('summary').textContent='Bezirke · '+n+'/4 gesichert'
  el('#hofBlickTaste84').textContent='HQ-Livebild · '+blick84[h.dachblick84||0]
  for(const r of bezirke84){
   const b=relais.querySelector('div').children[r.id],druck=h.druck84?.[r.id]||0
   const status=status86(h,r)+' · Stufe '+ausbau86(h.versorgung,r.id)
   b.textContent=r.k+' · '+r.name+' · '+status+' · '+nutzen86(h,r)
   b.classList.toggle('alarm',druck>0||!!(h.besetzt86&1<<r.id))
   b.setAttribute('aria-pressed',h.marke83?.x===r.x&&h.marke83.z===r.z)
  }
 }
 function ausbau(h){
  if(stufe===h.maxHp)return
  stufe=h.maxHp
  grundNah={};grundKlein=grundGross=null
 }
 const bau=baukarte(dialog,state,(v=nah)=>{nah=v;aktualisieren()},schliessen,emit,zumSchrank)
 const wahl88=kartenwahl88(dialog,state,breite,hoehe,aktualisieren,emit)
 const pult=install85(dialog,state,emit,aktualisieren,bau,schliessen,()=>{nah=false;bau.zurück()},id=>orte.öffnen(id))
 function zumSchrank(){
  if(el('#hofSchrank90').disabled)return
  schliessen()
  wechsel.schrank?.()
 }
 const orte=standorte(dialog,state,emit,{
  zurück:zumSchrank,zu:schliessen,
  pult(i,id){orte.schliessen();pult.öffnen(i,id)},
  karte(r){
   const h=state().hof
   h.marke83={x:r.x,z:r.z,y:0};h.zielwahl83=false
   orte.schliessen();pult.reset();nah=false;aktualisieren()
  }
 })
 el('#hofSchrank90').onclick=zumSchrank
 function bereich(key){
  taste.click()
  if(!dialog.open)return
  if(key==='standorte')orte.öffnen(4)
  else if(key==='truppen')pult.öffnen(3)
  else if(key==='posten')pult.öffnen(1)
  else bau.öffnen(key,null,true)
 }
 function zeichnen(s,ziele){
  const h=s.hof
  const b=bauGeschuetz(h.ego83)
  if(b){
   ausbau(h)
   klein.hidden=false;taste.classList.add('feld91')
   const info=(feld??=feldkarte(klein))(s,b,grundKlein??=hintergrund(false,stufe))
   if(taste.lastElementChild.textContent!==info)taste.lastElementChild.textContent=info
   return
  }
  if(feld){feld=null;zeit=-1;taste.classList.remove('feld91')}
  const zeigen=prefs.mini&&!h.luft
  const hinweis=controls.mobile()?'Karte':eingabeart==='pad'?'Ansicht':'L · Karte'
  if(taste.lastElementChild.textContent!==hinweis)taste.lastElementChild.textContent=hinweis
  if(klein.hidden===zeigen)klein.hidden=!zeigen
  if(!zeigen||h.zeit<zeit&&h.zeit>zeit-.2)return
  zeit=h.zeit+.1
  ausbau(h)
  symbole(klein,grundKlein??=hintergrund(false,stufe),s,kontakte84(s,ziele,prefs),false,false,false,null,undefined,prefs.ug)
 }
 function aktualisieren(){
  const s=state(),h=s.hof,l=lage(s)
  el('#hofSchrank90').disabled=!!(h.luft||h.mg83||h.fahrt84||s.pose)
  for(const b of dialog.querySelectorAll('[data-karte]')){
   const an=prefs[b.dataset.karte]
   b.setAttribute('aria-pressed',String(an))
   b.textContent=(b.dataset.karte==='mini'?'Minikarte':'Gegner auf Karte')+(an?' · an':' · aus')
  }
  const eng=innerWidth<820||innerHeight<560
  for(const b of el('#hofSeiten81').children)b.setAttribute('aria-pressed',String(seiten.has(b.textContent)))
  el('#hofZoom81').setAttribute('aria-pressed',String(nah))
  el('#hofZoom81').textContent=nah?'Ganzer Hof':'HQ-Detail'
  const auftrag=bau.zeichnen(s,nah),y=auftrag.y,w=wetterlage(h)
  details83(dialog,s,l.aktiv,w,nah)
  const ziel=h.marke83,hin=el('#hofWeg87')
  hin.hidden=!ziel
  if(ziel){
   // Kartenfilter und Ansichtswechsel ändern den pausierten Weg nicht.
   if(weg87?.ziel!==ziel)weg87={ziel,...laufweg87(s,ziel)}
   hin.textContent='Zur Marke · '+weg87.text
   auftrag.laufweg=weg87.weg
  }
  bezirksliste(h)
  el('#hofKlima').textContent=w.zeit+' · '+w.himmel+(w.ausfall?' · Stromausfall':'')
  el('#hofStandort').textContent='Eigene Höhe '+s.p.y.toFixed(1).replace('.',',')+' m'+(s.p.y< -1?' · UG':Math.abs(s.p.x)<=13&&Math.abs(s.p.z-7)<=11?' · '+etagen[stock(s.p.y)]:'')
  gross.setAttribute('aria-label', (nah?'HQ-Detail · '+etagen[stock(y)]:'Werkhof West, 320 × 260 Meter')+' · Norden oben · Angriff aus '+angriffsseiten(h.plan))
  ausbau(h)
  luftkarte(s,nah)
  pult.refresh(s)
  const ort=auftrag.zentrum
  if(nah&&ort.id!=null)gross.setAttribute('aria-label',ort.name+' · Baufeld · Norden oben')
  const grund=nah?(grundNah[y+'-'+ort.k]??=hintergrund(true,stufe,true,y,ort)):(grundGross??=hintergrund(true,stufe))
  symbole(gross,grund,s,kontakte84(s,l.aktiv,prefs),true,nah,eng,seiten,auftrag,prefs.ug)
  wahl88(h)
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
  el('#hofVorschau80').textContent=[hinweis,!läuft&&h.plan.hinweis].filter(Boolean).join(' · ')
  el('#hofVorschau80').parentElement.hidden=!hinweis
  el('#hofZiel80').hidden=!h.aufgabe
  if(h.aufgabe)el('#hofZiel80 p').textContent=aufgabe80(h.aufgabe)
 }
 const luftkarte=flugkarte88(dialog,state,emit,breite,hoehe,()=>{nah=false},aktualisieren)
 kartenAktionen(dialog,state,breite,hoehe,()=>nah,()=>{nah=false;aktualisieren()},aktualisieren)
 window.addEventListener('resize',()=>{if(dialog.open)aktualisieren()})
 taste.onclick=()=>{
  const s=state()
  if(!s.hof||s.mode!=='play'||s.hof.shop||document.querySelector('dialog[open]'))return
  wechsel.pause()
  bau.schliessen();orte.schliessen()
  weg87=null;nah=false;bau.zurück();pult.reset();seiten.clear()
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
  state().hof.zielwahl83=false;delete state().hof.kartenwahl88;delete state().hof.feldwahl88
  bau.schliessen();orte.schliessen();dialog.close();wechsel.resume()
 }
 dialog.onkeydown=e=>{
  if(e.target.tagName==='INPUT'&&e.code!=='Escape'){e.stopPropagation();return}
  if(e.code==='KeyB'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();zumSchrank();return}
  if(!['Escape','KeyL','KeyP'].includes(e.code))return
  e.preventDefault();e.stopPropagation()
  if(!e.repeat){
   if(e.code==='Escape'&&(orte.schliessen()||bau.schliessen())){aktualisieren();return}
   schliessen()
  }
 }
 dialog.oncancel=e=>{
  e.preventDefault()
  if(orte.schliessen()||bau.schliessen())aktualisieren()
  else schliessen()
 }
 el('#hofKarteZu').onclick=schliessen
 return {zeichnen,bereich,ende(){zeit=-1;if(dialog.open)dialog.close()}}
}
export const aufgabe80=a=>a.text+' · '+(a.fertig?'Erfüllt':a.wert+'/'+a.ziel)+' · +'+a.bonus+' Cr'
