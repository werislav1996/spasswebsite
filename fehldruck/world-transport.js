import {pendel} from './einsatz-ereignis.js'
import {tramPose,boatPose,extraPose} from './extras.js'
import {portrait} from './world-acting.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {cut,ease,progress,lens} from './world-night.js'
const T=globalThis.THREE,P=Math.PI,R=P/2,gold=0xf2ad43,blue=0x23577b,sea=0x25464e

// Beide Schiebetürhälften haben je ihre eigene gemeinsame Schiene. Die
// beweglichen Hüllen und die Karosserie folgen demselben Wagenmittelpunkt.
export function tramway(k,m,moving){
 const {box,cyl,sign,shade,wire,flat,halo,begin,end}=k
 for(const x of [10,25,40,54,69,84]){
  const z=m.solids.find(b=>b.track===x).centre,high=[10,84].includes(x)?6.7:4.56
  const car=begin(x,0,z);car.name='tram-'+x
  shade(x,0,z,4.74,24.6)
  box(x,.057,z,3.53,.11,23.73,slate,7)
  box(x,3.56,z,3.59,.23,23.98,light)
  box(x,3.684,z,2.85,.063,22.2,steel,6)
  for(let i=-2;i<=2;i++)box(x,3.4,z+i*4,.41,.112,2.93,0xffefba,12)
  for(const a of [-1,1]){
   const X=x+a*1.66
   for(const [off,d] of [[-8,4],[0,7],[8,4]]){
    box(X,.76,z+off,.23,1.52,d,blue)
    box(X,3.19,z+off,.23,.64,d,paper)
    box(X,2.18,z+off,.14,1.39,d,0x487481,9)
    box(X,1.426,z+off,.26,.15,d,paper)
    box(X,1.201,z+off,.26,.034,d,light)
    for(let i=0;i<=Math.ceil(d/1.55);i++)box(X,2.245,z+off+d*(i/Math.ceil(d/1.55)-.5),.248,1.53,.089,charcoal)
    for(const j of [-1,1])cyl(X-a*.187,1.72,z+off+j*(d*.5-.092),.061,3.22,.061,gold)
    wire(X-a*.224,2.78,z+off-d/2,X-a*.224,2.78,z+off+d/2,.05,steel)
   }
   for(const off of [-8.7,-6.8,6.8,8.7]){
    cyl(X,.52,z+off,.876,.21,.876,black,0,0,0,R)
    cyl(X+a*.102,.52,z+off,.503,.136,.503,steel,0,0,0,R)
    cyl(X+a*.175,.52,z+off,.197,.089,.197,black,0,0,0,R)
   }
   box(X,.25,z,.247,.31,6.95,black,6)
   for(const i of [-1,1]){
    box(X,3.119,z+i*4.75,.26,.56,2.5,white)
    box(X,3.164,z+i*4.75,.326,.121,2.33,blue)
    box(X,.113,z+i*4.75,.33,.099,2.47,gold,11)
   }
   if(x===54&&a===1)continue
   const Z=z+a*11,ang=a>0?0:P
   box(x,1.78,Z,3.47,3.56,2,white)
   box(x,.734,Z,3.54,1.45,2.061,blue)
   box(x,2.15,Z,3.53,1.209,2.052,sea,9)
   box(x,2.15,Z+a*1.032,3.18,1.14,.028,sea,17)
   box(x,2.15,Z+a*1.061,.072,1.2,.044,black)
   for(const j of [-1,1]){
    const u=x+j*1.12
    cyl(u,.927,Z+a*1.067,.48,.14,.48,black,0,R)
    cyl(u,.927,Z+a*1.14,.341,.094,.341,a>0?red:white,12,R)
    wire(u,.923+1.624,Z+a*1.067,x+j*.53,1.72,Z+a*1.067,.04,black)
    box(x+j*1.63,2.16,Z+a*1.048,.1,1.3,.06,black)
   }
   box(x,.39,Z+a*1.09,3.17,.211,.27,charcoal)
   sign(x===54?'9   SONDERFAHRT':x===10?'3   ALBISRIEDEN':x===84?'8   KLUSPLATZ':'E   DEPOT',x,3.152,Z+a*1.038,3,.49,ang,gold,black)
   sign(String(2012+x),x,.921,Z+a*1.046,.942,.31,ang,paper,blue)
   sign(x===54?'9  /  DIENSTKURS':'ZÜRICH',X+a*.138,3.15,z,4,.43,a*R,white,blue)
   // Innenbrett mit Kurbel und Kontrollinstrumenten.
   box(x,1.253,z+a*9.936,3.14,.47,.21,charcoal)
   for(let j=-2;j<=2;j++)cyl(x+.49*j,1.27,z+a*9.817,.23,.1,.23,j===0?petrol:light,0,R)
  }
  for(const a of [-1,1]){
   const X=x+a*.475
   wire(X,3.74,z-1.45,X,high-.54,z+1.5,.091,black)
   wire(X,high-.54,z+1.5,X,high,z,.082,steel)
  }
  wire(x-1.15,high,z,x+1.15,high,z,.104,black)
  if(x===54){
   // Faltenbalg und zweiter Wagen. Der messingfarbene Pfad läuft
   // über die Gelenkplatte bis vor den Fahrhebel im führenden Wagen.
   box(x,.057,z+17.33,3.53,.11,10.76,slate,7)
   box(x,3.56,z+17.33,3.59,.21,10.76,light)
   box(x,.118,z+11,1.65,.026,2.2,steel,7)
   box(x,.133,z+4,.064,.013,26,gold,11)
   for(let i=0;i<4;i++)box(x,3.375,z+13+i*2.6,.43,.098,1.45,0xffefba,12)
   for(const j of [-1,1]){
    const X=x+j*1.66
    for(let n=0;n<11;n++)box(x+j*1.26,1.76,z+10.09+n*.18,n%2?.83:.87,3.5,.19,n%2?slate:black,6)
    for(const [off,d] of [[13.7,3.4],[19.85,3.9]]){
     box(X,.76,z+off,.23,1.52,d,blue)
     box(X,2.18,z+off,.14,1.39,d,0x487481,9)
     box(X,3.19,z+off,.23,.64,d,paper)
     for(let i=0;i<=3;i++)box(X,2.25,z+off+d*(i/3-.5),.25,1.53,.088,charcoal)
     for(const a of [-1,1])cyl(X-j*.187,1.72,z+off+a*(d*.5-.1),.062,3.22,.062,gold)
     cyl(X,.52,z+off,.876,.21,.876,black,0,0,0,R)
     cyl(X+j*.102,.52,z+off,.5,.136,.5,steel,0,0,0,R)
    }
    box(X,.113,z+16.65,.33,.099,2.47,gold,11)
    box(X,3.19,z+16.65,.23,.64,2.51,blue)
    sign('9   HARDTURM',X+j*.134,3.19,z+16.65,2.38,.4,j*R,white,blue)
   }
   box(x,1.78,z+22.26,3.47,3.56,1.24,white)
   box(x,.734,z+22.26,3.54,1.45,1.29,blue)
   box(x,2.14,z+22.26,3.53,1.205,1.33,sea,9)
   for(const j of [-1,1])cyl(x+j*1.17,.92,z+22.94,.33,.09,.33,red,12,R)
   sign('9  /  HARDTURM',x,3.13,z+22.92,3,.43,0,gold,black)
   sign('↑  FÜHRERSTAND',x,3.01,z+12.1,1.82,.35,0,white,blue)
   box(x,.6,54.93,1.16,1.14,.89,blue,6)
   box(x,1.152,54.93,1.23,.15,1,steel)
   sign('BREMSE',x,.72,55.4,1.11,.4,0,white,red)
   cyl(x,1.32,54.93,.61,.099,.61,charcoal);cyl(x+.21,1.47,54.93,.092,.25,.092,red,12)
  }
  end()
  const leaves=[]
  if([10,54,84].includes(x))for(const a of [-1,1]){
   const leaf=begin(x,0,z);leaf.name='door-'+x+'-'+a
   for(const i of [-1,1])for(const j of [-1,1]){
    const X=x+i*1.836,Z=z+4.75*j+a*.625
    box(X,.691,Z,.103,1.37,1.239,blue)
    box(X,2.86,Z,.103,.53,1.239,paper)
    box(X,1.986,Z,.069,1.223,1.17,sea,9)
    for(const side of [-1,1])box(X,1.59,Z+side*.587,.117,3.14,.072,side===a?paper:black)
    box(X,1.43,Z,.125,.114,1.22,gold)
    box(X+i*.075,1.312,Z-a*.419,.087,.41,.054,black)
   }
   end();car.add(leaf);leaf.position.set(0,0,0);leaves.push([leaf,a])
  }
  const arc=begin(x,high,z)
  for(let i=0;i<14;i++){
   const a=i*2.4,l=.32+k.random()*.68
   wire(x,high,z,x+Math.cos(a)*l,high-k.random()*.71,z+Math.sin(a)*l,.019,i%2?white:gold,'beam',12)
  }
  end();car.add(arc);arc.position.set(0,high,0)
  moving.push((s,_,u,options)=>{
   const v=tramPose(s,x,u)
   car.position.set(v.x,0,v.z);car.rotation.y=v.yaw
   for(const [leaf,a] of leaves)leaf.position.z=a*v.door*1.237
   arc.visible=v.spark>.025;arc.scale.setScalar(.11+v.spark*(options?.flash?.34:1.31))
   arc.rotation.y=s.t*6+u*42
  })
  if(x!==54)wire(x,high,0,x,high,88,.051,black)
  for(let j=1;j<87;j+=1.16){
   box(x,.014,j,2.88,.025,.213,charcoal)
   for(const a of [-1,1])box(x+.82*a,.046,j,.28,.075,.219,steel)
  }
  for(const a of [-1,1])box(x+.82*a,.058,44,.109,.076,88,slate)
 }
 wire(54,4.56,0,54,4.56,88,.051,black)
 for(const j of [-1,1]){
  flat(54+j*3.88,.02,17,3.12,21,0xa6a5a0,3)
  flat(54+j*2.52,.036,17,.19,21,gold,11)
  for(let i=0;i<16;i++)flat(54+j*2.79,.04,8+1.18*i,.21,.67,white)
  box(54+j*2.6,4.79,29,1.24,.22,.56,black)
  box(54+j*2.6,4.64,29,1.05,.08,.4,gold,12)
 }
 box(54,5.55,29,10.17,.94,.4,blue)
 sign('DEPOT WEST  /  AUSFAHRT',54,5.56,29.22,9.93,.83,0,white,blue)
 box(54,5.32,14,9.83,1.12,.47,blue)
 sign('HARDTURM  /  9',54,5.33,13.75,8.9,.93,P,white,blue)
 sign('9   HARDTURM',54,5.33,14.25,8.9,.93,0,white,blue)
 for(const x of [51.5,56.5])box(x,2.5,4,.129,5,.129,black)
 box(54,4.75,4,5.03,.73,.37,charcoal)
 sign('09  /  AUSFAHRT',54,4.77,4.21,4.74,.61,0,black,gold)
 const stop=begin(54,3.6,4)
 sign('HALT',54,3.62,4.16,3.89,.84,0,white,red)
 end();moving.push(s=>stop.visible=!!s.flags.signal||!!s.flags.tram)
 const lit=begin(44,6.4,34)
 cyl(44,6.4,34,.39,.15,.39,red,12,R)
 end();moving.push(s=>lit.visible=!!s.flags.signal)
 return (cam,s,u)=>{
  const q=tramPose(s,54,u),t=ease(u)
  if(s.flags.weiterfahrt){
   lens(cam,[48.62+1.9*t,2.24+t*1.86,7.4-4.2*t],[54.2,2.52+1.03*t,q.z-6.48]);return
  }
  lens(cam,[q.x+4.79-t*3.54,1.24+t*1.85,q.z-15.75],[q.x,1.87+t, q.z-11.13])
 }
}

