import {V,grid,mesh,curve,hairs,rng,clamp,abs,sin,cos,sqrt,exp,max,min,PI} from './fur.js';
import {muzzle} from './muzzle.js';
import {markings} from './coat-field.js';
const T=THREE, sq=x=>x*x;
const bump=(x,y,a,b)=>exp(-sq(x/a)-sq(y/b));
function radius(y){
  // On 05 and 15 the temples taper above the eyes, then the jaw widens
  // below the cheekbone. The crown is low and nearly level between the ears.
  const r=max(0,1-sq((y-.003)/.151));
  return .164*r**(y>0?.404:.456)*(1-.093*bump(y-.077,0,.052,1)
    +.027*bump(y+.024,0,.036,1)+.138*bump(y+.089,0,.035,1)-.034*bump(y+.054,0,.019,1));
}
// Model the bridge, inset orbits, cheeks, whisker pads and chin on one continuous skull.
function relief(x,y){
  const u=abs(x);
  let z=.031*bump(x,y+.036,.026,.042)+.048*bump(u-.035,y+.075,.036,.032)
    +.054*bump(x,y+.114,.071,.03)+.021*bump(u-.108,y+.035,.05,.041)
    -.014*bump(u-.064,y-.012,.041,.028)+.012*bump(u-.065,y-.035-.117*u,.052,.017)
    +.009*bump(x,y-.069,.079,.048)-.007*bump(u-.07,y+.081,.025,.017)
    -.0046*bump(x,y+.076,.006,.012)-.004*bump(x,y+.098,.027,.008);
  for(let k=0;k<3;k++){
    const d=y+.066+.0118*k+.205*(u-.036)-.0015*sin(78*u+.6*k);
    z+=.00162*bump(u-.052,d+.005,.036,.0051)-.00155*bump(u-.05,d,.037,.004);
  }
  return z;
}
function front(x,y){
  return .142*sqrt(max(0,1-sq((y-.003)/.151)))*sqrt(max(0,1-sq(x/max(.001,radius(y)))))+relief(x,y);
}
function skull(u,v){
  const phi=(u-.5)*2*PI,y=.003-.151*cos(PI*v),x=radius(y)*sin(phi),a=abs(x);
  const z=.142*sin(PI*v)*cos(phi)+relief(x,y)*clamp(cos(phi)*3);
  const spot=clamp(cos(phi)*2);
  let l=.92+.11*sin(v*PI)+spot*(2.76*bump(a-.042,y+.075,.053,.035)+2.07*bump(x,y+.116,.059,.024)
    +.78*bump(a-.109,y+.05,.049,.046)-.68*bump(a-.064,y-.016,.044,.027)
    +.72*bump(a-.066,y-.026-.21*a,.04,.012)-.39*bump(a-.098,y+.003,.038,.01)
    -.33*bump(a-.031,y+.024,.011,.045)+.58*bump(x,y+.026,.019,.033)
    -.29*bump(a-.106,y+.081-.12*a,.032,.006)+.27*bump(a-.111,y+.091-.13*a,.042,.008)
    -.53*bump(a-.041,y+.099,.033,.008)-.32*bump(a-.067,y+.096,.035,.012)
    -.31*bump(a-.022-.09*y,y-.083,.011,.061)+.19*bump(x,y-.053,.019,.056)
    -.22*bump(a-.049-.13*y,y-.09,.009,.044)-.12*bump(x,y-.107,.016,.03));
  if(z>0){
    l*=1-.59*bump(a-.039,y+.012,.011,.025)-.37*bump(a-.064,y-.01,.047,.034)
      +.45*bump(a-.069,y-.034-.126*a,.049,.009)-.52*bump(x,y+.043,.023,.016)
      -.55*bump(x,y+.098,.031,.008)+.37*bump(x,y+.116,.046,.012)
      -.57*bump(a-.106,y+.058-.23*(a-.105),.044,.006)
      +.5*bump(a-.108,y+.065-.23*(a-.105),.04,.006);
  }
  if(z>0 && y<-.04 && y>-.111) {
    for(let k=0;k<3;k++){
      const d=y+.066+.0118*k+.205*(a-.036)-.0015*sin(a*78+k*.6)+(x>0?.001:0);
      l*=1-.81*bump(a-.052,d,.038,.0046);
      l+=.42*bump(a-.052,d+.005,.034,.0038);
    }
  }
  if(z>0)l*=Math.pow(markings(x,y),1.18);
  return [x,y-.019*clamp(y/.125)**2,z,max(.09,l)];
}
const irisVertex=`
varying vec2 st;
void main(){ st=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const irisFragment=`
uniform float openEye,side,pupil,light;
uniform vec2 gaze;
varying vec2 st;
void main(){
  float x=st.x*side, y=st.y-.085*x;
  float H=pow(max(0.,1.-x*x),.63);
  // The upper lid sweeps down over the iris. The lower rim hardly moves.
  float shut=(-.228+.046*x)*H;
  float upper=shut+H*openEye*(.748+.024*x);
  float lower=shut-H*openEye*(.566-.075*x)+.162*max(0.,-x)*openEye;
  float gap=max(y-upper,lower-y);
  float under=y<lower?1.:0.;
  float band=.083+.02*under+.024*max(0.,-x);
  if(gap>band||abs(x)>.979)discard;
  vec2 v=vec2(st.x,st.y*1.025)-gaze;
  float a=atan(v.y,v.x);
  float d=length(v);
  float spoke=sin(a*51.+sin(a*11.)*2.6+d*1.9)*.044
    +sin(a*121.+3.2*sin(7.*d+a*4.))*.035+.025*sin(a*191.-d*6.);
  float speck=fract(sin(dot(floor(v*71.),vec2(12.9898,78.233)))*43758.5453);
  vec3 iris=mix(vec3(.245,.088,.016),vec3(.738,.39,.084),smoothstep(.22,.62,d));
  iris+=vec3(.103,.093,.035)*smoothstep(.34,.76,d);
  iris+=spoke+(.038-.074*speck);
  iris=mix(iris,vec3(.106,.06,.025),smoothstep(.68,.905,d));
  // Catchlight and a second faint reflection on the moist cornea.
  float p=length(vec2(v.x/max(.09,pupil*.87), (v.y-.054)/(.565+.25*pupil)));
  vec3 c=mix(vec3(.007,.006,.008),iris,smoothstep(.96,1.04,p));
  float shadow=smoothstep(0.,.52,upper-y);
  c*=mix(.225,1.015,shadow)*(.112+.91*light)*(.85+.17*openEye);
  c+=vec3(.038,.047,.057)*smoothstep(-.08,.43,st.y);
  vec2 catchlight=v-vec2(-.21,.177);
  c+=vec3(.86,.91,.97)*(1.-smoothstep(.035,.092,length(catchlight*vec2(1.,1.3))))*(.28+.84*light);
  c+=vec3(.42)*(1.-smoothstep(.01,.045,length(v-vec2(-.071,.22))));
  float lowerArc=1.-smoothstep(.0,.058,abs(d-.685));
  c+=vec3(.085,.063,.035)*lowerArc*smoothstep(.22,.67,-v.y)*smoothstep(.99,1.07,p);
  c*=.51+.49*light;
  vec3 edge=vec3(.011,.009,.012)+vec3(.022,.017,.019)*under*smoothstep(.01,.075,gap);
  c=mix(c,edge,smoothstep(-.045,.012,gap));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

function makeEye(parent,s){
  const mat=new T.ShaderMaterial({vertexShader:irisVertex,fragmentShader:irisFragment,
    uniforms:{openEye:{value:1},pupil:{value:.32},side:{value:s},gaze:{value:new T.Vector2()},light:{value:1}},side:T.DoubleSide});
  const geo=grid(32,26,(u,v)=>{
    const a=u*2-1,b=v*2-1,x=.064*s+a*.0295,y=.016+b*.029;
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
  const pivot=new T.Group();head.add(pivot);pivot.position.set(s*.098,.095,-.002);
  const geo=grid(44,28,(u,v)=>{
    const a=2*PI*u,b=1-v,h=(s>0?.095:.086)*v,flank=sin(a),facing=cos(a);
    const w=.073*b**.435*(1-.227*v);
    const x=s*(.058*v+.003*sin(PI*v)-.03*b**5)+flank*w;
    const y=h-.032*b*abs(flank)-.01*b**5,z=.049*facing*b**.46-.041*max(0,facing)**2*sin(PI*v)**.46;
    const k=clamp((facing-.48)*3.9)*sin(PI*v)**.43;
    const lip=.94+.76*clamp((abs(flank)-.76)*5)*sin(v*PI);
    return [x,y,z,[lip-.59*k,lip-.72*k,lip-.718*k]];
  });
  const ear=mesh(pivot,geo,fur,0,0,0,'ear'); ear.castShadow=true;
  hairs(pivot,ear,1080,.0044,321+s);
  const r=rng(s+321),p=[],c=[];
  for(let i=0;i<490;i++){
    const v=.04+r()*.85,sign=r()>.58?-1:1;
    const w=.069*(1-v)**.43*(1-.27*v);
    const x=sign*w*(.64+.34*r())+s*.056*v;
    const y=.089*v-.01,z=(.019+r()*.017)*(1-v)**.6;
    const tint=.074+.205*r();
    for(let j=0;j<3;j++)c.push(tint,tint*.97,tint*.9);
    p.push(x,y,z,x+.00075,y,z,x-sign*(.004+.023*r()),y+r()*.023-.003,z+r()*.012);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.computeVertexNormals();
  mesh(pivot,g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  return pivot;
}
// Build a single fan per cheek. Both the forward hunting pose and the
// relaxed pose keep the follicles fixed while the tips follow the cheek.
function whiskerFan(parent,s,r,material){
  const data=[],forward=[],relaxed=[],indices=[];
  for(let i=0;i<14;i++){
    const row=i%3,u=Math.floor(i/3);
    const x=.023+u*.013+r()*.004;
    const y=-.066-row*.0118-.205*(x-.036)+r()*.002;
    const z=front(s*x,y)+.0018;
    const length=.14+.081*r()+.011*u-x;
    const angle=.014-.038*row-.014*u+.028*(r()-.5);
    const root=.0002+r()*.00019;
    const base=data.length/3;
    for(let j=0;j<=14;j++){
      const t=j/14,q=t*t;
      const a=x+length*t, b=y+angle*t+.04*t*(1-t)-.019*q;
      const c=z+.104*t*(1-t)-.058*q*t;
      const w=root*(1-q);
      for(let k=0;k<4;k++){
        const dy=w*cos(k*PI/2),dz=w*sin(k*PI/2);
        data.push(s*a,b+dy,c+dz);
        forward.push(s*(a-.032*q),b+dy+.018*q,c+dz+.096*q);
        relaxed.push(s*(a-.016*q),b+dy-.025*q,c+dz-.041*q);
        if(j<14){
          const h=base+j*4+k,n=base+j*4+(k+1)%4;
          indices.push(h,n,h+4,h+4,n,n+4);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
  geo.setIndex(indices);
  geo.morphAttributes.position=[forward,relaxed].map(p=>new T.Float32BufferAttribute(p,3));
  const fan=mesh(parent,geo,material);
  fan.name=s<0?'Schnurrhaare links':'Schnurrhaare rechts';
  return (reach,ease)=>{
    fan.morphTargetInfluences[0]=clamp(reach);
    fan.morphTargetInfluences[1]=clamp(ease);
  };
}

export function createHead(parent,fur) {
  const head=new T.Group();parent.add(head);
  head.scale.set(.894,.936,.925);
  const skullMesh=mesh(head,grid(224,170,skull),fur,0,0,0,'head');skullMesh.castShadow=true;
  const verts=skullMesh.geometry.attributes.position,lowered=verts.clone();
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
    const lower=clamp((-y-.085)/.021)*bump(x,0,.068,1)*clamp(z/.075);
    lowered.setXYZ(i,x,y-.023*lower,z-.008*lower);
  }
  skullMesh.geometry.morphAttributes.position=[lowered];
  skullMesh.updateMorphTargets();
  const fuzz=hairs(head,skullMesh,12600,.0059,449);
  fuzz.morphTargetInfluences=skullMesh.morphTargetInfluences;
  const animateMuzzle=muzzle(head,front);
  const whiskers=new T.Group();head.add(whiskers);
  const wm=new T.MeshBasicMaterial({color:0xeae5da,transparent:true,opacity:.53,side:T.DoubleSide});
  const ear=[],eye=[],fans=[];
  for(const s of [-1,1]){
    ear.push(makeEar(head,s,fur));eye.push(makeEye(head,s));
    const r=rng(55+s);
    // Three broken rows of darker follicle fur can be seen particularly
    // clearly in portraits 15 and 19. Follow the contour on both cheeks.
    const dots=[],shade=[];
    for(let row=0;row<3;row++)for(let j=0;j<103;j++){
      const u=r(),x=.018+u*.063,y=-.066-.0118*row-.205*(x-.036)+.0066*(r()-.5)+.0015*sin(78*x+row*.6);
      const z=front(x,y)+.0018;
      const len=.0018+r()*.004,c=.026+.047*r()+.112*Math.abs(2*u-1)**2;
      dots.push(s*x,y,z,s*x,y-.0017,z,s*(x+len),y-.0009,z+.002);
      for(let k=0;k<3;k++)shade.push(c,c*.98,c*1.1);
    }
    const roots=new T.BufferGeometry();
    roots.setAttribute('position',new T.Float32BufferAttribute(dots,3));
    roots.setAttribute('color',new T.Float32BufferAttribute(shade,3));
    mesh(head,roots,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    fans.push(whiskerFan(head,s,r,wm));
    for(let i=0;i<3;i++) curve(whiskers,[[s*.074,.054,.112],[s*(.10+i*.01),.092,.134],[s*(.116+i*.018),.126-i*.01,.145]],.00032,wm);
  }
  return {head,fuzz,update(p){
    const {t,open,gaze,pupil,light,ears,sleep,stroke=0,strokeSide=0,brushing=0,wetPaw=0,wipe=0,hunting=0}=p;
    skullMesh.morphTargetInfluences[0]=animateMuzzle(p);
    eye.forEach((fn,i)=>{
      const near=stroke*(.5+.5*(2*i-1)*strokeSide);
      const narrow=(i?0:.85)*wipe+.15*wetPaw+.17*near;
      fn(clamp(open-narrow),gaze,pupil,light);
    });
    ear.forEach((e,i)=>{
      const s=i*2-1, flick=max(0,sin(t*(.94+i*.184)+i*4))**52*sin(t*21)*.20;
      const lean=stroke*(.53+.47*s*strokeSide)+.9*(i?0:wipe);
      e.rotation.set(.04+sleep*.12-ears*.1+flick+.58*p.foldEar[i]+.38*lean,
        -s*(.18+sin(t*1.28+i)*.056+flick+(i===0?p.earTurn:0)-.27*lean+.1*hunting),
        s*(.08*ears-.15*sleep+flick-.047*i+.42*p.foldEar[i]-.2*lean));
    });
    fans.forEach((move,i)=>{
      const near=stroke*(.5+.5*(2*i-1)*strokeSide);
      move(.1+.67*hunting+.067*sin(2.5*t+i*.23),.29*sleep+.36*near+.14*brushing+(i?0:.52*wipe));
    });
  }};
}
