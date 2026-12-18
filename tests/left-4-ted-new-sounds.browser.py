"""Hörproben der drei neuen Rollen, Gefechtsmischung und Richtungsanzeige.

Die Rollen stehen an festgelegten Positionen. Der Browser verwendet die
Originalmischer, den echten WebGL-Spielbildschirm und die Modelle des Handbuchs.
L4_SHOTS benennt den Ausgabeort für den anonymisierten Hörtest und Messwerte.
"""
import base64
import json
import os
import random
from pathlib import Path
import wave

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None
NAMES = {'shield':'Schildträger','rammer':'Rammbock','acid':'Ätzer'}

SAMPLE = r"""async cfg=>{
  const {role,take=0,mode='attack',mute=false,mix=false,save=false,rotate=false}=cfg;
  const AC=window.AudioContext,bank=L4.infected,random=Math.random;
  const rate=24000,fps=32,duration=mode==='attack'&&role==='acid'?7:3.5;
  const c=new OfflineAudioContext(2,duration*rate,rate);
  const pause=c.suspend.bind(c),resume=c.resume.bind(c);
  window.AudioContext=function(){return c};
  c.suspend=c.resume=async()=>{};
  Object.defineProperty(c,'state',{get:()=> 'running'});
  let seed=2871+take*731,serial=0,maxGroups=0,maxSources=0;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const log=[],steps=[];
  L4.infected=(ctx,bus)=>bank(ctx,{...bus,
    emit:(p,b,o)=>{
      const ok=bus.emit(p,b,o);
      if(ok)log.push({tag:o.tag,offset:o.offset,t:c.currentTime+o.delay,
        end:c.currentTime+o.delay+(b.duration-o.offset)/o.rate,id:o.id,x:p.x});
      return ok;
    },step:(p,...rest)=>{steps.push(p.kind);bus.step(p,...rest)}});
  try{
    const measured=eval('('+L4.sound.toString()
      .replace('groups.add(g);','groups.add(g);maxGroups=Math.max(maxGroups,groups.size);')
      .replaceAll('count++;','count++;maxSources=Math.max(maxSources,count);')+')');
    const opt={effects:mix?67:0,voices:mix?63:0,music:mix?36:0,infected:mute?0:76};
    const snd=measured(opt);snd.init();
    const sky=['ward','street','timber'][take%3],map={surface:()=>['tile','gravel','wood'][take%3],
      zoneAt:()=>({kind:sky,inside:sky!=='street'}),floor:()=>0,tasks:[]};
    const p={id:0,x:0,z:0,y:0,yaw:0,hp:100,temp:0,speed:0,weapon:'uzi',slot:1,eye:1.62};
    const k=role==='shield'?'common':role;
    const move={shield:'melee',rammer:'charge',acid:'lob'}[role];
    const span=L4.attackTimes[move],begin=.375,release=Math.ceil((begin+span)*fps)/fps;
    const dir=take%2?1:-1,distance=(role==='rammer'?8.5:role==='acid'?6:2.1)*(1+.044*(take%4));
    const e={id:24+take,kind:k,target:0,x:dir*distance,z:take<6?distance*(take%3-1)*.26:-.1,y:0,yaw:-dir*Math.PI/2,
      variant:take%16,eye:1.62,speed:0,action:'idle',attackKind:null,wind:0,
      ...(k==='common'?{gear:'shield',shield:100,shieldOpen:0}:{})};
    const s={level:take%3*4,stage:0,heroes:[p,{...p,id:1,x:1.2}],time:0,enemies:[e],
      projectiles:[],items:[],alarm:0,open:{},defend:0,intensity:mix?.75:.1,phase:'Angriff'};
    if(mix)for(let j=0;j<27;j++)s.enemies.push({id:100+j,variant:j%16,kind:'common',
      x:-5+j%11,z:-2-j%3,y:0,speed:4,action:'hunt',victim:null,wind:0});
    const sight=()=>true;
    function tick(i){
      const t=i/fps,at=x=>i===Math.round(x*fps),ev=[];
      function send(type,pos,props){ev.push({id:++serial,kind:type,who:pos.id,x:pos.x,y:pos.y,z:pos.z,time:t,...props})}
      function warn(cue){send('warn',e,{cue,enemy:role,attackKind:move,duration:span})}
      s.time=t;
      if(rotate&&t>=.72)p.yaw=Math.PI;
      if(mix){
        if(i===0)send('say',s.heroes[1],{reason:'help',speaker:1});
        if(i%4===1){
          send('shot',p,{weapon:'uzi'});send('shot',s.heroes[1],{weapon:'m16'});
          send('impact',e,{mat:'steel'});
        }
        if(i%12===6)send('explosion',{...e,z:-4},{});
      }
      if(mode==='call'||mode==='steps'){
        if(mode==='steps'){e.action='hunt';e.speed=3.8;}
        if(at(begin))warn(take%2?'alert':'call');
      }else if(mode==='rejoin'){
        if(role==='acid'){
          const life=1.4-t;
          s.projectiles=life>0?[{kind:'acid',id:112,x:-2,y:0,z:.1,life,warn:0}]:[];
        }else if(role==='rammer'){
          e.charge=Math.max(0,.41-t);e.action=e.charge>0?'charge':'idle';
        }else {e.shield=0;}
      }else if(mode==='lateWind'){
        e.windDuration=span;e.windAt=-span*.5;e.wind=Math.max(0,span*.5-t);
        e.attackKind=e.wind?move:null;e.action=e.wind?'wind':'stun';
      }else if(mode==='plate'){
        if(at(begin))for(let j=0;j<8;j++)send('shield',e,{cue:'hit'});
        if(at(.8125)){e.shieldOpen=1.2;send('shield',e,{cue:'open'});}
        if(at(1.4375)){e.shield=0;send('shield',e,{cue:'break'});}
      }else{
        if(at(begin)){
          e.attackKind=move;e.windAt=t;e.windDuration=span;e.action='wind';
          if(role==='shield')e.shieldOpen=.8;
          warn('wind');
        }
        e.wind=t>=begin?Math.max(0,span+begin-t):0;
        if(mode==='cancel'&&t>=begin+.15625){
          e.wind=0;e.attackKind=null;e.action='stun';e.shieldOpen=0;
        }else if(t>=release){
          const u=t-release;
          e.action='attack';e.attack=Math.max(0,.42-u);
          if(u>.42)e.attackKind=null;
          if(k==='common'){
            e.shieldOpen=Math.max(0,.8-(t-begin));
            if(at(release))send('strike',e,{enemy:role,attackKind:'melee',landed:!!(take%2)});
            if(at(release+.3125))send('shield',e,{cue:'hit'});
            if(at(release+.625))send('shield',e,{cue:'break'});
          }else if(k==='rammer'){
            e.charge=Math.max(0,1-u);e.action=u<1?'charge':'stun';
            e.speed=u<1?10:0;e.x=dir*(distance-10*Math.min(1,u));
            if(at(release))send('charge',e,{cue:'run'});
            if(at(release+.84375))send('charge',e,{cue:'hit'});
            if(at(release+1)&&take%3!==1)send('charge',e,{cue:'wall'});
          }else{
            const age=u-.625;
            if(at(release))send('acid',e,{cue:'throw'});
            const a={x:dir*1.7,y:0,z:-.3,kind:'acid',id:821,radius:1.5,
              life:4.2-age,warn:Math.max(0,.7-age)};
            if(at(release+.625))send('acid',a,{cue:mode==='fizzle'?'fizzle':'land',who:e.id});
            s.projectiles=age>=0&&a.life>0&&mode!=='fizzle'?[a]:[];
          }
        }
      }
      if(mode==='pause'&&at(.5)){snd.stop();return;}
      snd.tick(s,p,map,ev,sight);
    }
    tick(0);
    const pending=[];
    for(let i=1;i<duration*fps;i++)pending.push(pause(i/fps).then(()=>{tick(i);return resume()}));
    const buffer=await c.startRendering();await Promise.all(pending);
    const data=[0,1].map(i=>buffer.getChannelData(i));
    const peak=Math.max(...data.map(a=>a.reduce((v,x)=>Math.max(v,Math.abs(x)),0)));
    const energy=(from,to)=>data.map(a=>{
      let sum=0;
      for(let i=Math.floor(from*rate);i<to*rate;i++)sum+=a[i]*a[i];
      return Math.sqrt(sum/(rate*(to-from)));
    });
    const result={role,take,mode,mix,log,steps:steps.length,peak,maxGroups,maxSources,
      attack:energy(begin,begin+span),early:energy(.384,.605),late:energy(.82,1.09),
      end:energy(duration-.31,duration),span,begin,release};
    if(save){
      const raw=new Uint8Array(buffer.length*4),view=new DataView(raw.buffer);
      for(let i=0;i<buffer.length;i++)for(let j=0;j<2;j++)view.setInt16(i*4+j*2,
        Math.round(32767*data[j][i]),true);
      let str='';
      for(let i=0;i<raw.length;i+=8192)str+=String.fromCharCode(...raw.subarray(i,i+8192));
      result.wave=btoa(str);
    }
    snd.stop();
    return result;
  }finally{window.AudioContext=AC;L4.infected=bank;Math.random=random}
}"""


