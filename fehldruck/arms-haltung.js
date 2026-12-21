// Die Rahmenbewegung wird vor dem Festlegen der Hände ausgewertet.
// Weltzeit bewegt die Mechanik. Nur die Präsentation benutzt die Menüuhr.
const T=globalThis.THREE;
const nn=new T.Vector3(),pivot=new T.Vector3(),angles=new T.Euler(),turn=new T.Quaternion();
const clamp=v=>Math.max(0,Math.min(1,v));
const ramp=(v,a,b)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
const pulse=(v,a,b,c,d)=>ramp(v,a,b)*(1-ramp(v,c,d));
const hinten={pistol:43,compact:39,revolver:54,mp:166,mp5:218,uzi:72,akm:284,sg550:281,
  rifle:264,m82:306,bow:267,carbine:287,lever:265,pump:264,lmg:265,double:279,rocket:418,gl:271};
export function seitenlage(a,g,view,front){
 const {menu,install,ratio,fov}=view;
 if(!menu&&!install)return;
 const {body,side}=a,mirror=view.left?-1:1;
 const blend=menu?ramp(menu.time,0,.256):1-ramp(install.phase,.12,1);
 if(!blend)return;
 const paar=g.akimbo,z=hinten[g.id]||50,l=front+z;
 const radius=(front-z)*.5;
 const schmal=ratio<.91,bildweite=schmal?(paar?.704:.825):ratio>2?.495:.56;
 const scale=Math.tan(fov*Math.PI/360),width=scale*ratio;
 const tiefe=Math.max(l*.923/(2*width*bildweite),.5*l*.283+(paar?410:g.id==='uzi'?332:276)/scale*.645);
 const d=tiefe+l*.078;
 // Eine leichte Verkürzung gibt dem Gehäuse in der Seitenansicht Tiefe.
 // Auch die kurze Version bleibt mit langem Dämpfer vollständig im Bild.
 // Die obere Hand bleibt auf ihrer Körperseite. Sonst verdeckt der rechte
 // Unterarm im gespiegelten Hochformat die zweite Waffe.
 const oben=side===mirror;
 const ang=1.305-(schmal?.09:0),versatz=paar?(oben?1:-1)*(schmal?.075:.118):0;
 turn.setFromEuler(angles.set(.175,mirror*ang,mirror*-.083,'YXZ'));
 pivot.set(0,-13,-radius).applyQuaternion(turn);
 const centre=(schmal?.12:g.id==='uzi'?.105:.032)+(menu?.shift||0);
 nn.set((-.046*mirror+(paar?side*(schmal?.088:.114):0))*width*d,
   (centre+versatz*2.2)*d*scale,-d*(paar&&(schmal||view.left?oben:!oben)?1.064:1)).sub(pivot);
 body.position.lerp(nn,blend);
 body.quaternion.slerp(turn,blend);
 if(g.id==='mp'&&a.stock&&a.compact?.visible)a.stock.visible=false;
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
  return {hand:'L',u:hand==='L'?u:0,prog:u,r:hand==='L'?{initial:0,initialLeft:0,empty:true,fromCase:true}:null};
 }
 if(!r)return {hand:null,u:0,r:null,prog:0};
 const prog=clamp((t-r.start)/r.duration),n=r.hands?.length||1;
 const k=Math.min(n-1,Math.floor(prog*n));
 const active=r.hands?.[k]||'R';
 let u=prog*n-k;
 if(active!==hand)return {hand:active,u:0,prog,part:prog*n-k,r:null};
 const lock=({uzi:.655,akm:.72,m82:.68})[g.id]??.69;
 const out=({uzi:.29,akm:.36,m82:.345})[g.id]??.32;
 if(lock!==.69){
  u=u<out?u/out*.32:u<=lock?.32+(u-out)/(lock-out)*.37:.69+(u-lock)/(1-lock)*.31;
 }
 return {hand:active,u,prog,part:prog*n-k,r};
}
export function ausgabePose(a,g,w,t,v){
 const {id,body}=a,{age,rp,weight,u,loading,reload,view,aim}=v;
 const probe=weight*pulse(u,.22,.402,.642,.79),empty=reload&&!(a.side<0?reload.initialLeft:reload.initial);
 if(id==='mp5'){
  const cock=v.cock=Math.max(empty?pulse(rp,.095,.18,.812,.854):0,probe*.63);
  a.charger.position.z=72*cock;a.charger.rotation.z=empty?-.55*pulse(rp,.172,.216,.782,.831):0;
  body.rotation.z+=.173*cock;body.rotation.y+=.13*loading;
  body.position.z-=67*loading;
 }else if(id==='uzi'){
  body.rotation.z+=.29*loading;body.position.x+=a.side*34*loading;
  body.position.z-=32*loading;
  a.slide.position.z+=12*probe;
 }else if(id==='akm'){
  // Der vordere Haken greift beim Eindrehen zuerst. Der Magazinboden
  // beschreibt einen Bogen um die Kante der Aufnahme.
  const lift=pulse(rp,.154,.331,.414,.53);
  const seat=pulse(rp,.43,.54,.612,.69);
  const aussen=reload?.initial&&!reload.fast;
  const old=a.mag,next=a.spare;
  old.rotation.x+=.55*lift;old.position.z-=53*lift;
  next.rotation.x+=.66*seat;next.position.z-=37*seat;
  if(aussen)next.rotation.z+=.08*seat;
  body.rotation.y+=.197*loading;body.rotation.z-=.16*loading;body.position.z-=59*loading;
  a.slide.position.z+=26*probe;
 }else if(id==='sg550'){
  body.rotation.z+=.089*loading;body.position.z-=53*loading;
  a.slide.position.z+=19*probe;
 }else if(id==='m82'){
  const back=pulse(age,0,.053,.083,.242);
  a.returning.position.z=54*back;
  a.flash.position.z+=54*back;
  const hub=121*pulse(age,.016,.087,.112,.267);
  const fang=empty?110*(1-ramp(rp,.857,.933)):!g.mag?110*ramp(age,.016,.087):0;
  a.slide.position.z=Math.max(hub,fang,empty?121*pulse(rp,.738,.809,.857,.933):0);
  a.knob.rotation.y=.56*probe+.83*(w.optic||0);
  body.rotation.z-=.092*loading;
  body.position.z-=149*loading;body.position.y-=34*loading;
  for(const [i,foot] of a.bipod.entries()){
   foot.rotation.x=-1.21*(w.brace||0);foot.rotation.y=(i?.35:-.35)*(w.brace||0);
  }
 }else if(id==='gl'){
  const open=Math.max(pulse(rp,.08,.211,.702,.859),probe);
  a.hinge.rotation.x=-.85*open;a.release.rotation.y=.74*open;
  const flight=ramp(rp,.241,.389);
  a.spent.visible=!!reload&&rp>.016&&rp<.393;
  a.spent.position.set(-24*flight,35+43*flight-108*flight*flight,17+153*flight);
  a.spent.rotation.x=1.4*flight;
  const load=1-ramp(rp,.412,.67);
  a.payload.visible=!!g.mag||!!reload&&rp>.341;
  const fresh=reload?load:0;
  a.payload.position.set(-126*fresh,35+9*fresh,7+112*fresh);
  a.payload.rotation.x=-.51*fresh;
  body.position.z-=113*loading;body.rotation.z-=.347*loading;body.rotation.y+=.37*loading;
 }else if(id==='rocket'){
  const tilt=Math.max(probe,pulse(rp,.052,.246,.808,.927));
  body.position.y-=121*loading;body.position.z-=176*tilt;
  body.rotation.y+=.67*loading;body.rotation.z-=.589*tilt;
  a.hatch.rotation.x=-1.336*tilt;
  const rise=1-ramp(rp,.52,.74),stow=1-ramp(rp,.25,.5);
  a.payload.visible=!!g.mag||!!reload&&rp>.24;
  a.payload.position.set(reload?-192*rise-154*stow:0,25+(reload?102*rise-356*stow:0),179-(reload?78*rise:0));
  a.payload.rotation.x=reload?.34*rise:0;
 }else if(id==='taser'){
  const out=rp<.455,retreat=out?ramp(rp,.193,.439):1-ramp(rp,.462,.69);
  const pull=Math.max(probe*.31,retreat);
  body.rotation.y+=loading*.61;body.position.z-=57*loading;
  a.payload.position.set(-108*pull,8-82*pull,-139-88*pull);
  a.payload.rotation.y=-.41*pull;
  a.payload.visible=rp<.395||rp>.455;
  a.probe.visible=!!g.mag||!!reload&&!out;
  a.charge.visible=!!g.mag;
 }
 if(['mp5','uzi','sg550','akm','m82','rocket','gl'].includes(id)){
  const mass=({mp5:.65,uzi:.4,akm:.83,sg550:.91,m82:1.35,rocket:1.26,gl:.78})[id];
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
 if(view.install&&a.side>0){
  const p=view.install.phase,before=w.install.before,after=w.install.after;
  if(a.optik&&before.optic!==after.optic){
   a.optik.position.y=41*(1-ramp(p,.212,.682));a.optik.rotation.z=.23*(1-ramp(p,.22,.64));
  }
  if(a.laser&&before.laser!==after.laser){
   a.laser.rotation.x=-.32*pulse(p,.032,.245,.36,.604);
  }
 }
}
export function ausgabeHands(a,g,v,main,off,track){
 const {id}=a,{rp,weight,u,loading,view,probe,reload}=v;
 const probeGriff=weight*pulse(u,.182,.36,.61,.772);
 if(id==='mp5'){
  track(off.g,a.charger,-56,13,-218,.01,.28,1.1,Math.max(probeGriff,reload?.empty?Math.max(pulse(rp,.01,.11,.194,.252),pulse(rp,.69,.757,.854,.933)):0));
 }else if(id==='sg550'||id==='akm'||id==='m82'){
  const heben=reload?.empty?pulse(rp,.695,.781,.857,.958):0;
  track(off.g,a.slide,24,2,id==='m82'?-107:-98,.12,.56,.89,heben);
  track(off.g,id==='m82'?a.knob:a.mag,...(id==='m82'?[-17,-3,0]:[-19,-91,-17]),.12,.43,.86,probeGriff);
 }else if(id==='uzi'){
  track(off.g,a.mag,-15,-140,12,.09,.2,.36,probeGriff);
 }else if(id==='gl'){
  track(off.g,a.hinge,-26,3,-143,.06,.23,1.2,Math.max(loading,probeGriff));
  track(off.g,a.payload,-16,-29,10,.29,.25,.82,pulse(rp,.309,.43,.67,.784));
 }else if(id==='taser'||id==='rocket'){
  const range=id==='rocket';
  track(off.g,a.payload,range?-53:-19,range?-26:-18,11,.07,.28,1.09,Math.max(range?pulse(rp,.204,.336,.739,.815):pulse(rp,.085,.19,.692,.88),probeGriff));
  if(range)track(off.g,a.hatch,-32,-8,79,.21,.44,.88,Math.max(pulse(rp,.026,.13,.183,.302),pulse(rp,.728,.776,.911,.98)));
 }
 if(view.menu||view.install){
  const seq=view.install?.phase??0,now=view.install;
  const raised=view.menu?ramp(view.menu.time,.018,.238):1-ramp(seq,.57,.98);
  main.finger.rotation.y-=.8*raised;
  if(!g.akimbo){
   // Beim Präsentieren stützt der Handballen die Unterkante. Beim Einrasten
   // wandert der Daumen vom gewählten Beschlag zurück zum Vorderschaft.
   track(off.g,a.body,-25,-49,-Math.min(312,a.front*.593),.08,.35,1.41,raised);
   if(now){
    const {before,after}=now;
    const start=before.silencer!==after.silencer?'silencer':before.laser!==after.laser?'laser':before.optic!==after.optic?'optic':before.zoom!==after.zoom?'zoom':'fireMode';
    const end=before.optic!==after.optic?'optic':before.fireMode!==after.fireMode?'fireMode':start;
    const thump=pulse(seq,.018,.24,.46,.618),snap=pulse(seq,.36,.575,.699,.883);
    track(off.g,a.points[start],-19,-12,14,.11,.13,1.21+.22*Math.sin(seq*13),thump);
    track(off.g,a.points[end],-20,2,-4,.12,.19,.55,snap);
    off.thumb.rotation.y-=.56*snap;
   }
  }
 }
}
