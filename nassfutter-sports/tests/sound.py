"""Lokale Sprachausgabe in Chrome mit echten MP3-Dateien und AudioContext prüfen."""
from browser import browser, click, errors, page, pw, run, select, server, shot, size, start, wait


def spoken(prefix):
    page.wait_for_function(
        "text=>document.querySelector('#comment:not([hidden])')?.textContent.startsWith(text)",
        arg=prefix, timeout=4000, polling=25)
    print(page.locator('#comment').text_content(), flush=True)


def check():
    page.locator('.hero button').tap()
    page.wait_for_function("qa.audio.ctx?.state==='running'")
    click('settings', 'captions')
    size(667, 375)
    click('sampleVoice')
    page.wait_for_function("document.querySelector('#sample').textContent==='Neun!'")
    assert run("qa.audio.announcer.active.size===2")
    page.wait_for_function("document.querySelector('#sample').textContent.includes('Der letzte')")
    shot('stimme-klein')
    assert run("qa.audio.announcer.active.size===1")
    page.wait_for_function("qa.audio.bed.gain.value<.5")
    click('sound')
    assert run("qa.audio.announcer.active.size===0 && qa.audio.p.muted")
    click('sampleVoice')
    assert 'einschalten' in page.locator('#sample').text_content()
    click('sound', 'voice', 'sampleVoice')
    assert 'Kommentar auf' in page.locator('#sample').text_content()
    click('voice', 'sampleVoice')
    page.wait_for_function("document.querySelector('#sample').textContent==='Im Wasser!'")
    assert run("qa.audio.announcer.active.size===1")
    click('voice')
    size(390, 844)
    page.locator('#level').fill('65')
    shot('stimme-hoch')
    assert run("qa.audio.p.level===65")
    page.reload()
    page.locator('.hero button').tap()
    assert run("qa.audio.p.level===65 && qa.audio.p.captions && qa.audio.p.voice===2")
    size(844, 390)
    run("qa.freeze()")
    stats=run("""async()=>{
      const {clips}=await import('./core/stimmen.js'), a=qa.audio.announcer
      let cuts=0, cues=0, quietest=1
      for(const [bank,events] of Object.entries(clips)){
        const buffer=await a.prepare(bank), rate=buffer.sampleRate, data=buffer.getChannelData(0)
        if(a.banks.size>2)throw Error('Zu viele dekodierte Dateien')
        let end=0
        for(const [key,parts] of Object.entries(events).sort((a,b)=>a[1][0][1]-b[1][0][1])){
          cues++
          for(const [line,t,duration] of parts){
            if(!line||t<end||t+duration>buffer.duration)throw Error(key)
            end=t+duration
            const part=data.subarray(Math.round(rate*t),Math.round(rate*end))
            const rms=Math.sqrt(part.reduce((s,x)=>s+x*x,0)/part.length)
            if(!(rms>.045 && rms<.32))throw Error(line+' '+rms)
            quietest=Math.min(rms,quietest)
            cuts++
          }
        }
      }
      if(clips.boxing.rest.reduce((n,c)=>n+c[2],.20)>=2)throw Error('Rundenpause zu lang')
      return [a.raw.size,cues,cuts,quietest]
    }""")
    print('Dateien, Ereignisse, Clips, kleinster Effektivwert',stats,flush=True)
    assert stats[:3]==[6,98,195],stats
    select()
    start(0)
    run("qa.stroke(0,.35);qa.step(6.7)")
    spoken('In der Rinne!')
    spoken('In der Rinne! Schön gerade.')
    shot('kommentar')
    assert not run("qa.audio.announcer.say('bowling','gutter')")
    click('pause')
    assert run("!qa.audio.announcer.active.size && !qa.audio.sources.size && document.querySelector('#comment').hidden")
    click('switch')
    start(1)
    run("qa.stroke(0);qa.step(2.6)")
    spoken('Ass!')
    run('qa.step(1);qa.stroke(0);qa.step(.05)')
    assert run('!qa.audio.announcer.active.size')
    click('pause','switch')
    start(3)
    run("qa.stroke(0);qa.step(1);qa.stroke(1,0,.54);qa.step(2.38)")
    spoken('Home Run!')
    run("qa.stroke(1);qa.step(.01)")
    assert run("qa.audio.announcer.history.get('baseball/home').take===0")
    click('pause','switch')
    start(4)
    spoken('Erste Runde!')
    run("qa.step(60.2)")
    spoken('Pause!')
    run("qa.step(2)")
    spoken('Zweite Runde!')
    assert not run("qa.audio.announcer.say('boxing','combo',{priority:0})")
    run("""()=>{
      for(let i=0;i<32;i++){
        qa.stroke(0,0,.25)
        qa.step(.46,false)
        if(document.querySelector('#call').textContent==='Niederschlag')break
      }
      qa.step(1)
    }""")
    spoken('Eins!')
    run("qa.step(8)")
    spoken('Neun!')
    run("qa.step(1)")
    spoken('K. o.!')
    run("qa.step(1.65)")
    wait('result')
    spoken('Martin gewinnt!')
    spoken('Martin gewinnt! Diana, den Einspruch')
    shot('kommentar-podest')
    click('home')
    select(1,'training')
    click('sport2','opt1','begin','start')
    wait('play')
    run("qa.stroke(0,0,.17,.09);qa.step(2.45)")
    spoken('Schöner Putt!')
    spoken('Schöner Putt! Und ganz')
    shot('kommentar-golf')
    click('pause','home')
    spoken('Training beendet!')
    run("""()=>{const a=qa.audio.announcer;a.say('golf','water',{preview:true});a.after('finale','ted',.08);a.stop()}""")
    page.wait_for_function("qa.audio.bed.gain.value>.8",polling=25,timeout=1000)
    assert run("!qa.audio.announcer.active.size")
    # Ein fehlendes oder verspätetes Sprachpaket darf das Spiel nicht aufhalten.
    run("""()=>{const a=qa.audio.announcer
      a.raw.delete('golf');a.banks.delete('golf')
      const fetch=window.fetch
      window.fetch=(...args)=>{window.fetch=fetch;return Promise.reject(Error('offline'))}
    }""")
    assert not run("qa.audio.announcer.say('golf','sand',{preview:true})")
    assert run("qa.audio.announcer.say('golf','sand',{preview:true})")
    # Einstellungen aus der ersten Version mit gemeinsamem Stummschalter.
    run("localStorage.setItem('nfs.1.options', JSON.stringify({music:false,sound:false,q:0}))")
    page.reload()
    page.locator('.hero button').tap()
    assert run("qa.audio.p.muted && qa.audio.p.q===0 && !qa.audio.announcer.enabled")
    click('sound')
    assert run("!qa.audio.p.muted && qa.audio.p.music && qa.audio.p.sound")
    page.wait_for_load_state('networkidle')
    assert not errors,errors


if __name__=='__main__':
    try:
        check()
        print('Ton OK',browser.version)
    finally:
        if errors: print(errors)
        browser.close()
        pw.stop()
        server.shutdown()
