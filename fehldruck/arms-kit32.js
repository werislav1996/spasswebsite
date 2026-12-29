import {anker136} from './arms-kit136.js'
import {anker128} from './arms-128.js'
import {anker35} from './werkstatt-35.js'
import {modelle35} from './arms-kit35.js'
import {anker120} from './arms-kit120.js'
import {anker32c} from './werkstatt-32c.js'
import {anker32d} from './werkstatt-32d.js'
import {modelleKurz} from './arms-kit32c-kurz.js'
import {modelleMP} from './arms-kit32c-mp.js'
import {modelleGewehre} from './arms-kit32d-gewehre.js'
import {modellePraezision} from './arms-kit32d-praezision.js'
import {anker32b} from './arms-kit32b.js'
// 3.2a · Austauschbare Beschläge der zweiten Modernisierungsstufe.
// Die bewegten Aufnahmen gehören weiterhin dem Grundmodell. Insbesondere
// drehen Schild, Seilrolle, Vorratsleiste und Optik ihre neuen Teile mit.
import {PI,K,coal,iron,steel,nickel,group,bevel,box,barrel,cyl,ring,rod,screw} from './arms-mesh.js'
import {zeichen} from './arms-ladung.js'
import {loadTypes} from './munition.js'

const weiss=0xfff7dc,mint=0x6ef2cc,gold=0xffbe38,rot=0xf05939,kupfer=0xc57041
const seiten=[-1,1],R=PI/2
const anteil=t=>Math.max(0,Math.min(1,t))
const rampe=(t,a,b)=>{const u=anteil((t-a)/(b-a));return u*u*(3-2*u)}
const teil=(p,name,...ort)=>{const q=group(p,...ort);q.name=name;return q}

const modelle={...modelle35,...modelleKurz,...modelleMP,...modelleGewehre,...modellePraezision,
 carbine,sg550,scar,g28,bow,taser,gatling,rocket,quad,xm25,nail,rivet,flamer,bar,shield,harpoon}

const sitz={
 ...anker35,...anker32b,...anker32c,...anker32d,...anker120,...anker128,...anker136,
 carbine:[-44,0,-273],sg550:[0,72,31],scar:[-40,43,225],g28:[-40,32,180],
 bow:[-42,-83,-185],taser:[0,6,47],gatling:[0,12,149],rocket:[-80,22,150],
 quad:[-130,82,-161],xm25:[-70,72,6],nail:[-36,-139,-167],rivet:[-72,18,-83],
 flamer:[-66,20,-110],bar:[-23,-89,135],shield:[0,112,-28],harpoon:[-64,-37,-158]
}

// Die Hand greift schon vor der ersten Übergabe zum Ziel. Deshalb ist
// der Anker vorhanden, bevor die neue Schale zum ersten Mal gebaut wird.
export function detailAnker(a){
 if(!sitz[a.id])return
 const punkt=a.points.detail=teil(a.guard||a.body,'Anker · Detail',...sitz[a.id])
 punkt.userData.teil='detail'
}

