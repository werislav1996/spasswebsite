import {nachsetzen66} from './arms-zufuhr66.js'
import {spannen104} from './arms-spirale104.js'
import {mp43Abstand} from './arms-punkte.js';
import {einzelhub} from './arms-zeit.js';
import {behalten,menge} from './arms-ladung.js';
import {halterVorrat} from './munition.js';
import {capacity} from './ausruestung.js';
// Von denselben Zeitmarken wie Nachladen, Hülsenauswurf und Schlag abgeleitet.
// Keine Delta-Akkumulatoren an den Teilen. Pause und Wiederaufnahme sind verlustfrei.
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
const cycle=(x,a,b)=>Math.sin(Math.PI*ease(x,a,b));
const fill=(part,n)=>{
  part.children[0].geometry.setDrawRange(0,n*part.userData.indices);
  part.visible=n>0;
};
export function workPose(a,g,w,t,v){
  const {age,elapsed,rp,loading,free,weight,u,reload,mostRecent,view,cap}=v;
  const {body,id}=a;
  const versatz=(id==='nail'||id==='rivet'||id==='calico')&&mostRecent&&!reload&&!view.install&&g.mag<cap?1-ease(age,.005,id==='calico'?.054:.083):0;
  if(versatz&&id!=='nail'){
    const teil=a.feeder[g.magazine];
    if(teil?.antrieb)nachsetzen66(teil.antrieb,teil.rounds,teil.mag.userData.rest,versatz);
  }
  const mode=w.mode?(t-w.mode.start)/w.mode.duration:0;
  const select=v.select=pulse(mode,0,.31,.63,1);
  if(a.selector){
    const toggle=w.mode?ease(mode,.27,.65):1;
    const position=g.alt?toggle:1-toggle;
    a.selector.rotation.x=-.38+.92*position;
    body.rotation.z+=.137*select;body.rotation.y+=.086*select;
  }
  v.probe=weight*pulse(u,.17,.34,.63,.777);
  switch(id){
  case 'double':{
    const open=v.open=Math.max(pulse(rp,.14,.292,.731,.839),g.akimbo?v.pruefen:weight*pulse(u,.24,.359,.641,.735));
    body.rotation.x+=(.051-.163*loading)*open;
    body.rotation.y+=a.side*.462*loading;
    body.rotation.z-=a.side*.18*loading;
    body.position.y+=22*open;
    body.position.z-=43*open;
    a.break.rotation.x=-.81*open;
    a.release.rotation.y=.63*Math.max(pulse(rp,.07,.153,.785,.896),g.akimbo?v.pruefen:weight*pulse(u,.193,.302,.618,.75));
    const load=pulse(rp,.368,.68,.68,.844),start=behalten(reload,a.side<0);
    for(let i=0;i<2;i++){
      const {shell,primer}=a.shells[i],fresh=a.incoming[i];
      shell.visible=i<g.mag+g.spent&&!(reload&&start<(a.side<0?reload.initialLeft:reload.initial)&&rp>=.32&&rp<.68);
      primer.visible=i>=g.mag;
      shell.position.z=35+(i>=g.mag?21:4)*open;
      fresh.visible=!!reload&&rp>.36&&rp<.68&&i>=start&&i<start+menge(g);
      fresh.position.set((i?16:-16)-a.side*76*(1-load),31+42*(1-load),-21+151*(1-load));
      fresh.rotation.x=.24*(1-load);
    }
    // Der Rauch steigt auch am aufgeklappten Lauf von der Lippe auf.
    if(open){
      const z=a.flash.position.z;
      const ort=a.flash.position.sub(a.break.position).applyQuaternion(a.break.quaternion).add(a.break.position);
      if(a.plume.visible){a.plume.position.z+=ort.z-z;a.plume.position.y+=ort.y-a.height;}
      if(a.hot.visible){a.hot.position.z+=ort.z-z;a.hot.position.y+=ort.y-a.height;}
    }
    const x=mp43Abstand(g.barrel);
    a.flash.position.x=mostRecent?.lauf===1||mostRecent?.last&&!mostRecent.alt?-x:x;
    if(a.plume.visible)a.plume.position.x=mostRecent?.alt?0:a.flash.position.x;
    if(a.hot.visible)a.hot.position.x=a.flash.position.x;
    a.secondFlash.visible=!!mostRecent?.alt&&a.flash.visible&&
      (!mostRecent.suppress||(mostRecent.linkeLadung??mostRecent.load)==='dragon');
    if(mostRecent?.suppress&&mostRecent.load!=='dragon')a.flash.visible=false;
    a.secondFlash.position.copy(a.flash.position);a.secondFlash.position.x=-x;
    a.secondFlash.rotation.z=a.flash.rotation.z+.78;a.secondFlash.scale.copy(a.flash.scale);
    break;
  }
  case 'lmg':{
    // Beim Umbau bleibt die Führung am Gehäuse. Der Kasten verschwindet
    // erst unter dem Bildrand, dann kommt die Trommel über dieselbe Hand.
    const wechsel=view.install,einbau=wechsel&&wechsel.before.magazine!==wechsel.after.magazine;
    const uhr=einbau?wechsel.phase:rp;
    const gewechselt=einbau&&uhr>=.389;
    const key=einbau?(gewechselt?wechsel.after:wechsel.before).magazine:g.magazine;
    const rolle=key==='drum',gross=key==='long';
    const lid=v.lid=Math.max(pulse(uhr,.115,.223,.672,.763),weight*pulse(u,.243,.333,.604,.714));
    a.lid.rotation.x=-1.276*lid;
    const remove=ease(uhr,.264,.385),fit=ease(uhr,.397,.543);
    const out=v.out=remove*(1-fit);
    a.gurtrolle.visible=rolle;a.kasten.visible=!rolle;
    a.binLabels.forEach((label,j)=>{label.visible=+gross===j;});
    a.bin.scale.set(gross?1.17:1,gross?1.35:1,1);
    a.bin.position.set(-62-76*out-(gross?8:0),-85-(einbau?352:213)*out-(gross?21:rolle?13:0),-125+83*out);
    a.bin.rotation.z=.27*out;
    a.bin.rotation.y=.41*out;
    const feed=v.feed=pulse(uhr,.195,.291,.555,.635);
    const fresh=reload&&rp>.389&&rp<.76;
    const max=einbau?capacity({id,magazine:key}):cap;
    const n=einbau?Math.min(max,wechsel.initial):fresh?Math.min(max,behalten(reload)+menge(g)):g.mag;
    if(rolle){
      // Die Minimi reicht dieselbe Aufhängung unter dem Bildrand weiter.
      // Die Rolle enthält eine sichtbare Patrone pro Glied.
      a.gurtrolle.userData.rest=n;
      fill(a.rollenStand,n);
      const restweg=!reload&&!einbau&&mostRecent&&n<max?1-ease(age,.003,.092):0;
      spannen104(a.rolle109,n,max,restweg);
    }
    else fill(a.links,n);
    a.points.magazine.position.set(rolle?-118:-103,rolle?-98:-85,-125);
    a.points.load.position.copy(a.points.magazine.position);
    const travel=1-ease(age,.012,.062);
    a.feed.position.x=-22-91*feed;
    a.feed.position.y=20+32*feed+13*weight*cycle(u,.38,.6);
    for(let i=0;i<a.belt.length;i++){
      const link=a.belt[i],k=i+travel;
      link.visible=i<n&&(!(reload||einbau)||uhr<.303||uhr>.54);
      link.position.set(-14.8*k+1.11*k*k,-1.43*k*k-12*cycle(age,.012,.085)*Math.sin(i*.55),0);
      link.rotation.z=.056*k*k;
    }
    const rack=v.rack=reload?.empty?pulse(rp,.806,.889,.907,.945):0;
    a.handle.position.z=74*rack+51*pulse(age,0,.02,.026,.06);
    body.position.y+=12*lid;body.rotation.y+=.131*lid;
    break;
  }
  case 'lever':{
    const span=(mostRecent?.alt?.425:.68)*(g.extra==='lever'?.864:1);
    const pump=v.pump=Math.max(pulse(age/span,.226,.484,.536,.795),weight*.19*pulse(u,.325,.418,.449,.554));
    v.hebelgriff=pulse(age/span,.11,.226,.795,.94);
    a.loop.rotation.x=1.025*pump;
    a.breech.position.z=65*pump;
    a.dog.rotation.x=-.58*(1-pulse(age/span,-.01,0,.257,.52));
    a.stockRounds.parent.scale.y=g.magazine==='long'?1.25:1;
    const hub=einzelhub(reload,elapsed,.31,a.hub??={}),phase=hub.u;
    const slide=hub.erste?ease(phase,.12,1):1-ease(phase,0,.31)+ease(phase,.31,1);
    a.cartridge.visible=hub.aktiv;
    a.cartridge.position.set(-28-69*(1-slide),-3-47*(1-slide),-98+72*(1-slide));
    a.cartridge.rotation.y=.55*(1-slide);
    a.cartridge.rotation.x=0;
    if(g.extra==='holder'){
      // Bis zur Übergabe bleibt genau eine Patrone in ihrer Schlaufe.
      // Auch beim Überspringen von Bildern zählen die tatsächlichen Lademarken.
      const n=halterVorrat(g);
      for(const [j,p] of a.schleifen.entries())p.visible=j<n-Number(hub.aktiv);
      if(n>0&&reload&&!reload.closing){
        const z=a.schleifen[n-1].position.z;
        const holen=hub.erste?1:ease(phase,0,.31);
        const aus=1-ease(phase,hub.erste?.02:.31,.78);
        const k=holen*aus,ort=a.extras.holder.position;
        const bogen=Math.sin(k*Math.PI);
        const p=a.cartridge.position;
        p.x+=(ort.x-p.x)*k-41*bogen;
        p.y+=(ort.y-p.y)*k+32*bogen;
        p.z+=(ort.z+z-p.z)*k;
        a.cartridge.rotation.x=Math.PI*.5*k;
        a.cartridge.rotation.y*=1-k;
      }
    }
    a.trap.rotation.z=hub.aktiv?-1.09*pulse(phase,.24,.73,.87,1):0;
    fill(a.stockRounds,g.mag);
    body.rotation.x+=pump*.109*free;body.rotation.z-=pump*.17*free;
    if(loading)body.position.y+=13*loading;
    break;
  }
  case 'compact':
    body.rotation.z+=.075*weight*cycle(u,.23,.65);
    if(g.mag)a.slide.position.z+=7*weight*pulse(u,.247,.327,.342,.37);
    break;
  case 'nail':{
    const lift=v.lift=pulse(rp,.187,.375,.404,.681);
    const rolle=g.magazine==='coil';
    const klar=g.magazine==='clear';
    a.schiene61.visible=klar;a.schieneSerie.visible=!klar;
    a.nails=klar?a.naegel61:a.nailsSerie;
    a.nagelrolle.visible=rolle;a.rail.visible=!rolle;
    a.nagelrolle.position.set(-107*lift,-24-193*lift,-167+48*lift);
    a.nagelrolle.rotation.z=-.53*lift;
    const size=rolle?1:1+(cap-15)*.049;
    a.rail.scale.y=size;
    a.rail.position.set(-76*lift,-85-164*lift-64*(size-1),-167+63*lift);
    a.rail.rotation.z=-.36*lift;
    const count=reload&&rp>.4&&rp<.7?Math.min(cap,behalten(reload)+menge(g)):g.mag;
    if(rolle){
      fill(a.rollenNaegel,count);
      nachsetzen66(a.rollenantrieb,a.rollenNaegel,count,versatz);
      a.ersterNagel.visible=count>0;
    }else{
      fill(a.nails,count);
      if(klar)nachsetzen66(a.schienenantrieb,a.naegel61,count,versatz);
    }
    a.catch.position.y=klar?55-(count+versatz)*110/cap:48-(count+versatz)*96/22;
    a.nose.position.z=(mostRecent?.alt?26:16)*pulse(age,0,.022,.028,.084);
    const valve=v.valve=Math.max(pulse(rp,.72,.812,.862,.95),weight*pulse(u,.29,.394,.506,.613),select);
    a.valve.rotation.x=1.31*valve+(g.alt?1.57:0);
    a.needle.rotation.z=1.58-count*1.83/cap-(g.alt?.927:0)+.74*valve+.41*Math.sin(age*73)*Math.exp(-age*19);
    break;
  }
  case 'bar':
    if(view.strike){
      // Nach dem Kontakt folgt der Kopf der Bahn bis zum Abfangen.
      const sweep=cycle(view.u,.34,.91);
      body.rotation.x-=(view.heavy?.91:.31)*sweep;
      body.rotation.y+=sweep*(view.heavy?.09:1.26);
      body.position.x-=sweep*(view.heavy?21:91)*view.fit;
    }
    break;
  default:return a.selector?v:null;
  }
  return v;
}
export function kastenHand(a,off,track,t,probe=0,gurt=0){
  track(off.g,a.lid,-39,2,178,.31,.14,.53,Math.max(pulse(t,.044,.147,.21,.306),pulse(t,.612,.69,.766,.862),probe));
  const ort=a.gurtrolle.visible?a.rollenGriff:[-39,-11,18];
  track(off.g,a.bin,...ort,.26,.04,.21,pulse(t,.172,.306,.54,.608));
  track(off.g,a.feed,-25,12,-4,.5,.16,1.01,Math.max(pulse(t,.505,.563,.618,.695),gurt));
}
export function workHands(a,main,off,v,track){
  const {rp,weight,u,probe,loading,reload,view}=v;
  if(a.selector&&v.select){
    main.thumb.rotation.z-=.69*v.select;
    main.thumb.rotation.x+=.19*v.select;
    main.finger.rotation.y-=.41*v.select;
  }
  switch(a.id){
  case 'double':{
    if(!v.kitGriff)track(off.g,a.break,-a.side*23,-19,-108,.05,.18,1.29,v.view.pair?loading:1);
    main.thumb.rotation.z-=.74*v.open;
    const insert=pulse(rp,.265,.412,.68,.816);
    track(off.g,a.incoming[behalten(reload,a.side<0)?1:0],-a.side*61,-39,18,.48,-.58,-.29,insert);
    track(off.g,a.break,-23,-25,-11,-.09,.38,1.12,weight*pulse(u,.35,.47,.56,.68));
    break;
  }
  case 'lmg':
    kastenHand(a,off,track,rp,probe,weight*pulse(u,.411,.49,.568,.623));
    if(reload?.empty)track(main.g,a.handle,76,-14,-132,.21,.01,-.29,pulse(rp,.746,.806,.945,.997));
    break;
  case 'lever':
    if(!weight)track(main.g,a.loop,3,-39,84,-.13,0,0,v.hebelgriff);
    main.thumb.rotation.z-=v.pump*.63;
    if(reload)track(off.g,a.cartridge,-26,-11,34,.22,.39,.87,pulse(v.elapsed,0,.30,reload.duration-.26,reload.duration));
    track(off.g,a.body,-32,-24,-103,.13,.21,.93,probe);
    break;
  case 'compact':
    track(off.g,a.mag,-14,-7,4,.08,-.02,.19,probe);
    break;
  case 'nail':
    if(a.nagelrolle.visible)track(off.g,a.nagelrolle,-48,-69,0,.18,.21,.72,pulse(rp,.04,.164,.647,.755));
    else track(off.g,a.rail,-22,-25,-7,.012,.04,.23,pulse(rp,.04,.164,.647,.755));
    track(off.g,a.valve,-19,-8,-3,.97*v.valve,.35,.69,Math.max(probe,v.valve));
    break;
  case 'bar':{
    const pull=weight*pulse(u,.268,.463,.584,.817);
    const heavy=view.heavy?pulse(view.u,.018,.13,.239,.417):0;
    track(off.g,a.body,-6,-63,-189-243*pull-96*heavy,.16,.29,1.49-.86*pull);
    main.finger.rotation.x=.36;
    break;
  }}
}
