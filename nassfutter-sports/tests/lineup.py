"""Sportwahl, Namensfelder und direkte Starts mit gleichbleibender Besetzung."""
from browser import browser, click, errors, page, pw, run, server, shot, size, wait

def fits():
    assert run("""()=>{
      const m=document.querySelector('#menu')
      return m.scrollWidth<=innerWidth+1 && m.scrollHeight<=innerHeight+1 &&
        [...m.querySelectorAll('input,button')].every(b=>{
          const r=b.getBoundingClientRect()
          return r.x>=0 && r.right<=innerWidth+1 && r.y>=0 && r.bottom<=innerHeight+1
        })
    }"""),run("[innerWidth,innerHeight,qa.state,document.querySelector('#menu').scrollHeight]")

def verify():
    page.locator('.hero button').tap()
    run('qa.freeze()')
    for width,height in [(640,360),(844,390),(1280,720),(390,844)]:
        size(width,height)
        run('qa.step(0)')
        fits()
        shot('auswahl-'+str(width))
        click('sport1','count4')
        fits()
        shot('team-'+str(width))
        click('back')
    size(844,390)
    click('sport1','count2','seat0')
    assert page.locator('[data-do=cast1]').is_disabled()
    click('cast3')
    field=page.locator('[data-seat="0"]')
    field.fill('Leo<"&')
    click('opt1')
    assert field.input_value()=='Leo'
    assert 'General Ted' in page.locator('[data-do=seat0]').inner_text()
    click('begin')
    wait('intro')
    run('qa.step(0)')
    fits()
    shot('einstieg')
    click('back','back','training','sport0','quick')
    wait('play')
    assert run('qa.players')==1
    click('pause','home','sport1')
    assert field.input_value()=='Leo'
    click('quick')
    wait('play')
    assert 'Leo' in page.locator('#zones').inner_text()
    click('pause','switch','sport3')
    assert field.input_value()=='Leo'
    assert 'General Ted' in page.locator('[data-do=seat0]').inner_text()
    click('back')
    assert not errors,errors

if __name__=='__main__':
    try:
        verify()
        print('Sportwahl, Besetzung, Zurück, Solo und Schnellstart OK')
    finally:
        browser.close()
        pw.stop()
        server.shutdown()