function nachfuehren(f,g,k){
 const {a}=f,anker=a.points.detail,p=anker.position
 let bezug=f.detailBezug??f.q
 p.fromArray(sitz[a.id])
 switch(a.id){
  // Bei diesen drei Beschlägen liegt der Ursprung am bewegten Teil.
  case 'lemat':p.set(-16,0,-10);break
  case 'gm94':p.set(-19,19,8);break
  case 'calico':p.set(-8,0,0);break
  // Ohne Schulterstütze greift die Hand zur verbleibenden Aufnahme.
  case 'svd':if(g.schaft==='none')p.set(-32,4,48);break
  case 'sg550sn':if(g.schaft==='none')p.set(-31,-24,38);break
  case 'fern':if(g.schaft==='none'||g.schaft==='stumpf')p.set(-36,0,59);break
  case 'm14ebr':if(g.schaft==='none'||g.schaft==='stumpf'||g.geklappt)p.set(-38,-7,67);break
  case 'scar':case 'g28':{
   const sattel=f.polster[g.schaft]
   if(sattel){bezug=sattel;p.set(-39,0,0)}
   else if(g.schaft==='fold'){bezug=a.schulter.fold.getObjectByName('Scharnier');p.set(-36,18,163)}
   else if(g.schaft==='none')p.set(-35,10,35)
   else p.set(-34,9,a.schaftEnde-66)
   break
  }
  case 'bow':
   if(g.magazine==='cassette'){bezug=f.fenster;p.set(-14,-8,0)}
   else if(g.extra==='quiver'){bezug=a.extras.quiver;p.set(-19,14,86)}
   else p.set(-35,0,-89)
   break
  case 'gatling':bezug=f.konsole;p.set(0,0,24);break
  case 'quad':bezug=f.fach;p.set(-20,-66,0);break
  case 'xm25':bezug=f.anzeige;p.set(-14,-18,-38);break
  case 'nail':
   if(g.magazine==='coil'){bezug=a.nagelrolle;p.set(-44,-65,0)}
   else{bezug=f.skala;p.set(-32,-55,0)}
   break
  case 'rivet':bezug=f.sicht;p.set(-18,1,27);break
  case 'flamer':bezug=f.tafel;p.set(-26,0,0);break
  case 'bar':if(k==='band')p.set(-18,-100,102);break
 }
 // Bevor die Hände aufliegen, stammen die Weltmatrizen noch aus dem letzten Bild.
 for(let r=bezug;r&&r!==anker.parent;r=r.parent)
  p.multiply(r.scale).applyQuaternion(r.quaternion).add(r.position)
}

// Blick auf die Rückseite von Drehzahlmesser und X26, auf die linke
// Flanke der seitlichen Anzeigen. Die Griffpunkte bleiben am Modell.
// Drehwinkel X/Y/Z und Verschiebung der Handkamera in Millimetern.
const prueflage={
 taser:[.09,.22,-.06,-38,-9,14],gatling:[.22,.31,-.11,-161,0,155],
 bow:[.12,1.19,.15,51,74,-65],nail:[.12,1.32,.11,0,82,-68],
 quad:[.15,1.31,.47,-29,8,-22],rocket:[.12,1.25,.2,-92,-23,-72],
 flamer:[.18,1.26,.06,-43,-17,-44],shield:[.12,.17,.03,44,-32,-33]
}
function handlage(a,v,p,b){
 const {id,body}=a,lage=prueflage[id]
 if(!lage||v.view.menu||v.view.install||v.view.strike)return
 const t=(id==='nail'?p:b)*v.view.amount
 if(!t)return
 const [x,y,z,dx,dy,dz]=lage,r=body.rotation
 r.x+=(x-r.x)*t
 r.y+=(y-r.y)*t
 r.z+=(z-r.z)*t
 body.position.x+=dx*t*v.view.fit
 body.position.y+=dy*t
 body.position.z+=dz*t
 if(id==='shield'){
  // Die normale Pistolenprüfung legt den Schild ab. Für die Kontrolle
  // des Rahmens liegt die Platte stattdessen auf dem linken Unterarm.
  const {position:h,rotation:r}=a.guard
  h.x+=(-173-h.x)*t
  h.y+=(-65-h.y)*t
  h.z+=(-218-h.z)*t
  r.x+=(.04-r.x)*t
  r.y+=(-.19-r.y)*t
  r.z+=(-.04-r.z)*t
  v.detailHand=(off,track)=>track(off.g,a.guard,24,-28,88,-.05,.04,.23,t)
  v.kitKontakt=0
 }else if(id==='bow'||id==='nail'||id==='flamer'){
  // Mit dem Handballen vor dem Fenster stützen, damit die aktuelle
  // Füllung auch aus der ersten Person ablesbar bleibt.
  const z=id==='bow'?-371:id==='nail'?-272:-248
  v.detailHand=(off,track)=>track(off.g,body,-19,-47,z,.11,.28,1.25,t)
  if(id!=='nail')v.kitKontakt=0
 }
}

