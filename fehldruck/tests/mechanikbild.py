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
 let modelle=0,schienen=0,griffe=0,durchblick=0,partner=0,ladungen=0,stuetzen=0,kammern=0,halter=0;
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
 const bilder=['pistol','mp','mp5','uzi','sg550','akm','m82','gl','rocket','taser','eagle','sechser','rotation','rifle','bow','fern','flamer','revolver','pump','double','quad','gatling'];
 for(const [typ,w,h] of [['quer',480,270],['hoch',199,430]]){
  const nx=typ==='quer'?4:8,ny=typ==='quer'?5:3;
  for(let seite=0;seite<Math.ceil(bilder.length/5);seite++){
   grid(w,h,nx,Math.min(ny,Math.ceil(4*(bilder.length-seite*5)/nx)));
   let n=0;
   for(const id of bilder.slice(seite*5,seite*5+5)){
    for(const phase of ['Ruhe','Umbau','Ziel','Laden']){
     const s=fresh(id),g=W.current(s.w);
     if(phase==='Laden'){
      if(g.chambers){g.chambers.fill('spent');g.spent=6;}
      if(g.tubes)g.tubes.fill(false);
      g.mag=0;W.updateWeapons(s,{reload:true},dt);
      check(s.w.reload,id+' Ladebeginn');
      s.t+=s.w.reload.duration*.53;W.updateWeapons(s,{},dt);
     }else if(phase!=='Ruhe'){
      const opts=groups(g),field=k=>opts.find(o=>o.key===k);
      if(field('optic')){
       const choices=field('optic').options.map(o=>o.value);
       g.optic=['holo','dot','ladder','twin','prism'].find(k=>choices.includes(k))||'iron';
      }
      if(field('magazine'))g.magazine='long';
      if(field('support'))g.support=field('support').options[1].value;
      if(field('laser'))g.laser='on';
      if(field('muzzle')?.options.some(o=>o.value==='suppressor'&&!o.disabled)){g.silencer=true;g.muzzle='suppressor';}
      if(phase==='Umbau')s.montage={gun:g,time:.43,left:false,narrow:typ==='hoch'};
      if(phase==='Ziel')s.w.aim=1;
     }
     draw(s);copy(n%nx,Math.floor(n/nx),id+' '+phase);n++;
    }
   }
   save(typ+seite);
  }
 }
 grid(436,245,4,ids.filter(canPair).length);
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
  const s=fresh('flamer'),b=body('flamer'),pilot=b.getObjectByName('Zündflamme'),needle=b.getObjectByName('Tankzeiger');
  draw(s);const rest=needle.rotation.z;
  check(!pilot.visible,'Zündung vor Feuerbeginn');
  W.updateWeapons(s,{pressed:true,fire:true},dt);
  for(let i=0;i<54;i++){s.t+=dt;W.updateWeapons(s,{fire:true},dt);}
  draw(s);check(pilot.visible&&needle.rotation.z<rest,'Tankanzeige oder Flamme fehlt');
  W.updateWeapons(s,{},dt);draw(s);check(!pilot.visible,'Zündung läuft nach');
  s.t+=.46;W.updateWeapons(s,{alt:true},dt);draw(s);
  check(b.getObjectByName('Fächerdüse').rotation.z>.5,'Breitdüse fehlerhaft');
 }
 {
  const s=fresh('fern',{optic:'scope',zoom:1}),b=body('fern');
  s.w.aim=1;draw(s);
  const lens=rig.scene.getObjectByName('Okular');
  check(lens.visible&&lens.material.uniforms.kind.value===6,'Langes Glas fehlt');
  W.updateWeapons(s,{pressed:true,aim:true},dt);s.t+=.61;W.updateWeapons(s,{aim:true},dt);draw(s);
  const bolt=b.getObjectByName('bolt');
  check(!lens.visible&&bolt.rotation.z>1&&bolt.parent.position.z>120,'Fernsatz repetiert nicht');
  check(v.set(70,-25,19).applyMatrix4(bolt.matrixWorld).distanceTo(hand('R').position)<.1,'Rechte Hand verfehlt Kammerstängel');
  s.t+=.61;W.updateWeapons(s,{aim:true},dt);draw(s);
  check(lens.visible&&bolt.rotation.z===0&&bolt.parent.position.z===0,'Glas kehrt nicht zurück');
 }
 // Beide Mündungen müssen mit dem Dämpfer nach vorn wandern.
 const {suppressorLength}=await import('./arms-punkte.js');
 const {schalldaempfer}=await import('./werkstatt-teile.js');
 check(schalldaempfer.length===33,'Anzahl Mündungen');
 for(const id of schalldaempfer){
  const s=fresh(id),g=W.current(s.w),hands=canPair(id)?['L','R']:['R'];
  if(hands.length===2)Object.assign(g,{akimbo:true,leftLoaded:true,left:g.mag});
  for(const variant of id==='rifle'?[null,'prisma']:[null]){
   s.w.variant=variant;g.silencer=false;g.muzzle='standard';
   draw(s);
   const muzzle=h=>body(id,h).getObjectByName('Mündungslicht').position.z;
   const start=hands.map(muzzle);
   g.silencer=true;g.muzzle='suppressor';draw(s);
   for(const [j,h] of hands.entries()){
    const can=body(id,h).getObjectByName('Schalldämpfer');
    check(can?.visible&&Math.abs(start[j]-muzzle(h)-suppressorLength(id))<.001,id+' Mündungsversatz '+h);
    const gewinde=body(id,h).worldToLocal(can.getWorldPosition(new THREE.Vector3()));
    check(Math.abs(gewinde.z-start[j]-4)<.01,id+' Anschluss '+h);
   }
   const bench=A.benchModel(id,{variant},false,false,g);
   for(const b of bench.children)check(b.getObjectByName('Schalldämpfer'),id+' Dämpfer fehlt in der Werkstatt');
  }
 }
 {
  const s=fresh('rotation',{muzzle:'suppressor',silencer:true,magazine:'long',selected:'dragon'}),g=W.current(s.w);
  g.rounds=Array(g.mag).fill('dragon');
  W.updateWeapons(s,{pressed:true},dt);draw(s);
  check(body('rotation').getObjectByName('Mündungslicht').visible,'Dämpfer verbirgt Dragon’s Breath');
 }
 for(const [id,k,part] of [['bow','explosive','arrow'],['double','dragon','Schrotladung--1'],['gl','gas','Wurfpatrone'],['sechser','flash','Einzelladung'],['pump','slug','']]){
  const s=fresh(id,{selected:k}),g=W.current(s.w),b=body(id);
  g.reserve=0;W.updateWeapons(s,{reload:true},dt);
  const r=s.w.reload;
  check(r,id+' Sortenwechsel gesperrt');
  s.t=r.start+(id==='sechser'?.74:id==='pump'?.59:r.duration*(id==='bow'?.74:.54));
  W.updateWeapons(s,{},dt);draw(s);
  const group=part?b.getObjectByName(part):b;
  let gefunden=false;
  group.traverseVisible(o=>{if(o.name==='Markierung · '+k)gefunden=true;});
  check(gefunden,id+' falsche Markierung für '+k);
  s.t=r.start+r.duration+.01;W.updateWeapons(s,{},dt);draw(s);
  check(W.cartridge(s.w)===k,id+' Ladung fehlt nach dem Griff');
 }
 // Jeden Füllstand aus den sichtbaren Flächen auslesen. Ein übervoller
 // Zeichenbereich am leeren oder am längeren Magazin ist ebenfalls ein Fehler.
 function anzahl(b){
  let n=0;
  b.traverseVisible(o=>{
   if(o.name==='Sichtpatronen'){
    const geo=o.children[0].geometry;
    check(geo.drawRange.count<=geo.index.count,'Überlange Zeichenspanne');
    n+=geo.drawRange.count/o.userData.indices;
   }
  });
  return n;
 }
 for(const id of ids){
  const s=fresh(id),g=W.current(s.w),b=body(id),rows=groups(g);
  const vals=k=>rows.find(o=>o.key===k)?.options.map(o=>o.value)||[];
  for(const typ of vals('magazine')){
   g.magazine=typ;
   const cap=W.capacity(g);
   for(const n of [0,1,cap-1,cap]){
    g.mag=n;draw(s);
    // Die nachrüstbare Trommel hat zehn Kontrollfelder (arms-trommel.js).
    // Das erste Feld zeigt bereits eine Patrone, das letzte nur ganz voll.
    const soll=typ==='drum'?(n===0?0:n===1?1:n===cap?10:9):n;
    check(anzahl(b)===soll,id+' '+typ+' sichtbar '+anzahl(b)+' statt '+soll);ladungen++;
   }
  }
  for(const k of vals('support').slice(1)){
   g.support=k;draw(s);
   if(k==='vertical'||k==='angled'){
    const part=b.getObjectByName(k==='vertical'?'Vordergriff':'Handstopp');
    const h=part.getObjectByName('Stützhand');
    check(part.visible&&v.set(-4,k==='angled'?-38:-51,-2).applyMatrix4(h.matrixWorld).distanceTo(hand('L').position)<.1,id+' Griffpunkt '+k);
   }
   if(k==='bipod'){
    const foot=b.getObjectByName('Stützfuss');
    s.w.brace=1;draw(s);check(foot.rotation.x< -1,id+' kein Kontakt mit Auflage');
    s.w.brace=0;draw(s);check(!foot.rotation.x,id+' Zweibein bleibt aufgestellt');
   }
   stuetzen++;
  }
 }
 for(const id of ['mp5','rotation','eagle','fern','flamer']){
  const s=fresh(id),g=W.current(s.w),b=body(id),n=g.mag;
  const taste={...config(g),magazine:'long'};
  check(W.commitConfig(s.w,taste,s.t),'Umbau '+id);
  const r=s.w.install;
  for(const u of [.45,.6899,.6901,.99]){
   s.t=r.start+u*r.duration;W.updateWeapons(s,{},dt);draw(s);
   const key=u<.69?'Ersatzmagazin':'mag',visible=b.getObjectByName(key);
   check(g.mag===n&&(g.magazine==='long')===(u>=.69),id+' vorzeitiger Umbau');
   check(visible.visible&&visible.getObjectByName('Magazin · long').visible&&anzahl(visible)===n,id+' falsche sichtbare Ladung im Umbau');
  }
 }
 {
  const s=fresh('sechser'),g=W.current(s.w),b=body('sechser');
  const rotor=b.getObjectByName('Sechsertrommel');
  const pruefen=()=>{
   draw(s);
   const counts=['empty','spent','live'].map(k=>g.chambers.filter(x=>x===k).length);
   for(let i=0;i<6;i++){
    const c=b.getObjectByName('Kammer '+(i+1));
    const art=c.getObjectByName('Hülsenboden').visible?(c.getObjectByName('Geladen').visible?'live':'spent'):'empty';
    check(g.chambers[i]===art,'Falsche Kammer '+i+' bei '+s.t);
   }
   check(g.mag===counts[2],'Falsche Anzahl scharfer Ladungen');kammern++;
  };
  for(let i=0;i<4;i++){
   W.updateWeapons(s,{pressed:true},dt);pruefen();const vor=rotor.rotation.z;
   s.t+=.17;W.updateWeapons(s,{},dt);pruefen();
   check(Math.abs(Math.cos(rotor.rotation.z-vor)-.5)<.001,'Trommelschaltung');
   s.t+=.71;W.updateWeapons(s,{},dt);
  }
  W.updateWeapons(s,{reload:true},dt);const r=s.w.reload;
  for(const [t,act] of r.marks)if(act==='eject'||act==='shell'){
   for(const delta of [-.0001,.0001]){
    s.t=r.start+t+delta;W.updateWeapons(s,{},dt);pruefen();
    if(act==='shell')check(b.getObjectByName('Einzelladung').visible===(delta<0),'Wurfpatrone bleibt in der Hand');
   }
  }
 }
 {
  const s=fresh('rifle'),g=W.current(s.w),b=body('rifle');
  for(const schaft of ['factory','light','brace','precision'])for(const support of ['none','bipod']){
   Object.assign(g,{schaft,support});draw(s);
   check(b.getObjectByName('Holzschaft').visible===(schaft!=='light')&&b.getObjectByName('Schaft · light').visible===(schaft==='light'),'Schaft nicht ersetzt');
   check(b.getObjectByName('Zweibein').visible===(support==='bipod'),'Schaft verdrängt Zweibein');
  }
 }
 {
  const s=fresh('eagle'),b=body('eagle'),g=W.current(s.w);
  draw(s);
  const ort=k=>b.worldToLocal(b.getObjectByName(k).getWorldPosition(new THREE.Vector3()));
  const vorn=ort('Korn'),hinten=ort('Kimme');
  W.updateWeapons(s,{pressed:true},dt);s.t+=.04;W.updateWeapons(s,{},dt);draw(s);
  check(ort('Korn').distanceTo(vorn)<.01&&ort('Kimme').z>hinten.z+50,'Kimme und Korn der Eagle verschieben sich zusammen');
  g.optic='dot';draw(s);
  check(!b.getObjectByName('Korn').parent.visible&&!b.getObjectByName('Kimme').parent.visible,'Eagle mit doppelter Visierung');
 }
 for(const [id,start,extra] of [['flare',.355,'holder'],['double',.36,'holder'],['taser',.455,'holder'],['bow',.76/W.GUNS.bow.empty,'quiver']]){
  const n=id==='double'?2:1;
  const s=fresh(id,{extra,mag:0,reserve:n,spent:id==='double'||id==='flare'?n:0}),g=W.current(s.w),b=body(id);
  W.updateWeapons(s,{reload:true},dt);const r=s.w.reload;
  check(r,id+' Nachladen mit Reservehalter startet nicht');
  const platz=b.getObjectByName('Reserve 1');
  const z=b.getObjectByName(({flare:'Signalpatrone',taser:'Doppelkartusche',double:'Schrotladung--1'})[id]||'arrow');
  for(const d of [-.001,.001]){
   s.t=r.start+r.duration*(start+d);W.updateWeapons(s,{},dt);draw(s);
   check(platz.visible===(d<0)&&g.reserve===n&&!g.mag,id+' Vorrat vor dem Einrasten');
   check(platz.getWorldPosition(v).distanceTo(hand('L').position)<40,id+' Hand greift neben den Reservehalter');
   check(z,id+' Ladeobjekt fehlt');
   if(d>0){
    const p=v.set(0,0,({flare:-39,double:27,bow:-345,taser:0})[id]).applyMatrix4(z.matrixWorld);
    check(z.visible&&p.distanceTo(platz.getWorldPosition(new THREE.Vector3()))<3,id+' Sprung beim Entnehmen');
   }
  }
  s.t=r.start+r.duration+.01;W.updateWeapons(s,{},dt);draw(s);
  check(!platz.visible&&!g.reserve&&g.mag===n,id+' Halter oder Ladestand nach dem Einrasten falsch');halter++;
 }
 for(const [w,h] of [[1366,768],[844,390],[390,844]]){
  renderer.setSize(w,h);
  for(const [id,optic] of [['pistol','dot'],['mp5','holo'],['sg550','prism'],['m82','scope'],['fern','scope']]){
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
   for(const f of k)if(f.key==='laser'||f.key==='muzzle'){g[f.key]=f.key==='laser'?'on':'suppressor';g.silencer=g.muzzle==='suppressor';}
   for(const o of k.find(f=>f.key==='optic')?.options||[{value:g.optic}]){
    g.optic=o.value;
    for(const left of [false,true]){
     s.montage={gun:g,time:.28,left,narrow:w<h};draw(s);schienen++;
    }
    delete s.montage;s.w.aim=1;draw(s);
    const b=body(id),lens=b.getObjectByName(o.value==='holo'?'Holo':['eagle','pistol','compact','revolver','shield','taser','g18','b93'].includes(id)?'Mikro-Rotpunkt':'Rotpunkt');
    if(['holo','dot'].includes(o.value)){
     check(lens?.visible,id+' Visierung nicht sichtbar');
     const p=v.setFromMatrixPosition(lens.getObjectByName('Visierglas').matrixWorld).project(rig.camera);
     check(Math.hypot(p.x,p.y)<.0001,id+' Glas ausserhalb der Sichtlinie '+p.x+','+p.y);
    }
    if(['scope','prism'].includes(o.value))check(rig.scene.getObjectByName('Okular').visible,'Sichtmaske fehlt '+id);
   }
  }
 }
 return {modelle,schienen,griffe,partner,durchblick,ladungen,stuetzen,kammern,halter,geometrien:renderer.info.memory.geometries};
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
