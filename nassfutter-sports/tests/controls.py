"""Gesten und Flugbahnen. Die Messpunkte existieren nur in den Testantworten."""
from browser import browser, click, errors, page, pw, run, select, server, shot, size, start, step, wait


def observe(route):
    response = route.fetch()
    source = response.text().replace('\r\n','\n')
    sport = route.request.url.split("/")[-1]
    probe = {
        "tennis.js": """window.restartPoint = () => {Object.assign(s,match(option+1));setup()}
          window.read = () => ({mode, shot, serve, receiver, next, bounces, cue,
            x:b.x, z:b.z, points:s.points.slice(), armed:!!armed,
            gap:players[next] ? distanceToRacket(next) : null})""",
        "bowling.js": "window.read = () => ({start, aim, phase, x:b.x, z:b.z, trace:trace.length})",
        "boxing.js": """window.read = () => fighters.map(a=>({
          guard:a.guard,attack:a.attack?.kind || null, dodge:a.dodge}))""",
        "golf.js": "window.read = () => ({phase, angle, force, club, path:guide.length, shots:players[who].shots})",
        "baseball.js": """window.read = () => ({phase, flight, timer,
          zone:aim.visible, angle:Math.atan2(dx,dz)})""",
    }.get(sport)
    if probe:
        anchor = "  return {\n    input,"
        assert source.count(anchor) == 1, sport
        source = source.replace(anchor, probe + "\n" + anchor)
    route.fulfill(response=response, body=source)


def tennis():
    start(1)
    run("""()=>{
      window.ticks = n => qa.ticks(n)
      window.swipe = (i,length,seconds,across=true) => {
        const g={u:i%2?.75:.25,v:i>1?.7:.4,id:i,age:0,dx:0,dy:0,dist:0,back:0}
        qa.game.input('down',g)
        const n=Math.round(seconds*120)
        for(let j=1;j<=n;j++){
          ticks(1)
          g.age=j/120
          g.dist=length*j/n
          if(across)g.dx=i%2?-g.dist:g.dist
          else g.dy=g.dist
          qa.game.input(j===n?'up':'move',g)
        }
      }
      window.waitBall=predicate=>{
        for(let j=0;j<420;j++){
          const a=read()
          if(predicate(a))return a
          if(a.mode==='break')break
          ticks(1)
        }
        throw new Error('Ball nicht angekommen '+JSON.stringify(read()))
      }
    }""")
    # Jeder Test beginnt beim normalen Aufschlag. Das Spiel bestimmt alle Ergebnisse.
    windows = run("""()=>[.12,.2,.3].map(duration=>{
      const ok=[]
      for(let n=96;n<=222;n++){
        restartPoint()
        swipe(0,.3,.2)
        ticks(n)
        swipe(1,.3,duration)
        ticks(30)
        if(read().shot===2)ok.push(n)
      }
      return [duration,ok[0],ok.at(-1),ok.length]
    })""")
    for duration, first, last, count in windows:
        assert count and last - first >= 36 and count == last - first + 1, windows
    print("Tennis · Eingabefenster in Schritten von 1/120 s", windows, flush=True)
    # Jeweils erst beim Erreichen der Figur anfangen. Jede Landung wird geprüft.
    run("""()=>{
      for(const across of [false,true])for(const length of [.12,.30,.44]){
        restartPoint()
        swipe(0,length,.2,across)
        for(let i=1;i<=7;i++){
          const a=waitBall(r=>r.shot===i && r.bounces===1 && r.mode==='flight')
          if(a.next!==i%2 || a.points.some(Boolean))throw Error('Seite oder Punktestand')
          if(i===7)break
          waitBall(r=>r.gap<=0)
          swipe(a.next,length,.2,across)
        }
      }
    }""")
    run("restartPoint();swipe(0,.3,.2);ticks(98);swipe(1,.3,.12)")
    assert run("read().shot===1 && !read().armed")
    run("waitBall(a=>a.cue.includes('jetzt'));qa.stroke(1)")
    assert run("read().armed")
    click("pause", "resume")
    assert not run("read().armed")
    run("waitBall(a=>a.mode==='break')")
    assert run("read().shot===1 && read().points[0]===1")
    # Am selben Bildschirm mit echten Browser-Pointerevents.
    run("ticks(160)")
    page.mouse.move(175, 212)
    page.mouse.down()
    page.mouse.move(315, 212, steps=7)
    page.mouse.up()
    run("waitBall(a=>a.bounces===1&&a.cue.includes('jetzt')); qa.step(0)")
    shot("tennis-annahme")
    page.mouse.move(620, 208)
    page.mouse.down()
    for i in range(1, 7):
        page.mouse.move(620-20*i, 208)
        run("ticks(4)")
    page.mouse.up()
    run("waitBall(a=>a.shot===2 && a.bounces===1)")
    run("""()=>{
      restartPoint()
      for(let i=0;i<2;i++){
        qa.stroke(0,.36,.32)
        waitBall(a=>a.mode==='break')
        if(read().points[1]!==i)throw Error('Fehlerzählung')
        ticks(160)
      }
    }""")
    print("Tennis · sechs Rückschläge, beide Gesten, Abbruch, Maus und Doppelfehler OK", flush=True)