export function baueDetails(f){
 const {a,q}=f,bauen=f.detailBau??modelle[a.id]
 if(!bauen)return
 const teile=[]
 function neu(parent,name,...ort){
  const p=teil(parent,'Detail · '+name,...ort)
  p.visible=false
  teile.push(p)
  return p
 }
 const n=f.teile.length,pose=bauen(f,neu)
 const aufnahmen=f.teile.slice(n)
 // Die Uhr ist absolut. Auch ein abgebrochener Einbau oder ein Sprung in
 // der Zeitlupe muss direkt den richtigen Beschlag am richtigen Ort zeigen.
 const positionen=teile.map(p=>p.position.clone())
 q.detail32=(g,v,druck,blick,einholZeit)=>{
  const m=v.view.install,wechsel=m&&m.before.gehaeuse===m.after.gehaeuse&&m.before.detail!==m.after.detail
  const stand=wechsel?(m.phase<.4?m.before:m.after):m&&m.before.gehaeuse!==m.after.gehaeuse?
   (m.before.gehaeuse===q.userData.kit?m.before:m.after):g
  const k=stand.detail??'standard'
  const aktiv=k==='plus'||a.id==='bar'&&(k==='band'||k==='kappe')
  const hub=wechsel?rampe(m.phase,.16,.35)*(1-rampe(m.phase,.42,.64)):0
  for(let i=0;i<teile.length;i++){
   const p=teile[i]
   p.visible=aktiv
   p.position.copy(positionen[i])
   if(hub){p.position.x-=hub*30;p.position.y+=hub*14}
  }
  for(const p of aufnahmen)p.visible=aktiv
  if(f.lang)f.lang.visible=!aktiv
  // Bei der M202 teilen sich Leuchtanzeige und Prüftafel die linke Wange.
  if(f.fach)f.fach.position.z=aktiv&&g.extra==='gauge'?-109:-161
  if(f.schlaufe){
   f.schlaufe.visible=k!=='kappe'
   f.kappe.visible=k!=='band'
  }
  nachfuehren(f,g,k)
  if(!aktiv)return
  const pruefung=v.weight*rampe(v.u,.17,.33)*(1-rampe(v.u,.4,.53))
  pose(g,v,druck,blick,pruefung,einholZeit)
  handlage(a,v,pruefung,blick)
 }
}

function carbine({a,q,kurz,kuerzung,vorne},neu){
 const griff=neu(q,'Kurzschutz')
 kurz(griff)
 const schloss=teil(griff,'M4A1 · Klemme',0,0,-314)
 for(const s of seiten){
  bevel(schloss,iron,43*s,-1,0,9,62,22,4)
  bevel(schloss,gold,48*s,-6,0,5,34,14,2)
  for(const y of [-25,24])screw(schloss,48*s,y,0,3)
  for(let j=0;j<3;j++)box(griff,0x687785,44*s,6,-287+j*23,6,36,13,-.22)
 }
 return (g,v,d,b,p)=>{
  schloss.position.z=-314+17*p+4*d
  // Die Griffvariante wird im Vorderschaft-Modul in jedem Bild neu
  // ausgerichtet. Beim Kürzen bleibt die hintere Kante am selben Ort.
  if(a.vorn){
   a.vorn.position.z+=kuerzung*.5*a.vorn.scale.z
   a.points.vorderschaft.position.z=a.vorn.position.z
   a.vorn.scale.z*=1-kuerzung/vorne
  }
  const {view,unten}=v
  if(view.install||view.menu||view.strike||v.reload||unten?.r||unten?.schwenk||v.kitGriff)return
  // Bei einem aktiven Unterlauf bleibt der Zeigefinger am Abzug.
  const frei=1-(unten?.aktiv||0)
  v.detailHand=(off,track)=>{
   if(unten)track(off.g,unten.teil.griff,-21,-19,24,.08,.26,1.09,frei*(1-v.weight))
   else track(off.g,a.body,-23,-37,-266,.09,.3,1.18,1-v.weight)
   track(off.g,schloss,-38,-30,3,.15,.44,1.04,p)
  }
 }
}

