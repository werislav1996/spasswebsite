// Dieselbe Schraffur, derselbe Stempelatlas und dieselben sRGB-Farben wie im Druckhaus.
// Für die gemessenen Dreiecke gibt es zusätzlich lokale Fassadenkoordinaten.
import {druckbogen,raster} from '../druckbogen.js'
const T=globalThis.THREE
const vertex=`
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
#ifdef BAU
 attribute vec4 pigment;
 attribute vec4 panel;
#else
 uniform vec4 tint;
#endif
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;
 norm=mat3(modelMatrix)*normal;
 rim=vec2(.5);
 #ifdef BAU
   dye=pigment;
   printUV=panel;
 #else
   dye=tint;
   printUV=vec4(0.);
 #endif
 gl_Position=projectionMatrix*viewMatrix*p;
}
`
const fragment=`
uniform sampler2D sheet;
uniform sampler2D buildingsDepth;
uniform mat4 shadowView;
uniform float sunBias;
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
${raster}
float shadow(vec3 n) {
 vec3 t=(shadowView*vec4(world+n*(sunBias*230.),1.)).xyz*.5+.5;
 vec2 bounds=abs(t.xy-.5);
 if(max(bounds.x,bounds.y)>.499)return 0.;
 float v=0.;
 float bias=sunBias*(.5+.68*(1.-max(dot(n,normalize(vec3(-.48,.75,.45))),0.)));
 for(int x=0;x<2;x++)for(int y=0;y<2;y++){
  vec2 d=vec2(float(x)-.5,float(y)-.5)*sunBias;
  v+=step(texture2D(buildingsDepth,t.xy+d).r+bias,t.z);
 }
 return v*.25*(1.-smoothstep(.4,.499,max(bounds.x,bounds.y)));
}
vec3 haus(vec3 base,vec4 f,float d){
 // Lokales Raster je Fassadenabschnitt. f.z ist der Achsabstand, f.w die Stockwerkhöhe.
 vec2 p=f.xy;
 vec3 farbe=base*(.985+.024*hash(floor(p*9.)));
 float sockel=1.-smoothstep(.35,.42,p.y);
 farbe=mix(farbe,farbe*.69,sockel);
 if(f.z<.1||f.w<.01||p.y<.42||d>200.)return farbe;
 vec2 grid=vec2(f.z,f.w);
 vec2 e=abs((fract(p/grid)-.5)*grid);
 float tint=hash(floor(p/grid)+base.rg*8.);
 vec3 glas=mix(vec3(.105,.145,.164),vec3(.26,.34,.38),tint);
 if(tint>.90)glas=mix(glas,vec3(.99,.84,.59),.84);
 float w=min(.60,f.z*.32),h=min(f.w*.285,.89);
 vec3 c=farbe;
 if(e.x<w+.105 && e.y<h+.105)c=farbe*.59;
 if(e.x<w+.045 && e.y<h+.045)c=vec3(.11,.105,.10);
 if(e.x<w-.028 && e.y<h-.03){
    c=glas;
    float grid=max(1.-smoothstep(.016,.033,e.x),1.-smoothstep(.012,.029,abs(fract(p.y/f.w)-.62)*f.w));
    c=mix(c,vec3(.835,.801,.719),grid*.86);
    c+=.075*rule((p.x-p.y*.24)*.96,.04);
 }else if(e.x>w+.075 && e.x<min(f.z*.47,w+.53)&&e.y<h && f.z>2.24){
    c=mix(vec3(.132,.275,.25),vec3(.40,.19,.14),step(.79,base.r)*step(base.g,.72));
    c*=.89+.11*step(.52,fract(p.y*10.));
 }
 return mix(c,farbe,smoothstep(105.,200.,d));
}
void main(){
 vec3 c=dye.rgb; float mode=floor(dye.a+.5);
 // Oberflaechen
 vec3 n=normalize(norm);
 if(!gl_FrontFacing)n=-n;
 vec3 a=abs(n);
 float d=distance(cameraPosition,world);
 vec2 uv=a.y>.69?world.xz:(a.x>.72?world.zy:world.xy);
 float fade=1.-smoothstep(20.,66.,d);
 float grain=hash(floor(uv*115.));
 float alpha=1.;
 float key=dot(n,vec3(-.48,.75,.45));
 float light=key<-.49?.54:key<-.1?.68:key<.3?.81:key<.62?.94:1.;
 if(mode==1.){
   vec4 ink=texture2D(sheet,printUV.xy);
   if(ink.a<.43) discard;
   c=ink.rgb;
 }else if(mode==4.){
   c*=.93+.10*grain*fade+.08*belag(world.xz*vec2(.44,2.6));
   c+=.026*hash(floor(uv*1.9))*fade;
 }else if(mode==5.||mode==3.){
   vec2 q=world.xz*(mode==3.?vec2(2.5,4.):vec2(.78,.78));
   if(mode==3.)q.x+=.5*mod(floor(q.y),2.);
   c*=.92+.08*hash(floor(q))*fade;
   c*=1.-.145*max(rule(q.x,.009),rule(q.y,.009));
 }else if(mode==6.){
   c*=1.-.31*rule(uv.y*5.,.025);
 }else if(mode==8.){
   float glare=rule((uv.x-.3*uv.y)*.5,.056);
   alpha=.17+.15*glare+.15*pow(1.-abs(dot(normalize(world-cameraPosition),n)),2.);
   c+=.17*glare;
 }else if(mode==19.){
   c*=.91+.12*hash(floor(uv*vec2(.14,7.)))*fade;
   c*=1.-.47*rule(uv.y*7.,.027);
 }else if(mode==23.){
   vec2 q=world.xz;
   c*=.89+.16*belag(q*.054)+.075*belag(q*.58)+.086*(grain-.5)*fade;
   c*=1.-.17*rule((uv.x-.64*uv.y)*6.1,.08)*fade;
 }else if(mode==30.){
   c=haus(c,printUV,d);
 }else if(mode==31.){
   // Waagerechte Ziegelreihen laufen in Richtung der örtlichen Traufe.
   vec2 q=a.y>.995?world.xz:vec2(dot(world.xz,normalize(vec2(n.z,-n.x))),world.y/max(.38,length(n.xz)));
   q*=vec2(4.25,3.84);
   q.x+=.5*mod(floor(q.y),2.);
   c*=.93+.1*hash(floor(q))*fade;
   if(a.y<.995)c*=1.-.37*max(rule(q.x,.035),rule(q.y,.055));
 }else if(mode==33.){
   // Gerundete Biberschwanzziegel am Bahnhof, vom Sockel bis zur Traufe.
   float lateral=dot(world.xz,normalize(vec2(n.z,-n.x)+vec2(.00001)));
   vec2 q=vec2(lateral*5.3,world.y*6.55/max(.37,length(n.xz)));
   q.x+=.5*mod(floor(q.y),2.);
   float edge=abs(fract(q.x)-.5);
   float scallop=.247*(1.-sqrt(max(0.,1.-edge*edge*4.)));
   c*=.91+.16*hash(floor(q))*fade;
   c*=1.-.44*max(rule(q.y-scallop,.031),rule(q.x,.018));
   c+=.048*rule(q.y-scallop-.097,.034);
 }else if(mode==34.||mode==36.){
   vec3 r=reflect(normalize(world-cameraPosition),n);
   float horizon=.25+.15*sin(7.*r.x+4.*r.z);
   c=mix(c*.58,c*1.14+vec3(.116,.138,.147),smoothstep(-.36,horizon,r.y));
   c+=.093*step(.815,fract(.94*(rim.x-rim.y*.32)+.3*r.x+.14));
   vec2 edge=min(rim,1.-rim);
   if(mode==36.){
     float bar=max(1.-smoothstep(.018,.033,abs(rim.x-.5)),1.-smoothstep(.009,.019,abs(rim.y-.65)));
     bar=max(bar,1.-smoothstep(.026,.042,min(edge.x,edge.y*1.5)));
     c=mix(c,vec3(.895,.846,.742),bar);
     c+=.18*rule((rim.y-.65)*3.,.008)*fade;
   }else c*=.64+.36*smoothstep(.005,.04,min(edge.x,edge.y));
 }else if(mode==35.){
   vec2 edge=min(rim,1.-rim);
   if(edge.x>.15&&edge.y>.065&&abs(rim.y-.48)>.027){
     c*=1.-.5*rule(rim.y*23.,.055);
     c*=.84+.22*fract(rim.y*23.);
   }else c*=1.13;
 }else if(mode==37.){
   vec2 q=uv*vec2(.83,1.69);
   q.x+=.5*mod(floor(q.y),2.);
   c*=.925+.084*hash(floor(q))+.075*(grain-.5)*fade;
   c*=1.-.195*max(rule(q.x,.004),rule(q.y,.009));
 }else if(mode==32.){
   c*=.92+.13*hash(floor(uv*1.4))*fade;
 }
 if(mode==12.||mode==1.)light=1.;
 else{
   if(d<161. && key>.12)light*=1.-.28*shadow(n);
   float hatch=clamp((1.08-light)*1.8,0.,1.)*fade;
   if(a.y>.87)hatch*=.64;
   c*=1.-.42*hatch*rule((uv.x+uv.y)*12.5,.089)-.27*hatch*hatch*rule((uv.x-uv.y)*15.3,.045);
   c+=vec3(.029)*(grain-.47)*fade;
   if(mode<8.||mode==19.||mode==17.){
    vec2 edge=min(rim,1.-rim)/max(vec2(.000001),fwidth(rim));
    c*=.45+.55*smoothstep(.0,1.1,min(edge.x,edge.y));
   }
 }
 float fog=.4*smoothstep(45.,485.,d)+.6*smoothstep(300.,1190.,d);
 gl_FragColor=vec4(mix(c*light,vec3(.87,.833,.737),fog),alpha);
}
`

