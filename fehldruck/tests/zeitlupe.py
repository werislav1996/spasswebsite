"""Zeitmarken von echten Three.js-Modellen und Web-Audio-Quellen vergleichen.

python -B fehldruck/tests/zeitlupe.py [Bibliotheksverzeichnis] [--gpu]
Die Simulation wird in kleinen Schritten abgetastet. Gemessen werden die
Modellpose und der Startauftrag für den Audiopuffer, keine Lautsprecherlatenz.
"""
import argparse
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


MEASURE = r"""async()=>{
 const W=await import('./weapons.js');
 const {newGame,step}=await import('./mission.js');
 const {createArms}=await import('./arms.js');
 const {createAudio}=await import('./audio.js');
 const assert=(value,msg)=>{if(!value)throw Error(msg)};
 const near=(a,b)=>Math.abs(a-b)<.0001;
 const rig=createArms(),r=new THREE.WebGLRenderer({antialias:false});
 r.setSize(640,360);document.body.append(r.domElement);
 const audio=createAudio(),starts=[];
 const native=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(t=0,...rest){
   const now=this.context.currentTime;
   const result=native.call(this,t,...rest);
   const first=this.buffer.getChannelData(0).findIndex(x=>Math.abs(x)>.001);
   starts.push({when:t,now,pcm:1000*first/this.buffer.sampleRate});
   return result;
 };
 const button=document.querySelector('button');
 button.onclick=async()=>{window.ready=await audio.unlock()};
 await new Promise(done=>{window.go=done});
 assert(window.ready,'Tonbank konnte nicht gestartet werden');
 const dt=1/120,results=[];
 const koerper=id=>rig.scene.getObjectByName((id==='dual'?'pistol':id)+'-R');
 function fresh(id){
   const s={w:W.createWeapons(),p:{x:0,y:0,z:0,yaw:0,pitch:0,ground:true,speed:0},t:3,practice:true};
   if(id!=='pistol')W.pickup(s.w,id,0);
   W.updateWeapons(s,{},dt);
   if(id==='dual'){
     const g=W.current(s.w),a=s.w.install;
     assert(g.id==='pistol'&&g.akimbo&&a?.loadLeft&&!g.left,'Paar ohne Ziehen');
     s.t+=a.duration;W.updateWeapons(s,{},dt);
     assert(!s.w.install&&g.left===12&&g.reserve===24,'Zweites Magazin nicht eingesetzt');
   }
   return s;
 }
 function readPose(s,option={}){
   r.clear();rig.render(r,s,dt,option);
   const root=rig.scene.children[0];
   const groups=obj=>obj.children.filter(o=>o.isGroup);
   const flare=o=>o.name==='Mündungslicht';
   const body=groups(root).find(o=>o.visible&&groups(o).some(flare));
   const nodes=groups(body),trigger=nodes.find(o=>o.position.y===-26&&o.position.z===-38);
   assert((trigger||body.name==='bar-R')&&r.info.render.calls>0,'Kein gezeichnetes Waffenmodell');
   const flash=nodes.find(flare);
   return {abzug:trigger?.rotation.x??0,blitz:flash.visible,winkel:body.rotation.x,
     schlitten:body.getObjectByName('slide')?.position.z,
     vorderschaft:body.getObjectByName('pump')?.position.z,
     hebel:body.getObjectByName('bolt')?.rotation.z};
 }
 if(window.contactSheets){
   // Gerenderte Griffposition, Inspektion, Kontakt und Anschlag nebeneinander.
   const families=[['rocket','quad','gatling'],['double','lmg','lever','compact'],['fern','nail','bar','pump'],['flare','rivet','shield','flamer']];
   for(const ids of families){
     const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
     sheet.width=4*480;sheet.height=ids.length*270;
     r.setClearColor(0x857967);
     for(const [j,id] of ids.entries())for(let k=0;k<4;k++){
       const s=fresh(id),g=W.current(s.w);
       if(k===1){
         W.updateWeapons(s,{inspect:true},dt);s.t+=s.w.inspect.duration*.48;
       }else if(k===2){
         if(id==='bar'){W.updateWeapons(s,{pressed:true},dt);s.t+=.41*.34;}
         else{
           g.mag=0;if(id==='quad')g.tubes.fill(false);if(id==='double')g.spent=2;
           W.updateWeapons(s,{reload:true},dt);s.t+=s.w.reload.duration*(id==='double'?.58:id==='lever'?.49:.54);
         }
       }
       W.updateWeapons(s,{},dt);
       if(k===3){
         if(id==='shield')g.alt=true;
         if(id==='bar'){g.alt=true;W.updateWeapons(s,{pressed:true},dt);s.t+=.71*.23;}
         else s.w.aim=1;
       }
       readPose(s);
       ctx.drawImage(r.domElement,k*480,j*270,480,270);
       ctx.fillStyle='#fff';ctx.font='bold 16px monospace';ctx.fillText(W.GUNS[id].name,k*480+10,j*270+20);
     }
     window.contactSheets.push(sheet.toDataURL('image/png').split(',')[1]);
   }
 }
 {
   const ids=['rocket','quad','gatling','double','lmg','lever','compact','fern','nail','bar','flare','rivet','shield','flamer'];
   const sheet=window.contactSheets&&document.createElement('canvas');
   if(sheet){sheet.width=ids.length*195;sheet.height=844;}
   r.setSize(390,844);
   for(const [column,id] of ids.entries())for(let j=0;j<2;j++){
     const s=fresh(id),g=W.current(s.w);
     const body=koerper(id);
     if(j===1){
       if(id==='bar'){W.updateWeapons(s,{pressed:true},dt);s.t+=.41*.34;}
       else{
         g.mag=0;if(id==='quad')g.tubes.fill(false);
         if(id==='double')g.spent=2;
         W.updateWeapons(s,{reload:true},dt);
         s.t+=s.w.reload.duration*({double:.52,flamer:.49,lmg:.618,nail:.41}[id]??.489);
       }
       W.updateWeapons(s,{},dt);
     }
     readPose(s);
     const grip=new THREE.Vector3(3,-66,8).applyMatrix4(body.matrixWorld).project(rig.camera);
     assert(Number.isFinite(grip.x+grip.y)&&Math.abs(grip.x)<1&&Math.abs(grip.y)<1,id+' Griff ausserhalb des Hochformats');
     if(sheet)sheet.getContext('2d').drawImage(r.domElement,column*195,j*422,195,422);
   }
   r.setSize(640,360);
   if(sheet)window.contactSheets.push(sheet.toDataURL('image/png').split(',')[1]);
 }
 for(const id of Object.keys(W.GUNS)){
   const s=fresh(id),g=W.current(s.w),events=[];
   const rest=readPose(s),before=starts.length,base=s.t;
   const hear=e=>{
     events.push(e);
     if(e.type==='shot')assert(audio.shot(e.id,e.silent),id+' Schuss verworfen');
   };
   W.updateWeapons(s,{pressed:true,fire:true},dt,hear);
   if(id==='gatling'){
     assert(!events.some(e=>e.type==='shot'),'Schuss vor Hochlauf');
     const rotor=koerper(id).getObjectByName('Laufbündel');
     for(let j=1;j<48;j++){
       s.t=base+j*dt;W.updateWeapons(s,{fire:true},dt,hear);
       if(j===30){readPose(s);assert(rotor.rotation.z>0,'Bündel steht beim Hochlauf');}
     }
     assert(g.mag===120,'Verbrauch vor Hochlauf');
     s.t=base+48*dt;W.updateWeapons(s,{fire:true},dt,hear);
     assert(g.mag===119&&readPose(s).blitz&&Number.isInteger(events.find(e=>e.type==='shot')?.rotorIndex),'Erste Gatling-Mündung');
     s.t+=dt;W.updateWeapons(s,{},dt,hear);
     assert(g.spin>0&&g.mag===119,'Auslaufen ohne Schuss');results.push({id,hochlauf:.4});continue;
   }
   if(id==='flamer'){
     assert(!events.some(e=>e.type==='shot'),'Flammen vor dem Zünden');
     const pilot=koerper(id).getObjectByName('Zündflamme');
     readPose(s);assert(pilot.visible,'Zündung fehlt');
     for(let j=0;j<12;j++){s.t+=dt;W.updateWeapons(s,{fire:true},dt,hear);}
     readPose(s);
     assert(events.filter(e=>e.type==='shot').length===1&&g.mag===79&&pilot.visible,'Brenner ohne Druck');
     s.t+=dt;W.updateWeapons(s,{},dt,hear);readPose(s);
     assert(!pilot.visible,'Ventil bleibt offen');results.push({id,ignition:s.t-base});continue;
   }
   if(id==='bar'){
     assert(!events.some(e=>e.type==='shot')&&events.some(e=>e.action==='swing'),'Schlag ohne Ausholen');
     s.t=base+.41*.34;
     W.updateWeapons(s,{},dt,hear);
     const contact=readPose(s);
     assert(events.some(e=>e.type==='shot'&&near(e.time,s.t))&&!contact.blitz&&g.mag===1,'Kontakt Brechstange');
     results.push({id,contact:s.t-base});continue;
   }
   const event=events.find(e=>e.type==='shot'),sound=starts[before];
   assert(event?.time===base&&s.w.pulses.at(-1).time===event.time,id+' Impulsversatz');
   assert(sound&&near(sound.when,audio.stats().lastShot.at)&&sound.when<=sound.now+.001,
      id+' Ton nicht sofort eingeplant');
   assert(sound.pcm>=0&&sound.pcm<15,id+' Pufferanfang unplausibel '+sound.pcm);
   const keys=id==='pump'?[0,60,230,410,620,820]:id==='rifle'?[0,190,350,510,765,870]:
      id==='fern'?[0,220,440,600,977,1120]:id==='lever'?[0,73,161,328,512,680]:
      [0,16,45,95,170];
   const frames=keys.map(ms=>{
     const target=base+ms*.001;
     while(s.t<target-1e-9){
       const step=Math.min(dt,target-s.t);
       s.t+=step;
       W.updateWeapons(s,{},step,e=>events.push(e));
     }
     return readPose(s);
   });
   const [start,back,high,low,end]=frames;
   assert(rest.abzug===0&&!rest.blitz&&start.abzug>.35&&start.blitz===!['bow','nail','rivet','taser'].includes(id),id+' Schussbeginn');
   assert(!frames.at(-1).blitz&&frames.at(-1).abzug===0,id+' Rückkehr');
   const cases=events.filter(e=>e.type==='case').map(e=>Math.round((e.time-base)*1000));
   if(['pistol','mp','carbine','dual','compact','shield'].includes(id)){
     assert(back.schlitten>35&&low.schlitten===0&&back.blitz&&!high.blitz,id+' Verschluss');
     assert(cases.length===1&&cases[0]===16,id+' Hülse');
   }
   if(id==='pistol'){
     assert(near(high.winkel-rest.winkel,4*Math.PI/180)&&low.winkel<high.winkel&&
       near(end.winkel,rest.winkel),'Korrex-Kurve');
   }
   if(id==='pump'){
     assert(near(back.winkel-rest.winkel,12*Math.PI/180)&&high.vorderschaft===0&&
       low.vorderschaft>131&&end.vorderschaft<20&&frames[5].vorderschaft===0,'Walzenhub');
     assert(cases.length===1&&cases[0]===410,'Flintenhülse');
   }
   if(id==='rifle'){
     assert(high.hebel>1&&low.schlitten>100&&end.schlitten<1&&frames[5].hebel<.001,'Repetiervorgang');
     assert(cases.length===1&&cases[0]===425,'Gewehrhülse');
   }
   if(id==='fern'){
     assert(high.hebel>1&&low.schlitten>120&&end.schlitten<1&&frames[5].hebel<.001,'Langer Verschlusshub');
     assert(cases.length===1&&cases[0]===530,'Auswurf Fernsatz');
   }
   if(id==='bow'||id==='revolver')assert(cases.length===0,id+' unerwartete Hülse');
   if(id==='lever')assert(cases.length===1&&cases[0]===327,'Auswurf beim Rückhub');
   if(id==='lmg')assert(cases.length===1&&cases[0]===20,'Gurtauswurf');
   if(['double','nail'].includes(id))assert(!cases.length,id+' falscher Auswurf');
   results.push({id,frames:keys,firstSampleMs:+sound.pcm.toFixed(3),cases});
 }
 for(const touch of ['vanAt','reachAt']){
   const s=fresh('pistol'),root=rig.scene.getObjectByName('Hand-L');
   readPose(s);const rest=root.position.clone();
   s.flags={call:touch==='vanAt'};s[touch]=s.t;s.t+=.202;readPose(s);
   assert(rest.distanceTo(root.position)>95,touch+' ohne Handbewegung');
   assert(touch==='vanAt'?root.position.z< -574:root.position.y< -179,touch+' falsche Bewegung');
   W.updateWeapons(s,{pressed:true},dt);assert(readPose(s).blitz,touch+' sperrt den Abzug');
   assert(rest.distanceTo(root.position)<12,touch+' hält die Hand nach dem Schuss fest');
 }
 for(const setting of ['leer','reduziert','gedämpft']){
   const s=fresh('pistol'),g=W.current(s.w);
   g.mag=setting==='leer'?1:12;g.silencer=g.alt=setting==='gedämpft';g.muzzle=g.silencer?'suppressor':'standard';
   W.updateWeapons(s,{pressed:true},dt);
   const pose=readPose(s,{flash:setting==='reduziert'});
   assert(pose.blitz===(setting==='leer'),setting+' Mündungslicht');
   if(setting==='leer'){
     s.t+=.24;
     assert(readPose(s).schlitten>36,'Letzter Schuss schliesst den Schlitten');
   }
 }
 const changes=[];
 for(const id of ['pump','rifle','fern']){
   // Die vorherigen 30 Schüsse liegen auf einer simulierten Uhr. Ihr realer
   // Hall darf beim nächsten isolierten Durchlauf keinen Tonplatz belegen.
   audio.reset();
   const s=fresh(id),base=s.t,heard=[],cases=[];
   const events=e=>{
     if(e.type==='case')cases.push(Math.round((e.time-base)*1000));
     if(e.type==='mechanic'){
       const n=starts.length;
       assert(audio.mechanic(e)&&starts.length>n,id+' kein hörbarer '+e.action);
       heard.push(e.action);
     }
   };
   W.updateWeapons(s,{pressed:true},dt,events);
   s.t+=.1;
   W.select(s.w,'pistol',s.t);
   assert(W.current(s.w).id==='pistol',id+' Wahl nicht übernommen');
   const checkpoints=id==='pump'?[.23,.41,.62,.66]:id==='fern'?[.41,.6,.94,1.11]:[.32,.51,.76,.87];
   const poses=checkpoints.map(at=>{
     while(s.t<base+at-1e-9){
       const step=Math.min(dt,base+at-s.t);
       s.t+=step;W.updateWeapons(s,{},step,events);
     }
     assert(W.current(W.weaponView(s.w)).id===id,id+' vorzeitig ausgeblendet');
     return readPose(s);
   });
   if(id==='pump')assert(poses[1].vorderschaft>131&&poses[3].vorderschaft===0,'Vorderschaft beim Wechsel');
   else assert(poses[0].hebel>1&&poses[1].schlitten>100&&poses[3].hebel<.001,'Kammer beim Wechsel');
   for(let j=0;j<70;j++){s.t+=dt;W.updateWeapons(s,{},dt,events)}
   assert(!s.w.outgoing&&!readPose(s).blitz,id+' Schuss auf neuer Waffe wiederholt');
   assert(cases.length===1&&cases[0]===(id==='pump'?410:id==='fern'?530:425),id+' Hülsen beim Wechsel');
   const required=id==='pump'?'pumpBack,pumpForward,switch':'boltLift,boltBack,boltForward,boltClose,switch';
   assert(heard.join(',')===required,id+' Tonmarken '+heard);
   changes.push({id,cases,heard});
 }
 // Die Messung greift an den gezeichneten Beschlägen und Handgelenken ab.
 const inspections=[];
 for(const id of Object.keys(W.GUNS)){
   const s=fresh(id),gun=koerper(id),start=s.t,events=[];
   const part=name=>gun.getObjectByName(name);
   const hand=rig.scene.getObjectByName('Hand-L');
   const frames=[];
   function drawAt(phase){
     s.t=start+s.w.inspect.duration*phase;
     W.updateWeapons(s,{},dt,e=>events.push(e));
     const pose=readPose(s);
     assert(!pose.abzug&&!pose.blitz&&gun.visible,id+' löst bei Prüfung aus');
     const grip=new THREE.Vector3(3,-66,8).applyMatrix4(gun.matrixWorld);
     assert(grip.distanceTo(rig.scene.getObjectByName('Hand-R').position)<.01,id+' Griff verloren');
     frames.push({yaw:gun.rotation.y,roll:gun.rotation.z,left:hand.position.clone(),y:gun.position.y});
   }
   W.updateWeapons(s,{inspect:true},dt,e=>events.push(e));
   drawAt(.23);drawAt(.452);
   assert(frames[0].left.distanceTo(frames[1].left)>32,id+' starre Stützhand');
   switch(id){
   case 'pistol':assert(part('slide').position.z>11,'Keine Schlittenprobe');break;
   case 'mp':assert(part('mag').position.y< -46,'Magazin sitzt starr');break;
   case 'bow':{
     const limb=part('Bogen-L'),y=limb.rotation.y;
     drawAt(.51);assert(Math.abs(limb.rotation.y-y)>.002,'Kein Zug an der Sehne');break;
   }
   case 'revolver':assert(part('rotor').position.x< -70,'Trommel bleibt geschlossen');break;
   case 'rifle':assert(part('knob').rotation.y>.4,'Optikturm dreht nicht');break;
   case 'pump':assert(part('gate').rotation.x< -.28,'Ladeklappe bewegt sich nicht');break;
   case 'carbine':assert(Math.abs(part('fold').rotation.x)<.01,'Klappvisier öffnet nicht');break;
   case 'double':assert(part('Kipplauf').rotation.x<-.7,'Flinte bleibt verriegelt');break;
   case 'lever':assert(part('Unterhebel').rotation.x>.14,'Hebel bleibt starr');break;
   case 'lmg':assert(part('Gurtdeckel').rotation.x<-1,'Deckel klemmt');break;
   case 'compact':assert(part('mag').position.y<-186,'Magazinprobe fehlt');break;
   case 'nail':assert(part('Druckventil').rotation.x>1,'Ventil blockiert');break;
   case 'flare':assert(part('Kipplauf').rotation.x<-.89,'Signalwerfer verriegelt');break;
   case 'rivet':assert(part('slide').position.z>40,'Setzstempel unbeweglich');break;
   case 'shield':assert(part('Schutzplatte').position.x<-409,'Schild verdeckt das Magazin');break;
   case 'bar':assert(hand.position.distanceTo(gun.position)>390,'Klaue nicht geprüft');break;
   case 'eagle':assert(part('slide').position.z>15,'Schwerer Schlitten starr');break;
   case 'sechser':assert(part('Trommelarm').rotation.z>1.8,'Werfertrommel öffnet nicht');break;
   case 'rotation':assert(part('slide').position.z>21,'Keine Verschlussprobe an der Automatikflinte');break;
   case 'mp5':assert(part('Spannhebel').position.z>40,'Keine MP5-Spannprobe');break;
   case 'sg550':case 'akm':case 'uzi':assert(part('slide').position.z>8,'Verschluss nicht geprüft '+id);break;
   case 'fern':assert(part('knob').rotation.y>.64,'Optikturm am Fernsatz bleibt stehen');break;
   case 'flamer':assert(part('Tankverschluss').rotation.y>.3,'Tankverschluss bleibt stehen');break;
   case 'm82':assert(part('knob').rotation.y>.45,'Fehlende M82-Optikprobe');break;
   case 'rocket':assert(part('Ladeluke').rotation.z<-1.7,'Keine Lukenprobe');break;
   case 'quad':assert(part('Blockriegel').rotation.x<-.68,'Riegel wird nicht geprüft');break;
   case 'gatling':assert(part('Zufuhrdeckel').rotation.z<-1,'Gurt wird nicht geprüft');break;
   case 'gl':assert(part('Kipplauf').rotation.x<-.74,'Verriegelter Werfer');break;
   case 'taser':assert(part('Doppelkartusche').position.x< -19,'Taser-Kartusche starr');break;
   case 'dual':{
     const left=rig.scene.getObjectByName('pistol-L');
     drawAt(.61);assert(frames[0].y>0&&gun.position.y< -85&&left.visible&&left.position.y>0,
       'Doppel-Korrex ohne versetzten Handwechsel');break;
   }}
   drawAt(.86);drawAt(1);
   assert(!s.w.inspect&&events.length>=3&&events.every(e=>e.inspection),id+' Prüfende');
   assert(Math.abs(gun.rotation.y)<.26,id+' kehrt nicht zurück');
   inspections.push(id);
 }
 // Echte Magazinmodelle, beide Hände und der Kontakt der Nahkampfschläge.
 const changesOfMag=[],strikes=new Set();
 for(const id of Object.keys(W.GUNS)){
   const s=fresh(id),body=koerper(id),gun=W.current(s.w),start=s.t;
   const hand=rig.scene.getObjectByName('Hand-R');
   s.pose={id:'punch',start,duration:.38};
   for(const u of [.13,.34,.67,.97]){
     s.t=start+.38*u;readPose(s);
     const grip=new THREE.Vector3(3,-66,8).applyMatrix4(body.matrixWorld);
     assert(body.visible&&grip.distanceTo(hand.position)<.01,id+' verliert beim Schlag den Griff');
     if(u===.34)strikes.add(body.position.toArray().map(Math.round).join('/'));
   }
   delete s.pose;
   if(!body.getObjectByName('mag'))continue;
   gun.mag=0;gun.left=0;gun.reserve=3;
   W.updateWeapons(s,{reload:true},dt);
   const reload=s.w.reload;
   const einrasten=reload.marks.find(m=>m[1]==='lock')[0]/reload.duration*(reload.hands?.length||1);
   const mag=body.getObjectByName('mag'),spare=body.getObjectByName('Ersatzmagazin');
   const hasRound=obj=>obj.getObjectByName('Zubringerpatrone').visible;
   const at=u=>{
     s.t=reload.start+reload.duration*u/(reload.hands?.length||1);
     W.updateWeapons(s,{},dt);readPose(s);
   };
   at(.27);assert(mag.visible&&!hasRound(mag)&&!spare.visible,id+' leeres Magazin');
   at(.49);assert(!mag.visible&&spare.visible&&hasRound(spare)&&gun.mag===0,id+' Übergabe');
   const z=spare.position.y;
   at(.63);assert(spare.position.y>z+45&&gun.mag===0,id+' Einsetzen');
   at(einrasten-.0001);assert(spare.visible&&gun.mag===0,id+' vorzeitige Ladung');
   at(einrasten+.0001);assert(!spare.visible&&mag.visible&&hasRound(mag)&&gun.mag===3,id+' Einrasten');
   if(id==='mp'){
     at(.83);assert(body.getObjectByName('Spannhebel').position.z>50,'Spannhebel fehlt');
     at(.9);assert(body.getObjectByName('Spannhebel').position.z===0,'Spannhebel klemmt');
   }
   changesOfMag.push(id);
 }
 assert(strikes.size===Object.keys(W.GUNS).length,'Gleiche Kontaktposition für verschiedene Waffen');
 // Wirkliche Zeichenspannen des Messingfensters messen, einschliesslich
 // leerer Magazine, einzeln gefüllter Rohre und beider Seiten der Doppelwaffe.
 function brass(group){
   const strip=group.getObjectByName('Sichtpatronen'),geo=strip.children[0].geometry;
   assert(strip.userData.indices>0&&geo.drawRange.count<=geo.index.count,'Ungültiger Füllstreifen');
   assert(strip.visible===(geo.drawRange.count>0),'Hülsen ohne Füllstand');
   return geo.drawRange.count/strip.userData.indices;
 }
 let counts=0;
 for(const [id,spec] of Object.entries(W.GUNS)){
   if(id==='bar')continue;
   const s=fresh(id),body=koerper(id),g=W.current(s.w);
   W.updateWeapons(s,{inspect:true},dt);
   s.t+=s.w.inspect.duration*(id==='revolver'?.45:.65);
   for(const n of new Set([0,1,Math.ceil(spec.cap/2),spec.cap])){
     g.mag=n;
     if(id==='dual')g.left=12-n;
     if(id==='revolver')g.spent=6-n;
     if(id==='quad')g.tubes=g.tubes.map((_,i)=>i<n);
     if(id==='sechser')g.chambers=g.chambers.map((v,i)=>i<n?'live':'spent');
     readPose(s);
     if(id==='revolver'){
       const primers=Array.from({length:6},(_,i)=>body.getObjectByName('Zündhütchen-'+i));
       assert(primers.every(o=>o.parent.visible)&&primers.filter(o=>o.visible).length===n,'Scharfe und leere Kammern');
     }else if(id==='sechser'){
       const slots=Array.from({length:6},(_,i)=>body.getObjectByName('Kammer '+(i+1)));
       assert(slots.filter(o=>o.getObjectByName('Geladen').visible).length===n,'Falscher Trommelstand');
       assert(slots.every(o=>o.getObjectByName('Hülsenboden').visible),'Leere Hülse fehlt');
     }else if(id==='double'){
       assert([-1,1].filter(k=>body.getObjectByName('Patrone-'+k).visible).length===n,'Flintenläufe');
     }else if(id==='quad'){
       const felder=[1,2,3,4].filter(i=>body.getObjectByName('Rohranzeige '+i).visible);
       assert(felder.length===n,'Viererblock');
     }else if(['gl','rocket','taser'].includes(id)){
       const name={gl:'Wurfpatrone',rocket:'Ladekörper',taser:'Ladeanzeige'}[id];
       assert(body.getObjectByName(name).visible===!!n,id+' Bereitschaft des Einzelladers');
     }else if(id==='flare'){
       assert(body.getObjectByName('Signalpatrone').visible===!!n,'Patronenlager Signalwaffe');
     }else if(id==='bow'){
       assert(body.getObjectByName('arrow').visible===!!n,'Sichtbarer Bolzen');
     }else{
       assert(brass(body)===n,id+' Füllstand '+n);
       if(id==='dual')assert(brass(rig.scene.getObjectByName('pistol-L'))===12-n,'Linkes Magazin '+n);
     }
     counts++;
   }
 }
 for(const id of changesOfMag){
   const s=fresh(id),body=koerper(id),g=W.current(s.w);
   const mag=body.getObjectByName('mag'),spare=body.getObjectByName('Ersatzmagazin');
   g.mag=1;g.reserve=3;if(id==='dual')g.left=12;
   W.updateWeapons(s,{reload:true},dt);
   const at=u=>{
     s.t=s.w.reload.start+s.w.reload.duration*u/(s.w.reload.hands?.length||1);
     W.updateWeapons(s,{},dt);readPose(s);
   };
   if(id==='flamer'){
     at(.28);assert(mag.visible&&!spare.visible&&brass(mag)===1,'Resttank nicht abgenommen');
     at(.49);assert(!mag.visible&&spare.visible&&brass(spare)===4&&g.mag===1,'Zwei Tanks in einer Hand');
   }else{
     at(.49);assert(mag.visible&&spare.visible&&brass(mag)===1&&brass(spare)===4,id+' verlorene Restpatrone');
   }
   at(s.w.reload.marks.find(m=>m[1]==='lock')[0]/s.w.reload.duration*(s.w.reload.hands?.length||1)+.001);
   assert(brass(mag)===4&&g.mag===4&&g.reserve===0,id+' Übergabe mit Restpatrone');
   if(id==='flamer')assert(!spare.visible,'Zweiter Tank bleibt an der Kupplung');
   else assert(spare.visible&&brass(spare)===1,id+' Restmagazin nicht aufbewahrt');
   at(.827);
   if(id==='flamer')assert(body.getObjectByName('Tankverschluss').rotation.y>.33,'Tank vor Ventilprüfung entriegelt');
   else assert(body.getObjectByName('slide').position.z===0,id+' durchgeladen trotz Restpatrone');
   at(.89);assert(!spare.visible,id+' Restmagazin bleibt an der Hand');
 }
 for(const id of ['carbine','rifle','m82','bow','sechser','rotation','flamer','fern']){
   const s=fresh(id),body=koerper(id);
   W.current(s.w).optic='iron';
   const hand=rig.scene.getObjectByName('Hand-R');
   const wall=(side,near)=>{
     s.w.wallSide=side;s.w.near=near;readPose(s);
     const grip=new THREE.Vector3(3,-66,8).applyMatrix4(body.matrixWorld);
     assert(grip.distanceTo(hand.position)<.01,'Griff an der Wand verloren');
     return [body.position.x,body.position.z,body.rotation.x,body.rotation.z,body.rotation.y];
   };
   const free=wall(0,0),left=wall(-1,0),right=wall(1,0),front=wall(0,1);
   assert(left[0]>free[0]+50&&right[0]<free[0]-50&&left[3]<right[3],'Seitliche Wand ignoriert');
   assert(front[1]>free[1]+70&&front[2]<free[2]-.3&&front[4]>free[4]+.72,'Lauf nicht abgesetzt');
 }
 {
   const s=fresh('mp'),g=W.current(s.w),body=rig.scene.getObjectByName('mp-R');
   s.w.mods={mp:{grip:'rush'},pistol:{grip:'weight'}};
   W.applyDefault(s.w,g);
   assert(g.grip==='rush','Altes Griffprofil der MP nicht übernommen');
   // Eine Änderung am Profil für den nächsten Einsatz lässt dieses Exemplar in Ruhe.
   s.w.mods.mp.grip='weight';
   readPose(s);
   assert(body.getObjectByName('Sportgriff').visible&&!body.getObjectByName('Ausgleichsgewicht').visible,'Griff des falschen Modells');
   const clean=r.domElement.toDataURL();
   for(const key of ['rain','dust','inkStain']){
     s.w[key]=1;readPose(s);
     assert(r.domElement.toDataURL()!==clean,key+' ohne Wirkung im Farbpass');
     s.w[key]=0;
   }
   for(let i=0;i<135;i++){s.t+=dt;W.updateWeapons(s,{fire:true},dt)}
   readPose(s);
   const hot=body.getObjectByName('Laufhitze');
   assert(hot.visible&&hot.material.opacity>.15,'Lauf nach Feuerstoss kalt');
   readPose(s,{flash:true});assert(!hot.visible,'Laufhitze trotz Blitzreduktion');
   s.t+=11;W.updateWeapons(s,{},dt);readPose(s);assert(!hot.visible,'Lauf kühlt nicht ab');
   W.updateWeapons(s,{inspect:true},dt);s.t+=s.w.inspect.duration*.46;
   readPose(s);
   const shell=body.getObjectByName('Lagerpatrone');
   assert(shell.visible&&shell.parent.visible,'Kammer mit Restpatrone nicht geprüft');
   g.mag=0;readPose(s);assert(!shell.visible,'Leere Kammer gefüllt dargestellt');
 }
 for(const [variant,id,part] of [['match','pistol','Kompensator'],['kurz','mp','Kurzlauf'],
     ['sturm','carbine','Sturmbremse'],['sehne','bow','Hebelspanner'],
     ['kurier','mp','HK UMP45 SD · Mantel'],['prisma','rifle','Remington 700 Prisma · Messingoptik']]){
   const s=fresh(id),body=koerper(id);
   readPose(s);assert(!body.getObjectByName(part).visible,id+' Umbau vor Wahl sichtbar');
   s.w.variant=variant;readPose(s);
   assert(body.getObjectByName(part).visible,id+' Umbau fehlt');
   if(id==='mp')assert(body.getObjectByName('Schulterstütze').visible===(variant==='kurier'),'Falsche Stütze');
   if(id==='bow'){
     W.current(s.w).mag=0;
     W.updateWeapons(s,{reload:true},dt);
     const cam=body.getObjectByName('Umlenkrolle-L'),lever=body.getObjectByName('Spannbügel');
     s.t+=s.w.reload.duration*.48;W.updateWeapons(s,{},dt);readPose(s);
     assert(cam.visible&&cam.rotation.y>.5&&lever.rotation.x>1,'Umlenkrolle ohne Hebelzug');
     s.t=s.w.reload.start+s.w.reload.duration*.95;W.updateWeapons(s,{},dt);readPose(s);
     assert(cam.rotation.y>3&&lever.rotation.x===0&&body.getObjectByName('arrow').visible,'Hebel bleibt offen');
   }
 }
 // Holz im richtigen Einsatz treffen. Die Lasche für die Interaktion und
 // die sichtbare Spitze müssen auch beim Fahren und beim Ausheben zusammenbleiben.
 let lodged=0;
 {
   const {createPickups}=await import('./pickups.js');
   const {editions}=await import('./extras.js');
   const {impact,moveBolts}=await import('./environment.js');
   const {obstacle,wall}=await import('./space.js');
   const world=new THREE.Scene(),story=new THREE.Group();world.add(story);story.visible=false;
   const items=createPickups(story,world),root=world.getObjectByName('Steckbolzen');
   assert(root.parent===world,'Steckbolzen in verborgener Geschichte');
   const tip=root.children[0],shaft=new THREE.Vector3();
   for(const [op,m] of Object.entries(editions)){
     const targets=[m.cart,...m.solids.filter(b=>b.dynamic==='freight'),m.solids.find(b=>!b.dynamic&&b.mat==='wood')];
     for(const base of targets){
       const s=newGame(false,op);
       s.cartProgress=.24;s.kranZeit=.39;
       const b=obstacle(s,base);
       const hit=wall(s,{x:b.x+.11,y:b.y+b.h*.5+.21,z:b.z+.07},{x:0,y:-1,z:0},.8);
       assert(hit.body?.kind===b.kind,op+' falscher Kollisionskörper');
       impact(s,hit,{id:'bow'},()=>{});
       items.update(s,dt);
       if(b.mat!=='wood'){
         assert(!s.bolts.length&&!tip.visible,'Bolzen steckt in Stahl');continue;
       }
       assert(tip.visible&&tip.position.distanceTo(hit.at)<.0001,op+' fehlender Holztreffer');
       assert(shaft.set(0,0,1).applyQuaternion(tip.quaternion).y>.98,op+' falsche Flächennormale');
       const saved=JSON.parse(JSON.stringify(s.bolts[0]));
       // Auch eine ältere Ausgabe mit blossen Weltkoordinaten wird zugeordnet.
       s.bolts=[saved,{...hit.at}];moveBolts(s);
       s.cartProgress=.94;s.kranZeit=1.49;s.t+=1.1;
       moveBolts(s);items.update(s,dt);
       const after=obstacle(s,base),expected=new THREE.Vector3(after.x+.11,after.y+after.h*.5,after.z+.07);
       for(const o of root.children.slice(0,2)){
         assert(o.visible&&o.position.distanceTo(expected)<.0001,op+' Anheftung springt');
       }
       assert(expected.distanceTo(s.bolts[0])<.0001,op+' falscher Bergepunkt');
       s.bolts.length=0;items.update(s,dt);
       assert(!root.children.some(x=>x.visible),op+' geborgener Bolzen noch sichtbar');
       lodged++;
     }
   }
   assert(lodged===11,'Ungeprüfte Holztreffer in den Sondereinsätzen');
 }
 let throws=0;
 for(const item of ['bottle','ashtray','grenade'])for(const high of [true,false]){
   const s=newGame(true);
   if(item!=='grenade')s.held=item;
   step(s,{grenade:item==='grenade',pressed:item!=='grenade',aim:!high},dt);
   assert(s.pose.id==='throw'&&s.pose.item===item,item+' kein Ausholen');
   const at=s.pose.start+.49*s.pose.duration;
   while(s.t<at-.0001-1e-9)step(s,{},Math.min(dt,at-.0001-s.t));
   rig.render(r,s,dt,{});
   const hand=rig.scene.children[0].children.find(g=>g.visible&&
     g.position.distanceTo(new THREE.Vector3(35,-55,-520))<.5);
   assert(hand&&!s.projectiles.length,item+' verlässt vorzeitig die Hand');
   step(s,{},.0002);
   rig.render(r,s,.0002,{});
   assert(!hand.visible&&s.projectiles.length===1&&s.projectiles[0].item===item,
     item+' keine eindeutige Übergabe');
   throws++;
 }
 let cuts=0;
 for(const id of Object.keys(W.GUNS)){
   if(id==='bar')continue;
   function empty(){
     const s=fresh(id),g=W.current(s.w);
     g.mag=0;g.left=0;
     if(id==='revolver')g.spent=6;
     if(id==='quad')g.tubes.fill(false);
     if(id==='sechser'){g.chambers.fill('spent');g.spent=6;}
     W.updateWeapons(s,{reload:true},dt);
     return s;
   }
   for(const [when] of empty().w.reload.marks)for(const delta of [-.0001,.0001]){
     const s=empty(),events=[];
     s.t+=when+delta;
     W.updateWeapons(s,{},dt,e=>events.push(e));
     const vor=W.current(s.w),sum=vor.mag+vor.reserve,geladen=vor.mag;
     const before=events.length;
     W.updateWeapons(s,{blocked:true},dt,e=>events.push(e));
     for(let j=0;j<380;j++){
       s.t+=dt;W.updateWeapons(s,{},dt,e=>events.push(e));
     }
     assert(!s.w.reload&&events.length===before,id+' verspätete Aktion nach Abbruch '+when);
     if(['rocket','quad','gatling'].includes(id)){
       const nach=W.current(s.w);
       assert(nach.mag===geladen&&nach.mag+nach.reserve===sum,id+' Bestand nach Abbruch '+when);
     }
     cuts++;
   }
 }
 audio.reset();r.dispose();
 return {results,cuts,changes,throws,inspections,changesOfMag,counts,lodged,strikes:strikes.size};
}"""


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',nargs='?',type=Path,default=GAME.parent)
    parser.add_argument('--gpu',action='store_true')
    parser.add_argument('--shots',type=Path,help='Ordner für Kontaktbögen im Quer- und Hochformat')
    args=parser.parse_args()
    root=args.root.resolve()
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(root))) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel="chrome",headless=True,
            args=["--enable-gpu","--use-angle=d3d11"] if args.gpu else ["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        try:
            page=browser.new_page()
            errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.on("console",lambda e: errors.append(e.text) if e.type=="error" else None)
            page.route("**/zeitlupe", lambda rt: rt.fulfill(content_type="text/html",body=
                '<link rel="icon" href="data:,"><button>Start</button>'
                '<script src="../assets/cast/three.min.js"></script>'
                '<script src="../assets/audio/clips.js"></script>'))
            page.goto(f"http://127.0.0.1:{host.server_port}/fehldruck/zeitlupe")
            if args.shots:
                page.evaluate("window.contactSheets=[]")
            page.evaluate("()=>{window.result=("+MEASURE+")().catch(e=>{window.failed=String(e);throw e})}")
            page.wait_for_function("!!window.go || !!window.failed")
            assert not page.evaluate("window.failed"),errors or page.evaluate("window.failed")
            page.locator("button").click()
            page.wait_for_function("window.ready!==undefined")
            try:
                data=page.evaluate("()=>{go();return result}")
            finally:
                if args.shots:
                    args.shots.mkdir(parents=True,exist_ok=True)
                    for number,src in enumerate(page.evaluate("window.contactSheets"),1):
                        (args.shots/f"waffen-{number}.png").write_bytes(b64decode(src))
            assert not errors,errors
            for row in data["results"]:
                print(row)
            print("Wechsel 100 ms nach Schuss",data["changes"])
            print("Greif- und Prüfbewegungen",data["inspections"])
            print("Magazinübergabe",data["changesOfMag"],"Nahkampfbewegungen",data["strikes"])
            print("Prüfungen des sichtbaren Ladestands",data["counts"],"Holztreffer",data["lodged"])
            print("Übergaben bei Wurfphase 0,49",data["throws"])
            print("Abbrüche vor und nach Lademarken",data["cuts"])
        finally:
            browser.close()
            host.shutdown()


if __name__=="__main__":
    main()