function sg550({a,q},neu){
 const basis=neu(q,'Diopterbügel',0,39,31)
 const bogen=teil(basis,'SG 550 · Klappbügel')
 for(const s of seiten){
  bevel(basis,iron,s*23,1,0,11,23,25,4)
  cyl(basis,iron,s*30,2,0,9,27,0,0,R)
  screw(basis,s*44,2,0,5)
  bevel(bogen,0x40556a,s*24,22,0,8,52,22,3)
  box(bogen,mint,s*24,32,12,7,11,3)
  rod(bogen,iron,[s*24,44,0],[s*13,54,0],5)
 }
 bevel(bogen,coal,0,54,0,29,9,22,3)
 return (g,v,d,b,p)=>{
  // Mit Zusatzoptik bleibt der Lichtweg frei. Die Flügel umschliessen
  // dann den grösseren Durchmesser der Okularfassung.
  const offen=a.mechanik.visible
  bogen.scale.set(offen?1:1.74,offen?1:Math.max(1.06,(a.sight+41-39)/54),1)
  basis.scale.x=offen?1:1.16
  bogen.rotation.x=.98*p+.19*b
 }
}

function scar({a,polster,mit},neu){
 for(const k of ['telescopic','draht','stumpf']){
  const arm=k==='telescopic'?a.teleskop:k==='draht'?a.drahtholme:a.schulter[k]
  if(arm)polster[k]=mit(arm,'Sattel '+k,0,k==='stumpf'?11:7,k==='stumpf'?34:148)
 }
 // Ohne Schaft bleibt das Profil als schmale Auflage auf der Endkappe.
 if(a.abschluss)polster.none=mit(a.abschluss,'Endpolster',0,11,0)
 const oberteile=Object.entries(polster).map(([k,p])=>{
  const kissen=neu(p,'Profilpolster',0,9,0)
  // Die Sättel fahren mit beiden Holmen ein. Die Stifte bleiben auch
  // beim Anheben und Neigen des Polsters in den Führungen.
  if(k==='draht')for(const z of [-40,40]){
   bevel(p,iron,0,-9,z,58,11,14,3)
   for(const s of seiten){
    bevel(p,coal,s*24,-3,z,12,14,14,3)
    bevel(kissen,steel,s*24,-15,z,8,16,9,2)
   }
  }
  if(k==='stumpf')kissen.scale.z=.46
  if(k==='none')kissen.scale.set(.74,.59,.21)
  bevel(kissen,coal,0,-1,0,76,20,138,8)
  bevel(kissen,0x774631,0,1,0,79,21,127,8)
  for(let j=-3;j<=3;j++){
   bevel(kissen,j===-3?0xc1824e:0x995d39,0,4,17*j,82,21,12,7)
   for(const s of seiten)box(kissen,0xf0c797,s*41,3,17*j,2,3,9)
  }
  return kissen
 })
 return (g,v,d,b)=>{
  const druck=anteil(v.aim+v.loading*.13)
  for(const p of oberteile){
   p.scale.y=(p.parent===polster.none ? .59 : 1)*(1-.23*druck)
   p.position.y+=6*b-3*druck
   p.rotation.x=.056*b
  }
 }
}

function g28({a,q,polster},neu){
 const hebel=neu(q,'Prüfhebel',-36,19,10)
 bevel(hebel,iron,0,0,0,14,19,23,5)
 const arm=teil(hebel,'G28 · Tastarm')
 rod(arm,steel,[0,0,0],[-6,0,-37],5)
 bevel(arm,mint,-6,0,-37,11,19,17,4)
 const raeder=Object.values(polster).map(p=>{
  const rad=neu(p,'Höhenrad',-38,-13,42)
  cyl(rad,iron,0,0,0,16,12,0,0,R)
  for(let j=0;j<8;j++)box(rad,j?nickel:mint,-6,10*Math.cos(j*PI/4),10*Math.sin(j*PI/4),5,9,5,j*PI/4)
  screw(rad,-7,0,0,4)
  return rad
 })
 return (g,v,d,b,p)=>{
  arm.rotation.x=.94*p-.37*d
  for(const rad of raeder){
   rad.rotation.x=1.8*p-.45*b
   rad.parent.position.y+=13*p
  }
  const visier=a.sights[g.optic]
  if(!v.view.menu&&!v.view.install&&!v.view.strike){
   const winkel=visier?.seite?Math.atan2(visier.seite.position.x,visier.y+visier.seite.position.y):.29
   const seite=b*v.view.amount
   a.body.rotation.z+=((g.zoom?0:winkel)-a.body.rotation.z)*seite
   a.body.rotation.y+=(.29-a.body.rotation.y)*seite
   a.body.position.x-=86*seite*v.view.fit
   a.body.position.z-=a.front*.084*v.view.amount*p
   a.body.rotation.y-=.22*p*v.view.amount
  }
 }
}

