"""Zeitmarken von echten Three.js-Modellen und Web-Audio-Quellen vergleichen.

python fehldruck/tests/zeitlupe.py [Bibliotheksverzeichnis]
Die Simulation wird in kleinen Schritten abgetastet. Gemessen werden die
Modellpose und der Startauftrag für den Audiopuffer, keine Lautsprecherlatenz.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


MEASURE = r"""async()=>{
 const W=await import('./weapons.js');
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
     schlitten:nodes[1].position.z,vorderschaft:nodes[2].position.z,
     hebel:groups(nodes[1])[0]?.rotation.z};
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
 return {results,cuts};
}"""


def main():
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else GAME.parent
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(root))) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel="chrome",headless=True,
            args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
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
            print("Abbrüche vor und nach Lademarken",data["cuts"])
        finally:
            browser.close()
            host.shutdown()


if __name__=="__main__":
    main()
