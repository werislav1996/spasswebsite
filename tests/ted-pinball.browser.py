from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'ted-pinball/index.html').as_uri()
# Isolated approaches to the actual collision solver, including all secondary balls.
fixture = '''() => {
  window.prepare=(id,multi,campaign=false)=>{
    if(playing)shell(false);
    data.seen=true;data.miniEnabled=false;data.music=data.fx=0;
    mode=campaign?1:0;
    select(id);start();
    if(!campaign){
      p.tasks=t.targets.slice();Showdown.restore();
    }
    if(multi)extraBalls(3);
    updateHUD();draw();
  };
  window.contact=(id,multi)=>{
    for(let i=0;i<190;i++){
      for(const b of balls)b.held=true;
      step(1/240);
    }
    const side=Number(id.endsWith('R')),sign=side?-1:1;
    let x,y,vx=0,vy=-250;
    if(id.startsWith('bump')){
      const obj=bumpers.find(b=>id==='bump'||(side?b.x>250:b.x<250));
      x=obj.x;y=obj.y+43;
    }else if(id.startsWith('sling')||id.startsWith('plate')){
      const w=walls.find(w=>w.kind===(id.startsWith('sling')?'sling':'target') && w.side===side);
      x=(w.x+w.u)/2+sign*14;y=(w.y+w.v)/2;vx=-sign*260;vy=0;
    }else if(id.startsWith('ramp')){
      x=ramps[side].x;y=ramps[side].y;
    }else if(id==='gate'){x=gates[0].x;y=gates[0].y}
    else if(id==='rotor'){[x,y]=kits[index].spinner}
    else{
      const tick=gameTime+1/240;
      x=250+Math.sin(tick*(1.1+index*.09))*[100,122,81,72,116,105,126,119][index];
      y=446+Math.cos(tick*2)*22;
    }
    balls=Array.from({length:multi?3:1},(_,i)=>({x:x+i*.1,y,vx,vy,aimed:true}));
    step(1/240);updateHUD();draw();
    return [p.won?4:p.boss.stage,$('hint').textContent,balls.length];
  };
}'''
routes = [
    ['bump','bump','slingL'], ['slingL','bump','slingR'], ['rotor','gate','rotor'],
    ['plateL','plateR','rampL'], ['gate','bump','plateR'], ['bump','rotor','rampR'],
    ['bumpR','bumpL','rotor'], ['rampL','slingR','rampR']
]
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    for w,h in [(1280,800),(390,844),(844,390)]:
        errors=[]
        page=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<1000,is_mobile=w<1000,
                              reduced_motion='reduce')
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script('''const raf=window.requestAnimationFrame.bind(window);
            window.requestAnimationFrame=cb=>cb.name==='frame'?1:raf(cb);''')
        page.goto(url)
        page.evaluate(fixture)
        page.evaluate('data.miniWins=1;data.bossWins=1')
        for multi in [False,True]:
            for table,route in enumerate(routes):
                page.evaluate('args=>prepare(...args)',[table,multi])
                before=page.evaluate('data.bossWins')
                assert page.evaluate("index===Number(document.body.dataset.table) && !!p.boss")
                assert page.evaluate("Showdown.advance(4);p.boss.stage===0")
                for n,hit in enumerate(route+['boss'],1):
                    result=page.evaluate('args=>contact(...args)',[hit,multi])
                    assert result[0]==n,(w,table,multi,hit,n,result)
                assert result[2]==5 and page.evaluate('data.bossWins')==before+1
        if w==1280:
            # Six campaign tables persist stages. The two bonus tables remain free-play.
            page.evaluate('''() => {
                data.campaign=tables.map(t=>t.targets.slice());
                data.bossStage=[0,1,2,3,2,1,0,0];save();
            }''')
            page.reload()
            page.evaluate(fixture)
            for i,stage in enumerate([0,1,2,3,2,1]):
                page.evaluate('id=>prepare(id,false,true)',i)
                assert page.evaluate('p.boss.stage')==stage and page.evaluate('saveBall')==10
                if i==0:
                    assert page.evaluate("contact('bump',false)[0]") == 1
                    page.reload()
                    page.evaluate(fixture)
                    page.evaluate('prepare(0,false,true)')
                    assert page.evaluate('p.boss.stage')==1
                    stage=1
                for hit in (routes[i]+['boss'])[stage:]:
                    page.evaluate('hit=>contact(hit,false)',hit)
                assert page.evaluate('p.won && data.wins[index] && !data.bossStage[index]')
        else:
            page.evaluate('prepare(2,false)')
            page.locator('#l').tap()
            assert page.evaluate('flippers[0].pulse>0')
        assert not errors, errors
        print(w,h,'8 Tische einzeln und mit drei Kugeln gewonnen')
        page.close()
    browser.close()