// Auf der Kassette stehen die Sorten der tatsächlichen Ladung. Die
// Reservehalter zeigen dagegen die vorgewählte Sorte und deren Entnahme.
function bow(f,neu){
 const {a,fenster,q,beweglich}=f
 const kassette=neu(fenster,'Kassettenmarken',-11,-15,0)
 const halter=beweglich(f,a.extras.quiver,'Köcherleiste')
 const koecher=neu(halter,'Köchermarken',-15,14,86)
 const einzeln=neu(q,'Bolzenmarke',-32,0,-89)
 const typen=loadTypes('bow')
 function fach(p,y,z,i,klein=false){
  const r=teil(p,'Bogen · Markierung '+(i+1),-5,y,z)
  r.rotation.y=-R
  if(klein)r.scale.setScalar(.84)
  bevel(r,steel,0,0,-3,26,21,7,3)
  const leer=teil(r,'Bogen · Freies Fach')
  box(leer,coal,0,0,1,23,19,2)
  box(leer,weiss,0,0,2,13,3,2)
  const sorten=typen.map(k=>{
   const z=teil(r,'Bogen · Marke '+k,0,0,1)
   zeichen(z,k)
   return [k,z]
  })
  return typ=>{
   leer.visible=!typ
   for(const [k,z] of sorten)z.visible=k===typ
  }
 }
 bevel(kassette,coal,1,0,0,11,27,125,4)
 bevel(koecher,coal,2,0,0,11,59,29,4)
 const bolzen=Array.from({length:4},(_,i)=>fach(kassette,0,-41+27*i,i))
 const vorrat=a.rack.map((_,i)=>fach(koecher,17*(i-1),0,i,true))
 const jetzt=fach(einzeln,0,0,0)
 return (g,v,d,b)=>{
  einzeln.visible=g.magazine!=='cassette'
  const sorte=i=>g.mag>i?g.rounds?.[i]??'normal':null
  jetzt(sorte(0))
  bolzen.forEach((setze,i)=>setze(sorte(i)))
  vorrat.forEach((setze,i)=>setze(a.rack[i].visible?g.selected??'normal':null))
  koecher.rotation.z=-.28*b
  kassette.rotation.z=-.62*b
  einzeln.rotation.z=-.5*b
 }
}

function taser({q,kartusche},neu){
 const feld=neu(q,'Doppelsymbol',0,5,42)
 bevel(feld,coal,0,0,0,68,41,12,7)
 bevel(feld,K,0,0,6,60,34,4,4)
 const bereit=teil(feld,'X26 · Kontakte',-14,0,9)
 const leer=teil(feld,'X26 · Kein Kontakt',-14,0,9)
 for(const s of seiten){
  barrel(bereit,gold,4,0,4,3,s*5)
  box(bereit,gold,5*s,-2,0,4,10,3)
  box(leer,rot,0,0,0,4,23,3,0,0,.78*s)
  box(feld,weiss,13+9*s,0,9,3,21,3)
  box(feld,weiss,13,10*s,9,21,3,3)
 }
 box(feld,weiss,13,13,9,9,4,3)
 const energie=teil(feld,'X26 · Ladestand',13,-8,10)
 box(energie,mint,0,8,0,12,16,3)
 return (g,v,d,b)=>{
  bereit.visible=kartusche.visible
  leer.visible=!bereit.visible
  energie.visible=g.mag>0
  energie.scale.y=Math.max(.01,g.mag/v.cap)
  feld.rotation.x=-.51*b
  feld.position.z+=7*b-4*d
 }
}

