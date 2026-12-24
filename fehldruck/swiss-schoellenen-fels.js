// Freie Dreiecke für Gewölbe, durchlaufende Bruchflächen und Flussbett.
// Ein gemeinsames Material, ohne zusätzliche Texturen, Uhr oder Partikel-Timer.
import {fall} from './swiss-schoellenen.js'
const T=globalThis.THREE
export function felswerk(k,c,bewegt){
 const pos=[],ton=[],typ=[]
 function flaeche(a,b,d,e,f,art=0){
  const u=b.map((v,i)=>v-a[i]),v=d.map((v,i)=>v-a[i])
  const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0]
  const licht=art===2?1:.72+.27*Math.abs((.42*x+.79*y+.39*z)/(Math.hypot(x,y,z)||1))
  const col=[f>>16,f>>8&255,f&255].map(q=>q*licht/255)
  for(const p of [a,b,d,a,d,e]){pos.push(...p);ton.push(...col);typ.push(art)}
 }
 function bauen(){
  const g=new T.BufferGeometry()
  for(const [id,data,n] of [['position',pos,3],['ton',ton,3],['typ',typ,1]])g.setAttribute(id,new T.Float32BufferAttribute(data,n))
  const nebel=new T.Vector3(c.fog>>16,c.fog>>8&255,c.fog&255).divideScalar(255)
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{u:k.uniforms.tick,nebel:{value:nebel},weite:{value:c.weite},stufe:{value:fall.z}},
   vertexShader:`
    attribute vec3 ton;attribute float typ;varying vec3 p,t;varying float art;
    void main(){p=position;t=ton;art=typ;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
   `,
   fragmentShader:`
    varying vec3 p,t;varying float art;uniform vec3 nebel;uniform float u,weite,stufe;
    float hash(vec2 x){return fract(sin(dot(x,vec2(31.712,67.33)))*46129.634);}
    float fugen(vec2 q){vec2 r=abs(fract(q)-.5);return smoothstep(.443,.49,max(r.x,r.y));}
    void main(){
     vec3 col=t;float d=distance(cameraPosition,p);
     float nah=1.-smoothstep(42.,145.,d);
     vec2 q=vec2(p.x+.38*p.z,p.y+.16*p.z);
     float korn=hash(floor(q*5.));
     if(art<.5){
      float spalt=p.y-.37*p.z+.14*p.x+.47*sin(.72*p.z+.31*p.x)+.11*korn;
      float schicht=smoothstep(.12,.32,abs(fract(.114*spalt)-.5));
      col*=.89+.075*schicht+.073*korn+.041*sin(spalt*2.16);
      col=mix(col*vec3(.53,.68,.73),col,smoothstep(.1,14.,p.y));
      col+=vec3(.037,.043,.013)*smoothstep(.74,.99,korn)*nah;
     }else if(art<1.5){
      vec2 block=p.xy*vec2(.78,1.74);
      block.x+=.49*mod(floor(block.y),2.)+.15*hash(floor(block.yy));
      col*=.86+.18*hash(floor(block))+.07*korn-.22*nah*fugen(block);
     }else if(art<2.5){
      // +Z talabwärts. In der Stufe läuft dieselbe Front zusätzlich nach unten.
      float lauf=p.z-p.y*.89-u*4.38;
      float x=p.x+.67*sin(.42*p.z+.72*p.x)+.11*sin(2.2*lauf);
      float w=sin(lauf*1.35+sin(x*2.14)+.34*sin(lauf*2.32+3.*x));
      float ader=sin(5.2*x+.56*lauf+sin(.73*lauf));
      float strom=smoothstep(.57,1.29,w*.62+ader*.36+.27*korn+.11*sin(1.7*lauf+2.5*x));
      float fall=1.-smoothstep(3.,11.,abs(p.z-stufe-2.7));
      float schaum=clamp(strom+fall*(.43+.17*ader+.18*korn+.12*w),0.,1.);
      col=mix(col*(.94+.15*w),vec3(.82,.94,.92),schaum);
     }else{
      col*=.94+.1*korn;
     }
     float spalt=abs(p.x+.42*p.z-.14*p.y-93.);
     col+=vec3(.122,.096,.044)*(1.-smoothstep(3.,6.,spalt))*smoothstep(16.,39.,p.y);
     float f=smoothstep(weite*.081,weite,d);
     f+=.17*(1.-smoothstep(-2.,14.,p.y))*smoothstep(12.,84.,d);
     gl_FragColor=vec4(mix(col,nebel,min(f,1.)),1.);
    }`})
  const mesh=new T.Mesh(g,mat)
  // Der gemeinsame Szenenbauer reicht an schlucht nur das PressKit durch.
  // Beim Zeichnen dieselbe Simulationszeit wie die Materialanimation lesen.
  mesh.frustumCulled=false
  mesh.onBeforeRender=()=>{
   const s={t:k.uniforms.tick.value},o={mobile:k.uniforms.details.value<1}
   for(const f of bewegt)f(s,o)
  }
  const gruppe=k.begin()
  gruppe.add(mesh);spray(k,gruppe)
  k.end()
 }
 return {flaeche,bauen}
}

