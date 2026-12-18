from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'tedple-run/index.html').as_uri()
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    for w,h in [(1280,720),(390,844),(844,390)]:
        for right in [False,True]:
            errors=[]
            p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=w<1000,
                               reduced_motion='reduce')
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.set_default_timeout(12000)
            p.goto(url)
            p.evaluate('''() => {
              window.TedRunModel=class extends TedRunModel{
                constructor(seed,levels){super(13,levels);window.runner=this;this.route=[]}
                step(){
                  for(let i=0;i<32;i++){
                    const cue=this.prompt;
                    if(cue?.fork || this.route.length===4 || this.over)break;
                    if(cue?.active)this.input(cue.action);
                    const previous=this.section;
                    super.step(1/30);
                    if(this.section!==previous){this.route.push(this.room);break}
                  }
                }
              };
            }''')
            if w<1000: p.locator('#start').tap()
            else: p.locator('#start').click()
            p.wait_for_function('window.runner?.prompt?.fork')
            if w<1000:
                session=p.context.new_cdp_session(p)
                for event,points in [('touchStart',[{'x':w//2,'y':h//2}]),
                                     ('touchMove',[{'x':w//2+(65 if right else -65),'y':h//2}]),('touchEnd',[])]:
                    session.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
            else: p.keyboard.press('ArrowRight' if right else 'ArrowLeft')
            p.wait_for_function('runner.route.length===4 || runner.over')
            route=p.evaluate('runner.route')
            assert route==([1,5,1,4] if right else [1,0,2,4]),(w,right,route)
            assert p.evaluate('!runner.over&&!runner.danger')
            p.locator('#stop').click()
            assert p.locator('#panel').is_visible() and not errors,errors
            print(w,h,route)
            p.close()
    browser.close()
