"""Chrome-Abnahme der lokalen Vorwarnung, Beleuchtung und räumlichen Signale."""
import base64
import json
import os
from pathlib import Path
import sys
import tempfile
import wave

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1] if len(sys.argv)>1 else os.environ.get(
    "L4_SHOTS", Path(tempfile.gettempdir()) / "left-4-ted-incidents"))
OUT.mkdir(parents=True, exist_ok=True)

BOOT = """() => {
  const $=id=>document.getElementById(id);
  for(const n of ['home','backdrop','panel','rain'])$(n).hidden=true;
  $('screen').hidden=false;$('hud').hidden=false;
  document.body.dataset.screen='play';
  const options={quality:'high',motion:false,effects:0,infected:0,music:0,voices:0,direction:false};
  const view=L4.display(options);
  let map,s,p,area,start;
  window.load=(level,kind)=>{
    const game=L4.game({level,seed:287,humans:[0,1,2,3],variant:{seed:1,incident:kind}});
    map=game.map;s=game.state;s.events=[];s.enemies=[];
    if(!s.incident)throw Error('Kein Ereignis '+level+'/'+kind);
    p=s.heroes[0];area=map.zones[s.incident.zone];
    const a=s.incident;
    const prev=map.zones[s.incident.zone-1];
    const x=kind==='alarm'?a.x-.8:prev?.opening?.x??area.x;
    const z=kind==='alarm'?a.z+1.68:area.front-1.12;
    const end=kind==='alarm'?a:area.opening||area;
    const angle=Math.atan2(end.x-x,z-end.z);
    start={x,z,y:map.floor(x,z),yaw:angle,pitch:kind==='alarm'?-.077:-.046,eye:1.62};
    for(const h of s.heroes.slice(1)){h.x=map.start.x;h.z=map.start.z;h.y=map.floor(h.x,h.z);}
    s.objective=({2:'Zum Notausstieg',5:'Zur Anlieferung',6:'Zum Operationssaal',9:'Zum Brückenkopf',
      10:'Zur Lüftung'})[level]||map.name;
    view.load(map,s);
    window.fixture={map,s,p,area,start,view,options,game};
    return {start,area:area.kind,point:s.incident};
  };
  window.draw=spec=>{
    const a=s.incident,kind=a.kind,phase=spec.phase||'armed';
    const warning=kind==='alarm'?3:2;
    const at=spec.at??20;
    s.time=at+(spec.age||0);
    Object.assign(options,{quality:spec.quality||'high',motion:!!spec.motion});
    Object.assign(a,{phase,at,until:at+(phase==='warning'?warning:phase==='active'?kind==='alarm'?8:12:0)});
    Object.assign(p,start,{light:!!spec.light,prompt:'',useKind:'',progress:0},spec.eye||{});
    s.events=[];s.warning=null;s.enemies=[];s.heroes[1].down=false;
    view.skipEvents(s);
    if(spec.help){
      s.heroes[1].down=true;
      s.events.push({id:++window.serial,kind:'say',reason:'help',speaker:1,who:1,time:s.time,text:'Diana: Brauche Hilfe!'});
      s.enemies.push({kind:'springer',id:81,x:p.x-1.1,z:p.z+.5,y:p.y,eye:1.3,yaw:1.4,speed:0,variant:1,
        hp:210,wind:.32,windDuration:.46,windAt:s.time-.14,attackKind:'leap',action:'wind',target:0});
    }
    if(spec.use)Object.assign(p,{prompt:'E halten · Alarm abschalten',useKind:'task',progress:.46});
    if(spec.warning)s.warning={kind:spec.warning,x:p.x-6,z:p.z+3,until:s.time+1.4};
    if(spec.turn)p.yaw+=Math.PI;
    if(spec.skip)view.skipEvents(s);
    $('hud').classList.toggle('touch',!!spec.touch);$('hud').hidden=!!spec.clean;
    view.draw(s,0,1/60,null,!!spec.clean);
    const r=view.renderer,gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const data=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);
    let lum=0,lit=0,teal=0;
    for(let i=0;i<data.length;i+=4){
      const red=data[i],green=data[i+1],blue=data[i+2];
      lum+=.2126*red+.7152*green+.0722*blue;
      if(red+green+blue>558)lit++;
      if(green>155&&green>red*1.36&&blue>red*1.18)teal++;
    }
    const bounds={};
    for(const key of ['siteEvent','notice','callout','attackSide','use','objective','aim','threatBearing',
      'touch [data-key=use]','touch [data-key=fire]','touch [data-key=light]','slots']){
      const node=document.querySelector('#'+key),b=node.getBoundingClientRect();
      if(b.width&&b.height)bounds[key]={x:b.x,y:b.y,w:b.width,h:b.height,text:node.innerText};
    }
    return {width:w,height:h,lum:lum/(w*h),lit,teal,bounds,error:gl.getError(),calls:r.info.render.calls};
  };
  window.serial=0;
  // Für die Ortsprüfung stehen die anderen Menschen am Start. Bis zur
  // Schwelle werden Zeit und Stelle vorgegeben. Ab dort gibt ausschliesslich
  // der Spielkern die Phase und den tatsächlich angebotenen Bedienbefehl vor.
  window.sensorAction=level=>{
    const {map,s,p,area,game,view}=window.fixture;
    const a=s.incident;
    s.stage=map.tasks.filter(t=>t.z>area.front).length;
    s.time=15.04;game.nav.invalidate();
    let stand;
    for(const dz of [1.78,1.52,1.31,1.05,.88,.73,.59,.44]){
      for(const dx of [-.74,.74,-1.22,1.22,-1.53,1.53,0]){
        const x=a.x+dx,z=a.z+dz,y=map.floor(x,z);
        if(z>=area.front-.25||Math.hypot(dx,dz)>2.12||!game.nav.free(x,z,.35)||
          !game.nav.sight({x,y,z,eye:1.62},a))continue;
        stand={x,y,z,yaw:Math.atan2(-dx,dz+.73),pitch:-.08,light:false};
        break;
      }
      if(stand)break;
    }
    if(!stand)throw Error('Kein Bedienstand '+level);
    Object.assign(p,stand);
    const step=use=>game.step(1/60,{0:{yaw:stand.yaw,pitch:stand.pitch,use}});
    for(let i=0;i<3;i++)step(false);
    const prompt=p.prompt;
    for(let i=0;i<34;i++)step(true);
    view.draw(s,0,1/60);
    return {level,area:area.kind,stand,phase:a.phase,prompt,progress:p.progress,
      event:$('siteEvent').innerText,action:$('use').innerText,remaining:a.until-s.time};
  };
  window.finishSensor=()=>{
    const {game,s,p,view}=window.fixture;
    for(let i=0;i<45;i++)game.step(1/60,{0:{yaw:p.yaw,pitch:p.pitch,use:true}});
    view.draw(s,0,1/60);
    return {phase:s.incident.phase,hidden:$('siteEvent').hidden,progress:p.progress};
  };
}"""