def measure(page):
    results={}
    def run(role,mode='attack',take=0,filename=None,**opts):
        spec=dict(role=role,take=take,mode=mode,save=bool(filename and OUT),**opts)
        item=page.evaluate(SAMPLE,spec)
        if 'wave' in item:
            with wave.open(str(OUT/filename),'wb') as target:
                target.setparams((2,2,24000,0,'NONE',''))
                data=base64.b64decode(item.pop('wave'))
                # Gleiche angezeigte Spieldauer, auch wenn der Angriff früh endet.
                target.writeframes(data.ljust(7*24000*4,b'\0') if filename.startswith('Probe-') else data)
        assert item['peak']<.999 and item['maxGroups']<=22 and item['maxSources']<=84, item
        results[filename or f'{role}-{mode}-{take}-{opts}']=item
        return item

    def tags(row):
        return [e['tag'] for e in row['log']]

    for role in NAMES:
        wind=run(role,'lateWind')
        assert tags(wind)==['wind','cancel'] and wind['log'][0]['offset']>0,wind
        assert abs(wind['log'][0]['end']-wind['span']*.5)<.006,wind
        cancelled=run(role,'cancel')
        assert tags(cancelled)==['wind','cancel'],cancelled
        assert max(run(role,'pause')['end'])<1e-6
        assert run(role,mute=True)['peak']==0
        rejoin=run(role,'rejoin')
        live=[event for event in rejoin['log'] if event['tag']!='call']
        if role=='shield':
            assert not live,rejoin
            plate=run(role,'plate',filename='Tafel.wav')
            assert [k for k in tags(plate) if k!='call']==['block','open','break'],plate
        else:
            tag,remain=('rush',.41) if role=='rammer' else ('pool',1.4)
            assert live[0]['tag']==tag and abs(live[0]['end']-remain)<.006,rejoin
            assert 'land' not in tags(rejoin) and 'wind' not in tags(rejoin),rejoin
        if role=='acid':
            invalid=run(role,'fizzle')
            assert 'vent' in tags(invalid) and not {'pool','land'}.intersection(tags(invalid)),invalid
        if role!='shield':
            spun=run(role,rotate=True)
            assert spun['early'][0]>spun['early'][1]*2 and spun['late'][1]>spun['late'][0]*2,spun
        row=run(role,mix=True,filename='Gefecht-'+role+'.wav')
        assert row['maxGroups']>=18 and 'wind' in tags(row),row
        assert [e['tag'] for e in row['log'] if e['tag']=='wind']==['wind'],row
        print(NAMES[role], 'unter Last',row['maxGroups'],'Gruppen und',row['maxSources'],'Quellen',flush=True)
    cases=[(role,take) for role in NAMES for take in range(10)]
    random.Random(86109).shuffle(cases)
    answers=[]
    for number,(role,take) in enumerate(cases,1):
        filename=f'Probe-{number:02d}.wav'
        mode='call' if take<3 else 'steps' if take<6 else 'attack'
        row=run(role,mode,take,filename)
        answers.append(NAMES[role])
        assert row['peak']>.01 and not row['mix'],row
        side=take%2
        assert row['early'][side]>row['early'][1-side]*1.75,row
        if mode=='steps':
            assert row['steps']>2,row
        elif mode=='attack':
            onset=row['log'][0]
            assert onset['tag']=='wind' and abs(onset['t']-row['begin'])<.01,row
            assert abs(onset['end']-row['begin']-row['span'])<.01,row
            expect={'shield':{'wind','block','break'},'rammer':{'wind','rush','hit'},
                    'acid':{'wind','launch','land','pool'}}[role]
            assert expect.issubset(tags(row)),row
            if role=='rammer':
                assert ('brake' if take%3==1 else 'crash') in tags(row),row
            if role=='acid':
                pool=next(e for e in row['log'] if e['tag']=='pool')
                assert abs(pool['end']-row['release']-.625-4.2)<.01,row
    if OUT:
        listening_test(answers)
    print('30 gemischte Hörproben, Abbrüche, Restzeit, Drehung und stumme Spur bestanden.',flush=True)
    return results


