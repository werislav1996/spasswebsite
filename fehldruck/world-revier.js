import {zones,valves,cartAt,margins} from './revier.js'
import {black,charcoal,slate,steel,paper,red,ox,petrol} from './world-ink.js'

const T=globalThis.THREE,P=Math.PI,R=P/2,gold=0xf1b03f
// Die Schalter und Ventile teilen sich Position und Ausrichtung mit dem Fokus.
// Der Griff dreht sich um seine Achse, der Sockel bleibt in der Wand.
export function industry(k,id,m,moving,structure){
 const {box,halo,wire,sign,cyl,flat,begin,end}=k
 function face(x,y,z,yaw){
  const g=begin()
  g.position.set(x,y,z);g.rotation.order='YXZ';g.rotation.y=yaw
  return g
 }
 for(const [i,q] of zones[id].entries()){
  const [x,y,z]=q.pos,a=q.yaw
  face(x,y,z,a)
  for(const u of [-.084,.084]){
   cyl(u,.73,-.032,.048,1.02,.048,steel)
   for(const v of [.42,.97])cyl(u,v,-.032,.063,.039,.063,black)
  }
  box(0,0,0,.57,.8,.15,charcoal,6)
  box(0,0,.085,.52,.75,.048,gold)
  box(0,.015,.117,.107,.37,.025,black)
  for(const j of [-1,1]){
   box(-.115,j*.145,.117,.05,.022,.021,black)
   for(const b of [-1,1])cyl(j*.204,b*.321,.121,.032,.019,.032,steel,0,R)
  }
  sign('LICHT  /  '+q.name,0,.253,.12,.433,.092,0,paper,black)
  box(0,-.251,.114,.35,.075,.014,black)
  end()
  const latch=face(x+.13*Math.sin(a),y,z+.13*Math.cos(a),a)
  box(0,0,.11,.078,.067,.24,slate)
  box(0,0,.226,.325,.088,.081,ox)
  box(0,.036,.231,.299,.022,.052,red)
  end()
  const led=face(x+.127*Math.sin(a),y-.251,z+.127*Math.cos(a),a)
  box(0,0,0,.304,.039,.011,petrol,12);end()
  moving.push(s=>{
   const off=s.flags['circuit'+i]
   latch.rotation.x=off?.72:-.72
   led.visible=!off&&!s.damage?.[m.lamps[q.index].damageId]?.level
  })
 }
 const [vx,vy,vz,a]=valves[id]
 face(vx,vy,vz,a)
 cyl(0,-.61,0,.22,1.19,.22,slate,6)
 for(const y of [-.19,-.25,-.9,-.97])cyl(0,y,0,.303,.043,.303,steel)
 box(0,-.033,0,.27,.28,.193,charcoal)
 cyl(0,-.03,.11,.099,.22,.099,steel,0,R)
 sign('DAMPF',0,-.448,.158,.478,.146,0,black,gold)
 for(const j of [-1,1])wire(j*.32,-.82,0,j*.32,-.16,0,.086,steel)
 wire(-.32,-.16,0,.32,-.16,0,.09,steel)
 cyl(0,.265,0,.24,.12,.24,black,0,R)
 cyl(0,.265,.054,.21,.025,.21,paper,0,R)
 for(let i=0;i<9;i++){
  const f=i*.57-.71
  wire(.075*Math.cos(f),.265+.075*Math.sin(f),.073,.095*Math.cos(f),.265+.095*Math.sin(f),.073,.012,i<3?red:charcoal,'beam')
 }
 end()
 const handle=face(vx+.24*Math.sin(a),vy-.03,vz+.24*Math.cos(a),a)
 halo(0,0,0,.422,.422,.47,red)
 for(const j of [0,1,2])box(0,0,0,.388,.027,.032,ox,0,0,0,P*j/3)
 cyl(0,0,.02,.077,.043,.077,steel,0,R)
 cyl(.173,0,.04,.051,.096,.051,black,0,R)
 end()
 const needle=face(vx+.082*Math.sin(a),vy+.265,vz+.082*Math.cos(a),a)
 box(.039,0,0,.099,.015,.012,red);end()
 moving.push(s=>{
  const left=Math.max(0,(s.ventReady||0)-s.t)
  handle.rotation.z=-Math.min(1,left*.9,(14-left)*1.8)*P*1.33
  needle.rotation.z=.32+2.98*Math.min(1,left/8,(14-left)*1.8)
 })
 const b=m.cart,{x,y,z,w,d,dx,dz}=b
 for(const j of [-1,1]){
  const X=x+dx*.5+(dz?j*w*.38:0),Z=z+dz*.5+(dx?j*d*.38:0)
  for(const [r,c] of [[.135,black],[.059,steel]])flat(X,.039+(c===black?0:.003),Z,dx?w+Math.abs(dx)+.25:r,dz?d+Math.abs(dz)+.25:r,c)
  for(let n=-3;n<=3;n++)flat(x+dx*.5+(dz?j*(w*.5+.14):n*.48),.044,z+dz*.5+(dx?j*(d*.5+.14):n*.48),.108,.29,gold,0,dx?.7:-.86)
 }
 const [tag,coat,ink]={
  tower:['SATZ  /  19. OG',ox,paper],depot:['VBZ   •   RESERVE',0x17456f,paper],
  port:['ZOLL   /   04',0xe0a328,black],tunnel:['S I H L P O S T',0xf7bf40,black],vault:['DEPOT  /  R 17',0x17483a,paper]
 }[id]||[m.name.toUpperCase(),ox,paper]
 const cart=begin(x,y,z)
 structure({...b,h:b.h-.236,y:y+.118})
 box(x,.201,z,w+.04,.124,d+.04,black)
 for(const j of [-1,1]){
  for(const v of [-1,1]){
   const X=x+w*.38*j,Z=z+d*.38*v
   cyl(X,.128,Z,.253,.113,.253,charcoal,0,dx?R:0,0,dx?0:R)
   cyl(X,.128,Z,.116,.129,.116,gold,0,dx?R:0,0,dx?0:R)
  }
  const Z=z+j*(d*.5+.167)
  box(x,.356,Z-j*.096,w*.79,.151,.064,gold)
  for(let n=-5;n<=5;n++)box(x+n*w*.066,.354,Z-j*.056,.094,.17,.031,black,0,0,0,-.54)
  for(const h of [-.45,.45])wire(x+h,y+.22,Z-j*.187,x+h,y+.22,Z+j*.04,.082,steel)
  wire(x-.48,y+.22,Z+j*.04,x+.48,y+.22,Z+j*.04,.105,red)
  const side=j<0?P:0
  sign('↔   ROLLWAGEN',x,y-.022,Z,.97,.174,side,black,gold)
  const label=x+j*w*.254
  box(label,y+.167,Z-j*.117,.61,.361,.036,coat)
  sign(tag,label,y+.185,Z-j*.095,.56,.131,side,ink,coat)
  for(let i=0;i<15;i++)box(label-.223+i*.031,y+.08,Z-j*.094,i%4===1?.025:.011,.049,.005,ink)
  // Mit dem Frachtzettel lässt sich der Wagen auch von der Stirnseite zuordnen.
  sign(tag,x+j*(w*.5+.032),y+.16,z,1.02,.248,j*R,ink,coat)
 }
 end()
 moving.push(s=>{
  const v=cartAt(s,b)
  cart.position.set(x+v.dx,y,z+v.dz)
 })
 // Im Schliessfach bleibt ein persönlicher Gegenstand neben der Randnotiz.
 if(!m.secret)return
 const [sx,,sz]=m.secret,dir=sx<10?1:-1
 face(sx-dir*1.46,1.246,sz+(sz<10?.63:-.63),dir*R)
 box(0,0,.074,1.11,.052,.406,black)
 box(.14,.223,.017,.459,.364,.021,paper,14,0,0,-.12)
 for(let i=0;i<7;i++)box(.137,.335-.036*i,.033,i===6?.188:.329,.009,.006,slate,0,0,0,-.12)
 cyl(.11,.392,.052,.052,.048,.052,red,0,R)
 sign(margins[id][0],0,-.077,.034,1.01,.121,0,paper,ox)
 if(id==='tower'){
  box(-.261,.177,.11,.42,.292,.066,slate)
  for(const x of [-.349,-.173]){
   cyl(x,.181,.148,.144,.027,.144,black,0,R)
   cyl(x,.181,.169,.055,.02,.055,paper,0,R)
  }
 }else if(id==='vault'){
  cyl(-.245,.183,.132,.301,.055,.301,gold,0,R)
  cyl(-.245,.183,.166,.266,.024,.266,paper,0,R)
  halo(-.245,.355,.137,.083,.083,.132,gold)
  for(const n of [1.2,3.59])wire(-.245,.183,.184,-.245+.096*Math.cos(n),.183+.096*Math.sin(n),.184,.012,black)
 }else if(id==='port'){
  cyl(-.259,.063,.124,.22,.069,.22,ox)
  cyl(-.259,.154,.124,.058,.159,.058,charcoal)
  cyl(-.259,.24,.124,.218,.066,.218,black,0,0,0,R)
 }else if(id==='depot'){
  for(let n=0;n<9;n++)box(-.268,.044+n*.016,.106,.35,.014,.233,n%2?gold:paper,0,n*.09)
  sign('17',-.267,.114,.258,.22,.156,0,paper,ox)
 }else{
  box(-.269,.165,.115,.426,.26,.033,paper,14)
  for(const j of [-1,1])wire(-.269+j*.206,.294,.135,-.269,.113,.135,.009,ox)
  cyl(-.269,.127,.142,.085,.023,.085,red,0,R)
 }
 end()
}