def check_hud(data, use=False):
    boxes=data["bounds"]
    assert "siteEvent" in boxes and data["error"]==0, data
    if use:
        for key in ("notice","use","attackSide"):
            assert key in boxes, data
        assert "Alarm abschalten".upper() in boxes["use"]["text"], data
        assert "HILFE" in boxes["notice"]["text"].upper() and "SPRUNG" in boxes["attackSide"]["text"],data
    def intersection(a,b):
        return min(a["x"]+a["w"],b["x"]+b["w"])-max(a["x"],b["x"])>1 and (
            min(a["y"]+a["h"],b["y"]+b["h"])-max(a["y"],b["y"])>1)
    for key in ["siteEvent","attackSide","notice","use"]:
        if key not in boxes:
            continue
        a=boxes[key]
        assert a["x"]>=0 and a["y"]>=0 and a["x"]+a["w"]<=data["viewport"][0]+1, data
        for other,b in boxes.items():
            if key!=other and other!="threatBearing":
                assert not intersection(a,b),(key,other,data)


def visuals(page):
    page.evaluate(BOOT)
    frames={}
    def draw(label, save=True, **args):
        result=page.evaluate("a=>draw(a)", args)
        result["viewport"]=[page.viewport_size["width"],page.viewport_size["height"]]
        assert result["error"]==0 and result["lum"]>5,(label,result)
        if save:
            page.screenshot(path=str(OUT/(label+".png")))
        frames[label]=result
        return result
    page.evaluate("()=>load(6,'blackout')")
    for quality in ["high","low"]:
        for motion in [False,True]:
            name=quality+("-normal" if motion else "-reduziert")
            opts=dict(quality=quality,motion=motion)
            normal=draw(name+"-Netz",**opts)
            assert "siteEvent" not in normal["bounds"]
            levels=[normal["lum"]]
            for i in [.5,1,1.5]:
                x=draw(name+f"-Abfall-{i}",phase="warning",age=i,save=i==1 and not motion,**opts)
                levels.append(x["lum"])
                check_hud(x)
            dim=draw(name+"-Notlicht",phase="active",at=22,age=.5,**opts)
            check_hud(dim)
            levels.append(dim["lum"])
            light=draw(name+"-Lampe",phase="active",at=22,age=.6,light=True,**opts)
            final=draw(name+"-Rueckkehr",phase="done",at=34,age=1.05,**opts)
            assert all(a>b+.35 for a,b in zip(levels,levels[1:])),(name,levels)
            assert dim["lum"]<.78*normal["lum"] and dim["teal"]>12, (name,levels)
            assert light["lum"]>dim["lum"]*1.04 and abs(final["lum"]-normal["lum"])<1, (name,light,levels)
            print(name,[round(x,2) for x in levels],"Lampe",round(light["lum"],2),flush=True)
    far={"x":0,"y":0,"z":0,"yaw":3.14,"pitch":-.2}
    out=draw("Ausserhalb",eye=far,clean=True)
    out2=draw("Ausserhalb-Notlicht",phase="active",eye=far,clean=True)
    assert abs(out["lum"]-out2["lum"])<.55,(out,out2)
    for event in ["ambush","flank"]:
        before=draw(event,warning=event)
        after=draw(event+"-Drehung",warning=event,turn=True,skip=True)
        check_hud(before);check_hud(after)
        assert before["bounds"]["siteEvent"]["text"]!=after["bounds"]["siteEvent"]["text"]
    for level in [2,9,10]:
        place=page.evaluate("n=>load(n,'blackout')",level)
        assert place["area"]=={2:"carriage",9:"mill",10:"niche"}[level],place
        base=draw(f"Ort-{level}-Netz",clean=True)
        power=draw(f"Ort-{level}-Ausfall",phase="active",age=6.6,skip=True)
        assert power["lum"]<base["lum"]*.85,(level,power,base)
    for level,zone in {2:"carriage",3:"generator",4:"workshop",5:"grocery",8:"inn",11:"ticket"}.items():
        page.evaluate("n=>load(n,'alarm')",level)
        label=f"Sensor-Ort-{level}"
        pressed=page.evaluate("n=>sensorAction(n)",level)
        assert pressed["area"]==zone and pressed["phase"]=="warning",pressed
        assert "Alarm abschalten" in pressed["prompt"] and .38<pressed["progress"]<.6,pressed
        assert "SENSOR" in pressed["event"].upper() and "HALTEN" in pressed["action"].upper(),pressed
        page.screenshot(path=str(OUT/(label+".png")))
        pressed["finished"]=page.evaluate("()=>finishSensor()")
        assert pressed["finished"]["hidden"] and pressed["finished"]["phase"]=="cancelled",pressed
        frames[label]=pressed
        print("Sensor",zone,pressed["phase"],pressed["finished"]["phase"],flush=True)
    page.evaluate("()=>load(5,'alarm')")
    hand=draw("Alarm-Hilferuf",phase="warning",use=True,help=True,age=.5)
    check_hud(hand,True)
    assert '2.5 s' in hand["bounds"]["siteEvent"]["text"]
    again=draw("Sensor-Rueckkehr",phase="warning",use=True,age=1.8,skip=True,help=True)
    # Nach dem Wiedereinstieg bleibt die aktuelle Hilfe sichtbar. Der alte
    # gesprochene Satz wird durch die tatsächlich drohende Attacke ersetzt.
    assert "SPRUNG" in again["bounds"]["notice"]["text"].upper()
    assert "HILFE" in again["bounds"]["callout"]["text"].upper() and "1.2 s" in again["bounds"]["siteEvent"]["text"]
    for phase in ["armed","active","done","cancelled","skipped"]:
        item=draw("Sensor-"+phase,phase=phase,age=.25)
        assert ("siteEvent" in item["bounds"])==(phase=="active")
    for w,h in [(390,844),(844,390),(360,640),(640,360),(320,568),(568,320)]:
        page.set_viewport_size({"width":w,"height":h})
        sample=draw(f"Mobil-{w}x{h}",phase="warning",age=.7,use=True,help=True,touch=True)
        check_hud(sample,True)
        assert "touch [data-key=use]" in sample["bounds"]
    page.evaluate("()=>fixture.view.dispose()")
    return frames


