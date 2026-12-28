import {fall} from './swiss-schoellenen.js'
import {ufer,feuer} from './swiss-seeprofil.js'

const R=Math.PI/2,weiss=0xfff2ce,gelb=0xffc33b,ox=0xaf3027,stahl=0x293944
// Ein lokales Partikelfeld je Standort. Höhe und seitlicher Versatz
// entstehen aus derselben Spieluhr wie Wasser, Regen und Schneefall.
function fahne(k,bewegt,name,x,y,z,farbe,h,breite,wind){
 const T=globalThis.THREE,v=[]
 for(let i=0;i<176;i++)v.push(k.random(),k.random(),k.random())
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{t:k.uniforms.tick,farbe:{value:new T.Vector3(...farbe)},form:{value:new T.Vector3(h,breite,wind)}},
  vertexShader:`
   uniform float t;
   uniform vec3 form;
   varying float kraft;
   void main(){
    float a=fract(position.x+t*(.12+.11*position.z));
    float w=(.18+a)*form.y;
    float seite=position.y*6.283185;
    vec3 p=vec3(w*cos(seite)+a*a*form.z,form.x*a*(.75+.25*position.z),w*sin(seite)*.57);
    p.x+=sin(a*6.+t*.73)*.13*w;
    vec4 q=modelViewMatrix*vec4(p,1.);
    gl_PointSize=clamp((.35+a)*form.y*520./max(1.,-q.z),1.,78.);
    gl_Position=projectionMatrix*q;
    kraft=(1.-a)*.47*smoothstep(.0,.12,a);
   }`,
  fragmentShader:`
   uniform vec3 farbe;
   varying float kraft;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(farbe,kraft*(1.-smoothstep(.03,.5,r)));
   }`
 })
 const gruppe=k.begin(x,y,z)
 gruppe.name=name
 const nebel=new T.Points(g,mat)
 nebel.frustumCulled=false
 gruppe.add(nebel)
 k.end()
 bewegt.push((s,o)=>{
  gruppe.visible=Math.hypot(x-s.p.x,z-s.p.z)<h*40
  g.setDrawRange(0,o.low||o.mobile?82:176)
 })
}

export function seezeichen(k,m,bewegt){
 const {cyl:C,box:B,wire:W}=k
 // Hafeneinfahrt, auf der rechten Seite ausserhalb der Flugachse.
 const {x,z}=feuer
 C(x,.12,z,17,1.7,17,0x666462,2)
 for(let i=0;i<5;i++)C(x,3+i*4,z,7-i*.48,4,7-i*.48,i%2?ox:weiss,17)
 C(x,21.25,z,8.4,.52,8.4,stahl,6)
 C(x,23,z,4.64,3.07,4.64,0xffd265,12)
 C(x,24.83,z,5.83,.63,5.83,ox)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  C(x+2.45*Math.cos(a),23,z+2.45*Math.sin(a),.22,3,.22,stahl)
 }
 const licht=k.begin(x,23,z)
 for(const i of [-1,1])k.quad(x,23,z+2.58*i,15,15,1,0xffe995,13,0,i<0?Math.PI:0)
 k.end()
 bewegt.push((s,o)=>{licht.rotation.y=o.motion?0:s.t*.91})
 // Höhenlinien im Uferfels unterbrechen die langen waagrechten Schichten.
 for(let i=0;i<35;i++){
  const X=833+i*10.2+2*Math.sin(2.3*i),Z=ufer(X,1)+2.84*Math.cos(i*.71),h=7+6*Math.sin(i*.78)+i%6*2
  // Am betonierten Rampenkopf muss auch der gedrehte Uferfels
  // ausserhalb der Fahrspur des Lasters bleiben.
  if(Math.abs(X-1165)<12)continue
  k.ell(X,h*.19,Z+2.74,10+i%7,h,8+i%5,i%3?0x566668:0x495960,2,.09,i,.47*Math.cos(i))
  k.ell(X+3,.21,Z-3.2,8,2.41,5.6,0x657570,2)
 }
 // Bojenstaffel bis zur Einfahrt der Werft.
 for(const [X,Z] of [[362,73],[411,78],[1760,208],[1800,226],[2026,217],[2460,102]]){
  const boje=k.begin(X,0,Z)
  C(X,.14,Z,2.42,.92,2.42,ox)
  C(X,1.45,Z,.24,2.71,.24,stahl)
  B(X,2.91,Z,1.21,.87,.3,gelb,12)
  k.end()
  bewegt.push((s,o)=>{
   const w=o.motion?0:Math.sin(X+s.t*1.68)
   boje.position.y=.11*w;boje.rotation.z=.14*w
  })
 }
 const r=m.nodes.Landefeld
 for(const d of [-1,1]){
  const X=r.x-15,Z=r.z+d*12
  C(X,.4,Z,.85,.8,.85,stahl,6)
  C(X,.83,Z,.8,.12,.8,0xfe9047,12)
  for(const j of [-1,1])W(X,.57,Z,X+j*.49,.09,Z,.077,stahl)
  fahne(k,bewegt,'Landesignal',X,.86,Z,[1,.48,.18],21,2.54,12)
 }
}

