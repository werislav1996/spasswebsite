import {lauf106} from './werkstatt-106.js'
import {mantel106} from './arms-teile106.js'
import {lauf101} from './werkstatt-101.js'
import {mantel101} from './arms-teile101.js'
import {lauf79,wechsel79} from './werkstatt-79.js'
import {mantel79} from './arms-umbau79.js'
import {lauf74,wechsel74} from './werkstatt-74.js'
import {mantel74} from './arms-umbau74.js'
import {lauf70,wechsel70,huelsenwechsel70} from './werkstatt-70.js'
import {laufBauen70} from './arms-umbau70.js'
import {doppel128} from './arms-128-daten.js'
import {laenge50} from './teile50.js'
import {sdProfile,sdLauf} from './werkstatt-sd.js';
// Modell, Schraubgewinde und Effekte verwenden dieselbe Achse in Millimetern.
// Der Serienlauf ist Teil des Originalmodells. Nur seine freiliegenden
// Bauteile sind beweglich. Gehäuse, Handschutz und Magazin bleiben am Griff.
import {PI,K,coal,iron,steel,nickel,brass,group,bake,box,barrel,ring,bevel,facette} from './arms-mesh.js';
import {frontBild,langesRohr} from './arms-front.js';
import {mp43Abstand,laufMass,laufDelta,aufsatzLaenge,festerVorsprung,suppressorSize} from './arms-punkte.js';
import {laeufe,muendungen,festeMündung} from './werkstatt-teile.js';

function bremse(parent,id){
 const {width,height,offsetY}=suppressorSize(id);
 const p=group(parent),l=aufsatzLaenge({id,muzzle:'brake'});
 const w=width*.95,h=height*.88,y=offsetY*.88,r=Math.min(h*.4,h/2+y);
 p.name='Abnehmbare Mündungsbremse';
 // Zwei bzw. drei freie seitliche Gasfenster zwischen den Querwänden.
 const n=l<57?2:3,ende=l-5,schritt=(ende-11)/n;
 if(doppel128[id]){
  const x=doppel128[id],radius=laufMass[id][2]*.69
  for(const s of [-1,1]){
   barrel(p,iron,0,-5,radius+2,15,s*x)
   box(p,coal,0,s*(h*.5-2),-(l+7)*.5,w*.81,5,l-10)
   for(let i=0;i<=n;i++){
    const z=-11-i*schritt
    if(s<0)bevel(p,i===n?steel:iron,0,0,z,w,h,Math.min(9,schritt*.48),4)
    barrel(p,K,0,z-2,radius,6,s*x)
   }
   ring(p,nickel,s*x,0,-l+1,radius,1)
  }
  return p
 }
 barrel(p,iron,0,-5,r,15);
 barrel(p,steel,0,-6,r+1,3);
 for(const s of [-1,1])box(p,coal,0,y+s*(h*.5-2.5),-(l+7)*.5,w*.63,5,l-10);
 for(let i=0;i<=n;i++){
  const z=-11-i*schritt;
  bevel(p,i===n?steel:iron,0,y,z,w,h,Math.min(9,schritt*.48),4);
  barrel(p,K,0,z-2,r*.65,6);
  if(i<n)barrel(p,K,0,z-schritt*.5,r*.56,schritt);
 }
 ring(p,nickel,0,0,-l+1,r*.68,1);
 return p;
}