def listening_test(answers):
    html="""<!doctype html><html lang="de-CH"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>LEFT 4 TED · Hörtest</title>
    <style>
    html{background:#101b1c;color:#f9f4e4;font:17px/1.5 system-ui}main{max-width:38em;margin:10vh auto;padding:1rem}
    small{letter-spacing:.12em;font-weight:bold;color:#f7c789}h1{line-height:1.1}button{font:inherit;font-weight:bold;
    background:#32484a;color:inherit;border:1px solid #819392;border-radius:6px;padding:.7rem 1rem;margin:0 .3rem .5rem 0}
    button:hover,button:focus-visible{background:#8b332e}audio{width:100%;margin:1rem auto}progress{width:100%;accent-color:#ffd597}
    </style><main><small>LEFT 4 TED · HÖRTEST</small><h1>Wer nähert sich?</h1>
    <p>Höre die Probe mit Kopfhörern an. Wiederholen ist erlaubt. Wähle den Gegner, den du erkennst.
    Nach 30 Proben siehst du, wie oft du jeden Typ richtig zugeordnet hast.</p>
    <progress value="0" max="30"></progress><h2></h2><audio controls></audio><section></section></main>
    <script>
    const keys=ANSWERS,names=[...new Set(keys)].sort(),choice=[],box=document.querySelector('section');
    const player=document.querySelector('audio'),counter=document.querySelector('h2'),bar=document.querySelector('progress');
    function next(){
      player.pause();bar.value=choice.length;
      if(choice.length===keys.length){
        counter.textContent='Deine Zuordnung';player.hidden=true;
        box.replaceChildren(...names.map(name=>{
          const p=document.createElement('p'),hits=keys.filter((n,i)=>n===name&&choice[i]===n).length;
          p.textContent=name+' · '+hits+' von 10';return p;
        }));return;
      }
      const n=String(choice.length+1).padStart(2,'0');
      counter.textContent='Probe '+n+' / 30';
      player.src='Probe-'+n+'.wav';
      for(const b of box.children)b.disabled=true;
      player.onplaying=()=>{for(const b of box.children)b.disabled=false};
    }
    for(const name of names){
      const b=document.createElement('button');b.textContent=name;
      b.onclick=()=>{choice.push(name);next()};box.append(b);
    }
    next();
    </script></html>"""
    (OUT/'Hoertest.html').write_text(html.replace('ANSWERS',json.dumps(answers,ensure_ascii=False)),encoding='utf8')


