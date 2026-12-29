import {kitStufe} from './werkstatt-kits.js';
import {ladephase} from './arms-zeit.js';
// Alle Wege werden in der lokalen Schienenbasis ausgewertet, auch beim
// Wiederaufnehmen mitten in der Aktion. Es gibt keine zweite Animationsuhr.
import {PI,K,iron,steel,coal,nickel,brass,red,cyl,group,box,bevel,barrel,ring,oval,screw,legend} from './arms-mesh.js';
import {schienenSitz,modulForm} from './arms-punkte.js';
import {zeichen} from './arms-ladung.js';
const T=globalThis.THREE,nn=new T.Vector3(),turn=new T.Quaternion(),angles=new T.Euler();
const seiten=[-1,1],lack=0x384638,blau=0x354756,gelb=0xf2b242;
const farben={normal:0xc39a54,fire:0xff621c,explosive:0xe62738,slug:0x6fc5f2,dragon:0xffa81f,flash:0xfaf9e5,gas:0x82d963,smoke:0x8fa2b9,signal:0xff6934};
const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
const welle=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
function teil(g,name,...ort){const p=group(g,...ort);p.name=name;return p}
function marken(halter,typen,r,abstand){
 const teile={};
 for(const k of typen){
  const band=teile[k]=teil(halter,'Stempel · '+k);
  if(r)barrel(band,farben[k],0,abstand,r,9);
  const bild=group(band,-r,0,abstand+1);bild.rotation.y=-PI*.5;
  bild.scale.setScalar(r>12?1.19:.79);zeichen(bild,k);
  band.visible=false;
 }
 return teile;
}
function markieren(teile,k){for(const name in teile)teile[name].visible=name===k}
function patrone(aufnahme,granate,typen){
 const huelse=teil(aufnahme,granate?'Granatkartusche':'Schrotpatrone');
 const r=granate?19:10,d=granate?54:49;
 barrel(huelse,granate?0xae8c52:0xb63831,0,0,r,d);
 barrel(huelse,brass,0,d*.5-4,r+1,11);
 barrel(huelse,nickel,0,d*.5+2,r+1.9,3);
 barrel(huelse,brass,0,d*.5+4,r*.39,2);
 const kopf=teil(huelse,'Kopf');
 if(granate){
  barrel(kopf,lack,0,-32,18,16);
  oval(kopf,lack,0,0,-39,18,18,14);barrel(kopf,iron,0,-49,8,9);
 }else barrel(kopf,coal,0,-25,9,3);
 const ringe=typen&&marken(huelse,typen,r+.6,-8);
 return {huelse,kopf,ringe};
}
function kasten(g,typen,nummer){
 const m=teil(g,'Unterlaufmagazin · '+nummer,0,-57,-65);
 bevel(m,coal,0,-43,0,38,90,65,5);
 for(const i of seiten){
  bevel(m,iron,i*19,-43,0,3,78,50,1);
  for(const z of [-18,0,18])box(m,K,21*i,-45,z,3,61,7);
 }
 bevel(m,iron,0,-88,0,46,12,71,4);
 box(m,gelb,0,-81,0,43,5,67);
 const fenster=[];
 for(let i=0;i<4;i++){
  const p=teil(m,'Kastenfenster '+(i+1),0,-20-14*i,3);
  barrel(p,brass,0,0,4.5,22,-21);fenster.push(p);
 }
 const etikett=group(m,-23,-59,5);
 return {m,fenster,farben:marken(etikett,typen,0,0)};
}
function kastenLadung(k,n,sorte){
 if(k.pegel){
  k.pegel.children[0].geometry.setDrawRange(0,Math.min(24,n)*k.pegel.userData.indices);
  k.pegel.visible=n>0;return;
 }
 k.fenster.forEach((p,i)=>p.visible=i<n);
 markieren(k.farben,n?sorte:null);
}
function werfer(a){
 const {g,axis:y,length:d}=a;
 bevel(g,coal,0,y,-25,60,60,54,9);barrel(g,iron,y,-6,27,13);
 bevel(g,lack,0,-17,-122,56,22,202,6);
 for(const i of seiten){
  box(g,steel,28*i,-17,-118,4,5,191);
  box(g,K,28*i,-19,-27,5,23,49);
  screw(g,30*i,-16,-14,4);
 }
 // Offener, vorlaufender Mantel. Die Hülse wird seitlich aus der Lücke
 // zwischen Bodenstück und Rohr entnommen und dort wieder eingeführt.
 const rohr=a.rohr=teil(g,'Werfer · Schieberohr');
 const innen=22.5;
 for(let j=0;j<16;j++){
  const t=2*PI*j/16;
  box(rohr,j%4?lack:iron,Math.sin(t)*26,y+Math.cos(t)*26,-(d+53)/2,10.7,7,d-53,0,0,-t);
 }
 for(const z of [-55,-d+4,-d+15])ring(rohr,iron,0,y,z,innen+4,4);
 for(let i=0;i<7;i++)ring(rohr,i===0?gelb:coal,0,y,-138-i*11,30,3.5);
 const griff=a.griff=teil(rohr,'Werfer · Griff',0,y-3,-169);
 bevel(griff,coal,0,-24,0,57,22,88,7);
 for(let j=-3;j<=3;j++)box(griff,iron,0,-34,j*11,48,6,4);
 a.riegel=teil(g,'Werfer · Verriegelung',-31,y,-31);
 bevel(a.riegel,iron,0,0,-9,8,11,39,3);box(a.riegel,gelb,-4,0,-25,6,15,14);
 legend(rohr,'W  /  1',-30,y,-93,52,16,-PI/2);
}
function schrot(a,pumpe){
 const {g,axis:y,length:d,typen}=a;
 bevel(g,pumpe?iron:blau,0,y,-72,54,53,143,8);
 bevel(g,K,0,y,-48,56,24,78,5);
 box(g,steel,-28,y+3,-51,3,16,53);
 barrel(g,coal,y,-(d+113)*.5,15,d-113);
 barrel(g,iron,y,-d+20,18,39);barrel(g,K,y,-d,12,3);
 for(let i=0;i<3;i++)barrel(g,i===0?nickel:coal,y,-d+5+8*i,19,3);
 a.schloss=teil(g,'Schrot · Verschluss',-29,y,-76);
 box(a.schloss,iron,0,0,0,3,17,52);box(a.schloss,steel,-6,0,14,13,8,12);
 a.auswurf=patrone(g,false,typen);
 if(pumpe){
  barrel(g,iron,y-28,-165,14,183);
  barrel(g,nickel,y-28,-254,15,6);
  a.klappe=teil(g,'Ladefenster',0,y-23,-110);
  bevel(a.klappe,coal,0,0,28,32,7,58,3);box(a.klappe,brass,0,-3,18,18,3,21);
  const griff=a.griff=teil(g,'Repetierer · Vorderschaft',0,y-29,-181);
  bevel(griff,0x73412b,0,-1,0,52,41,103,8);
  for(let j=-4;j<=4;j++)bevel(griff,coal,0,-1,11*j,54,43,4,8);
  for(const i of seiten)box(griff,steel,19*i,15,45,5,7,122);
 }else{
  a.mag=kasten(g,typen,1);a.ersatz=kasten(g,typen,2);
  const griff=a.griff=teil(g,'Automatik · Handschutz',0,y-15,-168);
  bevel(griff,blau,0,0,0,49,39,88,7);
  for(const i of seiten)for(let j=-3;j<=3;j++)box(griff,coal,i*24,0,j*11,4,27,6,.22);
  bevel(griff,coal,0,-25,17,36,52,38,7);
  for(let i=0;i<4;i++)bevel(griff,iron,0,-20-8*i,17,38,4,40,5);
  box(griff,gelb,0,-49,17,37,5,40);
 }
}
// Zwei Behälter während der Übergabe. Der Stand folgt den 24 gebuchten Einheiten.
function flammentank(g,name){
 const m=teil(g,name,0,-57,-65);
 cyl(m,0xc34b29,0,-46,0,32,76);
 for(const y of [-11,-76]){
  oval(m,gelb,0,y,0,32,14,32);cyl(m,iron,0,y,0,34,9);
 }
 cyl(m,brass,0,-1,0,15,17);
 box(m,coal,-32,-43,0,7,57,19);
 const pegel=teil(m,'Tankpegel',-36,-70,0);
 for(let j=0;j<24;j++){
  box(pegel,j<5?red:gelb,0,1.17+j*2.24,0,3,1.92,13);
  if(!j)pegel.userData.indices=pegel.userData.build.i.length;
 }
 legend(m,'24',0,-45,33,24,14);
 return {m,pegel};
}
function flamme(m){
 const {g,axis:y,length:d}=m;
 bevel(g,lack,0,-27,-108,52,40,187,8);
 barrel(g,steel,y,-147,16,173);
 for(const k of [75,134,204,226])barrel(g,k===226?gelb:coal,y,-k,22,13);
 barrel(g,iron,y,-d+12,21,23);ring(g,brass,0,y,-d,19,3);
 m.duese=teil(g,'Zündlicht',0,y,-d);oval(m.duese,gelb,0,0,-4,9,9,17);
 m.schloss=teil(g,'Tankriegel',0,-45,-76);bevel(m.schloss,iron,0,-3,0,60,19,63,4);
 m.mag=flammentank(g,'Brenntank');m.ersatz=flammentank(g,'Wechseltank');
 m.griff=teil(g,'Wärmeschutz',0,-58,-172);
 bevel(m.griff,coal,0,-17,0,47,45,85,8);
 for(let i=0;i<6;i++)bevel(m.griff,i===2?gelb:iron,0,-18,30-i*12,50,49,6,7);
}
export function baueUnterlauf(a,k){
 const {y,z}=schienenSitz[a.id],granate=k==='werfer';
 const g=teil(a.body,'Unterlauf · '+k,0,y,z);
 const typen=k==='flamme'?[]:granate?['normal','flash','gas','fire','smoke','signal']:['normal','slug','dragon','explosive'];
 const m={g,k,...modulForm[k],typen};
 (a.module??={})[k]=m;
 bevel(g,K,0,-6,-87,43,15,161,5);
 // Die Anschlussstücke füllen den Abstand zur Schale, ohne die
 // gemeinsame Mündungsachse von Modell und Schuss zu verschieben.
 const h=({g36c:32,akm:13,scar:13,sg550:10,sg553:12})[a.id];
 if(h){
  bevel(g,iron,0,2,-69,31,9,126,3);
  for(const v of [-21,-92])bevel(g,coal,0,h/2,v,23,h,30,4);
 }
 for(const i of seiten){
  for(const v of [-31,-134]){
   box(g,iron,21*i,-7,v,7,17,26);
   screw(g,25*i,-7,v,4);
  }
 }
 if(k==='flamme')flamme(m);
 else if(granate)werfer(m);
 else schrot(m,k==='repetier');
 m.marke=marken(group(g,-31,m.axis-4,-17),typen,0,0);
 if(k!=='automatik'&&k!=='flamme')m.neu=patrone(g,granate,typen);
 m.lippe=teil(g,'Unterlaufmündung',0,m.axis,-m.length);
 return g;
}
function auswerfen(m,zeit,sorte){
 const {huelse:h,kopf,ringe}=m.auswurf;
 const u=zeit/.057;
 h.visible=u>=0&&u<1;
 if(!h.visible)return;
 kopf.visible=false;markieren(ringe,sorte||'normal');
 h.position.set(-22-29*u,m.axis+8*u,-59+23*u);
 h.rotation.set(.22*u,.44*u,.11*u);
}
function grLaden(m,r,u){
 const {huelse:h,kopf,ringe}=m.neu;
 const alt=r?.old[0],entnahme=!!r&&(r.spent||alt)&&u<(r.spent?.34:.43);
 const offen=welle(u,.103,.246,.751,.85);
 m.rohr.position.z=-118*offen;
 m.riegel.rotation.x=.49*welle(u,.045,.118,.813,.88);
 h.visible=!!entnahme||u>=.436&&u<.82;
 if(!h.visible)return;
 kopf.visible=!entnahme||!r.spent;
 markieren(ringe,kopf.visible?(entnahme?alt:r.load):null);
 if(entnahme){
  const lose=ramp(u,.232,.318),weg=ramp(u,.318,.425);
  h.position.set(-69*lose-185*weg,m.axis-22*lose-287*weg,-84-12*lose+28*weg);
  h.rotation.set(.42*weg,.3*lose+1.62*weg,.19*lose);
 }else{
  const hin=1-ramp(u,.436,.622),ein=ramp(u,.622,.7);
  h.position.set(-80*(1-ein)-77*hin,m.axis-206*hin,-99+7*hin+15*ein);
  h.rotation.set(-.34*hin,.25*hin,.57*hin);
 }
}
function pumpLaden(m,r,elapsed,zyklus){
 const {huelse:h,kopf,ringe}=m.neu;
 const zeit=elapsed-.25,folgt=r&&zeit>=0&&zeit<r.count*.5;
 const ende=r?zeit-r.count*.5:-1;
 const hub=Math.max(welle(zyklus,.077,.258,.286,.514),r?.wasEmpty?welle(ende,0,.13,.17,.32):0);
 m.griff.position.z=-181+51*hub;
 m.schloss.position.z=-76+43*hub;
 const u=folgt?(zeit%.5)*2:0;
 const alt=r?.swap&&r.old.length===3&&elapsed<.25;
 m.klappe.rotation.x=.7*welle(u,.43,.69,.89,1);
 h.visible=!!(folgt||alt);if(!h.visible)return;
 const ein=alt?1-ramp(elapsed,.04,.219):ramp(u,.018,.754);
 const laden=alt?0:ramp(u,.74,1);
 kopf.visible=true;markieren(ringe,alt?r.old[0]:r.load);
 h.position.set(-93*(1-ein),m.axis-48-122*(1-ein)+23*laden,-52+32*(1-ein)-54*laden);
 h.rotation.set(-.26*(1-ein)+.22*ein*(1-laden),-.39*(1-ein),.16);
}
function autoLaden(m,r,u,age,state){
 const weg=ramp(u,.173,.392),an=1-ramp(u,.413,.69);
 const ab=u<.69?weg:0;
 const {mag,ersatz}=m;
 mag.m.visible=u<.397||u>=.69;
 ersatz.m.visible=u>=.407&&u<.69;
 const vorher=!!r&&u<.69;
 const alt=vorher?r.old:state?.rounds||[];
 kastenLadung(mag,alt.length,alt[0]);
 if(ersatz.m.visible)kastenLadung(ersatz,r.count+(r.swap?0:r.old.length),r.load);
 for(const [kasten,weg] of [[mag.m,ab],[ersatz.m,an]]){
  const a=ramp(weg,.24,.99);
  kasten.position.set(-116*a,-57-84*weg-208*a,-65-51*a);
  kasten.rotation.set(.21*a,-.44*a,-.13*a);
 }
 const hub=Math.max(welle(age,0,.042,.064,.142),r?.wasEmpty?welle(u,.735,.823,.853,.912):0);
 m.schloss.position.z=-76+(m.k==='flamme'?12*welle(u,.09,.21,.69,.8):49*hub);
 if(m.duese)m.duese.visible=!!alt.length&&age<.18;
}

