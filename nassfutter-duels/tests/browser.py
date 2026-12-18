"""Run with python tests/browser.py from the game directory."""
from scenes import setup, capture, start, leave, URL
from playwright.sync_api import sync_playwright

sizes=[(320,568),(375,667),(390,844),(430,932),(768,1024),(1920,1080)]
def send(page,x,y,kind='tap'):
    pos=page.locator('#field').bounding_box()
    point=(pos['x']+pos['width']*x/400,pos['y']+pos['height']*y/720)
    if kind=='tap':page.touchscreen.tap(*point)
    else:page.mouse.move(*point)
def match_test(page,errors):
    page.evaluate("""async()=>{window.drivers=await import('./tests/play.js')}""")
    for i in range(13):
        page.evaluate("""async i=>{duelsData.first=0;await chooseGame(duelsGames[i],0)}""",i)
        page.wait_for_function("matchGame.game.t>0")
        old=page.evaluate("duelsData.score")
        page.evaluate("""()=>{const g=matchGame.game;drivers.match(g,()=>g.render(document.querySelector('#field').getContext('2d')))}""")
        page.wait_for_selector('dialog[open] .actors')
        assert not errors,errors
        assert page.evaluate("duelsData.score.reduce((a,b)=>a+b)")==sum(old)+1
        if i in [2,8,11]:capture(page,'ergebnis'+str(i))
        if i==2:
            page.get_by_text('Begegnung beenden').click()
            page.locator('.buttons button').last.click()
            assert page.evaluate("duelsData.score.reduce((a,b)=>a+b)")==sum(old)+1
        page.locator('.primary').click()
        page.wait_for_function("matchGame.game?.t>0")
        assert page.evaluate("matchGame.game.first===1&&!matchGame.game.done")
        leave(page)
    print("13 browser matches with fixtures, 13 rematches and exits")
def layout(page,errors):
    for w,h in sizes+[(h,w) for w,h in sizes]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(60)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(w,h)
        assert page.evaluate("""()=>[...document.querySelectorAll('.card strong')].every(x=>x.scrollWidth<=x.clientWidth+1)"""),(w,h)
        page.evaluate("""()=>{
            const cards=document.querySelector('#cards')
            if(innerHeight>innerWidth && getComputedStyle(cards).gridTemplateColumns.split(' ').length!==2)
                throw Error('Portrait card columns')
            for(const card of cards.children){
                card.click()
                const d=document.querySelector('dialog[open]'),box=d.getBoundingClientRect()
                for(const btn of d.querySelectorAll('.buttons button')){
                    const r=btn.getBoundingClientRect()
                    if(r.top<box.top || r.bottom>box.bottom || r.right>box.right || r.left<box.left)
                        throw Error(card.dataset.game+' '+btn.innerText+' out of view at '+innerWidth+'x'+innerHeight)
                }
                d.querySelector('.buttons button:last-child').click()
            }
        }""")
        page.evaluate("""async()=>{for(const g of duelsGames){
            await chooseGame(g,0)
            const cv=document.querySelector('#field'),r=cv.getBoundingClientRect()
            if(r.x<-1||r.y<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)throw Error(g.id+' bounds')
            matchGame.game.render(cv.getContext('2d'))
            exitGame()
        }}""")
        assert not errors,errors
    print("13 games across 12 sizes")
def pairs(page,errors):
    stats=page.evaluate("""async()=>{
    const results=[]
    const {actor}=await import('./characters/actors.js')
    const {Duel}=await import('./core/duel.js')
    const orig=Duel.prototype.person
    let ids=[]
    Duel.prototype.person=function(c,p,...rest){ids.push(this.ids[p]);orig.call(this,c,p,...rest)}
    try{
    for(const game of duelsGames){
        const hashes=new Set()
        for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b){
            duelsData.chars=[a,b];await chooseGame(game,0)
            const g=matchGame.game,cv=document.querySelector('#field'),c=cv.getContext('2d')
            ids=[];c.setTransform(cv.width/g.w,0,0,cv.height/g.h,0,0);g.render(c)
            if(!ids.includes(a)||!ids.includes(b)||ids.some(id=>id!==a&&id!==b))throw Error(game.id+' '+ids)
            const scan=document.createElement('canvas');scan.width=64;scan.height=112
            const z=scan.getContext('2d');z.drawImage(cv,0,0,64,112)
            hashes.add(z.getImageData(0,0,64,112).data.reduce((acc,v)=>Math.imul(31,acc)+v|0,0))
            exitGame()
        }
        results.push(hashes.size)
    }
    }finally{Duel.prototype.person=orig}
    return results}""")
    assert stats==[12]*13,stats
    assert not errors,errors
    print("12 ordered pairs per game, both actors drawn, unique renders")