function spray(k,gruppe){
 const g=new T.BufferGeometry(),punkte=[]
 for(let i=0;i<190;i++)punkte.push(k.random(),k.random(),k.random())
 g.setAttribute('position',new T.Float32BufferAttribute(punkte,3))
 const mat=new T.ShaderMaterial({uniforms:{tick:k.uniforms.tick,detail:k.uniforms.details,
   fuss:{value:new T.Vector3(fall.x,.37,fall.z+4.5)}},transparent:true,depthWrite:false,
  vertexShader:`
   uniform float tick,detail;uniform vec3 fuss;varying float alpha;
   void main(){
    float t=fract(tick*(.54+.49*position.y)+position.x);
    vec3 p=fuss+vec3((position.z-.5)*(12.+t*4.),t*(1.-t)*(6.+16.*position.y),t*(1.+8.*position.y));
    vec4 q=viewMatrix*vec4(p,1.);
    alpha=(1.-t)*.66*step(position.y,.48+detail);
    gl_PointSize=clamp(128./max(1.,-q.z),1.,8.);gl_Position=projectionMatrix*q;
   }`,
  fragmentShader:`varying float alpha;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.87,.94,.92,alpha*(1.-smoothstep(.1,.5,r)));}`})
 const tropfen=new T.Points(g,mat)
 tropfen.frustumCulled=false
 gruppe.add(tropfen)
}

export function fluss(k,F){
 const {x,z:stufe,y:h}=fall
 const mitte=z=>x+2.4*Math.sin((z-stufe)*.076)+1.1*Math.sin((z-stufe)*.133)
 const hoehe=z=>z<=stufe?h:z<stufe+4?h-(z-stufe)*h/4:-(z-stufe-4)*.018
 const breite=z=>7.7+1.42*Math.sin(.23*z)+2.72*Math.cos(.062*z)
 const linie=z=>{
  const y=hoehe(z),X=mitte(z),w=breite(z)
  return [-1,1].map(s=>[X+s*w,y,z])
 }
 for(let z=-100;z<168;z+=2){
  const [a,b]=linie(z),[c,d]=linie(z+2)
  F(a,b,d,c,z>38&&z<60||z<-48?0x173e48:0x296470,2)
 }
 // Rinne, gebrochene Ufersimse und je eine höhere Flanke. Gemeinsame
 // Profilpunkte an allen Segmentnähten statt einzelner Bergkegel am Wasser.
 for(const s of [-1,1]){
  let vor
  for(let z=-100;z<=168;z+=4){
   const y=hoehe(z),x=mitte(z),w=breite(z)-.42,f=k.random()
   const ufer=(t,v)=>[x+s*t,v,z]
   const hoch=Math.min(1,Math.max(0,(-z-55)/18,(z-77)/23))
   const grat=s<0&&z>=16&&z<=32?18.47:23+3*Math.sin(z*.25)+hoch*(30+8*Math.sin(z*.21))
   const p=[ufer(w-1.6,y-6),ufer(w+.65,y+.32+f*1.22),ufer(w+2.6+f*2,y+3+f*2),
    ufer(17+f*4,10+3*f),ufer(21+f*3,13.5+f*3),ufer(28+f*2,grat-.8),ufer(40+f*4,grat),ufer(56,grat-7),ufer(69,-29)]
   if(vor)for(let i=0;i<p.length-1;i++)F(vor[i],vor[i+1],p[i+1],p[i],i===2?0x596557:i<4?0x526168:i>5?0x717373:0x817f77)
   vor=p
  }
 }
 for(const [z,v,r] of [[-33,-3,2.9],[-27,4,1.9],[-17,-3,1.7],[-8,3,2.6],[6,-4,2.1],[24,2,2.2],[28,5,1.6],[39,-2,3.5],[61,2,2.1],[76,-4,2.7],[90,2,1.4]]){
  const x=mitte(z)+v,y=hoehe(z)
  k.box(x,y-.15,z,r,r*.72,r*.85,0x3b4a4a,17,.33,k.random(),.29)
  for(const s of [-1,1]){
   let vor
   for(let j=0;j<=8;j++){
    const u=j/8,d=z+r*(u*3.1-.24),a=x+s*r*(.33+Math.sin(u*3)*.53+.13*k.random())
    const p=[[a,hoehe(d)+.094,d],[a+s*(1-u)*r*.28,hoehe(d)+.076,d]]
    if(vor)F(...vor,p[1],p[0],j<5?0xc1dedc:0x78aaa9,2)
    vor=p
   }
  }
 }
}