def other_sports():
    click("pause", "switch")
    start(0)
    for _ in range(6):
        page.locator('[data-d="1"]').tap()
    page.mouse.move(385, 185)
    page.mouse.down()
    page.mouse.move(385, 235)
    page.mouse.move(385, 90, steps=8)
    page.mouse.up()
    assert run("Math.abs(read().x-.27)<.01 && read().phase==='release'")
    run("for(let k=0;k<720&&read().z>-17.9;k++)ticks(1)")
    assert run("read().z<=-17.9&&Math.abs(read().x)<.03"), run("read()")
    click("pause", "switch")
    start(2)
    page.mouse.move(338, 210)
    page.mouse.down()
    page.mouse.move(440, 191, steps=6)
    page.mouse.up()
    assert run("read().phase==='ready' && !read().shots && read().angle>.25")
    page.mouse.move(444, 177)
    page.mouse.down()
    page.mouse.move(444, 256, steps=5)
    assert "≈" in page.locator("#hint").text_content()
    page.mouse.up()
    assert run("read().phase==='ready'")
    click("pause", "switch")
    start(4)
    for n in [12, 22, 24, 27, 28, 50]:
        page.mouse.move(146, 159)
        page.mouse.down()
        run(f"ticks({n})")
        assert run("read()[0].guard") == (n >= 22)
        page.mouse.up()
        assert run("read()[0].attack") == ("jab" if n == 12 else None)
        run("ticks(96)")
    click("pause", "switch")
    start(3)
    run("qa.stroke();ticks(110);qa.step(0)")
    assert run("read().zone && read().phase==='pitch'")
    assert "Jetzt schlagen" in page.locator("#hint").text_content()
    shot("baseball-timing")
    run("qa.stroke(1,.21,.075)")
    assert run("read().phase==='hit' && read().angle>0")
    for i in range(4):
        for duration in (.09,.27):
            click("pause","switch")
            start(3)
            page.locator('[aria-label="Wurfart"]').select_option(index=i)
            run("""()=>{
                qa.stroke()
                waitBall(a=>a.phase==='pitch' && a.timer>=a.flight-.14)
                window.gestureTest={id:2,u:.75,v:.48,age:0,dist:0,dx:0,dy:0}
                qa.game.input('down',gestureTest)
                ticks(8)
                qa.game.input('move',Object.assign(gestureTest,{age:.067,dy:.105,dist:.105}))
            }""")
            run(f"ticks({round((duration-.067)*120)})")
            run(f"qa.game.input('up',Object.assign(gestureTest,{{age:{duration},dy:.4,dist:.4}}))")
            assert run("read().phase==='hit'"),(i,duration,run("read()"))
    print("Bowling, Golf, Boxen und vier Baseballwürfe mit kurzen und langen Gesten OK", flush=True)


def doubles():
    click("pause", "home")
    select(4)
    click("sport1", "double", "opt1", "begin", "start")
    wait("play")
    # Zwei Spiele, beide Diagonalen. Die falsche Zone darf keinen Ball annehmen.
    observed = run("""()=>{
      const zones = []
      for (let n=0;n<8;n++) {
        const i=read().next
        swipe(i,.3,.2)
        const a=waitBall(r=>r.cue.includes('jetzt'))
        zones.push(a.next)
        qa.stroke((a.next+2)%4)
        if(read().armed)throw Error('Partner hat übernommen')
        if(n===7)break
        waitBall(r=>r.mode==='break')
        ticks(160)
      }
      return zones
    }""")
    assert observed == [1,3,1,3,2,0,2,0], observed
    print("Doppel · Zonen", observed, flush=True)


def training():
    click("pause", "home")
    select(1, "training")
    start(1)
    page.locator("#tools button").tap()
    run("waitBall(a=>a.cue.includes('jetzt')); qa.step(0)")
    shot("tennis-training")
    first = run("read().z")
    run("waitBall(a=>a.mode==='break');ticks(160);waitBall(a=>a.cue.includes('jetzt'))")
    assert abs(run("read().z")-first)<.001
    page.locator("#tools button").tap()
    run("waitBall(a=>a.mode==='break');ticks(160);waitBall(a=>a.cue.includes('jetzt'))")
    assert abs(run("read().z")-first)>.1
    click("pause", "switch")
    start(0)
    run("qa.stroke(0,0,.35);qa.step(3.8)")
    assert run("read().trace===30 && read().phase==='settled'")
    shot("bowling-spur")
    # Die Kamera muss unterhalb der Hallendecke stehen.
    assert run("qa.cameraHeight < 4.9")
    assert run("document.querySelector('#call').getBoundingClientRect().top > innerHeight/2")
    click("pause", "switch")
    click("sport2", "opt1", "begin", "start")
    wait("play")
    page.mouse.move(340, 140)
    page.mouse.down()
    page.mouse.move(340, 195, steps=5)
    assert run("read().path>1 && !read().shots")
    page.mouse.up()
    assert run("!read().shots && read().phase==='ready' && !read().path")
    assert "Probeschwung" in page.locator("#hint").text_content()
    for meters, dy in [(4,.17),(2,.105),(6,.23),(8,.27)]:
        assert f"{meters}.0 m" in page.locator("#score").inner_text()
        run(f"qa.stroke(0,0,{dy},.09)")
        run("for(let i=0;i<720 && read().phase!=='rest';i++)ticks(1)")
        assert read_result() == "Eingelocht!", (meters, read_result())
        run("ticks(175)")
    print("Ballmaschine, Bowlingübung und Putts aus 2 bis 8 m OK",flush=True)


def read_result():
    return page.locator("#call").text_content()


if __name__ == "__main__":
    try:
        page.route("**/nassfutter-sports/sports/*.js", observe)
        run("qa.freeze()")
        click("home")
        select()
        tennis()
        other_sports()
        size(640, 360)
        doubles()
        step(0)
        shot("tennis-doppel")
        training()
        assert not errors, errors
    finally:
        browser.close()
        pw.stop()
        server.shutdown()
