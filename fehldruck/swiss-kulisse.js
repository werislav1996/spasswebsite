// Stadtsilhouetten, Felsbänder und Wetter folgen den gebauten Wegen.
// Alle Farbwerte benutzen wie der Satzspiegel die bereits gedruckten sRGB-Werte.
import {installation142} from './installation142.js'
import {sonnrainBild} from './swiss-adlerauge-kartebild.js'
import {talBild} from './swiss-adlerauge-talbild.js'
import {strassenbild} from './swiss-strassenbild.js'
import {einfall,niederschlag,wetterFelder,wetterlage} from './swiss-wetter.js'
import {fluganteil} from './swiss-fahrt.js'
import {ende} from './swiss-kulisse-ende.js'
import {mitte} from './swiss-kulisse-mitte.js'
import {vorland} from './swiss-kulisse-orte.js'
import {villenlicht} from './swiss-meggen-haus.js'
import {wohnlicht} from './swiss-zuerich-bild.js'
import {quartier} from './swiss-zuerich-strasse.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const T=globalThis.THREE,P=Math.PI,R=P/2,gelb=0xffc35e,see=0x244756
const paletten=[
 // Horizont, Zenit, Himmelslicht, Wegmarkierung, Fassaden, Böden, Fernsicht
 [0x475969,0x10172d,0xc2dcff,0xba3033,0xd3bea2,0x777773,174],
 [0x435561,0x111c30,0xcbddf9,0x265b82,0xb7c2ca,0x87939d,240],
 [0x3b4a5a,0x0d1628,0xd4dcef,0x28704c,0xd2c69e,0x787d77,414],
 [0x3d545b,0x121c2d,0xa9d8df,0x9e5e37,0xcda67e,0x7d8886,175],
 [0x90666a,0x1c2e46,0xffb472,0x296660,0xb98d66,0xa3917e,244],
 [0xe7b59b,0x5e869e,0xffcd85,0xac4931,0xb9bec0,0x758084,1620],
 [0xb0c6cb,0x4f85a4,0xffdd9c,0xaa4939,0xa5a095,0x847e73,540],
 [0x37474c,0x203137,0xc6d8cb,0x337466,0x929b92,0x84857c,218],
 [0xd1e0eb,0x5880ac,0xfff1d5,0xb24230,0xcbb49d,0xc8d7e1,1470],
 [0x35495c,0x0b192a,0xc1d7df,0xdda742,0xa4aea9,0x687174,790],
 [0x808596,0x22364e,0xffb476,0x35646c,0xc0bc9f,0x888880,564],
 [0xdcd5bd,0x628ca3,0xf1cd92,0x8a2a33,0xc6ac7d,0xaa9f87,315],
 [0xb4cad1,0x477797,0xffdfa4,0xb74f31,0xa6aca4,0x818887,442]
]
export function licht(n){
 const [fog,sky,sun,accent,wall,floor,weite]=paletten[n-1]
 return {fog,sky,sun,accent,wall,floor,weite,...einfall(n),roof:0x787977,industry:[2,6,10].includes(n)?0x91a1ab:0x9b998d}
}
const farbe=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
export function haut(root,k,c,m){
 // Alle Batches der Kulisse nutzen die zwei bewährten instanzierten Materialien.
 // Die alten Leuchten des Druckhauses liegen auf anderen Weltkoordinaten.
 for(const a of k.uniforms.fixture.value)a.w=.01
 const lampe=installation142(m)[1],raum=lampe?.raum
 if(raum)k.uniforms.strom142={value:0}
 const mats=new Set()
 root.traverse(o=>{if(o.material)mats.add(o.material)})
 const nacht=[1,2,3,4,10].includes(m.n)
 const richtung='vec3('+c.richtung.map(x=>x.toFixed(5)).join(',')+')'
 k.uniforms.daemmerung={value:0}
 k.uniforms.witterung={value:new T.Vector4()}
 for(const material of mats){
  if(raum){
   const v=(x,y,z)=>'vec3('+[x,y,z].map(q=>q.toFixed(4)).join(',')+')'
   material.fragmentShader='uniform float strom142;\n'+material.fragmentShader.replace('c*=light;',`
    if(all(lessThanEqual(abs(world-${v(raum.x,raum.y+raum.h/2,raum.z)}),${v(raum.w/2+.04,raum.h/2+.04,raum.d/2+.04)}))){
      float falloff=1.-smoothstep(2.5,9.,distance(world,${v(lampe.x,lampe.y,lampe.z)}));
      light*=1.+mix(.24,-.61,strom142)*falloff;
    }
    c*=light;`)
  }
  if(m.n===1)wohnlicht(material)
  if(m.n===4)villenlicht(material)
  if(m.n===11)material.fragmentShader=material.fragmentShader.replace('c*=light;',`
   // Zwei Arbeitsleuchten über dem PZ 17. Der Lichtkegel ist ortsfest.
   if(world.x>27.&&world.x<45.&&world.z>17.&&world.z<31.&&world.y<13.8){
    vec2 x=world.xz-vec2(36.,24.);
    float r=length(vec2((abs(x.x)-1.97)*.83,x.y));
    float kegel=1.-smoothstep(1.1,4.4-.22*(world.y-6.),r);
    float diffus=max(.16,dot(n,normalize(vec3(-x.x,13.9-world.y,-x.y))));
    light+=.64*diffus*kegel;
    c+=vec3(.09,.072,.035)*kegel*diffus;
   }
   c*=light;`)
  material.fragmentShader='uniform vec4 witterung; uniform float daemmerung;\n'+material.fragmentShader
   .replace('float key=dot(n,vec3(-.48,.75,.45));',
    'vec3 quelle='+richtung+';float key=dot(n,normalize(quelle+vec3(0.,.48,0.)));')
   .replace('c*=light;',`
    // Asphalt: dunkle, spiegelnde Stellen und konzentrische Tropfenringe.
    if(mode==4.&&n.y>.86&&witterung.z>.01){
     vec2 raster=world.xz*1.83;
     float rausch=hash(floor(raster));
     float spiegel=pow(max(0.,dot(reflect(-quelle,n),normalize(cameraPosition-world))),8.);
     c=mix(c,c*vec3(.65,.72,.79)+vec3(.12,.14,.16)*spiegel,witterung.z);
     if(details>.5&&d<23.){
      float zeit=fract(tick*1.85+rausch);
      float kreis=length(fract(raster)-.5);
      float ring=1.-smoothstep(.008,.05,abs(kreis-.37*zeit));
      c+=vec3(.16,.19,.21)*ring*(1.-zeit)*witterung.z*(1.-smoothstep(9.,23.,d));
     }
    }
    if(mode==17.){
     vec2 feld=uv/vec2(2.44,1.22);
     float naht=max(rule(feld.x,.0028),rule(feld.y,.006));
     vec2 anker=(fract(feld*2.)-.5)*vec2(1.22,.61);
     c*=1.-fade*(.14*naht+.2*(1.-smoothstep(.011,.024,length(anker))));
    }else if(mode==6.||mode==7.||mode==8.){
     float glanz=max(0.,dot(reflect(-quelle,n),normalize(cameraPosition-world)));
     c+=vec3(.094,.11,.127)*pow(glanz,mode==6.?18.:54.)*details;
    }
    if(mode!=1.&&mode!=12.&&mode!=13.){
     c*=1.-.145*witterung.x+.133*witterung.w;
     c*=mix(vec3(1.),vec3(.476,.548,.711),daemmerung);
     c*=mix(vec3(.91,.95,1.),vec3(1.04,1.015,.965),smoothstep(-.27,.86,key));
    }
    c*=light;`)
   .replace('1.-.42*hatch*dots-.27*hatch*hatch*ticked','1.-.155*hatch*dots-.102*hatch*hatch*ticked')
   .replace('1.-.32*rule(uv.y*2.,.02)','1.-.068*fade*rule(uv.y*.59,.009)')
   .replace('.092),mortar*.84','.19),mortar*.46*fade')
   .replace('1.-.58*max(rule(q.x,.03),rule(q.y,.042))','1.-.33*fade*max(rule(q.x,.022),rule(q.y,.028))')
   .replace('c*=1.-.62*joint;', 'c*=1.-(.06+.28*fade)*joint;')
   // Werklicht liegt unter echten Leuchten. Die Kreise des alten
   // Hallenrasters würden bei einem Überflug ganze Rollwege überziehen.
   .replace('c*=.69+spill*.39;', 'c*=.88+.06*spill*fade;')
   .replace('vec3(.17,.17,.155)*wet','vec3(.055,.07,.081)*wet')
   .replace('vec3(.25,.235,.225)*(1.','vec3(.075,.06,.04)*(1.')
   .replace('if(mode!=1. && mode!=12.',[
    'if(mode==19.){',
    ' vec2 q=uv*vec2(1.03,5.7); q.x+=.55*mod(floor(q.y),2.);',
    ' float edge=max(rule(q.x,.0035),rule(q.y,.016));',
    ' c*=.925+.13*hash(floor(q))+.05*fade*sin(uv.y*121.+1.11*sin(uv.x*2.3+uv.y*3.));c*=1.-.39*fade*edge;',
    '}else if(mode==20.){',
    ' vec2 u=uv+vec2(3.7*sin(uv.y*.052+tick*.32),.88*sin(uv.x*.17+uv.y*.058));',
    ' float swell=.54*sin(u.x*.074+u.y*.132+tick*.41)+.46*sin(u.x*.033-u.y*.079-tick*.31);',
    ' float w=sin(u.y*.88+tick*1.12+sin(u.x*.7)+swell)+.32*sin(u.y*3.17-u.x*.37-tick*1.4);',
    ' float sparkle=smoothstep(1.11,1.35,w)*(.25+.75*grain)*max(0.,swell);',
    ' c*=.97+.125*swell;c+=vec3(.036,.067,.076)*smoothstep(.1,1.35,w);',
    ' c+=vec3(.32,.36,.38)*sparkle*(1.-smoothstep(18.,150.,d));',
    '}else if(mode==21.){',
    ' c*=.959+.026*grain-.019*sin(.85*uv.x+.46*uv.y+sin(.74*uv.y));',
    '}else if(mode==23.){',
    ' float b=.51+.25*sin(uv.x*.17+sin(uv.y*.24))+.24*sin(uv.y*.13+sin(uv.x*.19));',
    ' c*=.76+.37*b+.087*grain;',
    '}else if(mode==22.){',
    ' vec2 q=uv*vec2(3.45,5.32);q.x+=.424*floor(q.y);',
    ' c*=.86+.14*hash(floor(q));c*=1.-.47*fade*max(rule(q.x,.03),rule(q.y,.042));',
    '}',
    'if(mode!=1. && mode!=12.'
   ].join('\n'))
   // Nur der allgemeine Dunst im Druckbild wird durch die Reichweite
   // der jeweiligen Karte ersetzt. Werkhof West hat einen eigenen Zweig.
   .replace('smoothstep(10.,82.,d)','smoothstep('+Math.round(c.weite*.081)+'.0,'+c.weite+'.0,d*(1.+.68*witterung.y))')
   .replace('c=mix(c,vec3(.57,.578,.565),fog*.82);',
    '{'+(nacht?'if(mode!=12.&&mode!=1.&&mode!=13.)c*=vec3(.807,.838,.907);':'')+
    'vec3 horizont=mix(vec3('+farbe(c.fog).map(v=>v.toFixed(4)).join(',')+'),vec3(.242,.31,.402),daemmerung);'+
    'c=mix(c,horizont*(1.-.16*witterung.x)+vec3(.06,.07,.08)*witterung.y,fog*.989);}')
 }
}
export function horizont(root,k,m,c,bewegt){
 const sky=new T.Mesh(new T.SphereGeometry(1,16,10),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{zenit:{value:new T.Vector3(...farbe(c.sky))},sonne:{value:new T.Vector3(...farbe(c.sun))},nebel:{value:new T.Vector3(...farbe(c.fog))},
   richtung:{value:new T.Vector3(...c.richtung)},staerke:{value:c.licht},daemmerung:k.uniforms.daemmerung,witterung:k.uniforms.witterung,zug:{value:new T.Vector2()}},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',
  fragmentShader:skyShader
 }))
 sky.frustumCulled=false;sky.renderOrder=-8;root.add(sky)
 if(m.n===9){
  wolken(root)
  bewegt.push(s=>{
   const t=Math.max(0,(fluganteil(m,s.sw)-.12)/.88)
   k.uniforms.daemmerung.value=t*t*(3-2*t)
  })
 }
 const schnee=wetterlage(m.n,0).schnee,g=new T.BufferGeometry(),v=[]
 for(let i=0;i<1640;i++){
  const x=k.random()*38,y=k.random()*24,z=k.random()*38
  v.push(x,y,z,x,y,z)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 const {anzahl,lage,form}=wetterFelder(m)
 const uniforms={u:{value:0},drift:{value:new T.Vector3()},dichte:{value:0},
  strich:{value:new T.Vector3()},kabine:{value:0},lage:{value:lage},form:{value:form}}
 const regen=new T.LineSegments(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  defines:{ANZAHL:anzahl,...(schnee?{SCHNEE:1}:{})},vertexShader:niederschlag,
  fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.85,.9,.97,a);}'
 }))
 regen.frustumCulled=false;root.add(regen)
 bewegt.push((s,o)=>{
  const w=wetterlage(m.n,s.t),spar=o.low||o.mobile
  k.uniforms.witterung.value.set(w.wolken,w.nebel,schnee?0:w.menge,o.flash||o.motion?0:w.aufhellung)
  sky.material.uniforms.zug.value.set(o.motion?0:w.x*.015,o.motion?0:w.z*.015)
  regen.visible=!o.motion&&w.menge>.006
  if(!regen.visible)return
  uniforms.kabine.value=s.sw.seat==='heli'?4.4:s.sw.seat?2.85:0
  uniforms.u.value=s.t
  uniforms.drift.value.set(w.x%38,-(s.t*(schnee?2.1:11)%24),w.z%38)
  uniforms.strich.value.set(.023*w.vx,schnee?-.047:-.26,.023*w.vz)
  uniforms.dichte.value=(schnee?.84:.62)*Math.min(1,w.menge*4)
  g.setDrawRange(0,2*Math.round((spar?356:1640)*(.15+.85*w.menge)))
 })
}
function wolken(root){
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 t;void main(){t=uv*2.-1.;vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.);q.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec2 t;void main(){float f=length(t)+.04*sin(t.x*29.+sin(t.y*27.))+.06*cos(t.y*16.+sin(t.x*26.));gl_FragColor=vec4(.92,.965,.99,.31*(1.-smoothstep(.21,1.,f)));}'
 })
 const g=new T.PlaneGeometry()
 for(const [x,y,z] of [[671,229,-164],[782,208,-167],[842,205,-117],[1191,238,-275],[1553,187,78],[1847,182,418],[2367,109,233]]){
  for(const j of [-1,0,1]){
   const q=new T.Mesh(g,mat);q.position.set(x+j*78,y+13*j,z+43*j)
   q.scale.set(224,69+11*j,1);q.frustumCulled=false;root.add(q)
  }
 }
}
const skyShader=`varying vec3 ray;
 uniform vec3 zenit,nebel,sonne,richtung;
 uniform float staerke,daemmerung;
 uniform vec4 witterung;
 uniform vec2 zug;
 float feld(vec2 p){
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  vec4 e=vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.));
  vec4 v=fract(sin(e)*43758.5453);
  return mix(mix(v.x,v.y,u.x),mix(v.z,v.w,u.x),u.y);
 }
 void main(){
  vec3 d=normalize(ray);float f=smoothstep(0.,.68,d.y);
  vec3 c=mix(mix(nebel,vec3(.242,.31,.402),daemmerung),mix(zenit,vec3(.055,.112,.205),daemmerung),f);
  float sun=clamp(dot(d,normalize(richtung-vec3(0.,.54*daemmerung,0.))),0.,1.);
  vec2 q=2.45*d.xz/(max(d.y,0.)+.21)-zug;
  float masse=.58*feld(q)+.27*feld(q*2.51)+.15*feld(q*6.7);
  float cloud=smoothstep(.62,.89,masse+witterung.x*.56)*smoothstep(.005,.21,d.y);
  c=c*(1.-.16*witterung.x)+vec3(.06,.07,.08)*witterung.y;
  c=mix(c,sonne,staerke*(1.-.7*daemmerung)*min(1.,pow(sun,18.)*.38+smoothstep(.9991,.99954,sun)));
  vec3 decke=mix(nebel,zenit,.21)*(.81+.42*masse-.31*witterung.x);
  decke+=sonne*(.06+.22*pow(sun,6.))+.23*witterung.w;
  c=mix(c,decke,cloud*.91);
  gl_FragColor=vec4(c,1.);
 }`