// Die Mündung endet im selben lokalen Punkt wie das Licht und der
// Geschossursprung. Die flacheren Formen lassen das Korn frei.
function muendung(a,k){
 const {id}=a,{width,height,offsetY}=suppressorSize(id);
 const p=group(a.returning||a.body),l=aufsatzLaenge({id,muzzle:k});
 const r=Math.min(width*.47,height*.47+offsetY),innen=r*.52;
 const linear=k==='linear';
 p.name=linear?'Linearkompensator':'Mündungsfeuerdämpfer';
 barrel(p,coal,0,-l*.5,innen,l);
 barrel(p,iron,0,-l*.13,r*.84,l*.30);
 barrel(p,steel,0,-l*.25,r*.93,l*.055);
 if(linear){
  // Stufiger Trichter mit vorgezogener, eingefasster Front.
  barrel(p,iron,0,-l*.49,r*.77,l*.48);
  for(let j=0;j<4;j++)barrel(p,j===3?steel:coal,0,-l*(.33+.083*j),r*.91,l*.046);
  for(let j=0;j<5;j++)barrel(p,j===4?iron:coal,0,-l*(.647+.074*j),r*(.79+j*.063),l*.082);
  barrel(p,K,0,-l+1,r*.86,2);
  for(let j=0;j<8;j++){
   const t=j*PI/4;
   barrel(p,iron,Math.sin(t)*r*.69,-l+1,r*.118,2.6,Math.cos(t)*r*.69);
  }
 }else{
  // Längliche Fenster zwischen vier freistehenden Streben.
  for(let j=0;j<4;j++){
   const u=PI*(.25+.5*j);
   box(p,iron,r*.76*Math.cos(u),r*.76*Math.sin(u),-l*.59,r*.32,r*.53,l*.68,0,0,u);
  }
  barrel(p,coal,0,-l*.925,r*.97,l*.15);
  barrel(p,steel,0,-l*.868,r*.985,l*.032);
 }
 barrel(p,K,0,1-l,innen,2.6);
 ring(p,steel,0,0,1-l,innen*.95,1.1);
 return bake(p);
}

function mantellauf(p,id){
 const [, ,r,frei]=laufMass[id],l=laufDelta({id,barrel:'sleeve'});
 const tief=frei*.77,lang=tief+l,z=(tief-l)/2;
 const radius=r+7,n=['m82','lmg','pkm','m60','mg42'].includes(id)?8:6;
 barrel(p,coal,0,z,r,lang);
 for(let j=0;j<n;j++){
  const t=(j+.5)*PI*2/n;
  box(p,iron,radius*Math.cos(t),radius*Math.sin(t),z,5,radius*.45,lang-10,0,0,t);
 }
 for(const ort of [tief-6,z,-l+7]){
  barrel(p,coal,0,ort,radius+3,12);
  barrel(p,steel,0,ort,radius+4,3);
 }
 barrel(p,K,0,1-l,r*.77,3);
 ring(p,nickel,0,0,1-l,r*.76,1.4);
}

function mantel(p,id,k){
 const [, ,r,frei]=laufMass[id],l=laufDelta({id,barrel:k}),schwer=k==='heavy',praezise=k==='precision';
 const radius=r+(schwer?6:praezise?3:0),anfang=schwer||praezise?frei:5;
 // Beim Setzgerät reichen seitliche Führungsbacken bis zum Anschlag.
 if(id==='rivet'){
  for(const i of [-1,1]){
   bevel(p,schwer?iron:steel,24*i,0,-l*.5+6,schwer?31:13,schwer?47:27,l+16,4);
   box(p,0xf39632,24*i,0,-l+5,schwer?33:19,schwer?50:30,9);
  }
  barrel(p,iron,0,36-l*.5,13,l+76);
  for(const z of [29,57])barrel(p,coal,0,z,16,8);
 }else{
  barrel(p,praezise?steel:schwer?iron:coal,0,(anfang-l)*.5,radius,anfang+l);
  barrel(p,steel,0,anfang-4,radius+1.6,8);
  if(praezise)for(let n=0;n<12;n++){
   const u=n*Math.PI/6;
   box(p,coal,Math.cos(u)*radius,Math.sin(u)*radius,(anfang-l)*.5,1.4,3,anfang+l-26,0,0,u);
  }
  if(schwer)for(let i=1;i<=4;i++)barrel(p,i===4?steel:coal,0,anfang-(anfang+l)*i/6,radius+1.6,4);
 }
 barrel(p,iron,0,6-l,radius+1,9);
 barrel(p,K,0,-l+1,r*.73,3);
 ring(p,praezise?brass:nickel,0,0,-l+1,r*.79,1.35);
}

