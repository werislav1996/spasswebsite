"""Ortung und Stummschaltung der zwölf Schauplätze im Browser.

L4_SHOTS verweist optional auf ein Verzeichnis für Stereoproben, Bildschirmbilder
und Messwerte. L4_PAGE erlaubt dieselbe Prüfung mit der gebauten Einzeldatei.
Die Prüfung ersetzt weder einen Hörtest mit Menschen noch eine Netztrennung.
"""
import base64
import json
import os
from pathlib import Path
import wave

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None
PAGE = Path(os.environ.get('L4_PAGE', ROOT/'left-4-ted/index.html')).resolve()
PILOTS = (0, 5, 9)
HABITS = ('knock', 'lean', 'sit', 'search', 'rise', 'vault', 'crawl', 'drop')

# Die Spieluhr wird nur an den tatsächlich geprüften Übergängen vorgerückt.
# Kurze Aussetzer im Hintergrund dürfen keine Warnung aus der Vergangenheit
# auslösen. Das eigentliche Signal, Panorama und der Hall kommen aus Web Audio.
SOUND = r"""
async ({level,habit,mode,view,save})=>{
  const AC=window.AudioContext,random=Math.random,rate=24000;
  const fixtures=window.audioFixtures??=[];
  const {map,state}=fixtures[level]??=L4.game({level,seed:317});
  const s={...state,scene:{...state.scene}},p={...state.heroes[0]},a=s.scene,m=map.scene;
  if(!m||!a)throw Error('Kein Schauplatz für Kapitel '+level);
  const active=m.warning,finish=active+m.duration;
  const seconds=habit?1:mode==='far'?2.7:finish+.46;
  const context=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate);
  const suspend=context.suspend.bind(context),resume=context.resume.bind(context);
  const side=view==='front'?0:1,r=habit?3:6;
  Object.assign(p,{x:m.x-r*side,y:m.y,z:m.z+(side?.16:r),speed:0,hp:100,temp:0,yaw:0});
  const e={id:178,kind:'common',x:m.x,z:m.z,y:m.y,eye:1.48,
    variant:3,speed:0,wind:0,action:'idle',dead:false};
  s.enemies=habit?[e]:[];s.heroes=[p];s.events=[];s.items=[];s.incident=null;
  s.warning=null;s.intensity=.12;s.defend=0;s.boss=false;s.alarm=0;
  let seed=1,serial=0,maxGroups=0,maxSources=0;
  const log=[],ducks=[],positions=[];
  const hide=view==='wall'||mode==='battle';
  window.AudioContext=function(){return context};
  context.suspend=context.resume=async()=>{};
  Object.defineProperty(context,'state',{get:()=> 'running'});
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  try{
    // Beobachte die regulären Kanäle statt einer vereinfachten Testmischung.
    const measured=eval('('+L4.sound.toString()
      .replace('groups.add(g);','groups.add(g);maxGroups=Math.max(maxGroups,groups.size);'+
        'log.push({tag:g.tag,t:now,priority,pan:g.pan?.pan.value,blocked:g.blocked});')
      .replaceAll('count++;','count++;maxSources=Math.max(maxSources,count);')
      .replace('duckUntil=Math.max','ducks.push(now);duckUntil=Math.max')
      .replace('g.nextPan=now+', 'if(g.tag.startsWith("scene:"))positions.push([g.pos.x,g.pos.z]);g.nextPan=now+')+')');
    const mute=mode==='mute';
    const opt={effects:mute||habit?0:75,infected:!mute&&(habit||mode==='battle')?72:0,
      voices:0,music:0};
    const snd=measured(opt);snd.init();
    let previous;
    function step(t){
      s.time=28+t;
      const events=[];
      const send=(kind,src,details={})=>{
        const ev={kind,who:src.id,x:src.x,y:src.y,z:src.z,time:s.time,id:++serial,...details};
        events.push(ev);return ev;
      };
      if(habit){
        if(t===0)send('habit',e,{cue:habit});
      }else if(mode==='far'){
        s.time=13.82+t;p.x=m.x+40;
      }else{
        const was=a.phase;
        a.phase=t>=finish?'done':t>=active?'active':'warning';
        if(mode==='cancel'&&t>=active+.33)a.phase='cancelled';
        if(mode==='skip')a.phase='skipped';
        a.at=28+(a.phase==='active'?active:0);
        a.until=28+(a.phase==='active'?finish:active);
        a.progress=Math.min(1,Math.max(0,(t-active)/m.duration));
        if(mode==='rejoin'&&was!==a.phase){snd.reset();snd.init();}
        if(was!==a.phase&&mode!=='rejoin'){
          previous=send('scene',a,{cue:a.phase,sceneKind:a.kind,until:a.until});
        }else if(previous)events.push(previous); // doppeltes Paket
        if(mode==='battle'&&t>=active&&t<active+.6){
          const attack={...e,id:212,kind:'rammer',action:'wind',attackKind:'charge',
             windAt:28+active,windDuration:.6,wind:.6-(t-active)};
          s.enemies=[attack,...Array.from({length:21},(_,i)=>({...e,id:i+300,x:e.x+i*.12,speed:3}))];
          if(t===active)send('warn',attack,{cue:'wind',enemy:'rammer',attackKind:'charge',duration:.6});
          for(let i=0;i<6;i++)send('shot',p,{weapon:'uzi'});
        }else s.enemies=[];
        if(t>=active+.33&&view==='turn')p.yaw=Math.PI;
      }
      snd.tick(s,p,map,events,(l,q)=>!hide||mode==='battle'&&q.id!==212);
    }
    step(0);
    const times=habit?[.14,.36]:mode==='far'?[.21,.63]:[.125,.25,.77,active,active+.15,
      active+.33,active+.52,active+.74,active+m.duration*.62,active+m.duration*.86,finish,finish+.18];
    const tasks=times.map(t=>suspend(t).then(()=>{step(t);return resume()}));
    const b=await context.startRendering();await Promise.all(tasks);
    const data=[b.getChannelData(0),b.getChannelData(1)];
    const energy=(from,to)=>data.map(ch=>{
      let sum=0;
      for(let i=Math.floor(from*rate);i<Math.floor(to*rate);i++)sum+=ch[i]*ch[i];
      return Math.sqrt(sum/(rate*(to-from)));
    });
    const result={level,kind:a.kind,view,mode,habit,maxSources,maxGroups,log,ducks,
      peak:Math.max(...data.map(ch=>ch.reduce((v,x)=>Math.max(v,Math.abs(x)),0))),
      start:energy(0,.37),full:energy(0,seconds),end:energy(seconds-.26,seconds)};
    if(!habit&&mode!=='far'){
      result.action=energy(active,active+.31);
      result.late=energy(active+.72,active+1.49);
      result.travel=Math.max(0,...positions.map(([x,z])=>Math.hypot(x-m.x,z-m.z)));
    }
    if(save){
      const bytes=new Uint8Array(b.length*4),v=new DataView(bytes.buffer);
      for(let i=0;i<b.length;i++)for(let j=0;j<2;j++)
        v.setInt16(i*4+j*2,Math.round(32767*data[j][i]),true);
      let str='';
      for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192));
      result.wave=btoa(str);
    }
    snd.stop();return result;
  }finally{Math.random=random;window.AudioContext=AC}
}
"""