function ferry(k,moving,images){
 const {box,wire,cyl,ell,halo,sign,begin,end}=k
 const boat=begin();boat.name='Diana · Beiboot'
 box(0,-.61,.3,3.62,1.22,8.74,sea,6)
 box(0,-.28,.3,4.08,.55,8.96,ox)
 box(0,.019,.3,4.04,.099,8.87,0x936849,14)
 for(const j of [-1,1]){
  box(j*1.994,.266,.29,.17,.54,8.95,paper)
  wire(j*2.03,.54,-4.12,j*2.03,.54,4.76,.089,black)
  wire(j*2.03,.826,-4.12,j*2.03,.826,4.76,.067,steel)
  for(const z of [-4,-1,2,4.71])cyl(j*1.99,.68,z,.068,.33,.068,black)
  for(const z of [-3.46,2.82])halo(j*2.104,.192,z,1.02,1.02,1.02,black,0,0,R)
  sign('DIANA  /  ZH 204',j*2.091,.236,.46,3.12,.419,j*R,black,paper)
  wire(j*2,.474,-4.14,0,.563,-5.86,.22,paper,'beam')
  wire(j*2,-.31,-4.09,0,-.27,-5.82,.43,ox,'beam')
  wire(j*1.89,.12,-4.04,0,.17,-5.71,.54,sea,'beam')
  box(j*.63,.041,-4.47,1.21,.077,.72,0x936849)
 }
 box(0,.056,-5.05,.87,.1,.64,0x936849)
 box(.425,.622,-1.73,2.42,1.161,2.67,light,6)
 box(.424,1.7,-1.74,2.32,1.05,2.58,blue,9)
 for(const j of [-1,1])for(const n of [-1,1])box(.424+j*1.16,1.652,-1.73+n*1.274,.12,1.28,.12,paper)
 box(.42,2.252,-1.73,2.79,.162,3.1,ox)
 box(.42,2.362,-1.73,2.6,.07,2.93,paper)
 halo(.42,2.51,-1.7,1.15,1.15,1.15,red,0,R)
 cyl(.41,3.195,-2.56,.063,1.74,.063,black);cyl(.41,4.1,-2.56,.193,.23,.193,gold,12)
 box(.77,.638,4.05,1.47,1.28,1.03,charcoal,6)
 box(.77,1.28,4.05,1.62,.169,1.12,steel)
 wire(.77,.8,4.02,.77,1.28,4.86,.21,black)
 box(.94,.541,1.84,1.31,1,1.36,ox,6)
 sign('17',.94,.63,2.537,.89,.534,0,black,paper)
 end()
 const local=(parent,x,y,z)=>{const g=begin();parent.add(g);g.position.set(x,y,z);return g}
 const driver=local(boat,-1.199,.072,1.42);driver.name='Diana'
 const coat=0x205454,hair=0x252729
 for(const j of [-1,1]){
  box(j*.143,.412,j*.077,.208,.77,.242,charcoal,6,0,0,j*.081)
  box(j*.167,.081,.046+j*.077,.219,.16,.39,black)
 }
 box(0,.877,0,.485,.383,.31,coat)
 box(0,1.188,0,.511,.491,.33,coat,17)
 box(0,1.303,.16,.293,.27,.065,light)
 box(0,1.329,.19,.11,.33,.038,ox,0,0,0,.338)
 for(const j of [-1,1])box(j*.164,1.297,.184,.069,.307,.061,gold,0,0,0,.324*j)
 end()
 const head=local(driver,0,1.642,0)
 ell(0,.04,-.042,.433,.444,.395,hair)
 ell(0,.124,-.249,.248,.307,.219,hair)
 cyl(0,-.216,0,.169,.15,.169,light)
 end()
 const face=images?.diana?portrait(head,images.diana,.433,.537,.223,'diana'):null
 const arms=[]
 for(const j of [-1,1]){
  const arm=local(driver,j*.285,1.349,.018)
  box(0,-.154,0,.175,.359,.206,coat)
  end()
  const elbow=local(arm,0,-.307,0)
  box(0,-.152,0,.154,.304,.169,coat)
  box(0,-.274,0,.166,.077,.176,gold)
  ell(0,-.373,.014,.137,.189,.154,light);end()
  arms.push([arm,elbow,j])
 }
 // Martin steigt mit der Druckprobe über den kurzen Fallreepsteg an Bord.
 const martin=local(boat,0,0,0);martin.name='Martin · Übergabe'
 box(0,1.115,0,.526,.709,.34,charcoal,17)
 box(0,1.264,.172,.216,.39,.033,paper)
 box(0,1.201,.201,.092,.466,.04,red)
 box(0,.907,0,.548,.093,.352,black)
 box(.124,.905,.179,.094,.068,.035,gold)
 for(const i of [-1,1])box(i*.16,1.277,.179,.124,.343,.059,slate,0,0,0,-i*.38)
 end()
 const faceM=local(martin,0,1.707,0)
 ell(0,.024,-.015,.442,.477,.439,0x423835)
 if(images?.martin){
  const photo=k.stamp('martin-boot',1,(ctx,w,h)=>{
   ctx.filter='grayscale(1) contrast(1.35)';ctx.drawImage(images.martin,0,0,w,h)
  },256)
  k.poster(photo,0,0,.21,.447,.478)
 }
 end()
 const stride=[]
 for(const j of [-1,1]){
  const thigh=local(martin,.14*j,.84,0)
  box(0,-.18,0,.222,.436,.239,slate,17)
  end()
  const leg=local(thigh,0,-.377,0)
  box(0,-.191,0,.202,.406,.211,charcoal)
  box(0,-.367,.063,.229,.147,.364,black)
  end()
  const shoulder=local(martin,.31*j,1.383,0)
  box(0,-.168,0,.186,.38,.22,charcoal)
  end()
  const wrist=local(shoulder,0,-.329,0)
  box(0,-.16,0,.174,.321,.183,charcoal)
  box(0,-.29,0,.17,.066,.187,paper)
  ell(0,-.373,.013,.167,.186,.155,light)
  if(j===-1){
   box(0,-.402,.192,.48,.059,.342,paper,14)
   box(0,-.401,.197,.119,.069,.352,red)
  }
  end();stride.push([thigh,leg,shoulder,wrist,j])
 }
 const wake=[]
 for(const j of [-1,1])for(let i=0;i<9;i++){
  const wave=local(boat,0,0,0)
  box(0,0,0,.25+.18*k.random(),.052,.84+k.random(),0xc1e9e6,12,0,j*.4)
  end();wake.push([wave,j,i])
 }
 moving.push((s,_,u)=>{
  const p=boatPose(s,u),t=s.t
  boat.position.set(p.x,p.y,p.z);boat.rotation.set(0,p.yaw,p.roll,'YXZ')
  const f=ease((u-.172)/.239),land=ease((f-.396)/.604),walk=Math.sin(f*P)
  const arc=Math.sin(3*P*f),step=arc*.475*walk
  martin.visible=u>.123
  martin.position.set(-3.95+f*3.74,1.611-1.533*land-(1-land)*p.y+Math.sin(land*P)*.136+.05*walk*Math.abs(arc),2.89-f*.358)
  martin.rotation.y=1.53-1.12*ease((u-.268)/.124)-3.08*ease((u-.411)/.193)
  faceM.rotation.set(.12*walk,-.296*Math.sin(6.4*u),.057*arc)
  for(const [thigh,leg,shoulder,wrist,j] of stride){
   thigh.rotation.x=step*j-.18*walk;leg.rotation.x=Math.max(0,step*j)*1.16+.071
   shoulder.rotation.x=-step*j-.266;wrist.rotation.x=j===-1?-1.16:-.48
  }
  const wave=ease(u/.058)*(1-ease((u-.236)/.08)),turn=ease((u-.29)/.314)
  driver.rotation.y=-1.4-turn*1.62
  head.rotation.set(.04*Math.sin(t*4),-.22+.16*Math.cos(t*3.1),.113*wave)
  if(face)face(t,-.1,u>.02&&u<.217)
  for(const [a,e,j] of arms){
   a.rotation.z=j*(.13+(j>0?.94*wave:0))
   a.rotation.x=-.29-.14*turn-(j>0?wave*.65:0)
   e.rotation.x=-.64-.527*turn-(j>0?wave*1.58:0)
   e.rotation.z=j>0?wave*(.44+.56*Math.sin(u*88)):0
  }
  for(const [g,j,i] of wake){
   const age=(t*1.61+i*.213)%1
   g.visible=u>.233||s.flags.radio&&t-(s.actionAt?.radio??-10)<5
   g.position.set(j*(1.17+age*3.8),-.52+Math.sin(i+t*4)*.061,4.4+age*10)
   g.scale.setScalar(.13+1.25*Math.sin(age*P))
  }
 })
}


