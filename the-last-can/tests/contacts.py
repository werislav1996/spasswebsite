"""Chrome unter /spasswebsite/. Ausschnitte des echten Canvas nach festen Spielschritten."""
from base64 import b64decode
from browser import web, sync_playwright, OUT

SETUP = """manual=>{
  lab.view.fast=0
  const s=lab.load({seed:1729})
  s.auto=!manual
  Object.assign(s.hero,{x:210,y:70})
  for(const dx of [-85,140]){
    const e=lab.spawn(s,4,s.hero.x+dx,s.hero.y)
    e.angle=dx<0?0:Math.PI
    e.stun=1
  }
  lab.renderer.draw(s)
  return lab.renderer.screen(s.hero.x+140,s.hero.y)
}"""
SHOOT = """manual=>{
  const s=lab.get()
  if(manual){
    if(!Number.isFinite(s.aim)||Math.abs(s.aim)>.03)throw Error('Zielwinkel '+s.aim)
  }else if(s.aim!=null)throw Error('Automatik mit Richtungszwang')
  for(let i=0;i<6;i++)lab.tick(s)
  return s.enemies.slice(0,2).map(e=>+(e.max-e.hp).toFixed(2))
}"""

def aim(page,touch):
    for manual in [False,True]:
        pos=page.evaluate(SETUP,manual)
        if manual:
            if touch:
                cdp=page.context.new_cdp_session(page)
                def dispatch(kind,x=None):
                    cdp.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if x is None else [dict(id=1,x=x,y=190)]))
                x=page.viewport_size['width']*.62
                dispatch('touchStart',x)
                dispatch('touchMove',x+54)
            else:
                page.mouse.move(pos['x'],pos['y'])
                page.mouse.down()
        assert page.evaluate(SHOOT,manual)==([0,8.68] if manual else [8.68,0])
        if manual:
            if touch:
                dispatch('touchCancel')
                cdp.detach()
            else:
                page.mouse.up()
            assert page.evaluate('lab.get().aim===null')
    print(page.viewport_size,'Touch' if touch else 'Maus','Automatik, Handziel und Loslassen OK')

SERIES = """kind=>{
  const bridge=kind==='bruecke',front=kind==='front'
  lab.view.fast=0
  const s=lab.load({seed:1729,wave:bridge?13:1})
  let target
  if(bridge){
    Object.assign(s.hero,{x:-310,y:120})
    s.auto=false
  }else{
    Object.assign(s.hero,{x:210,y:70})
    target=lab.spawn(s,4,350,70)
    target.angle=front?Math.PI:0
    target.stun=1 // Blickrichtung für den isolierten Vergleich festhalten.
  }
  const frames=bridge?[165,195,228]:[3,5,10]
  const captions=bridge?['Vorlauf','Auf der Brücke','Die Krabbler folgen']:
    ['Anflug',front?'Platte · −8,68 LP':'Rumpf · −31 LP','Rückkehr']
  const out=document.createElement('canvas'),ctx=out.getContext('2d')
  const w=500,h=260
  out.width=w*3+8;out.height=h+54
  ctx.fillStyle='#101d29';ctx.fillRect(0,0,out.width,out.height)
  const renderer=lab.renderer
  let step=0
  for(const [i,frame] of frames.entries()){
    while(step<frame){lab.tick(s);step++}
    if(!bridge&&i===1){
      const hit=s.fx.find(f=>f.owner===target.id&&f.kind===(front?'plate':'hit'))
      if(!hit||Math.abs(target.max-target.hp-(front?8.68:31))>.001)throw Error('Treffer fehlt')
    }
    if(bridge&&i===1){
      const lead=s.enemies[0]
      if(lead.type!==4||Math.hypot(lead.x+470,lead.y-75)>70)throw Error('Westbrücke verfehlt')
    }
    renderer.draw(s,{quality:'high',shake:false})
    const el=renderer.el,dpi=el.width/el.clientWidth
    const center=bridge?renderer.screen(-507,52):renderer.screen(280,36)
    const width=(bridge?500:239)*renderer.z*dpi,height=width*h/w,x=i*(w+4)
    ctx.drawImage(el,center.x*dpi-width/2,center.y*dpi-height/2,width,height,x,0,w,h)
    ctx.textAlign='left';ctx.fillStyle='#fff5d9';ctx.font='800 26px Display'
    ctx.fillText(captions[i],x+16,h+35)
    ctx.textAlign='right';ctx.fillStyle='#68e3e9';ctx.font='19px Body'
    ctx.fillText(s.elapsed.toFixed(2).replace('.',',')+' s',x+w-16,h+34)
  }
  return out.toDataURL('image/png').split(',')[1]
}"""

if __name__=='__main__':
    with web() as base, sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        print('Chrome',browser.version)
        for w,h,touch in [(1366,768,False),(844,390,True),(390,844,True)]:
            page=browser.new_page(viewport=dict(width=w,height=h),has_touch=touch,is_mobile=touch,device_scale_factor=2)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
            page.goto(base+'the-last-can/index.html?debug=1')
            page.wait_for_function('!!window.lab')
            page.add_style_tag(content='#dev{display:none}')
            page.evaluate("async()=>{await document.fonts.ready;await (await import('./renderer.js')).castReady}")
            aim(page,touch)
            if not touch:
                for name in ['front','ruecken','bruecke']:
                    (OUT/(name+'.png')).write_bytes(b64decode(page.evaluate(SERIES,name)))
            assert not errors,errors
            page.close()
        browser.close()
