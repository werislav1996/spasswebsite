"""Chrome-Abnahme für Waffen, Akustik, Treffer, Abschuss und Glasbruch, ohne Netzwerk."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
doc = (root / 'miaulennium' / os.getenv('MIA_DOCUMENT', 'MIAULENNIUM.html')).as_uri()
shots = os.getenv('MIA_SHOTS')
if shots:
    Path(shots).mkdir(parents=True, exist_ok=True)

# Mit echten OfflineAudioContexts den Pegel und die beiden Stereokanäle vergleichen.
acoustics = """async () => {
 const s=MIA.session(), sound=s.sound;
 const energy=a=>Math.sqrt(a.reduce((sum,x)=>sum+x*x,0)/a.length);
 for(const key of ['arena','teams','final','league']) {
   if (!(energy(sound.clips[key].getChannelData(0))>.03))throw Error('Ansagen '+key);
 }
 if(sound.attacks.length!==13||sound.attacks.some(buf=>!(energy(buf.getChannelData(0))>.018)))
    throw Error('Schussbank');
 if(Object.keys(sound.steps).length!==6||Object.values(sound.steps).some(buf=>!(energy(buf.getChannelData(0))>.005)))
    throw Error('Schrittbank');
 async function stereo(x, yaw, covered, detail){
    const ctx=new OfflineAudioContext(2,24000,48000), test=new MIA.Sound({sfx:70,detail});
    Object.assign(test,{ctx,steps:sound.steps,worldFx:ctx.destination});
    const actor={x,y:0,z:0};
    test.fx('foot',actor,{actor,side:1,weight:1,material:'metal'},
            {x:0,y:0,z:0,yaw},{clear:()=>!covered});
    const result=await ctx.startRendering();
    return [0,1].map(k=>energy(result.getChannelData(k)));
 }
 const l=await stereo(-5,0,false,0),r=await stereo(-5,Math.PI,false,0),wall=await stereo(-5,0,true,0);
 const far=await stereo(-27,0,false,0), spatial=await stereo(6,0,false,1);
 if(!(l[0]>2*l[1]&&r[1]>2*r[0]&&wall[0]<.5*l[0]&&far[0]===0&&spatial[1]>0))throw Error(JSON.stringify({l,r,wall,far,spatial}));
 // Echte Tempelkontakte einzeln rendern. Das erleichtert den Vergleich von
 // Schallpegel und Tonhöhe auch bei dicht aufeinander folgenden Ereignissen.
 const water=[], g=new MIA.Game({map:5,mode:'ctc',count:2,rng:()=>.4},(kind,p,d)=>{
   if(kind==='foot' && p===g.player)water.push({tick:Math.round(60*g.time),d});
 });
 g.rival.bot=false;
 Object.assign(g.player,{x:0,y:-4,z:14});
 for(let tick=0;tick<240;tick++)
   g.step(1/60,a=>a===g.player?{jump:tick===0,jumpHeld:tick<120}:{});
 if(water.map(e=>e.d.water).join()!=='swim,surface,enter,swim')throw Error('Wasserfolge');
 const measures=[];
 for(const {tick,d} of water) {
    const ctx=new OfflineAudioContext(2,24000,48000), test=new MIA.Sound({sfx:70,detail:0});
    Object.assign(test,{ctx,steps:sound.steps,worldFx:ctx.destination});
    const play=test.buffered.bind(test), rates=[];
    test.buffered=(buffer,volume,rate,...rest)=>{
      if(buffer!==sound.steps.water)throw Error('Falscher Klang');
      rates.push(rate);
      play(buffer,volume,rate,...rest);
    };
    test.fx('foot',g.player,d,g.player,g);
    test.settings.sfx=0;
    test.fx('foot',g.player,d,g.player,g);
    const rms=energy((await ctx.startRendering()).getChannelData(0));
    if(rates.length!==1 || !(rms>.001))throw Error('Doppelter oder fehlender Wasserkontakt');
    measures.push({tick,event:d.water,rms,rate:rates[0]});
 }
 const [swim,surface,enter]=measures;
 if(!(enter.rate<swim.rate && swim.rate<surface.rate && swim.rms<surface.rms && swim.rms<enter.rms))
   throw Error(JSON.stringify(measures));
 return {stereo:[l,r,wall,spatial],water:measures};
}"""


def run(browser, width, height):
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width<1000)
    page.context.set_offline(True)
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda req: errors.append(req.url[:160]))
    page.add_init_script("""let frameTime=0;
      window.requestAnimationFrame=fn=>{window.frame=fn;return 1};
      window.draw=()=>{frameTime=Math.max(frameTime,performance.now());frame(frameTime+=100);};
    """)
    page.goto(doc)
    page.evaluate('document.fonts.ready')
    page.evaluate("""()=>{
      document.querySelector('[data-page=dominion]').click();
      const s=MIA.session(),g=s.game,a=g.player,v=s.view;
      window.s=s;window.g=g;window.a=a;window.b=g.rival;
      for(const p of g.actors)p.bot=false;
      for(const p of g.actors.slice(2))p.dead=true;
      const old=v.draw;v.draw=()=>{};
      for(let i=0;i<34;i++)draw();
      v.draw=old;
      if(g.time<=0)throw Error('Start');
      a.grace=b.grace=0;
      Object.assign(a,{weapon:4,swap:0,armor:40});
      g.time=12;draw();
    }""")
    page.wait_for_function("Object.keys(s.sound.clips).length===4",polling=100)
    if width>1000:
        print('Stereo links, gedreht, hinter Wand, HRTF und Wasser', page.evaluate(acoustics), flush=True)

    def shot(label):
        if shots:
            page.screenshot(path=Path(shots)/f'{label}-{width}.jpg',quality=95)

    shot('Ego')
    page.evaluate("""()=>{
      g.hurt(b,a,14,4);g.hurt(b,a,8,4);g.hurt(a,b,21,2,false,{x:1,z:0});draw();
    }""")
    assert page.evaluate("!outgoing.hidden&&outgoing.innerText==='22' && !document.querySelector('.damage-loss').hidden")
    shot('Schaden')
    page.evaluate("g.hurt(b,a,400,10,true);draw()")
    assert page.evaluate("!frag.hidden&&frag.innerText.toLowerCase().includes('kopftreffer')&&document.querySelector('#feed .gunIcon')!==null")
    shot('Abschuss')
    page.evaluate("""()=>{
      g.spawn(b);b.health=61;b.grace=0;g.hurt(a,b,300,8);draw()
    }""")
    assert page.evaluate("!down.hidden&&down.innerText.includes('61')&&down.innerText.toLowerCase().includes('splitterkanone')&&frag.hidden&&outgoing.hidden")
    shot('Eliminiert')
    page.evaluate("""()=>{
      g.spawn(a);a.grace=0;s.settings.damageNumbers=false;g.hurt(b,a,4,2);draw();
      if(!down.hidden||!outgoing.hidden)throw Error('Rückkehr');
      const f=window.panel=g.fixtures.find(d=>!d.lamp&&d.y>0&&Math.abs(d.x)>40);
      Object.assign(a,{x:f.x+f.nx*2.65,y:f.y-1.6,z:f.z+f.nz*2.65,weapon:4,yaw:Math.atan2(-f.nx,f.nz),pitch:0,swap:0,cool:0});
      g.time+=4;s.view.draw(a,.016);
    }""")
    shot('Konsole')
    page.evaluate("""()=>{
      MIA.combat(g,a,{fire:true},1/60);
      if(!panel.broken)throw Error('Glasschaden');
      g.time+=.16;s.view.draw(a,.1);
    }""")
    shot('Glasbruch')
    page.evaluate("g.time+=.6;s.view.draw(a,.1)")
    shot('Defekt')
    assert page.evaluate("s.view.r.getContext().getError()===0")
    assert not errors,errors
    print(width,height,'Treffer, Schaden, Abschuss, Tod, Wiedereinstieg, Optionen, Zerstörung bestanden.',flush=True)
    page.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    for size in [(1440,810),(844,390),(390,844)]:
        run(browser,*size)
    browser.close()
