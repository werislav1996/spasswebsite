"""Ladebahn, Hände und Mündungen am wirklich gebackenen Waffenmodell.

Mit --bilder ORDNER zusätzlich Kontaktbögen aus Spieler- und Seitenkamera.
Mit --bilder ORDNER --film PFAD_ZU_FFMPEG den Ladeweg im Zehnteltempo aufnehmen.
Die Kollisionsprobe wertet Zwischenstellungen im festen Simulationsraster aus.
"""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from subprocess import Popen, PIPE

from playwright.sync_api import sync_playwright
from browser import Handler, GAME

PROBE=r"""async bilder=>{
 const W=await import('./weapons.js'),{createArms}=await import('./arms.js');
 const rig=createArms(),dt=1/120;
 const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setClearColor(0x867969);r.setSize(640,360);
 const hand=rig.scene.getObjectByName('Hand-L');
 const samples={};
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 function neu(id){
  const s={w:W.createWeapons(),p:{x:0,y:0,z:0,yaw:0,pitch:0,ground:true,speed:0,hp:100},t:3,practice:true};
  W.pickup(s.w,id,0);W.updateWeapons(s,{},dt);
  return s;
 }
 const nurPose={domElement:r.domElement,compile(){},clearDepth(){},render(scene){scene.updateMatrixWorld(true)}};
 const v=new THREE.Vector3(),m=new THREE.Matrix4(),inv=new THREE.Matrix4();
 function ecken(q,b,probe){
  inv.copy(b.matrixWorld).invert();
  q.traverseVisible(o=>{
   const p=o.geometry?.attributes.position;
   if(!p||!o.geometry.attributes.paint||o!==o.parent.children.find(k=>k.isMesh&&k.geometry===o.geometry))return;
   m.multiplyMatrices(inv,o.matrixWorld);
   for(let i=0;i<p.count;i++)probe(v.fromBufferAttribute(p,i).applyMatrix4(m));
  });
 }
 // Acht tangentiale Kästen bilden die untere Schale. In ihrem jeweiligen
 // lokalen Raum prüfen wir ganze Dreiecke, auch von sichtbaren Plaketten.
 const segment=new THREE.Box3(new THREE.Vector3(-4,-12.5,-164.5),new THREE.Vector3(4,12.5,164.5));
 const segmente=Array.from({length:8},(_,i)=>new THREE.Matrix4().makeTranslation(-61,0,0)
  .multiply(new THREE.Matrix4().makeRotationZ((i+.5)*Math.PI/8))
  .multiply(new THREE.Matrix4().makeTranslation(0,-25,-164)));
 function pruefeSegmente(schale){
  // Die Prüfkörper müssen an allen 64 Ecken mit dem gebackenen Modell übereinstimmen.
  const punkte=[];
  ecken(schale,schale,p=>punkte.push(p.clone()));
  for(const lokal of segmente){
   const lage=lokal.clone().invert();
   for(const x of [segment.min.x,segment.max.x])for(const y of [segment.min.y,segment.max.y])
    for(const z of [segment.min.z,segment.max.z]){
     v.set(x,y,z).applyMatrix4(lage);
     assert(punkte.some(p=>p.distanceTo(v)<.001),'Ladeschale weicht vom Prüfsegment ab');
    }
  }
 }
 function schalenkontakt(teil,schale,versatz=0){
  const zurSchale=new THREE.Matrix4().makeTranslation(versatz,0,0).multiply(inv.copy(schale.matrixWorld).invert());
  const dreieck=new THREE.Triangle();
  let getroffen=false;
  teil.traverseVisible(o=>{
   if(getroffen||!o.geometry?.attributes.paint||o.material.defines?.INK)return;
   const {index,attributes:{position},drawRange}=o.geometry;
   const ende=Math.min(index.count,drawRange.start+drawRange.count);
   for(const lokal of segmente){
    m.multiplyMatrices(lokal,zurSchale).multiply(o.matrixWorld);
    for(let j=drawRange.start;j<ende;j+=3){
     dreieck.a.fromBufferAttribute(position,index.getX(j)).applyMatrix4(m);
     dreieck.b.fromBufferAttribute(position,index.getX(j+1)).applyMatrix4(m);
     dreieck.c.fromBufferAttribute(position,index.getX(j+2)).applyMatrix4(m);
     if(segment.intersectsTriangle(dreieck)){getroffen=true;return}
    }
   }
  });
  return getroffen;
 }
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 const side=new THREE.OrthographicCamera(-725,725,408,-408,1,4000);
 const shots=[],film=document.createElement('canvas'),spur=film.getContext('2d');
 film.width=1280;film.height=360;
 function seite(body){
  const pos=p=>p.applyMatrix4(body.matrixWorld);
  side.position.copy(pos(new THREE.Vector3(-1750,310,175)));
  side.up.set(0,1,0).transformDirection(body.matrixWorld);
  side.lookAt(pos(new THREE.Vector3(0,65,-65)));
  r.clear();r.render(rig.scene,side);
 }
 async function aufnahme(s,body,p){
  r.clear();rig.render(r,s,dt);spur.drawImage(r.domElement,0,0);
  seite(body);spur.drawImage(r.domElement,640,0);
  spur.fillStyle='#1a242b';spur.fillRect(0,0,1280,32);
  spur.fillStyle='#fff2cb';spur.font='bold 17px monospace';
  spur.fillText('FEHLDRUCK   /   R 17      SPIELERANSICHT',14,22);
  spur.fillText('SEITENANSICHT     ·     0,1 ×',654,22);
  spur.fillText((p*100).toFixed(1)+' %      '+(W.current(s.w).mag?'GELADEN':'LEER'),1058,22);
  spur.fillStyle='#f3b226';spur.fillRect(0,356,p*1280,4);
  await window.schnitt(film.toDataURL('image/jpeg',.91).split(',')[1]);
 }
 function bild(s,body,j,k,label,profil=false){
  if(!bilder)return;
  r.clear();rig.render(r,s,dt);
  if(profil)seite(body);
  ctx.drawImage(r.domElement,k*400,j*225,400,225);
  ctx.fillStyle='#fff';ctx.font='bold 14px monospace';ctx.fillText(label,8+k*400,17+j*225);
 }
 const fehler={};
 function check(key,k){
  const row=fehler[key]??={von:k,bis:k,n:0};row.bis=k;row.n++;(row.phasen??={})[Math.floor(k/5)*5]=true;
 }
 for(const id of ['rocket','quad','gatling']){
  const body=rig.scene.getObjectByName(id+'-R'),part=name=>body.getObjectByName(name);
  const s=neu(id),g=W.current(s.w);
  sheet.width=1600;sheet.height=900;
  bild(s,body,0,0,id+' · Anschlag');
  s.w.aim=1;bild(s,body,0,1,'Visier');s.w.aim=0;
  W.updateWeapons(s,{inspect:true},dt);
  for(const [i,p] of [.235,.48].entries()){
   s.t=s.w.inspect.start+s.w.inspect.duration*p;
   W.updateWeapons(s,{},dt);bild(s,body,0,2+i,'Inspektion');
  }
  s.t+=4;W.updateWeapons(s,{},dt);g.mag=0;
  if(id==='quad'){g.tubes=[false,false,false,true];g.mag=1;g.tube=3;g.reserve=2}
  W.updateWeapons(s,{reload:true},dt);
  const load=s.w.reload;
  const zeiten=[.19,.34,.46,.5,.55,.59,.62,.66,.688,.72,.81,.93];
  const f=id==='rocket'?part('Ladekörper'):null;
  let ix=0;
  const n=Math.ceil(load.duration*120);
  for(let k=0;k<=n;k++){
   const p=k/n;
   s.t=load.start+load.duration*p;W.updateWeapons(s,{},dt);rig.render(nurPose,s,dt);
   if(f){
    if(window.schnitt)await aufnahme(s,body,p);
    const hatch=part('Ladeluke'),schale=part('Ladeschale');
    if(!k)pruefeSegmente(schale);
    if(k===Math.round(.58*n)){
     // Den Zeichnungsdurchgang selbst abtasten. Ein verdeckter, weiterhin
     // geschlossener Zylinder würde diese Prüfung trotz richtiger Pose reissen.
     const schacht=[],sammler=[body,part('Ladeschale'),hatch];
     for(const obj of sammler)for(const mesh of obj.children)if(mesh.geometry?.attributes.paint)schacht.push(mesh);
     const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0).transformDirection(body.matrixWorld);
     for(const x of [-51,-43,-24,0,24,43,51])for(let z=17;z<=311;z+=4){
      ray.set(v.set(x,315,z).applyMatrix4(body.matrixWorld),down);
      // Vor z=57,5 liegt allein die ovale Spitze, r=52 nur an den beiden
      // verstärkten Ringen. Über die Körperlänge genügt der volle Radius 49.
      const radius=z<57.5?36*Math.sqrt(Math.max(0,1-((z-61)/44)**2)):
        z>=60&&z<=82||z>=258&&z<=280?52:49;
      ray.far=290+Math.sqrt(Math.max(0,radius*radius-x*x));
      const hit=ray.intersectObjects(schacht,false)[0];
      assert(!hit,'Ladebahn verdeckt bei '+x+' / '+z+' durch '+hit?.object.parent.name+' in Höhe '+(315-hit?.distance));
     }
    }
    assert((g.mag===1)===(p>=.74-1e-8),'Buchung der Rakete '+p);
    assert(g.mag+g.reserve===2,'Munitionsbilanz '+p);
    if(p>=.25&&p<.86){
     assert(f.visible,'Ladung ausgeblendet '+p);
     if(schalenkontakt(f,schale))check('Schale',k);
     ecken(f,body,({x,y,z})=>{
      if(z<=1||z>=327){
       if(Math.hypot(x,y-25)<70)check('Rohrende',k);
      }else if(Math.abs(x)>=58&&Math.abs(x)<72&&y<84&&y>-31)check('Seitenwand',k);
      if(Math.abs(x)<46&&y<-39&&y>-88&&z<249)check('Unterbau',k);
     });
     ecken(f,hatch,({x,y,z})=>{if(Math.abs(x+70)<68&&Math.abs(y)<8&&Math.abs(z)<163)check('Deckel',k)});
    }
    // Greifen ist am äusseren Bügel und an der Ladeschulter erlaubt.
    // Finger und Handballen dürfen nie in den Lauf oder die Ladung geraten.
    if(p>=.025&&p<=.972){
     ecken(hand,body,({x,y,z})=>{
      if(z>1&&z<327&&Math.abs(x)<71&&y>=-34&&y<=83)check('Hand im Schacht',k);
      else if((z<=1||z>=327)&&z>-554&&z<396&&Math.hypot(x,y-25)<62)check('Hand im Rohr',k);
     });
     ecken(hand,hatch,({x,y,z})=>{if(Math.abs(x+70)<68&&Math.abs(y)<7.5&&Math.abs(z)<163)check('Hand im Deckel',k)});
     if(f.visible)ecken(hand,f,({x,y,z})=>{if(z>=-119&&z<=121&&Math.hypot(x,y)<48)check('Hand in Ladung',k)});
    }
   }else if(id==='quad'){
    const loaded=[1,2,3,4].filter(j=>part('Rohranzeige '+j).visible).length;
    assert(loaded===g.mag&&g.mag+g.reserve===3,'Viererblock weicht vom Zähler ab '+p);
    if(p>.61&&p<.779)assert(part('Wechselblock').children.filter(child=>child.name.startsWith('Blockpatrone ')&&child.visible).length===3,'Neuer Viererblock');
   }else if(id==='gatling'){
    if(p>.61&&p<.79)assert(part('Wechselkasten').visible&&part('Zuführung').children.some(child=>child.visible),'Gurt fehlt');
    assert((g.mag===120)===(p>=.80-1e-8),'Kastenbuchung '+p);
   }
   if(ix<zeiten.length&&p>=zeiten[ix]){
    bild(s,body,1+Math.floor(ix/4),ix%4,Math.round(p*100)+' %',id==='rocket'&&[4,5,6,7].includes(ix));ix++;
   }
  }
  // Abbruch genau um die Rastmarke. Die zuletzt sichtbare Ladung darf
  // im ersten Bild nach dem Abbruch nicht aus der Hand springen.
  for(const rewind of [-dt,dt]){
   const q=neu(id),w=q.w,h=W.current(w);
   h.mag=0;if(id==='quad')h.tubes.fill(false);
   W.updateWeapons(q,{reload:true},dt);
   const lock=w.reload.marks.find(m=>m[1]==='lock')[0];
   q.t+=lock+rewind;W.updateWeapons(q,{},dt);rig.render(nurPose,q,dt);
   const obj=f??part(id==='quad'?'Wechselblock':'Wechselkasten');
   const place=obj.position.clone(),sicht=obj.visible,zahl=h.mag,reserve=h.reserve;
   W.updateWeapons(q,{blocked:true},dt);rig.render(nurPose,q,dt);
   assert(sicht===obj.visible&&place.distanceTo(obj.position)<.01,id+' Sprung bei Abbruch');
   for(let j=0;j<38;j++){q.t+=dt;rig.render(nurPose,q,dt);}
   assert(!w.reload&&zahl===h.mag&&reserve===h.reserve,id+' Buchung beim Rückweg');
   if(f)assert(f.visible===(rewind>0),'Rückweg der Rakete');
  }
  samples[id]=n+1;
  if(bilder)shots.push([id,sheet.toDataURL().split(',')[1]]);
  if(id==='rocket'){
   // Jede aktive Sortenplakette muss im Sitz frei bleiben und bei einer
   // simulierten Verschiebung um 4 mm nach links in die Schale eindringen.
   const schale=part('Ladeschale');
   for(const sorte of W.loadTypes(id)){
    const q=neu(id),ladung=W.current(q.w);
    ladung.selected=sorte;ladung.rounds=[sorte];
    rig.render(nurPose,q,dt);
    const marke=f.getObjectByName('Markierung · '+sorte);
    assert(f.visible&&marke?.visible,'Fehlende Markierung '+sorte);
    assert(!schalenkontakt(f,schale),'Ladung streift die Schale '+sorte);
    assert(schalenkontakt(marke,schale,-4),'Eindringen der Markierung nicht erkannt '+sorte);
   }
  }else if(id==='quad'){
   const q=neu(id);
   for(let i=0;i<4;i++){
    q.t+=.31;W.updateWeapons(q,{pressed:true},dt);rig.render(nurPose,q,dt);
    const muzzle=part('Mündungslicht'),pos=part('Rohr '+(i+1)).position;
    assert(muzzle.visible&&muzzle.position.x===pos.x&&muzzle.position.y===pos.y,'Falsches Rohr '+i);
    const rauch=part('Laufrauch');
    assert(rauch.visible&&rauch.position.x===pos.x&&rauch.position.y===pos.y+83,'Rauch am falschen Rohr '+i);
    assert(!part('Rohranzeige '+(i+1)).visible,'Falscher Füllstand '+i);
    W.updateWeapons(q,{},dt);
   }
  }else if(id==='gatling'){
   const q=neu(id);let total=0;
   for(let i=0;i<120;i++){
    q.t+=dt;let event;W.updateWeapons(q,{fire:true},dt,e=>{if(e.type==='shot')event=e});
    if(!event)continue;
    rig.render(nurPose,q,dt);
    const lauf=part('Lauf '+(event.rotorIndex+1)),flash=part('Mündungslicht');
    v.setFromMatrixPosition(lauf.matrixWorld).applyMatrix4(inv.copy(body.matrixWorld).invert());
    assert(Math.hypot(v.x-flash.position.x,v.y-flash.position.y)<.01,'Lauf und Schuss versetzt');
    total++;
   }
   if(total!==12)check('Hochlauf',total);
   W.current(q.w).temp=.83;rig.render(nurPose,q,dt);
   assert(part('Laufrauch').visible&&part('Glutbänder').visible&&part('Wärmefeld 8').visible&&!part('Wärmefeld 9').visible,'Laufhitze');
   rig.render(nurPose,q,dt,{flash:true});assert(!part('Glutbänder').visible,'Blitzreduktion ignoriert');
  }
 }
 // Dieselbe ausgewählte Sorte kann mit einer älteren tatsächlichen
 // Magazinladung und der Patronenfolge der anderen Hand koexistieren.
 const farbe=(obj,k)=>{
  let an=0;obj.traverseVisible(o=>{if(o.name==='Markierung · '+k)an++});return an;
 };
 for(const id of ['pistol','compact','mp','mp5','uzi','eagle','carbine','sg550','akm','rifle','fern','m82','shield','rotation','lmg','gatling']){
  const s=neu(id),g=W.current(s.w),body=rig.scene.getObjectByName(id+'-R');
  const brand=id==='rotation'?'dragon':'fire';
  g.selected='explosive';g.rounds=Array(g.mag).fill(brand);
  rig.render(nurPose,s,dt);
  assert(farbe(body,brand)>0&&!farbe(body,'explosive'),id+' zeigt Auswahl statt Ladung');
  if(id==='pistol'){
   g.akimbo=true;g.leftLoaded=true;g.left=g.mag;g.leftRounds=Array(g.left).fill('hard');
   rig.render(nurPose,s,dt);
   const links=rig.scene.getObjectByName('pistol-L');
   assert(farbe(links,'hard')>0&&!farbe(links,'fire')&&farbe(body,'fire')>0,'Hände haben gleiche Farbe');
  }
 }
 const s=neu('pistol'),g=W.current(s.w),body=rig.scene.getObjectByName('pistol-R');
 g.selected='explosive';g.mag=1;g.rounds=['fire'];g.stock.fire=0;
 W.updateWeapons(s,{reload:true},dt);
 const r0=s.w.reload,mag=body.getObjectByName('mag'),ersatz=body.getObjectByName('Ersatzmagazin');
 for(const p of [.56,.72]){
  s.t=r0.start+r0.duration*p;W.updateWeapons(s,{},dt);rig.render(nurPose,s,dt);
  assert(farbe(mag,p<.69?'fire':'explosive')&&farbe(ersatz,p<.69?'explosive':'fire'),'Farbwechsel am falschen Magazin');
 }
 r.dispose();return {samples,fehler,shots};
}"""

