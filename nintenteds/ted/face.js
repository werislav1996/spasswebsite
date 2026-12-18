import {V,grid,mesh,curve,hairs,rng,clamp,abs,sin,cos,sqrt,exp,max,min,PI} from './fur.js';
import {markings} from './coat-field.js';
const T=THREE, sq=x=>x*x;
const bump=(x,y,a,b)=>exp(-sq(x/a)-sq(y/b));
function radius(y){
  return .166*max(0,1-sq((y-.003)/.151))**.47*(1+.057*bump(y+.05,0,.044,1)+.037*bump(y+.089,0,.027,1));
}
// Model the bridge, inset orbits, cheeks, whisker pads and chin on one continuous skull.
function relief(x,y){
  const u=abs(x);
  return .026*bump(x,y+.037,.029,.041)+.044*bump(u-.031,y+.071,.038,.035)
    +.054*bump(x,y+.11,.069,.032)+.016*bump(u-.112,y+.044,.05,.048)
    -.016*bump(u-.066,y-.014,.039,.028)+.011*bump(u-.063,y-.043-.11*u,.049,.022)
    +.009*bump(x,y-.075,.081,.045)-.004*bump(u-.06,y+.081,.024,.012);
}
function front(x,y){
  return .142*sqrt(max(0,1-sq((y-.003)/.151)))*sqrt(max(0,1-sq(x/max(.001,radius(y)))))+relief(x,y);
}
function skull(u,v){
  const phi=(u-.5)*2*PI,y=.003-.151*cos(PI*v),x=radius(y)*sin(phi),a=abs(x);
  const z=.142*sin(PI*v)*cos(phi)+relief(x,y)*clamp(cos(phi)*3);
  const spot=clamp(cos(phi)*2);
  let l=.92+.11*sin(v*PI)+spot*(1.98*bump(a-.039,y+.074,.048,.03)+1.52*bump(x,y+.116,.059,.024)
    +.61*bump(a-.111,y+.044,.045,.041)-.68*bump(a-.064,y-.016,.044,.027)
    +.72*bump(a-.066,y-.026-.21*a,.04,.012)-.39*bump(a-.098,y+.003,.038,.01)
    -.33*bump(a-.031,y+.024,.011,.045)+.58*bump(x,y+.026,.019,.033)
    -.29*bump(a-.106,y+.081-.12*a,.032,.006)+.27*bump(a-.111,y+.091-.13*a,.042,.008)
    -.53*bump(a-.041,y+.099,.033,.008)-.32*bump(a-.067,y+.096,.035,.012)
    -.31*bump(a-.022-.09*y,y-.083,.011,.061)+.19*bump(x,y-.053,.019,.056)
    -.22*bump(a-.049-.13*y,y-.09,.009,.044)-.12*bump(x,y-.107,.016,.03));
  if(z>0 && y<-.04 && y>-.111) {
    for(let k=0;k<3;k++){
      const d=y+.062+.0118*k+.187*(a-.03)+.0009*sin(a*81+k*.7)+(x>0?.001:0);
      l*=1-.76*bump(a-.054,d,.034,.0044);
      l+=.34*bump(a-.052,d+.005,.032,.004);
    }
  }
  if(z>0)l*=markings(x,y);
  return [x,y,z,max(.16,l)];
}
const irisVertex=`
varying vec2 st;
void main(){ st=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const irisFragment=`
uniform float openEye,side,pupil,light;
uniform vec2 gaze;
varying vec2 st;
void main(){
  float x=st.x*side,y=st.y-.126*x;
  float lid=pow(max(.0,1.-x*x),.69);
  float mid=(-.175*(1.-openEye)-.061)*lid-.066*lid*openEye+.018*x*lid;
  float edge=abs(y-mid)-lid*(openEye*.644)+.064*max(0.,-x)*openEye;
  float d=length(vec2(st.x,st.y*1.05)-gaze);
  if(edge>.085 || abs(x)>.99) discard;
  vec2 v=vec2(st.x,st.y*1.05)-gaze;
  float a=atan(v.y,v.x);
  float f=.06*sin(a*83.+d*5.)+.035*sin(a*149.-d*11.)+.02*sin(a*216.);
  vec3 amber=mix(vec3(.29,.094,.012),vec3(.92,.557,.121),smoothstep(.19,.64,d));
  amber+=f; amber*=.83-.46*y;
  amber*=1.-.49*smoothstep(.08,.49,y+.09*abs(x));
  amber=mix(amber,vec3(.078,.046,.027),smoothstep(.69,.89,d));
  amber*=.52+.48*light;
  vec3 c=mix(vec3(.008,.007,.012),amber,smoothstep(.97,1.04,length(v/vec2(pupil,.71))));
  c+=vec3(.12,.145,.17)*smoothstep(.05,.65,st.y);
  c+=vec3(1.1)*(1.-smoothstep(.065,.093,length(v-vec2(-.205,.225))));
  c+=vec3(.7)*(1.-smoothstep(.025,.042,length(v-vec2(-.06,.335))));
  c+=vec3(.21)*(1.-smoothstep(.03,.052,length(v-vec2(.37,-.26))));
  c=mix(c,vec3(.021,.016,.02),smoothstep(-.055,.012,edge));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
function makeEye(parent,s){
  const mat=new T.ShaderMaterial({vertexShader:irisVertex,fragmentShader:irisFragment,
    uniforms:{openEye:{value:1},pupil:{value:.32},side:{value:s},gaze:{value:new T.Vector2()},light:{value:1}},side:T.DoubleSide});
  const geo=grid(32,26,(u,v)=>{
    const a=u*2-1,b=v*2-1,x=.064*s+a*.031,y=.015+b*.029;
    return [x,y,front(x,y)+.0013+.012*max(0,(1-a*a)*(1-b*b))];
  });
  const e=mesh(parent,geo,mat,0,0,0,'forehead');
  // Blend lids down over the cornea and flatten the closed-eye contour.
  const base=geo.attributes.position;
  const shut=base.clone();
  for(let i=0;i<base.count;i++)shut.setZ(i,front(base.getX(i),base.getY(i))+.0016);
  geo.morphAttributes.position=[shut]; e.updateMorphTargets();
  mat.vertexShader=mat.vertexShader.replace('varying vec2 st;','varying vec2 st;\n#include <morphtarget_pars_vertex>\n')
    .replace('gl_Position=', 'vec3 transformed=position;\n#include <morphtarget_vertex>\n gl_Position=')
    .replace('vec4(position,','vec4(transformed,');
  return (open,gaze,pupil,light)=>{
    mat.uniforms.openEye.value=open;mat.uniforms.gaze.value.copy(gaze);
    mat.uniforms.pupil.value=pupil;mat.uniforms.light.value=light;e.morphTargetInfluences[0]=1-open;
  };
}
function makeEar(head,s,fur){
  const pivot=new T.Group();head.add(pivot);pivot.position.set(s*.101,.089,-.007);
  const geo=grid(44,28,(u,v)=>{
    const a=2*PI*u,b=1-v,h=(s>0?.098:.09)*v,flank=sin(a),facing=cos(a);
    const w=.073*b**.405*(1-.145*v);
    const x=s*(.059*v+.003*sin(PI*v)-.03*b**5)+flank*w;
    const y=h-.032*b*abs(flank)-.01*b**5,z=.049*facing*b**.46-.041*max(0,facing)**2*sin(PI*v)**.46;
    const k=clamp((facing-.57)*4)*sin(PI*v)**.43;
    return [x,y,z,[1.14-.72*k,1.15-.9*k,1.16-.9*k]];
  });
  const ear=mesh(pivot,geo,fur,0,0,0,'ear'); ear.castShadow=true;
  const r=rng(s+321),p=[];
  for(let i=0;i<113;i++){
    const v=r()*.79,x=(r()>.5?-1:1)*(.037+.014*r())*(1-v)**.56+s*.051*v;
    const y=.084*v-.013,z=(.025+r()*.012)*(1-v)**.6;
    p.push(x,y,z,x+.00075,y,z,x*(.76+.19*r()),y+r()*.016+.003,z+r()*.012);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  mesh(pivot,g,new T.MeshBasicMaterial({color:0x978c87,side:T.DoubleSide}));
  return pivot;
}
function whisker(group,start,s,length,angle,mat,r){
  // Taper from the follicle, arch forwards, then yield to gravity.
  const [x,y,z]=start,root=.00035+r()*.00024,reach=length-s*x;
  const g=grid(5,15,(u,v)=>{
    const a=u*2*PI,thickness=root*(1-v*v)*(.9+.1*cos(v*PI));
    return [x+s*reach*v,y+angle*v+.043*v*(1-v)-.022*v*v+thickness*cos(a),
      z+.078*v*(1-v)-.048*v**3+thickness*sin(a)];
  });
  mesh(group,g,mat);
}
export function createHead(parent,fur) {
  const head=new T.Group();parent.add(head);
  head.scale.set(.89,.938,.925);
  const skullMesh=mesh(head,grid(192,146,skull),fur,0,0,0,'head');skullMesh.castShadow=true;
  const fuzz=hairs(head,skullMesh,11600,.0067,449);
  const dark=new T.MeshStandardMaterial({color:0x342e33,roughness:.52,side:T.DoubleSide});
  const pink=new T.MeshStandardMaterial({color:0xb36671,side:T.DoubleSide});
  const nose=mesh(head,grid(44,20,(u,v)=>{
    const a=u*PI*2,w=.0285*(.09+.91*v**.66)*sin(v*PI)**.28;
    return [w*sin(a),-.067+.029*v+.003*sin(a)**2,.17+.018*cos(a)*sin(v*PI)**.5];
  }),dark,0,0,0,'head');
  const line=new T.MeshBasicMaterial({color:0x31252a});
  const jaw=new T.Group();head.add(jaw);jaw.position.set(0,-.079,.168);
  const mouth=mesh(jaw,grid(28,16,(u,v)=>[(u-.5)*.062,(-.002-.052*v)*sin(u*PI)**.65,.006+.009*sin(PI*u)-.017*v]),new T.MeshBasicMaterial({color:0x3d2026,side:T.DoubleSide}));
  const tongue=mesh(jaw,grid(18,18,(u,v)=>[(u-.5)*.029*(1-.34*v),-.033*v+.006*sin(u*PI),.012+.026*v-.004*cos(PI*2*u)]),pink);
  const philtrum=curve(head,[[0,-.063,front(0,-.063)+.001],[.0004,-.071,front(0,-.071)+.001],[0,-.079,front(0,-.079)+.001]],.0015,line);
  const whiskers=new T.Group();head.add(whiskers);
  const wm=new T.MeshBasicMaterial({color:0xf1e9db,transparent:true,opacity:.70,side:T.DoubleSide});
  const ear=[],eye=[],lips=[];
  const flecks=new T.MeshStandardMaterial({color:0x443f44,roughness:1});
  for(const s of [-1,1]){
    ear.push(makeEar(head,s,fur));eye.push(makeEye(head,s));
    curve(nose,[[s*.020,-.044,.176],[s*.015,-.046,.184],[s*.009,-.051,.187]],.0024,line);
    const lip=[[0,-.078],[.008,-.085],[.017,-.089],[.026,-.091]].map(([x,y])=>[s*x,y,front(x,y)+.001]);
    lips.push(curve(head,lip,.00082,line));
    const r=rng(55+s);
    // Three broken rows of darker follicle fur can be seen particularly
    // clearly in portraits 15 and 19. Follow the contour on both cheeks.
    const dots=[],shade=[];
    for(let row=0;row<3;row++)for(let j=0;j<140;j++){
      const u=r(),x=.022+u*.067,y=-.063-.0118*row-.012*u+.005*(r()-.5)+.0013*sin(6*u+row);
      const z=front(x,y)+.0018;
      const len=.002+r()*.005,c=.047+.057*r()+.07*Math.abs(2*u-1);
      dots.push(s*x,y,z,s*x,y-.0017,z,s*(x+len),y-.0009,z+.002);
      for(let k=0;k<3;k++)shade.push(c,c*.98,c*1.1);
    }
    const roots=new T.BufferGeometry();
    roots.setAttribute('position',new T.Float32BufferAttribute(dots,3));
    roots.setAttribute('color',new T.Float32BufferAttribute(shade,3));
    mesh(head,roots,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    for(let i=0;i<12;i++){
      const x=.023+Math.floor(i/3)*.014+r()*.005,y=-.062-(i%3)*.0118-.187*(x-.03)+r()*.002,z=front(x,y);
      const angle=(r()-.76)*.11;
      const pore=mesh(head,grid(6,5,(u,v)=>{
        const a=u*PI*2;
        return [.00165*cos(a)*sin(v*PI),.001*sin(a)*sin(v*PI),.0014*cos(v*PI)];
      }),flecks,s*x,y,z+.0002);
      pore.rotation.z=s*.14;
      whisker(whiskers,[s*x,y,z],s,.195+r()*.056,angle,wm,r);
    }
    for(let i=0;i<3;i++) curve(whiskers,[[s*.074,.054,.112],[s*(.10+i*.01),.092,.134],[s*(.116+i*.018),.126-i*.01,.145]],.00032,wm);
  }
  return {head,fuzz,update(p){
    const {t,open,gaze,pupil,light,ears,meow,lick,sniff,sleep}=p;
    eye.forEach(fn=>fn(open,gaze,pupil,light));
    ear.forEach((e,i)=>{
      const s=i*2-1, flick=max(0,sin(t*(.94+i*.184)+i*4))**52*sin(t*21)*.28;
      e.rotation.set(.04+sleep*.14-ears*.13+flick+.58*p.foldEar[i],-s*(.18+sin(t*1.28+i)*.074+flick+(i===0?p.earTurn:0)),s*(.08*ears-.16*sleep+flick-.047*i+.42*p.foldEar[i]));
    });
    whiskers.rotation.x=.018*sin(t*2.5)-ears*.07;
    nose.position.y=sniff*.0026*sin(t*19);philtrum.scale.y=1+sniff*.018*sin(t*19);
    mouth.visible=meow>.03;mouth.scale.y=meow;mouth.position.y=0;mouth.position.z=.001;
    lips.forEach(lip=>lip.visible=meow<.14);
    tongue.visible=lick>.04||meow>.62;tongue.scale.y=.2+lick+meow*.34;tongue.position.y=-meow*.024;tongue.position.z=-.001-.011*meow;
    tongue.rotation.x=-lick*.36+lick*(p.noseLick?-.91:0);
  }};
}
