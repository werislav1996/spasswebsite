"""Technische Prüfung der lokalen Stimmen, Effektaufnahmen und Dialogwechsel im Desktop-Browser."""
from scenes import setup, sync_playwright, start, leave, capture, URL

def check_clips(page):
    result=page.evaluate("""async () => {
      const {cues}=await import('./characters/cues.js'), {lines}=await import('./characters/comments.js')
      const mix=matchGame.audio, dlg=mix.dialogue
      let total=0, clips=0
      for(const [id,bank] of cues.entries()){
        const texts=lines[id].flat()
        if(texts.length!==56||Object.keys(bank).length!==texts.length||!texts.every(t=>bank[t]))throw Error('Missing text')
        let end=0, previous=''
        for(const [text,[name,offset,duration]] of Object.entries(bank)){
          const file=await dlg.load(name)
          if(!file||duration<.35||duration>6||offset+duration>file.duration||name===previous&&offset<=end)throw Error(text)
          const samples=file.getChannelData(0)
          const lo=Math.round(file.sampleRate*offset),hi=Math.round(file.sampleRate*(offset+duration))
          let energy=0,peak=0,edge=0
          for(let j=lo;j<hi;j+=5){
            const value=samples[j]
            energy+=value**2
            peak=Math.max(peak,Math.abs(value))
            if(j<lo+file.sampleRate*.012||j>hi-file.sampleRate*.012)edge=Math.max(edge,Math.abs(value))
          }
          if(Math.sqrt(5*energy/(hi-lo))<.06||peak<.2||edge>.045)throw Error(text+' bounds '+edge)
          end=offset+duration;previous=name;total++
        }
      }
      if(dlg.buffers.size>3)throw Error('cache')
      for(let scene=0;scene<13;scene++)mix.foley.prepare(scene)
      const names=[...mix.foley.clips.keys()]
      for(let i=0;i<120 && names.some(n=>!mix.foley.clips.get(n));i++)await new Promise(r=>setTimeout(r,30))
      for(const n of names){
        const buf=mix.foley.clips.get(n)
        if(!buf || !buf.getChannelData(0).some(v=>Math.abs(v)>.02)) throw Error('missing effect '+n)
        clips++
      }
      const fx=['hit','hit','hit','fire','fire','hit','hit','go','water','hit','drop','fire','snip']
      for(const [i,kind] of fx.entries()){
        mix.change(i)
        const previous=new Set(mix.sources)
        mix.fx(kind)
        if(![...mix.sources].some(s=>!previous.has(s) && s.buffer && s.buffer!==mix.noise))throw Error('unplayed '+kind+' '+i)
        await new Promise(r=>setTimeout(r,95))
      }
      mix.change(-1)
      return [total,clips]
    }""")
    assert result==[224,18],result
    print('224 matching speech cues, non-silent audio and clean cuts, 18 effects, 13 scene mappings')

def test_audio(page):
    assert page.evaluate("!matchGame.audio.ctx")
    page.locator('#settings').click()
    page.evaluate("""()=>{
      window.dlg=matchGame.audio.dialogue
      const mix=matchGame.audio, meter=mix.ctx.createAnalyser()
      mix.bus.voice.connect(meter)
      window.volume=()=>{
        const x=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(x)
        return Math.max(...x.map(Math.abs))
      }
    }""")
    check_clips(page)
    for i in range(4):
        page.locator('#listen').click()
        page.wait_for_function('i=>dlg.source && dlg.line.id===i && dlg.energy(i)>.08 && volume()>.012',arg=i)
        assert page.evaluate("document.querySelector('#sample').textContent.includes(dlg.line.text)")
    page.wait_for_function("matchGame.audio.bus.music.gain.value < .16")
    page.uncheck('[name=speech]')
    page.wait_for_function("!dlg.source && volume()<.0001 && matchGame.audio.bus.music.gain.value>.28")
    assert page.locator('#listen').is_disabled()
    page.locator('.primary').click()
    page.reload()
    page.wait_for_selector('.card')
    assert page.evaluate("!duelsData.audio.speech")
    page.click('[data-game=coins]')
    assert page.evaluate("!matchGame.audio.dialogue.source")
    page.locator('.buttons button').last.click()
    page.click('#settings')
    page.check('[name=speech]')
    page.click('#listen')
    page.wait_for_function('!!matchGame.audio.dialogue.source')
    page.check('[name=mute]')
    assert page.evaluate("!matchGame.audio.dialogue.source")
    page.uncheck('[name=mute]')
    page.locator('.primary').click()
    page.locator('.who').first.click()
    page.locator('[data-choice="1"]').click()
    page.locator('[data-choice="2"]').click()
    page.wait_for_function("matchGame.audio.dialogue.source && matchGame.audio.dialogue.line.id===2")
    assert page.evaluate("matchGame.audio.dialogue.line.text===document.querySelector('.note').textContent")
    page.locator('.primary').click()
    page.click('[data-game=archery]')
    page.wait_for_function("!!matchGame.audio.dialogue.source")
    assert page.evaluate("document.querySelector('.note').textContent.includes(matchGame.audio.dialogue.line.text)")
    page.locator('.primary').click()
    page.wait_for_function("matchGame.game?.t>.25")
    assert page.evaluate("!matchGame.audio.dialogue.source && matchGame.audio.dialogue.queue.length===0")
    leave(page)
    print('Four speaker previews, volume, music ducking, persistence, selection, preview and interrupt')