// Ausbau und Einsetzen benutzen denselben Schienenantrieb in Gegenrichtung.
// Die frühere Konfiguration gilt in der Simulation bis zur Verriegelung.
function montagemodell(a,g,view){
 const {install}=view;
 const kit=install&&(kitStufe(install.before)||kitStufe(install.after));
 if(!a.module&&!kit&&!a.kitMontage)return;
 a.kitMontage=!!kit;
 // Eine abgebrochene Bewegung hinterlässt nie einen versetzten Aufsatz.
 for(const teil of Object.values(a.supports)){
  teil.position.fromArray(teil.userData.sitz);teil.rotation.set(0,0,0);
 }
 if(a.module&&a.selector){a.selector.rotation.z=0;a.selector.position.y=-18}
 if(!install||install.before.support===install.after.support)return;
 const {phase,before,after}=install,alt=a.supports[before.support],neu=a.supports[after.support];
 const neueSchiene=kitStufe(after)&&before.gehaeuse!==after.gehaeuse&&!alt;
 const start=neueSchiene?.43:install.magPhase!=null?.34:0;
 const u=phase>.69?phase:.69*clamp((phase-start)/(.69-start));
 if(alt)alt.visible=neu?u<.35:u<.59;
 if(neu)neu.visible=u>(alt?.35:.03);
 const teil=alt?.visible?alt:neu?.visible?neu:null;
 if(!teil)return;
 const ab=teil===alt,key=ab?before.support:after.support;
 const weg=ab?ramp(u,.082,neu?.346:.59):1-ramp(u,alt?.357:.102,.69);
 const kurve=weg*weg;
 teil.position.x-=116*kurve;
 teil.position.y-=346*weg;
 teil.position.z-=42*kurve;
 teil.rotation.set(-.215*kurve,.29*kurve,-.12*kurve);
 return {teil,m:a.module?.[key],u};
}
export function unterPose(a,g,w,t,v){
 const {body}=a;
 const montage=montagemodell(a,g,v.view);
 if(montage)v.anbau=montage;
 const m=a.module?.[g.support];
 const teil=montage?montage.m:m;
 if(!teil)return;
 const state=m===teil?g.under:null;
 const r=w.reload?.kind==='under'&&m===teil?w.reload:null;
 const elapsed=r?t-r.start:0,u=r?ladephase(r,teil.k,elapsed):0;
 const s=w.switchUnder,wechsel=s?clamp((t-s.start)/s.duration):0;
 const aktiv=s?s.to?ramp(wechsel,.1,.88):1-ramp(wechsel,.1,.88):+!!state?.active;
 const schwenk=Math.sin(PI*wechsel),neigung=welle(u,0,.158,.814,1);
 const age=v.mostRecent?.under===teil.k?v.age:20;
 const pump=state?.pump!=null?t-state.pump:20;
 const sorte=state?.rounds[0],zeig=teil.k==='werfer'&&r?.spent&&u<.34?null:sorte;
 markieren(teil.marke,zeig);
 v.unten={teil,aktiv,schwenk,r,u,elapsed,pump};
 if(teil.k==='werfer')grLaden(teil,r,u);
 else{
  if(teil.k==='repetier')pumpLaden(teil,r,elapsed,pump);
  else autoLaden(teil,r,u,age,state);
  if(teil.k!=='flamme')auswerfen(teil,teil.k==='repetier'?pump-.203:age-.003,v.mostRecent?.load);
 }
 // Die Hauptoptik bleibt montiert. Im unteren Anschlag wird die Waffe
 // seitlich geführt und das Auge bleibt über der freien Zielachse.
 const sicht=aktiv*(1-v.loading)*(1-v.weight)*(1-v.view.drop);
 const ziel=sicht*v.aim;
 body.position.x+=87*ziel+19*schwenk;
 body.position.y-=sicht*(7+42*v.aim)+29*schwenk;
 body.position.z-=86*ziel+17*schwenk;
 body.rotation.y+=.102*ziel+.084*schwenk;
 body.rotation.z-=.22*sicht+.26*schwenk;
 body.rotation.x+=.061*ziel-.037*schwenk;
 if(a.selector){
  a.selector.rotation.z=.69*aktiv;
  a.selector.position.y=-18-4*aktiv;
 }
 if(!r)return;
 const {fit}=v.view,klein=1-fit;
 const einzeln=teil.k==='repetier',granate=teil.k==='werfer';
 const weg=einzeln?Math.max(0,elapsed-.25):0;
 const hub=weg>0&&weg<r.count*.5?Math.sin(2*PI*weg)**2:0;
 nn.set((granate?164:158)*fit,43+6*hub,-571-430*klein);
 body.position.lerp(nn,neigung);
 turn.setFromEuler(angles.set(.054+.026*hub,1.13-.18*klein,einzeln?-.79:granate?-.31:-.48,'YXZ'));
 body.quaternion.slerp(turn,neigung);
}
// Dieser Griff ist auch Start und Ende von Hauptwechsel und Inspektion.
// Erst danach darf ein aktiver Bedienweg die Hand übernehmen.
export function unterGriff(v,off,track){
 if(!v.unten||v.view.menu||v.view.install||v.view.strike)return false;
 const {teil:m,aktiv}=v.unten,griff=m.griff;
 track(off.g,griff,-12,-22,2,.08,.14,1.34);
 if(m.k==='automatik'||m.k==='flamme')track(off.g,griff,-5,-26,17,-.08,.09,.07,aktiv);
 else if(m.k==='repetier')track(off.g,griff,-9,-14,3,.019,.11,1.54,aktiv);
 else track(off.g,griff,-9,-27,12,.06,.16,1.51,aktiv);
 off.thumb.rotation.z-=.25*aktiv;
 off.finger.rotation.y+=.14*aktiv;
 return true;
}
export function unterHand(a,g,v,main,off,track){
 const {unten:n,view}=v;
 if(g.akimbo)return;
 if(view.install&&v.anbau){
  const {teil,m,u}=v.anbau;
  const z=m?-124:teil===a.supports.bipod?a.bipod[0].position.z:0;
  track(off.g,teil,m?-29:-8,m?-51:-34,z,.11,.39,m?1.22:.19,welle(u,.012,.091,.69,.879));
  return;
 }
 if(!n)return;
 const {teil:m,aktiv,schwenk,r,u,elapsed}=n;
 const hand=off.g,griff=m.griff;
 if(view.menu)return;
 if(v.reload||view.strike||view.install||v.weight)return;
 const pumpe=m.k==='repetier',automatik=m.k==='automatik'||m.k==='flamme';
 if(schwenk){
  track(hand,m.g,-61,-122,-113,.15,.31,.85,schwenk);
  track(hand,a.selector,-17,1,8,.23,.35,.63,schwenk**5);
  main.finger.rotation.y-=.64*schwenk;
 }
 if(!r)return;
 const druck=welle(u,.015,.111,.855,.99);
 main.finger.rotation.y-=.57*druck;
 if(pumpe){
  const t=elapsed-.25;
  const geladen=t>=r.count*.5;
  const anfang=r.swap&&r.old.length===3;
  const ab=anfang?welle(elapsed,.015,.04,.218,.25):0;
  const ein=t>=0&&!geladen?welle(t%.5,0,.062,.432,.5):0;
  const schub=welle(elapsed,.015,.23,.25+r.count*.5,r.duration-.014);
  track(hand,m.g,-66,-106,-32,.16,.16,.61,schub);
  track(hand,m.neu.huelse,1,-38,20,.23,.16,.49,Math.max(ein,ab));
  off.thumb.rotation.x-=.34*ein;
 }else if(automatik){
  const k=u<.402||u>=.69?m.mag.m:m.ersatz.m;
  track(hand,k,-12,-79,19,.07,.37,.59,welle(u,.029,.164,.695,.797));
  if(r.wasEmpty)track(hand,m.schloss,-18,-14,9,.09,.26,.75,welle(u,.714,.798,.895,.966));
 }else{
  const raus=!!r.old.length||r.spent;
  const greifen=welle(u,.015,.103,.119,.22);
  const offen=welle(u,.097,.191,.246,.32);
  const greifenAlt=raus?welle(u,.214,.257,r.spent?.31:.39,r.spent?.34:.43):0;
  const greifenNeu=welle(u,.402,.477,.708,.762);
  const zu=welle(u,.709,.766,.841,.915);
  track(hand,m.riegel,-12,-14,0,.13,.25,.63,greifen);
  track(hand,griff,-21,-19,31,.03,.24,1.15,Math.max(offen,zu));
  if(greifenAlt||greifenNeu)track(hand,m.neu.huelse,-5,-39,24,.13,.29,.44,Math.max(greifenAlt,greifenNeu));
  track(hand,m.riegel,-12,-16,-3,.1,.21,.8,welle(u,.821,.852,.875,.929));
  off.thumb.rotation.x-=.41*Math.max(greifenAlt,greifenNeu);
 }
}
