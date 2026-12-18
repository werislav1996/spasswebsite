"""C2/C3. Reproduzierbare Mitschnitte des Spielmixers mit den lokalen Ressourcen in Chrome."""
import base64
import json
import os
from pathlib import Path
import wave

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
RATE = 48000

# Der Offline-Kontext erhält dieselben Zustände und Ereignisse wie der
# Echtzeitmischer. Das Messgerät am Musikbus ist ohne Rückkopplung angeschlossen.
RENDER = """async spec=>{
  const {level=3,scene,seconds,speaker=0}=spec,rate=48000,fps=16;
  const ctx=new OfflineAudioContext(2,Math.round(rate*seconds),rate);
  const freeze=ctx.suspend.bind(ctx),thaw=ctx.resume.bind(ctx);
  const AC=window.AudioContext,random=Math.random,bank=L4.speechBank,voices=L4.teamVoices;
  const infected=L4.infected, calls=[],meter=[],starts=[],sources=[],pool=new Set();
  let meterNode,seed=2038,serial=0;
  const map=L4.map(level),exit=map.exit,y=map.floor(exit.x,exit.z);
  const heroes=[0,1,2,3].map(id=>({id,x:exit.x+(id?1.6:0),y,z:exit.z,yaw:0,pitch:0,
      hp:100,temp:0,reload:0,weapon:'uzi',slot:1,speed:0}));
  const s={level,heroes,enemies:[],stage:map.tasks.length,time:0,open:{},intensity:0,alarm:0,phase:'Erkundung'};
  const mix=scene==='mix',theme=scene==='theme',arrival=scene==='arrival';
  const measure=['basis','duck','sob','rage'].includes(scene);
  const sight=L4.nav(map,s).sight;
  const controls={music:theme||mix||measure||scene==='stop'?36:0,
    effects:theme||scene==='mute'?0:67,...spec.controls};
  if(scene==='mute')controls.music=0;
  const makeGain=ctx.createGain.bind(ctx);
  ctx.createGain=()=>{
    const g=makeGain(),connect=g.connect.bind(g);
    g.connect=(node,...args)=>{
      if(node instanceof DynamicsCompressorNode&&Math.abs(g.gain.value-.36)<.0001){
        meterNode=ctx.createAnalyser();meterNode.fftSize=1024;connect(meterNode);
      }
      return connect(node,...args);
    };
    return g;
  };
  for(const key of ['createOscillator','createBufferSource']){
    const make=ctx[key].bind(ctx);
    ctx[key]=()=>{
      const src=make(),start=src.start.bind(src),stop=src.stop.bind(src);
      const span={from:Infinity,until:Infinity};
      src.start=(time,...rest)=>{
        span.from=time??ctx.currentTime;
        sources.push(span);starts.push(span.from);
        if(src.buffer&&!src.loop)span.until=span.from+src.buffer.duration;
        return start(time,...rest);
      };
      src.stop=time=>{span.until=Math.min(time??ctx.currentTime,span.until);return stop(time);};
      return src;
    };
  }
  window.AudioContext=function(){return ctx;};
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  Object.defineProperty(ctx,'state',{get:()=> 'running'});
  ctx.suspend=async()=>{};
  // Stummes Vergleichssignal bei unverändertem Vorrang, gleicher Hüllkurve
  // und identischer Anzahl der Quellen. Funk und Schüsse laufen dabei weiter.
  if(spec.withoutEnemy)L4.infected=(c,bus)=>infected(c,{...bus,
    emit:(e,clip,meta)=>bus.emit(e,clip,{...meta,gain:0})});
  L4.speechBank=spec.fallback?undefined:context=>{
    const b=bank(context);
    return {get(e,l){const result=b.get(e,l);if(result)pool.add(result);return result;}};
  };
  L4.teamVoices=context=>{
    const get=voices(context);
    return (e,l)=>{
      const clip=get(e,l);
      calls.push({at:+ctx.currentTime.toFixed(3),speaker:e.speaker,reason:e.reason,
        recorded:pool.has(clip),seconds:clip?.duration||0});
      // Das Vergleichssignal lässt den zeitlichen Verlauf und die Absenkung
      // stehen. Ausschliesslich die beiden dringenden Sprachclips bleiben leer.
      if(spec.reference&&['warning','grab'].includes(e.reason)){
        return ctx.createBuffer(1,clip.length,clip.sampleRate);
      }
      return clip;
    };
  };
  try{
    const audio=L4.sound(controls);audio.init();
    let prior;
    function frame(i){
      const t=i/fps,at=a=>i===Math.round(a*fps);
      const events=[],add=(kind,props={})=>{
        const e={id:++serial,time:t,x:exit.x,y,z:exit.z,kind,...props};events.push(e);return e;
      };
      function say(id,reason,enemy='springer'){
        const p=heroes[id];
        return add('say',{x:p.x,z:p.z,who:id,speaker:id,reason,enemy});
      }
      s.time=t;
      if(scene==='preview'){
        if(!i){
          if(spec.team)audio.previewVoice();
          else audio.preview('springer','wind','leap',L4.attackTimes.leap);
        }
        if(spec.switchOff&&at(.125)){
          controls[spec.team?'voices':'infected']=0;audio.mix();
        }
        return;
      }
      if(scene==='rear'){
        // Gleichzeitig Hilfe von rechts und ein echter Angriff hinter der
        // linken Schulter. Die beiden Regler bestimmen die Referenzsignale.
        const age=t-.5,d=L4.attackTimes.leap;
        const e={id:91,kind:'springer',x:exit.x-2.6,z:exit.z+2,y,speed:0,
          windAt:.5,windDuration:d,wind:Math.max(0,d-age),action:'wind',attackKind:'leap'};
        s.enemies=age>=0&&age<d?[e]:[];
        if(at(.5)){
          add('warn',{enemy:e.kind,x:e.x,z:e.z,who:e.id,cue:'wind',attackKind:'leap',duration:d});
          say(1,'help');
          if(spec.shots)add('shot',{weapon:'m16',who:0});
        }
        if(spec.switchOff&&at(.625)){
          controls[spec.switchOff]=0;audio.mix();
        }
      }
      const part=theme?Math.floor(t/5):mix?Math.min(4,Math.floor(t/2.5)):measure?3:0;
      s.phase=['Erkundung','Spannungsaufbau','Angriff','Höhepunkt','Erholung'][part];
      s.intensity=[.07,.36,.68,.96,.15][part];
      s.boss=(theme&&t>=15.5&&t<18.5&&!spec.noBoss)||(mix&&t>=5&&t<6.5);
      if(mix||arrival||scene==='stop'||scene==='mute'){
        const phase=t<8?'approach':t<10?'boarding':'depart';
        s.rescue={kind:map.rescue.kind,phase,arrivalAt:8,phaseAt:phase==='approach'?0:phase==='boarding'?8:10};
        if(at(8)||at(10))add('rescue',{phase,vehicle:map.rescue.kind});
        if(spec.reference&&phase==='depart'){
          // Ein laufender Alarm und Koloss aus dem letzten Spielstand dürfen
          // im Abspann keine neue Gefechtsmusik oder Sirene auslösen.
          s.alarm=5;s.boss=true;s.phase='Höhepunkt';s.intensity=.99;
        }
        if(mix){
          if(t>4.7&&t<9.4&&i%2===0){
            for(let j=0;j<4;j++)add('shot',{weapon:['uzi','m16','pump','pistol'][j],who:j,x:exit.x+j-1,z:exit.z-4});
            add('impact',{mat:'steel',z:exit.z-6});
          }
          if(at(2))say(0,'approach');
          if(at(6)){add('warn',{enemy:'springer',who:88,z:exit.z-4,cue:'wind',
            attackKind:'leap',duration:L4.attackTimes.leap});say(1,'warning');}
          if(at(8))say(0,'boarding');
          if(at(8.375)){add('grab',{target:2,who:88,enemy:'springer'});say(2,'grab');}
          if(at(10))say(0,'depart');
        }
      }
      if(scene==='clip'&&at(0))say(speaker,'warning');
      if(scene==='team'){
        for(const [time,id,reason] of [[0,0,'warning'],[2.25,1,'grab'],[4.5,2,'help'],[6.75,3,'rescue'],
          [9,0,'revived'],[11.25,1,'action'],[13.5,2,'boarding'],[15.75,3,'depart']]){
          if(at(time))say(id,reason);
        }
      }
      if((scene==='duck'||scene==='stop'||scene==='mute')&&at(.5))say(3,'help');
      if((scene==='sob'||scene==='rage')&&at(.5)){
        const raging=scene==='rage';
        s.enemies=[{id:87,kind:'trauernde',rage:raging?1:0,rageAt:raging?t:null,
          x:exit.x+1.6,y,z:exit.z-2.4,speed:0,action:raging?'hunt':'idle'}];
        add('warn',{who:87,enemy:'trauernde',cue:raging?'rage':'call'});
      }
      if(scene==='priority'){
        if(at(0))say(3,'action');
        if(at(.125)){say(3,'move');prior=say(3,'grab');say(1,'rescue');}
        if(at(.25))events.push(prior);
        if(at(.375))say(3,'grab');
        if(at(1.4))say(3,'help');
        if(at(2.6))say(3,'boarding');
        if(at(2.75))say(3,'depart');
        if(at(3.6))add('say',{speaker:0,reason:'alarm',time:.01});
      }
      if(scene==='stop'&&at(.75))audio.stop();
      if(scene==='slider'&&at(0))say(3,'alarm');
      if(scene==='slider'&&at(.125)){controls.effects=0;audio.mix();}
      if(meterNode){
        const values=new Float32Array(1024);meterNode.getFloatTimeDomainData(values);
        meter.push([t,Math.sqrt(values.reduce((a,v)=>a+v*v,0)/values.length)]);
      }
      audio.tick(s,heroes[0],map,events,sight);
    }
    frame(0);
    const pending=[];
    for(let i=1;i<seconds*fps;i++)pending.push(freeze(i/fps).then(()=>{frame(i);return thaw();}));
    const buffer=await ctx.startRendering();
    await Promise.all(pending);
    const channels=[0,1].map(c=>buffer.getChannelData(c));
    const rms=(from,to,stereo=channels)=>{
      let power=0,n=0;
      for(const data of stereo)for(let j=Math.floor(rate*from);j<Math.floor(rate*to);j++){
        power+=data[j]*data[j];n++;
      }
      return Math.sqrt(power/n);
    };
    const peak=Math.max(...channels.map(data=>data.reduce((a,v)=>Math.max(a,Math.abs(v)),0)));
    const peakSources=Math.max(...starts.map(t=>sources.filter(q=>q.from<=t&&t<q.until).length));
    const stats={calls,peak,peakSources,energy:rms(0,seconds),end:rms(seconds-.45,seconds)};
    if(scene==='rear'){
      stats.stereo=channels.map(c=>rms(.534,.878,[c]));
      stats.controls=spec.controls;
      stats.afterMute=rms(1.05,1.55);
      if(spec.keep)window[spec.keep]=channels;
      if(spec.diff){
        stats.delta=Object.fromEntries(spec.diff.map(key=>{
          const reference=window[key];
          const pair=channels.map((channel,c)=>channel.map((x,j)=>x-reference[c][j]));
          return [key,rms(.52,.93,pair)];
        }));
      }
    }
    if(theme){
      stats.phases=[0,1,2,3,4].map(k=>({rms:rms(k*5,k*5+5),
        sources:starts.filter(t=>t>=k*5&&t<k*5+5).length}));
      stats.boss=rms(15.5,16.5);
    }
    if(mix||arrival){
      stats.vehicle=[[1,4],[7,8.5],[8.8,9.9],[11,14.8]].map(([a,b])=>channels.map(c=>rms(a,b,[c])));
    }
    if(mix){
      // Aus zwei Durchläufen mit identischem Rauschen und identischen Salven
      // die Änderung am fertig komprimierten Ausgang messen.
      if(!spec.reference&&!spec.withoutEnemy)window.voicedMix=channels;
      else{
        stats.relativeChange={};
        for(const call of calls.filter(c=>c.reason==='warning'||c.reason==='grab')){
          const length=spec.withoutEnemy?(call.reason==='warning'?L4.attackTimes.leap:.33):call.seconds;
          const first=Math.round((call.at+.026)*rate),until=Math.round((call.at+length-.022)*rate);
          let sum=0,power=0;
          for(let c=0;c<2;c++)for(let i=first;i<until;i++){
            sum+=(window.voicedMix[c][i]-channels[c][i])**2;
            power+=channels[c][i]**2;
          }
          stats.relativeChange[call.reason]=Math.sqrt(sum/power);
        }
        let power=0;
        for(let c=0;c<2;c++)for(let i=14*rate;i<15*rate;i++)power+=(window.voicedMix[c][i]-channels[c][i])**2;
        stats.frozenCombat=Math.sqrt(power/(2*rate));
        if(spec.withoutEnemy)delete window.voicedMix;
      }
    }
    if(measure)stats.meter=meter;
    if(spec.save){
      const raw=new Uint8Array(buffer.length*4),view=new DataView(raw.buffer);
      for(let c=0;c<2;c++)for(let i=0;i<buffer.length;i++){
        view.setInt16(i*4+2*c,Math.max(-32768,Math.min(32767,channels[c][i]*32767)),true);
      }
      let binary='';
      for(let i=0;i<raw.length;i+=8192)binary+=String.fromCharCode(...raw.subarray(i,i+8192));
      stats.pcm=btoa(binary);
    }
    return stats;
  }finally{
    window.AudioContext=AC;L4.teamVoices=voices;L4.infected=infected;L4.speechBank=bank;Math.random=random;
  }
}"""