def results(page):
    page.emulate_media(reduced_motion='no-preference')
    for idx,(team,winner) in enumerate([([0,3],0),([2,1],1),([2,1],0),([0,3],1),([3,2],-1)]):
        page.evaluate('team=>{duelsData.chars=team;duelsData.first=0}',team)
        start(page,'tictactoe')
        page.evaluate("""w=>{const g=matchGame.game;g.score=w<0?[0,0]:w===0?[1,0]:[0,1]
          g.finish(w,w<0?'9 Züge · Remis':'5 Züge · 3 in einer Reihe')}""",winner)
        page.wait_for_selector('.actors')
        page.wait_for_function("id=>matchGame.audio.dialogue.energy(id)>.05",arg=team[max(0,winner)])
        assert page.evaluate("""()=>{
          const g=matchGame.game, d=matchGame.audio.dialogue
          return g.receipt.lines[g.ids.indexOf(d.line.id)]===d.line.text
        }""")
        if idx==0:
            page.wait_for_function("matchGame.audio.dialogue.energy(3)>.06")
            lines=page.locator('.podium small').all_inner_texts()
            page.get_by_text('Begegnung beenden').click()
            page.locator('.buttons button').last.click()
            assert lines==page.locator('.podium small').all_inner_texts()
        if idx in [1,2,3,4]:
            page.wait_for_timeout(510)
            capture(page,['martin','diana','lara','ted','remis'][idx]+'-finale')
        page.locator('.podium').first.click()
        page.wait_for_function('id=>matchGame.audio.dialogue.energy(id)>.075',arg=team[0])
        page.locator('.primary').click()
        page.wait_for_function('matchGame.game?.t>.06 && !matchGame.game.done')
        assert page.evaluate("!matchGame.audio.dialogue.source && !matchGame.audio.dialogue.queue.length")
        leave(page)
    print('Win and loss for every character, draw, voice order, replay, reset cancel, immediate rematch')

def recovery(page):
    # Simulate a delayed decode, then leave before it resolves. No ghost commentary.
    page.click('#settings')
    page.evaluate("""()=>{const d=matchGame.audio.dialogue; window.original=d.load.bind(d)
        d.load=name=>new Promise(resolve=>{window.release=()=>resolve(original(name))})}""")
    page.click('#listen')
    page.locator('.primary').click()
    page.evaluate("()=>{window.release();matchGame.audio.dialogue.load=original}")
    page.wait_for_timeout(350)
    assert page.evaluate('!matchGame.audio.dialogue.source')
    page.click('#settings')
    page.evaluate("()=>matchGame.audio.dialogue.buffers.clear()")
    page.route('**/assets/stimmen/*-wahl.mp3',lambda route:route.abort(),times=1)
    page.click('#listen')
    page.wait_for_function("matchGame.audio.dialogue.buffers.size===0")
    page.click('#listen')
    page.wait_for_function("!!matchGame.audio.dialogue.source")
    page.evaluate("""()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true})
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    page.wait_for_function("!matchGame.audio.dialogue.source && matchGame.audio.ctx.state==='suspended'")
    page.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
    page.wait_for_function("matchGame.audio.ctx.state==='running'")
    page.locator('.primary').click()
    print('Delayed load discarded, missing bank fallback, recovery and hidden tab')

def other_browser(kind):
    browser=kind.launch()
    page,errors=setup(browser)
    page.click('#settings')
    page.click('#listen')
    page.evaluate('window.dlg=matchGame.audio.dialogue; void 0')
    direct=page.evaluate('!!dlg.mediaOnly')
    if direct:
        assert page.locator('[name=music], [name=fx]').count()==0
        page.wait_for_function("dlg.source && !dlg.source.muted && dlg.source.currentTime>.25")
        page.evaluate("""()=>dlg.speak([[3,'Mein Terminplan ist voll.'],[2,'Ich nehme mir Zeit.']])""")
        for person in [3,2]:
            page.wait_for_function("""id=>dlg.line.id===id && dlg.source && !dlg.source.muted &&
                !dlg.source.paused && dlg.source.currentTime>dlg.line.offset+.06 &&
                dlg.source.currentTime<dlg.line.offset+dlg.line.length""",arg=person)
    else:
        page.wait_for_function('dlg.energy(0)>.03')
    page.check('[name=mute]')
    assert page.evaluate('!dlg.source && dlg.queue.length===0')
    page.locator('.primary').click()
    page.emulate_media(reduced_motion='no-preference')
    for game in ['archery','tanks']:
        start(page,game)
        page.wait_for_function("""()=>{const g=matchGame.game,p=g.turn
            return g.tracks[p].face?.age>.25 && g.panelTracks[p].face?.age>.25 &&
                   g.tracks[p].state!==g.panelTracks[p].state}""")
        leave(page)
    assert not errors,errors
    browser.close()
    print(kind.name,'MP3 player' if direct else 'Web Audio','playback, mute, independent aim and field poses')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        page,errors=setup(browser)
        test_audio(page)
        results(page)
        recovery(page)
        assert not errors, errors
        browser.close()
        for kind in [pw.webkit,pw.firefox]:
            other_browser(kind)