function instrument(p,name,x,y,r,c){
 const rahmen=teil(p,name,x,y,0)
 rahmen.scale.setScalar(r/26)
 barrel(rahmen,iron,0,0,27,9)
 barrel(rahmen,K,0,5,24,4)
 ring(rahmen,nickel,0,0,7,25,2)
 for(let i=0;i<=10;i++){
  const u=-2.15+.43*i
  box(rahmen,i>=9?rot:i%2?nickel:weiss,19*Math.sin(u),19*Math.cos(u),8,2.7,i%2?4:7,2,0,0,-u)
 }
 box(rahmen,c,0,-14,8,12,4,2)
 const nadel=teil(rahmen,name+' · Zeiger',0,0,10)
 box(nadel,c,0,7,0,3.5,26,3)
 barrel(nadel,nickel,0,2,5,3)
 return wert=>nadel.rotation.z=2.15-4.3*anteil(wert)
}

function gatling({konsole},neu){
 const p=neu(konsole,'Doppelzeiger',0,0,23)
 bevel(p,coal,0,0,0,133,63,9,9)
 const rotor=instrument(p,'Drehzahl',-33,0,27,mint)
 const temperatur=instrument(p,'Temperatur',33,0,27,gold)
 return (g,v,d,b)=>{
  rotor(g.spin)
  temperatur(g.temp)
  p.rotation.x=-.15*b
 }
}

function rocket({q,kopf},neu){
 const blende=neu(q,'Kupferlamellen')
 for(const s of seiten){
  for(let j=0;j<7;j++){
   const z=25+45*j
   bevel(blende,kupfer,s*75,17,z,9,73,38,4)
   for(let i=0;i<3;i++)box(blende,0x874b30,s*80,15,z-10+10*i,3,44,5,.14)
   for(const y of [-13,47])screw(blende,s*80,y,z,3)
  }
  box(blende,0xda975c,s*75,86,167,7,11,331)
 }
 const status=teil(blende,'RPG · Prüffenster',-84,18,160)
 bevel(status,coal,0,0,0,12,64,84,5)
 const leer=teil(status,'RPG · Entladen'),voll=teil(status,'RPG · Geladen')
 for(const s of seiten){
  box(leer,rot,-7,0,0,4,55,9,.78*s)
  box(voll,mint,-7,0,s*22,4,36,7)
 }
 barrel(voll,mint,0,0,8,30,-7)
 return (g,v,d,b)=>{
  voll.visible=kopf.visible
  leer.visible=!voll.visible
  status.rotation.z=-.21*b
  status.position.x=-84-8*b
 }
}

function quad({fahnen},neu){
 // Nummern folgen einzeln den Klappen. Ohne Ladung ist statt der Ziffer
 // ein Querstrich am Boden des Fachs sichtbar.
 const marken=fahnen.map((f,i)=>{
  const blende=neu(f,'Rohr '+(i+1),-6,-17,0)
  blende.rotation.y=-R
  bevel(blende,K,0,0,0,24,34,5,3)
  const segmente=['bc','abged','abgcd','fgbc'][i]
  for(const [key,x,y] of [['a',0,12],['b',7,6],['c',7,-6],['d',0,-12],['e',-7,-6],['f',-7,6],['g',0,0]]){
   if(segmente.includes(key))box(blende,weiss,x,y,3,x?4:15,x?11:4,3)
  }
  const {x,y,z}=f.position
  const leer=neu(f.parent,'Leeres Rohr '+(i+1),x,y-17,z)
  box(leer,nickel,-1,0,0,4,5,19)
  return leer
 })
 return g=>marken.forEach((p,i)=>p.visible=!g.tubes[i])
}

