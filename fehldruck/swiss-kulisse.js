// Stadtsilhouetten, Felsbänder und Wetter folgen den gebauten Wegen.
// Alle Farbwerte benutzen wie der Satzspiegel die bereits gedruckten sRGB-Werte.
import {ende} from './swiss-kulisse-ende.js'
import {mitte} from './swiss-kulisse-mitte.js'
import {vorland} from './swiss-kulisse-orte.js'
import {bewegteBauten} from './swiss-requisiten.js'
import {modell} from './swiss-cockpit-modelle.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const T=globalThis.THREE,P=Math.PI,R=P/2,gelb=0xffc35e,see=0x244756
const paletten=[
 // Horizont, Zenit, Himmelslicht, Wegmarkierung, Fassaden, Böden, Fernsicht
 [0x475969,0x10172d,0xc2dcff,0xba3033,0xd3bea2,0x777773,174],
 [0x435561,0x111c30,0xcbddf9,0x265b82,0xb7c2ca,0x87939d,240],
 [0x3b4a5a,0x0d1628,0xd4dcef,0x28704c,0xd2c69e,0x787d77,414],
 [0x3d545b,0x121c2d,0xa9d8df,0x9e5e37,0xcda67e,0x7d8886,175],
 [0xaf8581,0x273b59,0xffc381,0x296660,0xb98d66,0xa3917e,244],
 [0xe7b59b,0x5e869e,0xffcd85,0xac4931,0xb9bec0,0x758084,1620],
 [0xb0c6cb,0x4f85a4,0xffdd9c,0xaa4939,0xa5a095,0x847e73,540],
 [0x37474c,0x203137,0xc6d8cb,0x337466,0x929b92,0x84857c,218],
 [0xd1e0eb,0x5880ac,0xfff1d5,0xb24230,0xcbb49d,0xc8d7e1,1470],
 [0x35495c,0x0b192a,0xc1d7df,0xdda742,0xa4aea9,0x687174,790],
 [0x918c91,0x243441,0xffb476,0x35646c,0xc0bc9f,0x888880,564],
 [0xdcd5bd,0x628ca3,0xf1cd92,0x8a2a33,0xc6ac7d,0xaa9f87,315]
]
export function licht(n){
 const [fog,sky,sun,accent,wall,floor,weite]=paletten[n-1]
 return {fog,sky,sun,accent,wall,floor,weite,roof:0x787977,industry:[2,6,10].includes(n)?0x91a1ab:0x9b998d}
}
const farbe=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
export function haut(root,k,c,m){
 // Alle Batches der Kulisse nutzen die zwei bewährten instanzierten Materialien.
 // Die alten Leuchten des Druckhauses liegen auf anderen Weltkoordinaten.
 for(const a of k.uniforms.fixture.value)a.w=.01
 const mats=new Set()
 root.traverse(o=>{if(o.material)mats.add(o.material)})
 const nacht=[1,2,3,4,10].includes(m.n)
 for(const material of mats){
  material.fragmentShader=material.fragmentShader
   .replace('c*=1.-.62*joint;', 'c*=1.-(.06+.28*fade)*joint;')
   .replace('vec3(.17,.17,.155)*wet','vec3(.055,.07,.081)*wet')
   .replace('vec3(.25,.235,.225)*(1.','vec3(.075,.06,.04)*(1.')
   .replace('if(mode!=1. && mode!=12.',[
    'if(mode==19.){',
    ' vec2 q=uv*vec2(1.03,5.7); q.x+=.55*mod(floor(q.y),2.);',
    ' float edge=max(rule(q.x,.0035),rule(q.y,.016));',
    ' c*=.87+.18*hash(floor(q))+.06*sin(uv.y*121.+1.11*sin(uv.x*2.3+uv.y*3.));c*=1.-.42*edge;',
    '}else if(mode==20.){',
    ' float w=sin(uv.y*.98+tick*1.19+sin(uv.x*.8))+.37*sin(uv.y*3.17-uv.x*.37-tick*1.4);',
    ' c+=vec3(.092,.145,.16)*smoothstep(.3,1.42,w);c+=vec3(.4,.48,.53)*smoothstep(1.21,1.31,w)*(.61+.39*grain);',
    '}else if(mode==21.){',
    ' c*=.959+.026*grain-.019*sin(.85*uv.x+.46*uv.y+sin(.74*uv.y));',
    '}else if(mode==23.){',
    ' float b=.51+.25*sin(uv.x*.17+sin(uv.y*.24))+.24*sin(uv.y*.13+sin(uv.x*.19));',
    ' c*=.76+.37*b+.087*grain;',
    '}else if(mode==22.){',
    ' vec2 q=uv*vec2(3.45,5.32);q.x+=.424*floor(q.y);',
    ' c*=.83+.174*hash(floor(q));c*=1.-.58*max(rule(q.x,.03),rule(q.y,.042));',
    '}',
    'if(mode!=1. && mode!=12.'
   ].join('\n'))
   .replace('float fog=smoothstep(10.,82.,d);','float fog=smoothstep('+Math.round(c.weite*.081)+'.0,'+c.weite+'.0,d);')
   .replace('c=mix(c,vec3(.57,.578,.565),fog*.82);',
    (nacht?'if(mode!=12.&&mode!=1.&&mode!=13.)c*=vec3(.807,.838,.907);':'')+
    'c=mix(c,vec3('+farbe(c.fog).map(v=>v.toFixed(4)).join(',')+'),fog*.989);')
 }
}
export function horizont(root,k,m,c,bewegt){
 const sky=new T.Mesh(new T.SphereGeometry(1,16,10),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{zenit:{value:new T.Vector3(...farbe(c.sky))},sonne:{value:new T.Vector3(...farbe(c.sun))},nebel:{value:new T.Vector3(...farbe(c.fog))}},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',
  fragmentShader:skyShader
 }))
 sky.frustumCulled=false;sky.renderOrder=-8;root.add(sky)
 if(![1,3,4,9].includes(m.n))return
 if(m.n===9)wolken(root)
 const schnee=m.n===9,g=new T.BufferGeometry(),v=[]
 for(let i=0;i<1160;i++){
  const x=k.random()*38,y=k.random()*24,z=k.random()*38
  v.push(x,y,z,x+.04,y-(schnee?.047:.26),z+.011)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 const uniforms={u:{value:0},wind:{value:new T.Vector3(...(schnee?[.78,-2.1,.1]:[1.7,-11,.44]))}}
 const regen=new T.LineSegments(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:'uniform float u; uniform vec3 wind; varying float a;void main(){vec3 p=position+wind*u; vec3 delta=vec3(38.,24.,38.); vec3 h=p-mod(float(gl_VertexID),2.)*vec3(.04,'+(schnee?'-.047':'-.26')+',.011);p-=floor((h-cameraPosition)/delta+.5)*delta;float r=length(cameraPosition-p);a=.49*smoothstep(.8,4.,r)*(1.-smoothstep(13.,18.,r));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.85,.9,.97,a);}'
 }))
 regen.frustumCulled=false;root.add(regen)
 bewegt.push((s,o)=>{
  const p=s.p
  regen.visible=!s.sw.seat&&!o.motion&&!m.rooms.some(r=>r.inside&&p.y>=r.y-.18&&p.y<r.y+r.h&&Math.abs(p.x-r.x)<r.w*.5&&Math.abs(p.z-r.z)<r.d*.5)
  uniforms.u.value=s.t;g.setDrawRange(0,(o.low||o.mobile?540:2240)/(m.n===1?2:1))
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
const skyShader='varying vec3 ray; uniform vec3 zenit,nebel,sonne;void main(){vec3 d=normalize(ray);float f=smoothstep(0.,.68,d.y);vec3 c=mix(nebel,zenit,f);float sun=clamp(dot(d,normalize(vec3(-.65,.29,.84))),0.,1.);float cloud=sin(d.x*11.+d.z*18.+d.y*52.)+.55*sin(d.z*32.-d.x*18.+d.y*163.);c+=.036*smoothstep(.58,1.17,cloud)*(1.-f);c=mix(c,sonne,min(1.,pow(sun,18.)*.41+smoothstep(.99929,.99938,sun)));gl_FragColor=vec4(c,1.);}'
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
function quartier(k,m,c,base,bewegt){
 // Über dem Hinterhof liegen drei bewohnte Geschosse unter Martins Wohnung.
 const {box,wire,cyl,sign}=k
 stadt(k,9.75,0,6.5,19.44,11.59,12.99,0xbcad94,[0,1,2,3],false)
 for(const [x,z,w,d,h] of [[-35,6,17,32,19],[43,5,18,40,24],[12,-18,48,15,23],[52,74,16,44,21],[-67,53,21,48,22],[5,102,32,14,13],[-91,82,18,38,18],[110,80,69,21,23],[67,101,15,23,24],[119,115,14,27,15],[64,188,16,42,12],[96,188,31,26,15],[120,211,14,21,18],[206,148,12,65,25],[240,294,46,39,21],[150,297,55,26,23],[280,205,46,19,16]]){
  stadt(k,x,base,z,w,h,d,k.random()>.5?0x7a7972:0x88705e,[0,1,2,3],h<20)
 }
 const p=m.nodes.Tramhalt
 if(p){
  for(const u of [-.63,.63])box(p.x-1,p.y+.029,p.z+4.52+u,33,.046,.119,steel)
  const tram=modell(k,{id:'Linie 4',kind:'tram',sitze:[]})
  const arm=k.begin(-66,1.026,123.04)
  box(-66,1.026,126.395,.19,.163,6.71,paper,11)
  for(let j=0;j<6;j++)box(-66,1.026,123.35+j*1.17,.201,.174,.432,red,12)
  k.end()
  box(-66,.622,122.85,.49,1.244,.531,0xf2ac45)
  bewegt.push(s=>{
   const [q,a]=bewegteBauten(s)
   tram.update({...q,id:'Linie 4',kind:'tram',y:4,yaw:R,hp:1,maxHP:1,door:0},s)
   arm.scale.z=a.d/6.71;arm.visible=a.d>.09
  })
  for(const i of [-1,1]){
   cyl(p.x+i*12,p.y+2.72,p.z-5,.16,5.44,.16,charcoal)
   wire(p.x+i*12,p.y+5.34,p.z-5,p.x+i*12,p.y+5.35,p.z+4.98,.093,slate)
  }
  wire(p.x-12,p.y+5.35,p.z+4.52,p.x+12,p.y+5.35,p.z+4.52,.055,black)
  sign('4   ESCHER-WYSS-PLATZ',p.x,p.y+3.37,p.z,5.7,.79,P,paper,0x225688)
 }
 // Papierzug, Dachlaternen und Kühlturm machen die Druckerei vom Markt aus erkennbar.
 const q=m.nodes.Drucksaal
 for(let j=0;j<4;j++)box(q.x-13+8*j,q.y+8.72,q.z,3,1.34,28,0xa2bdcd,6)
 cyl(q.x+17,q.y+16,q.z+12,2.62,16,2.62,0x823e32,2)
 for(let j=0;j<3;j++)cyl(q.x+17,q.y+18+j*2,q.z+12,2.69,.46,2.69,paper)
 for(let i=0;i<2;i++)sign('MORGENROT',q.x,q.y+10.87,q.z-14+i*.1,24,3.2,i?0:P,paper,ox)
}
function wegweiser(k,m,c){
 const benutzt=new Set(),gross=[1,4].includes(m.n)
 for(const {a,b,w,kind,length} of m.ways){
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
  const wide=q.w>q.d
  for(const s of [-1,1]){
   const naam=(s>0?q.from:q.to).replace(/ [1-6]$/,'')
   if(!naam)continue
   const Y=q.y+q.h*.5+.337,angle=s*(wide?0:R)+(wide&&s<0?P:0)
   k.sign(naam.toUpperCase(),q.x+(wide?0:s*.126),Y,q.z+(wide?s*.126:0),1.25,.21,angle,q.storm?black:paper,q.storm?gelb:charcoal)
  }
 }
}
export function umfeld(k,m,c,bewegt){
 const y=Math.min(...m.rooms.map(r=>r.y)),base=y-(m.n===7?31:.57)
 const [[x0,x1],,[z0,z1]]=m.bounds
 k.box((x0+x1)*.5,base-.31,(z0+z1)*.5,x1-x0+650,.6,z1-z0+650,[5,6,7].includes(m.n)?see:m.n===9?0xdae5e9:[3,4,10,11].includes(m.n)?0x465c40:0x474d4e,[5,6,7].includes(m.n)?20:m.n===9?21:23)
 for(const r of m.rooms){
  if(r.code&&[1,4].includes(m.n)||r.y-base<.45||r.name==='Fahrzeuglift')continue
  if(m.rooms.some(q=>q!==r&&q.y<r.y&&Math.abs(q.x-r.x)<(q.w+r.w)/2&&Math.abs(q.z-r.z)<(q.d+r.d)/2))continue
  k.box(r.x,(r.y+base)*.5-.16,r.z,r.w-.093,r.y-base+.031,r.d-.093,slate,17)
 }
 for(const q of m.points){
  const s=m.ways.filter(e=>(e.a===q||e.b===q)&&!['indoor','air','cable'].includes(e.kind))
  const w=Math.max(0,...s.map(e=>e.w))
  if(w&&!q.w)k.cyl(q.x,q.y-.128,q.z,w,.209,w,c.floor,5)
 }
 if(m.n===1)quartier(k,m,c,base,bewegt)
 else if(m.n<=4)vorland(k,m,c,bewegt)
 else if(m.n<=8)mitte(k,m,c,bewegt,stadt)
 else ende(k,m,c,bewegt,stadt)
 wegweiser(k,m,c)
}
