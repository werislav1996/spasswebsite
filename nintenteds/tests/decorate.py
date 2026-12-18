"""Prüft echte Treffer im 3D-Raum, freie Flächen und Aktivitäten mit eingelagerten Möbeln."""
from browser import Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, observe_page


def check(page, base, out):
    errors=[]
    observe_page(page,errors)
    page.set_default_timeout(18000)
    page.goto(base+'?dev')
    tap=lambda s: page.locator(s).first.tap()
    def edit(cmd, key=''):
        tap(f'#decor [data-edit="{cmd}"]'+(f'[data-id="{key}"]' if key else ''))
    def snap(name):
        page.wait_for_timeout(170)
        page.screenshot(path=out/(name+'.jpg'),quality=92)
    def scene(x,y,z):
        point=page.evaluate("""xyz=>{
          const {view,canvas}=game,r=canvas.getBoundingClientRect();
          const p=new THREE.Vector3(...xyz).project(view.camera);
          return [r.left+(1+p.x)*r.width/2,r.top+(1-p.y)*r.height/2]
        }""",[x,y,z])
        page.touchscreen.tap(*point)
    def room(n):
        page.locator('#decorRoom').select_option(str(n))
        page.wait_for_function(f'game.view.currentRoom==={n}')
        page.wait_for_timeout(160)
    def cat_free():
        page.wait_for_function('!game.actor.route.length && !game.actor.air')
    ev=page.evaluate
    tap('#wake')
    tap('#home [data-value=flat]')
    tap('#panel [data-value=shop]')
    page.wait_for_function('game.view.decorating && game.view.camera.position.y>5')
    ev('game.dev.speed=2')
    snap('wohnung')
    scene(-2.45,.48,-1.48)
    assert ev("document.querySelector('.piece[aria-pressed=true]')?.dataset.id")== 'sofa'
    snap('auswahl')
    edit('store')
    page.wait_for_function("!game.scene.getObjectByName('Wohnung · sofa').visible")
    assert ev("!game.world.spots.sofa && !game.world.spots.pillow && game.state.stored.includes('sofa')")
    snap('ohne-sofa')
    edit('tab','catalog')
    edit('select','f01')
    edit('move')
    scene(0,0,-2.1)
    assert ev('game.state.coins===25 && !game.world.layout.length')
    scene(-2.57,0,-1.83)
    assert ev("game.state.coins===13 && game.world.layout[0].id==='f01'")
    edit('tab','stored')
    edit('select','sofa')
    assert page.locator('#itemAction [data-edit=put]').count()==0
    edit('tab','room')
    edit('select','f01')
    edit('store')
    edit('tab','stored')
    edit('select','sofa')
    edit('put')
    assert ev("game.world.spots.sofa && !game.state.stored.length && game.state.coins===13")
    edit('select','blanket')
    edit('call')
    cat_free()
    edit('store')
    assert ev("game.state.stored.includes('blanket') && game.actor.cat.y===0")
    edit('undo')
    for n in [1,2,3,4,5,0]:
        room(n)
        assert page.locator('#decorList .piece').count()==[10,6,7,4,7,6][n]
        snap('raum-'+str(n))
    room(4)
    edit('select','tunnel')
    edit('store')
    edit('done')
    tap('#dock [data-value=play]')
    tap('#panel [data-value=games]')
    tap('#panel [data-do=game][data-value="4"]')
    tap('#panel [data-do=bringBack]')
    assert ev("!!game.world.spots.tunnel && game.play.mode===4 && !game.state.stored.includes('tunnel')")
    tap('#status button')
    cat_free()
    tap('#dock [data-value=rooms]')
    tap('#panel [data-value=shop]')
    room(0)
    for w,h in [(320,568),(375,667),(390,844),(667,375),(844,390),(1024,768),(1280,800)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(180)
        edit('select','sofa')
        assert ev("""()=>[...document.querySelectorAll('#decor,#decorList,.roomBar,.pieces,.actionBody,.cupboard')].every(e=>e.scrollWidth<=e.clientWidth+1)"""), (w,h)
        snap(f'sofa-{w}')
        edit('cancel')
    page.keyboard.press('Escape')
    assert ev("!game.editor.active && !game.view.decorating && !document.querySelector('#dock').hidden")
    assert not errors,errors
    print('Six rooms, canvas tap, price, floor blocked, Ted, undo, tunnel, seven viewports OK')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--output',type=Path,required=True)
    out=parser.parse_args().output.resolve()
    out.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server,sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            page=b.new_page(viewport=dict(width=1280,height=800),has_touch=True)
            check(page,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out)
        finally:
            b.close()
            server.shutdown()