// Die Wechselrohre übernehmen sämtliche Öffnungen des Serienblocks.
// Alle Angaben liegen lokal zum vordersten Laufende des Grundmodells.
function laufbuendel(p,id,k,d){
 const [,,radius]=laufMass[id]
 function rohr(x,y,r,z=0){
  barrel(p,iron,y,z+(7-d)*.5,r,d+7,x)
  barrel(p,coal,y,z-d+6,r+.75,13,x)
  barrel(p,K,y,z-d,r*.79,2,x)
  ring(p,nickel,x,y,z-d-1,r*.81,1.05)
 }
 if(doppel128[id]){
  for(const x of [-doppel128[id],doppel128[id]])rohr(x,0,radius)
  if(k==='long')bevel(p,coal,0,3,25-d,doppel128[id]*2,13,13,3)
  if(id==='af2011'&&k==='precision'){
   for(const x of [-11,11]){
    barrel(p,steel,0,-6,10,13,x)
    for(const z of [-4,-10])ring(p,brass,x,0,z,10,1)
   }
  }
  if(k==='heavy'){
   if(id==='af2011')bevel(p,iron,0,0,-2,47,24,14,5)
   else bevel(p,coal,0,0,30,doppel128[id]*2+radius*2,2*radius+1,46,5)
  }
 }else if(id==='tkb059'){
  for(const x of [-25,0,25])rohr(x,0,radius)
  if(k==='heavy'){
   // Ein gemeinsames Joch verbindet die drei Rohre. Die Mündungen
   // bleiben getrennt und der vordere Rand endet vor den Öffnungen.
   bevel(p,iron,0,0,21,85,35,58,7)
   for(const z of [2,17,32,47])bevel(p,coal,0,0,z,89,39,6,7)
  }else bevel(p,iron,0,0,-d*.48,81,30,14,6)
 }else if(id==='cop357'){
  for(const x of [-10,10])for(const y of [-10,10])rohr(x,y,radius)
  bevel(p,steel,0,0,-d*.46,45,44,d-12,5)
 }else if(id==='lemat'){
  rohr(0,0,radius)
  rohr(0,-32,13,5)
  bevel(p,iron,0,-16,14-d,31,64,11,5)
 }else if(id==='piat'){
  // Die schwere PIAT-Wanne bleibt auf ganzer Länge oben offen.
  const punkt=(i,z,r)=>[Math.cos(i*PI/12)*r,-Math.sin(i*PI/12)*r,z]
  for(let i=0;i<12;i++){
   facette(p,iron,punkt(i,91,42),punkt(i,-d,42),punkt(i+1,-d,42),punkt(i+1,91,42))
   facette(p,iron,punkt(i,91,51),punkt(i+1,91,51),punkt(i+1,-d,51),punkt(i,-d,51))
   for(const z of [91,-d])facette(p,steel,punkt(i,z,42),punkt(i,z,51),punkt(i+1,z,51),punkt(i+1,z,42))
  }
  for(const x of [-48,48])bevel(p,coal,x,-8,40,13,18,94,3)
 }else return false
 return true
}
export function laufBau(a){
 const {id,body,returning,front,height}=a,parent=id==='cop357'?a.neu.block:returning||body;
 if(!festeMündung(id)&&muendungen(id).includes('brake'))a.bremse=bremse(parent,id);
 if(muendungen(id).includes('flash'))a.koepfe={};
 if(!laufMass[id]&&!lauf79[id])return;
 if(a.lauf)a.lauf.name='Laufgruppe';
 a.laeufe={};
 if(id==='double'||id==='luchs'||id==='gletscher'||id==='alpenblick')return;
 for(const k of laeufe(id)){
  const delta=laufDelta({id,barrel:k});
  if(delta<=0||k==='sleeve'||wechsel70(k)||sdLauf(k))continue;
  const p=a.laeufe[k]=group(parent,0,height,-front);
  p.name=k==='heavy'?'Schwerer Lauf':k==='precision'?'Präzisionslauf':'Verlängerter Lauf';
  if(k==='long'&&langesRohr(a,p,delta)){
   // Die Serienmündung steckt bereits in der verlängerten Kontur.
   p.position.set(0,0,0);
   a.langrohr=p;
  }else if(id==='s18')barrel(p,iron,0,154,31,164);
  else if(!laufbuendel(p,id,k,delta))mantel(p,id,k);
 }
}