// Eigenes Wasser mit in den Wellenkämmen auslaufenden Druckstrichen und
// unterbrochenen Spiegelungen der gelben Kranbrücke. Der Fluss liegt unter dem Kai.
function river(root,moving){
 const uniforms={clock:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec3 w;uniform float clock;
 void main(){
  vec4 q=modelMatrix*vec4(position,1.);
  q.y+=.086*sin(1.8*q.x+clock*.82)*sin(.7*q.z+clock)+.052*sin(2.95*q.z+clock*1.3);
  w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;
 }`,fragmentShader:`
 varying vec3 w;uniform float clock;
 void main(){
  float a=sin(w.z*3.2+w.x*1.88+clock*1.36),b=sin(w.z*1.1-w.x+clock*.83);
  float facet=floor((a+b)*2.64)/5.;
  float glint=smoothstep(.83,.95,sin((w.z+clock*.66)*10.+a*.89)*.5+.5);
  float shine=step(.79,sin(w.x*1.4+b+clock*.35))*.38+step(.92,sin(w.x*.45+a+clock*.35))*.54;
  float edge=smoothstep(.83,1.,sin(w.z*18.+a*4.));
  vec3 c=mix(vec3(.042,.154,.186),vec3(.22,.42,.44),.52+.45*facet);
  c+=vec3(.79,.82,.72)*shine*glint*.7 + vec3(.139)*edge*glint;
  if(abs(w.x-61.+b)<1.2||abs(w.x-99.+a)<.86)c+=vec3(.64,.34,.06)*(.1+glint*.45);
  gl_FragColor=vec4(c,1.);
 }`})
 const water=new T.Mesh(new T.PlaneGeometry(155,168,117,142),mat)
 water.name='Limmat';water.rotation.x=-R;water.position.set(60,-.662,43);root.add(water)
 moving.push((s,_,u)=>uniforms.clock.value=s.t+u*8)
}
export function harbour(root,k,m,moving,images){
 const {box,wire,cyl,sign,begin,end,flat,halo}=k
 river(root,moving);ferry(k,moving,images)
 box(29.5,-1.17,45,59,2.34,90,steel,4)
 box(80.5,-.24,88.8,31,.46,2.4,steel,6)
 for(const z of [17,41,72]){
  box(62,-.13,z,6,.26,6,steel,7)
  for(const i of [-1,1])box(62,.053,z+i*2.924,6,.126,.129,gold,11)
 }
 // Beide Anschlagpunkte sitzen auf derselben quer fahrenden Laufkatze.
 const loads=m.solids.filter(o=>o.kind==='freight')
 for(const z of [70,79]){
  box(59.5,14.33,z,32,.91,.82,gold,11)
  for(const x of [44,75]){
   box(x,7,z,.78,14,.77,gold,11)
   wire(x,10.72,z,x+(x<60?3:-3),14.12,z,.41,gold,'beam')
  }
 }
 const trolley=begin(71,13.6,73.7)
 box(71,13.84,74.5,3.96,.52,9.6,slate,6)
 for(const a of [-1,1])cyl(71+a*1.25,13.57,73.7,.55,6.4,.55,black,0,R)
 end()
 moving.push(s=>trolley.position.x=71+extraPose(s,loads[0]).dx-pendel(s).dx)
 for(const b of loads){
  const {x,y,z,w,h,d,serial}=b
  const load=begin(x,0,z);load.name='cargo-'+serial
  box(x,y,z,w,h,d,ox,6)
  for(const i of [-1,1]){
   box(x+i*1.25,y,z,.162,h+.04,d+.061,black)
   box(x,y+h*.48*i,z,w+.07,.14,d+.096,0x89532f)
   sign(serial,x,y,z+i*1.535,1.8,1.47,i<0?P:0,black,paper)
   sign('R  /  '+serial,x+i*1.766,y,z,2.12,1.085,i*R,white,black)
   // An beiden Gebinden hängt das Gegenstück der Zollplombe im Frachtbüro.
   const a=x+i*1.793
   wire(a,y+.97,z+.608,a,y+.658,z+.842,.045,steel)
   cyl(a,y+.632,z+.842,.258,.052,.258,red,0,0,0,R)
   sign('ZH',a+i*.028,y+.629,z+.842,.21,.108,i*R,paper,red)
   sign('DRUCKPLATTEN',a,y-.817,z,2.537,.287,i*R,black,gold)
   for(const j of [-1,1])wire(x+1.25*i,h+.471,z,x+1.25*i,h,z+j*1.51,.074,steel)
  }
  box(x,h+.485,z,3.34,.217,.428,gold,11)
  end()
  const ropes=begin(x,13.55,z)
  for(const i of [-1,1])for(const j of [-1,1])wire(x+1.25*i,h+.481,z+j*.07,x+1.25*i,13.55,z+j*.07,.071,black)
  end()
  const length=13.55-h-.481
  moving.push(s=>{
   const {dx,dy,dz}=extraPose(s,b)
   load.position.set(x+dx,dy,z+dz)
   // Scherung bewegt den unteren Seilendpunkt horizontal ohne die
   // Trommel oben vom Träger zu lösen.
   ropes.matrixAutoUpdate=false
   const swing=pendel(s).dx
   ropes.matrix.set(1,-swing/length,0,x+dx-swing,0,1-dy/length,0,13.55,0,-dz/length,1,z,0,0,0,1)
   ropes.matrixWorldNeedsUpdate=true
  })
 }
 sign('K 04    /    DOPPELHUB',63,14.23,46.77,12,.83,0,black,gold)
 for(const j of [-1,1]){
  const turn=begin(53+j*.78,1.22,5)
  cyl(53+j*.78,1.22,5,.76,.57,.76,black,0,0,0,R)
  for(let t=0;t<5;t++)box(53+j*.78,1.22,5,.609,.041,.73,steel,0,t*P/5)
  end();moving.push(s=>turn.rotation.x=-(s.hoist||0)*22)
 }
 // Deutlicher Einstiegssteg, an dem das Boot erst nach dem Funkspruch anlegt.
 for(let i=0;i<6;i++)box(96.44+i*.226,1.51-i*.244,86,.46,.11,2.18,steel,7,0,0,0)
 box(96,1.548,86,1.38,.18,2.18,gold,11)
 return {
  crane(cam,s){
   const q=extraPose(s,loads[0]),x=71+q.dx,z=73.7+q.dz
   lens(cam,[x-6.3,6.2+q.dy*.63,z-11.4],[x,1.87+q.dy,z])
  },
  finale(cam,s,u){
   const b=boatPose(s,u)
   if(u<.21){
    const t=ease(u/.21)
    lens(cam,[b.x-3.64+t*.47,b.y+2.08-t*.15,b.z+2.83-t*.86],[b.x-1.215,b.y+1.43,b.z+1.407])
   }else if(u<.477){
    const t=ease((u-.21)/.267)
    lens(cam,[b.x+1.88-t*1.92,b.y+2.92-t*.418,b.z+5.58-t*.43],[b.x-2.57+2.09*t,b.y+2.44-1.08*t,b.z+2.35])
   }else{
    const t=ease((u-.477)/.523),a=t*1.57
    lens(cam,[b.x+Math.sin(a)*(3+6*t),b.y+3.5+t*11.6,b.z+9.3+5.5*t],[b.x-t*5,b.y+.93+t*1.31,b.z-1.47])
   }
  }
 }
}