function stadt(k,x,y,z,w,h,d,c,seiten,steildach){
 const {box,wire}=k
 box(x,y+h*.5,z,w,h,d,c,steildach?2:17)
 box(x,y+h+.12,z,w+.47,.32,d+.46,charcoal)
 if(steildach){
  for(const i of [-1,1])box(x+i*w*.249,y+h+w*.132,z,w*.585,.24,d+.56,0x653f36,6,0,0,-i*.48)
  for(let j=0;j<14;j++)box(x,y+h+.1+w*.0185*(j+.5),z,w*(1-(j+.5)/14),w*.019,d-.04,c,17)
  box(x+w*.23,y+h+w*.24,z-1,.79,2.7,.7,slate,2)
 }else box(x-1,y+h+.84,z+1,3.6,1.41,2.4,slate,6)
 for(const i of seiten){
  const entlang=i%2===0,breite=entlang?w:d,direction=i===1||i===2?1:-1
  for(let j=2;j<h-1;j+=3.31)for(let u=-breite*.5+1.47;u<breite*.5-1;u+=3.12){
   const a=x+(entlang?u:direction*(w*.5+.021)),b=z+(entlang?direction*(d*.5+.021):u)
   box(a,y+j,b,entlang?1.61:.06,1.426,entlang?.06:1.61,k.random()<.24?0xf7b972:0x203041,12)
   box(a,y+j,b,entlang?.084:.086,1.45,entlang?.086:.084,charcoal)
  }
 }
 if(k.random()>.73)wire(x,y+h,z,x+.4,y+h+5,z,.066,charcoal)
}
function wegweiser(k,m,c){
 const benutzt=new Set(),gross=[1,4].includes(m.n)
 for(const {a,b,w,kind,length} of m.ways){
  if(!['road','tunnel'].includes(kind)||m.n===4||length<42||m.n===8)continue
  if(m.n===3)continue // Eigene Vorwegweiser statt beider Knotennamen an der Gabel.
  if(m.n===7&&a.name==='Unteres Portal'&&kind==='road')continue
  if(!a.name||!b.name||!length||length<8||['indoor','air','water','cable'].includes(kind))continue
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
  if(!L||!b.name.trim()||b.name.length>27||benutzt.has(b.name))continue
  benutzt.add(b.name)
  const rand=a.w?Math.min(a.w*.5/(Math.abs(dx)||1e-7),a.d*.5/(Math.abs(dz)||1e-7)):0
  const yaw=Math.atan2(-dx,-dz),u=Math.min(.49,rand+1.36/L)
  const x=a.x+dx*u,z=a.z+dz*u,y=a.y+(b.y-a.y)*u
  const road=['road','tunnel'].includes(kind),hoch=road?5.17:Math.min(3.3,(a.h||4)-.64)
  const breite=Math.min(w*.85,Math.max(1.85,b.name.length*(road?.29:.2))),h=road?.741:.424
  const bg=road?0x1f613f:gross?0x243645:0x174774
  k.box(x,y+hoch,z,breite+.07,h+.09,.094,charcoal,0,0,yaw)
  k.sign('↑  '+b.name.toUpperCase(),x-dx/L*.106,y+hoch,z-dz/L*.106,breite,h,yaw,paper,bg)
  for(const s of [-1,1]){
   const X=x+s*dz/L*w*.5,Z=z-s*dx/L*w*.5
   k.box(X,y+hoch*.5,Z,.081,hoch+.03,.081,slate)
  }
  k.box(x,y+hoch+.02,z,w,.085,.079,slate,0,0,yaw)
 }
 for(const q of m.doors){
  // Das Schild nennt den Raum hinter der Tür. Auf dem Weg zum
  // Trockenraum hat der Zwischenflur keinen eigenen Ortsnamen.
  const wide=q.w>q.d,achse=wide?'z':'x'
  const von=Math.sign(m.nodes[q.from]?.[achse]-q[achse])||-Math.sign(m.nodes[q.to]?.[achse]-q[achse])
  for(const s of [-1,1]){
   const naam=(s===von?q.to:q.from).replace(/ [1-6]$/,'')
   if(!naam)continue
   const Y=q.y+q.h*.5+.337,angle=s*(wide?0:R)+(wide&&s<0?P:0)
   k.sign(naam.toUpperCase(),q.x+(wide?0:s*.126),Y,q.z+(wide?s*.126:0),1.25,.21,angle,q.storm?black:paper,q.storm?gelb:charcoal)
  }
 }
}
export function umfeld(k,m,c,bewegt){
 if(m.n===13){sonnrainBild(k,m,c,bewegt);talBild(k,m,c,bewegt);return}
 const y=Math.min(...m.rooms.map(r=>r.y)),base=y-(m.n===7?31:.57)
 const [[x0,x1],,[z0,z1]]=m.bounds
 k.box((x0+x1)*.5,base-.31,(z0+z1)*.5,x1-x0+650,.6,z1-z0+650,[5,6,7].includes(m.n)?see:m.n===9?0xdae5e9:[3,4,10,11].includes(m.n)?0x465c40:0x474d4e,[5,6,7].includes(m.n)?20:m.n===9?21:23)
 for(const r of m.rooms){
  if(r.code&&[1,4].includes(m.n)||r.y-base<.45||r.name==='Fahrzeuglift')continue
  if(m.rooms.some(q=>q!==r&&q.y<r.y&&Math.abs(q.x-r.x)<(q.w+r.w)/2&&Math.abs(q.z-r.z)<(q.d+r.d)/2))continue
  // Die offene Westhälfte der Dachterrasse kragt über die Freitreppe.
  // Ein Vollfundament würde die letzten zwanzig Meter verdecken.
  if(m.n===12&&r.name==='Dachterrasse'){
   k.box(r.x+r.w*.25,(r.y+base)*.5-.16,r.z,r.w*.5-.093,r.y-base+.031,r.d-.093,slate,17)
   for(const s of [-1,1])k.box(r.x-r.w*.25,(r.y+base)*.5-.16,r.z+s*r.d*.35,r.w*.5,r.y-base+.031,r.d*.293,slate,17)
  }else k.box(r.x,(r.y+base)*.5-.16,r.z,r.w-.093,r.y-base+.031,r.d-.093,slate,17)
 }
 for(const q of m.points){
  const s=m.ways.filter(e=>!e.nurWeg&&(e.a===q||e.b===q)&&!['indoor','air','cable'].includes(e.kind))
  const w=Math.max(0,...s.map(e=>e.w))
  if(w&&!q.w&&m.n!==1&&!m.treppenkanten.has(q.i)){
   // Die Deckscheibe am Aussenradius darf bei Gefälle nicht die nächste
   // Fahrbahn verdecken. Der kurze Querträger schliesst nur die Naht.
   if(s[0]?.ast&&s.length===2){
    const [e,f]=s,a=e.a===q?e.b:e.a,b=f.a===q?f.b:f.a
    const x=b.x-a.x,z=b.z-a.z
    k.box(q.x,q.y-.146,q.z,w,.246,4.8,0x515150,4,-Math.atan2(b.y-a.y,Math.hypot(x,z)),Math.atan2(x,z))
   }else k.cyl(q.x,q.y-.128,q.z,w,.209,w,c.floor,5)
  }
 }
 strassenbild(k,m,bewegt)
 if(m.n===1)return quartier(k,m,bewegt)
 else if(m.n<=4)vorland(k,m,c,bewegt)
 else if(m.n<=8)mitte(k,m,c,bewegt,stadt)
 else ende(k,m,c,bewegt,stadt)
 wegweiser(k,m,c)
}
