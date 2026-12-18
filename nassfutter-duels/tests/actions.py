"""Ausgewählte Eingaben im laufenden Browser und sichtbare Aktionsphasen."""
from scenes import setup, start, leave, capture, URL
from playwright.sync_api import sync_playwright
from browser import send

def drag_to(page,x,y,u,v):
    send(page,x,y,'move')
    page.mouse.down()
    send(page,u,v,'move')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        page,errors=setup(b)
        page.locator('.who').first.click()
        page.locator('[data-choice="1"]').click()
        page.locator('#nickname').fill('Di')
        page.locator('.primary').click()
        page.locator('.who').last.click()
        assert page.locator('[data-choice="1"]').is_disabled()
        page.locator('.buttons button').last.click()
        page.locator('#settings').click()
        page.locator('[name=mute]').check()
        page.locator('.primary').click()
        page.reload()
        page.wait_for_selector('.card')
        assert page.evaluate('duelsData.audio.mute&&duelsData.chars[0]===1&&duelsData.names[0]==="Di"')
        for game in ['airhockey','pong','fingerfootball','coins','billiards','tanks','archery','bomb','battleships','quickdraw','connectfour']:
            start(page,game)
            if game=='airhockey':drag_to(page,200,520,270,407)
            if game=='pong':
                send(page,91,600)
                send(page,305,136)
                page.wait_for_timeout(190)
                assert page.evaluate('matchGame.game.bats[0].target<100 && matchGame.game.bats[1].target>300')
            if game=='fingerfootball':drag_to(page,103,437,36,530)
            if game=='coins':drag_to(page,200,536,227,414)
            if game=='billiards':send(page,255,229)
            if game=='tanks':drag_to(page,189,584,249,521)
            if game=='archery':drag_to(page,309,529,208,565)
            if game=='bomb':send(page,90,325)
            if game=='battleships':send(page,235,450)
            if game=='quickdraw':
                send(page,200,597);send(page,200,123)
                page.wait_for_function("matchGame.game.signal!==null",timeout=7000)
            if game=='connectfour':send(page,150,300)
            page.wait_for_timeout(115)
            capture(page,'aktion-'+game)
            page.mouse.up()
            if game=='quickdraw':
                send(page,200,597)
                page.wait_for_timeout(300)
                assert page.evaluate('matchGame.game.score[0]===1 && matchGame.game.times[0]>=0')
            if game in ['tanks','archery','coins','fingerfootball']:
                page.wait_for_timeout(180)
                assert page.evaluate('!!(matchGame.game.flight||matchGame.game.moving||matchGame.game.after)')
            leave(page)
        for w,h,game,l in [(844,390,'archery',1),(932,430,'tanks',2),(320,568,'bomb',0),(768,1024,'connectfour',0),(1920,1080,'billiards',0)]:
            page.set_viewport_size({'width':w,'height':h})
            start(page,game,l)
            capture(page,game+'-'+str(w))
            leave(page)
        page.set_viewport_size({'width':390,'height':844})
        page.locator('#reset').click()
        page.locator('.primary').click()
        assert page.evaluate('duelsData.score.every(v=>v===0)&&duelsData.names[0]==="Di"')
        page.locator('#random').click()
        page.wait_for_function("matchGame.game?.t>0")
        leave(page)
        page.goto(URL+'characters/')
        page.set_viewport_size({'width':850,'height':545})
        for pose in ['win','loss','nerves','surprise','focus','action','groom']:
            page.select_option('#pose',pose)
            page.wait_for_timeout(110)
            capture(page,'pose-'+pose)
        assert not errors,errors
        print('Aktionen, Bildschirmformate, Figuren, Speicherung, Zufall und neue Begegnung geprüft')
        b.close()
