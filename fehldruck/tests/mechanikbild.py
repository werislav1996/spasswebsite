"""Konturen, Visierlinien und Ladegriffe am wirklichen 3D-Modell prüfen."""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME,Handler

RUN="""async settings=>{
 const W=await import('./weapons.js'),A=await import('./arms.js');
 const {config,groups,canPair}=await import('./ausruestung.js');
 const {blickfeld}=await import('./blick.js');
 const rig=A.createArms(),renderer=new THREE.WebGLRenderer({antialias:true}),v=new THREE.Vector3();
 const canvas=renderer.domElement;
 renderer.setClearColor(0x967b5b);
 const dt=1/120, ids=Object.keys(W.GUNS).filter(id=>id!=='dual');
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const hand=k=>rig.scene.getObjectByName('Hand-'+k),body=(id,h='R')=>rig.scene.getObjectByName(id+'-'+h);
 function fresh(id,options={}){
  const s={t:3,practice:true,w:W.createWeapons(),p:{x:0,y:0,z:0,ground:true,speed:0,yaw:0,pitch:0}};
  if(id!=='pistol')W.pickup(s.w,id,0);
  W.updateWeapons(s,{},dt);
  const g=W.current(s.w);Object.assign(g,options);
  check(g.id===id,'Falsches Exemplar '+id);
  return s;
 }
 function draw(s){
  renderer.clear();rig.render(renderer,s,dt,{});
  const g=s.montage?.gun||W.current(s.w),id=g.id;
  if(s.montage){
   for(const group of groups(g,W.variantFor(s.w,g))){
    const pos=rig.anchors()[group.key];
    check(pos&&Number.isFinite(pos.x+pos.y)&&pos.x>.015&&pos.x<.985&&pos.y>.035&&pos.y<.965,id+' '+group.key+' '+JSON.stringify(pos));
   }
  }
  if(g.akimbo&&!s.w.reload&&!s.w.install){
   for(const x of [-1,1]){
    const h=x>0?'R':'L',b=body(id,h);
    check(b.visible,id+' zweite Waffe fehlt');
    check(v.set(x*3,-66,8).applyMatrix4(b.matrixWorld).distanceTo(hand(h).position)<.02,id+' '+h+' Griff verloren');
   }
  }
 }
 let modelle=0,schienen=0,griffe=0,durchblick=0,partner=0;
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 function grid(w,h,x,y){
  renderer.setSize(w,h);sheet.width=x*w;sheet.height=y*h;
 }
 function copy(x,y,label){
  if(!settings.shots)return;
  const w=canvas.width,h=canvas.height;
  ctx.drawImage(canvas,x*w,y*h);
  ctx.fillStyle='#191a1b';ctx.fillRect(x*w,y*h,Math.max(65,label.length*9),17);
  ctx.fillStyle='#fff';ctx.font='bold 12px monospace';ctx.fillText(label,x*w+6,y*h+13);
 }
 function save(key){if(settings.shots)window.pics[key]=sheet.toDataURL('image/jpeg',.93).split(',')[1]}
 rig.scene.traverse(o=>{
  if(!o.geometry)return;
  const a=o.geometry.attributes.position.array;
  check(a.every(Number.isFinite),'Ungültige Geometrie '+o.parent.name);
 });
 for(const id of ids){
  const test=fresh(id),g=W.current(test.w);
  const root=body(id);check(root,'Fehlendes 3D-Modell '+id);
  check(A.benchModel(id,{},false,true,g).children.length===1,'Fehlendes Fundmodell '+id);
  modelle++;
 }
 const bilder=['pistol','mp','mp5','uzi','sg550','akm','m82','gl','rocket','taser'];
 for(const [typ,w,h] of [['quer',480,270],['hoch',199,430]]){
  const nx=typ==='quer'?4:8,ny=typ==='quer'?5:3;
  for(let seite=0;seite<2;seite++){
   grid(w,h,nx,ny);
   let n=0;
   for(const id of bilder.slice(seite*5,seite*5+5)){
    for(const phase of ['Ruhe','Umbau','Ziel','Laden']){
     const s=fresh(id),g=W.current(s.w);
     if(phase==='Laden'){
      g.mag=0;W.updateWeapons(s,{reload:true},dt);
      check(s.w.reload,id+' Ladebeginn');
      s.t+=s.w.reload.duration*.53;W.updateWeapons(s,{},dt);
     }else if(phase!=='Ruhe'){
      const opts=groups(g),field=k=>opts.find(o=>o.key===k);
      if(field('optic'))g.optic=field('optic').options.some(o=>o.value==='holo')?'holo':'dot';
      if(field('laser'))g.laser='on';
      if(field('silencer'))g.silencer=true;
      if(phase==='Umbau')s.montage={gun:g,time:.43,left:false,narrow:typ==='hoch'};
      if(phase==='Ziel')s.w.aim=1;
     }
     draw(s);copy(n%nx,Math.floor(n/nx),id+' '+phase);n++;
    }
   }
   save(typ+seite);
  }
 }
 grid(436,245,4,6);
 for(const [row,id] of ids.filter(canPair).entries()){
  const s=fresh(id,{akimbo:true,left:2,mag:3,leftLoaded:true}),g=W.current(s.w);
  draw(s);copy(0,row,id+' Paar');
  s.montage={gun:g,time:.42,left:false};draw(s);copy(1,row,id+' Umbau');
  delete s.montage;
  W.updateWeapons(s,{reload:true},dt);const r=s.w.reload;
  check(r?.hands?.length===2,id+' Magazine');
  for(const [j,h] of r.hands.entries()){
   s.t=r.start+r.duration*(j+.56)/2;W.updateWeapons(s,{},dt);draw(s);
   check(body(id,h).visible&&!body(id,h==='R'?'L':'R').visible,id+' dritte Hand');
   check(v.set(h==='R'?3:-3,-66,8).applyMatrix4(body(id,h).matrixWorld).distanceTo(hand(h).position)<.02,id+' Griff beim Nachladen verloren');
   griffe++;copy(j+2,row,id+' Hand '+h);
  }
 }
 save('paar');
 for(const id of ids.filter(canPair)){
  const s=fresh(id),g=W.current(s.w);g.reserve=3;
  check(W.commitConfig(s.w,{...config(g),akimbo:true},s.t),id+' Paar wird abgelehnt');
  const a=s.w.install;
  for(const u of [.6899,.6901]){
   s.t=a.start+a.duration*u;W.updateWeapons(s,{},dt);draw(s);
   const b=body(id,'L');
   check(b.visible&&g.left===(u<.69?0:3)&&g.reserve===3-g.left,id+' linke Reserve');
   if(id==='revolver'){
    const n=Array.from({length:6},(_,i)=>b.getObjectByName('Zündhütchen-'+i)).filter(n=>n.visible&&n.parent.visible).length;
    check(n===g.left,id+' Trommel im Umbau');
   }else{
    const spare=b.getObjectByName('Ersatzmagazin'),mag=b.getObjectByName('mag');
    check(spare.visible===(u<.69)&&mag.visible===(u>.69),id+' Partner ohne Übergabe');
   }
   partner++;
  }
 }
 {
  const s=fresh('revolver',{akimbo:true,left:6,mag:6,leftLoaded:true});
  const rotor=h=>body('revolver',h).getObjectByName('rotor').rotation.z;
  draw(s);const L=rotor('L'),R=rotor('R');
  W.updateWeapons(s,{pressed:true},dt);s.t+=.11;W.updateWeapons(s,{},dt);draw(s);
  check(rotor('L')===L&&rotor('R')>R+.9,'Falsche Trommel beim Einzelschuss');
 }
 {
  const s=fresh('air'),b=body('air'),foamer=b.getObjectByName('Schaumkugel'),knob=b.getObjectByName('Druckschieber');
  draw(s);const rest=knob.position.z;
  check(foamer.visible,'Kugel fehlt');
  W.updateWeapons(s,{pressed:true},dt);s.t+=.08;W.updateWeapons(s,{},dt);draw(s);
  check(!foamer.visible&&knob.position.z>rest+20,'Druckstoss fehlt');
  s.t+=.46;W.updateWeapons(s,{alt:true},dt);draw(s);
  check(!foamer.visible&&knob.position.z===rest,'Breitdüse fehlerhaft');
 }
 for(const [w,h] of [[1366,768],[844,390],[390,844]]){
  renderer.setSize(w,h);
  for(const [id,optic] of [['pistol','dot'],['mp5','holo'],['sg550','prism'],['m82','scope']]){
   for(const fov of [54,67,88]){
    const s=fresh(id,{optic});s.w.aim=1;
    Object.assign(s.p,{eye:1.55,lean:.17,pitch:.28,yaw:-.67});
    draw(s);
    const cam=new THREE.PerspectiveCamera(blickfeld(s.w,w/h,fov),w/h,.01,200),drift=W.breath(s);
    cam.rotation.set(s.p.pitch+drift.pitch,-s.p.yaw-drift.yaw,0,'YXZ');cam.updateMatrixWorld();
    let shot;W.updateWeapons(s,{aim:true,pressed:true},dt,e=>{if(e.type==='shot')shot=e});
    check(shot,id+' Schuss im Visier fehlt');
    const spot=v.copy(shot.direction).multiplyScalar(17).project(cam);
    check(Math.hypot(spot.x,spot.y)<.00005,id+' Absehen weicht ab bei '+fov+'°');
    durchblick++;
   }
  }
  for(const id of ids){
   const s=fresh(id),g=W.current(s.w),k=groups(g);
   if(!k.length)continue;
   for(const f of k)if(f.key==='laser'||f.key==='silencer')g[f.key]=f.options.at(-1).value;
   for(const o of k.find(f=>f.key==='optic')?.options||[{value:g.optic}]){
    g.optic=o.value;
    for(const left of [false,true]){
     s.montage={gun:g,time:.28,left,narrow:w<h};draw(s);schienen++;
    }
    delete s.montage;s.w.aim=1;draw(s);
    const b=body(id),lens=b.getObjectByName(o.value==='holo'?'Holo':canPair(id)&&!['mp','mp5','uzi'].includes(id)?'Mikro-Rotpunkt':'Rotpunkt');
    if(['holo','dot'].includes(o.value)){
     check(lens?.visible,id+' Visierung nicht sichtbar');
     const p=v.setFromMatrixPosition(lens.getObjectByName('Visierglas').matrixWorld).project(rig.camera);
     check(Math.hypot(p.x,p.y)<.0001,id+' Glas ausserhalb der Sichtlinie '+p.x+','+p.y);
    }
    if(['scope','prism'].includes(o.value))check(rig.scene.getObjectByName('Okular').visible,'Sichtmaske fehlt '+id);
   }
  }
 }
 return {modelle,schienen,griffe,partner,durchblick,geometrien:renderer.info.memory.geometries};
}"""

def main():
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('--gpu',action='store_true')
    cli.add_argument('--bilder',type=Path)
    args=cli.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        p=browser.new_page()
        errors=[]
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        p.route('**/greifprobe',lambda r:r.fulfill(content_type='text/html',body='<link rel="icon" href="data:,"><script src="../assets/cast/three.min.js"></script>'))
        try:
            p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/greifprobe')
            p.evaluate('window.pics={}')
            print(p.evaluate(RUN,dict(shots=bool(args.bilder))))
            assert not errors,errors
        finally:
            if args.bilder:
                args.bilder.mkdir(exist_ok=True,parents=True)
                for name,bild in p.evaluate('window.pics').items():
                    (args.bilder/f'{name}.jpg').write_bytes(b64decode(bild))
            print(errors[:3])
            browser.close()
            srv.shutdown()

if __name__=='__main__':
    main()