def run(out):
    results = {}
    names = ["Martin", "Diana", "Lara", "Ted"]
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required"])
        try:
            page = browser.new_page()
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.goto((ROOT / "left-4-ted/index.html").as_uri())
            if out:
                out.mkdir(exist_ok=True, parents=True)

            def capture(label, scene, seconds, save=True, **kwargs):
                data = page.evaluate(RENDER, dict(scene=scene, seconds=seconds, save=bool(out and save), **kwargs))
                if "pcm" in data:
                    with wave.open(str(out / (label + ".wav")), "wb") as wav:
                        wav.setparams((2, 2, RATE, 0, "NONE", ""))
                        wav.writeframes(base64.b64decode(data.pop("pcm")))
                results[label] = data
                print(f"{label:20} RMS {data['energy']:.5f} Spitze {data['peak']:.3f} Quellen {data['peakSources']}", flush=True)
                assert 0 <= data["peak"] < .999 and data["peakSources"] <= 86, label
                return data

            for speaker, name in enumerate(names):
                voice = capture(name, "clip", 2.25, speaker=speaker)
                assert len(voice["calls"]) == 1 and voice["energy"] > .01
                assert voice["calls"][0]["recorded"] == (speaker != 3)
                if speaker != 3:
                    fallback = capture(name + "-Ersatz", "clip", 2.25, speaker=speaker, fallback=True)
                    assert not fallback["calls"][0]["recorded"] and fallback["energy"] > .01
            team = capture("Team", "team", 18)
            assert [call["reason"] for call in team["calls"]] == [
                "warning", "grab", "help", "rescue", "revived", "action", "boarding", "depart"]
            assert all(c["recorded"] == (c["speaker"] != 3) for c in team["calls"])
            priority = capture("Vorrang", "priority", 4.25)
            assert [call["reason"] for call in priority["calls"]] == ["action", "grab", "help", "boarding", "depart"], priority
            assert capture("Stumm", "mute", 2, False)["peak"] == 0
            assert capture("Pause", "stop", 2, False)["end"] < 1e-6
            assert capture("Regler", "slider", 2, False)["end"] < 1e-6
            normal = capture("Musik", "basis", 3, False)
            duck = capture("Ruf", "duck", 3, False)
            sob = capture("Schluchzen", "sob", 3, False)
            rage = capture("Ausbruch", "rage", 3, False)
            for window, start, end in [("inCall", .69, .99), ("afterCall", 2.5, 2.99)]:
                def mean(data):
                    levels = [x for t, x in data["meter"] if start <= t < end]
                    return sum(levels) / len(levels)
                for check in [duck, sob, rage]:
                    check[window] = mean(check) / mean(normal)
            assert 0 < duck["inCall"] < .4 and duck["afterCall"] > .9, duck
            assert abs(sob["inCall"] - 1) < .01 and abs(sob["afterCall"] - 1) < .01, sob
            assert 0 < rage["inCall"] < .5 and rage["afterCall"] > .95, rage
            def rear(label, team, enemy, effects=0, save=False, **extra):
                controls = dict(voices=team, infected=enemy, effects=effects, music=0)
                return capture(label, "rear", 2, save, controls=controls, **extra)

            only_team = rear("Hilfe-rechts", 70, 0, keep="teamRef")
            only_enemy = rear("Sprung-links-hinten", 0, 70, keep="enemyRef")
            both = rear("Hilfe-und-Sprung", 70, 70, save=True, diff=["teamRef", "enemyRef"])
            left, right = only_team["stereo"]
            assert right > 1.7 * left and only_team["calls"][0]["reason"] == "help", only_team
            left, right = only_enemy["stereo"]
            assert left > 1.7 * right and not only_enemy["calls"], only_enemy
            assert min(both["delta"].values()) > .01, both
            assert rear("Alle-aus", 0, 0, shots=True)["peak"] == 0
            assert rear("Nur-Geraeusche", 0, 0, 70, shots=True)["energy"] > .006
            for team in [False, True]:
                slider = "voices" if team else "infected"
                prefix = "Team" if team else "Gegner"
                def sample(volume, off=False):
                    controls = {"effects": 0, "music": 0, "voices": 0, "infected": 0, slider: volume}
                    label = prefix + ("-Abbruch" if off else f"-Probe-{volume}")
                    return capture(label, "preview", 2, False, controls=controls, team=team, switchOff=off)
                assert sample(0)["peak"] == 0
                assert sample(70)["energy"] > sample(12)["energy"] * 2
                muted = sample(70, True)
                assert muted["energy"] > .001 and muted["end"] < 1e-6, muted
                cut = rear(prefix + "-Raum-stumm", 70 if team else 0, 0 if team else 70, switchOff=slider)
                assert cut["peak"] > .01 and cut["afterMute"] < 1e-5, cut
            print("Hilfe und Angriff von hinten am Stereoausgang getrennt nachgewiesen.", both["delta"])
            for num, vehicle in enumerate(["Lok", "Heli", "Gondel"]):
                level = 4 * num + 3
                music = capture(f"Motiv-{num+1}", "theme", 25, level=level)
                phases = music["phases"]
                assert min(p["rms"] for p in phases) > .001
                assert phases[3]["sources"] > phases[0]["sources"] and phases[2]["sources"] > phases[4]["sources"]
                if not num:
                    base = capture("Ohne-Koloss", "theme", 25, False, level=level, noBoss=True)
                    assert music["boss"] > base["boss"] * 1.1
                ride = capture(vehicle, "arrival", 15, level=level)
                assert min(max(pair) for pair in ride["vehicle"]) > .002
                mix = capture("Gefecht-" + vehicle, "mix", 15, level=level)
                expected = ["approach", "warning", "boarding", "grab", "depart"]
                assert [e["reason"] for e in mix["calls"]] == expected, mix
                assert all(e["recorded"] for e in mix["calls"]), mix
                ref = capture("Vergleich-" + vehicle, "mix", 15, False, level=level, reference=True)
                assert ref["frozenCombat"] < 1e-5, ref["frozenCombat"]
                changes = ref["relativeChange"]
                print("Änderung gegenüber Gefecht ohne Sprachsignal", changes)
                assert changes["warning"] > .8 and changes["grab"] > .8, changes
                enemy = capture("Gegnervergleich-" + vehicle, "mix", 15, False, level=level, withoutEnemy=True)
                assert enemy["peakSources"] == mix["peakSources"]
                print("Änderung am Ausgang gegenüber Gefecht ohne Gegnerlaut", enemy["relativeChange"])
                assert min(enemy["relativeChange"].values()) > .15, enemy["relativeChange"]
            assert not errors, errors
            return {"chrome": browser.version, "rate": RATE, "recordings": results}
        finally:
            browser.close()


if __name__ == "__main__":
    directory = Path(os.environ["L4_SHOTS"]) if os.environ.get("L4_SHOTS") else None
    report = run(directory)
    if directory:
        (directory / "score.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print("Stimmen, Vorrang, Musikabsenkung, drei Motive und Rettungsphasen bestanden.")