AUDIO = """async spec=>{
  const {kind,phase,seconds,age=0,mute=false,team=false,sequence=false,skip=false,
    mutedEnemies=false,off=false,save=false}=spec;
  const rate=48000,fps=16,AC=window.AudioContext,random=Math.random;
  const ctx=new OfflineAudioContext(2,Math.round(rate*seconds),rate);
  const pause=ctx.suspend.bind(ctx),resume=ctx.resume.bind(ctx);
  Object.defineProperty(ctx,'state',{get:()=> 'running'});
  ctx.suspend=async()=>{};window.AudioContext=function(){return ctx;};
  let seed=1511,serial=0,groupsMax=0,sourcesMax=0;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const log=[];
  try{
    const measured=eval('('+L4.sound.toString().replace('groups.add(g);',
      'groups.add(g);groupsMax=Math.max(groupsMax,groups.size);log.push([tag,now]);')
      .replaceAll('count++;','count++;sourcesMax=Math.max(sourcesMax,count);')+')');
    const controls={music:0,effects:mute||off?0:67,infected:mute||mutedEnemies?0:70,voices:mute?0:70};
    const audio=measured(controls);audio.init();
    const p={x:0,y:0,z:0,id:0,yaw:0,hp:100,temp:0,weapon:'uzi',speed:0,slot:1},
          origin={x:-2.7,y:0,z:1.2};
    const alarm=kind==='alarm',blackout=kind==='blackout';
    const teamMate={...p,id:1,x:2.7};
    const map={indoor:()=>true,zoneAt:()=>({kind:'ward',inside:true}),floor:()=>0,tasks:[]};
    const s={level:6,stage:0,enemies:[],heroes:[p,teamMate],intensity:0,alarm:0,open:{},defend:0};
    function tick(i){
      const time=i/fps,at=22;
      s.time=at+time+age;
      const events=[];
      function add(kind,data){events.push({id:++serial,kind,...origin,time:s.time,...data});}
      if(blackout||alarm){
        const lead=alarm?3:2,total=alarm?8:10;
        const state=sequence?(time<lead?'warning':time<lead+total?'active':'done'):phase;
        const start=at+(sequence?(state==='warning'?0:state==='active'?lead:lead+total):0);
        s.incident={...origin,kind,phase:state,at:start,until:start+(state==='warning'?lead:state==='active'?total:0)};
        if(!skip&&(i===0||sequence&&(time===lead||time===lead+total)))
          add('incident',{phase:state,effect:kind,until:s.incident.until});
      }else if(kind==='flank'||kind==='ambush'){
        s.warning=time<1.5?{...origin,until:at+1.5,kind}:null;
        if(i===0&&!skip)add('approach',{effect:kind,until:at+1.5});
      }
      if(!i&&team){
        add('say',{speaker:1,who:1,reason:'help',x:2.7,z:0});
        add('warn',{enemy:'springer',cue:'wind',attackKind:'leap',who:9,duration:.46});
      }
      if(spec.stop&&i===4){audio.stop();return;}
      audio.tick(s,p,map,events,()=>true);
    }
    tick(0);
    const future=[];
    for(let i=1;i<seconds*fps;i++)future.push(pause(i/fps).then(()=>{tick(i);return resume();}));
    const buffer=await ctx.startRendering();await Promise.all(future);
    const data=[0,1].map(n=>buffer.getChannelData(n));
    function energy(a,b,channels=data){
      let sum=0,n=0;
      for(const samples of channels)for(let j=Math.round(rate*a);j<Math.round(rate*b);j++){
        sum+=samples[j]**2;n++;
      }
      return Math.sqrt(sum/n);
    }
    const result={log,groupsMax,sourcesMax,energy:energy(0,seconds),end:energy(seconds-.32,seconds),
      stereo:data.map(samples=>energy(.024,.46,[samples])),
      peak:data.reduce((m,s)=>s.reduce((a,x)=>Math.max(a,Math.abs(x)),m),0)};
    if(sequence)result.parts=alarm?[energy(.1,2.92),energy(3.35,10.82),energy(11,11.32)]:
      [energy(0,.61),energy(1.42,1.95),energy(4,6),energy(12,12.74)];
    if(save){
      const raw=new Uint8Array(buffer.length*4),v=new DataView(raw.buffer);
      for(let c=0;c<2;c++)for(let j=0;j<buffer.length;j++)
        v.setInt16(j*4+2*c,Math.min(32767,Math.max(-32768,data[c][j]*32767)),true);
      let value='';
      for(let j=0;j<raw.length;j+=8192)value+=String.fromCharCode(...raw.subarray(j,j+8192));
      result.raw=btoa(value);
    }
    audio.stop();return result;
  }finally{window.AudioContext=AC;Math.random=random;}
}"""