function befestigen(a,g,variant,gewinde,install,aktion,ramp){
 const fest=festeMündung(a.id,variant),davor=install?.before.muzzle,danach=install?.after.muzzle;
 let teil=fest?'standard':g.muzzle??(g.silencer?'suppressor':'standard');
 let sitz=teil==='standard'?0:1;
 if(!fest&&davor!==danach){
  const t=g.akimbo?Math.max(0,Math.min(1,install.phase*2-(a.side<0?1:0))):install.kopfPhase??install.phase;
  // Beim Tausch das alte Teil zuerst abziehen, danach das neue aufschrauben.
  const wechsel=davor!=='standard'&&danach!=='standard';
  const ab=danach==='standard'||wechsel&&t<.5;
  teil=ab?davor:danach;
  sitz=ab?1-ramp(t,.12,wechsel?.48:.67):ramp(t,wechsel?.52:.09,wechsel?.87:.59);
 }else if(!fest&&aktion){
  const an=teil==='suppressor';
  teil='suppressor';sitz=an?ramp(aktion,.09,.59):1-ramp(aktion,.21,.67);
 }
 if(a.koepfe&&(teil==='flash'||teil==='linear'))a.koepfe[teil]??=muendung(a,teil);
 const p=a.aufsatz=a.koepfe?.[teil]??(teil==='brake'&&a.bremse?a.bremse:a.can);
 if(a.koepfe)for(const k in a.koepfe)a.koepfe[k].visible=k===teil&&sitz>0;
 a.can.visible=p===a.can&&sitz>0;
 if(a.bremse)a.bremse.visible=p===a.bremse&&sitz>0;
 if(a.muzzleBrake){
  a.muzzleBrake.visible=sitz<.5;
  a.muzzleLock.visible=!a.muzzleBrake.visible;
 }
 const gelenk=a.break?.position;
 p.position.set(-37*(1-sitz),a.height-(gelenk?.y||0)-154*(1-sitz),-gewinde-(gelenk?.z||0)-75*(1-sitz));
 p.rotation.z=gelenk||sitz===1?0:sitz*PI*4;
}