DISPLAY = """() => {
  const $=id=>document.getElementById(id);
  for(const name of ['home','panel','rain','backdrop'])$(name).hidden=true;
  document.body.dataset.screen='play';$('screen').hidden=false;$('hud').hidden=false;
  const game=L4.game({level:0,seed:1}),s=game.state,p=s.heroes[0];
  const settings={effects:60,infected:0,voices:0,quality:'low',motion:false};
  const view=L4.display(settings);view.load(game.map,s);
  const base={...s.enemies[0],id:111,variant:2,y:0,x:2.7,z:-.5,eye:1.62,action:'wind',
    speed:0,dead:false,victim:null,target:0,yaw:Math.atan2(-2.7,-.5)};
  Object.assign(p,{x:0,y:0,z:0,yaw:0,eye:1.62});
  s.enemies=[];s.events=[];s.time=20;
  window.testFrame=({role,yaw=0,area=null,aimed=false,interrupted=false,mute=true,help=false,run=false,outside=false})=>{
    settings.infected=mute?0:75;
    const m={shield:'melee',acid:'lob',rammer:'charge'}[role];
    const e={...base,kind:role==='shield'?'common':role,attackKind:m,windDuration:L4.attackTimes[m],
      windAt:s.time,wind:L4.attackTimes[m]*.7};
    if(role==='shield')Object.assign(e,{gear:'shield',shield:100,shieldOpen:.7});
    if(interrupted)Object.assign(e,{action:'stun',attackKind:null,wind:0,stun:1.3});
    if(run)Object.assign(e,{wind:0,action:'charge',charge:.76,speed:10,target:1,yaw:outside?Math.PI:base.yaw});
    s.enemies=area&&!aimed?[]:[e];
    s.projectiles=area?[{kind:area,id:82,x:.66,z:-.41,y:outside?3:0,warn:.32,radius:1.5,life:3.9}]:[];
    s.time+=.08;s.events=[];s.heroes[1].down=help;
    view.skipEvents(s);
    if(help)s.events.push({kind:'say',id:44,time:s.time,reason:'help',speaker:1,who:1,text:'Diana: Brauche Hilfe!'});
    view.draw(s,0,.04,{yaw,pitch:0});
    const arrow=$('threatBearing'),node=help?$('attackSide'):$('notice');
    const box=node.getBoundingClientRect();
    return {text:node.innerText,visible:!arrow.hidden,ring:arrow.classList.contains('hazard'),
      pointer:getComputedStyle(arrow,'::before').display!=='none',
      inside:box.left>=0&&box.right<=innerWidth+1&&box.bottom<=innerHeight+1,
      help:$('notice').innerText,err:view.renderer.getContext().getError()};
  };
  window.disposeTest=()=>view.dispose();
}"""