def measure(page):
    rows = []

    def render(level, mode='normal', view='side', habit=None, name=None):
        item = page.evaluate(SOUND, dict(level=level, mode=mode, view=view, habit=habit,
                                         save=bool(OUT and name)))
        if OUT and name:
            item['file'] = name + '.wav'
            with wave.open(str(OUT/item['file']), 'wb') as dest:
                dest.setparams((2, 2, 24000, 0, 'NONE', ''))
                dest.writeframes(base64.b64decode(item.pop('wave')))
        assert item['maxGroups'] <= 22 and item['maxSources'] <= 84 and item['peak'] < .999, item
        item['tags'] = [row['tag'] for row in item.pop('log') if row['tag']]
        rows.append(item)
        return item

    def scenes(row):
        return [tag for tag in row['tags'] if tag.startswith('scene:')]

    for level in range(12):
        row = render(level, view='turn', name=f'Ort-{level+1:02d}')
        assert scenes(row) == ['scene:'+row['kind']+'.'+phase for phase in ('warning', 'active')], row
        assert row['start'][1] > row['start'][0] and max(row['action']) > .002, row
        if level in (2, 3, 4, 6):
            assert row['travel'] > 1, row
        if level not in PILOTS:
            continue
        assert row['late'][0] > row['late'][1], row
        skipped = render(level, mode='skip')
        assert not scenes(skipped), skipped
        joined = render(level, mode='rejoin')
        assert not scenes(joined), joined
        muted = render(level, mode='mute')
        assert muted['peak'] == 0, muted
        cancelled = render(level, mode='cancel', name=f'Stopp-{level+1:02d}')
        assert max(cancelled['late']) < max(row['late']), cancelled
        busy = render(level, mode='battle', name=f'Gefecht-{level+1:02d}')
        assert busy['ducks'] and 'infected:wind' in busy['tags'], busy
        distant = render(level, mode='far', name=f'Ferne-{level+1:02d}')
        assert any(tag.startswith('far:') for tag in distant['tags']), distant
    for cue in HABITS:
        front, side, wall = (render(5, view=view, habit=cue, name=f'{cue}-{view}')
                             for view in ('front', 'side', 'wall'))
        assert all(item['tags'].count('infected:habit') == 1 for item in (front, side, wall)), front
        assert abs(front['start'][0]-front['start'][1]) < .001, front
        assert side['start'][1] > 1.6*side['start'][0], side
        assert max(wall['start']) < max(side['start']), wall
    assert render(5, mode='mute', habit='knock')['peak'] == 0
    return rows