function xm25({anzeige},neu){
 const p=neu(anzeige,'Hochkontrast',-17,-18,-38)
 p.rotation.y=-R
 bevel(p,K,0,0,0,98,47,7,5)
 const faden=teil(p,'XM25 · Betriebsart',-19,0,5)
 for(const s of seiten){
  box(faden,weiss,0,12*s,0,5,13,3)
  box(faden,weiss,12*s,0,0,13,5,3)
  box(p,gold,31,s*13,5,22,4,3)
 }
 barrel(faden,gold,0,1,4,4)
 const skala=teil(p,'XM25 · Ladebalken',3,0,5)
 box(skala,mint,18,0,0,36,10,3)
 return (g,v,d,b)=>{
  faden.rotation.z=g.luft?.785:0
  skala.visible=g.mag>0
  skala.scale.x=Math.max(.01,g.mag/v.cap)
  p.position.x-=6*b
 }
}

function nail(f,neu){
 const {a,beweglich,skala}=f
 const rolle=beweglich(f,a.nagelrolle,'Rollenskala')
 const fenster=[neu(skala,'Füllskala',-32,-55,0),neu(rolle,'Füllskala',-44,-65,0)]
 const schieber=fenster.map(p=>{
  bevel(p,coal,0,0,0,12,36,93,5)
  for(let i=0;i<=10;i++)box(p,i<2?rot:weiss,-7,2,-38+7.6*i,3,i%5?10:22,i%5?2:4)
  const zeiger=teil(p,'Nagler · Füllmarke',-10,0,0)
  box(zeiger,gold,0,-5,0,4,23,5)
  for(const s of seiten)box(zeiger,gold,0,6,4*s,4,13,4,s*.7)
  return zeiger
 })
 return (g,v,d,b)=>{
  // Das Magazin wechselt bereits beim Einführen. Der Zähler kommt aus
  // derselben Geometrie wie die Nägel im Klarsichtfenster.
  const sicht=g.magazine==='coil'?a.rollenNaegel:a.nails
  const n=sicht.visible?sicht.children[0].geometry.drawRange.count/sicht.userData.indices:0
  for(const z of schieber)z.position.z=-38+76*anteil(n/v.cap)
  for(const r of fenster)r.rotation.z=-.25*b
 }
}

function rivet({sicht},neu){
 const deckel=neu(sicht,'Zeigermanometer',-18,1,27)
 deckel.rotation.y=-R
 bevel(deckel,iron,0,0,0,90,61,11,11)
 const zeiger=instrument(deckel,'Druck',0,0,32,gold)
 for(const s of seiten)box(deckel,mint,s*38,0,6,5,24,4)
 return (g,v,d,b)=>{
  const druck=v.mostRecent?rampe(v.age,0,.095)*(1-rampe(v.age,.095,.55)):0
  zeiger(.09+.88*druck+.33*d)
  deckel.position.x-=8*b
 }
}

function flamer({tafel},neu){
 const p=neu(tafel,'Segmentanzeige',-26,-7,0)
 bevel(p,coal,0,0,0,9,25,126,4)
 const segmente=Array.from({length:8},(_,i)=>{
  const z=51-14.6*i
  box(p,K,-5,0,z,4,21,12)
  const segment=teil(p,'Tank · Segment '+(i+1),-7,-9,z)
  box(segment,i<1?rot:i<3?gold:mint,0,9,0,4,18,11)
  return segment
 })
 return (g,v,d,b)=>{
  const fuellung=8*g.mag/v.cap
  segmente.forEach((o,i)=>{
   o.visible=fuellung>i
   o.scale.y=Math.max(.19,anteil(fuellung-i))
  })
  p.position.x-=5*b
 }
}