def display(page):
    page.evaluate(DISPLAY)
    records=[]
    def image(role,**opt):
        d=page.evaluate('a=>testFrame(a)',dict(role=role,**opt))
        assert not d['err'] and d['inside'],(opt,d)
        records.append(dict(role=role,options=opt,**d))
        return d
    for role,label in NAMES.items():
        for yaw,side in [(0,'rechts'),(3.14159,'links')]:
            d=image(role,yaw=yaw)
            assert d['visible'] and label.upper() in d['text'].upper() and side.upper() in d['text'].upper(),d
        assert not image(role,interrupted=True)['visible']
        assert not image(role,mute=False)['visible']
        d=image(role,help=True)
        assert d['visible'] and 'HILFE' in d['help'].upper() and label.upper() in d['text'].upper(),d
        if OUT:
            page.screenshot(path=OUT/f'HUD-{role}.png')
    assert image('rammer',run=True)['visible']
    assert not image('rammer',run=True,outside=True)['visible']
    aimed=image('acid',area='acidTarget',aimed=True)
    assert aimed['visible'] and aimed['ring'] and aimed['pointer'] and 'ÄTZER' in aimed['text'].upper(),aimed
    if OUT:
        page.screenshot(path=OUT/'HUD-aetzendes-Ziel.png')
    for area in ['acidTarget','acid']:
        d=image('acid',area=area)
        assert d['visible'] and d['ring'] and not d['pointer'] and 'RAUS' in d['text'].upper(),d
        if OUT:
            page.screenshot(path=OUT/f'HUD-{area}-Boden.png')
        assert not image('acid',area=area,outside=True)['visible']
    page.evaluate('disposeTest()')
    print(len(records),'stumme und hörbare Richtungsprüfungen bestanden.',flush=True)
    return records


def main():
    if OUT:
        OUT.mkdir(parents=True,exist_ok=True)
    errors=[]
    with sync_playwright() as api:
        b=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader',
                                                   '--autoplay-policy=no-user-gesture-required'])
        try:
            p=b.new_page(viewport={'width':1100,'height':650})
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto((ROOT/'left-4-ted/index.html').as_uri())
            sounds=measure(p)
            visuals=display(p)
            if OUT:
                p.goto((OUT/'Hoertest.html').resolve().as_uri())
                p.locator('audio').evaluate('a=>a.play()')
                p.locator('section button').first.click()
                assert '02 / 30' in p.locator('h2').inner_text()
                report=dict(chrome=b.version,samples=sounds,display=visuals)
                (OUT/'Messung.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
            assert not errors,errors
        finally:
            b.close()


if __name__=='__main__':
    main()
