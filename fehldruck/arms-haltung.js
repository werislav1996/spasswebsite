import {seitlichKlappbar} from './werkstatt-teile.js'
import {huelsenwechsel70} from './werkstatt-70.js'
import {sdLauf} from './werkstatt-sd.js'
import {imHeck} from './arms-rahmen.js'
import {visierTeil,visierSitz} from './arms-optik.js';
import {usasTrommel,istTrommel} from './ausruestung.js'
import {ladephase,wechselMarken,ladeindex,wechselzeit} from './arms-zeit.js';
import {schwerePose,schwereHand} from './arms-schwer.js';
import {flamePressure} from './weapons.js';
import {kastenHand} from './arms-work.js';
import {behalten,menge} from './arms-ladung.js';
import {halterVorrat} from './munition.js';
// Die Rahmenbewegung wird vor dem Festlegen der Hände ausgewertet.
// Weltzeit bewegt die Mechanik. Nur die Präsentation benutzt die Menüuhr.
const T=globalThis.THREE;
const nn=new T.Vector3(),pivot=new T.Vector3(),angles=new T.Euler(),turn=new T.Quaternion();
const clamp=v=>Math.max(0,Math.min(1,v));
const ramp=(v,a,b)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const pulse=(v,a,b,c,d)=>ramp(v,a,b)*(1-ramp(v,c,d));
const hinten={xm25:259,ksg:240,g11:244,rivet:277,shield:46,g18:38,b93:62,p90:211,vector:269,mp7:196,bizon:268,scar:321,aug:297,famas:350,g36c:281,vss:274,spas:318,aa12:294,m60:337,mg42:336,harpoon:273,eagle:64,sechser:267,rotation:267,bar:74,fern:309,flamer:159,pistol:43,compact:39,revolver:54,mp:166,mp5:218,uzi:247,akm:284,sg550:281,
  rifle:264,m82:306,bow:267,carbine:287,lever:265,pump:264,lmg:265,double:279,rocket:418,quad:330,gatling:99,gl:271};