export function printWorld(renderer,scene,detail){
 const small=matchMedia('(max-width: 850px)').matches
 const n=small?1024:1536
 const shadow=new T.WebGLRenderTarget(n,n)
 shadow.depthTexture=new T.DepthTexture(n,n)
 const matrix=new T.Matrix4()
 const sun=new T.OrthographicCamera(-116,116,116,-116,2,710)
 sun.layers.set(2) // Nur Häuser, Bäume und Ausstattung werfen Schatten.
 const depth=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 const shared={buildingsDepth:{value:shadow.depthTexture},shadowView:{value:matrix},sunBias:{value:1/n}}
 const kit=druckbogen(detail,()=>fragment,[],shared)
 const materials=new Map()
 function material(hex,style=0){
   const k=hex+'.'+style
   if(!materials.has(k)){
     const tint=new T.Vector4(((hex>>16)&255)/255,((hex>>8)&255)/255,(hex&255)/255,style)
     const uniforms={...shared,tint:{value:tint},sheet:{value:null}}
     materials.set(k,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,
       side:T.DoubleSide,defines:style===30?{BAU:1}:{}}))
   }
   return materials.get(k)
 }
 // Ein Schattenpass für die Häuser und Bäume der unmittelbaren Umgebung.
 // Auf gleicher Position bleibt das Tiefenbild beim Umschauen erhalten.
 let cx=Infinity,cz=Infinity
 function shade(x,y,z){
   if(Math.hypot(cx-x,cz-z)<32)return
   cx=x;cz=z
   sun.position.set(x-153.6,y+240,z+144)
   sun.lookAt(x,y,z)
   sun.updateMatrixWorld()
   matrix.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
   const before=renderer.getRenderTarget()
   scene.overrideMaterial=depth
   renderer.setRenderTarget(shadow)
   renderer.render(scene,sun)
   renderer.setRenderTarget(before)
   scene.overrideMaterial=null
 }
 return {kit,material,shade}
}

export function sky(scene){
 const sky=new T.Mesh(new T.SphereGeometry(1600,24,14),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 direction;
   void main(){direction=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
  fragmentShader:`varying vec3 direction;
   void main(){
    vec3 v=normalize(direction);
    float t=smoothstep(.0,.66,max(0.,v.y));
    vec3 c=mix(vec3(.87,.833,.737),vec3(.325,.512,.61),sqrt(t));
    c+=.028*smoothstep(.55,.94,sin(v.y*54.+v.z*7.+sin(v.x*4.)))*t;
    c+=.16*pow(max(0.,dot(v,normalize(vec3(-.48,.75,.45)))),18.);
    gl_FragColor=vec4(c,1.);
   }`
 }))
 sky.frustumCulled=false
 sky.renderOrder=-10
 // Himmel ausschliesslich in der Spielkamera.
 sky.layers.set(1)
 scene.add(sky)
}
