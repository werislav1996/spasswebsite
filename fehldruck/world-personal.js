import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {cameras,patrol,off,cuttings} from './personal.js'

const T=globalThis.THREE,P=Math.PI,R=P/2,wood=0xb08153,green=0x358780,brass=0xe3ac51
// Ein eigener Setzkasten für Türschilder, Warnstreifen und die vier Zeitungsausschnitte.
export function lettering(parent,hoehe=1024){
 const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=hoehe
 const ctx=sheet.getContext('2d'),map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide}),uv=[],xyz=[]
 let row=0,col=0
 function label(text,x,y,z,w,h,yaw=0,bg='#122726',fg='#eee7d6',tilt=0){
  const clip=Array.isArray(text),W=320,H=clip?256:80
  if(clip&&col){row+=80;col=0}
  const a=col*336,b=row
  ctx.save();ctx.translate(a,b);ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
  if(clip){
   ctx.fillStyle='#b72124';ctx.fillRect(9,8,W-18,7)
   ctx.font='900 22px Georgia';ctx.fillText('MORGENROT   /   '+text[1],160,33,300)
   ctx.fillStyle=fg;ctx.font='900 32px Block';ctx.fillText(text[2].toUpperCase(),160,70,296)
   ctx.fillRect(10,91,300,3);ctx.textAlign='left';ctx.font='14px Georgia'
   const words=text[3].split(' ')
   for(let i=0;i<16;i++){
    let line=words.shift()||''
    while(words.length&&ctx.measureText(line+' '+words[0]).width<142)line+=' '+words.shift()
    ctx.fillText(line,10+152*(i>>3),108+18*(i%8),145)
   }
  }else{
   ctx.font='900 62px Block';ctx.fillText(text,W/2,42,W-26)
  }
  ctx.restore()
  const q=new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,0,'YXZ'))
  for(const [i,j] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){
   const v=new T.Vector3((i-.5)*w,(j-.5)*h,0).applyQuaternion(q)
   xyz.push(x+v.x,y+v.y,z+v.z);uv.push((a+2+(W-4)*i)/1024,1-(b+2+(H-4)*(1-j))/hoehe)
  }
  if(++col===3){row+=H;col=0}
  return [a,b]
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  parent.add(new T.Mesh(geo,mat))
 }
 return {label,finish}
}
export function staffWing(k,moving,scene){
 const {box,cyl,ell,halo,wire,flat,shade,begin,end}=k
 const root=new T.Group();scene.add(root);root.name='Personal · Nachtdienst'
 const {label,finish}=lettering(root)
 box(107.5,-.13,56,15,.26,20,0x767674,5)
 box(107.5,3.62,56,15,.24,20,slate,6)
 for(const x of [100.52,103.58])flat(x,.012,56,.094,19.74,brass)
 for(const z of [48,52,56,60,64]){
  for(const x of [101.86,102.14])flat(x,.015,z,.094,.39,brass,0,x<102?.72:-.72)
 }
 for(const [j,room,z] of [[1,'WERKSTATT',49],[2,'WASCHRAUM',53],[3,'PAUSE',57.4],[4,'LOHNBÜRO',62.6]]){
  const col=[0,brass,green,red,ox][j]
  for(const side of [-1,1])box(104,1.18,z+side*.93,.27,2.36,.11,col)
  box(104,2.395,z,.29,.12,1.96,col)
  label('0'+j+'  '+room,103.784,2.79,z,2.18,.47,-R)
  label('0'+j,103.86,1.68,z-1.34,.48,.38,-R,'#be2523')
  for(const x of [102.17,107.1,112.3]){
   const len=x<103?1.93:2.91
   box(x,3.246,z,len,.15,.52,black)
   for(const d of [-.13,.13])box(x,3.14,z+d,len-.17,.082,.094,white,12)
   for(const d of [-.35,.35])wire(x+len*d,3.31,z,x+len*d,3.53,z,.036,black)
  }
 }
 for(const z of [52.89,61.68])label('PERSONAL   →',99.767,2.96,z,2.88,.48,-R,'#96272a')
 label('STRASSE    ↓',102.26,2.98,65.786,2.42,.39,P,'#176858')
 label('SICHERUNG',100.29,1.94,50,1.1,.24,R,'#b32620')
 box(100.29,1.36,50,.21,.81,.67,charcoal);box(100.41,1.36,50,.035,.7,.58,light)
 for(let i=0;i<3;i++)box(100.45,1.36,49.81+i*.19,.066,.43,.13,black)
 const sw=begin(100.51,1.36,50);box(100.51,1.46,50,.14,.128,.54,red);end()
 box(104.16,1.33,59.37,.073,.26,.166,white)
 // Spinde, gelochte Türen und Schichtkarten.
 function lockers(x,z,n,right){
  const dir=right?1:-1
  for(let i=0;i<n;i++){
   const zz=z+i*.812
   box(x,1.095,zz,.78,2.19,.8,black)
   box(x+.398*dir,1.135,zz,.049,2.034,.757,i%3?green:petrol,6)
   for(let j=0;j<5;j++)box(x+.427*dir,1.67+j*.049,zz,.02,.018,.48,black)
   box(x+.44*dir,1.12,zz-.19,.06,.24,.065,steel)
   box(x+.44*dir,1.55,zz,.02,.12,.261,paper)
   cyl(x+.48*dir,1.13,zz-.19,.066,.085,.066,brass,0,0,0,R)
  }
 }
 lockers(100.65,55.73,4,true);lockers(114.28,47.91,4,false)
 function table(x,z,w,h,d,top=wood){
  box(x,h-.06,z,w,.12,d,top,17)
  for(const ax of [-1,1])for(const az of [-1,1])box(x+ax*(w/2-.14),h*.477,z+az*(d/2-.14),.096,h*.94,.096,charcoal)
  shade(x,.003,z,w+.6,d+.42)
 }
 table(110.3,47.02,7.4,.94,1.1)
 box(110.3,1.89,46.265,7.37,1.55,.087,0x4c5756,7)
 for(let j=0;j<12;j++){
  const x=106.27+j*.43,y=1.89+.13*Math.cos(j)
  wire(x,y-.23,46.43,x+.083,y+.23,46.43,.061,j%3?steel:brass)
  if(j%3)halo(x+.087,y+.27,46.43,.2,.21,.18,light)
  else box(x+.09,y+.2,46.43,.34,.095,.11,black)
  box(x,y-.216,46.43,.105,.19,.103,j%2?red:black,0,0,0,-.15)
 }
 for(let j=0;j<6;j++){
  const x=108.48+.31*j
  cyl(x,1.082,47.26,.226,.27,.226,j%3===1?red:green)
  cyl(x,1.228,47.26,.237,.026,.237,steel)
 }
 box(112,1.26,47.08,1.32,.63,.68,slate,6)
 for(const x of [111.69,112.24])halo(x,1.3,47.443,.339,.339,.17,charcoal)
 label('380 V',112.12,2.12,46.32,1.22,.44,0,'#e8b642','#171717')
 cyl(105.12,1.06,50.71,.29,.68,.29,red);ell(105.12,1.41,50.71,.29,.21,.29,red)
 box(105.12,1.56,50.71,.33,.09,.09,black)
 wire(105.24,1.5,50.61,105.47,1.16,50.61,.048,black)
 label('LÖSCHER',105.2,1.96,50.85,1.09,.28,P,'#a82123')
 const flames=begin(112,1,47.18)
 for(let j=0;j<11;j++){
  const x=111.45+.107*j,z=47.27+.108*Math.cos(j*3),h=.54+Math.abs(Math.cos(1.79*j))
  ell(x,1.13+h/2,z,.32,h,.31,j%2?0xff5723:0xffac23,12,0,0,.28*Math.sin(j))
  ell(x,1.25+h*.22,z+.12,.21,h*.58,.23,0xffed9e,12)
 }
 end()
 // Zwei Kabinen, Waschbecken mit Siphons und ein gesprungener Spiegel.
 flat(109.46,.014,53,10.73,3.73,0x95b3a9,5)
 for(let j=0;j<26;j++)flat(104.27+j*.402,.017,53,.018,3.73,slate)
 for(let j=0;j<10;j++)flat(109.46,.018,51.19+j*.4,10.72,.018,slate)
 for(const z of [51.99,53.99]){
  box(114.52,.823,z,.4,.756,.69,white)
  box(114.54,1.205,z,.449,.056,.74,light)
  ell(114.025,.42,z,.88,.47,.59,white);ell(114.025,.645,z,.65,.037,.427,slate)
  halo(114.025,.688,z,.786,.527,.59,light,0,R)
  cyl(114.08,.236,z,.396,.399,.41,white)
  cyl(113.45,.93,z+.77,.18,.2,.18,paper,0,R)
 }
 box(107.38,.84,51.65,4.2,.105,.86,light,6)
 for(const x of [106.14,108.62]){
  box(x,1.766,51.165,1.45,1.28,.094,steel)
  box(x,1.766,51.228,1.36,1.19,.032,0x80a9a8,8)
  ell(x,.862,51.68,1.32,.392,.68,white);ell(x,1.017,51.68,1.017,.095,.513,slate)
  wire(x,.944,51.36,x,1.222,51.36,.062,charcoal)
  wire(x,1.222,51.36,x,1.222,51.63,.062,steel)
  wire(x,.85,51.69,x,.424,51.69,.108,steel);wire(x,.42,51.69,x,.42,51.18,.108,steel)
 }
 for(const [x,y] of [[-.48,2.26],[.067,1.32],[.53,1.62]])wire(106.02,1.85,51.268,106.14+x,y,51.268,.016,white)
 // Kaffeemaschine, Tassen und schmale Sitzbänke.
 table(109.9,58.04,3.92,.82,1.19)
 for(const z of [56.91,59.19])table(109.87,z,3.39,.475,.36,green)
 for(const [x,z] of [[108.53,58.33],[111.29,57.76],[110.78,58.29]]){
  cyl(x,.936,z,.177,.23,.177,x<109?red:paper)
  cyl(x,1.05,z,.142,.007,.142,0x45220f)
  halo(x+.096,.953,z,.147,.157,.12,light)
 }
 box(114.13,1.03,57.7,1.14,2.06,3.4,slate,6)
 box(113.53,1.06,58.56,.12,1.93,1.61,light,3)
 box(113.42,1.18,57.99,.08,.61,.067,black)
 box(113.53,1.26,56.84,.12,1.48,1.62,red)
 box(113.43,1.15,56.84,.11,.6,1.18,black)
 for(let j=0;j<5;j++)box(113.416,1.6,56.45+j*.203,.087,.099,.14,j%2?brass:paper)
 label('KAFFEE  1.–',113.415,1.86,56.84,1.49,.25,-R,'#ad1f1a')
 label('TOUR 17',109.32,1.81,59.869,2.67,.7,P,'#c2ac79','#1b2328')
 // Lohnbüro mit Hängeregistern, Konten und Röhrenmonitor.
 table(109.63,64.31,4,.92,1.26)
 for(let j=0;j<5;j++)for(let n=0;n<4;n++){
  const y=.328+.56*n,z=61.19+j*.915
  box(114.07,y,z,1.063,.55,.903,j%2?slate:petrol,6)
  box(113.48,y-.057,z,.104,.038,.34,steel)
  box(113.527,y+.093,z,.04,.105,.277,paper)
 }
 for(let j=0;j<9;j++)box(108.14,1.02+.024*j,64.6,.48,.032,.51,j%2?paper:light,0,0,j*.049)
 box(109.98,1.36,64.48,1.18,.91,.64,black)
 box(109.98,1.4,64.137,1.096,.8,.052,steel)
 box(110.03,.965,63.91,.84,.079,.3,black)
 for(let j=0;j<9;j++)box(109.714+.08*j,1.013,63.91,.053,.016,.16,light)
 label('KONTROLLE · 02',109.96,2.12,65.765,2.93,.492,P)
 label('LOHN   /   03',112.38,2.15,65.765,1.23,.41,P,'#ae2424')
 for(const [id,data] of Object.entries(cuttings)){
  const [x,y,z]=data[4],wall=id==='farbe'
  label(data,x,y,z,.58,.435,wall?0:P,'#eee1bf','#121516',wall?0:-R)
  box(x-.192,y+(wall?.19:.007),z+(wall?.022:.16),.039,.046,.041,red)
 }
 finish()
 const ribbons=[]
 for(let i=0;i<8;i++){
  const x=i<5?110.5+.41*i:101.04+.64*(i-5),z=i<5?60.33:55.76,y=3.31
  const obj=begin(x,y,z)
  if(i<5){
   box(x,y-1.199,z,.436,2.41,.045,i%2?petrol:green,6,0,i%2?.19:-.19)
   box(x,y-2.32,z,.439,.128,.052,brass)
  }else if(i===5){
   for(let n=0;n<14;n++){
    const u=n/14,v=(n+1)/14
    wire(x+1.82*u,y-.66*Math.sin(u*P),z,x+1.82*v,y-.66*Math.sin(v*P),z,.048,black)
   }
  }else box(x,y-.56,z,.297,1.19,.023,paper,17)
  end();ribbons.push(obj)
 }
 moving.push((s,dt,phase,o)=>{
  sw.rotation.x=s.flags.staffDark?P:0
  flames.visible=!!s.flags.staffFire
  flames.scale.y=o.flash?.9:.85+.17*Math.sin(s.t*17)+.088*Math.cos(s.t*23)
  ribbons.forEach((v,i)=>{v.rotation.x=o.motion?0:(i===5?.041:i<5?.079:.22)*Math.sin(s.t*2.1+i*.67)})
 })
 return surveillance(k,root,moving)
}