# Derselbe HUD-Pfad wie beim Spielen. Die drei Schalter werden mit echter
# Geometrie, Reichweitenprüfung und der normalen Aktionstaste getestet.
HUD = r"""
({level,touch,images})=>{
  const $=id=>document.getElementById(id);
  for(const id of ['home','panel','backdrop','rain'])$(id).hidden=true;
  $('screen').hidden=false;$('hud').hidden=false;
  $('hud').classList.toggle('touch',touch);
  document.body.dataset.screen='play';
  const game=L4.game({level,seed:317,humans:[0,1,2,3]}),{map,state:s}=game;
  const p=s.heroes[0],a=s.scene,m=map.scene,target=m.control||m;
  const options={quality:'low',effects:0,infected:0,music:0,voices:0,motion:false};
  s.enemies=[];s.items=[];s.events=[];s.warning=s.incident=null;
  s.stage=map.tasks.filter(t=>t.z>m.z).length;
  s.time=29;s.objective=map.name;
  if(s.rescue){s.rescue.phase='defend';a.side=1;}
  Object.assign(p,{x:target.x-1.7,z:target.z+4.5,y:target.y,yaw:0,light:true});
  const snap=(phase,age=.25)=>{
    const span=phase==='warning'?m.warning:m.duration;
    Object.assign(a,{phase,at:s.time-age,until:s.time-age+span,
      progress:phase==='done'?1:phase==='active'?age/span:0});
    const state=JSON.parse(JSON.stringify(s)),viewer=state.heroes[0];
    L4.hud(state,0,null,0,null,{viewer,yaw:p.yaw,scene:m,motion:false});
    const hint=$('siteEvent'),r=hint.getBoundingClientRect(),aim=$('aim').getBoundingClientRect();
    return {text:hint.innerText,hidden:hint.hidden,arrow:hint.children[0].style.transform,
      phase:hint.dataset.phase,overflow:hint.scrollWidth-hint.clientWidth,
      width:r.width,x:r.x,right:r.right,height:r.height,bottom:r.bottom,centre:aim.top,
      prompt:$('use').innerText,button:!document.querySelector('#touch [data-key=use]').hidden};
  };
  const before=snap('armed'),warning=snap('warning');p.yaw=Math.PI;
  const turned=snap('warning');p.yaw=0;
  const joined=snap('active',.71),done=snap('done'),skipped=snap('skipped');
  s.warning={kind:'flank',x:p.x+4,z:p.z+1,until:s.time+1.4};
  const flank=snap('warning');s.warning=null;
  s.heroes[1].down=true;
  const helping=snap('warning');s.heroes[1].down=false;
  const report={level,touch,width:innerWidth,height:innerHeight,before,warning,turned,
    joined,done,skipped,flank,helping};
  if(m.control){
    game.nav.invalidate();
    let stand;
    for(const dz of [1.67,1.22,.9,.45])for(const dx of [0,-.75,.75,-1.2,1.2]){
      const x=target.x+dx,z=target.z+dz,y=map.floor(x,z);
      if(stand||!game.nav.free(x,z,.35)||!game.nav.sight({x,y,z,eye:1.62},target))continue;
      stand={x,y,z,yaw:Math.atan2(-dx,dz),pitch:-.11};
    }
    if(!stand)throw Error('Schalter versperrt '+level);
    Object.assign(p,stand);
    const step=use=>game.step(1/60,{0:{yaw:p.yaw,pitch:p.pitch,use}});
    step(false);step(false);
    const prompt=snap('warning');
    report.control={label:m.control.label,prompt};
    step(true);
    report.stopped=a.phase;
    report.reason=a.reason;
    report.after=snap(a.phase);
    if(images){
      Object.assign(p,{...stand,prompt:'E · '+m.control.label,useKind:'use'});
      snap('warning');
      const view=window.sceneView??=L4.display(options);
      view.load(map,s);
      const state=JSON.parse(JSON.stringify(s));
      state.events=[{kind:'scene',cue:'warning',sceneKind:m.kind,id:99,time:s.time}];
      view.skipEvents(state);
      const shot=view.draw(state,0,1/60);
      report.fresh=shot.length;
      report.rotation=view.camera.rotation.z;
    }
  }
  return report;
}
"""


