"""MC_NIGHTSHIFT_TESTS · Run with Python, Playwright and Chrome. Screenshots go to a temporary directory."""
from pathlib import Path
import math
import tempfile
from playwright.sync_api import sync_playwright
out=Path(tempfile.mkdtemp(prefix='martin-city-'))
print(out)
url=(Path(__file__).resolve().parents[1]/'martin-city.html').as_uri()
errors=[]
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 def page(width,height,touch=False):
  p=b.new_page(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch)
  p.on('pageerror', lambda e: (print(e.stack,flush=True),errors.append(str(e))))
  p.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
  p.add_init_script("""const nativeRAF=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=cb=>{if(cb.name==='frame'){window.nextFrame=cb;return 1}return nativeRAF(cb)};
   window.step=(n=1,dt=1000/60)=>{for(let j=0;j<n;j++)nextFrame(window.t=(window.t||performance.now())+dt);return martinCity.game.s.time};
  """)
  p.goto(url);p.wait_for_function("!!(window.martinCity&&window.nextFrame)")
  p.locator('#free').click()
  p.evaluate("""()=>{window.G=martinCity.game;window.S=G.s;window.V=martinCity.view;
   window.warp=(x,y)=>{for(const v of [S.player,G.currentCar(),S.camera])if(v)Object.assign(v,{x,y,speed:0})};
   window.setup=()=>{const v=S.cars.find(v=>v.id==='park-2');v.owned=true;
    warp(v.x,v.y);G.enterCar(v);S.ammo[2]=72;G.select(2);v.angle=0;warp(1200,1120);S.talk=S.alert=null;step(5)};
   step(2)}""")
  return p
 def ev(p,expr):return p.evaluate(expr)
 def shot(p,name):p.screenshot(path=out/(name+'.png'))
 def tick(p,n=1):ev(p,f"step({n})")
 p=page(1280,720)
 ev(p,"setup()");shot(p,'desktop')
 for width,height in [(1280,720),(940,540)]:
  p.set_viewport_size({'width':width,'height':height});tick(p,8)
  for d in [-1,1]:
   old=ev(p,"S.ammo[2]");ev(p,'S.cool=0')
   p.mouse.move(width/2+d*200,height/2);p.mouse.down();tick(p);p.mouse.up()
   result=ev(p,'[S.ammo[2],S.aim?.a,V.zoom,S.shots.at(-1)?.source,G.currentCar().angle]')
   print('mouse',d,result,flush=True);assert result[0]==old-1 and d*math.cos(result[1])>.9
 p.keyboard.down('d');p.keyboard.down('s');p.mouse.move(400,140);p.mouse.down();tick(p,14)
 p.keyboard.down('Space');tick(p,7);p.keyboard.up('Space')
 print('steer+fire',ev(p,'[S.ammo[2],G.currentCar().speed,G.currentCar().angle,S.aim?.a]'))
 p.keyboard.press('p');old=ev(p,'S.ammo[2]');p.keyboard.press('Escape');tick(p,24);assert ev(p,'S.ammo[2]')==old
 p.mouse.up();p.keyboard.up('s');p.keyboard.up('d')
 p.keyboard.press('m');p.mouse.click(500,240);tick(p,3)
 assert ev(p,'S.ammo[2]')==old
 if ev(p,"!document.getElementById('veil').hidden"):p.keyboard.press('Escape')
 p.keyboard.press('Tab');shot(p,'wheel');assert ev(p,"document.getElementById('panel').dataset.dialog")=='gear'
 p.keyboard.press('Escape');tick(p,4)
 p.keyboard.press('r');p.keyboard.press('h');tick(p,3);assert ev(p,'S.radio')==2 and ev(p,'S.ammo[2]')==old
 ev(p,"warp(1200,1120);G.currentCar().angle=0;S.criminals=[{id:6,x:1200,y:1280,step:0,hp:4,cool:3,angle:1}];S.cool=0;G.setWanted(0)")
 p.keyboard.down("d");p.keyboard.down("x");tick(p,6);p.keyboard.down("s");tick(p,4);p.keyboard.down("Space");tick(p,3)
 print('keys',ev(p,'[S.ammo[2],S.aim?.a,G.currentCar().angle]'));assert ev(p,'S.ammo[2]')<old
 for key in ['d','s','x','Space']:p.keyboard.up(key)
 p.close()
 for size in [(844,390),(390,844)]:
  p=page(*size,True);ev(p,'setup()');shot(p,'touch-%d'%size[0])
  client=p.context.new_cdp_session(p)
  def xy(id):
   r=p.locator('#'+id).bounding_box();return [round(r['x']+r['width']/2),round(r['y']+r['height']/2)]
  def touch(kind,points):client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i+1} for i,(x,y) in enumerate(points)]})
  sx,sy=xy('stick');fx,fy=xy('fire');a=[sx+21,sy+13]
  touch('touchStart',[a]);touch('touchStart',[a,[fx,fy]]);tick(p,1)
  touch('touchMove',[a,[fx-35,fy-78]]);p.evaluate('() => new Promise(requestAnimationFrame)');tick(p,9)
  print('touch',size,ev(p,'[S.ammo[2],S.aim?.a,G.currentCar().angle,G.currentCar().speed]'))
  assert ev(p,'S.ammo[2]<72&&G.currentCar().speed>0')
  touch('touchMove',[[sx,sy],[fx-35,fy-78]])
  p.wait_for_function("Math.abs(new DOMMatrix(getComputedStyle(document.querySelector('#stick span')).transform).m41)<2")
  tick(p,3)
  assert ev(p,'G.currentCar().handbrake')
  touch('touchCancel',[]);old=ev(p,'S.ammo[2]');tick(p,14);assert ev(p,'S.ammo[2]')==old
  ev(p,"warp(1200,1120);G.currentCar().angle=0;S.criminals=[{id:6,x:1200,y:1280,step:0,hp:4,cool:3,angle:1}];G.setWanted(0);S.cool=0")
  touch('touchStart',[[fx,fy]]);touch('touchEnd',[]);tick(p,6)
  print('tap',ev(p,'S.ammo[2]'),old);assert ev(p,'S.ammo[2]')==old-1
  p.close()
 p=page(1280,720)
 # Drive the introduction through the keyboard handlers, including the map pin.
 p.keyboard.press('m');p.get_by_role('button',name='Falsche Frequenz').click()
 p.keyboard.press('e');tick(p,3);original=ev(p,'S.player.inCar');assert original
 held=set()
 def keys(down):
  for key in held-down:p.keyboard.up(key)
  for key in down-held:p.keyboard.down(key)
  held.clear();held.update(down)
 def drive(x,y):
  for _ in range(120):
   px,py,speed,vehicle=ev(p,'[S.player.x,S.player.y,G.currentCar()?.speed,S.player.inCar]')
   assert vehicle==original
   dx,dy=x-px,y-py
   d=math.hypot(dx,dy)
   if d<65:
    keys(set());return
   down=set()
   if abs(dx)>.39*d:down.add('d' if dx>0 else 'a')
   if abs(dy)>.39*d:down.add('s' if dy>0 else 'w')
   if (d<128 and speed>110) or speed>250:down.add('Space')
   keys(down);tick(p,3)
  raise AssertionError((x,y,px,py,speed))
 drive(400,600);drive(400,1120);drive(1200,1120)
 assert ev(p,'S.night.rang&&!S.night.active')
 p.keyboard.press('f');tick(p,2)
 print('phone',ev(p,'[S.talk?.text,S.night.active?.id]'));shot(p,'phone')
 p.keyboard.press('f');tick(p);drive(2000,1120);drive(2000,797);drive(2410,797)
 print('first decision',ev(p,'S.night.active.depart-S.night.active.started'))
 assert ev(p,'S.night.active.depart-S.night.active.started<90&&S.cars.filter(c=>c.doors>0).length===2')
 shot(p,'station')
 print('station',ev(p,'[S.night.active,S.selected,S.ammo[1]]'))
 assert ev(p,"S.night.active.id==='frequency'&&S.ammo[1]===24")
 p.reload();p.locator('#free').click();p.get_by_text('Freie Fahrt fortsetzen').click()
 assert ev(p,"martinCity.game.s.shots.length===0&&martinCity.game.s.night.active.id==='frequency'")
 print('errors',errors);assert not errors
 b.close()
