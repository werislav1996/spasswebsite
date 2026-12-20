import {V,grid,mesh,curve,hairs,rng,clamp,abs,sin,cos,sqrt,exp,max,min,PI} from './fur.js';
import {muzzle} from './muzzle.js';
import {markings} from './coat-field.js';
const T=THREE, sq=x=>x*x;
const bump=(x,y,a,b)=>exp(-sq(x/a)-sq(y/b));
function radius(y){
  // The broad crown runs into the ear roots. Below the eye, the cheek
  // curves back into the jowl without a second corner at the jaw (02/15).
  const r=max(0,1-sq((y-.003)/.151));
  return .164*r**(y>0?.308:.398)*(1-.071*bump(y-.056,0,.044,1)
    +.028*bump(y+.014,0,.031,1)+.092*bump(y+.085,0,.042,1));
}
// Model the bridge, inset orbits, cheeks, whisker pads and chin on one continuous skull.
function relief(x,y){
  const u=abs(x);
  let z=.033*bump(x,y+.031,.028,.048)+.047*bump(u-.033,y+.075,.040,.032)
    +.061*bump(x,y+.117,.075,.031)+.028*bump(u-.102,y+.036,.052,.048)
    -.012*bump(u-.063,y-.012,.042,.025)+.012*bump(u-.061,y-.03-.14*u,.057,.016)
    +.009*bump(x,y-.069,.079,.048)-.007*bump(u-.07,y+.081,.025,.017)
    -.0042*bump(x,y+.077,.006,.013)-.005*bump(x,y+.099,.030,.008);
  for(let k=0;k<3;k++){
    const d=y+.066+.0118*k+.205*(u-.036)-.0015*sin(78*u+.6*k);
    z+=.00124*bump(u-.052,d+.005,.036,.0051)-.00104*bump(u-.05,d,.037,.004);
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
  let l=.91+.08*sin(v*PI)+spot*(1.62*bump(a-.037,y+.076,.057,.037)+2.26*bump(x,y+.116,.072,.024)
    +.65*bump(a-.109,y+.046,.049,.052)-.57*bump(a-.064,y-.013,.043,.024)
    +.36*bump(a-.066,y-.026-.21*a,.057,.014)-.32*bump(a-.098,y+.003,.038,.012)
    -.33*bump(a-.031,y+.024,.011,.045)+.58*bump(x,y+.026,.019,.033)
    -.29*bump(a-.106,y+.081-.12*a,.032,.006)+.27*bump(a-.111,y+.091-.13*a,.042,.008)
    -.53*bump(a-.041,y+.099,.033,.008)-.32*bump(a-.067,y+.096,.035,.012)
    -.31*bump(a-.014-.148*y,y-.084,.012,.069)+.20*bump(x,y-.053,.022,.069)
    -.23*bump(a-.042-.15*y,y-.092,.010,.052)-.16*bump(x,y-.107,.016,.03)
    -.33*bump(a-.108,y-.083,.032,.041)+.24*bump(a-.075,y-.066,.025,.035)
    +.21*bump(a-.10,y-.023,.04,.03)-.28*bump(a-.104,y-.079,.036,.029));
  if(z>0){
    l*=1-.67*bump(a-.036,y+.012,.009,.026)-.37*bump(a-.064,y-.01,.047,.034)
      +.45*bump(a-.069,y-.034-.126*a,.049,.009)-.52*bump(x,y+.043,.023,.016)
      -.55*bump(x,y+.098,.031,.008)+.37*bump(x,y+.116,.046,.012)
      -.36*bump(a-.106,y+.058-.23*(a-.105),.044,.006)
      +.31*bump(a-.108,y+.065-.23*(a-.105),.04,.006);
  }
  if(z>0){
    // A short dark tear line opens into the pale fur below the eye.
    const orbit=sq((a-.062)/.029)+sq((y-.011-.21*(a-.062))/.019);
    l*=1-.38*exp(-sq((orbit-1)/.53))-.32*bump(a-.033-.23*y,y+.012,.005,.022);
    l*=1-.25*bump(a-.032,y+.038,.009,.018)+.22*bump(a-.077,y+.022,.044,.016)
      -.38*bump(a-.118,y+.053-.53*(a-.11),.047,.008)
      +.31*bump(a-.118,y+.063-.53*(a-.11),.044,.009);
  }
  if(z>0 && y<-.04 && y>-.111) {
    for(let k=0;k<3;k++){
      const d=y+.066+.0118*k+.205*(a-.036)-.0015*sin(a*78+k*.6)+(x>0?.001:0);
      l*=1-.69*bump(a-.052,d,.039,.0042);
      l+=.28*bump(a-.052,d+.005,.034,.0038);
    }
  }
  if(z>0)l*=Math.pow(markings(x,y),1.32);
  return [x,y-.009*clamp(y/.125)**2,z,max(.09,l)];
}
const irisVertex=`
varying vec2 st;
void main(){ st=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const irisFragment=`
uniform float openEye,side,pupil,light;
uniform vec2 gaze;
varying vec2 st;
void main(){
  float x=st.x*side, y=st.y-.116*x;
  float H=pow(max(0.,1.-x*x),.63);
  // The upper lid sweeps down over the iris. The lower rim hardly moves.
  float shut=(-.194+.051*x)*H;
  float upper=shut+H*openEye*(.795+.036*x-.035*x*x);
  float lower=shut-H*openEye*(.615-.067*x)-.073*max(0.,-x)*openEye;
  float gap=max(y-upper,lower-y);
  float under=y<lower?1.:0.;
  float band=.072+.036*under+.083*max(0.,-x)+.023*x*x;
  if(gap>band||abs(x)>.979)discard;
  vec2 v=vec2(st.x,st.y*1.025)-gaze;
  float a=atan(v.y,v.x);
  float d=length(v);
  // Break up the gold ring into fine radial fibres and short darker crypts.
  float strand=sin(37.*a+2.*sin(13.*a)+sin(8.*d+4.*a));
  float fleck=sin(82.*a+sin(27.*a)+11.*d)*sin(18.*a-26.*d);
  float spoke=sin(a*51.+sin(a*11.)*2.6+d*1.9)*.044
    +sin(a*121.+3.2*sin(7.*d+a*4.))*.035+.025*sin(a*191.-d*6.);
  float speck=fract(sin(dot(floor(v*71.),vec2(12.9898,78.233)))*43758.5453);
  vec3 iris=mix(vec3(.214,.067,.008),vec3(.663,.351,.062),smoothstep(.22,.62,d));
  iris+=vec3(.103,.093,.035)*smoothstep(.34,.76,d);
  iris+=spoke+.062*strand+.088*fleck+(.052-.104*speck);
  iris=mix(iris,vec3(.31,.164,.058),.39*(1.-light));
  iris=mix(iris,vec3(.106,.06,.025),smoothstep(.695,.92,d+.018*strand));
  // Catchlight and a second faint reflection on the moist cornea.
  float p=length(vec2(v.x/max(.09,pupil*.87), (v.y-.073)/(.476+.31*pupil)));
  vec3 c=mix(vec3(.011,.009,.009),iris,smoothstep(.96,1.04,p));
  float shadow=smoothstep(-.035,.47,upper-y);
  c*=mix(.225,1.015,shadow)*(.112+.91*light)*(.85+.17*openEye);
  c+=vec3(.035,.046,.059)*smoothstep(-.08,.43,st.y);
  vec2 sky=vec2(v.x+.29,v.y-.16+.12*v.x*v.x);
  c+=vec3(.115,.151,.178)*light*(1.-smoothstep(.17,.4,length(sky*vec2(.82,2.4))))
    *(.64+.36*smoothstep(.008,.035,abs(sky.x)));
  vec2 catchlight=v-vec2(-.21,.177);
  c+=vec3(.86,.91,.97)*(1.-smoothstep(.041,.103,length(catchlight*vec2(1.,1.3))))*(.28+.84*light);
  c+=vec3(.42)*(1.-smoothstep(.01,.045,length(v-vec2(-.071,.22))));
  float lowerArc=1.-smoothstep(.0,.058,abs(d-.685));
  c+=vec3(.085,.063,.035)*lowerArc*smoothstep(.22,.67,-v.y)*smoothstep(.99,1.07,p);
  c*=.51+.49*light;
  vec3 edge=vec3(.011,.009,.012)+vec3(.022,.017,.019)*under*smoothstep(.01,.075,gap);
  edge+=vec3(.11,.091,.083)*under*light*(1.-smoothstep(.0,.033,abs(gap-.049)))
    *(1.-smoothstep(.19,.78,abs(x+.27)));
  c=mix(c,edge,smoothstep(-.048,.015,gap));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

function makeEye(parent,s){
  const mat=new T.ShaderMaterial({vertexShader:irisVertex,fragmentShader:irisFragment,
    uniforms:{openEye:{value:1},pupil:{value:.32},side:{value:s},gaze:{value:new T.Vector2()},light:{value:1}},side:T.DoubleSide});
  const geo=grid(32,26,(u,v)=>{
    const a=u*2-1,b=v*2-1,x=.0615*s+a*.0274,y=.013+b*.0264;
    return [x,y,front(x,y)+.0018+.0108*max(0,(1-a*a)*(1-b*b))];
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
  const pivot=new T.Group();head.add(pivot);pivot.position.set(s*.096,.077,.049);
  // Rolled helix, recessed concha and an inner fold. Sample the same shell
  // for the pale tufts so their roots stay attached as each ear swivels.
  function shell(a,v){
    const b=1-v,flank=sin(a),facing=cos(a),arc=sin(PI*v);
    const w=.076*b**.485*(1-.27*v);
    const x=s*((s>0?.046:.062)*v+.009*arc-.039*b**4)+flank*w;
    const y=(s>0?.096:.09)*v-.039*b*abs(flank)-.017*b**4;
    const bowl=max(0,facing)**2*arc**.54;
    const ridge=bump(flank*s-.25+.55*v,v-.33,.32,.25)*clamp(facing*3);
    const rim=bump(abs(flank)-.79,0,.145,1)*arc;
    const z=.048*facing*b**.51-.035*bowl+.009*ridge+.006*rim-.009*v-.043*b**4;
    const k=clamp((facing-.48)*3.9)*arc**.43;
    const lip=.87+.81*rim+.21*ridge-.17*arc;
    return [x,y,z,[lip-.45*k,lip-.57*k,lip-.585*k]];
  }
  const geo=grid(48,32,(u,v)=>shell(2*PI*u,v));
  const ear=mesh(pivot,geo,fur,0,0,0,'ear');ear.castShadow=true;
  hairs(pivot,ear,1080,.0038,321+s);
  const r=rng(s+321),p=[],c=[];
  for(let i=0;i<570;i++){
    const v=.035+r()*.87,sign=r()>.55?-1:1;
    const [x,y,z]=shell(sign*(.68+.53*r()),v);
    const tint=.071+.29*r(),len=(.006+.033*r())*(1-.47*v);
    for(let j=0;j<3;j++)c.push(tint,tint*.97,tint*.9);
    p.push(x,y,z,x+.0006,y+.00032,z,x-sign*len,y+len*(.13+r()*.61),z+.006+r()*.012);
  }
  // Short tufts half cover the lip where it meets the temple. The inner
  // edge is lighter and the tufts trail towards the tip as on 05 and 19.
  for(let i=0;i<620;i++){
    const a=(r()-.5)*2.64,v=.09+.26*r(),side=sin(a)*s;
    const [x,y,z]=shell(a,v);
    const f=.07+.145*r(),d=.005+.017*r();
    for(let j=0;j<3;j++)c.push(f,f*1.02,f*1.08);
    p.push(x,y,z,x+.00098,y-.00054,z+.0001,x+s*d*(.42-.63*side),y+d,z+d*(.32+.57*r()));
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
    const length=.125+.073*r()+.009*u-x;
    const angle=.027-.045*row-.013*u+.061*(r()-.5);
    const root=.00023+r()*.00017;
    const base=data.length/3;
    for(let j=0;j<=14;j++){
      const t=j/14,q=t*t;
      const a=x+length*t, b=y+angle*t+.067*t*(1-t)-.026*q;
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
  const wm=new T.MeshBasicMaterial({color:0xeae5da,transparent:true,opacity:.49,side:T.DoubleSide});
  // Subpixel whiskers should fade into the coat in the full-room view.
  wm.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      diffuseColor.a *= mix(.30,1.,smoothstep(.35,1.03,gl_FragCoord.w));
      #include <opaque_fragment>`);
  };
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
      const len=.0013+r()*.0027,c=.046+.07*r()+.14*Math.abs(2*u-1)**2;
      dots.push(s*x,y,z,s*x,y-.0011,z,s*(x+len),y-.0006,z+.0015);
      for(let k=0;k<3;k++)shade.push(c,c*.98,c*1.1);
    }
    const roots=new T.BufferGeometry();
    roots.setAttribute('position',new T.Float32BufferAttribute(dots,3));
    roots.setAttribute('color',new T.Float32BufferAttribute(shade,3));
    mesh(head,roots,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    fans.push(whiskerFan(head,s,r,wm));
    for(let i=0;i<3;i++){
      const x=.062+.007*i,y=.055+.003*i;
      curve(whiskers,[[s*x,y,front(x,y)],[s*(x+.021),y+.035,.136],
        [s*(.092+i*.018),.129-i*.008,.143]],.00018,wm);
    }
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