def touch(page,browser,errors):
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate("duelsData.first=0")
    start(page,'airhockey')
    client=page.context.new_cdp_session(page)
    r=page.locator('#field').bounding_box()
    def points(kind,coords):
        client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[dict(x=r['x']+x*r['width']/400,y=r['y']+y*r['height']/720,id=n) for n,x,y in coords]})
    points('touchStart',[(5,180,515),(9,220,150)])
    points('touchMove',[(5,109,230),(9,287,532)])
    page.wait_for_timeout(120)
    assert page.evaluate('matchGame.input.pointers.size===2 && matchGame.game.bats[0].tx<150 && matchGame.game.bats[1].tx>240 && matchGame.game.bats[0].ty>=386 && matchGame.game.bats[1].ty<=334')
    points('touchCancel',[])
    assert page.evaluate('matchGame.input.pointers.size===0')
    page.set_viewport_size({'width':844,'height':390})
    page.wait_for_timeout(180)
    assert page.evaluate('matchGame.game.meta.id==="airhockey"&&matchGame.input.pointers.size===0')
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.wait_for_selector("dialog[open]")
    before=page.evaluate("matchGame.game.t")
    page.wait_for_timeout(130)
    assert before==page.evaluate("matchGame.game.t")
    page.locator('.primary').click()
    page.wait_for_timeout(150)
    assert page.evaluate("matchGame.game.t")>before
    leave(page)
    page.set_viewport_size({'width':390,'height':844})
    start(page,'tugofwar')
    page.wait_for_function("matchGame.game.t>1.6")
    r=page.locator('#field').bounding_box()
    points('touchStart',[(7,85,600),(8,143,540),(11,87,123)])
    assert page.evaluate('matchGame.game.taps')==[1,1]
    points('touchEnd',[])
    page.keyboard.down('Space');page.keyboard.down('Enter');page.keyboard.up('Space');page.keyboard.up('Enter')
    assert page.evaluate('matchGame.game.taps')==[2,2]
    leave(page)
    start(page,'tictactoe')
    for j in [0,3,1,4,2]:
        send(page,92+j%3*108,252+j//3*108)
        page.wait_for_function("matchGame.game.done||!matchGame.game.after")
    assert page.evaluate("matchGame.game.done")
    page.get_by_text('Zur Arena',exact=True).click()
    assert not errors,errors
    print('CDP simultaneous gestures, centre crossing, cancellation, keys, rotation, pause and full touch game')
    return client
def stress(page,client,errors):
    def stats():
        client.send('HeapProfiler.collectGarbage')
        return (client.send('Memory.getDOMCounters'),client.send('Runtime.getHeapUsage')['usedSize'])
    page.evaluate("matchGame.audio.settings.mute=true;matchGame.audio.mix()")
    page.wait_for_timeout(1100)
    before=stats()
    page.evaluate("""async()=>{for(let i=0;i<26;i++){
        await chooseGame(duelsGames[i%13],0)
        const g=matchGame.game
        await new Promise(requestAnimationFrame)
        exitGame()
        if(!g.destroyed||g.bg||matchGame.game||matchGame.input.pointers.size)throw Error('cleanup')
    }}""")
    page.wait_for_timeout(1000)
    after=stats()
    print('26 consecutive switches. DOM counters, JS heap:',before,after)
    assert page.evaluate("pendingGameFrames===1")
    assert after[0]['jsEventListeners']<=before[0]['jsEventListeners']+2
    assert page.evaluate("matchGame.audio.scene===-1 && matchGame.audio.sources.size===0 && matchGame.game===null")
    assert not errors,errors
def catalog(page):
    page.goto(URL+'../index.html')
    page.keyboard.press('/')
    page.locator('#search-input').fill('Münzschubsen')
    card=page.locator('.projects [data-game=nassfutter-duels]')
    card.locator('.save').click()
    card.locator('a').click()
    page.wait_for_selector('#arena .card')
    assert page.url.endswith('nassfutter-duels/index.html')
    page.locator('nav a').click()
    page.wait_for_selector('.recent-grid [data-game=nassfutter-duels]')
    assert card.locator('.save').get_attribute('aria-pressed')=='true'
    print('Catalog search, favorites, history and return link')
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        page,errors=setup(browser)
        match_test(page,errors)
        client=touch(page,browser,errors)
        pairs(page,errors)
        layout(page,errors)
        stress(page,client,errors)
        catalog(page)
        assert not errors,errors
        browser.close()
        for kind in [pw.webkit,pw.firefox]:
            browser=kind.launch()
            page,errors=setup(browser)
            for game in page.evaluate("duelsGames.map(g=>g.id)"):
                start(page,game);leave(page)
            assert not errors,errors
            print(kind.name,'13 starts and exits')
            browser.close()