function surveillance(k,root,moving){
 const feeds=cameras.map(([x,y,z],n)=>{
  const arm=k.begin(x,y,z)
  k.box(x,y,z,.398,.243,.561,light,6)
  k.box(x,y,z-.31,.334,.198,.077,black)
  k.cyl(x,y,z-.387,.171,.113,.171,steel,0,R)
  k.ell(x,y,z-.467,.132,.132,.075,0x1c929b,12)
  k.end()
  const positions=new Float32Array([0,0,0, -1,-1,-1, 1,-1,-1])
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(positions,3))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,opacity:.094,color:0xffb541,side:T.DoubleSide,depthWrite:false}))
  root.add(mesh)
  const footprint=new T.Mesh(new T.CircleGeometry(1,22,-.31,.62),new T.MeshBasicMaterial({transparent:true,opacity:.127,color:0xffd864,side:T.DoubleSide,depthWrite:false}))
  root.add(footprint)
  return {arm,mesh,footprint}
 })
 const target=new T.WebGLRenderTarget(320,224,{depthBuffer:true})
 const uniforms={feed:{value:target.texture},run:{value:1},t:{value:0}}
 const screen=new T.Mesh(new T.PlaneGeometry(1,.68),new T.ShaderMaterial({
  uniforms,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D feed;uniform float run,t;
   void main(){
    float noise=fract(sin(dot(floor(v*vec2(320.,224.)),vec2(27.17,118.6))+floor(t*17.))*141.7);
    float light=dot(texture2D(feed,v).rgb,vec3(.27,.59,.14));
    vec3 c=vec3(.64,1.,.86)*(.07+sqrt(max(light,0.))+.049*noise);
    c*=.88+.12*cos(v.y*714.);
    c*=1.15-.81*dot(v-.5,v-.5);
    if(v.x<.083&&v.x>.056&&v.y>.87&&v.y<.914)c=vec3(.86,.11,.09);
    if(run<.5)c=vec3(.026+.077*noise);
    gl_FragColor=vec4(c,1.);
   }`
 }))
 screen.rotation.y=P;screen.position.set(109.98,1.4,64.092)
 root.add(screen)
 const cam=new T.PerspectiveCamera(64,320/224,.065,49)
 let due=-1,last=null
 moving.push(s=>{
  const active=!off(s)&&!s.duel&&!s.practice
  uniforms.run.value=Number(active);uniforms.t.value=s.t
  feeds.forEach(({arm,mesh,footprint},n)=>{
   const q=patrol(s,n)
   arm.rotation.set(-.33,-q.a,0,'YXZ')
   mesh.visible=footprint.visible=active
   if(!active)return
   const pos=mesh.geometry.attributes.position
   pos.setXYZ(0,q.x,q.y,q.z)
   for(let i=0;i<2;i++){
    const a=q.a+(i?-.31:.31)
    pos.setXYZ(1+i,q.x+q.reach*Math.sin(a),.054,q.z-q.reach*Math.cos(a))
   }
   pos.needsUpdate=true;mesh.geometry.computeBoundingSphere()
   footprint.scale.setScalar(q.reach)
   footprint.rotation.set(-R,-q.a,0,'YXZ');footprint.rotation.z=R
   footprint.position.set(q.x,.037,q.z)
  })
 })
 function refresh(renderer,scene,s,options){
  if(s.op||!uniforms.run.value||s.p.x<103.4||s.p.z<59.7||s.p.z>65.98)return
  if(last===s&&s.t<due&&due-s.t<.36)return
  last=s;due=s.t+(options.low?.29:.12)
  const q=patrol(s,Math.floor(s.t/5)%feeds.length)
  cam.position.set(q.x+q.dx*.51,q.y-.16,q.z+q.dz*.51)
  cam.lookAt(q.x+q.dx*q.reach*.48,.94,q.z+q.dz*q.reach*.48)
  const old=renderer.getRenderTarget()
  screen.visible=false
  try{renderer.setRenderTarget(target);renderer.render(scene,cam)}
  finally{renderer.setRenderTarget(old);screen.visible=true}
 }
 refresh.dispose=()=>target.dispose()
 return refresh
}