// Der Hintergrund folgt der Blickrichtung. Die Tropfen bleiben im Raum verankert.
// Das Dach beginnt im Turm bei 15 m, der offene Kai grenzt an zwei Schutzdächer.
export function weather(root,k,id,moving){
 if(!['port','tower','hotel','zug','villa','sturm','bahnhof'].includes(id))return
 const roof=id==='tower',storm=id==='sturm'
 k.uniforms.weather.value.x=roof?1:id==='port'?2:storm?3:0
 const sky=new T.Mesh(new T.SphereGeometry(1,28,12),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{zenith:{value:new T.Vector3(...(roof?[.113,.201,.282]:storm?[.045,.068,.107]:id==='zug'?[.055,.085,.206]:[.123,.265,.285]))},
   dawn:{value:new T.Vector3(...(roof?[1,.53,.276]:[.77,.75,.588]))}},
  vertexShader:`varying vec3 ray;
   void main(){ray=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`,
  fragmentShader:`varying vec3 ray;
   uniform vec3 zenith,dawn;
   void main(){
    vec3 d=normalize(ray);
    float f=clamp(d.y*1.61+.09,0.,1.);
    vec3 sky=mix(vec3(.603,.61,.618),zenith,smoothstep(0.,1.,f));
    float sun=max(dot(d,normalize(vec3(.71,.15,-.68))),0.);
    sky=mix(sky,dawn,min(1.,pow(sun,6.)*.61+smoothstep(.9992,.99945,sun)));
    float band=sin(d.x*11.+d.z*9.+d.y*93.)+.53*sin(d.x*31.-d.y*155.);
    sky+=.029*smoothstep(.81,.95,band)*(1.-f);
    gl_FragColor=vec4(sky,1.);
   }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-2;root.add(sky)
 if(!roof&&id!=='port'&&!storm)return
 const pts=[]
 for(let i=0;i<1080;i++){
  const x=k.random()*48,z=k.random()*48,y=k.random()*21
  pts.push(x,y,z,x+.061,y-.292,z+.014)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const rain=new T.LineSegments(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{time:{value:0}},
  vertexShader:`uniform float time; varying float a;
   void main(){
    vec3 p=position+time*vec3(2.51,-12.,.576);
    vec3 cell=vec3(48.,21.,48.);
    vec3 center=vec3(cameraPosition.x,${roof?'25.55':'10.5'},cameraPosition.z);
    // Beide Endpunkte müssen in derselben Kachel bleiben.
    vec3 head=p+mod(float(gl_VertexID),2.)*vec3(-.061,.292,-.014);
    p-=floor((head-center)/cell+.5)*cell;
    float dist=length(cameraPosition-p);
    a=.41*smoothstep(.61,3.,dist)*(1.-smoothstep(13.,23.,dist));
    ${storm?'if(p.x>46.&&p.x<65.&&p.z>51.&&p.z<67.&&p.y<9.2)a=0.;':roof?'if(p.y<15.4)a=0.;':'if((p.x<29.1&&p.z>55.8&&p.y<7.1)||(p.x<7.4&&p.z>50.5&&p.y<4.8))a=0.;'}
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.797,.879,.906,a);}'
 }))
 rain.frustumCulled=false;root.add(rain)
 moving.push((s,active,u,options)=>{
  rain.visible=!options.motion&&(!roof||s.p.y>=9.8||s.mode==='finale')
  rain.material.uniforms.time.value=s.t
  g.setDrawRange(0,options.low||options.mobile?624:2160)
  if(storm){
   const strike=options.flash?0:Math.max(0,1-Math.abs(s.t%13-3)*4.8)
   k.uniforms.weather.value.y=strike
   sky.material.uniforms.zenith.value.set(.045+strike*.62,.068+strike*.72,.107+strike*.86)
   sky.material.uniforms.dawn.value.set(.27+strike*.49,.32+strike*.56,.46+strike*.46)
  }
 })
}
