"""Zeitmarken von echten Three.js-Modellen und Web-Audio-Quellen vergleichen.

python -B fehldruck/tests/zeitlupe.py [Bibliotheksverzeichnis] [--gpu]
Die Simulation wird in kleinen Schritten abgetastet. Gemessen werden die
Modellpose und der Startauftrag für den Audiopuffer, keine Lautsprecherlatenz.
"""
import argparse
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
 function fresh(id){
   const s={w:W.createWeapons(),p:{x:0,y:0,z:0,yaw:0,pitch:0,ground:true,speed:0},t:3,practice:true};
   if(id!=='pistol')W.pickup(s.w,id,0);
   W.updateWeapons(s,{},dt);
   return s;
 }
 function readPose(s,option={}){
   r.clear();rig.render(r,s,dt,option);
   const root=rig.scene.children[0];
   const groups=obj=>obj.children.filter(o=>o.isGroup);
   const flare=o=>o.children.some(m=>m.geometry?.type==='ShapeGeometry');
   const body=groups(root).find(o=>o.visible&&groups(o).some(flare));
   const nodes=groups(body),trigger=nodes.find(o=>o.position.y===-26&&o.position.z===-38);
   assert(trigger&&r.info.render.calls>0,'Kein gezeichnetes Abzugsmodell');
   const flash=nodes.find(flare);
   return {abzug:trigger.rotation.x,blitz:flash.visible,winkel:body.rotation.x,
     schlitten:body.getObjectByName('slide')?.position.z,
     vorderschaft:body.getObjectByName('pump')?.position.z,
     hebel:body.getObjectByName('bolt')?.rotation.z};
 }
 for(const id of Object.keys(W.GUNS)){
   const s=fresh(id),g=W.current(s.w),events=[];
   const rest=readPose(s),before=starts.length,base=s.t;
   W.updateWeapons(s,{pressed:true,fire:true},dt,e=>{
     events.push(e);
     if(e.type==='shot')assert(audio.shot(e.id,e.silent),id+' Schuss verworfen');
   });
   const event=events.find(e=>e.type==='shot'),sound=starts[before];
   assert(event?.time===base&&s.w.pulses.at(-1).time===event.time,id+' Impulsversatz');
   assert(sound&&near(sound.when,audio.stats().lastShot.at)&&sound.when<=sound.now+.001,
      id+' Ton nicht sofort eingeplant');
   assert(sound.pcm>=0&&sound.pcm<15,id+' Pufferanfang unplausibel '+sound.pcm);
   const keys=id==='pump'?[0,60,230,410,620,820]:id==='rifle'?[0,190,350,510,765,870]:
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
   assert(rest.abzug===0&&!rest.blitz&&start.abzug>.35&&start.blitz===(id!=='bow'),id+' Schussbeginn');
   assert(!frames.at(-1).blitz&&frames.at(-1).abzug===0,id+' Rückkehr');
   const cases=events.filter(e=>e.type==='case').map(e=>Math.round((e.time-base)*1000));
   if(['pistol','mp','carbine','dual'].includes(id)){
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
   if(id==='bow'||id==='revolver')assert(cases.length===0,id+' unerwartete Hülse');
   results.push({id,frames:keys,firstSampleMs:+sound.pcm.toFixed(3),cases});
 }
 for(const setting of ['leer','reduziert','gedämpft']){
   const s=fresh('pistol'),g=W.current(s.w);
   g.mag=setting==='leer'?1:12;g.alt=setting==='gedämpft';
   W.updateWeapons(s,{pressed:true},dt);
   const pose=readPose(s,{flash:setting==='reduziert'});
   assert(pose.blitz===(setting==='leer'),setting+' Mündungslicht');
   if(setting==='leer'){
     s.t+=.24;
     assert(readPose(s).schlitten>36,'Letzter Schuss schliesst den Schlitten');
   }
 }
 const changes=[];
 for(const id of ['pump','rifle']){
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
   const checkpoints=id==='pump'?[.23,.41,.62,.66]:[.32,.51,.76,.87];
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
   assert(cases.length===1&&cases[0]===(id==='pump'?410:425),id+' Hülsen beim Wechsel');
   const required=id==='pump'?'pumpBack,pumpForward,switch':'boltLift,boltBack,boltForward,boltClose,switch';
   assert(heard.join(',')===required,id+' Tonmarken '+heard);
   changes.push({id,cases,heard});
 }
 // Die Messung greift an den gezeichneten Beschlägen und Handgelenken ab.
 const inspections=[];
 for(const id of Object.keys(W.GUNS)){
   const s=fresh(id),gun=rig.scene.getObjectByName(id+'-R'),start=s.t,events=[];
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
   case 'dual':{
     const left=rig.scene.getObjectByName('dual-L');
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
   const s=fresh(id),body=rig.scene.getObjectByName(id+'-R'),gun=W.current(s.w),start=s.t;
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
   const mag=body.getObjectByName('mag'),spare=body.getObjectByName('Ersatzmagazin');
   const hasRound=obj=>obj.getObjectByName('Zubringerpatrone').visible;
   const at=u=>{
     s.t=reload.start+reload.duration*u*(id==='dual'?.5:1);
     W.updateWeapons(s,{},dt);readPose(s);
   };
   at(.27);assert(mag.visible&&!hasRound(mag)&&!spare.visible,id+' leeres Magazin');
   at(.49);assert(!mag.visible&&spare.visible&&hasRound(spare)&&gun.mag===0,id+' Übergabe');
   const z=spare.position.y;
   at(.63);assert(spare.position.y>z+45&&gun.mag===0,id+' Einsetzen');
   at(.7);assert(!spare.visible&&mag.visible&&hasRound(mag)&&gun.mag===3,id+' Einrasten');
   if(id==='mp'){
     at(.83);assert(body.getObjectByName('Spannhebel').position.z>50,'Spannhebel fehlt');
     at(.9);assert(body.getObjectByName('Spannhebel').position.z===0,'Spannhebel klemmt');
   }
   changesOfMag.push(id);
 }
 assert(strikes.size===8,'Gleiche Kontaktposition für verschiedene Waffen');
 for(const [variant,id,part] of [['match','pistol','Kompensator'],['kurz','mp','Kurzlauf']]){
   const s=fresh(id),body=rig.scene.getObjectByName(id+'-R');
   readPose(s);assert(!body.getObjectByName(part).visible,id+' Umbau vor Wahl sichtbar');
   s.w.variant=variant;readPose(s);
   assert(body.getObjectByName(part).visible,id+' Umbau fehlt');
   if(id==='mp')assert(!body.getObjectByName('Schulterstütze').visible,'Doppelte Stütze');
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
   function empty(){
     const s=fresh(id),g=W.current(s.w);
     g.mag=0;g.left=0;
     if(id==='revolver')g.spent=6;
     W.updateWeapons(s,{reload:true},dt);
     return s;
   }
   for(const [when] of empty().w.reload.marks)for(const delta of [-.0001,.0001]){
     const s=empty(),events=[];
     s.t+=when+delta;
     W.updateWeapons(s,{},dt,e=>events.push(e));
     const before=events.length;
     W.updateWeapons(s,{blocked:true},dt,e=>events.push(e));
     for(let j=0;j<380;j++){
       s.t+=dt;W.updateWeapons(s,{},dt,e=>events.push(e));
     }
     assert(!s.w.reload&&events.length===before,id+' verspätete Aktion nach Abbruch '+when);
     cuts++;
   }
 }
 audio.reset();r.dispose();
 return {results,cuts,changes,throws,inspections,changesOfMag,strikes:strikes.size};
}"""


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',nargs='?',type=Path,default=GAME.parent)
    parser.add_argument('--gpu',action='store_true')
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
            page.evaluate("()=>{window.result=("+MEASURE+")()}")
            page.wait_for_function("!!window.go")
            page.locator("button").click()
            page.wait_for_function("window.ready!==undefined")
            data=page.evaluate("()=>{go();return result}")
            assert not errors,errors
            for row in data["results"]:
                print(row)
            print("Wechsel 100 ms nach Schuss",data["changes"])
            print("Greif- und Prüfbewegungen",data["inspections"])
            print("Magazinübergabe",data["changesOfMag"],"Nahkampfbewegungen",data["strikes"])
            print("Übergaben bei Wurfphase 0,49",data["throws"])
            print("Abbrüche vor und nach Lademarken",data["cuts"])
        finally:
            browser.close()
            host.shutdown()


if __name__=="__main__":
    main()