function bar({schlaufe,schnalle,kappe},neu){
 const riemen=neu(schlaufe,'Textilschlaufe')
 const ende=neu(kappe,'Schutzkappe')
 const spange=neu(schnalle,'Bandschloss')
 for(const s of seiten){
  box(riemen,0x844224,12*s,-34,38,16,110,13,-.83)
  for(let j=0;j<8;j++)box(riemen,gold,20*s,-6-j*8,7+j*8.8,2,7,3,-.83)
  rod(riemen,0xa85e33,[s*12,-71,76],[s*6,-90,62],8)
  bevel(spange,nickel,s*18,0,2,8,23,16,3)
  screw(spange,s*22,0,2,4)
 }
 bevel(spange,iron,0,1,10,43,17,8,4)
 box(spange,gold,0,2,15,24,6,3)
 bevel(ende,0x24463f,0,-2,31,64,48,77,10)
 for(let j=0;j<5;j++)bevel(ende,j===1?mint:coal,0,-2,1+14*j,69,52,9,11)
 bevel(ende,K,0,-2,67,70,54,14,12)
 for(const s of seiten)box(ende,mint,7*s,-2,75,6,22,4,0,0,.43*s)
 return (g,v,d,b)=>{
  spange.rotation.x=.41*b
  ende.position.z+=12*b
  ende.rotation.z=-.23*d
 }
}

function shield({kanten,leiste},neu){
 const leisten=kanten.map((kante,i)=>{
  const rahmen=neu(kante,'Schutzrahmen '+(i+1))
  for(const s of seiten){
   bevel(rahmen,0x89613b,0,0,s*28,386,29,11,7)
   bevel(rahmen,iron,0,0,s*34,318,17,6,5)
   for(const u of seiten){
    bevel(rahmen,coal,169*u,0,s*34,43,30,15,6)
    barrel(rahmen,nickel,0,s*42,6,5,169*u)
    for(let j=0;j<3;j++)box(rahmen,gold,u*(121-24*j),0,s*38,16,14,4,0,0,.37*u)
   }
  }
  const schieber=teil(rahmen,'Schild · Schliessbügel')
  for(const s of seiten)bevel(schieber,steel,0,0,s*38,75,28,8,6)
  return schieber
 })
 const korb=neu(leiste,'Leuchtenkorb')
 for(const s of seiten){
  bevel(korb,0x89613b,0,20*s,-5,195,10,42,4)
  bevel(korb,coal,s*92,0,-5,13,48,45,5)
  for(const x of [14,43,73])box(korb,steel,s*x,0,-25,4,44,6)
 }
 return (g,v,d,b)=>{
  leisten.forEach((p,i)=>p.position.x=(i?1:-1)*(58*b+17*d))
  korb.position.z-=9*b
 }
}

function harpoon({a,q,rand},neu){
 const scheibe=neu(rand,'Sektoren',-31,0,0)
 const stand=neu(q,'Seilstand',-39,17,-158)
 cyl(scheibe,coal,0,0,0,43,8,0,0,R)
 for(let i=0;i<4;i++){
  const farbe=[gold,weiss,mint,kupfer][i]
  for(let j=0;j<6;j++){
   const u=(i+(j+.5)/6)*R
   box(scheibe,farbe,-5,29*Math.cos(u),29*Math.sin(u),4,22,j===0?5:9,u)
  }
 }
 cyl(scheibe,iron,-5,0,0,15,5,0,0,R)
 screw(scheibe,-8,0,0,7)
 bevel(stand,coal,0,0,0,17,21,76,5)
 const leine=teil(stand,'Harpune · Seilvorrat',-10,0,32)
 box(leine,mint,0,0,-32,4,12,64)
 return (g,v,d,b,p,einholZeit)=>{
  // Zwei Umdrehungen mit vier Sektoren. Die acht Klicks folgen derselben
  // Spieluhr bei Schuss, Einholen und Nachladen, auch in Zeitlupe.
  const aus=v.mostRecent?anteil(v.age/.74):g.mag?0:1
  const ein=einholZeit==null?0:anteil((v.t-einholZeit)/.35)
  const nachladen=v.reload?v.rp:0
  a.seilrad.rotation.x=4*PI*(nachladen+ein-aus)
  const geholt=einholZeit!=null&&einholZeit>=(v.mostRecent?.time??0)
  const vorrat=geholt?ein:v.reload?nachladen:g.mag?1:1-aus
  leine.scale.z=Math.max(.045,vorrat)
  stand.rotation.z=-.4*b
 }
}
