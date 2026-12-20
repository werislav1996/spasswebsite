"""Vier Chrome-Profile gegen den lokalen Koop-Dienst mit zwei echten Streamabbrüchen.

Die Testuhr hält für den Vergleich der gerenderten Bilder an. Startaufstellung
und Feuerkontakt sind vorgegeben. Eingaben, Simulation und Wiederverbindung
laufen über die Spielmodule und den Raumserver.
"""
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SERVER = r"""
const service=require('./left-4-ted/server.cjs').createService(),create=L4.game;
let mode,remaining=0,cut=null;
L4.game=opts=>{
  const game=create({...opts,seed:418}),{step,state:s}=game;
  s.items=[];s.enemies=[];s.projectiles=[];
  const starts=[[0,0,0,-.43],[0,-1.25,Math.PI,0],[-2.5,1.6,.87,-.19],[2.5,1.6,-.87,-.19]];
  starts.forEach(([x,z,yaw,pitch],i)=>Object.assign(s.heroes[i],{x,y:0,z,yaw,pitch,hp:i===1?1:100}));
  game.step=(dt,inputs)=>{
    if(!remaining || (cut!=null&&!s.heroes[cut].bot))return;
    if(mode==='jump'&&remaining===25&&!inputs[1]?.jump)return;
    if(mode==='help'&&!inputs[0]?.use)return;
    if(mode==='jump'&&remaining===1)
      s.projectiles.push({id:955,kind:'fire',owner:3,x:0,y:0,z:-1.25,life:.04,radius:.35});
    step(dt,inputs);remaining--;
  };
  return game;
};
service.server.listen(0,'127.0.0.1',()=>console.log(service.server.address().port));
require('node:readline').createInterface({input:process.stdin}).on('line',cmd=>{
   const [task,n,i]=cmd.split(' ');
   mode=task;remaining=+n;cut=i==null?null:+i;
   if(cut!=null){
     const room=[...service.rooms.values()][0];
     [...room.players].find(p=>p.hero===cut).channel.end();
   }
});
"""

PROBE = r"""()=>{
 const display=L4.display,models=L4.models,connect=L4.connect;
 const probe=window.probe={back:[],events:[],contacts:[],bots:[]};
 L4.connect=async(url,options,receive,msg)=>{
   let previous;
   const api=await connect(url,options,(f,recovered)=>{
     const q=f.state?.heroes[1];
     if(q){
       if(recovered)probe.back.push(f.state.time);
       for(const a of f.state.heroes)if(a.bot&&!probe.bots.includes(a.id))probe.bots.push(a.id);
       // Erstes Bild unmittelbar nach Empfang, bevor die Interpolation ausläuft.
       if(!recovered&&previous?.airborne&&!q.airborne)probe.contacts.push([q.y,api.sample().heroes[1].y]);
       previous=q;
     }
     receive(f,recovered);
   },msg);
   return api;
 };
 L4.models=(scene,...args)=>{probe.scene=scene;return models(scene,...args)};
 L4.display=options=>{
   const view=display(options),draw=view.draw;
   view.draw=(s,id,...args)=>{
     const events=draw(s,id,...args);
     probe.events.push(...events.filter(ev=>ev.kind==='revive').map(ev=>[ev.id,ev.time]));
     const [p,q]=s.heroes;
     window.frame={id,t:s.time,human:!p.bot&&!q.bot,help:p.useKind,action:p.aidTarget,progress:p.progress,
       down:q.down,y:q.y,air:q.airborne,landed:q.landedAt,saved:p.revives};
     return events;
   };
   return view;
 };
}"""


def run(browser, server):
    port = int(server.stdout.readline())
    pages, errors = [], []

    def command(line):
        server.stdin.write(line + '\n')
        server.stdin.flush()

    def compare(title, condition):
        for p in pages:
            p.wait_for_function("window.frame && frame.human && (" + condition + ")")
        frames = [p.evaluate('frame') for p in pages]
        assert [s.pop('id') for s in frames] == [0, 1, 2, 3]
        assert all(f == frames[0] for f in frames), frames
        print(title, frames[0], flush=True)
        return frames[0]

    for i in range(4):
        p = browser.new_page(viewport={'width': 800, 'height': 500})
        pages.append(p)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.add_init_script("localStorage.setItem('left-4-ted.v1',JSON.stringify({options:{effects:0,music:0,quality:'low'}}))")
        p.goto((ROOT / 'left-4-ted/index.html').as_uri())
        p.evaluate(PROBE)
        p.click('#coop')
        p.fill('#url', 'http://127.0.0.1:' + str(port))
        if i == 0:
            p.click('#host')
            p.click('#start')
            code = p.locator('.ticket').inner_text().split()[-1]
        else:
            p.fill('#code', code)
            p.click('#join')
            p.wait_for_selector('.ticket')
    host, patient, *observers = pages
    host.wait_for_function("document.querySelector('[data-hero=\"3\"]').disabled")
    host.click('#go')
    compare('Start', 'true')

    command('jump 25')
    patient.keyboard.down('Space')
    hit = compare('Feuerkontakt', 'frame.down && frame.air && Math.abs(frame.y-1.2083)<.0001')
    patient.keyboard.up('Space')
    command('cut 30 1')
    patient.wait_for_function('probe.back.length===1')
    land = compare('Nach Landung', 'frame.down && !frame.air && frame.y===0')
    assert land['landed'] > hit['t']
    for p in [host, *observers]:
        assert p.evaluate('probe.contacts') == [[0, 0]]

    command('help 168')
    host.keyboard.down('e')
    aid = compare('Aufhelfen', 'frame.progress>.9')
    assert aid['help'] == 'revive' and aid['action'] == 1 and aid['progress'] < .905
    assert all(p.evaluate("probe.scene.getObjectByName('Status aid')?.visible") for p in [host, *observers])
    assert 'diana aufhelfen' in host.locator('#use').inner_text().lower()
    assert 'martin hilft dir auf' in patient.locator('#use').inner_text().lower()
    for p in (host, patient):
        amount = p.locator('#use progress').evaluate('(e)=>e.value')
        assert abs(amount - aid['progress']) < .005, amount
    host.keyboard.up('e')
    command('cut 24 0')
    host.wait_for_function('probe.back.length===1')
    back = compare('Nach Abbruch bei 90 %', 'frame.down && frame.action==null && frame.progress===0')
    assert patient.locator('#use progress').is_hidden()
    assert all(p.evaluate('probe.bots') == [1, 0] for p in observers)

    command('help 187')
    host.keyboard.down('e')
    compare('Gerettet', f'frame.t>{back["t"] + 3.11} && !frame.down && frame.y===0 && frame.saved===1')
    host.keyboard.up('e')
    events = [p.evaluate('probe.events') for p in pages]
    assert all(len(v) == 1 and v == events[0] for v in events), events
    _, when = events[0][0]
    assert 3.099 <= when - back['t'] <= 3.117
    assert not errors, errors
    print('Vier Chrome-Profile mit je einem identischen Rettungsereignis', events)


if __name__ == '__main__':
    server = subprocess.Popen(['node', '-e', SERVER], cwd=ROOT, stdin=subprocess.PIPE,
                              stdout=subprocess.PIPE, text=True)
    try:
        with sync_playwright() as api:
            browser = api.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader',
                                          '--disable-renderer-backgrounding', '--disable-background-timer-throttling'])
            try:
                run(browser, server)
            finally:
                browser.close()
    finally:
        server.terminate()
        server.wait(timeout=10)