def display(browser, errors):
    rows = []
    for mode, width, height, touch, levels in (
        ('Maus', 1100, 650, False, range(12)),
        ('Hybrid', 1024, 620, False, PILOTS),
        ('Quer', 800, 375, True, PILOTS),
        ('Hoch', 360, 660, True, PILOTS),
    ):
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=mode!='Maus',
                                reduced_motion='reduce')
        try:
            page.on('pageerror', lambda exc: errors.append(str(exc)))
            page.goto(PAGE.as_uri())
            page.evaluate('document.fonts.ready')
            for level in levels:
                images = bool(OUT and level in PILOTS and mode != 'Hybrid')
                row = page.evaluate(HUD, dict(level=level, touch=touch, images=images))
                row['mode'] = mode
                rows.append(row)
                for key in ('before', 'done', 'skipped', 'helping'):
                    assert row[key]['hidden'], (key, row)
                assert row['flank']['phase'] == 'flank', row
                assert row['turned']['arrow'] != row['warning']['arrow'], row
                for key in ('warning', 'joined', 'turned'):
                    item = row[key]
                    assert not item['hidden'] and 0 <= item['x'] < item['right'] <= width, (key, row)
                    assert item['overflow'] <= 1 and item['bottom'] < height/2, (key, row)
                if level in PILOTS:
                    control = row['control']
                    assert control['label'].upper() in control['prompt']['prompt'].upper(), row
                    assert control['prompt']['button'] and row['stopped'] == 'cancelled', row
                    assert row['reason'] == 'switch' and row['after']['hidden'], row
                if images:
                    assert row['fresh'] == 0 and row['rotation'] == 0, row
                    page.screenshot(path=str(OUT/f'{mode}-{level+1:02d}.png'))
        finally:
            page.close()
    return rows


def main():
    if OUT:
        OUT.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as api:
        browser = api.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader',
                                       '--autoplay-policy=no-user-gesture-required'])
        try:
            page = browser.new_page(viewport={'width':1100, 'height':650})
            page.on('pageerror', lambda exc: errors.append(str(exc)))
            page.goto(PAGE.as_uri())
            audio = measure(page)
            print(f'{len(audio)} Tonfälle bestanden', flush=True)
            hud = display(browser, errors)
            print(f'{len(hud)} HUD-Fälle bestanden', flush=True)
            assert not errors, errors
            if OUT:
                result = dict(chrome=browser.version, audio=audio, hud=hud)
                (OUT/'Messungen.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf8')
        finally:
            browser.close()


if __name__ == '__main__':
    main()