def audio(page):
    evidence={}
    def listen(label,kind,phase="warning",seconds=2,save=False,**params):
        spec=dict(kind=kind,phase=phase,seconds=seconds,save=save,**params)
        result=page.evaluate(AUDIO,spec)
        if save:
            with wave.open(str(OUT/(label+".wav")),"wb") as out:
                out.setparams((2,2,48000,0,"NONE",""))
                out.writeframes(base64.b64decode(result.pop("raw")))
        evidence[label]=result
        assert result["peak"]<.999 and result["groupsMax"]<=22 and result["sourcesMax"]<=84,result
        return result

    def groups(data):
        return [x[0] for x in data["log"]]

    for key,label in [("alarm","Sensor"),("blackout","Stromausfall")]:
        sample=listen(label,key,sequence=True,seconds=14,save=True)
        assert sample["stereo"][0]>sample["stereo"][1]*1.5,sample
        events=groups(sample)
        assert events.count("incident:"+key+":warning")==1 and events.count("incident:"+key+":active")==1,events
        assert events.count("switch:"+key+":warning")==1 and events.count("switch:"+key+":done")==1,events
        if key=="alarm":
            assert min(sample["parts"][:2])>sample["end"]*1.6,sample
        else:
            assert sample["parts"][0]>sample["parts"][1] and sample["parts"][-1]>sample["end"]*2,sample
        late=listen(label+"-Rueckkehr",key,phase="active",age=7 if key=="alarm" else 9,skip=True)
        assert groups(late)==["incident:"+key+":active"],late
        if key=="alarm":
            assert late["stereo"][0]>late["end"]*2,late
        prep=listen(label+"-Rest",key,age=2 if key=="alarm" else 1,skip=True)
        assert groups(prep)==["incident:"+key+":warning"]
        assert listen(label+"-stumm",key,mute=True)["peak"]==0
        assert listen(label+"-ohne-Effekte",key,off=True)["peak"]==0
        assert listen(label+"-Pause",key,stop=True)["end"]<1e-6
    for kind,label in [("flank","Flanke"),("ambush","Hinterhalt")]:
        sample=listen(label,kind,save=True,off=True)
        assert sample["stereo"][0]>sample["stereo"][1]*1.8 and sample["energy"]>.002,sample
        assert groups(sample)==["infected:"+kind]
        assert listen(label+"-stumm",kind,mutedEnemies=True,off=True)["peak"]==0
        assert listen(label+"-Rueckkehr",kind,skip=True,off=True)["peak"]==0
    quiet=listen("Entschaerft","alarm",phase="cancelled",save=True)
    assert groups(quiet)==["switch:alarm:cancelled"]
    assert not groups(listen("Ohne-Ausloesung","alarm",phase="skipped"))
    crowded=listen("Alarmsensor-Hilfe-Springer","alarm",team=True,save=True)
    assert {"speech","infected:wind","incident:alarm:warning"}.issubset(groups(crowded)),crowded
    print("Strom, Sensor, Sirene, Abschalten, Rückkehr, Flanke, Hinterhalt, Pause und Regler bestanden.",flush=True)
    return evidence


def main():
    errors=[]
    with sync_playwright() as api:
        browser=api.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader",
                                                           "--autoplay-policy=no-user-gesture-required"])
        try:
            page=browser.new_page(viewport={"width":1000,"height":563})
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.on("console",lambda m:errors.append(m.text[:1800]) if m.type=="error" else None)
            page.goto((ROOT/"left-4-ted/index.html").as_uri())
            sound=audio(page)
            pictures=visuals(page)
            assert not errors,errors
            payload=dict(chrome=browser.version,frames=pictures,mix=sound)
            (OUT/"Ergebnisse.json").write_text(json.dumps(payload,indent=2,ensure_ascii=False),encoding="utf8")
            print(len(pictures),"Ansichten geprüft. Stumme Warnungen, Blickwechsel und sechs mobile Grössen bestanden.")
        finally:
            browser.close()


if __name__=="__main__":
    main()