if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('--bilder',type=Path)
    cli.add_argument('--film',type=Path,help='Pfad zu ffmpeg für den optionalen Zeitlupenfilm')
    args=cli.parse_args()
    if args.film and not args.bilder:
        cli.error('--film braucht --bilder als Zielordner')
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(GAME.parent))) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            page=browser.new_page()
            page.route('**/modellprobe',lambda r:r.fulfill(content_type='text/html',body='<script src="../assets/cast/three.min.js"></script>'))
            page.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/modellprobe')
            if args.film:
                args.bilder.mkdir(parents=True,exist_ok=True)
                with Popen([str(args.film),'-hide_banner','-loglevel','error','-f','image2pipe',
                            '-framerate','12','-c:v','mjpeg','-i','pipe:0','-c:v','libvpx','-threads','3',
                            '-b:v','1400k','-y',str(args.bilder/'ladeweg.webm')],stdin=PIPE) as encoder:
                    page.expose_function('schnitt',lambda frame:encoder.stdin.write(b64decode(frame)))
                    ergebnis=page.evaluate(PROBE,True)
                    encoder.stdin.close()
                    assert encoder.wait()==0
            else:
                ergebnis=page.evaluate(PROBE,bool(args.bilder))
            if args.bilder:
                args.bilder.mkdir(parents=True,exist_ok=True)
                for name,data in ergebnis['shots']:
                    (args.bilder/f'{name}.png').write_bytes(b64decode(data))
            print(ergebnis['samples'])
            assert not ergebnis['fehler'],ergebnis['fehler']
        finally:
            browser.close()
            host.shutdown()