// Erst bei der ersten Montage bauen. Der Mantel reicht hinter die bisherige
// Front, die Stirnseite endet genau am gemeinsamen Schussanker.
function sdBau(a,k){
 const {id}=a,profil=sdProfile[k],d=laufDelta({id,barrel:k})
 const {width,height,offsetY}=suppressorSize(id)
 const p=group(a.break||a.returning||a.neu?.rolle||a.body)
 p.name='SD-Lauf · '+profil.name
 const r=Math.min(height*.47,Math.max(11,width*.46))
 const lang=d+Math.min(a.front*.35,r*(k==='sdShort'?2.3:3.4))
 const farbe=k==='sdHeavy'?iron:k==='sdLong'?steel:coal
 const xListe=id==='double'?[-mp43Abstand(k),mp43Abstand(k)]:[0]
 for(const x of xListe){
  const radius=id==='double'?15:r
  const h=group(p,x,offsetY,0)
  h.scale.x=id==='double'?1:width/height
  barrel(h,farbe,0,lang*.5+2,radius*.92,lang-4)
  barrel(h,K,0,lang-6,radius,12)
  barrel(h,steel,0,5,radius*.94,6)
  barrel(h,coal,0,2,radius*.85,4)
  barrel(h,K,-offsetY,.5,radius*.36,1)
  const n=k==='sdHeavy'?7:k==='sdLong'?3:k==='sdShort'?2:4
  for(let j=0;j<n;j++)barrel(h,j===0?nickel:iron,0,lang*(.24+j*.54/n),radius,k==='sdHeavy'?6:3)
  for(const s of [-1,1]){
   box(h,iron,s*radius*.91,0,lang*.58,2.8,radius*.65,lang*.69)
   box(h,k==='sdShort'?brass:nickel,s*radius*.98,0,lang*.82,2,radius*.18,lang*.13)
  }
 }
 if(id==='double')box(p,iron,0,offsetY,lang*.58,21,18,lang*.78)
 return bake(p)
}
function sdBild(a,g,install){
 const alt=install?.before.barrel,neu=install?.after.barrel
 const wechsel=alt!==neu&&(sdLauf(alt)||sdLauf(neu))
 const t=wechsel?install.phase:1
 const k=wechsel?(t<.47?alt:neu):g.barrel
 const aktiv=sdLauf(k)
 if(aktiv){
  a.sdTeile??={}
  const p=a.sdTeile[k]??=sdBau(a,k)
  const weg=wechsel?Math.max(0,1-Math.abs(t-.47)/.34):0
  const gelenk=a.break?.position
  p.position.set(-38*weg,a.height-(gelenk?.y||0)-76*weg,-a.front-laufDelta({id:a.id,barrel:k})-(gelenk?.z||0)-93*weg)
  p.rotation.z=weg*.46
  a.points.barrel.position.set(p.position.x,p.position.y+(gelenk?.y||0),p.position.z+(gelenk?.z||0)+24)
  if(a.can)a.can.visible=false
  if(a.bremse)a.bremse.visible=false
  if(a.koepfe)for(const q of Object.values(a.koepfe))q.visible=false
 }
 if(a.sdTeile)for(const [key,p] of Object.entries(a.sdTeile))p.visible=key===k
}

