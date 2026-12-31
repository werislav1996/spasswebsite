import {werkhof} from './werkhof-plan.js'
import {aufwirbeln55} from './druckteile55.js'
import {brandstoff55,brandzone55,brandlauf56,daempfung55} from './brandstoff55.js'
import {stofflauf56,rinnen56} from './fluss56.js'
import {ablageBild142} from './ablage142.js'
import {welt142,stellung142} from './anzeige142.js'
import {anlagenBild142} from './installation142.js'
import {weltSchwer142} from './schwer142.js'
import {welle53} from './impuls53.js'
import {welt138} from './anzeige138.js'
import {auswurf51} from './sturz-zeug.js'
import {auswurf52,uebertrag52} from './spritzer52.js'
import {feucht51,spurRest52} from './faehrte51.js'
import {grundform53,bruecken53,handform53,druckbogen51,dauer51,farbe51,bodenspuren,tuerAbdruck,wagenAbdruck,nachfuehren} from './anzeige-spuren.js'
import {magazinbild} from './magazin-abwurf.js'
import {huelse,huelsenbild,stiftbild} from './auswurf.js'
import {flugbild} from './muendungsbild.js'
import {paveBild} from './swiss-pave-bild.js'
import {vorOrt} from './swiss-fahrzeugrahmen.js'
import {koerper,ort} from './impact-pose.js'
import {gliedkontakt,endstueck52,traeger53} from './impact-zonen.js'
import {ruhePose} from './impact-gelenke.js'
import {machinery} from './dienst-zeichen.js'
import {modul} from './munition.js'
import {mitLaser} from './werkstatt-teile.js'
import {usasTrommel,istTrommel,doppeltrommel} from './ausruestung.js'
import {zonenRadius} from './wirkung.js'
import {flammenspur} from './flammenspur.js'
import {focusLeft} from './fokus.js'
import {deployed,emptyHanded,heldDuty,posts} from './dienst.js'
import {processColors} from './druckspur.js'
import {valves} from './revier.js'
import {spielorte as editions} from './extras.js'
// Kurze Effekte im selben Weltkoordinatensystem wie der Treffer.
// Alle Geometrien und der Abziehbildbogen bleiben über Kontrollpunkte hinweg bestehen.
import {floorAt,solids,machineProgress,breakables,damageScale,gateLift} from './layout.js';
import {clamp,vec,eyes,add,wall,dist,len,ground,clear} from './space.js';
import {muzzle,laserRay,current,loadedSpec} from './weapons.js';
import {aimHit} from './combat.js';

// Ein Modul trifft die erste Fläche in seiner eigenen Richtung. Die
// Kamera darf das Ziel weder durch eine Wand noch durch ein Glas sehen.
export function laserContact(s,hand='R',zweit=false){
  const ray=laserRay(s,hand,zweit);
  if(!ray)return null;
  const eye=ray.kopf||eyes(s.p);
  // Hinter der Ecke prüft die freie Frontkamera die Sicht auf den Punkt.
  if(ray.kopf?.frei===false||!clear(s,eye,ray.origin,0))return null;
  const hit=aimHit(s,ray.origin,ray.direction,ray.range);
  if(!hit.body&&!hit.victim)return null;
  const pos=add(hit.at,ray.direction,-Math.min(.016,hit.d));
  if(!clear(s,eye,pos,0))return null;
  return {pos,origin:ray.origin,victim:hit.victim?.id,material:hit.body?.mat};
}
// Jeder Emitter hat eine eigene Sichtprüfung, auch bei zwei Waffen.
export function laserKontakte(s){
  const w=s.w,treffer=[];
  if(s.mode!=='play'||s.sw?.adlerauge?.drohnen.aktiv||s.held||s.pose||w.reload||w.inspect||w.outgoing||w.install)return treffer;
  const g=current(w);
  if(s.hof?.luft||g?.stand142||!mitLaser(g?.laser))return treffer;
  for(const hand of g.akimbo?['L','R']:['R']){
    const haupt=laserContact(s,hand);
    if(haupt)treffer.push(haupt);
    if(g.beschlag==='doppelpunkt'){
      const zweit=laserContact(s,hand,true);
      if(zweit)treffer.push(zweit);
    }
  }
  return treffer;
}
const T=globalThis.THREE, P=Math.PI, R=P/2;
const black=0x111218,charcoal=0x343337,grey=0x89898c,white=0xfff8e5,red=0xec181e,ox=0xa30a19,teal=0x2dddd0,brass=0xffcd67;
const paperCuts=[white,0xaca99f,0xded8c7,0xf1ece0];
const word=['K','!','R','T','M','?','A','F','N','Z'];

