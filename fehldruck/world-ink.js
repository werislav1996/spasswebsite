// Weltfeste Schraffur. Der Stempelatlas wird nur einmal beschrieben.
// Statische Bauteile werden je Hallensegment und Grundform gemeinsam gezeichnet.
import {mitLicht} from './werkstatt-teile.js';
import {lamps} from './layout.js';
const T=globalThis.THREE;
export const black=0x111418, charcoal=0x26282b, slate=0x515457, steel=0x858789, light=0xc0beb5,
  paper=0xf8f3df, white=0xfffdf3, red=0xe22427, ox=0x812124, petrol=0x1cd6c5;
const VERTEX=`
attribute vec4 pigment;
attribute vec4 atlas;
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
void main() {
  mat4 m=modelMatrix*instanceMatrix;
  vec4 p=m*vec4(position,1.);
  world=p.xyz;
  mat3 b=mat3(m);
  norm=normalize(b*(normal/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]))));
  dye=pigment;
  rim=uv;
  printUV=vec4(atlas.xy+uv*atlas.zw,atlas.z,atlas.w);
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
// Die sechs Lichtkreise überschneiden sich nicht. Die Trennlinien verlaufen
// durch die Zwischenräume. Pro Fragment genügt der Abstand zu einer Leuchte.
const source=id=>'fixture['+lamps.findIndex(b=>b.damageId===id)+']';
// Die Kartendaten verwenden auch die Farbpalette. Erst beim Szenenbau
// ist die vollständige Leuchtenliste für das Shaderprogramm erforderlich.
const fragmentShader=()=>`
uniform sampler2D sheet;
uniform float infrarot,lampe,luftsicht;
uniform float tick,blackout,halt,details;
uniform vec3 weather;
uniform vec4 hofLicht,hofMasten,hofHimmel;
uniform vec3 hofEtagen;
uniform vec2 circuits,staff;
uniform vec4 fixture[${lamps.length}],searchBeam;
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
float rule(float p,float weight) {
  float a=max(.001,fwidth(p));
  return (1.-smoothstep(weight,weight+a*.8,abs(fract(p+.5)-.5)))*(1.-smoothstep(.38,.81,a));
}
float hash(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float belag(vec2 p){
  vec2 f=fract(p),i=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
             mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
  vec3 c=dye.rgb, n=normalize(norm);
  float mode=floor(dye.a+.5), d=length(cameraPosition-world), alpha=1.;
  vec3 a=abs(n);
  vec2 uv=a.y>.69?world.xz:(a.x>.72?world.zy:world.xy);
  float fade=1.-smoothstep(17.,55.,d);
  float grain=hash(floor(uv*115.));
  float dots=rule((uv.x+uv.y)*12.5,.089);
  float ticked=rule((uv.x-uv.y)*15.3,.045);
  float key=dot(n,vec3(-.48,.75,.45));
  bool street=world.z>66. || (world.x<34. && world.z>32.);
  float light=key<-.49?.39:key<-.1?.59:key<.3?.77:key<.62?.92:1.;
  if(mode==1.) { // Atlas
    vec4 tex=texture2D(sheet,printUV.xy);
    if(tex.a<.43)discard;
    c=tex.rgb; light=1.;
  } else if (mode==2.) { // klinkers, mortar and the occasional repointed brick
    vec2 q=uv*vec2(1.53,3.6);q.x+=mod(floor(q.y),2.)*.5;
    float mortar=max(rule(q.y,.027),rule(q.x,.014));
    c=mix(c*(.72+.32*hash(floor(q))),vec3(.092),mortar*.84);
    if (mod(floor(uv.y*3.6),9.)<1.) c*=.77;
  } else if (mode==3.) {
    vec2 q=uv*1.35;float tileTone=hash(floor(q));
    c*=.81+.19*tileTone;
    c*=1.-.47*max(rule(q.x,.009),rule(q.y,.009));
    c*=1.-.18*step(.934,tileTone);
    c*=1.-.3*(1.-smoothstep(0.,.11,abs(uv.y-5.)))*(1.-a.y);
  } else if(mode==4. && weather.x==4.) {
    // Flache Pfützen und unterbrochene Spiegelungen auf dem Werkhof.
    float f=belag(uv*vec2(.18,.37))+.47*belag(uv*.86)+.16*belag(uv*2.88);
    float wet=smoothstep(1.07,1.15,f+.077*(grain-.5)*fade);
    float streak=.64+.36*hash(floor(uv*vec2(.64,16.)));
    float sky=1.-smoothstep(.08,.72,abs(normalize(cameraPosition-world).y));
    c*=.93+.09*grain*fade+.032*f;
    c+=wet*(vec3(.07,.094,.11)+vec3(.23,.215,.184)*sky*streak);
  } else if(mode==4.) { // asphalt
    float ripple=hash(floor(uv*vec2(1.7,19.)));
    float noise=hash(floor(uv*vec2(1.,4.)));
    float wet=step(.47,noise*.57+ripple*.43);
    c=c*(.93+grain*.13)+vec3(.17,.17,.155)*wet*(.5+ripple*.66);
    float ribbon=abs(fract((uv.x+.18*ripple)/8.)-.5);
    c+=vec3(.25,.235,.225)*(1.-smoothstep(.01,.095,ribbon))*step(.4,ripple);
    if (uv.x>14. && uv.x<26. && uv.y>65.)c+=vec3(.23,-.005,.0)*wet*(1.-smoothstep(0.,13.,uv.y-65.));
  } else if(mode==5.) { // concrete floor
    float joint=max(rule(uv.x/3.,.004),rule(uv.y/3.,.004));
    c*=.88+.09*hash(floor(uv/3.))+.09*hash(floor(uv*4.))*fade;
    c*=1.-.62*joint;
    vec2 q=abs(fract(uv/vec2(11.,8.))-.5);
    float spill=1.-smoothstep(.26,.51,length(q));
    c*=.69+spill*.39;
    c+=vec3(.048)*step(.76,hash(floor(vec2(uv.x*2.,uv.y*48.))))*spill*fade;
  } else if(mode==6.) {
    c*=1.-.65*rule(uv.y*5.,.037);
    c*=.91+.09*fract(uv.y*5.);
  } else if(mode==7.) {
    c*=1.-.44*max(rule((uv.x+.49*uv.y)*6.,.039),rule((uv.x-.49*uv.y)*6.,.039));
  } else if(mode==8.) { // clear & wired glass
    alpha=.12+.15*rule((uv.x-.3*uv.y)*.5,.056);
    light=1.;
  } else if(mode==9.) {
    alpha=.42+.21*rule(uv.y*8.,.18)+.16*(1.-smoothstep(1.12,1.55,mod(world.y,5.)));
    light=1.;
  } else if(mode==10.) {
    float mesh=max(rule((uv.x-.55*uv.y)*4.,.047),rule((uv.x+.55*uv.y)*4.,.047));
    if (mesh<.13) discard;
    alpha=.73;
  } else if(mode==11.) {
    c=mix(vec3(.06,.06,.065),c,smoothstep(.40,.47,fract((uv.x-uv.y)*2.8)));
  } else if(mode==12.) { // unlit
    light=1.;
  } else if(mode==13.) { // traffic cones, glow cutouts
    float dist=length(rim-.5)*2.;
    if(dist>=1.)discard;
    alpha=(1.-smoothstep(.01,1.,dist))*.47;
    light=1.;
  } else if(mode==14.) {
    c*=1.-.31*rule(uv.y*29.,.035);
    c*=.91+.11*hash(floor(uv*vec2(2.,54.)));
  } else if(mode==15.) {
    alpha=.05+.074*(1.-rim.y);light=1.;
  } else if(mode==16.) {
    float radius=max(abs(rim.x-.5),abs(rim.y-.5));
    alpha=.59*(1.-smoothstep(.26,.5,radius));
    light=1.;
  } else if(mode==17.) {
    c*=.9+.07*hash(floor(uv*48.));
    c*=1.-.32*rule(uv.y*2.,.02);
  } else if(mode==18.) {
    float band=fract(rim.x+tick*.57);
    c*=1.-.55*step(.82,band);
  }
  if(mode!=1. && mode!=12. && mode!=13. && mode!=15. && mode!=16.) {
    // Lokaler Lichtabfall folgt der getroffenen Leuchte auch an senkrechten Flächen.
    // Der signierte Radius unterscheidet intakten Strahler und stromlosen Bereich.
    if(d<36. && weather.x!=4.){
      vec4 f=world.x<35. ?
        (world.z<30.5 ? ${source('rolle')} : world.z<46. ? ${source('hoflicht')} : ${source('logenlicht')}) :
        (world.x<63. ? ${source('falz')} : world.z<34. ? ${source('satz')} : ${source('paket')});
      vec3 offset=world-f.xyz;
      float r=abs(f.w);
      float spot=1.-smoothstep(r*.22,r,length(offset.xz));
      spot*=1.-smoothstep(-.12,.45,offset.y);
      float glow=f.w>0.?spot:0.,dark=spot-glow;
      float blend=1.-smoothstep(24.,36.,d);
      light*=1.+(.149*glow-.61*dark)*blend;
      c+=vec3(.049,.041,.015)*blend*glow;
      if(street && searchBeam.w>.0){
        vec2 center=mix(searchBeam.xy,vec2(32.03,40.),clamp(world.y/7.41,0.,1.));
        float size=max(.15,searchBeam.z*(1.-world.y/7.41));
        float cone=1.-smoothstep(.79,1.,distance(world.xz,center)/size);
        c+=vec3(.43,.377,.198)*cone*searchBeam.w;
      }
    }
    if(!street && world.x>64. && world.z<32.)light*=1.-blackout*.44;
    if(mode!=4. && a.y<.65 && mode<8.)light*=.79+.21*smoothstep(.02,1.,mod(world.y,5.));
    float hatch=clamp((1.08-light)*1.8,0.,1.)*fade;
    c*=1.-.42*hatch*dots-.27*hatch*hatch*ticked;
    c+=vec3(.029)*(grain-.47)*fade;
    float edge=min(min(rim.x,1.-rim.x)/max(.000001,fwidth(rim.x)),min(rim.y,1.-rim.y)/max(.000001,fwidth(rim.y)));
    if(mode<8. || mode==11. || mode==14. || mode==17.) {
      c*=.43+.57*smoothstep(.0,1.1,edge);
    }
  }
  if(mode==12.&&world.x>64.&&world.z<32.&&world.y>7.96)light*=1.-blackout*.84;
  // Eigene Sicherungen in der Rotation und der Versandhalle. Die roten
  // Leitstreifen und Schilder sind an der Notstromschiene angeschlossen.
  if(world.x>4. && world.z>4. && world.z<66.){
    float loss=world.z<32.&&world.x<64.?circuits.x:world.z>32.&&world.x>34.?circuits.y:0.;
    if(world.x>100.)loss=max(staff.x,world.x>104.&&world.z>55.&&world.z<60.?staff.y:0.);
    if(mode==12.&&(world.y>7.94||(world.x>100.&&world.y>3.)))light*=1.-.92*loss;
    if(mode!=12.&&mode!=1.&&mode!=13.){
      float lamp=1.-smoothstep(.36,4.,abs(mod(world.x-1.,9.)-4.5));
      c=mix(c,c*vec3(.63,.43,.40)+vec3(.17,.017,.009)*lamp,loss);
    }
  }
  // Die nasse Fläche spiegelt nur die helle Himmelsrichtung. Der Glanz
  // folgt dem Blickwinkel und endet am Dachrand und vor dem Zollhaus.
  if(d<40. && (mode==8.||mode==6.||mode==3.||mode==5.||mode==7.||mode==4.)){
    vec3 eye=normalize(cameraPosition-world);
    float grazing=1.-abs(dot(n,eye));
    float sheen=grazing*grazing*fade*details;
    if(mode==8.){
      alpha+=.126*sheen;
      c+=vec3(.07,.12,.154)*sheen;
    }else if(mode==6.){
      c+=vec3(.087,.085,.08)*sheen*(.6+.4*grain);
    }
    bool outside=weather.x==1.?world.y>=14.95:weather.x==2.?world.x>29.||world.z<55.:weather.x>=3.;
    if(outside && n.y>.78 && mode!=8. && weather.x!=4.){
      float pool=smoothstep(.21,.89,hash(floor(uv*vec2(1.7,3.1)))+.154*grain);
      c=mix(c,c*vec3(.81,.857,.905)+vec3(.14,.18,.21)*sheen,pool);
      if(details>.5)c+=vec3(.119,.153,.184)*sheen*pool*max(0.,sin(uv.y*87.+tick*2.13+uv.x*4.));
    }
    if(outside && weather.x!=4.)light+=weather.y*(.11+.23*max(0.,dot(n,vec3(.4,.7,.47))));
  }
  if(weather.x==4. && mode!=1.){
    light=max(.74,light)*(.96+.08*max(0.,n.y));
    if(mode==4.) {
      vec2 p=world.xz;
      bool abend=(abs(p.x+.9)<9. && abs(p.y-7.86)<6.45) ||
        (abs(p.x+31.4)<10.6 && abs(p.y-.93)<11.3) ||
        (abs(p.x-29.3)<8.5 && abs(p.y-1.43)<11.75);
      if(abend)light*=.73;
    }
  }
   if(infrarot>.5){
    float t=.084+.46*dot(c,vec3(.27,.59,.14))+.058*n.y+.033*n.x;
    t+=.025*(hash(floor(world.xz*3.))-.5);
    if(mode==12.)t=.92;
    if(mode==24.)t=.71+.15*dot(n,normalize(cameraPosition-world))+.075*n.y+.055*n.x+.14*sqrt(dot(dye.rgb,vec3(.25,.62,.13)));
    gl_FragColor=vec4(vec3(t),alpha);return;
   }
  // Der Lichtkegel folgt der gerenderten Blickachse. Nur sichtbare
  // Flächen nehmen Licht an, auch wenn beide Hände eine Lampe tragen.
  // Im Werkhof erreichen Notstrom und die vier Hofleuchten auch die
  // Hauswände. Andere Karten setzen hofHimmel.w nicht.
  if(hofHimmel.w>.5){
    float nacht=hofLicht.x;
    if(mode!=12.&&mode!=1.){
      vec2 pol=world.z<0.?(world.x<0.?vec2(-17.9,-21.):vec2(18.1,-19.)):
                            (world.x<0.?vec2(-17.8,24.):vec2(20.,26.));
      float an=world.z<0.?(world.x<0.?hofMasten.x:hofMasten.y):(world.x<0.?hofMasten.z:hofMasten.w);
      float kreis=an*(1.-smoothstep(2.,13.,length(world.xz-pol)))*(1.-smoothstep(6.9,8.,world.y));
      float basis=1.-smoothstep(8.,17.,length(world.xz-vec2(0.,7.)));
      // Pro Stock zwei separat schaltbare Leuchten, Bit 0 West und Bit 1 Ost.
      float schalter=world.y<4.26?hofEtagen.x:(world.y<8.26?hofEtagen.y:hofEtagen.z);
      float innen=mix(mod(schalter,2.),floor(schalter*.5),smoothstep(-1.35,1.35,world.x));
      if(abs(world.x)<8. && abs(world.z-7.)<6. && world.y<12.26)basis=.32+(1.31 * innen);
      float kegel=kreis+basis*.45;
      c*=mix(vec3(1.),vec3(.32,.43,.62)+vec3(.79,.62,.37)*kegel,nacht);
      c+=vec3(.085,.062,.034)*nacht*kegel;
      light+=hofLicht.w;
      if(n.y>.82 && (world.y<.4||world.y>12.)){
        float glanz=max(0.,1.-abs(dot(n,normalize(cameraPosition-world))));
        c+=vec3(.12,.16,.2)*hofLicht.y*glanz*glanz*(.6+.4*grain);
        if(hofLicht.y<0.) c=mix(c,vec3(.82,.88,.94),.43*grain);
      }
    }
  }
  if(lampe>.0 && d<19.){
    vec3 blick=(viewMatrix*vec4(world,1.)).xyz;
    float winkel=length(blick.xy)/max(.01,-blick.z);
    float kern=1.-smoothstep(.07,.205,winkel);
    float rand=1.-smoothstep(.12,.42,winkel);
    float falloff=(1.-smoothstep(1.5,19.,d))*(.4+.6*abs(dot(n,(cameraPosition-world)/max(.01,d))));
    float licht=falloff*(.66*kern+.39*rand);
    c+=vec3(.14,.117,.085)*licht;
    light+=licht*.72;
  }
  c*=light;
  // Aus der Luft liegt der Boden jenseits der normalen Nebelgrenze.
  float fog=smoothstep(10.,82.,d);
  if(hofHimmel.w>.5)c=mix(c,hofHimmel.rgb,smoothstep(max(5.,75.-hofLicht.z*50.),180.-hofLicht.z*84.,d*luftsicht));
  else if(weather.x==4.)c=mix(c,vec3(.906,.835,.729),smoothstep(75.,180.,d*luftsicht));
  else c=mix(c,vec3(.57,.578,.565),fog*.82);
  gl_FragColor=vec4(c,alpha);
}`;

export function waffenlicht(s){
 const w=s.w,g=w?.slots?.[w.slot]
 return +(!s.hof?.luft&&!g?.stand142&&mitLicht(g?.laser)&&s.mode==='play'&&!w.inspect&&!w.reload&&!w.install&&!w.outgoing&&
  !s.held&&!s.pose&&!s.sw?.seat&&!s.sw?.adlerauge?.drohnen?.aktiv)
}
export function pressKit(scene) {
  let seed=1729;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const tiles=new Map(),zusatz=new WeakMap();
  const sheet=new T.CanvasTexture(canvas);
  sheet.anisotropy=4;
  const uniforms={hofHimmel:{value:new T.Vector4(0,0,0,0)},hofLicht:{value:new T.Vector4()},hofMasten:{value:new T.Vector4()},hofEtagen:{value:new T.Vector3()},luftsicht:{value:1},lampe:{value:0},infrarot:{value:0},weather:{value:new T.Vector3()},details:{value:1},staff:{value:new T.Vector2()},circuits:{value:new T.Vector2()},sheet:{value:sheet},tick:{value:0},blackout:{value:0},halt:{value:0},
     fixture:{value:lamps.map(b=>new T.Vector4(b.x,b.y,b.z,b.radius))},searchBeam:{value:new T.Vector4()}};
  const ink=new T.ShaderMaterial({vertexShader:VERTEX,fragmentShader:fragmentShader(),uniforms});
  const glaze=ink.clone();glaze.uniforms=uniforms;glaze.depthWrite=false;glaze.transparent=true;glaze.side=T.DoubleSide;glaze.forceSinglePass=true;
  const cube=new T.BoxGeometry(), tube=new T.CylinderGeometry(.5,.5,1,16),
    orb=new T.SphereGeometry(.5,10,7), plane=new T.PlaneGeometry(),
    cone=new T.CylinderGeometry(.05,.5,1,24,1,true),ring=new T.TorusGeometry(.44,.06,6,20);
  const batches=new Map(),tr=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
  let current=scene, origin=new T.Vector3();
  function begin(x=0,y=0,z=0) {
    current=new T.Group(); current.position.set(x,y,z); origin.copy(current.position);scene.add(current);return current;
  }
  function end(){current=scene;origin.set(0,0,0);}
  function place(g,x,y,z,w,h,d,color,mode=0,rx=0,ry=0,rz=0,uv=null,q=null) {
    const transparent=[8,9,10,13,15,16].includes(mode);
    const mat=zusatz.get(uv)??(transparent?glaze:ink)
    const id=mat.id+'-'+current.id+'-'+g.id+'-'+transparent+'-'+(current===scene?[Math.floor(x/25),Math.floor(z/23)].join('/'):'');
    let batch=batches.get(id);
    if(!batch) {batch={group:current,geo:g,mat,poses:[],colors:[],uv:[]};batches.set(id,batch);}
    tr.position.set(x,y,z).sub(origin);
    if(q)tr.quaternion.copy(q);else tr.rotation.set(rx,ry,rz,'YXZ');
    tr.scale.set(w,h,d);tr.updateMatrix();
    batch.poses.push(...tr.matrix.elements);
    batch.colors.push((color>>16&255)/255,(color>>8&255)/255,(color&255)/255,mode);
    if(uv)batch.uv.push(...uv);else batch.uv.push(0,0,0,0);
  }
  const box=(...args)=>place(cube,...args), cyl=(...args)=>place(tube,...args), ell=(...args)=>place(orb,...args),
    halo=(...args)=>place(ring,...args), quad=(...args)=>place(plane,...args), shaft=(...args)=>place(cone,...args);
  const zrot=Math.PI/2;
  const flat=(x,y,z,w,d,c,mode=0,theta=0)=>quad(x,y,z,w,d,1,c,mode,-zrot,theta);
  const shade=(x,y,z,w,d)=>flat(x,y+.009,z,w,d,black,16);
  const q=new T.Quaternion();
  function wire(x,y,z,xx,yy,zz,width,color,form='tube',mode=0){
    dir.set(xx-x,yy-y,zz-z);const len=dir.length();q.setFromUnitVectors(up,dir.normalize());
    place(form==='tube'?tube:cube,(x+xx)/2,(y+yy)/2,(z+zz)/2,width,len,width,color,mode,0,0,0,null,q);
  }
  const css=n=>'#'+n.toString(16).padStart(6,'0');
  // Jede belegte Spalte merkt sich ihre Unterkante. Kleine Aushänge passen so auch
  // neben die hohen Druckbogen. Bereits ausgegebene UVs bleiben unverändert.
  const geaendert=new Set()
  const neueKanten=()=>[{x:3,y:3},{x:2048,y:2048}]
  let kanten=neueKanten(),ctx=canvas.getContext('2d'),seite=ink
  function folgeseite(){
    const blatt=document.createElement('canvas')
    blatt.width=blatt.height=2048
    ctx=blatt.getContext('2d')
    kanten=neueKanten()
    const textur=new T.CanvasTexture(blatt)
    textur.anisotropy=sheet.anisotropy
    // Auch später ergänzte Licht- und Wetterwerte mit der Hauptseite teilen.
    const werte=Object.create(uniforms)
    werte.sheet={value:textur}
    seite=new T.ShaderMaterial({vertexShader:ink.vertexShader,fragmentShader:ink.fragmentShader,uniforms:werte})
    sheet.addEventListener('dispose',()=>textur.dispose())
  }
  function stamp(key,ratio,draw,high=76) {
    if(tiles.has(key))return tiles.get(key);
    const h=high,w=Math.min(640,Math.max(46,Math.round(h*ratio)));
    let a=-1,b=-1,ay=2048
    for(let i=0;i<kanten.length-1;i++){
      const rechts=kanten[i].x+w+6
      if(rechts>2048)break
      let y=0,j=i
      while(kanten[j].x<rechts)y=Math.max(y,kanten[j++].y)
      if(y<ay){a=i;b=j;ay=y}
    }
    if(a<0||ay+h>2048){
      if(!Number.isFinite(w)||h>2045)throw Error('Ungültiges Druckformat: '+key)
      folgeseite()
      return stamp(key,ratio,draw,high)
    }
    const ax=kanten[a].x,rechts=ax+w+6,neu=[{x:ax,y:ay+h+6}]
    if(rechts<kanten[b].x)neu.push({x:rechts,y:kanten[b-1].y})
    kanten.splice(a,b-a,...neu)
    ctx.save();ctx.translate(ax,ay);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();draw(ctx,w,h,css);ctx.restore();
    const v=[(ax+1)/2048,1-(ay+h-1)/2048,(w-2)/2048,(h-2)/2048];tiles.set(key,v);
    if(seite!==ink)zusatz.set(v,seite)
    geaendert.add(seite.uniforms.sheet.value)
    return v;
  }
  function sign(str,x,y,z,w,h,angle=0,fg=paper,bg=black,roll=0,tilt=0,high=str.length<4?104:74) {
    const uv=stamp([str,fg,bg].join('/'),w/h,(c,W,H)=>{
      if(bg!==null){c.fillStyle=css(bg);c.fillRect(0,0,W,H);}
      c.fillStyle=css(fg);
      const family='Impact, "Arial Narrow", Arial, sans-serif';
      c.font='900 '+Math.round(H*.97)+'px '+family;c.textAlign='center';c.textBaseline='middle';
      c.translate(W/2,H*.52);
      c.scale(W*.9/c.measureText(str).width,1);
      c.fillText(str,0,0);
    },high);
    quad(x,y,z,w,h,1,white,1,tilt,angle,roll,uv);
  }
  function poster(uv,x,y,z,w,h,angle=0,roll=0,tilt=0) {
    quad(x,y,z,w,h,1,white,1,tilt,angle,roll,uv);
  }
  function finish() {
    for(const {group,geo,mat,poses,colors,uv} of batches.values()){
      const g=geo.clone();
      g.setAttribute('pigment',new T.InstancedBufferAttribute(new Float32Array(colors),4));
      g.setAttribute('atlas',new T.InstancedBufferAttribute(new Float32Array(uv),4));
      const obj=new T.InstancedMesh(g,mat,poses.length/16);
      // Die Bewegung sitzt in der Elterngruppe. Die Chargen selbst bleiben lokal identisch.
      obj.matrixAutoUpdate=false;
      obj.instanceMatrix.array.set(poses); obj.instanceMatrix.needsUpdate=true; obj.computeBoundingSphere();
      group.add(obj);
    }
    batches.clear()
    for(const textur of geaendert)textur.needsUpdate=true
    geaendert.clear()
  }
  return {box,cyl,ell,halo,quad,shaft,flat,shade,wire,stamp,sign,poster,begin,end,random,finish,uniforms};
}