export function seitenlage(a,g,view,front){
 const {menu,install,ratio,fov}=view;
 if(!menu&&!install)return;
 const {body,side}=a,mirror=view.left?-1:1;
 const blend=menu?ramp(menu.time,0,.256):1-ramp(install.phase,.12,1);
 if(!blend)return;
 if(a.guard){
  // Die Schutzplatte mit der linken Hand neben die Pistole drehen.
  // So sind Griff, Fenster und die separate Pistolenschiene sichtbar.
  front=536;
  a.guard.position.lerp(nn.set(-72,-19,-321),blend);
  turn.setFromEuler(angles.set(-.01,-1.49*mirror,-.061,'YXZ'));
  a.guard.quaternion.slerp(turn,blend);
  a.guard.updateMatrix();
  a.points.extra.position.set(0,g.extra==='guard'?-25:122,22).applyMatrix4(a.guard.matrix);
 }
 const paar=g.akimbo,trommel=istTrommel(g.magazine),kurz=g.geklappt||g.schaft==='none';
 const z=kurz?Math.max(a.schaftEnde||0,68):Math.max(a.schaftEnde||0,hinten[g.id]||50),l=front+z;
 const radius=(front-z)*.5;
 const schmal=ratio<.91,stuetzen=paar&&!kurz&&!trommel;
 const bildweite=schmal?(paar?(trommel?.50:stuetzen?.64:.704):.825):ratio>2?.495:.56;
 const scale=Math.tan(fov*Math.PI/360),width=scale*ratio;
 const einzel=g.id==='flamer'?446:g.id==='shield'?420:g.id==='uzi'||g.id==='rotation'?364:trommel&&['g18','b93','mp7'].includes(g.id)?351:286;
 // Untere Schaftkappe und Magazin liegen vor der Auswahlleiste.
 const tief=g.magazine==='stick'||g.magazine==='curve';
 const hoehe=tief?(paar?735:g.magazine==='stick'?545:451):
   paar?(trommel?606:g.magazine==='long'?490:stuetzen?480:426):einzel;
 const tiefe=Math.max(l*.923/(2*width*bildweite),.5*l*.283+hoehe/scale*.645);
 const d=tiefe+l*.078;
 // Eine leichte Verkürzung gibt dem Gehäuse in der Seitenansicht Tiefe.
 // Auch die kurze Version bleibt mit langem Dämpfer vollständig im Bild.
 // Die obere Hand bleibt auf ihrer Körperseite. Sonst verdeckt der rechte
 // Unterarm im gespiegelten Hochformat die zweite Waffe.
 const oben=side===mirror;
 const ang=1.305-(schmal?.09:0)-(trommel&&g.id==='g36c'?.31:0);
 const versatz=paar?(oben?1:-1)*(schmal?(trommel?.094:stuetzen?.067:.075):stuetzen?.11:.118):0;
 const seitlich=trommel?Math.max(schmal?.105:.171,Math.min(.253,(.4*l+26)/(width*d))):schmal?.088:.114;
 // Bei grossen Magazinen zeigen beide Griffrücken zur jeweiligen
 // Schulter. So kreuzt kein Unterarm die Sicht auf die untere Rolle.
 const blick=paar&&trommel?side:mirror;
 turn.setFromEuler(angles.set(.175,blick*ang,blick*-.083,'YXZ'));
 pivot.set(0,-13,-radius).applyQuaternion(turn);
 const centre=(tief?(paar?.307:.302):schmal?(stuetzen?.136:.12):g.id==='flamer'?.216:g.id==='uzi'||g.magazine==='long'||istTrommel(g.magazine)?.115:stuetzen?.095:.032)+(menu?.shift||0);
 nn.set((-.046*mirror+(paar?side*seitlich:0))*width*d,
   (centre+versatz*2.2+(paar&&trommel&&!oben&&!schmal?.175:0))*d*scale,-d*(paar&&(schmal||view.left?oben:!oben)?1.064:1)).sub(pivot);
 body.position.lerp(nn,blend);
 body.quaternion.slerp(turn,blend);
}
export function anker(a,camera,dest){
 for(const [key,p] of Object.entries(a.points)){
  nn.setFromMatrixPosition(p.matrixWorld).project(camera);
  const pos=dest[key]??={x:0,y:0};pos.x=.5+nn.x*.5;pos.y=.5-nn.y*.5;
 }
}
export function ladespur(w,g,t,hand){
 const a=w.install,r=w.reload;
 if(a?.loadLeft){
  const u=clamp((t-a.start)/a.duration);
  // Waffen mit festen Kammern kommen bereits bestückt aus dem Koffer.
  // Bis zur Buchung bleibt das zweite Exemplar unter dem Bildrand.
  if(['sw500','c96','cop357','lemat','rhino','shockwave','double'].includes(g.id)){
   return {hand:null,u:0,prog:u,r:null,ziehen:hand==='L'?1-ramp(u,.69,1):0};
  }
  return {hand:'L',u:hand==='L'?u:0,prog:u,elapsed:u*a.duration,
    r:hand==='L'?{initial:0,initialLeft:0,empty:true,fromCase:true,duration:a.duration,marks:[]}:null};
 }
 if(!r||r.kind==='under')return {hand:null,u:0,r:null,prog:0};
 const prog=clamp((t-r.start)/r.duration),n=r.hands?.length||1;
 const sekunden=t-r.start,wechsel=wechselzeit(r);
 const k=ladeindex(r,t);
 const active=r.hands?.[k]||'R',start=k*wechsel,dauer=r.dauern?.[k]??r.duration/n;
 const elapsed=Math.max(0,sekunden-start),part=clamp(elapsed/dauer);
 if(active!==hand)return {hand:active,u:0,prog,part,r:null};
 const u=ladephase(r,g.id,sekunden,hand,start,dauer);
 // Die Ladestreifen und Kammertrommeln werten die Marken in lokaler
 // Zeit aus. Die Spielaktion selbst bleibt beim Spulen unangetastet.
 if(r.hands&&['sw500','c96','lemat','cop357'].includes(g.id)){
  const marks=r.marks.filter(m=>(m[2]??'R')===hand).map(([zeit,...daten])=>[zeit-start,...daten]);
  const lokal={...r,duration:dauer,marks,hands:[hand]};
  if(hand==='L'&&g.id==='sw500'){
   lokal.order=r.leftOrder;
   lokal.chamber=r.leftChamber;
  }
  return {hand:active,u,prog,part,r:lokal,elapsed};
 }
 return {hand:active,u,prog,part,r,elapsed};
}
export function ausgabePose(a,g,w,t,v){
 const {id,body}=a,{age,rp,weight,u,loading,reload,view,aim}=v;
 const probe=weight*pulse(u,.22,.402,.642,.79),empty=reload&&!(a.side<0?reload.initialLeft:reload.initial);
 v.leer=empty;
 if(id==='eagle'){
  const last=!(a.side<0?g.left:g.mag),bolt=pulse(age,.005,.036,.054,.172);
  const slide=empty?1-ramp(rp,.822,.878):last&&!v.mostRecent?1:last?ramp(age,.005,.036):0;
  a.slide.position.z=Math.max(66*bolt,62*slide,18*probe);
  a.dog.rotation.x=-.53*pulse(age,.008,.032,.075,.166);
  body.rotation.z+=a.side*(.18*pulse(age,.002,.057,.112,.386)*view.amount-.1*loading);
  body.position.z-=63*loading;
 }else if(id==='sechser'){
  const {elapsed,mostRecent}=v;
  const offen=v.offen=reload?pulse(elapsed,.075,.26,reload.duration-.32,reload.duration-.14):probe;
  const stufe=Math.PI/3,position=g.chamber,vorher=mostRecent?.fromChamber??(position+5)%6;
  const weiter=(position+6-vorher)%6;
  a.release.rotation.y=.71*offen;
  a.swingArm.rotation.z=2.041*offen;
  a.trommel.position.x=28+55*offen;
  a.trommel.rotation.z=(position-weiter*(1-ramp(age,.058,.153)))*stufe+.29*probe;
  if(a.wechselmarke)a.wechselmarke.rotation.z=-position*stufe;
  if(g.extra==='spare'){
   const punkt=a.points.extra;
   punkt.position.set(0,88,77).applyQuaternion(a.wechselmarke.quaternion)
    .applyQuaternion(a.trommel.quaternion).add(a.trommel.position)
    .applyQuaternion(a.swingArm.quaternion).add(a.swingArm.position);
  }
  const auszug=pulse(elapsed,.317,.417,.421,.49);
  for(const [i,slot] of a.slots.entries()){
   const state=g.chambers[i];
   slot.shell.visible=state!=='empty';
   slot.live.visible=slot.mark.visible=state==='live';
   slot.shell.position.z=77+auszug*(state==='spent'?44:4);
  }
  // Ein bewusster Wechsel darf auch eine noch geladene Kammer ersetzen.
  // Die Hand folgt der nächsten nicht verbuchten Einsetzmarke.
  let k;
  if(reload?.marks)for(let i=reload.at;i<reload.marks.length;i++){
   if(reload.marks[i][1]==='shell'){k=reload.marks[i];break;}
  }
  const ladung=a.wurf;ladung.visible=false;v.greift=0;
  if(k){
   const j=k[3];
   const seit=elapsed-k[0],bringen=1-ramp(seit,-.48,-.187),schieben=1-ramp(seit,-.21,0);
   const ort=a.slots[j].p.position;
   if(g.chambers[j]==='live'&&seit>=-.48&&seit<0){
    a.slots[j].shell.visible=a.slots[j].mark.visible=false;
   }
   ladung.visible=seit>=-.48&&seit<0;
   ladung.position.set(ort.x-88*bringen,ort.y-147*bringen,37+124*schieben);
   ladung.rotation.x=-bringen*.6;
   v.greift=pulse(seit,-.48,-.36,-.052,0);
  }
  body.rotation.y+=.4*loading;body.rotation.z-=.46*loading;
  body.position.y+=58*loading;body.position.z-=104*loading;
 }else if(id==='rotation'){
  const gross=usasTrommel(g.magazine),schub=pulse(age,0,.029,.05,.121);
  const offen=empty?1-ramp(rp,.808,.873):g.mag?0:ramp(age,.005,.031);
  a.slide.position.z=Math.max(schub*77,offen*72,24*probe);
  body.position.z-=(gross?121:84)*loading;body.rotation.y+=.227*loading;
  if(gross)body.rotation.z-=.24*loading;
 }else if(id==='mp5'){
  const cock=v.cock=Math.max(empty?pulse(rp,.095,.18,.812,.854):0,probe*.63);
  a.charger.position.z=72*cock;a.charger.rotation.z=empty?-.55*pulse(rp,.172,.216,.782,.831):0;
  // Der Hebel öffnet den Verschluss und bleibt bis zum Abschlagen oben.
  if(empty)a.slide.position.z=45*cock;
  body.rotation.z+=.173*cock;body.rotation.y+=.13*loading;
  body.position.z-=67*loading;
 }else if(id==='uzi'){
  body.rotation.z+=.29*loading;body.position.x+=a.side*34*loading;
  body.position.z-=32*loading;
  // Der obere Griff wird erst nach dem Einsetzen zurückgezogen.
  if(empty)a.slide.position.z=49*pulse(rp,.727,.796,.82,.885);
  a.slide.position.z+=12*probe;
 }else if(id==='akm'){
  // Der vordere Haken greift beim Eindrehen zuerst. Der Magazinboden
  // beschreibt einen Bogen um die Kante der Aufnahme.
  const drum=istTrommel(g.magazine);
  const lift=drum?.24*pulse(rp,.154,.24,.293,.387):pulse(rp,.154,.331,.414,.53);
  const seat=drum?.24*pulse(rp,.409,.54,.612,.69):pulse(rp,.43,.54,.612,.69);
  const aussen=reload?.initial&&!reload.fast;
  const old=a.mag,next=a.spare;
  // Am Heck sitzt der Haken nah am Handgelenk. Die Drehung beginnt
  // dort mit kürzerem Hebel, besonders mit zwei Kästen in der Hand.
  const hebel=imHeck(id,g.gehaeuse)?.31:1;
  old.rotation.x+=.55*lift*hebel;old.position.z-=53*lift*hebel;
  next.rotation.x+=.66*seat*hebel;next.position.z-=37*seat*hebel;
  if(aussen)next.rotation.z+=.08*seat;
  body.rotation.y+=.197*loading;body.rotation.z-=.16*loading;body.position.z-=59*loading;
  if(empty)a.slide.position.z=67*pulse(rp,.748,.823,.85,.934);
  a.slide.position.z+=26*probe;
 }else if(id==='sg550'){
  const sitz=pulse(rp,.614,.69,.701,.776);
  body.rotation.z+=.089*loading-.041*sitz;body.position.z-=53*loading;
  body.position.y+=10*sitz;
  a.slide.position.z+=19*probe;
 }else if(id==='m82'){
  const back=pulse(age,0,.053,.083,.242);
  // Puffer und Schulter folgen dem Lauf zeitversetzt, nur am Vordergrundmodell.
  body.position.z+=view.amount*v.free*(17*pulse(age,.025,.119,.132,.333)-6*pulse(age,.21,.337,.36,.55));
  a.returning.position.z=54*back;
  a.flash.position.z+=54*back;
  if(a.can.visible)a.can.position.z+=54*back;
  if(a.plume.visible)a.plume.position.z+=54*back;
  if(a.hot.visible)a.hot.position.z+=54*back;
  const hub=121*pulse(age,.016,.087,.112,.267);
  const fang=empty?110*(1-ramp(rp,.857,.933)):!g.mag?110*ramp(age,.016,.087):0;
  a.slide.position.z=Math.max(hub,fang,empty?121*pulse(rp,.738,.809,.857,.933):0);
  a.knob.rotation.y=.56*probe+.83*(w.optic||0);
  body.rotation.z-=.092*loading;
  body.position.z-=149*loading;body.position.y-=34*loading;

 }else if(id==='fern'){
  const auf=pulse(age,.129,.33,.93,1.17);
  body.position.z-=125*loading+92*auf;
  body.position.y-=34*loading+74*auf;
  body.rotation.y+=.095*loading+.129*auf;
  body.rotation.z-=.054*loading+.144*auf;
  a.knob.rotation.y=.73*probe+.97*(w.optic||0);
 }else if(id==='flamer'){
  const active=Number.isFinite(w.ignite)&&!view.menu&&!reload&&g.mag>=(g.alt?2:1);
  const pressure=active?flamePressure(w,t):0;
  const hold=reload?pulse(rp,.12,.216,.69,.85):0;
  a.coupling.rotation.y=1.21*hold+.37*probe;
  a.needle.rotation.z=(g.mag/v.cap-.5)*4.09+pressure*(.14+.044*Math.sin(t*34));
  a.nozzle.rotation.z=(g.alt?.56:0)+.12*probe;
  a.pilot.visible=active;
  a.pilot.scale.setScalar(.41+pressure*(.63+.18*Math.sin(t*41)));
  body.position.z+=pressure*view.amount*(4.8+1.1*Math.sin(t*36));
  body.rotation.x-=.012*view.amount*pressure;
  body.position.z-=127*loading+26*probe;
  body.position.y-=27*loading;
  body.rotation.z-=.236*loading;
  body.rotation.y+=.443*loading;
 }else if(id==='gl'){
  const open=Math.max(pulse(rp,.08,.211,.702,.859),probe);
  a.hinge.rotation.x=-.85*open;a.release.rotation.y=.74*open;
  // Bei «eject» löscht processReload g.spent und übergibt genau eine
  // Hülse an fx.js. Eine intakte Patrone wird stattdessen entnommen.
  const flight=ramp(rp,.198,.27);
  a.spent.visible=!!g.spent&&open>0;
  a.spent.position.set(0,35,17+64*flight);
  const alt=reload?.initial>0&&rp<.34;
  a.payload.visible=reload?alt||rp>.341:!!g.mag;
  const fresh=alt?ramp(rp,.19,.34):reload?1-ramp(rp,.412,.67):0;
  a.payload.position.set(-126*fresh,35+9*fresh,7+112*fresh);
  a.payload.rotation.x=-.51*fresh;
  body.position.z-=113*loading;body.rotation.z-=.347*loading;body.rotation.y+=.37*loading;
 }else if(id==='rocket'||id==='quad'||id==='gatling'){
  schwerePose(a,g,v);
 }else if(id==='taser'){
  const out=rp<.455,retreat=out?ramp(rp,.193,.439):1-ramp(rp,.462,.69);
  const pull=Math.max(probe*.31,retreat);
  body.rotation.y+=loading*.61;body.position.z-=57*loading;
  a.payload.position.set(-108*pull,8-82*pull,-139-88*pull);
  a.payload.rotation.y=-.41*pull;
  const abwurf=reload?.fast||!reload?.initial;
  a.payload.visible=rp<(abwurf?.32:.395)||rp>.455;
  a.probe.visible=!!g.mag||!!reload&&!out;
  a.charge.visible=!!g.mag;
 }
 if(['mp5','uzi','sg550','akm','m82','fern','flamer','rocket','quad','gatling','gl','sechser','rotation'].includes(id)){
  const mass=({quad:1.43,gatling:1.59,mp5:.65,uzi:.4,akm:.83,sg550:.91,m82:1.35,fern:1.28,flamer:g.magazine==='long'?1.3:1.07,rocket:1.26,gl:.78,sechser:1.17,rotation:1.13})[id];
  const sway=mass*(view.amount*.73+.27);
  body.position.z-=sway*view.run*63;
  body.rotation.y+=a.side*sway*.065*view.run;
  body.rotation.x-=sway*view.drop*.13;
  body.position.y-=sway*view.run*33;
  if(id==='rocket'){
   // Den Schulterpuffer neben dem Kopf führen.
   body.position.x+=34*(1-aim);body.position.z-=72+75*(1-aim);
  }
 }
 if(a.selector&&['mp5','sg550'].includes(id)){
  a.selector.rotation.x+=g.fireMode==='single'?.58:0;
 }
 if(a.rack&&reload&&g.magazine!=='cassette'&&a.extras[g.extra]?.visible)entnehmen(a,g,v);
 if(view.install){
  const p=view.install.phase,before=w.install.before,after=w.install.after;
  if(a.optik&&before.optic!==after.optic&&p<.69){
   // Das alte Visier wird erst angehoben und zur Seite genommen.
   // Bis zur Verriegelung hat das neue Glas noch kein Leuchtbild.
   const aus=before.optic!=='iron',ein=after.optic!=='iron',tausch=aus&&ein;
   const ab=aus&&(!tausch||p<.405);
   const pfad=ab?ramp(p,.108,tausch?.403:.618):1-ramp(p,tausch?.405:.178,.69);
   const werk=visierTeil(a,ab?before.optic:after.optic);
   if(werk){
    if(!ab){
     for(const glas of Object.values(a.sights))if(glas.g)glas.g.visible=glas===werk;
     if(werk.lens)werk.lens.material.uniforms.lit.value=0;
    }
    if(pfad===1)werk.g.visible=false;
    const seitlich=pfad*pfad,sitz=visierSitz(a,werk);
    sitz.position.x=-143*seitlich;
    sitz.position.y=94*pfad;
    sitz.rotation.z=.48*seitlich;
    a.points.optic.position.x=sitz.position.x;
    a.points.optic.position.y=werk.y+sitz.position.y;
   }
  }
  if(a.laser&&before.laser!==after.laser){
   a.laser.rotation.x=-.32*pulse(p,.032,.245,.36,.604);
  }
 }
}
// Zeitpunkt der Übergabe, Ende des Herausziehens und axialer Abstand
// zwischen Patronenmitte und Ursprung des beweglichen Modells.
const griffweg={flare:[.355,.497,-39],double:[.36,.524,27],taser:[.455,.581,0],bow:[.76,.92,-345]};
const ort=new T.Vector3(),weg=new T.Vector3();
function entnehmen(a,g,v){
 const {rp,reload}=v,[start,ende,mitte]=griffweg[a.id],u=v.drawTime??rp;
 // Das Magazin wird erst an der Lademarke geändert. Im Bild wandert
 // dieselbe Patrone bereits vorher vom Halter in die Hand.
 const doppelt=a.id==='double';
 if(doppelt&&rp>=wechselMarken(a.id).lock)return; // Ab hier zählt schon die neue Belegung.
 const startCount=behalten(reload,a.side<0),anfang=doppelt?halterVorrat(g):menge(g)+Math.max(0,g.mag-reload.initial);
 const n=Math.min(anfang,a.rack.length),take=Math.min(n,v.cap-startCount);
 if(!take||rp>=.93)return;
 const bei=n-take;
 v.halter=a.rack[bei];
 v.griff=pulse(u,start-.107,start-.021,start+.009,ende);
 if(u<=start)return;
 for(let i=bei;i<n;i++)a.rack[i].visible=false;
 if(u>=ende)return;
 const k=ramp(u,start,ende),bogen=Math.sin(k*Math.PI);
 for(let i=0;i<take;i++){
  const quelle=a.rack[bei+i];
  const ladung=a.incoming?.[startCount+i]||a.payload||a.signalRound||a.arrow;
  if(!ladung.visible)continue;
  quelle.getWorldPosition(ort);
  ladung.parent.worldToLocal(ort);
  if(a.id==='double'||a.id==='flare'){
   const scharnier=(a.break||a.hinge).rotation.x;
   ladung.rotation.x+=(Math.PI/2-scharnier-ladung.rotation.x)*(1-k);
  }
  ort.add(weg.set(0,0,-mitte).applyQuaternion(ladung.quaternion));
  ladung.position.lerp(ort,1-k);
  ladung.position.x-=bogen*38;ladung.position.y+=bogen*47;
 }
}
export function ausgabeHands(a,g,v,main,off,track){
 const {id}=a,{rp,weight,u,loading,view,probe,reload}=v;
 const probeGriff=weight*pulse(u,.182,.36,.61,.772);
 if(id==='sechser'){
  // Auf der Unterseite abstützen. Die Hand folgt dem Schwenkarm,
  // während die Kammern unter den Fingern weiterdrehen.
  pivot.copy(a.trommel.position).applyQuaternion(a.swingArm.quaternion).add(a.swingArm.position);
  track(off.g,a.body,pivot.x-51,pivot.y-73,pivot.z+5,.35,.36,.93,v.offen);
  track(off.g,a.wurf,-26,-19,32,.46,.08,.57,v.greift);
  track(off.g,a.release,-12,-15,-39,.18,.13,1.32,Math.max(pulse(v.elapsed,0,.162,.178,.309),reload?pulse(v.elapsed,reload.duration-.36,reload.duration-.226,reload.duration-.179,reload.duration):0));
 }else if(id==='rotation'){
  const [x,y,z]=a.magHold;
  track(off.g,a.mag,x,y,z,.27,.47,1.17,probeGriff);
  if(v.leer)track(off.g,a.slide,53,0,-122,.14,.41,1.02,pulse(rp,.712,.784,.866,.969));
 }else if(id==='mp5'){
  track(off.g,a.charger,-56,13,a.hebelZ,.01,.28,1.1,Math.max(probeGriff,v.leer?Math.max(pulse(rp,.01,.09,.194,.271),pulse(rp,.69,.757,.854,.957)):0));
 }else if(id==='sg550'||id==='akm'||id==='m82'){
  const heben=v.leer?pulse(rp,.696,.776,id==='sg550'?.87:.914,.995):0;
  track(off.g,a.kammergriff,18,-8,5,.12,.56,.89,heben);
  track(off.g,id==='m82'&&a.scope.visible?a.knob:a.mag,...(id==='m82'&&a.scope.visible?[-17,-3,0]:[-19,-91,-17]),.12,.43,.86,probeGriff);
 }else if(id==='uzi'){
  track(off.g,a.mag,...a.magHold,.09,.2,.36,probeGriff);
  if(v.leer)track(off.g,a.slide,-12*a.side,37,-57,.16,.23,1.43,pulse(rp,.68,.762,.871,.981));
 }else if(id==='flamer'){
  const [x,y,z]=a.magHold;
  // Nicht vor der Verriegelung zum inzwischen abgesenkten alten Tank greifen.
  const ziel=rp<.39||rp>=.69?a.mag:a.spare;
  const frei=ramp(rp,.366,.39)*(1-ramp(rp,.39,.413));
  track(off.g,ziel,x,y,z,.19,.47,.98,Math.max(probeGriff,pulse(rp,.06,.17,.747,.844)));
  off.finger.rotation.x+=.46*frei;
  track(off.g,a.coupling,-44,-6,-3,.19,.14,.69,Math.max(pulse(rp,.026,.083,.154,.206),pulse(rp,.733,.825,.889,.992)));
 }else if(id==='gl'){
  track(off.g,a.hinge,-26,3,-143,.06,.23,1.2,Math.max(loading,probeGriff));
  const greifen=reload?.initial?pulse(rp,.118,.193,.67,.784):pulse(rp,.309,.43,.67,.784);
  track(off.g,a.payload,-16,-29,10,.29,.25,.82,greifen);
 }else if(id==='taser'){
  track(off.g,a.payload,-19,-18,11,.07,.28,1.09,Math.max(pulse(rp,.085,.19,.692,.88),probeGriff));
 }else if(id==='quad'||id==='rocket'||id==='gatling'){
  schwereHand(a,v,off,track);
 }
 if(v.griff)track(off.g,v.halter,-24,-11,3,.19,.26,.61,v.griff);
 if(id==='double'&&reload&&!reload.fromCase&&!g.akimbo){
  // Nach der Übergabe bleiben Daumen und Zeigefinger am ersten
  // Hülsenrand. Vor dem Schliessen Platz für die Laufbrille lassen.
  const erste=a.incoming[behalten(reload)?1:0];
  const zug=pulse(rp,v.halter?.36:.31,v.halter?.39:.36,.558,.666);
  if(zug)track(off.g,erste,-24,-17,28,.48,-.58,-.29,zug);
 }
 if(view.menu||view.install){
  const seq=view.install?.phase??0,now=view.install;
  const raised=view.menu?ramp(view.menu.time,.018,.238):1-ramp(seq,.57,.98);
  main.finger.rotation.y-=.8*raised;
  if(view.menu&&!g.akimbo&&id!=='bar'&&id!=='shield'){
   // Beim Vorzeigen lockert sich die Haupthand am Griffende. Die Schale
   // bleibt frei, der Daumen liegt weiterhin an der hinteren Fase.
   const kurz=istTrommel(g.magazine)&&['g18','b93','mp7'].includes(id);
   track(main.g,a.body,-2,kurz?-78:-98,kurz?13:22,-.21,.09,-.06,raised);
   main.finger.rotation.y+=.58*raised;
   main.finger.rotation.x-=.45*raised;
   main.thumb.rotation.z+=.12*raised;
  }
  if(!g.akimbo){
   // Beim Präsentieren stützt der Handballen die Unterkante. Beim Einrasten
   // wandert der Daumen vom gewählten Beschlag zurück zum Vorderschaft.
   if(view.menu&&(g.support==='fold'||g.support==='loop')&&a.supports[g.support]){
    const f=a.supports[g.support],abstand=g.support==='loop'?83:id==='aug'?119:103;
    track(off.g,f,-13,-abstand,4,.08,.13,1.45,raised);
   }else if(view.menu&&a.mag&&!['aug','famas','uzi'].includes(id)&&a.supports[g.support]&&a.magHold&&(a.module||a.hands[g.support])){
    // Zur Bemusterung wird die Waffe unter dem Magazin gehalten.
    // Schiene, Unterlauf und Verschluss bleiben auf ganzer Länge frei.
    const boden=istTrommel(g.magazine)?a.feeder[g.magazine].mag.userData.unten:null;
    const tiefe=boden?-boden[1]+7:Math.abs(a.magHold[1])*1.55+11;
    track(off.g,a.mag,(boden?.[0]??0)-9,-tiefe,12,.03,.14,1.47,raised);
   }else if(id==='nail'&&g.support==='guard'){
    // Die Nagelpistole am Magazinboden halten, damit der Handschutz sichtbar bleibt.
    track(off.g,a.body,-13,-165,-153,.03,.18,1.45,raised);
   }else track(off.g,a.body,-25,-49,-Math.min(312,(a.front+(a.frontDelta||0))*.593),.08,.35,1.41,raised);
   if(now){
    const {before,after}=now;
    const teile=['load','magazine','vorderschaft','barrel','muzzle','slide','carrier','laser','schaft','geklappt','support','grip','zubehoer','beschlag','detail','gehaeuse','extra','zoom','optic','fireMode'].filter(k=>before[k]!==after[k]);
    const start=teile[0]||'akimbo',end=teile.at(-1)||start;
    const thump=pulse(seq,.018,.24,.46,.618),snap=pulse(seq,.36,.575,.699,.883);
    track(off.g,a.points[start],-19,-12,14,.11,.13,1.21+.22*Math.sin(seq*13),thump);
    track(off.g,a.points[end],-20,2,-4,.12,.19,.55,snap);
    if(start==='geklappt'&&end===start){
     // Entriegeln am Gelenk, die bewegliche Kappe führen, loslassen.
     // Der Anker läuft auch bei verkürzter Schaftlänge bis ans Ende.
     const falt=after.schaft==='falt79',klappen=seitlichKlappbar(after.schaft);
     const weg=pulse(seq,.055,.187,.692,.853);
     const drehen=klappen?(after.geklappt?1:-1)*pulse(seq,.11,.373,.442,.69):0;
     const loesen=pulse(seq,.04,.102,.122,.261),fest=pulse(seq,.51,.67,.70,.8);
     const druck=falt?.31:after.schaft==='wire'?.23:klappen?.19:after.schaft==='draht'?.13:.09;
     track(off.g,a.points.schaft,klappen?-13:-4,-13,4,.18+druck*loesen,.22+.51*drehen,1.12-.22*drehen-druck*fest,weg);
     v.schaftgriff=weg;
    }
    if(a.magHinten&&before.magazine===after.magazine&&
       imHeck(id,before.gehaeuse)!==imHeck(id,after.gehaeuse))
     track(off.g,a.mag,...a.magHold,.18,.21,.67,pulse(seq,.03,.13,.79,.91));
    if(before.magazine!==after.magazine&&a.gurtrolle)kastenHand(a,off,track,seq);
    if(before.magazine!==after.magazine&&a.spare&&!a.gurtDeckel){
     const hold=a.holds[after.magazine],phase=now.magPhase??seq;
     const trommel=istTrommel(before.magazine)||istTrommel(after.magazine);
     if(trommel||id==='fg42'||id==='calico')track(off.g,a.mag,...a.holds[before.magazine],.21,.23,.69,pulse(phase,.01,.109,.301,.368));
     track(off.g,a.spare,...hold,.16,.21,.74,pulse(phase,trommel?.36:.26,.395,.64,now.magPhase!=null?.789:.69));
     if(now.magPhase==null)track(off.g,a.mag,...hold,.18,.21,.66,pulse(seq,.66,.692,.734,.85));
    }
    if(now.griffPhase!=null){
     const greifen=pulse(now.griffPhase,.016,.14,.76,.99);
     track(off.g,a.points.vorderschaft,12,-28,0,.08,.16,1.19,greifen);
    }
    if(huelsenwechsel70(now)||before.barrel!==after.barrel&&(sdLauf(before.barrel)||sdLauf(after.barrel))){
     track(off.g,a.points.barrel,-13,-14,12,.09,.18,1.13,pulse(seq,.06,.21,.74,.94))
    }else if(before.muzzle!==after.muzzle&&before.magazine===after.magazine&&a.aufsatz){
     const t=now.kopfPhase??seq;
     track(off.g,a.aufsatz,-16,-13,-24,.13,.14,1.04+.33*Math.sin(12*t),pulse(t,.01,.14,.83,.99));
    }
    if(v.schale81){
     const ab=after.gehaeuse==='none'
     const griff=ab?pulse(seq,.01,.15,.63,.70):pulse(seq,.17,.31,.69,.86)
     const legen=ab?ramp(seq,.17,.69):1-ramp(seq,.23,.67)
     track(off.g,a.points.gehaeuse,-16,-12,5,.15+.19*legen,.24,.93-.22*legen,griff)
    }
    if(now.probe81==='barrel'){
     const ab=after.barrel==='standard'
     const lang=Math.min(1,a.front/590)
     const drehen=(ab?1:-1)*pulse(seq,.08,.23,.51,.79)
     const weg=pulse(seq,.11,.25,.71,.92)
     track(off.g,a.points.barrel,-11-8*lang,-14,18+12*lang,.15,.09+.18*drehen,1.17+.63*drehen,weg)
    }
    off.thumb.rotation.y-=.56*snap;
   }
  }
 }
}