function stencil(){
  const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;
  const c=cv.getContext('2d');
  function cell(i,fn){
    c.save();c.translate((i%8)*256+128,Math.floor(i/8)*256+128);
    c.beginPath();c.rect(-126,-126,252,252);c.clip();c.fillStyle='#fff';fn(c);c.restore();
  }
  cell(0,c=>{
    c.beginPath();
    for(let i=0;i<48;i++) {
      const a=i*P/24,r=i%2?31+Math.sin(i*7.4)*12:85+Math.cos(i*4.2)*31;
      c.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    c.fill();
    for(let i=0;i<33;i++){
      const a=i*2.4,r=67+48*Math.sin(i*4.91);
      c.beginPath();c.arc(r*Math.cos(a),r*Math.sin(a),2+(i%6),0,2*P);c.fill();
    }
  });
  cell(1,c=>{
    c.translate(-1,3);c.rotate(-.24);
    c.strokeStyle='#fff';c.lineWidth=9;c.strokeRect(-109,-42,218,84);
    c.font='900 58px Impact, Arial';c.textAlign='center';c.fillText('KORREKTUR',0,22,201);
  });
  cell(2,c=>{
    // Ärmel und gespreizte Finger als reine schwarze Scherenschnittfigur.
    c.beginPath();c.moveTo(-31,-95);c.lineTo(23,-113);c.lineTo(22,-75);c.lineTo(38,5);
    c.lineTo(25,63);c.lineTo(3,54);c.lineTo(-7,3);c.closePath();c.fill();
    c.beginPath();c.ellipse(10,62,22,24,-.25,0,P*2);c.fill();
    c.lineWidth=9;c.lineCap='round';c.strokeStyle='#fff';
    for(let j=-2;j<=2;j++){
      c.beginPath();c.moveTo(9+6*j,56);c.lineTo(9+16*j,89-4*Math.abs(j));c.lineTo(4+17*j,105-7*Math.abs(j));c.stroke();
    }
    c.fillStyle='#e30f19';c.fillRect(-32,-115,56,13);c.fillStyle='#fff8e5';c.fillRect(-18,-117,17,17);
  });
  cell(3,c=>{
    c.fillStyle='#f4edd9';c.fillRect(-94,-121,188,242);
    c.textAlign='center';c.fillStyle='#15171a';c.font='bold 33px Georgia';c.fillText('Morgenrot',0,-81,169);
    c.fillRect(-86,-72,172,4);c.font='900 29px Impact, Arial';c.fillText('SONDERAUSGABE',0,-39,168);
    c.fillStyle='#bb0f1d';c.beginPath();c.ellipse(0,0,32,34,.09,0,P*2);c.fill();
    c.fillRect(-61,36,122,42);c.fillStyle='#1b1a1d';c.fillRect(-27,-4,55,12);
    c.fillStyle='#e2232a';c.rotate(-.22);c.fillRect(-109,20,218,52);
    c.font='900 43px Impact, Arial';c.fillStyle='white';c.fillText('ABGELEHNT',0,63,201);
  });
  cell(4,c=>{
    c.fillStyle='#111';c.beginPath();c.ellipse(0,0,95,94,0,0,7);c.fill();
    c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,77,73,0,0,7);c.fill();
    c.fillStyle='#111';c.beginPath();c.ellipse(0,1,59,60,0,0,7);c.fill();
  });
  cell(5,c=>{
    c.fillStyle='#fff';c.beginPath();c.moveTo(0,-110);c.lineTo(118,95);c.lineTo(-118,95);c.fill();
    c.fillStyle='#181619';c.fillRect(-12,-31,24,71);c.fillRect(-12,53,24,20);
  });
  for(let j=0;j<word.length;j++)cell(j+6,c=>{
    c.textAlign='center';c.font='900 224px Impact, Arial';c.fillText(word[j],0,88,210);
  });
  // Unregelmässiger Durchschlag, ausgefranste Papierkante und abgeplatzter
  // Lack liegen auf demselben Druckbogen wie die kurzlebigen Spuren.
  for(let k=0;k<3;k++)cell(16+k,c=>{
    c.beginPath();
    for(let j=0;j<32;j++){
      const a=j*P/16,r=(j%2?48:77)+17*Math.sin((7.3+k)*j);
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r*(k===1?.63:1));
    }
    c.fill();
    c.strokeStyle='#f3eddf';c.lineWidth=k===1?7:4;
    for(let j=0;j<11;j++){
      const a=j*2.4,r=82+32*Math.cos(j*1.3);
      c.beginPath();c.moveTo(43*Math.cos(a),40*Math.sin(a));
      c.lineTo(68*Math.cos(a+.1),58*Math.sin(a+.1));
      c.lineTo(r*Math.cos(a),r*Math.sin(a)*(k===1?.58:1));c.stroke();
    }
    c.strokeStyle='#1a191b';c.lineWidth=7;c.beginPath();c.arc(0,0,48,0,2*P);c.stroke();
    c.fillStyle='#08090b';c.beginPath();c.ellipse(0,0,39,k===1?24:39,0,0,2*P);c.fill();
  });
  cell(19,c=>{
    c.fillStyle='#15161a';c.fillRect(-111,-54,222,108);
    c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(-105,-47,210,94);
    c.fillStyle='#fff';c.font='900 38px Impact, Arial';c.textAlign='center';
    c.fillText('KORREKTUR',0,12,186);
    c.fillRect(-87,25,174,4);c.fillRect(-87,-29,174,4);
  });
  // Längsrisse im Brett, muschelförmige Abplatzung in Kacheln
  // und sternförmige Brüche im Sicherheitsglas.
  cell(20,c=>{
    for(let i=-4;i<=4;i++){
      const x=8*i,d=103-9*Math.abs(i);
      c.fillStyle=i%2?'#dca873':'#ffefd2';
      c.beginPath();c.moveTo(x-6,-d+Math.sin(i*7)*17);c.lineTo(x+5,13);
      c.lineTo(x+Math.sin(i)*4,d+12*Math.cos(i*3));c.lineTo(x-10,11);c.fill();
    }
    c.fillStyle='#2c1814';c.beginPath();c.ellipse(0,4,22,39,.08,0,P*2);c.fill();
  });
  cell(21,c=>{
    for(let i=0;i<7;i++){
      const r=56+21*Math.cos(i*3.1);
      c.rotate(2*P/7);c.fillStyle=i%2?'#c0beb8':'#fff6e2';
      c.beginPath();c.moveTo(-22,14);c.lineTo(9,r);c.lineTo(38,r*.82);c.lineTo(31,17);c.fill();
    }
    c.fillStyle='#37373a';c.beginPath();c.ellipse(1,-4,37,28,.66,0,P*2);c.fill();
  });
  cell(22,c=>{
    c.lineWidth=2.8;c.strokeStyle='#eafbff';
    for(let i=0;i<11;i++){
      c.rotate(2*P/11);c.beginPath();c.moveTo(0,0);c.lineTo(8,53);c.lineTo(-4,73);
      c.lineTo(18,99+13*Math.sin(i*5));c.moveTo(8,53);c.lineTo(-21,49);c.stroke();
    }
    c.beginPath();c.ellipse(0,0,21,17,.14,0,P*2);c.fill();
  });
  // Stiefel und langsam einsickernde Druckfarbe belegen eigene Felder.
  cell(23,c=>{
    c.beginPath();c.moveTo(-35,-104);c.lineTo(38,-108);c.lineTo(28,43);
    c.lineTo(97,77);c.lineTo(95,102);c.lineTo(-39,99);c.closePath();c.fill();
    c.fillStyle='#26272a';c.fillRect(-39,31,67,61);c.fillRect(-39,86,133,17);
    c.fillStyle='#ad1220';c.fillRect(-32,-104,65,11);
  });
  cell(24,c=>{
    for(let j=0;j<17;j++){
      const a=j*2.4,r=j?67:0;
      c.beginPath();c.ellipse(r*Math.sin(a),r*.61*Math.cos(a),j?16+j%7*4:84,j?11+j%5*3:51,-.17,0,P*2);c.fill();
    }
  });
  // Mit dem Spritzfächer gedruckte Tropfen, die längsten Spuren laufen
  // senkrecht ab. Dafür ist im selben Druckbogen noch Platz.
  cell(25,c=>{
    for(let i=0;i<49;i++){
      const a=i*2.4,r=i<9?24:42+63*Math.sin(6.2*i)**2
      const x=r*Math.sin(a),y=.73*r*Math.cos(a)-17
      const d=i<9?18+i:2+(i%8)
      c.beginPath();c.ellipse(x,y,d,d*.69,a,0,2*P);c.fill()
      if(i%6===0){
        const h=29+(i*23)%72
        c.fillRect(x-1.5,y,3,h)
        c.beginPath();c.ellipse(x,y+h,2.5,5,.04,0,2*P);c.fill()
      }
    }
  })
  druckbogen51(cell)
  // Abwärtslaufende Bahnen mit je einem schweren Tropfen am unteren Rand.
  for(let k=0;k<2;k++)cell(30+k,c=>{
    for(let i=0;i<5;i++){
      const x=(i-2)*39+k*5,y=104-115*Math.sin(4.43*i+k)**2,r=5+3*Math.cos(7*i+k)
      c.beginPath();c.moveTo(x-r,-125);c.lineTo(x+r,-125)
      c.lineTo(x+2,y);c.lineTo(x-3,y);c.fill()
      c.beginPath();c.ellipse(x,y,r*.88,r*1.42,0,0,2*P);c.fill()
    }
  })
  const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export function createFX(scene,flugmodelle){
  const sprites=stencil(),tr=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3(),color=new T.Color();
  const root=new T.Group();root.name='Druckfarbe und Hülsen';scene.add(root);
  const flug136=flugmodelle?.(root),turm142=stellung142(root)
  const teile51=auswurf51(root)
  const pools=[];
  const beaconLight=new T.PointLight(0xffbe5c,0,10,1.7);
  beaconLight.name='Licht des Leuchtsatzes';beaconLight.visible=false;root.add(beaconLight);
  // Eine Leuchte für den jüngsten Mündungsblitz. Die Anzahl der Lichter
  // ändert sich innerhalb eines Qualitätsprofils auch bei Dauerfeuer nicht.
  const light=new T.PointLight(0xffc888,0,4.7,1.62)
  let flashAt=-1,contacts=null,pulse=null
  light.name='Mündungsfeuer';root.add(light)
  // Eigene Ringe sind vom Ausstoss bei einem Treffer unabhängig.
  const casings=Array.from({length:58},()=>({life:0})),magazines=Array.from({length:14},()=>({life:0}));
  let brassTip=0,magTip=0;
  function pool(geometry,max,opacity=1,stamped=false) {
    const mat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:opacity<1,depthWrite:opacity>=1,opacity});
    if(stamped){
      mat.map=sprites;mat.alphaTest=.47;
      geometry.setAttribute('offset',new T.InstancedBufferAttribute(new Float32Array(2*max),2));
      mat.onBeforeCompile=shader=>{
        shader.vertexShader='attribute vec2 offset;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv = vMapUv * vec2(0.125,0.25) + offset;');
      };
    }
    const m=new T.InstancedMesh(geometry,mat,max);m.frustumCulled=false;m.count=0;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.userData.max=max;
    m.setColorAt(0,color);m.instanceColor.setUsage(T.DynamicDrawUsage);
    m.visible=false;root.add(m);pools.push(m);return m;
  }
  const bits=pool(new T.BoxGeometry(),480),reeds=pool(new T.CylinderGeometry(.5,.5,1,7),364);
  const dust=pool(new T.IcosahedronGeometry(.5,0),124,.46);
  const spots=pool(new T.PlaneGeometry(),256,1,true);spots.name='Boden- und Wandspuren'
  const handspuren=pool(handform53(T),20);handspuren.name='Handabdrücke'
  const scars=pool(new T.PlaneGeometry(),40,1,true);scars.name='Einschüsse';
  // Dauerhafte Einschüsse gehören auch ins Vorherbild der Fotokamera,
  // während die aktuelle Wolke aus Staub und Hülsen ausgeblendet bleibt.
  scene.add(scars);
  scars.userData.printMarks=state=>{
    scars.count=0;printMarks(state);
    scars.visible=scars.count>0;
    scars.instanceMatrix.needsUpdate=true;scars.instanceColor.needsUpdate=true;
    scars.geometry.getAttribute('offset').needsUpdate=true;
  };
  const splinter=new T.BufferGeometry();
  splinter.setAttribute('position',new T.Float32BufferAttribute([-.45,-.36,0,.61,-.28,0,-.25,.76,0],3));
  const shards=pool(splinter,104,.91);shards.name='Glassplitter';
  const bands=pool(new T.TorusGeometry(.49,.013,5,42),12);
  // Eigene feste Instanzen halten die Front frei, selbst bei vollem Staubpool.
  const flames=pool(new T.IcosahedronGeometry(.5,0),256,.57)
  const jet=flammenspur(root)
  const haze=pool(new T.IcosahedronGeometry(.5,0),216,.17)
  flames.name='Flammenkern';haze.name='Flammensaum und Gas'
  const glows=pool(new T.IcosahedronGeometry(.5,0),22,.39);
  const blob=pool(new T.IcosahedronGeometry(.5,1),66);
  const shadow=pool(new T.CircleGeometry(.5,10),94,.45);
  const wellen=[];
  let pave=null
  // Eine Druckfront besitzt einen einzigen Kontaktzeitpunkt. Alle Phasen
  // lesen die Weltuhr, auch wenn der Projektilschritt separat läuft.
  function druckbilder(s,options){
    const klein=options.low,hell=!options.flash
    let gross=0,rauch=0
    for(let i=wellen.length-1;i>=0;i--){
      const q=wellen[i],a=s.t-q.start,{x,y,z}=q.p,k=q.klasse,b=q.ball
      if(a<0||a>q.dauer){wellen.splice(i,1);continue}
      if(q.korn){
        const u=a/q.dauer,r=b*(.55+.68*Math.sin(P*u))*(1-u**3)
        const center=add(q.p,q.normal,.056)
        put(blob,center.x,center.y,center.z,r*.65,r*.71,r*.65,hell&&u<.68?0xfff9c1:0xffb427)
        put(flames,x,y+u*.062,z,r*1.27,r*1.44,r*1.36,0xf45007,i,u,i)
        if(hell&&u<.54)put(glows,x,y,z,r*1.87,r*1.87,r*1.87,0xffd55c)
        if(q.stahl&&u<.76){
          // Kurze helle Kanten in der Kontaktebene, keine zusätzliche Lichtquelle.
          for(let j=0;j<(klein?2:4);j++){
            const a=q.nr*1.87+j*1.67,l=r*(.68+.52*Math.sin(q.nr*4+j*7)**2)*(.9+.45*u)
            const h=l*Math.cos(a),v=l*Math.sin(a),n=q.normal
            const ziel={x:center.x+(n.x?0:h),y:center.y+(n.y?0:v),z:center.z+(n.z?0:n.x?h:v)}
            line(center,ziel,klein?.021:.014,j%2?0xffc046:0xffedb8)
          }
        }
        continue
      }
      const u=a/q.dauer,feuer=a/[0,.1,.17,.32][k],spitze=1-a/[0,.035,.055,.09][k]
      if(feuer<1&&(k<3||++gross<=(klein?4:10))){
        const size=b*(.22+1.78*Math.sin(Math.min(1,feuer*1.44)*R))*(1-.72*feuer**3)
        if(spitze>0&&hell)put(glows,x,y,z,size*2.2*spitze,size*2.2*spitze,size*2.2*spitze,0xffdf98)
        put(blob,x,y+b*feuer*.31,z,size*.74,size*.79,size*.74,hell&&feuer<.48?0xffdc70:0xcc4615)
        const n=klein?3:3+2*k
        for(let j=0;j<n;j++){
          const angle=j*2*P/n+i,d=size*(.24+.08*Math.cos(j*11))
          put(flames,x+Math.sin(angle)*d,y+size*(.13*Math.sin(j*5)+feuer*.24),z+Math.cos(angle)*d,
            size*.65,size*(.52+.31*feuer),size*.61,j%2?0xff8423:0xe4370c,feuer,j,angle)
        }
        if(feuer>.1){
          const ring=2*b*(.4+1.37*feuer)
          dir.set(q.normal.x,q.normal.y,q.normal.z).normalize()
          rot.setFromUnitVectors(axisZ,dir)
          put(bands,x+.03*dir.x,y+.03*dir.y,z+.03*dir.z,ring,ring,.45,feuer<.56?brass:grey,0,0,0,-1,rot)
        }
      }
      if(feuer>.58&&rauch++<(klein?12:28)){
        const m=klein?3:k*3+2
        for(let j=0;j<m;j++){
          const r=b*(.5+u*1.3)*Math.sqrt(1-u),v=2.4*j+i
          const f=.62+Math.sin(v)*.19
          put(haze,x+Math.cos(v)*r*.44,y+b*(u*(.8+f)+.13),z+Math.sin(v)*r*.44,
            r*f*1.7,r*(.84+.28*u),r*f*1.7,j%2?0x594d44:0x322e2b,v,u,v*.23)
        }
        if(u<.52)put(glows,x,y+.04,z,b*(.52-u),b*.34,b*(.52-u),0xd84118)
      }
    }
  }
  const ausgabe=huelsenbild(root,casings.length),bolzen=stiftbild(root,32);
  let wartend=false;
  const particles=Array.from({length:240},()=>({life:0}));
  let previousGore,inkTip=0;
  const inkDrops=Array.from({length:96},()=>({life:0}));
  const decals=Array.from({length:54},()=>({life:0}));
  const traces=Array.from({length:19},()=>({life:0}));
  const impacts=new Map(),tears=new Map(),fixtures=new Map();
  // Die Einsatzorte erben den Bestand. Kampagnenkarten entstehen erst beim
  // Aufruf. Deshalb nur die tatsächlich gespielte Karte indizieren.
  function fixture(s,id){
    const key=s.hof?'werkhof':s.op||'story'
    let objects=fixtures.get(key)
    if(!objects){
      const parts=s.hof?werkhof.bruch:s.op?editions[s.op]?.breakables:breakables
      objects=new Map((parts||[]).map(b=>[b.damageId,b]))
      fixtures.set(key,objects)
    }
    return objects.get(id)
  }
  const axisZ=new T.Vector3(0,0,1),twist=new T.Quaternion();
  let tip=0,clip=0,shot=0,t=0,seed=29412,report=null,lastCloud=-12,warningAt=-9;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const signed=()=>random()*2-1;
  function put(m,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,st=-1,q=null) {
    if(m.count>=m.userData.max)return;
    const index=m.count++;
    tr.position.set(x,y,z);tr.scale.set(w,h,d);
    if(q)tr.quaternion.copy(q);else tr.rotation.set(rx,ry,rz,'YXZ');
    tr.updateMatrix();m.setMatrixAt(index,tr.matrix);m.setColorAt(index,color.setHex(c));
    if(st>=0)m.geometry.getAttribute('offset').setXY(index,(st%8)*.125,(3-(st>>3))*.25);
  }
  const rot=new T.Quaternion(),rotEinheit=new T.Quaternion();
  function line(a,b,width,c,flat=false) {
    dir.set(b.x-a.x,b.y-a.y,b.z-a.z);
    const d=dir.length();if(d<.001)return;
    rot.setFromUnitVectors(up,dir.normalize());
    put(flat?bits:reeds,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,width,d,width,c,0,0,0,-1,rot);
  }
  function toss(kind,p,dx,dy,dz,size,c,life,payload=0) {
    const a=kind==='drop'?inkDrops[inkTip++%inkDrops.length]:kind==='case'?casings[brassTip++%casings.length]:kind==='magazine'?magazines[magTip++%magazines.length]:particles[tip++%particles.length];
    Object.assign(a,{kind,x:p.x,y:p.y,z:p.z,dx,dy,dz,size,c,life,full:life,age:0,bounces:0,schuss:null,angle:random()*6.2,turn:signed()*16,payload,spreng:false,bloody:false});
    return a;
  }
  function mark(p,c,scale,st,rx,ry,life=6,roll=random()*P) {
    const a=decals[clip++%decals.length];
    Object.assign(a,{x:p.x,y:p.y,z:p.z,c,scale,st,rx,ry,life,roll,age:0,lauf:0,wand:false,bloody:false,hand53:0,material53:null,damageId:null,tuer:null,wagen:null});
    return a;
  }
  function lay(s,p,c,scale,st,life=5) {
    const floor=floorAt(p.x,p.z,p.y+.1,s);if(!s.huttwilTrace&&floor<(s.hof?werkhof.tunnelboden:-.5))return;
    mark({x:p.x,y:floor+.01+random()*.005,z:p.z},c,scale,st,-R,0,life);
  }
  function scar(s,p,c,size,st,life) {
    // Nur die berührte Seite der Wand wird bedruckt.
    let best=.092,rx=-R,ry=0,off={x:0,y:1,z:0};
    for(const b of s.huttwilTrace?[]:s.hof?werkhof.solids:s.op?editions[s.op].solids:solids){
      if(s.hof&&(b.nurKoerper||s.damage?.[b.damageId]?.level))continue
      if((b.gate&&s.flags[b.gate])||(b.requires&&!s.flags[b.requires]))continue;
      if(Math.abs(b.x-p.x)>b.w*.5+.06||Math.abs(b.y-p.y)>b.h*.5+.06||Math.abs(b.z-p.z)>b.d*.5+.06)continue;
      for(const [axis,width] of [['x',b.w],['y',b.h],['z',b.d]]){
        const d=Math.abs(Math.abs(p[axis]-b[axis])-width*.5);
        if(d>=best)continue;
        best=d;const side=Math.sign(p[axis]-b[axis]);
        rx=axis==='y'?-side*R:0;ry=axis==='x'?side*R:axis==='z'&&side<0?P:0;
        off={x:0,y:0,z:0};off[axis]=side;
      }
    }
    if(best<.09)mark(add(p,off,.016+best),c,size,st,rx,ry,life);
    else if(p.y-floorAt(p.x,p.z,p.y,s)<.15)lay(s,p,c,size,st,life);
  }
  function trace(a,b,c,w,duration=.099,schuss=null){
    Object.assign(traces[shot++%traces.length],{a:{...a},b:{...b},c,w,life:duration,full:duration,schuss});
  }
  function printMarks(s,live=false){
    // Der Spielstand besitzt die bleibenden Marken. Ihr Orientierungswinkel
    // hängt vom Aufschlagort ab und bleibt auch nach dem Laden gleich.
    for(const m of s.marks||[]){
      if(m.id&&s.damage?.[m.id]?.level)continue;
      dir.set(m.nx,m.ny,m.nz).normalize();
      const base=17*m.x+7*m.y+3*m.z,angle=m.mat==='wood'?.13*Math.sin(base):base;
      rot.setFromUnitVectors(axisZ,dir).multiply(twist.setFromAxisAngle(axisZ,angle));
      const wood=m.mat==='wood',steel=m.mat==='metal',paper=m.mat==='paper',glass=m.mat==='glass';
      const stencil=wood?20:steel?18:paper?17:glass?22:m.mat==='tile'?21:16;
      const width=m.effect==='nail'?.128:(wood?.307:glass?.42:paper?.245:steel?.149:.194)*(1+.14*Math.sin(base));
      put(scars,m.x+.011*dir.x,m.y+.011*dir.y,m.z+.011*dir.z,width,width,1,
        steel?0xbec6cb:paper?0xefe1bc:white,0,0,0,stencil,rot);
      if(live&&m.effect==='nail'){
        const tip=add(m,dir,.124)
        line(m,tip,.016,steelColor)
        line(tip,add(m,dir,.138),.033,black)
      }
    }
    for(const e of s.stamps||s.enemies){
      const p=e.tableHit;
      if(p)put(scars,p.x,p.y+.016,p.z,1.34,1.34,1,optionsGore?red:white,-R,0,-e.yaw,19);
    }
  }
  function paperTears(s){
    for(const [id,hit] of tears){
      const b=fixture(s,id)
      if(!b||!s.damage?.[id])continue
      const v=damageScale(s,b)
      const r=b.w*.5*v+.015,age=s.t-hit.at;
      const yaw=Math.atan2(hit.x-b.x,hit.z-b.z);
      let last={x:b.x+Math.sin(yaw)*r,y:hit.y,z:b.z+Math.cos(yaw)*r};
      // Eine angebrochene Wicklung hängt am tatsächlichen Treffer und zieht
      // sich mit dem schrumpfenden Kern zurück. Die freie Spitze sackt ab.
      for(let j=1;j<=6;j++){
        const a=yaw+.076*j,k=clamp(age*2-j*.048),drop=.019*j*j*k;
        const point={x:b.x+Math.sin(a)*(r+j*.042),y:Math.max(.045,hit.y-drop+.015*Math.sin(4*j+age*6)),
          z:b.z+Math.cos(a)*(r+j*.042)};
        line(last,point,.066,black,true);line({...last,y:last.y+.009},{...point,y:point.y+.009},.059,white,true);
        last=point;
      }
    }
  }
  function fracture(s,e,options){
    const p=e.pos,n=e.normal||{x:0,y:1,z:0},b=fixture(s,e.id);
    const monitor=e.kind==='monitor'||e.kind==='screen',bottle=e.kind==='flask'
    const glass=e.kind==='pane'||e.kind==='screen'||monitor||bottle,lamp=e.kind==='lamp',large=e.level===2
    if(e.kind==='can'||e.kind==='chair'||e.kind==='regal'||e.kind==='hofHolz'||e.kind==='sdoor'||e.kind==='fuellung'){
      const steel=e.kind==='can'
      for(let j=0;j<(options.low?3:steel?5:10);j++){
        const speed=.71+random()*2.41
        toss(steel?'spark':'chip',p,n.x*speed+signed(),.8+random()*2,n.z*speed+signed(),
          steel?.047:.06+random()*.12,steel?grey:j%2?0x784c2e:0xc29060,steel?.18:.67)
      }
      return
    }
    if(e.kind==='waterLine'||e.kind==='steamLine'||e.kind==='breaker'){
      const steam=e.kind==='steamLine',arc=e.kind==='breaker';
      if(arc&&!options.flash)toss('flash',p,0,0,0,.63,white,.081);
      for(let j=0;j<22;j++){
        const v=1.4+random()*4.23,dx=n.x*v+signed()*.94,dy=n.y*v+.48+signed()*1.54,dz=n.z*v+signed()*.94;
        if(arc)toss('spark',p,dx,dy,dz,.101,j%3?brass:white,.14+.28*random());
        else if(steam)toss('smoke',p,dx*.62,dy*.52+.78,dz*.62,.146+.12*random(),j%2?white:grey,.32+.42*random());
        else toss('ink',p,dx,dy+.89,dz,.03+.021*random(),j%3?0x85bdc7:white,.49+random()*.37);
      }
      return;
    }
    if(e.kind==='serviceDoor'||e.kind==='sideboard'){
      const door=e.kind==='serviceDoor';
      for(let j=0;j<(door?23:15);j++){
        const v=1+random()*3.1;
        toss('chip',p,n.x*v+signed()*1.48,1.5+signed()*2.1,n.z*v+signed()*1.48,.14+random()*.23,
          j<3?brass:j%2?0xd8ab76:0x6e4430,.97+random()*.71);
      }
      // Aus der Schublade lösen sich Karteikarten. Am Türblatt springt
      // die Riegelplatte mit den beiden Messingschrauben ab.
      if(door)toss('latch',p,n.x*1.83,.36,n.z*1.83,.18,0xa37a4c,1.81);
      else for(let j=0;j<9;j++)toss('paper',p,n.x*1.31+signed(),1.4+signed(),n.z*1.31+signed(),.18,paperCuts[j%4],1.45);
      return;
    }
    if(e.kind==='bin'){
      for(let j=0;j<17;j++)toss('paper',p,signed()*2.47,2.4+random()*2.43,signed()*2.47,.19+random()*.16,paperCuts[j%4],1.33+.81*random());
      return;
    }
    if(e.kind==='inkCan'){
      const tint=processColors[Number(e.id.slice(-1))]??teal
      for(let j=0;j<24;j++)toss('ink',p,n.x*2+signed()*1.72,1.58+signed()*1.65,n.z*2+signed()*1.72,.055+random()*.115,j%3?tint:0x28252b,.51+random()*.43)
      return
    }
    if(e.kind==='roll'&&b)tears.set(e.id,{...p,at:s.t});
    const count=Math.ceil((bottle?11:monitor?18:glass?38:lamp?19:large?29:18)*(options.low?.61:1));
    for(let j=0;j<count;j++){
      // Die Scheibe reisst vom Einschlag nach aussen. Nur die betreffende
      // Scheibe verliert Stücke, Pfosten und Oberlicht bleiben stehen.
      let origin=p;
      if(b&&(glass||lamp)&&j>5){
        const u=j/count,extent=glass?.9:.62;
        origin={x:clamp(p.x+signed()*b.w*u*extent,b.x-b.w*.49,b.x+b.w*.49),
                y:clamp(p.y+signed()*b.h*u*extent,b.y-b.h*.49,b.y+b.h*.49),
                z:clamp(p.z+signed()*b.d*u*extent,b.z-b.d*.49,b.z+b.d*.49)};
      }
      const outward=glass?(j%3?-1:1)*random()*3.4:random()*2.6;
      const x=outward*n.x+signed()*2.1,y=(lamp?-.7:1.6)+signed()*1.78+outward*n.y,z=outward*n.z+signed()*2.1;
      if(glass||lamp){
        const a=toss('shard',origin,x,y,z,(.07+random()*(lamp?.12:.25))*(bottle?.39:monitor?.59:1),
          bottle&&j%2?0x3d8f80:monitor&&j%2?0x354144:j%4?white:0x98b9bd,1.76+random()*.91);
        a.turn=11*signed();
      }else toss('paper',origin,x,y,z,(large?.17:.103)+random()*.18,paperCuts[j%4],1.27+random()*.82);
    }
    for(let j=0;j<(glass?5:10);j++)
      toss('dust',p,n.x+signed()*1.3,.19+random()*.88,n.z+signed()*1.3,.14+random()*.18,lamp?charcoal:grey,.36+random()*.45);
    if(lamp||monitor){
      if(!options.flash)toss('flash',p,0,0,0,.63,white,.075);
      for(let j=0;j<(options.low?6:16);j++)toss('spark',p,signed()*2.4,(monitor?1:-1)-random()*3,signed()*2.4,.11,brass,.16+random()*.31);
    }
  }
  // Nur an der ersten tatsächlich getroffenen Fläche drucken. Aufzüge,
  // dünne Geländer und bewegte Lasten tragen keine schwebenden Abziehbilder.
  function transfer(s,hit,level,size,life,spritzer=false,v=null){
    const {body:b,at:p}=hit;
    if(!b||b.dynamic||b.gate||b.track||b.kind==='roll'||b.requires)return;
    let spot;
    const wagen=v&&(b.fahrzeug!=null||s.hof)&&wagenAbdruck(s,b,p,v)
    if(b.fahrzeug!=null&&!wagen)return
    if(wagen){
      const d=Math.min(size,.18,wagen.ort.y*1.35)
      spot=mark(p,ox,d,wagen.dach?0:25,wagen.dach?-R:0,0,life,0)
      spot.wagen=wagen
    }else if(b.floor){
      const y=floorAt(p.x,p.z,p.y+.07,s);
      if(!s.huttwilTrace&&y<(s.hof?werkhof.tunnelboden:0)||Math.abs(y-level)>.32||Math.abs(y-p.y)>.08)return;
      // Auch der Rand der Lache muss auf derselben Ebene aufliegen.
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
        if(Math.abs(floorAt(p.x+dx*size*.46,p.z+dz*size*.46,y,s)-y)>.035)return;
      }
      spot=mark({...p,y:y+.012},ox,size,0,-R,0,life);
    }else{
      if(!b.kind||p.y<level||p.y>level+3.6)return;
      for(const [axis,k,n,rx,ry] of [['x','left',-1,0,-R],['x','right',1,0,R],
        ['z','back',-1,0,P],['z','front',1,0,0],['y','high',1,-R,0]]){
        if(Math.abs(p[axis]-b[k])>.002)continue;
        const x=Math.min(p.x-b.left,b.right-p.x),y=Math.min(p.y-b.low,b.high-p.y),z=Math.min(p.z-b.back,b.front-p.z);
        const span=2*Math.min(axis==='x'?y:x,axis==='z'?y:z);
        if(!(span>.08))return;
        const gross=spritzer&&axis!=='y'
        spot=mark({...p,[axis]:p[axis]+n*.011},ox,Math.min(size,span),gross?25:0,rx,ry,life,gross?signed()*.07:undefined);
        spot.wand=axis!=='y'
        if(spot.wand&&spritzer)spot.lauf=Math.min(p.y-b.low-.02,spot.scale*.83,.76)
        break;
      }
    }
    if(spot){
      spot.wand||=!!wagen&&!wagen.dach
      spot.bloody=true;spot.damageId=b.damageId
      spot.material53=grundform53(b.floor?ground(p,s):b.mat)
      spot.lauf=Math.min(spot.lauf*spot.material53[3],Math.max(0,p.y-(b.low??0)-.02))
      if(b.door!=null&&s.sw)spot.tuer=tuerAbdruck(s,b,spot)
      if(s.sw||b.floor)spot.life*=feucht51(s,p)
      return spot
    }
  }
  function abdruck53(s,e,o){
    const detail=e.detail,wache=s.enemies[detail?.target],stuetze=wache?.bodyFall?.stuetz52
    if(!stuetze||wache.ko||wache.board||o.versteckt51?.has(wache)||!farbe51(o)||
       !['full','extreme','uncut'].includes(o.gore)||wache.impact?.last?.material!=='body')return
    const rutschen=detail.art==='gleiten',wand=rutschen||detail.art==='wand'
    if(wand&&o.wand52===0)return
    const v=wand?{x:stuetze.dx,y:0,z:stuetze.dz}:{x:0,y:-1,z:0}
    const hit=wall(s,e.pos,v,wand?rutschen?.47:.145:.19)
    if(!hit.body)return
    const spot=transfer(s,hit,wache.y,(rutschen?.36:.235)*Math.sqrt(farbe51(o)),dauer51(o),wand,v)
    if(!spot)return
    if(rutschen){
     spot.st=28;spot.roll=0;spot.scale*=.91
    }else{
     spot.hand53=stuetze.hand===6?-1:1
     spot.roll=wand?spot.hand53*.21:-(wache.fall??wache.yaw)
     spot.lauf=Math.min(.19,spot.lauf)
    }
  }
  // Bei einer lebenden Wache nur einen Abdruck an der berührten Seite.
  // Die Kontaktprobe kostet maximal zwei kurze Strahlen pro Intervall.
  const kontakt53=new Map()
  function abtropfen54(s,e,o){
    const anteil=(o.tropfen54??1)*farbe51(o)
    if(!anteil||!e.blut51.stellen54?.length||e.ko||e.board||e.escaped||e.drillAbsent||
       o.gore==='reduced'||o.motion||dist(s.p,e)>(o.low?8:17))return
    const p=koerper(e,s.t)
    for(const q of e.blut51.stellen54){
      if(s.t>q.bis||s.t<q.ab)continue
      const {a,b:n}=stofflauf56(p,e,q,s.t),h=n.y-e.y
      if(h<.1||!clear(s,{x:e.x,y:n.y,z:e.z},n,.01))continue
      if(!o.low&&a.y-n.y>.008&&(o.gore==='uncut'||o.gore==='extreme')){
        const dicke=(q.stark?.017:.009)*Math.sqrt(anteil)
        line(a,n,dicke,0x690f17,true)
        put(bits,n.x,n.y,n.z,dicke*1.4,dicke*1.8,dicke*1.4,0x911b20)
      }
      const dauer=Math.sqrt(h/4.905)
      const t=(s.t-q.ab)%(dauer+(q.stark?.21:.56))
      if(t>=dauer)continue
      const r=(q.stark?.022:.014)*Math.sqrt(anteil)
      const y=n.y-4.905*t*t
      put(bits,n.x,y,n.z,r,Math.min(.083,r*(1.35+6*t)),r,q.stark?0x851321:0x63101a)
      if(o.low||(o.gore!=='extreme'&&o.gore!=='uncut'))break
    }
  }
  function anlehnen53(s,e,o){
    if(!e.hp||!e.blut51||e.ko||s.t>e.blut51.bis||(o.gore!=='extreme'&&o.gore!=='uncut')||!farbe51(o)||o.wand52===0||
       dist(s.p,e)>(o.low?8:15)||kontakt53.get(e.id)>s.t)return
    kontakt53.set(e.id,s.t+.42)
    const p=koerper(e,s.t),stellen=e.blut51.stellen54
    // Die Höhe des Abdrucks folgt der offenen Stelle, auch im Knien.
    // Alte Spielstände ohne Ortsangabe benutzen weiterhin die Schultern.
    for(const q of stellen?.length?stellen:[p.shoulderL,p.shoulderR]){
      if(q.ort&&(q.ab>s.t||q.bis<s.t))continue
      const punkt=q.ort?stofflauf56(p,e,q,s.t).b:q
      const dx=punkt.x-p.chest.x,dz=punkt.z-p.chest.z,d=Math.hypot(dx,dz)
      if(d<.012)continue
      const v={x:dx/d,y:0,z:dz/d}
      const hit=wall(s,{x:p.chest.x,y:punkt.y,z:p.chest.z},v,d+.143)
      if(!hit.body||hit.body.floor||Math.hypot(hit.at.x-punkt.x,hit.at.z-punkt.z)>.144)continue
      const fleck=transfer(s,hit,e.y,.23*Math.sqrt(farbe51(o)),dauer51(o),true,v)
      if(fleck){
        fleck.st=28;fleck.roll=.05;kontakt53.set(e.id,s.t+1.9)
        return
      }
    }
  }
  // Anhaftende Projektile bleiben in einem Ring. Die Identität gilt für
  // genau eine Besetzung, selbst bei gleicher Nummer im nächsten Durchgang.
  const stuck=Array.from({length:18},()=>({until:0,delta:new T.Vector3(),dir:new T.Vector3()}))
  const frame=new T.Matrix4(),turn=new T.Quaternion(),side=new T.Vector3(),along=new T.Vector3()
  const axis=new T.Vector3(),point=new T.Vector3(),tail=new T.Vector3()
  let pin=0
  function gelenk(p,key,unten){
    const k=key.at(-1),arm=key.startsWith('arm')
    const limb=arm||key.startsWith('leg')
    const start=unten?p[key]:limb?p[(arm?'shoulder':'thigh')+k]:p.hip
    const ende=unten?p[(arm?'hand':'foot')+k]:limb?p[key]:p.head
    side.subVectors(p.shoulderL,p.shoulderR).normalize()
    along.subVectors(ende,start||p.hip).normalize()
    if(Math.abs(side.dot(along))>.997)side.subVectors(p.head,p.hip).normalize()
    axis.crossVectors(side,along).normalize()
    side.crossVectors(along,axis).normalize()
    turn.setFromRotationMatrix(frame.makeBasis(side,along,axis))
    return p[key]||point.lerpVectors(p.hip,p.chest,.3)
  }
  function anheften(s,actor,e,v){
    const key=e.bodyZone||ort(actor,e.at)
    const pose=ruhePose(actor)||koerper(actor,s.t)
    const kontakt=key.startsWith('arm')||key.startsWith('leg')?gliedkontakt(pose,key,e.at):null
    const unten=!!kontakt?.unten,ende=endstueck52(e.detail||kontakt?.detail)
    if(traeger53(actor,key,unten,ende))return
    const at=gelenk(pose,key,unten),q=stuck[pin++%stuck.length]
    q.unten=unten;q.ende=ende;q.generation=actor.generation||0
    q.delta.subVectors(e.at,at).applyQuaternion(turn.invert())
    q.dir.copy(v).normalize().applyQuaternion(turn)
    q.actor=actor;q.key=key;q.id=e.id;q.until=s.t+4.7
  }
  function stifte(s,options){
    for(const q of stuck){
      if(!q.actor)continue
      // Im Film gibt es für jedes Standbild neue Figurenobjekte. Nur
      // derselbe Posten derselben Besetzung trägt den Stift weiter.
      const e=s.enemies[q.actor.id]
      if(!e||q.until<=s.t||(e.generation||0)!==q.generation||(!options.film53&&e!==q.actor)||
         traeger53(e,q.key,q.unten,q.ende)||e.drillAbsent||e.escaped){
        q.actor=null;continue
      }
      if(options.versteckt51?.has(e)||dist(s.p,e)>24)continue
      const pose=ruhePose(e)||koerper(e,s.t)
      const at=gelenk(pose,q.key,q.unten),bow=q.id==='bow'||q.id==='harpoon',rivet=q.id==='rivet'
      const anchor=point.copy(at).add(tail.copy(q.delta).applyQuaternion(turn))
      const d=bow?.49:rivet?.173:.104
      tail.copy(q.dir).applyQuaternion(turn).multiplyScalar(-d*clamp((q.until-s.t)*4)).add(anchor)
      line(anchor,tail,bow?.019:rivet?.033:.015,bow?black:steelColor)
      put(blob,tail.x,tail.y,tail.z,bow?.047:.043,.044,.047,bow?red:rivet?brass:black)
    }
  }
  const nachtreffer56=e=>({...e,zone:e.bodyZone==='head'?'head':'torso',lethal:true,heavy:e.abtrennen})
  function abdruecke56(s,treffer,alter,o,aktuell=s){
    if(!farbe51(o)||alter>=dauer51(o))return
    const alt=seed
    changeInk(o.gore)
    const optionen=o.mobile?{...o,low:true}:o
    for(const e of treffer){
      if(e.type==='nachstoss'&&o.versteckt51?.has(aktuell.enemies[e.target]))continue
      spray(s,e.type==='nachstoss'?nachtreffer56(e):e,optionen,alter)
    }
    seed=alt
  }
  function spray(s,e,options,alter=null){
    const extrem=(options.gore==='extreme'||options.gore==='uncut'),farbe=farbe51(options)
    const full=options.gore==='full'||extrem,low=options.low,hit=e.at;
    const head=full&&e.lethal&&e.headBreak,burst=e.pellets>1&&e.distance<=6;
    const stufe=head?(e.kopfStufe||1):0,kopf=head&&e.kopfOrt56||hit
    const weight=clamp(e.weight??(e.heavy?.9:.3))
    const art=auswurf52(e)
    const impact=full?(1+.43*weight+(burst?.28:0)+stufe*.18+(e.explosive?.12:0))*(.62+.38*art):.63
    const v=e.velocity||vec(e.dir),level=s.enemies[e.target]?.y??floorAt(hit.x,hit.z,hit.y,s);
    const uncut=options.gore==='uncut'
    function ablegen(){
      // Die Ausrichtung eines Abdrucks soll bei jedem Sprung gleich
      // bleiben, unabhängig vom Zufallszustand der fliegenden Partikel.
      function abdruck(a){
        if(!a)return
        const phi=Math.sin(19*a.x+37*a.y+41*a.z)
        a.roll=phi*(a.wand?.07:P)
        if(alter!=null){a.age=alter;a.life-=alter}
      }
      if(uncut&&!low&&e.type==='nachstoss'&&!e.losesTeil52&&hit.y>=level&&hit.y-level<.6){
        const unten={x:0,y:-1,z:0}
        abdruck(transfer(s,wall(s,hit,unten,.62),level,Math.min(.49,impact*.27)*Math.sqrt(farbe),dauer51(options),false,unten))
      }
      const reach=art*(head||burst||e.heavy?4.4:2.1)
      abdruck(transfer(s,wall(s,hit,v,reach),level,impact*(head?.78:.62)*Math.sqrt(farbe)*(extrem?1.24:1),dauer51(options)*(low?.4:extrem?1:.66),head||burst||e.explosive||extrem,v))
    }
    if(alter!=null){
      if(full&&farbe&&art)ablegen()
      return
    }
    if(e.visorBroken&&options.physik!=='einfach')for(let j=0;j<(low?1:2);j++)toss('shard',hit,signed()*2,1+random()*2,signed()*2,.091,grey,.58);
    if(e.ko||e.neutral||e.abgefangen||e.thermal)return
    const actor=s.enemies[e.target]
    if(e.type!=='nachstoss'&&actor&&['bow','nail','rivet','harpoon'].includes(e.id)&&e.load!=='explosive')anheften(s,actor,e,v)
    // Ausgerissene Fäden und eine Richtung bleiben auch ohne Druckfarbe.
    if(e.zone!=='head'){
      const n=low?1:e.heavy?5:3
      for(let i=0;i<n;i++){
        const speed=.47+random()*1.93
        toss('chip',hit,v.x*speed+signed(),v.y*speed+.58+random(),v.z*speed+signed(),
          .052+weight*.083,i%2?0x615f4f:0xc7bfa1,.19+random()*.18)
      }
    }
    if(!farbe||!art)return
    // Im Film sind die Aufträge schon im Einzelbild enthalten. Die Übung
    // merkt sich auch bei niedriger Stufe die Kontakte für den Vergleich.
    // Die Kamera bleibt auf die gewählte Stufe beschränkt.
    if(!options.film53)uebertrag52(s,e,s.probe53&&!extrem?{...options,gore:'extreme',kamera52:0}:options)
    if(head&&farbe>.25){
      // Der Druckfarbenstern gehört nur zur endgültig bestätigten Reaktion.
      // Keine erneute Auswertung des frühen Visier- oder Helmgeräuschs.
      const force=.31+.31*stufe
      const n=low?2+2*stufe:5+4*stufe
      for(let j=0;j<n;j++){
        const phi=(j+signed()*.32)*2*P/n,side=2.38*Math.cos(phi),rise=2.38*Math.sin(phi)
        const chip=toss('chip',kopf,(v.x*2.61+v.z*side)*force,(v.y*2.61+rise+.85)*force,
          (v.z*2.61-v.x*side)*force,(j%2?.21:.14)*force,j%3?ox:black,.22+random()*.17)
        chip.bloody=true;chip.level=level;chip.print=false
      }
    }
    // Der erste kurze, dichte Kern bleibt auch im Fokus räumlich am
    // Kontaktpunkt. Die schnellen Tropfen prüfen weiter jede Flugstrecke.
    if(farbe>.35&&(head||full&&e.explosive&&e.lethal)){
      const n=low?2:3+stufe
      for(let i=0;i<n;i++){
        const a=i*2.4,speed=.45+random()*.96
        const q=toss('wolke',kopf,v.x*speed+Math.cos(a),v.y*speed+Math.sin(a)+.72,
          v.z*speed-Math.cos(a)*.67,.14+stufe*.052,i%2?0x720619:ox,.13+.05*random())
        q.bloody=true;q.level=level;q.print=false
      }
    }
    const lots=Math.round(farbe*(full?.48+.52*art:1)*(uncut&&!low?1.86:extrem?1.48:1)*(full?((6+weight*6+stufe*5+(burst?5:0)+(focusLeft(s)?3:0))*(low?.52:1)):low?1:3));
    const angle=Math.atan2(v.x,-v.z),width=full?(head?.53+.17*stufe:e.explosive?1.23:burst?.71:.39):.28;
    for(let i=0;i<lots;i++){
      const a=angle+(i?width*signed():0),speed=(1.27+random()*2.13)*impact;
      const dark=full&&head&&i%6===4,big=full&&(i===0||head&&i%5===2);
      const q=toss('drop',hit,Math.sin(a)*speed,v.y*speed+(.24+random()*(head?2.28:1.46))*impact,-Math.cos(a)*speed,
        (big?.097:.036+random()*.026)*impact,dark?black:head&&i%3===1?red:ox,
        (low?.34:.52)*(full?1.16:.58)+random()*.17,dark?2:1);
      q.level=level;q.bloody=true;q.print=full&&(i===0||i%4===2)&&!dark;
    }
    if(!full||!lots)return;
    // Kurzer Rückspritzer gegen die Flugrichtung. Die Tropfen benutzen
    // denselben begrenzten Pool und dieselben Wandproben wie der Hauptfächer.
    if(uncut&&!low&&!options.motion&&farbe>.15&&(burst||head||e.sever||weight>.43)){
      const n=Math.ceil(farbe*(head?7:burst?5:3))
      for(let i=0;i<n;i++){
        const f=.48+random()*.85,a=angle+P+signed()*.65
        const q=toss('drop',hit,Math.sin(a)*f,.48+random()*.93,-Math.cos(a)*f,
          .033+.038*weight,ox,.52+random()*.11,1)
        q.level=level;q.bloody=q.print=true
      }
    }
    ablegen()
  }
  function changeInk(gore){
    if(previousGore&&previousGore!==gore){
      for(const list of [particles,decals,inkDrops])for(const q of list)if(q.bloody)q.life=0;
    }
    previousGore=gore;
  }
  function event(s,e,options={},emit=()=>{}) {
    if(options.mobile&&!options.low)options={...options,low:true};
    report=emit;changeInk(farbe51(options)?options.gore:'off');
    if(e.version===4&&e.pave){
      pave??=paveBild(pool,put)
      pave.event(s,e)
      // Kein Brandfleck, Feuerball oder Steinsplitter auf dem See.
      if(e.wasser&&(e.type==='boom'||e.type==='impact'))return
    }
    if(!options.flash&&!options.low&&(e.type==='hostile'||e.type==='shot'&&(!e.silencer||e.load==='dragon')&&
      !['murmeltier','hornisse','gaemse','luchs','compound','throwing','blade','saw','bow','nail','rivet','harpoon','bar','taser','flamme'].includes(e.id))){
      const q=e.type==='hostile'?e.pos:e.origin
      if(q&&dist(s.p,q)<18){flashAt=s.t;light.position.set(q.x,q.y,q.z)}
    }
    if(e.type==='ladung'){
      const c={signal:0xff9b28,buoy:0x39ebef,emp:0x7eafff,smoke:0xa8b7c6}[e.load]
      for(let j=0;j<(options.low?5:13);j++){
        const a=j*2.4,p=e.pos
        if(e.load==='emp'){
          const end={x:p.x+.88*Math.cos(a),y:p.y+.56*signed(),z:p.z+.88*Math.sin(a)}
          trace(p,end,c,.033,.13+j*.007)
        }else toss(e.load==='smoke'?'smoke':'spark',p,Math.cos(a),.5+random(),Math.sin(a),.112,c,.48)
      }
      return
    }
    if(e.type==='focusStart'){
      if(!options.motion){
        const eye=eyes(s.p);
        for(let j=0;j<(options.low?4:10);j++){
          const side=j%2?1:-1,offset=vec(s.p.yaw+side*(.42+random()*.32),s.p.pitch+signed()*.27);
          const q=add(eye,offset,.62+random()*.39);
          toss(j%3?'dust':'paper',q,offset.x*.42,.18+random()*.39,offset.z*.42,.023+random()*.025,white,.47+random()*.35);
        }
      }
      return;
    }
    if(e.type==='damage'){fracture(s,e,options);return;}
    if(e.type==='sound'&&e.name==='stuetze52'){abdruck53(s,e,options);return}
    if(e.type==='sound'&&e.name==='gateWarn'){warningAt=s.t;return;}
    if(e.type==='shot'){
      if(e.version===4&&e.pave==='rakete'||['murmeltier','hornisse','gaemse','luchs','compound','throwing','blade','saw','bow','bar','taser','flamer','flamme','harpoon'].includes(e.id))return;
      const schuss={item:e.id,hand:e.hand,origin:e.origin,carrier:e.carrier,serial:e.serial,tube:e.tube,fromChamber:e.fromChamber,alt:e.alt,lauf:e.lauf};
      const links=e.zweiterUrsprung?{...schuss,origin:e.zweiterUrsprung,lauf:1}:null;
      if(e.load==='dragon'||e.load==='fire'){
        const bright=e.load==='dragon',f=vec(e.yaw,e.pitch),side=vec(e.yaw+R);
        const n=bright?(options.low?6:16):3;
        for(let j=0;j<n;j++){
          const d=bright?signed()*2.6:signed()*.3,v=bright?6+random()*9:5;
          const quelle=links&&j%2?links:schuss;
          toss('spark',quelle.origin,f.x*v+side.x*d,f.y*v+signed()*1.7,f.z*v+side.z*d,.112,j%2?0xff7e21:brass,.12+random()*.09).schuss=quelle;
        }
      }
      if(e.silencer&&(s.t-lastCloud>.081||e.serialPair!=null&&e.lauf===1)){
        lastCloud=s.t;
        toss('smoke',e.origin,signed()*.15,.39,signed()*.16,.075,grey,.33).schuss=schuss;
        if(links)toss('smoke',links.origin,signed()*.15,.39,signed()*.16,.075,grey,.33).schuss=links;
      }
      if(e.id==='s18'&&e.origin&&!options.motion){
        const p={...e.origin,y:floorAt(e.origin.x,e.origin.z,e.origin.y,s)}
        if(e.origin.y-p.y<1.9&&(s.huttwilTrace||(s.hof?p.y>=werkhof.tunnelboden:p.y>-.5))&&['concrete','sand','gravel','dirt','snow'].includes(ground(p,s))){
          const side=vec(e.yaw+R)
          for(let k=0;k<(options.low?4:10);k++){
            const v=(k%2?1:-1)*(1.8+random()*2.7)
            toss('dust',p,v*side.x,.39+random()*.74,v*side.z,.19,paperCuts[k%4],.53)
          }
        }
      }
      if(e.id==='m82'&&e.origin&&!e.silencer){
        const f=vec(e.yaw,e.pitch),side=vec(e.yaw+R);
        for(let k=0;k<(options.low?4:12);k++){
          const d=(k%2?1:-1)*(1.66+random()*2.1);
          toss('dust',e.origin,side.x*d-f.x,.2+random()*.63,side.z*d-f.z,.13+random()*.14,paperCuts[k%4],.46);
        }
      }
      const origin=e.origin;
      if(!e.silent && (s.w.chain>=4||modul(e.id)||['intervention','m2','javelin','billard','nitro','rsh12','axe','af2011','snake','pump','double','rotation','lmg','lever','revolver','eagle','rifle','fern','s18','xm25','sw500','ksg','pkm','m82','rocket','quad','gl','sechser'].includes(e.id))&&s.t-lastCloud>.074){
        lastCloud=s.t;
        for(let j=0;j<3;j++)toss('smoke',origin,signed()*.38,.26+random()*.32,signed()*.36,.104,grey,.42+random()*.08).schuss=schuss;
      }
      return;
    }
    if(e.type==='contacts'){
      if(!e.blocked)contacts={a:e.origin,b:e.pos,until:s.t+.142};
      for(let i=0;i<(options.low?2:5);i++)
        toss('spark',e.pos,signed()*1.8,1+random(),signed()*1.8,.07,e.blocked?brass:teal,options.flash?.074:.127);
      return;
    }
    if(e.type==='flameContact'){
      const {pos:p,dir:v}=e
      toss('flash',p,0,.29,0,options.flash?.072:.158,0xffb431,.095)
      for(let j=0;j<(options.low?1:3);j++){
        const speed=.7+random()*1.6,side=signed()*2.15
        toss('spark',p,-v.x*speed+v.z*side,.67+random()*1.71,-v.z*speed-v.x*side,.068,j?brass:0xff7c17,.153)
      }
      if(!options.low)toss('smoke',p,-.25*v.x,.94,-.25*v.z,.16,charcoal,.49)
      return
    }
    if(e.type==='brandfront'){
      const n=options.low?9:17
      for(let j=0;j<n;j++){
        const v=vec(j*2*P/n),d=Math.max(0,wall(s,e.pos,v,e.radius).d-.08)
        if(d<.1)continue
        const p=add(e.pos,v,d*.36)
        toss('flash',p,v.x*d*.98,.53,v.z*d*.98,options.flash?.11:.23,0xff7a1e,.24)
        toss('spark',p,v.x*d*1.1,1.8+random(),v.z*d*1.1,.08,brass,.27)
      }
      return
    }
    if(e.type==='embers'){
      for(let j=0;j<(options.low?2:5);j++)toss('spark',e.pos,signed()*1.5,1.6+random()*1.8,signed()*1.5,.083,j%2?brass:0xff6b13,.19);
      toss('smoke',e.pos,0,.72,0,.26,charcoal,.67)
      scar(s,e.pos,black,.53,0,3.1)
      return
    }
    if(e.type==='gas'){
      for(let j=0;j<(options.low?3:8);j++)toss('dust',e.pos,signed()*.81,1.1+random(),signed()*.81,.39,0xd7db63,.54)
      return
    }
    if(e.type==='flash'){
      if(!e.mark&&(!options.flash||!e.load))pulse={...e.pos,until:s.t+.34};
      toss('flash',e.pos,0,0,0,options.flash?.72:e.mark?1.88:3.79,options.flash?grey:e.mark?brass:white,.21);
      for(let i=0;i<(options.low?3:9);i++)toss('dust',e.pos,signed()*.96,random()*1.7,signed()*.96,.094,brass,.34);
      return;
    }
    if(e.type==='spentMag'){
      const f=vec(s.p.yaw,s.p.pitch),side=vec(s.p.yaw+R),sgn=e.hand==='L'?-1:1;
      const p=add(muzzle(s,e.hand),f,-.265);p.y-=.17;
      const speed=sgn*(.61+random()*.46),long=['mp','rifle','fern','carbine','rivet','mp5','akm','sg550','m82'].includes(e.id);
      const mag=toss('magazine',p,side.x*speed+f.x*.23,-.91,side.z*speed+f.z*.23,long?.227:.155,charcoal,Infinity,e.remaining)
      mag.teil?.freigeben()
      mag.teil=null;mag.radius=null;mag.auswurf=e;wartend=true
      mag.waffe=e.id;mag.magazinart=e.magazine;mag.bodenzeit=null
      mag.trommel=istTrommel(e.magazine)||e.id==='rotation'&&usasTrommel(e.magazine)?e.id:null
      return;
    }
    if(e.type==='case'){
      const v=vec(s.p.yaw,s.p.pitch),side=vec(s.p.yaw+R),left=e.hand==='L'||modul(e.id)?-1:1;
      // Rückfall für eine schon weggewechselte Waffe oder eine
      // verdeckte Handkamera. Kein sichtbares Modell in dieser Ansicht.
      const p=add(muzzle(s,e.hand),v,-.25);
      const profil=huelse(e.id),mass=.00145;
      const hülse=toss('case',p,side.x*left*2,1.6,side.z*left*2,profil.laenge*mass,brass,Infinity);
      hülse.auswurf=e;wartend=true;
      hülse.waffe=e.id;hülse.ladung=e.load;
      hülse.basis=null;hülse.drall=left*24;
      hülse.mass=mass;hülse.radius=profil.durchmesser*mass*.5;
      hülse.gurt=e.id==='gatling';
      if(options.low&&hülse.gurt){
        let aktiv=0;
        for(let j=1;j<=casings.length;j++){
          const q=casings[(brassTip+casings.length-j)%casings.length]
          if(q.life>0&&q.gurt&&++aktiv>12)q.life=0
        }
      }
      return;
    }
    if(e.type==='trace'){
      if(e.id==='gotthard'){
        trace(e.start,e.end,0x58dfff,.033,.15)
        trace(e.start,e.end,0xd8ffff,.013,.11)
        return
      }
      const spur=e.load==='tracer',hot=e.load==='dragon'||e.load==='fire'||spur
      trace(e.start,e.end,spur?0xff4029:hot?0xff9b30:e.id==='nail'?steelColor:white,hot?.031:.016,hot?.135:.075,e.stand142?{stand142:true}:e.hand?{origin:e.start,hand:e.hand,item:e.id,carrier:e.carrier,lauf:e.lauf,fromChamber:e.fromChamber,alt:e.alt}:null)
      return
    }
    if(e.type==='hostile'){
      if(e.pellets)for(const end of e.pellets)trace(e.pos,end,brass,.012,.08)
      else if(!e.flight&&e.end)trace(e.pos,e.end,e.id==='rifle'?red:e.id==='lmg'?brass:white,e.id==='rifle'?.038:.018,.111);
      if(!options.flash)toss('flash',e.pos,0,0,0,.35,white,.09);
      return;
    }
    if(e.type==='kopf'){
      if(e.brand){
        for(let i=0;i<(options.low?2:4);i++){
          toss('flash',e.at,signed()*.19,.57+i*.15,signed()*.22,options.flash?.045:.09,0xe85413,.13+i*.035)
          toss('smoke',e.at,signed()*.17,.43+random()*.33,signed()*.17,.098,charcoal,.49)
        }
      }else if(e.explosiv||e.helm){
        const d=vec(e.dir)
        for(let i=0;i<4;i++)toss('dust',e.at,d.x*1.1+signed(),.57+random(),d.z*1.1+signed(),.088,grey,.26)
      }
      return
    }
    if(e.type==='boom') {
      const klasse=e.klasse??(e.small?2:3),ball=e.ball??(e.small?.63:1.53)
      const normal=e.normal||{x:0,y:1,z:0},low=!!options.low
      if(e.index!=null){
        // Jede Detonation hat eine eigene, kurze Instanz. Auch im
        // Sparmodus verschluckt die Bündelung keinen benachbarten Kontakt.
        if(wellen.length>=48)wellen.shift()
        wellen.push({p:{...e.pos},start:s.t,ball,klasse,normal,dauer:.155,korn:true,stahl:e.mat==='metal',nr:e.index})
        const art=e.mat==='metal'?'spark':e.mat==='wood'?'chip':'dust'
        for(let j=0;j<(low?1:art==='spark'?4:2);j++){
          const speed=.6+random()*(art==='spark'?2.1:.63)
          const p=add(e.pos,normal,.018)
          const teil=toss(art,p,signed()*speed+normal.x*.91,.46+random()*speed+normal.y*.91,
            signed()*speed+normal.z*.91,art==='spark'?.078:.046,art==='chip'?0xbb8752:art==='spark'?brass:0xafa99e,.12+random()*.13)
          teil.spreng=true
        }
        if(e.normal&&!e.mobil)mark(add(e.pos,normal,.014),charcoal,ball*1.16,0,normal.y?-normal.y*R:0,
          normal.x?normal.x*R:normal.z<0?P:0,5.3).damageId=e.damageId
        return
      }
      // Mehrere Schüsse am selben Punkt teilen nur das Bild. Die
      // Schadensberechnung ist vor und nach dieser Bündelung identisch.
      if(klasse<3&&wellen.some(q=>q.klasse===klasse&&s.t-q.start<.085&&len(q.p,e.pos)<ball*.72))return
      if(wellen.length>=(low?12:28))wellen.shift()
      // In der Fernoptik verdeckt eine lange stehende Wolke die folgenden
      // Einschläge. Die Druckwelle und der Schaden behalten ihre Reichweite.
      const bug=e.version===4&&e.pave==='rakete'
      const dauer=e.kaliber?({minigun:.2,spreng:.38,schwer:.72,predator:.92}[e.kaliber]||.5):bug?.76:(s.sw?.seat==='ac'?[0,.22,.34,.58]:[0,.40,.85,2.2])[klasse]
      wellen.push({p:{...e.pos},start:s.t,ball,klasse,normal,dauer})
      if(!options.motion)aufwirbeln55(s,e.pos,ball,[casings,magazines,inkDrops])
      if(klasse===3&&!low&&!options.flash){flashAt=s.t;light.position.set(e.pos.x,e.pos.y,e.pos.z)}
      const n=bug?(low?5:10):[0,3,8,low?13:24][klasse]
      const art={metal:'spark',wood:'chip',paper:'paper',glass:'shard'}[e.mat]||'stone'
      let frei=low?64:140
      for(const a of particles)if(a.life>0&&a.spreng)frei--
      for(let i=0;i<Math.min(n,frei);i++){
        const v=(.44+random())*(1+klasse),out=1.1+v*.75
        const farbe=art==='chip'?0xb38659:art==='spark'?brass:art==='shard'?white:grey
        const teil=toss(i%3?art:'dust',e.pos,signed()*v+normal.x*out,random()*v+normal.y*out,
          signed()*v+normal.z*out,(.035+.022*klasse)*(1+random()),farbe,.16+random()*.21*klasse)
        teil.spreng=true
      }
      if(bug){
        // Eine Spur gehört auf die getroffene Fläche. Unter einem Fahrzeug
        // oder dem Hallendach würde ein Fleck am Boden einen Durchschlag vortäuschen.
        if(!e.fahrzeug)scar(s,e.pos,black,ball*1.4,0,9)
      }else if(e.normal)scar(s,e.pos,black,ball*1.4,0,9)
      else if(!e.small)lay(s,e.pos,black,ball*1.6,0,8)
      return
    }
    if(e.type==='impact'){
      if(e.acWaffe==='minigun'||e.version===4&&e.pave==='bugmg'){
        if(wellen.length>=28)wellen.shift()
        wellen.push({p:{...e.pos},start:s.t,ball:.54,klasse:1,normal:{x:0,y:1,z:0},dauer:.14,
         korn:true,stahl:e.mat==='metal',nr:e.pave==='bugmg'?e.schuss:s.sw?.ride?.schuss??e.schuss??0})
      }
      if(e.kind==='bin')return;
      const p=e.pos,hard=e.mat==='metal',glass=e.mat==='glass',wood=e.mat==='wood',paper=e.mat==='paper';
      const normal=e.normal,kind=hard?'spark':glass?'shard':wood?'chip':paper?'paper':'stone';
      const n=Math.min(options.low?7:18,(e.force||2)*(hard?2:1)+2);
      for(let i=0;i<n;i++) {
        const c=glass?i%2?white:grey:hard?i%2?brass:white:wood?i%2?0x9b6840:0xd8ac75:paper?paperCuts[i%4]:i%2?0xe4dfd2:grey;
        const out=normal?(e.exit?2.54:1.26)+random()*(hard?4.16:2.7):0;
        const x=signed()*1.95+out*(normal?.x||0),z=signed()*1.95+out*(normal?.z||0);
        const y=random()*3.35+out*(normal?.y||0),size=(wood?.128:.054)+random()*.086;
        toss(kind,p,x,y,z,size,c,hard?.19+random()*.16:wood?.96:.73);
      }
      if(!glass&&!hard)for(let j=0;j<(options.low?1:paper?2:5);j++)toss('dust',p,signed()*.82,random()*.73,signed()*.82,.13,wood?0xad896d:grey,.31);
      if(!normal&&!e.damageId&&e.kind!=='plate'&&!(e.version===4&&e.fahrzeug))scar(s,p,black,glass?.45:.16,glass?0:4,9);
      return;
    }
    if(e.type==='nachstoss'){
      if(s.probe53&&!options.film53&&!e.losesTeil52&&(options.gore!=='extreme'&&options.gore!=='uncut')&&farbe51(options))
       uebertrag52(s,e,{...options,gore:'extreme',kamera52:0})
      if((options.gore==='extreme'||options.gore==='uncut')&&farbe51(options)&&!options.versteckt51?.has(s.enemies[e.target])){
        if(!e.losesTeil52){
          spray(s,nachtreffer56(e),options)
          return
        }
        const v=e.velocity
        for(let j=0;j<Math.round((options.low?2:5)*farbe51(options));j++){
          const q=toss('drop',e.at,v.x+signed(),v.y+.55+random()*1.24,v.z+signed(),.047,ox,.41,1)
          q.level=e.at.y;q.bloody=true;q.print=j===0
        }
      }
      return
    }
    if(e.type==='blood'&&!e.ko){spray(s,e,options);return;}
    if(e.type!=='kill'||e.ko)return;
    if(s.enemies[e.target]?.kind==='radio'){
      const radio=toss('radio',e.at,1.23,1.8,2.7,.344,charcoal,3.8);
      radio.turn=7.8;
    }
    if(['roll','bundle','conveyor'].includes(e.id)){
      const v=e.id==='roll'?1:e.id==='conveyor'?-1:0;
      for(let j=0;j<14;j++)toss('paper',e.at,v*2.7+signed()*1.4,random()*3.7,1+signed()*2.8,
        .21+random()*.18,paperCuts[j%4],.81+random());
    }
    if(e.press){
      const obj=toss('edition',{x:37.24,y:1.28,z:55},3.18,3.25,signed(),1.35,white,6.2);
      obj.turn=3.9;
      for(let i=0;i<18;i++)toss('paper',obj,2+random()*2,random()*4,signed()*3,.34,i%2?white:charcoal,.84+random());
    }
    // Der Fächer stammt ausschliesslich aus blood, auch bei Schrot.
    if(!e.neutral&&(e.heavy||e.head||e.boss)){
      for(let i=0;i<(options.low?2:4);i++)
        toss('letter',e.at,signed()*2,1+random()*2,signed()*2,.15+random()*.12,i%2?black:white,.58+random()*.28,6+Math.floor(random()*word.length));
    }
  }


  function animate(s,a,dt,options){
    if(a.life<=0)return;
    const {kind,c,size}=a;
    a.age+=dt;a.life-=dt;
    if(a.life<=0 || a.bloody&&options.gore==='off'){a.life=0;return;}
    const gravity=kind==='dust'?2:kind==='smoke'?-.2:kind==='flash'?0:kind==='paper'?7:14.5;
    // Für Druckfarbe prüft wall die ganze Strecke bis zum nächsten
    // Punkt. Bei 60 Hz genügt eine Strecke pro Bild. Im niedrigen Profil
    // weicht der Bogen bei 30 Hz höchstens rund 2 mm von der Sehne ab.
    // Hülsen, Magazine und andere abprallende Teile behalten ihren Takt.
    const takt=a.bloody?(options.physik==='einfach'||options.physik!=='voll'&&options.low?30:54):66
    const steps=Math.min(6,Math.max(1,Math.ceil(dt*takt))),h=dt/steps;
    const hard=kind==='case'||kind==='magazine';
    for(let i=0;i<steps&&(!hard||a.bounces<4);i++){
      if(hard&&Math.hypot(a.dx,a.dz)>.1){
        const speed=Math.hypot(a.dx,a.dz);
        const edge=wall(s,a,{x:a.dx/speed,y:0,z:a.dz/speed},speed*h+.021);
        if(edge.body){a.dx*=-.32;a.dz*=-.32;a.turn*=-.48}
      }
      if(!a.bounces&&(kind==='paper'||kind==='shard'||kind==='drop'||kind==='case')){
        const drag=kind==='paper'?1.85:kind==='drop'?.79:kind==='shard'?.47:.16
        const keep=Math.exp(-drag*h)
        a.dx*=keep;a.dz*=keep;a.dy*=keep
        if(kind==='paper'){
          a.dx+=h*2.75*Math.sin(a.angle);a.dz+=h*1.73*Math.cos(a.angle)
          a.dy+=h*1.8*Math.cos(a.angle*2)
        }
      }
      a.dy-=gravity*h;
      const vy=a.bloody?a.dy+gravity*h*.5:a.dy
      if(a.bloody&&h>0){
        const v=Math.hypot(a.dx,vy,a.dz)||1;
        const hit=wall(s,a,{x:a.dx/v,y:vy/v,z:a.dz/v},v*h+.002);
        if(hit.body){
          if(a.print)transfer(s,hit,a.level,.18+a.size,options.low?1.71:3.17);
          a.life=0;return;
        }
        if(a.y<a.level-.08||a.y>a.level+3.72){a.life=0;return}
      }
      a.x+=a.dx*h;a.y+=vy*h;a.z+=a.dz*h;a.angle+=a.turn*h;
      if(kind==='smoke'||kind==='flash'||kind==='dust')continue;
      const floor=floorAt(a.x,a.z,a.y+.27,s);
      const stop=floor+(kind==='case'?a.radius:kind==='magazine'?a.radius??(a.trommel?.041:.024):kind==='radio'?.059:.019);
      if(a.y<=stop){
        a.y=stop;
        if(kind==='drop'){
          if(a.print)transfer(s,{body:{floor:true},at:a},a.level,.23+a.size,options.low?1.71:3.17);
          a.life=0;return;
        }
        const bounce=(kind==='case'&&a.bounces<3||kind==='magazine'&&!a.bounces||kind==='shard'&&!a.bounces)&&a.dy<-.61;
        if(kind==='magazine'&&a.bodenzeit==null)a.bodenzeit=a.age;
        if(bounce){
          if(kind==='magazine'){
            report?.({type:'sound',name:'magazinFall',pos:{x:a.x,y:a.y,z:a.z},
              detail:{id:a.waffe,drum:!!a.trommel,remaining:a.payload,surface:ground(a,s)}});
          }
          if(kind==='case'&&a.bounces===0)report?.({type:'sound',name:'shell',pos:{x:a.x,y:a.y,z:a.z},detail:ground(a,s)});
          a.bounces++;a.dy*=-.31;a.dx*=.53;a.dz*=.53;a.turn*=.6;
        }else {
          a.bounces=4;a.dy=0;a.dx*=.26;a.dz*=.26;a.turn=0;
        }
      }
    }
    const {x,y,z,dx,dy,dz,angle}=a,amount=clamp(a.life/.18),sizeNow=size*(kind==='edition'?1:amount);
    const yaw=-s.p.yaw;
    if(kind==='magazine'){
      if(a.teil){
        const u=a.bodenzeit==null?0:clamp((a.age-a.bodenzeit)/.14);
        const teil=a.teil;
        // Ab dem ersten Kontakt nur noch flach auf die Auflage drehen.
        magazinbild(teil,a,a.bodenzeit??a.age,teil.skala,u);
        if(a.bounces)put(shadow,x,y-a.radius+.006,z,size*.78,size,1,black,-R,angle*.4);
        return;
      }
      // Ohne sichtbare Hand (z.B. beim Kartenwechsel) bleibt die einfache
      // Darstellung verfügbar. Eine Modellpose lässt sich dann nicht ablesen.
      const tilt=a.bounces?R:angle*.76,yaw=angle*.4;
      const part=(v,w,h,d,c)=>{
        const d1=v*Math.sin(tilt);
        put(bits,x+d1*Math.sin(yaw),y+v*Math.cos(tilt),z+d1*Math.cos(yaw),w,h,d,c,tilt,yaw);
      };
      if(a.trommel){
        // Schnellwechsel wirft genau einen Körper ab. Die Doppeltrommel
        // verwendet denselben Schwerpunkt und dieselbe Flugbahn.
        const paar=doppeltrommel(a.trommel,a.magazinart),d=paar?.14:size*.93
        part(size*.22,.062,size*.62,.04,c)
        for(const dx of paar?[-.07,.07]:[0]){
          const px=x+dx*Math.cos(yaw),pz=z-dx*Math.sin(yaw)
          put(reeds,px,y,pz,d,.075,d,c,R+tilt,yaw)
          const sign=a.bounces?-1:1
          put(reeds,px+sign*.039*Math.cos(tilt)*Math.sin(yaw),y-sign*.039*Math.sin(tilt),
            pz+sign*.039*Math.cos(tilt)*Math.cos(yaw),d*.84,.008,d*.84,grey,R+tilt,yaw)
        }
        if(a.payload)part(size*.5,.059,.014,.027,brass)
        return
      }
      part(0,.082,size,.046,c);
      part(-size*.47,.095,.024,.054,black);part(size*.42,.087,.027,.05,grey);
      if(a.payload)part(size*.5,.069,.018,.027,brass);
      if(a.bounces)put(shadow,x,y-.018,z,.12,size*1.23,1,black,-R,yaw);
    }else if(kind==='case'){
      const boden=a.bounces>=3?angle*.6:null;
      ausgabe.zeige(a.waffe,a,a.basis||rotEinheit,a.drall,a.age,a.mass,boden,a.ladung);
      const y0=floorAt(x,z,y+.11,s);
      if((s.huttwilTrace||y0>=(s.hof?werkhof.tunnelboden:0))&&y-y0<.38)put(shadow,x,y0+.006,z,size*.55,size*1.1,1,black,-R,0,boden??angle*.6);
    }else if(kind==='radio'){
      const tilt=a.bounces?-R:angle,sn=Math.sin(tilt),cs=Math.cos(tilt),size=sizeNow;
      put(bits,x,y,z,.59*size,size,.36*size,black,tilt);
      put(bits,x,y+.13*size*cs-.19*size*sn,z+.13*size*sn+.19*size*cs,.4*size,.18*size,.034*size,teal,tilt);
      line({x:x-.071,y:y+cs*size*.42,z:z+sn*size*.42},{x:x-.071,y:y+cs*size*1.17,z:z+sn*size*1.17},.031,black);
    }else if(kind==='shard'){
      const flat=a.bounces>1;
      put(shards,x,y,z,sizeNow,sizeNow*.71,1,c,flat?-R:angle,flat?0:angle*.61,angle*.4);
    }else if(kind==='latch'){
      const tilt=a.bounces?0:angle;
      put(bits,x,y,z,sizeNow*.48,.018,sizeNow,c,tilt,0);
      for(const side of [-1,1]){
        const offset=side*sizeNow*.37;
        put(blob,x,y+.013*Math.cos(tilt)-offset*Math.sin(tilt),z+.013*Math.sin(tilt)+offset*Math.cos(tilt),.026*amount,.026*amount,.026*amount,brass);
      }
    }else if(kind==='chip'||kind==='stone'){
      const chip=kind==='chip';
      put(bits,x,y,z,sizeNow*(chip?.15:.61),sizeNow*(chip?.09:.38),sizeNow,c,
        a.bounces?0:angle,angle*.47,a.bounces?0:-angle*.32);
    }else if(kind==='paper'){
      put(bits,x,y,z,sizeNow,.009,sizeNow*.65,c,a.bounces?0:angle,angle*.47);
    }else if(kind==='wolke'){
      const r=size*(1+.39*Math.sin(P*a.age/a.full))*Math.sqrt(a.life/a.full)
      put(dust,x,y,z,r,r*1.12,r*.74,c,angle,0,angle*.38)
    }else if(kind==='ink'){
      put(blob,x,y,z,sizeNow,a.bounces?.008:sizeNow,sizeNow,c)
    }else if(kind==='drop'||kind==='spark'){
      // Bewegungsspur in Metern begrenzen, besonders vor der Nahkamera.
      const length=kind==='spark'?.046:Math.min(.024,(sizeNow*1.64)/Math.max(.1,Math.hypot(dx,dy,dz)))
      line(a,{x:x-dx*length,y:y-dy*length,z:z-dz*length},sizeNow*(kind==='spark'?.13:.38),c,true);
      if(kind==='drop')put(blob,x,y,z,sizeNow*.74,sizeNow*.89,sizeNow*.74,c);
    }else if(kind==='smoke'||kind==='dust'){
      const r=size*(.62+2.42*a.age)*amount;put(dust,x,y,z,r,r*1.03,r,c,angle,angle*.416);
    }else if(kind==='flash'){
      const r=2*size*a.life/a.full;
      put(glows,x,y,z,r,r,r,c,angle);
      put(blob,x,y,z,r*.53,r*.53,r*.53,c,angle);
    }else{
      const flat=a.bounces>2,st=kind==='edition'?3:a.payload;
      put(spots,x,y,z,sizeNow,sizeNow,1,c,flat?-R:s.p.pitch,yaw,kind==='edition'?-.15:angle,st);
    }
  }
  function sights(s,options){
    for(const hit of laserKontakte(s)){
      const {pos,origin}=hit,d=len(origin,pos),r=clamp(.022+d*.0052,.024,.18);
      put(glows,pos.x,pos.y,pos.z,r*1.8,r*1.8,r*1.8,0xff192b);
      put(blob,pos.x,pos.y,pos.z,r,r,r,0xff2929);
      const inner={x:pos.x+(origin.x-pos.x)*.009,y:pos.y+(origin.y-pos.y)*.009,z:pos.z+(origin.z-pos.z)*.009};
      put(blob,inner.x,inner.y,inner.z,r*.44,r*.44,r*.44,0xffdfbe);
      // Nur der Schnitt mit einer Wolke streut Licht zurück.
      if(!options.low)for(const q of s.clouds){
        const dx=pos.x-origin.x,dy=pos.y-origin.y,dz=pos.z-origin.z;
        const k=clamp(((q.x-origin.x)*dx+(q.y+.62-origin.y)*dy+(q.z-origin.z)*dz)/(d*d||1));
        const pt=t=>({x:origin.x+dx*t,y:origin.y+dy*t,z:origin.z+dz*t});
        const radius=1.29,dist2=len(pt(k),{x:q.x,y:q.y+.62,z:q.z})**2;
        if(dist2>=radius*radius)continue;
        const a=Math.sqrt(radius*radius-dist2)/(d||1);
        line(pt(clamp(k-a)),pt(clamp(k+a)),.009,0xb33736);
      }
    }
  }
  function wires(start,end,hit=false){
    const dx=end.x-start.x,dz=end.z-start.z,side=vec(Math.atan2(dx,-dz)+R);
    const span=.014+.039*clamp(len(start,end)/5);
    for(const sign of [-1,1]){
      const a=add(start,side,sign*.014),b=add(end,side,sign*span);
      const mid={x:(a.x+b.x)*.5,y:(a.y+b.y)*.5-(hit?.081:.027),z:(a.z+b.z)*.5};
      line(a,mid,.009,charcoal);line(mid,b,.009,hit?teal:steelColor);
      put(blob,b.x,b.y,b.z,.042,.05,.043,hit?teal:brass);
    }
  }
  function missile(s,q,options,austritt){
    const {item}=q;
    // Der Schuss kann beim ersten Bild schon mehrere Physiktakte alt sein.
    // Ein kurzer Strich überbrückt den Weg bis zum sichtbaren Geschossende.
    const nah=q.owner==='player'&&q.flight&&q.age<.13&&!q.through&&!q.sheet;
    const mund=nah?austritt?.(q):null;
    function start(at,breite,farbe,von=mund){
      if(von&&q.age<.042)line(von,at,breite*(1-q.age/.042),farbe);
    }
    if(q.flight===2){
      // Nur der bereits zurückgelegte Weg ist sichtbar. Auch im sparsamen
      // Modus behält jedes Korn eine Spitze, nur das Nachglühen entfällt.
      const incoming=q.owner==='guard',pellet=q.garbe||q.rays.length>1;
      for(const r of q.rays){
        if(r.sheet)continue;
        const size=q.load==='slug'?.065:q.load==='dragon'?.049:pellet?.028:incoming?.051:.043;
        const hot=q.load==='fire'||q.load==='dragon'
        const shade=incoming?0xff8b2a:q.load==='tracer'?0xff4029:hot?0xff6216:q.load==='explosive'?red:0x85eeff;
        const links=q.item==='double'&&q.alt&&r.index>=loadedSpec('double',q.variant,q.load).pellets;
        const origin=links&&q.zweiterUrsprung||q.origin;
        const d=Math.min(len(origin,r),q.item==='gotthard'?1.2+2*q.energie138:pellet?.32:incoming?.87:q.load==='tracer'?2.4:.65);
        const von=mund&&q.item==='tkb059'?austritt(q,r.index):mund&&links?austritt(q,true):mund;
        const weg=flugbild(q,r,von,origin),tail=weg(d),mid=weg(d*.31),tip=weg();
        if(!r.through)start(tail,size*.29,shade,von);
        line(tail,mid,size*.38,shade);
        line(mid,tip,size*.68,hot?brass:white);
        put(blob,tip.x,tip.y,tip.z,size,size,size,white);
        if(!pellet){
          const halo=size*(options.flash?1.7:3.4);
          put(glows,tip.x,tip.y,tip.z,halo,halo,halo,shade);
          if(!options.low)line(tip,tail,size*.16,white);
        }
      }
      return;
    }
    const tail=q.origin||item==='bow'?flugbild(q,q,mund):null;
    const tip=tail?tail():q;
    const {x,y,z}=tip;
    if(item==='harpoon'){
      const schluss=tail(.79),haken=tail(.15);
      start(schluss,.014,steelColor);
      const tone=q.load==='buoy'?0x35edfa:q.load==='reel'?0xff793f:brass
      line(schluss,tip,.037,steelColor)
      line(tip,{...haken,y:haken.y+.084},.034,tone)
      put(blob,schluss.x,schluss.y,schluss.z,.078,.078,.078,tone)
      if(q.load==='reel')line(schluss,austritt?.(q)||q.origin,.009,0xd8b88b)
      if(q.load==='buoy')put(glows,x,y,z,.34,.34,.34,tone)
      return
    }
    if(item==='taser'){wires(austritt?.(q)||q.origin,tip);return}
    if(item==='gyrojet'){
      const warm=Math.min(1,q.age/.45),heat=tail(.084);
      start(heat,.019,brass);
      line(tip,heat,.041,steelColor);
      line(heat,tail(.129+.048*warm),.031,brass);
      const flare=.063+.056*warm;
      put(glows,heat.x,heat.y,heat.z,flare,flare,flare,q.load==='tracer'?0xff4120:0xffa023);
      if(!options.low||q.load==='tracer')
        line(heat,tail(Math.min(len(q.origin,q),q.load==='tracer'?1.6:.32)),.013,q.load==='tracer'?0xff4029:white);
      return;
    }
    if(item==='piat'){
      // Das kurze Heck trägt den Stabilisator. Der Federwerfer
      // hinterlässt keinen Raketenstrahl.
      start(tail(.49),.018,steelColor);
      line(tip,tail(.19),.143,0x535a43);
      line(tail(.047),tail(.083),.152,q.load==='armor'?0xe17f39:brass);
      line(tail(.18),tail(.48),.039,steelColor);
      line(tail(.39),tail(.48),.107,charcoal);
      return;
    }
    if(item==='intervention'){
      const tint=q.load==='tracer'?0xff4930:q.load==='fire'?0xff8535:q.load==='explosive'?0xffca45:0xffedca
      const ab=Math.min(len(q,q.origin),q.load==='tracer'?4.5:1.6)
      start(tail(ab),.015,tint)
      line(tail(ab),tip,.016,tint)
      line(tail(.19),tip,.046,brass)
      put(glows,x,y,z,.138,.138,.138,tint)
      return
    }
    if(item==='javelin'&&s.kamera136===q.serial)return
    if(item==='tvrocket'&&!q.frei&&s.w.slots[s.w.slot]?.id==='tvrocket')return
    if(item==='javelin'||item==='billard'||item==='mortar'||item==='sticky'||item==='tvrocket'||item==='gm94'||item==='xm25'||item==='gl'||item==='werfer'||item==='sechser'||item==='rocket'||item==='quad'||item==='flare'){
      const flare=item==='flare',rocket=item==='javelin'||item==='rocket'||item==='quad'||item==='tvrocket';
      const rear=item==='quad'?.38:rocket?.58:flare?.148:.224;
      start(tail(rear),.027,steelColor);
      line(tip,tail(rear),rocket?.129:flare?.069:.116,rocket?0x49584c:flare?brass:charcoal);
      line(tip,tail(rear*.31),rocket?.134:.121,rocket?ox:flare?white:brass);
      const farbe={smoke:0xb3bdce,signal:0xffcc41,emp:0x58b2ff,armor:0xea632d}[q.load]
      line(tail(rear*.74),tail(rear*.92),rocket?.154:.143,farbe??brass);
      if(farbe)put(glows,x,y,z,.32,.32,.32,farbe);
      if(item==='billard'||item==='gm94'||item==='xm25'||item==='sechser'||item==='gl'||item==='werfer'){
        const tint=q.load==='fire'?0xff5c15:q.load==='gas'?0xbadb39:q.load==='flash'?white:item==='sechser'?0xefa047:teal;
        line(tail(rear*.42),tail(rear*.66),.137,tint);
        if(q.load==='flash'||q.load==='gas'||q.load==='fire')put(glows,x,y,z,.32,.32,.32,tint);
        const run=Math.min(len(q.origin,q)-rear,1.2);
        const steps=options.low?3:6;
        if(run>0)for(let j=0;j<steps;j++){
          const u=j/steps,p=tail(rear+u*run),r=.069+.062*u;
          put(dust,p.x+Math.sin(j)*.022,p.y+u*u*.086,p.z,r,r*1.17,r,grey,j);
        }
      }
      if(rocket||flare){
        const heat=tail(rear);
        const radius=options.flash?.22:rocket?.39:.63;
        put(glows,heat.x,heat.y,heat.z,radius,radius,radius,rocket?0xff5c15:brass);
        line(heat,tail(rear+.16+.082*Math.sin(s.t*77)),rocket?.106:.078,white);
        const length=Math.min(len(q.origin,q),rocket?3.6:1.63);
        const count=options.low?5:11;
        for(let j=0;j<count;j++){
          const u=j/count,d=rear+u*length;
          if(d>len(q.origin,q))break;
          const p=tail(d),r=(rocket?.23:.135)*(1+u*.84);
          put(dust,p.x+u*.06*Math.sin(j+s.t*13),p.y+u*u*.21,p.z,r,r*1.18,r,flare?brass:grey,j);
        }
      }
      return;
    }
    if(item==='nail'||item==='rivet'){
      const nail=item==='nail',speed=Math.hypot(q.vx,q.vy,q.vz)||1
      const back=tail(nail?.15:.24)
      start(back,nail?.011:.017,steelColor)
      const c={marker:0x49dfcf,impulse:0x6b8fff,heavy:0xd77139,signal:0xffb624}[q.load]
      bolzen.zeige(item,back,tip,nail?.045:.061,c)
      if(c)line(back,tail(nail?.36:.49),.027,c)
      if(focusLeft(s)&&speed>28&&(q.age??s.t-q.born)>.014){
        const p=tail(.32)
        put(dust,p.x,p.y,p.z,.052,.048,.052,grey)
      }
      return
    }
    if(item==='throwing'||item==='blade'){
      const r=q.age*(item==='throwing'?23:0),b=tail(.26*Math.cos(r))
      b.y+=.26*Math.sin(r)
      line(tip,b,.044,steelColor)
      line(b,{x:b.x+(b.x-x)*.53,y:b.y+(b.y-y)*.53,z:b.z+(b.z-z)*.53},.061,charcoal)
      return
    }
    if(item==='bow'||item==='compound'||item==='luchs') {
      const ende=tail(.56);
      start(ende,.012,black);
      line(ende,tip,.035,black);
      put(blob,ende.x,ende.y,ende.z,.095,.095,.095,teal);
      const farbe=q.load==='explosive'?red:q.load==='fire'?0xff8b17:q.load==='soft'?0xb99aff:
        q.load==='heavy'?0xd77139:q.load==='decoy'?0xffd64b:q.load==='marker'?teal:white;
      put(blob,x,y,z,.077,.077,.077,farbe);
      if(farbe!==white){
        put(glows,x,y,z,.22,.22,.22,farbe)
        line(tip,tail(.14),.085,farbe)
      }
      return;
    }
    const age=s.t-q.born,theta=age*9.2;
    if(item==='grenade'||item==='guardGrenade'){
      const guard=item==='guardGrenade'
      const hue=guard||Math.sin(age*17)>0||age>1.88?red:white;
      if(guard){
        put(bits,x,y+.316,z,.055,.211,.055,brass,s.p.pitch,-s.p.yaw)
        put(blob,x,y+.176,z,.062,.062,.062,brass)
      }
      put(blob,x,y,z,.24,.29,.24,black,theta*.6,theta);
      put(reeds,x,y,z,.252,.109,.252,hue,theta*.6,theta);
      put(bits,x,y+.155,z,.16,.054,.09,steelColor,0,theta);
      put(spots,x,y+.51,z,.45,.45,1,hue,s.p.pitch,-s.p.yaw,0,5);
      const y0=floorAt(x,z,y+.08,s);
      if(s.huttwilTrace||y0>=(s.hof?werkhof.tunnelboden:0)){
        const r=1.25+clamp(age/2.12)*6.4;
        put(bands,x,y0+.034,z,r,r,1,hue,-R);
        put(bands,x,y0+.031,z,r*.96,r*.96,1,black,-R);
      }
    }else if(item==='bottle'){
      put(reeds,x,y,z,.118,.348,.118,0x296d68,theta,theta*.5);
      put(reeds,x,y,z,.13,.138,.13,paperCuts[0],theta,theta*.5);
    }else put(reeds,x,y,z,.267,.084,.267,grey,theta);
  }
  const steelColor=0xc0beb5;
  function warnings(s){
    const p=s.p;
    for(const e of s.enemies){
      if(e.hp<=0||!deployed(s,e)||e.drillAbsent||e.onCall||e.resigned||e.escaped||dist(e,p)>(s.sw?.adlerauge?.warnung?.id===e.id?145:46))continue;
      if(e.wind>s.t&&e.aim&&s.armory===5&&!emptyHanded(e)&&heldDuty(e,s)===posts.sniper){
        const src=eyes(e),target=e.aim,d=len(src,target)
        const v={x:(target.x-src.x)/(d||1),y:(target.y-src.y)/(d||1),z:(target.z-src.z)/(d||1)}
        // Vor dem Auge enden. Andernfalls füllt der Querschnitt des
        // Zielstrahls die Ansicht, sobald die Wache genau auf Martin zielt.
        const a=add(src,v,.51),end=wall(s,a,v,Math.max(0,d-1.29)).at
        const u=clamp((s.t-e.raise)/(e.wind-e.raise||1))
        put(glows,a.x,a.y,a.z,.21+.23*u,.21+.23*u,.21+.23*u,brass)
        if(s.sw?.n!==13)line(a,end,.008+.009*u,brass)
      }
      if(e.wind>s.t&&e.aim&&e.kind==='boss'){
        const a=eyes(e),r=clamp((s.t-e.raise)/(e.wind-e.raise||1));
        if(e.shield) {
          const target=e.aim,d=len(a,target);
          const v={x:(target.x-a.x)/(d||1),y:(target.y-a.y)/(d||1),z:(target.z-a.z)/(d||1)};
          const origin=add(a,v,.39),limit=wall(s,origin,v,Math.max(0,d-1.17)).at;
          line(origin,limit,.015+.016*r,red);
          const py=floorAt(target.x,target.z,target.y,s);
          if(py>=0)put(bands,target.x,py+.021,target.z,1.68-r*.93,1.68-r*.93,1,red,-R);
          put(glows,origin.x,origin.y,origin.z,.41,.41,.41,red);
        }else{
          const at=e.aim,y=floorAt(at.x,at.z,at.y,s)+.035;
          put(bands,at.x,y,at.z,2.61,2.61,1,red,-R);
          put(bands,at.x,y+.004,at.z,2.55*(1-r),2.55*(1-r),1,white,-R);
        }
      }
      if(e.slam && e.slam!==impacts.get(e.id)) {
        impacts.set(e.id,e.slam);
        if(s.t-e.slam<.2){
          const missed=e.missedAt===e.slam;
          const q=e.tableHit?{...e.tableHit}:missed&&e.aim?{...e.aim}:add(e,vec(e.yaw),e.kind==='boss'?1.94:1.04);
          if(!e.tableHit){
            q.y=floorAt(q.x,q.z,q.y,s)+.052;
            lay(s,q,optionsGore?red:black,e.kind==='boss'?2.22:1.03,1,2.9);
          }
          if(missed){
            for(let i=0;i<9;i++)toss('spark',q,signed()*2.7,random()*3.4,signed()*2.7,.12,brass,.18+random()*.13);
            for(let i=0;i<5;i++)toss('dust',q,signed(),.68+random(),signed(),.26,grey,.41);
          }
          for(let i=0;i<12;i++)toss('paper',q,signed()*2.75,1.25+random()*2.7,signed()*2.75,.22,paperCuts[i%4],.83);
        }
      }
    }
    if(s.t-warningAt<.54||gateLift(s,'dispatch')>0&&gateLift(s,'dispatch')<1){
      for(const side of [-1,1]){
        const x=64+side*.62;
        for(let i=-4;i<=4;i++)put(bits,x,.019,54.5+i*.49,.72,.023,.193,brass,0,.57*side);
        put(spots,x,1.51,54.5,.94,.94,1,brass,0,side*R,0,5);
      }
    }
    if(s.transit?.kind==='hook'){
      const hand=add(eyes(p),vec(p.yaw),.44);
      hand.x-=Math.cos(p.yaw)*.27;hand.z-=Math.sin(p.yaw)*.27;hand.y-=.205;
      const ring={x:31,y:8.12,z:20};
      const u=clamp((s.t-s.transit.start)/.14);
      const top={x:hand.x+(ring.x-hand.x)*u,y:hand.y+(ring.y-hand.y)*u,z:hand.z+(ring.z-hand.z)*u};
      line(hand,top,.046,black);line(add(hand,{x:1,y:0,z:0},.018),top,.016,teal);
    }
  }
  let optionsGore=true;
  function loosePaper(s){
    for(const id of ['roll','conveyor','bundle']){
      const progress=machineProgress(s,id)
      if(progress<=0||progress>=1)continue;
      const index=id+':'+Math.floor(progress*11);
      if(impacts.has(index))continue;
      impacts.set(index,s.t);
      const p=id==='roll'?{x:14+9*progress,y:.14,z:20.5+signed()*1.56}:
        id==='conveyor'?{x:77-9*progress,y:1.08,z:50+signed()*.76}:
        {x:51+signed()*1.36,y:8.07-2.44*progress,z:38.05+signed()*.78};
      toss('paper',p,id==='roll'?-1.73:id==='conveyor'?2:signed()*1.7,
        1+random()*2.1,signed()*2.8,.14+random()*.12,paperCuts[tip%4],.73);
      if(id==='roll')toss('dust',p,-2.5,.8,signed(),.28,grey,.48);
    }
  }
  const gasBounds=new WeakMap()
  function hazards(s,options,outlet,frac){
    if(!s.huttwilTrace)jet.update(s,options,outlet,frac)
    for(const q of s.fireZones||[]){
      if(q.kind!=='gas')continue
      let rim=gasBounds.get(q)
      if(!rim||s.t>=rim.until){
        rim={until:s.t+.34,points:[]}
        for(let j=0;j<16;j++){
          const v=vec(j*P/8),d=Math.max(0,wall(s,q,v,3.15).d-.07)
          rim.points.push({v,d})
        }
        gasBounds.set(q,rim)
      }
      const fade=clamp((q.until-s.t)*1.5)
      for(const [j,{v,d}] of rim.points.entries()){
        if(d<.12)continue
        const end=add(q,v,d),r=Math.min(d*.7,1.42)*fade
        const floor=floorAt(end.x,end.z,q.y,s)
        if(Math.abs(floor-q.y)<2.1)put(haze,end.x,floor+.066,end.z,.59,.11,.59,0xd9eb42)
        if(options.low&&j%2)continue
        const p=add(q,v,d*.55)
        put(haze,p.x,p.y+.48+Math.sin(j+s.t*1.6)*.32,p.z,r*1.32,r*1.68,r*1.38,j%3?0xbedc49:0x85943f,j,s.t*.35)
      }
      put(haze,q.x,q.y+.41,q.z,2.4*fade,2*fade,2.4*fade,0xacbe49)
    }
    function ember(q,y,until){
      const k=clamp((until-s.t)*3),f=2.9*q.x+q.z+s.t*14
      const w=.29*k
      put(flames,q.x,y+w*.38,q.z,w,w*1.77,w,0xffbf31,.11,0,.12*Math.sin(f))
      put(haze,q.x,y+w*.37,q.z,w*1.94,w*2.5,w*1.96,0xf34008)
      if(!options.low)for(const a of [-1,1]){
        const h=w*(1.15+.5*Math.sin(f+a))
        put(flames,q.x+w*.62*a,y+h*.5,q.z+.05*a,w*.54,h,w*.67,0xff6510,.23,0,.2*Math.sin(f))
      }
    }
    for(const q of s.fireZones||[])if(q.kind==='fire'){
      ember(q,q.y,q.until)
      if(q.id!=='werfer')continue
      // Derselbe Radius und dieselben Wandgrenzen wie die Gefahr. Der
      // Saum wächst aus dem Einschlag, ohne durch die Rückseite zu leuchten.
      let rim=gasBounds.get(q)
      if(!rim||rim.until<=s.t||rim.end!==q.until){
        rim={until:s.t+.22,end:q.until,points:[]}
        for(let j=0;j<18;j++){
          const v=vec(j*P/9)
          const d=Math.max(0,wall(s,q,v,zonenRadius(q)).d-.11)
          if(d<.16)continue
          const p=add(q,v,d)
          const floor=floorAt(p.x,p.z,q.y+.14,s)
          if(Math.abs(q.y-floor)<1.96&&clear(s,q,{...p,y:floor+.04},.001))
            p.y=floor+.04
          rim.points.push(p)
        }
        gasBounds.set(q,rim)
      }
      const phase=clamp((s.t-q.until+3)*5)
      for(const [j,p] of rim.points.entries()){
        if(options.low&&j%2)continue
        const t=phase*(j%3?.97:.65)
        const v=add(q,{x:p.x-q.x,y:p.y-q.y,z:p.z-q.z},t)
        ember(v,v.y,q.until)
      }
    }
    // Alle Flammen werden aus derselben Weltuhr und den aktuellen Gelenken
    // aufgebaut. Beim Abrollen, Pausieren und in Zeitlupe gibt es keinen
    // zweiten Fortschrittszähler und keine zurückbleibende Feuerquelle.
    for(const e of s.enemies){
      if(e.zeug51&&!e.verschüttet&&!e.escaped&&!e.drillAbsent&&!options.versteckt51?.has(e)){
        for(const teil of e.zeug51){
          if(dist(s.p,teil)>(options.low?10:19))continue
          if(teil.rauchBis53>s.t){
            const u=clamp((teil.rauchBis53-s.t)/.86),r=.05+.095*u
            put(dust,teil.x+u*.07,teil.y+.12+.48*(1-u),teil.z,r,r*1.45,r,0x76726b)
          }
          if(!(teil.glutBis52>s.t))continue
          const {x,y,z}=teil,k=clamp(teil.glutBis52-s.t),u=s.t*11+e.id
          const r=(teil.art==='tasche'?.12:.058)*k
          put(flames,x,y+.05,z,r,r*(options.motion?1.28:1.48+.47*Math.cos(u)),r,0xff6814)
          if(!options.flash)put(haze,x,y+.06,z,r*2,r*2,r*2,0xff4912)
          if(!options.low)put(dust,x+.024*Math.sin(u),y+.09+(s.t*.42)%.19,z,r,r*1.56,r,0x494341)
          if(teil.motion&&!options.low&&!options.motion){
            const m=teil.motion
            for(let i=1;i<=3;i++){
              const a=i*.028,f=r*(1-i*.183)
              put(dust,x-a*m.vx,y+.058-a*m.vy+a*.88,z-a*m.vz,f,1.32*f,f,0x514940)
            }
          }
        }
      }
      const q=e.burn||e.glow
      if(!q||q.until<=s.t||e.drillAbsent||e.escaped||e.verschüttet||e.ko)continue
      if(!e.hp&&options.gore==='off'||options.versteckt51?.has(e))continue
      const key=q.anchor||'chest',pose=ruhePose(e)||koerper(e,s.t)
      // Nach dem Löschen nur noch Dampf. Kein erneuter Flammenkern.
      if(!e.burn&&q.bisFlamme==null){
        const a=pose[key]||pose.chest,rest=clamp((q.until-s.t)*2.6)
        if(a)for(let j=0;j<(options.low?1:3);j++){
          const u=(s.t*(options.motion?.65:1.65)+j/3)%1,r=(.07+.16*u)*rest
          put(dust,a.x+u*.09,a.y+.09+.61*u,a.z+u*.04,r,r*1.25,r,0x908883)
        }
        continue
      }
      const brandende=q.bisFlamme??(e.burn?q.until:0)
      const rest=brandende-s.t,fade=clamp((q.until-s.t)*2.1)
      const weit=dist(s.p,e)>(options.low?11:24)
      const phase=(options.motion?6:13)*s.t+e.id*2.4
      const stark=q.stark??(q.id==='flamer'||q.load==='dragon')
      // Nur wirklich erfasster Stoff trägt Flammen. Bereits heisse
      // Nachbarstücke bleiben beim Übergang in die Restglut sichtbar.
      const daempfung=daempfung55(s,e)
      const n=stark&&!weit?(options.low?2:4):1
      for(let i=0;i<n;i++){
        const zone=brandzone55(e,key,i),stoff=brandstoff55(e,zone)
        if(e.impact?.missing?.[zone])continue
        const stufe=e.russ?.zonen52?.[zone]
        if(i&&(!stufe||e.burn&&!brandlauf56(e,q,zone,i,s.t)))continue
        const a=pose[zone]||(zone==='abdomen'?point.lerpVectors(pose.hip,pose.chest,.3):pose.chest)
        const f=i?.24+.19*stufe:1
        const low=pose.low??Number(!e.hp)
        const radius=zone==='chest'||zone==='abdomen'?.204:zone==='head'?.154:.086
        const x=a.x+Math.sin(e.yaw)*radius*(1-low),y=a.y+radius*low*.78
        const z=a.z-Math.cos(e.yaw)*radius*(1-low)
        // Die Glut glimmt aus und der Rauch steigt nach dem letzten
        // gelben Kern weiter auf. Wind und Pause folgen der Weltzeit.
        const u=phase+3.8*i
        const intens=clamp(rest*3.1),glut=fade*f*(.6+.4*intens)
        const r=(stark?.288:.186)*glut*stoff.breite*daempfung
        put(flames,x,y+.032,z,r,r*.72,r,intens>.2?0xf8690d:0xb1320b)
        if(!weit&&!options.flash)put(haze,x,y+.09,z,1.85*r,r*1.53,1.85*r,0xe53809)
        const zahl=weit?1:i?2:options.low?2:4
        for(let j=0;j<zahl&&intens>0;j++){
          const phi=u+2.4*j,wind=.15*Math.sin(phi*.71)
          const w=r*intens*(.77+.19*Math.sin(phi)),h=w*stoff.zug*(stark?2.43:1.97)*(.89+.2*Math.sin(phi*.87))
          const px=x+Math.cos(phi*.38)*w*.61,pz=z+Math.sin(phi*.39)*w*.65
          put(flames,px,y+h*.51,pz,w,h,w,j%2?0xf33c0c:0xff850e,.1,0,wind)
          if(weit)continue
          put(blob,px,y+h*.28,pz,w*.61,h*.57,w*.61,j%2?0xff9b16:0xffdd61)
          if(!options.low&&j<2)put(flames,px-wind*h*.76,y+h*.92,pz,w*.51,h*.69,w*.5,0xff4c0b,.16,0,wind*1.8)
        }
        if(weit)continue
        const rauch=i||options.low?1:3
        for(let j=0;j<rauch;j++){
          const age=(s.t*(options.motion?.64:1.26)+j/rauch+i*.36)%1
          const drift=Math.sin(u*.26+age*3)
          const d=(.105+.19*age)*fade*f*(1-age**3)*stoff.rauch
          const quer=stoff.seite*age*drift-(e.walk||0)*.063*Math.sin(e.travelYaw??e.yaw)*age
          const rueck=(e.walk||0)*.063*Math.cos(e.travelYaw??e.yaw)*age
          put(dust,x+quer,y+.12+r*intens+age*(.69+.26*(1-intens)),z+.16*age*age+rueck,
            d,d*1.43,d,daempfung<.7?0x8d8884:intens>.35?charcoal:grey,u*.15+age)
          if(options.gore==='uncut'&&!options.low&&!options.motion&&stark&&j===0){
            const a=.019*(1-age)*fade*f
            put(bits,x+quer*1.58,y+.21+age*.94,z+rueck+.19*Math.cos(u*.32+age),a,.36*a,1.6*a,0x362e2b,u,age,u*.77)
          }
          if(stark&&intens>.15&&!options.motion&&!options.low&&j<2){
            const b=.019*(1-age)*f
            put(bits,x+.169*drift,y+.17+age*.86,z+.11*Math.cos(u*.21+j),b,b*2,b,0xffac23,0,0,u)
          }
        }
      }
    }
  }
  function update(s,dt=0,options={},outlet=null,frac=1,austritt=null,auswurf=null) {
    if(options.mobile&&!options.low)options={...options,low:true};
    if(s.t<t-.02)reset();
    changeInk(farbe51(options)?options.gore:'off');
    if(s.mode==='table'||s.mode==='lock'||s.mode==='crane')return;
    light.visible=!options.low&&!options.flash
    light.intensity=light.visible?2.7*clamp(1-(s.t-flashAt)/.087)**2:0
    t=s.t;optionsGore=!!farbe51(options);
    teile51.zeigen(s,options)
    if(!s.huttwilTrace)loosePaper(s);
    for(const pool of pools)pool.count=0;
    if(s.sw?.n===6&&s.sw.ride?.paveVersion===3){
      pave??=paveBild(pool,put)
      pave.update(s,options)
    }
    druckbilder(s,options);printMarks(s,true);paperTears(s);
    // In Huttwil stehen die Spezialwaffen bereits in der Kartenszene.
    // Treffer, Spuren, Auswurf und Explosionen nutzen den gemeinsamen Pool.
    if(!s.huttwilTrace){
      machinery(s,put,bits,reeds,glows,line,bands);
      sights(s,options);
    }
    hazards(s,options,outlet,frac);stifte(s,options);
    if(s.draht53?.length)for(const q of s.draht53){
      const e=s.enemies[q.id]
      if(!e||q.bis<=t)continue
      const a=eyes(s.p),b={x:e.x,y:e.y+q.hoehe,z:e.z}
      a.y-=.18
      wires(austritt?.({item:'taser',origin:a})||a,b,q.puls)
    }
    if(contacts?.until>t)wires(austritt?.({item:'taser',origin:contacts.a})||contacts.a,contacts.b,true);
    const flying=s.projectiles.find(q=>q.item==='flare');
    const flare=flying||(pulse?.until>t?pulse:s.beacon);
    beaconLight.visible=!!flying||flare?.until>t;
    if(beaconLight.visible){
      const fade=flare===pulse?clamp((flare.until-t)/.34):clamp((flare.until-t)*1.6);
      const r=(flying?.54:fade)*(options.flash?.55:1),{x,y,z}=flare;
      beaconLight.position.set(x,y+.13,z);beaconLight.intensity=5.4*r;
      put(glows,x,y,z,1.44*r,1.73*r,1.44*r,brass);
      put(blob,x,y,z,.198*r,.29*r,.198*r,white);
      if(!flying&&flare!==pulse)for(let j=0;j<(options.low?3:7);j++)put(dust,x+.14*Math.sin(j+t),y+((t+j*.16)%1.1),z+Math.cos(j+t)*.12,.21,.26,.25,j%3?brass:grey);
    }
    // Dieselbe Spur wird vom Rundgang ausgewertet. Bei ausgeschalteter
    // Gewaltdarstellung bleibt ein dunkler Druckfarbenfleck als Hinweis.
    const lachen53=[]
    for(const e of s.enemies){
      if(e.blut51){anlehnen53(s,e,options);abtropfen54(s,e,options)}
      const b=e.impact?.lache
      if(b&&!e.verschüttet&&!e.escaped&&!e.drillAbsent&&
         dist(s.p,b)<(options.low?15:28)&&Math.abs(floorAt(b.x,b.z,b.y+.04,s)-b.y)<.06){
        const age=s.t-b.at,nass=b.nass??1,extrem=(options.gore==='extreme'||options.gore==='uncut'),rest=spurRest52(s,b,options)
        if(rest>0&&age>=0){
          const neutral=!optionsGore||options.gore==='reduced'
          const d=b.d*(.18+.82*clamp(age/(extrem?1.15:1.56)))*(neutral?.76:Math.sqrt(farbe51(options)))*clamp(rest/2.1)
          const [breite,laenge,bindung]=grundform53(ground(b,s))
          const roll=e.id*2.39
          lachen53.push(b)
          put(spots,b.x,b.y+.013,b.z,d*breite,d*laenge,1,neutral?charcoal:age<4*nass*bindung?0x941023:age>15*bindung?0x421820:0x630c19,-R,0,roll,24)
          if(!neutral&&!options.low)put(spots,b.x,b.y+.014,b.z,d*.69,d*.63,1,0x530718,-R,0,roll,24)
          if(!neutral&&extrem&&!options.low)put(spots,b.x,b.y+.015,b.z,d,d,1,0x78121c,-R,0,roll+1.8,29)
        }
      }
      const q=e.stain;
      if(!q||e.verschüttet||e.escaped||e.drillAbsent||spurRest52(s,q,options,16)<=0||s.t<q.at||dist(s.p,q)>23)continue;
      const scale=(options.gore==='reduced'?.23:.45)*(optionsGore?Math.sqrt(farbe51(options)):1)*clamp(spurRest52(s,q,options,16)/.91);
      const bodenhoehe=floorAt(q.x,q.z,q.y+.055,s);
      if(Math.abs(bodenhoehe-q.y)>=.055)continue;
      put(spots,q.x,bodenhoehe+.023,q.z,scale,scale*.74,1,optionsGore?ox:charcoal,-R,0,e.id*.937,0);
    }
    if(lachen53.length>1)bruecken53(s,options,put,spots,lachen53)
    bodenspuren(s,options,put,spots)
    for(const a of inkDrops)animate(s,a,dt,options);
    // Erst nachdem die Handpose für dieses Bild feststeht, Funken und
    // Rauch einmalig ansetzen. Danach bewegen sie sich frei in der Welt.
    for(const a of particles){
      if(a.schuss){
        const ort=austritt?.(a.schuss);
        if(ort){a.x=ort.x;a.y=ort.y;a.z=ort.z}
        a.schuss=null;
      }
      animate(s,a,dt,options);
    }
    ausgabe.start();
    for(const list of [casings,magazines])for(const a of list){
      const sichtbar=!!a.life&&(a.bounces<4||dist(a,s.p)<16);
      if(a.teil)a.teil.modell.visible=sichtbar;
      if(!sichtbar)continue;
      let schritt=dt;
      if(a.auswurf){
        const e=a.auswurf,ort=auswurf?.(e);
        if(ort){
          const {p,v,lage,drall}=ort;
          a.x=p.x;a.y=p.y;a.z=p.z;a.dx=v.x;a.dy=v.y;a.dz=v.z;
          a.basis=lage;a.drall=drall;
          if(ort.modell){
            a.teil=ort;a.size=ort.breite*ort.skala;
            a.radius=ort.duenn*ort.skala*.5;
            root.add(ort.modell);
          }
        }
        // Bei niedriger Bildrate nur die Zeit nach der Marke integrieren.
        if(Number.isFinite(e.time))schritt=clamp(t-e.time,0,dt);
        a.auswurf=null;
      }
      animate(s,a,schritt,options);
    }
    ausgabe.ende();wartend=false;
    for(const a of decals)if(a.life>0){
      a.life-=dt;a.age+=dt;
      if(a.life<=0||a.damageId&&s.damage?.[a.damageId]?.level)continue;
      const f=a.tuer||a.wagen?nachfuehren(s,a):1
      if(!f)continue
      if(a.bloody){
        if(a.wand&&options.wand52===0||a.age>=dauer51(options)){a.life=0;continue}
        a.life=Math.min(a.life,dauer51(options)-a.age)
      }
      const size=a.scale*clamp(a.life/.42)*(a.wand?Math.sqrt(options.wand52??1):1)
      const zeit=a.age/(a.material53?.[2]??1)
      const ton=a.bloody&&zeit>3?(zeit>11?0x4d2020:0x790e1d):a.c
      if(a.hand53)put(handspuren,a.x,a.y,a.z,size*f*a.hand53,size,1,ton,a.rx,a.ry,a.roll)
      else put(spots,a.x,a.y,a.z,size*f*(a.material53?.[0]??1),size*(a.material53?.[1]??1),1,ton,a.rx,a.ry,a.roll,a.st)
      if(a.lauf>0&&!options.low&&(options.gore==='extreme'||options.gore==='uncut')){
        const h=a.lauf*(options.motion?.76:1-Math.exp(-Math.max(0,a.age-.08)*.92))
        if(h>.02)put(spots,a.x,a.y-h*.5,a.z,size*f*.54,h,1,ton,0,a.ry,0,a.roll>0?30:31)
        if(options.gore==='uncut'&&!options.motion&&!a.tuer&&!a.wagen){
          rinnen56(a,(x,y,z,laenge,w,u)=>{
            const d=w*size/a.scale
            put(bits,x,y-laenge*.5,z,d,laenge,d,ton)
            if(u<1)put(bits,x,y-laenge,z,d*1.54,d*2,d*1.54,ton)
          })
        }
      }
    }
    const geschuetz=turm142(s)
    for(const a of traces)if(a.life>0){
      if(a.schuss){
        a.a=(a.schuss.stand142?geschuetz:austritt?.(a.schuss,a.schuss.item==='tkb059'?a.schuss.lauf:false))||a.a;
        a.schuss=null;
      }
      line(a.a,a.b,a.w*clamp(a.life/a.full),a.c);a.life-=dt;
    }
    bolzen.start();
    for(const p of s.haft120||[]){
      put(blob,p.x,p.y,p.z,.148,.105,.148,steelColor)
      put(glows,p.x,p.y+.045,p.z,.12+.045*Math.sin(s.t*8),.11,.13,0xff6434)
    }
    for(const p of s.bergung120||[]){
      line(p,{...p,y:p.y+.14,z:p.z+.09},.03,steelColor)
      put(blob,p.x,p.y+.15,p.z+.09,.052,.05,.05,teal)
    }
    for(const q of s.projectiles)missile(s,q,options,austritt);
    bolzen.ende();
    if(!s.huttwilTrace){
      flug136?.update(s,line,austritt,leuchtmarke)
      welt138(s,{line,put,bits,glows,blob})
      if(s.puls53)welle53(s,{line,glows,put})
      const feld={line,put,bits,glows,blob,austritt,geschuetz}
      welt142(s,feld)
      ablageBild142(s,feld)
      if(s.schwer142)weltSchwer142(s,feld)
      if(s.sw)anlagenBild142(s,feld,options.motion||options.flash)
    }
    for(const q of s.harpunen??[]){
      if(t>=q.bis)continue
      const end={x:q.x+.37,y:q.y+.18,z:q.z+.28}
      line(q,end,.033,steelColor)
      put(blob,end.x,end.y,end.z,.082,.082,.082,0xff9035)
      if(current(s.w)?.id==='harpoon'&&clear(s,eyes(s.p),q,.04))line(q,muzzle(s),.007,0xd8b88b)
    }
    for(const v of s.sw?.konvoi??[])if(v.empBis>t&&vorOrt(v)){
      const r=.6+.21*Math.sin(t*21)
      put(glows,v.x,v.y+2.22,v.z,r,r,r,0x52b5ef)
    }
    if(s.beacon?.boje&&s.beacon.until>t){
      const {x,y,z}=s.beacon
      put(blob,x,y+.05*Math.sin(t*5),z,.42,.29,.42,0x35edfa)
      put(glows,x,y+.07,z,.6,.65,.6,0x35edfa)
    }
    // Nach einem Holztreffer übernimmt die Fundstückdarstellung den Bolzen.
    for(const q of s.clouds) {
      const phase=clamp((q.until-t)*2)*clamp((6.04-(q.until-t))*1.87);
      if(q.steam&&s.op&&!q.works&&valves[s.op]){
        const [x,y,z,yaw]=valves[s.op]
        for(let j=0;j<11;j++){
          const f=(j/11+t*1.54)%1,d=.26+1.46*f,r=(.11+.57*f)*phase
          put(dust,x+d*Math.sin(yaw),y+f*f*.41,z+d*Math.cos(yaw),r,r,r,white,j,t)
        }
      }
      for(let j=0;j<(options.low?13:29);j++){
        const a=j*2.4+t*.19,r=(.45+j%9*.193)*phase,rad=(1.65+.34*Math.sin(j+t*1.26))*phase;
        put(dust,q.x+Math.sin(a)*r,q.y+.61+Math.sin(6*j+t*.75)*.871,q.z+Math.cos(a)*r,rad,rad*.92,rad,j%3?white:grey,a,j);
      }
    }
    warnings(s);
    for(const m of pools){
      m.visible=m.count>0;
      if(!m.visible)continue;
      m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
      if(m===spots||m===scars)m.geometry.getAttribute('offset').needsUpdate=true;
    }
  }
  function leuchtmarke(b){put(glows,b.x,b.y,b.z,.21,.16,.21,0xf49746)}
  function reset() {
    flug136?.reset();turm142(null)
    teile51.reset();kontakt53.clear()
    ausgabe.start();ausgabe.ende();bolzen.start();bolzen.ende();wartend=false;
    jet.visible=false;wellen.length=0;pin=0;pave?.reset()
    for(const q of stuck)q.actor=null;
    flashAt=-1;contacts=null;pulse=null;light.intensity=0;beaconLight.visible=false;brassTip=magTip=inkTip=0;
    for(const a of magazines){a.teil?.freigeben();a.teil=null;a.auswurf=null}
    for(const list of [particles,inkDrops,traces,decals,casings,magazines])for(const a of list)a.life=0;
    for(const batch of pools){batch.visible=false;batch.count=0;}
    impacts.clear();tears.clear();t=tip=clip=shot=0;lastCloud=-12;warningAt=-9;seed=29412;report=null;
  }
  function prepare(renderer){
    jet.visible=true;
    renderer.initTexture(sprites);
    for(const m of pools){m.visible=true;m.count=1;}
  }
  function statistics(){
    const live=list=>list.reduce((n,q)=>n+Number(q.life>0),0)
    return {particles:live(particles)+live(inkDrops),detonations:wellen.filter(q=>q.korn).length,decals:live(decals),shells:live(casings)+live(magazines),
      maxParticles:particles.length+inkDrops.length,instances:pools.reduce((n,m)=>n+m.count,0)}
  }
  return {event,update,reset,prepare,statistics,abdruecke56,auswurfOffen:()=>wartend};
}
