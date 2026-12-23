// V4 benutzt die Instanzchargen der übrigen Trefferbilder. Ein Eintrag pro
// Schuss bleibt höchstens bis zum Ende der kurzen Abgasfahne bestehen.
import {lenktakt,strecke} from './swiss-pave-rakete.js'
const anzahl=32,abschnitte=14,lebenszeit=abschnitte*lenktakt
export function paveBild(pool,put){
 const T=globalThis.THREE,oben=new T.Vector3(0,1,0),d=new T.Vector3(),rot=new T.Quaternion()
 const instanz=(name,g,n,alpha)=>{
  const m=pool(g,n,alpha)
  m.name='Pave · '+name
  return m
 }
 const rohr=instanz('Raketenkörper',new T.CylinderGeometry(.5,.5,1,10),anzahl*4)
 const spitze=instanz('Spitzen',new T.ConeGeometry(.5,1,10),anzahl)
 const fluegel=instanz('Leitwerke',new T.BoxGeometry(),anzahl*2)
 const licht=instanz('Triebwerke',new T.IcosahedronGeometry(.5,1),anzahl*2)
 // Weiche Enden an der Überlappung, nur eine sichtbare Aussenhaut.
 const gas=new T.SphereGeometry(.5,9,8),p=gas.getAttribute('position')
 const farbe=new T.BufferAttribute(new Float32Array(p.count*4),4)
 for(let j=0;j<p.count;j++)farbe.setXYZW(j,1,1,1,Math.max(0,1-4*p.getY(j)**2)**.87)
 gas.setAttribute('color',farbe)
 const dampf=instanz('Abgas',gas,anzahl*(abschnitte+1)+32,.42)
 dampf.material.side=T.FrontSide;dampf.material.vertexColors=true
 const gischt=instanz('Gischt',new T.IcosahedronGeometry(.5,0),176,.73)
 const ring=instanz('Wasserringe',new T.TorusGeometry(.485,.015,4,36),40,.72)
 const strich=instanz('Leuchtspur',new T.BoxGeometry(),72)
 const bahnen=new Map(),fontaenen=[],zuendungen=[]
 function event(s,e){
  // Nur das echte Ereignis darf Start oder Aufprall auslösen. Nach Laden
  // zeichnet das erste Flugbild allein Körper und bereits geflogene Bahn.
  if(e.type==='shot'&&e.pave==='rakete'){
   if(zuendungen.length===4)zuendungen.shift()
   zuendungen.push({p:e.origin,t:s.t,nr:e.schuss})
  }
  if(e.wasser&&(e.type==='boom'||e.type==='impact')){
   if(fontaenen.length===40)fontaenen.shift()
   fontaenen.push({p:e.pos,t:s.t,nr:e.schuss,gross:e.pave==='rakete'})
  }
 }
 function koerper(q,blitz){
  const n=q.richtung,f=Math.min(1,q.flug/2.45)
  rot.setFromUnitVectors(oben,d.copy(n))
  const teil=(m,z,w,h,b,c)=>put(m,q.x-n.x*z*f,q.y-n.y*z*f,q.z-n.z*z*f,w,h*f,b,c,0,0,0,-1,rot)
  teil(spitze,.167,.254,.334,.254,0xf25329)
  teil(rohr,.381,.266,.095,.266,0x282d30)
  teil(rohr,.921,.255,.985,.255,0xe1dac3)
  teil(rohr,1.447,.268,.073,.268,0xe9a637)
  teil(rohr,1.589,.235,.212,.235,0x354451)
  teil(fluegel,1.49,.608,.37,.042,0x425663)
  teil(fluegel,1.49,.042,.37,.608,0x425663)
  const glow=blitz?.26:.38
  teil(licht,1.94,glow,.86,glow,0xff8828)
  teil(licht,2.051,glow*.73,.79,glow*.73,0xfff1a4)
 }
 function abgas(q,t){
  let b=bahnen.get(q.nr)
  if(!b){
   b={punkte:Array.from({length:abschnitte+2},()=>new T.Vector3())}
   bahnen.set(q.nr,b)
  }
  // Vom aktuellen Ort bis zu den letzten wirklichen Richtungswechseln
  // zurückrechnen. Auch ein Bild mit mehreren Lenktakten behält alle Ecken.
  const p=b.punkte
  let j=q.bahn.length-1,alter=q.alter,weg=q.flug
  p[0].copy(q);b.t=t;b.n=1
  for(let k=Math.ceil(alter/lenktakt-1e-8)-1;k>=0&&b.n<p.length;k--){
   const zeit=k*lenktakt,l=strecke(zeit),a=q.bahn[j]
   if(a)d.set(a[1],a[2],a[3])
   else d.copy(q.ursprung)
   p[b.n].copy(p[b.n-1]).addScaledVector(d,l-weg)
   p[b.n++].alter=alter-zeit
   if(a&&a[0]>=zeit-1e-8)j--
   weg=l
  }
 }
 function rauch(t,klein){
  for(const [nr,b] of bahnen){
   const nachlauf=t-b.t
   if(nachlauf>lebenszeit){bahnen.delete(nr);continue}
   for(let j=1;j<b.n;j++){
    const p=b.punkte[j-1],q=b.punkte[j],u=(nachlauf+q.alter)/lebenszeit
    if(u>=1)break
    d.subVectors(p,q)
    const l=d.length()
    if(l<.001)continue
    rot.setFromUnitVectors(oben,d.normalize())
    const w=(.414+u*1.42)*(1-u*u)*(klein?.66:1)
    put(dampf,(p.x+q.x)/2,(p.y+q.y)/2+u*u*.31,(p.z+q.z)/2,w,l*1.49,w,
     j===1&&nachlauf===0?0xffca80:0xe5e0cb,0,0,0,-1,rot)
   }
  }
  for(let i=zuendungen.length-1;i>=0;i--){
   const {p,t:start,nr}=zuendungen[i],u=(t-start)/.265
   if(u>=1){zuendungen.splice(i,1);continue}
   const w=(.38+u*1.14)*(1-u*u)
   for(let j=0;j<(klein?3:7);j++){
    const a=nr+j*2.4,r=w*.43
    put(dampf,p.x+Math.cos(a)*r,p.y+.36*u+.12*Math.sin(a*2),p.z+Math.sin(a)*r,w,w*.91,w,0xccc7b8,a,j,u)
   }
  }
 }
 function wasser(t,klein){
  for(let i=fontaenen.length-1;i>=0;i--){
   const {p,t:start,nr,gross}=fontaenen[i],u=(t-start)/(gross?.92:.34)
   if(u>=1){fontaenen.splice(i,1);continue}
   const r=(gross?10.6:2.1)*Math.sqrt(.025+u),w=gross?1:.269
   put(ring,p.x,p.y+.048,p.z,r,r,(1-u)*w,0xdbf7f9,-Math.PI/2)
   const h=Math.sin(Math.min(1,u*1.39)*Math.PI)**.66*w
   if(h<.005)continue
   put(gischt,p.x,p.y+h*2.41,p.z,h*1.83,h*5.22,h*1.83,0xf0fbf8,nr%3*.07,0,.043)
   const n=gross?(klein?9:17):(klein?2:4)
   for(let j=0;j<n;j++){
    const a=j*2.4+nr,d=r*(.13+.23*(j%3)/2),b=h*(.34+.08*(j%4))
    put(gischt,p.x+Math.cos(a)*d,p.y+h*(1.05+j%4*.98),p.z+Math.sin(a)*d,
     b,b*(j%3?3.5:1.15),b,j%2?0xc6ebe8:0xfafffc,.52*Math.sin(a),0,-.52*Math.cos(a))
   }
  }
 }
 return {event,update(s,options){
  for(const q of s.sw.ride.flug){
   if(q.version!==4||q.flug<=.02)continue
   if(q.pave==='rakete'){
    koerper(q,options.flash)
    abgas(q,s.t)
   }else if(q.pave==='bugmg'&&q.nr%3===0){
    // Jeder dritte Schuss lässt beide Seiten der versetzten Folge stehen.
    const n=q.richtung,l=Math.min(3.65,q.flug),r=.063*Math.min(1,q.flug/15)
    rot.setFromUnitVectors(oben,d.copy(n))
    put(strich,q.x-n.x*l/2,q.y-n.y*l/2,q.z-n.z*l/2,r,l,r,q.seite<0?0xffd47a:0xffe6a9,0,0,0,-1,rot)
   }
  }
  rauch(s.t,options.low);wasser(s.t,options.low)
 },reset(){bahnen.clear();fontaenen.length=zuendungen.length=0}}
}