export function schluchtwind(k,m,bewegt){
 const {x,ende,z,w,y}=m.steinbogen
 // Die Gischt löst sich aus der bestehenden Fallstufe der Reuss.
 fahne(k,bewegt,'Sprühnebel',fall.x,fall.y-1,fall.z+5,[.82,.93,.96],27,9,11)
 for(const i of [-1,1]){
  const Z=z+i*(w/2-.15)
  for(const X of [x+5,ende-4]){
   k.cyl(X,y+1.66,Z,.077,3.46,.077,stahl,6)
   const gruppe=k.begin(X,y+3.24,Z)
   // Stoff läuft mit dem Wind über der äusseren Brüstung aus.
   for(let j=0;j<6;j++){
    k.box(X+.21+j*.42,y+3.24-.025*j*j,Z,.435,.61-.063*j,.033,j%2?weiss:ox,0,0,0,-.114*j)
   }
   k.end()
   bewegt.push((s,o)=>{
    gruppe.rotation.y=o.motion?0:.18*Math.sin(s.t*2.64+X)
    gruppe.rotation.z=o.motion?0:.11*Math.cos(s.t*3.46+Z)
   })
  }
  // In die Brüstungssteine eingelassene bernsteinfarbene Leuchten.
  for(let X=x+7;X<ende-1;X+=6){
   k.box(X,y+.91,Z,.62,.12,.34,stahl,6)
   k.box(X,y+.992,Z,.43,.058,.25,gelb,12)
   k.flat(X,y+.021,Z-i*.87,2.76,2.4,gelb,13)
  }
 }
}

export function schneedeck(k,m,bewegt){
 const Y=m.nodes.Helideck.y
 // Vom Dachgarten und vom Westaufgang um den Rotor von 01 herum.
 // Die Markierungen liegen auf dem Belag. Kein neues Hindernis am Einstieg.
 for(const [x,z,x2,z2] of [[542,-16,548,-2],[548,6,548,-2],[548,-2,569,-2],[569,-2,573,-5]]){
  const n=Math.ceil(Math.hypot(x2-x,z2-z)/2.6),a=Math.atan2(x2-x,z2-z)
  for(let j=0;j<n;j++){
   const u=(j+.5)/n
   for(const d of [-1,1])k.box(x+(x2-x)*u+.35*d*Math.cos(a),Y+.105,z+(z2-z)*u-.35*d*Math.sin(a),.9,.018,.22,0xc92a25,0,0,a+d*.52)
  }
 }
 for(const [x,z,a] of [[548,3,0],[548,-12,-R],[557,-2,-R]]){
  k.sign('02   KAMERA',x,Y+.129,z,4.2,.89,a,weiss,0xa51f18,0,-R,42)
 }
 // Windverwehungen bleiben hinter den markierten Landezonen.
 for(let i=0;i<19;i++){
  const x=540.5+i*1.46
  k.ell(x,Y+.02,-26.36+.24*Math.sin(i),2.91,.46+.32*Math.cos(i),1.63,0xe7f0f5,21)
 }
 for(const x of [546,567])fahne(k,bewegt,'Schneetreiben',x,Y+.08,-26,[.91,.98,1],1.65,2.56,9)
}