// Die vier Impulsrohre samt Rücklauf liegen auf demselben verkürzbaren
// Träger. Bei den Objektiven werden nur die Tuben gestreckt. Linsen und
// Korn behalten ihre Tiefe. Eine Düse verlängert allein den Austritt.
function rohr50(a,g,d){
 const {id,neu:f,lauf:l}=a
 const start=id==='metalstorm'?344:id==='gletscher'?316:-21
 const delta=id==='gletscher'?d-laenge50(g.zubehoer):d
 l.scale.z=1+delta/(a.front-start)
 l.position.z=(l.scale.z-1)*start
 for(const p of [a.korn,f.fassung50])if(p){
  p.scale.z=1/l.scale.z
  p.position.z=(-delta-l.position.z)/l.scale.z
 }
 if(f.mund142)f.mund142.position.z=-a.front-d
 if(f.fassung50){
  f.fern50.visible=g.barrel==='long'
  f.kurz50.visible=g.barrel==='short'
 }
}
// Normale Wechselmäntel haben im Einsatz eine feste Aufnahme. In der
// Detailprobe löst sich das Gewinde zuerst axial. Erst danach nimmt die
// Hand den Mantel samt aufgeschraubtem Mündungsteil zur Seite.
function mantelprobe81(a,m,ramp){
 if(a.abgezogen81){
  a.abgezogen81.position.set(0,a.height,-a.front)
  a.abgezogen81.rotation.z=0
  a.abgezogen81=null
 }
 if(m?.probe81!=='barrel')return
 const ab=m.after.barrel==='standard'
 const k=ab?m.before.barrel:m.after.barrel
 const p=a.laeufe?.[k]
 // Durchgehende Langrohre, integrierte Dämpfer und Wechselhülsen
 // liegen auf eigenen Achsen und behalten ihren bisherigen Hub.
 if(!p||p===a.langrohr||wechsel70(k)||sdLauf(k))return
 const t=m.phase,weg=ab?ramp(t,.13,.68):1-ramp(t,.22,.67)
 if(m.locked||(ab?!weg:t<.22))return
 const lang=k==='sleeve'||k==='heavy'
 const seite=ramp(weg,.67,1),x=-53*seite,y=-(lang?84:69)*seite
 const z=-(laufMass[a.id][3]+21)*ramp(weg,0,.67)
 const d=laufDelta({id:a.id,barrel:k})
 p.visible=true
 p.position.set(x,a.height+y,-a.front+z)
 p.rotation.z=(lang?.43:.91)*ramp(weg,0,.47)
 a.abgezogen81=p
 if(a.aufsatz?.visible&&m.before.muzzle===m.after.muzzle){
  a.aufsatz.position.x+=x
  a.aufsatz.position.y+=y
  a.aufsatz.position.z+=z-(ab?0:d)
 }
 a.points.barrel.position.set(x,a.height+y,-a.front+z-d*.57)
}
export function laufBild(a,g,variant,install,aktion,ramp){
 let d=laufDelta(g,variant)
 // Für verkürzte Läufe die bestehende Verschiebung am Ansatz verwenden.
 if(install?.probe81==='barrel'){
  const ab=install.after.barrel==='standard'
  const delta=laufDelta({id:a.id,barrel:(ab?install.before:install.after).barrel},variant)
  if(delta<0)d=delta*(ab?1-ramp(install.phase,.17,.67):ramp(install.phase,.21,.68))
 }
 const kurz=Math.min(d,0),basis=a.front+d;
 const gewinde=basis+festerVorsprung(variant),front=gewinde+aufsatzLaenge(g,variant);
 if(a.lauf){
  if(a.neu?.serie142&&a.id!=='steinwaechter'){
   rohr50(a,g,d);
  }else if(a.id==='double'){
   // Rohre und Schiene skalieren um das Gelenk, der Holzschaft folgt separat.
   a.lauf.scale.z=1+d/446;
   a.korn.position.z=-d;
  }else if(a.id==='revolver'||a.id==='g28'){
   const anfang=a.id==='g28'?89:128;
   a.lauf.scale.z=1+kurz/(a.front-anfang);
   a.lauf.position.z=(a.lauf.scale.z-1)*anfang;
  }else if(a.neu?.neu112||a.neu?.serie128||a.neu?.serie136||a.neu?.serie142||a.neu?.serie138){
   // Um die Anschlussebene kürzen. Eine blosse Verschiebung würde beim
   // Öffnen der COP überstehende Rohre hinter den Patronenböden zeigen.
   const anfang=a.neu?.serie142||a.neu?.serie138?76:a.neu?.serie136?(a.id==='billard'?111:76):a.neu?.serie128?(['rsh12','judge','nitro'].includes(a.id)?110:75):a.id==='piat'?417:a.id==='tkb059'?85:['cop357','gyrojet','calico'].includes(a.id)?45:71
   a.lauf.scale.z=1+kurz/(a.front-anfang)
   a.lauf.position.z=(a.lauf.scale.z-1)*anfang
  }else a.lauf.position.z=-kurz;
 }
 frontBild(a,sdLauf(g.barrel)?0:d);
 if(a.id==='billard')for(const q of a.neu.extra41?.aktiv??[]){
  q.scale.z=a.neu.wanne.scale.z;
  q.position.z=a.neu.wanne.position.z;
 }
 if(a.neu){
  // Bei Schlittenpistolen steht nur der lange Lauf über die Front.
  // Das Korn bleibt mit dem Schlitten verbunden und fährt mit ihm zurück.
  if(a.korn&&(!a.neu.serie142||a.id==='steinwaechter'))a.korn.position.z=a.korn.parent===a.slide?0:-Math.max(0,d);
  if(a.id==='billard'&&a.korn){
   // Die Laufgruppe kann beim Kurzblock stark verkürzt werden.
   // Die Abmessungen des Korns und sein Mündungsabstand bleiben gleich.
   a.korn.scale.z=1/a.lauf.scale.z;
   a.korn.position.z=(-d-a.lauf.position.z)/a.lauf.scale.z;
  }
  if(a.neu.bremse)a.neu.bremse.position.z=-a.front-d;
  if(a.neu.mantel){
   a.neu.mantel.scale.z=1+d/178;
   a.neu.mantel.position.z=116*(a.neu.mantel.scale.z-1);
  }
 }
 if(a.langrohr){
  const lang=g.barrel==='long'&&d>0;
  for(const mesh of a.lauf.children)if(mesh.isMesh&&mesh.geometry.attributes.paint)mesh.visible=!lang;
  if(a.korn&&a.korn.parent===a.lauf)a.korn.position.z=lang?-d:0;
 }
 if(g.barrel==='sleeve'&&d>0&&a.laeufe&&!a.laeufe.sleeve){
  const p=group(a.returning||a.body,0,a.height,-a.front);
  p.name='Mantellauf';
  mantellauf(p,a.id);
  a.laeufe.sleeve=bake(p);
 }
 const wechselt=install&&huelsenwechsel70(install)&&!sdLauf(install.before.barrel)&&!sdLauf(install.after.barrel);
 const t=wechselt?install.phase:1;
 const k=wechselt?(t<.44?install.before:install.after).barrel:g.barrel;
 if(a.laeufe)for(const schluessel in a.laeufe)a.laeufe[schluessel].visible=schluessel===k&&d>0;
 if(a.tubeEnd){
  // Die Aufnahme der Magazinverlängerung sitzt hinter dem Laufgewinde.
  a.tubeEnd.position.z=a.id==='lever'?54-kurz:Math.max(0,582-basis);
 }
 if(a.comp){
  a.matchSight.visible=a.comp.visible=variant==='match';
  a.comp.position.z=-basis;
 }
 if(a.compact){
  a.compact.visible=variant==='kurz';
  a.tube.visible=!a.compact.visible;
 }
 if(a.brake){
  a.sturmZierrat.visible=a.brake.visible=variant==='sturm';
  a.brake.position.z=-d;
 }
 if(a.print)a.print.visible=a.id==='mp'?variant==='kurier':variant==='prisma';
 if(a.prismaKopf)a.prismaKopf.position.z=-d;
 if(a.can)befestigen(a,g,variant,gewinde,install,aktion,ramp);
 a.points.barrel.position.set(0,a.height,-(a.compact?.visible?gewinde:basis)+18);
 // Nur die ausgewählte Hülse aufbauen. Beim Wechsel zieht die Hand
 // sie zuerst axial und erst danach seitlich von der Rohrgruppe ab.
 if(wechsel70(k)){
  const daten=lauf106[a.id]?.[k]??lauf101[a.id]?.[k]??lauf79[a.id]?.[k]??lauf74[a.id]?.[k]??lauf70[a.id][k];
  const p=a.laeufe[k]??=(lauf106[a.id]?.[k]?mantel106(a,k):lauf101[a.id]?.[k]?mantel101(a,k):wechsel79(k)?mantel79(a,k):wechsel74(k)?mantel74(a,k):laufBauen70(a,k));
  const weg=wechselt?ramp(t,.09,.44)*(1-ramp(t,.44,.76)):0;
  const seite=ramp(weg,.68,1);
  const abstand=(daten[1]+9)*ramp(weg,0,.68);
  p.position.set(-65*seite,a.height-103*seite,-a.front-abstand);
  p.rotation.z=weg*.63;
  p.visible=weg<.993;
  a.points.barrel.position.copy(p.position);
  a.points.barrel.position.z+=42;
 }
 if(a.abgezogen81||install?.probe81==='barrel')mantelprobe81(a,install,ramp)
 sdBild(a,g,install);
 a.points.muzzle.position.set(0,a.height,-front);
 a.points.silencer.position.copy(a.points.muzzle.position);
 a.points.slide.position.set(-21,a.height,-basis*.49);
 return front;
}
