// Kleine Druckerei für die Vordergrundmodelle. Alle Masse sind in Millimetern.
// Eine Geometrie pro beweglichem Teil, ein gemeinsamer Farbpass plus Tuschekante.
const T=globalThis.THREE;
export const PI=Math.PI, K=0x111318, coal=0x28282a, iron=0x505257, steel=0x92948f,
 nickel=0xcecec4, white=0xfff7db, red=0xe52629, rust=0x882222, brass=0xe1af5c,
 skin=0xe5bb91, shade=0x9e6751, leather=0x602d20, wood=0x995334, orange=0xf76722;

// Im vierten Farbbyte stehen Werkstoff und bei abgeplatzter Brünierung
// die Schwelle, ab der der betreffende Splitter sichtbar ist. Die Polygone
// bleiben im selben Puffer und brauchen keinen weiteren Zeichenaufruf.
const holz=new Set([wood,0x99502c,0x884323,0x764128,0xa05e36,0x6a3821,0xab633a,
 0xb26c38,0xb06a3f,0x82412a,0x754027,0x4c281e,0xc88641,0x693320,0xc6814e,0xde9a58])
const metall=new Set([coal,iron,steel,nickel,0x384655,0x384854,0x394b58,0x354554,
 0x33475b,0x334353,0x354657,0x364754,0x354756,0x28343e,0x526475])
function oberflaeche(c){
 if(holz.has(c))return 1
 if(c===leather||c===0x5d301b||c===0x985535)return 2
 if(c===brass)return 3
 if(metall.has(c))return 4
 if(c===K||c===skin||c===shade||c===orange)return 0
 // Farbige Kunststoffe und beschichtete Gehäuse. Leuchtfarben und
 // Sichtmarken sollen auch bei hoher Abnutzung gut lesbar bleiben.
 return Math.max(c>>16,c>>8&255,c&255)<190?5:0
}
const vertexShader=`
attribute vec4 paint;
attribute vec3 hull;
uniform vec2 viewport;
uniform float patina;
varying vec4 finish;
varying vec3 n, pigment, local, eye;
void main(){
 vec4 v=modelViewMatrix*vec4(position,1.);
 eye=-v.xyz;
 n=normalize(normalMatrix*normal);
 pigment=paint.rgb;
 finish=vec4(hull,paint.a*255.);
 local=position;
 gl_Position=projectionMatrix*v;
 if(finish.w>15.5 && finish.w>16.+patina*230.)gl_Position=vec4(-2.,-2.,0.,1.);
 #ifdef INK
 vec2 dir=(normalMatrix*hull).xy;
 gl_Position.xy+=dir*inversesqrt(max(.05,dot(dir,dir)))*2.65*gl_Position.w/viewport;
 gl_Position.z+=.00016*gl_Position.w;
 #endif
}`;
const fragmentShader=`
varying vec3 n,pigment,local,eye;
uniform float glint,patina;
varying vec4 finish;
uniform vec3 traces;
float scatter(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
void main(){
 #ifdef INK
 gl_FragColor=vec4(.027,.023,.032,1.);
 #else
 vec3 N=normalize(n),V=normalize(eye);
 float key=dot(N,normalize(vec3(-.48,.85,.36)));
 vec2 uv=vec2(local.z+local.x*.74,local.y+local.x*.31);
 float stoff=finish.w;
 float klein=1.-smoothstep(.8,3.6,max(fwidth(uv.x),fwidth(uv.y)));
 float grit=scatter(floor(uv*.83));
 float light=key<-.42?.36:key<-.035?.57:key<.42?.82:1.05;
 float metallic=(1.-smoothstep(.03,.12,abs(pigment.r-pigment.b)))*smoothstep(.09,.28,pigment.r);
 float rim=1.-smoothstep(.02,.25,abs(dot(N,V)));
 float spec=dot(reflect(-V,N),normalize(vec3(-.49,.84,-.36)));
 float polish=.27*smoothstep(.8,.94,spec)+.34*rim;
 float band=dot(local,vec3(.24,.42,.126));
 float width=fwidth(band);
 float ink=(1.-smoothstep(.026,.065+width*.28,abs(fract(band)-.5)))*(1.-smoothstep(.25,.53,width));
 float hatch=ink*(1.-smoothstep(.04,.37,key));
 vec3 rgb=pigment*light*(1.-.47*hatch);
 // Die Faser läuft längs zum Schaft. Quer über der Griffschale ist
 // die Maserung enger. In der Ferne verschwinden die feinen Linien.
 if(stoff>.5&&stoff<1.5){
   float f=uv.y+.083*uv.x+1.54*sin(.044*uv.x+.11*uv.y)+2.1*sin(.029*uv.x-.13*uv.y);
   float ring=sin(f*.92)+.44*sin(f*2.5);
   rgb*=1.+(.11*ring-.14*smoothstep(.72,1.1,ring)+.063*(grit-.5))*klein;
   rgb+=vec3(.12,.067,.023)*smoothstep(.36,.68,abs(ring))*klein*patina;
   metallic=.16;
 }else if(stoff>1.5&&stoff<2.5){
   rgb*=1.+.22*(grit-.5)*klein;
   rgb+=vec3(.118,.067,.031)*patina*rim;
 }else if(stoff>2.5&&stoff<3.5){
   rgb+=vec3(1.,.84,.43)*(.68*polish+.08*key);
 }else if(stoff>5.5&&stoff<6.5){
   rgb*=1.+.16*(grit-.5)*klein;
 }else if(stoff>3.5&&stoff<5.5){
   float stahl=1.-step(4.5,stoff);
   // Glanz auf den erhabenen Rändern, matte Druckstellen im Kunststoff.
   float rand=smoothstep(.49,.91,dot(finish.xyz,finish.xyz));
   float rau=scatter(floor(uv*vec2(.119,.72)));
   float blank=patina*rand*(.26+.74*rau);
   float kratzer=step(.95,rau)*(.27+.73*grit)*klein*patina;
   float schliff=mix(grit-.5,rau-.5,stahl);
   rgb+=(.045+.032*stahl)*schliff*klein;
   rgb=mix(rgb,vec3(.74,.74,.70)*light,(.21+.44*stahl)*(.76*blank+.8*kratzer));
   metallic=max(metallic,.18+.32*stahl)+.34*blank;
 }
 rgb+=vec3(1.,.97,.87)*(metallic*polish+glint*(.16+.38*max(0.,-N.z)));
 // Flecken und Tropfen bleiben beim Schwenken am jeweiligen Teil haften.
 if(max(traces.x,max(traces.y,traces.z))>.002){
   float speck=step(.64,grit)*(.25+.75*scatter(floor(uv*.112)));
   rgb=mix(rgb,vec3(.76,.618,.46),traces.x*speck*.49);
   if(traces.y>.002){
     vec2 p=uv/vec2(12.,17.);float r=scatter(floor(p));
     vec2 d=fract(p)-vec2(.22+.49*r,.28+.44*fract(r*47.));
     float bead=(1.-smoothstep(.097,.134,length(d)))*step(.22,r);
     float shine=1.-smoothstep(.018,.069,length(d+vec2(.044,-.046)));
     rgb=rgb*(1.-traces.y*(.097+.31*bead))+vec3(.61,.78,.84)*traces.y*(.77*shine+.12*bead);
   }
   if(traces.z>.002){
     vec2 p=uv/vec2(43.,32.);float r=scatter(floor(p));
     float blip=length(fract(p)-vec2(.28+.47*r,.33+.38*fract(r*28.)));
     float spill=(1.-smoothstep(.16,.22,blip+.076*grit))*step(.53,r);
     rgb=mix(rgb,vec3(.11,.24,.41)*light,traces.z*min(1.,spill+.6*step(.962,grit)));
   }
 }
 gl_FragColor=vec4(rgb,1.);
 #endif
}`;
const patina={value:.18},viewport={value:new T.Vector2(1280,720)},glint={value:0},traces={value:new T.Vector3()};
export function plateLight(w,h,flash,state){
  traces.value.set(state?.dust||0,state?.rain||0,state?.inkStain||0);
  // Der Zähler gehört zum Exemplar. Das Betrachten oder Vorführen in
  // der Werkstatt schreibt weder ihn noch einen Zustand ins Inventar.
  const n=state?.slots?.[state.slot]?.count||0;
  const abnutzung=.18+.58*n/(n+44)+.14*traces.value.x+.1*traces.value.z;
  patina.value=Number.isFinite(state?.patina)?Math.min(1,Math.max(0,state.patina)):abnutzung;
  viewport.value.set(w,h);glint.value=flash;
}
const stock=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{viewport,glint,traces,patina}});
const outline=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.BackSide,defines:{INK:1},uniforms:{viewport,glint,traces,patina}});
const unitBox=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7), tube=new T.CylinderGeometry(1,1,1,12,1);
const mat=new T.Matrix4(),norm=new T.Matrix3(),P=new T.Vector3(),N=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler();
const V=(...a)=>new T.Vector3(...a);
const axis=V(0,1,0);
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  parent?.add(g);g.position.set(x,y,z);return g;
}
function geometry(g,shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,typ=oberflaeche(color)){
  const buf=g.userData.build??={p:[],n:[],c:[],i:[],h:[]};
  const pos=shape.attributes.position,n=shape.attributes.normal,idx=shape.index,base=buf.p.length/3;
  mat.compose(P.set(x,y,z),rx?.isQuaternion?rx:Q.setFromEuler(E.set(rx,ry,rz)),N.set(w,h,d));
  norm.getNormalMatrix(mat);
  for(let i=0;i<pos.count;i++){
    P.fromBufferAttribute(pos,i).applyMatrix4(mat);
    N.fromBufferAttribute(n,i).applyMatrix3(norm).normalize();
    buf.p.push(P.x,P.y,P.z);buf.n.push(N.x,N.y,N.z);buf.c.push(color>>16,color>>8&255,color&255,typ);
    // Ein gemeinsamer Eckscheitel über die Flächengrenze hinweg schliesst die Kontur.
    N.fromBufferAttribute(pos,i).applyQuaternion(rx?.isQuaternion?rx:Q).normalize();
    buf.h.push(N.x,N.y,N.z);
  }
  if(idx)for(let i=0;i<idx.count;i++)buf.i.push(base+idx.getX(i));
  else for(let i=0;i<pos.count;i++)buf.i.push(base+i);
}
// Vier gemeinsame Eckpunkte für gefaltete Flächen. Die optionale
// Auswärtsrichtung hinter den Ortskoordinaten hält die Tuschenaussenkante
// über die einzelnen Facetten eines gekrümmten Körpers hinweg geschlossen.
export function facette(g,color,a,b,c,d){
 const buf=g.userData.build??={p:[],n:[],c:[],i:[],h:[]},base=buf.p.length/3;
 P.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
 N.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
 N.crossVectors(P,N).normalize();
 const typ=oberflaeche(color);
 for(const p of d?[a,b,c,d]:[a,b,c]){
  buf.p.push(p[0],p[1],p[2]);buf.n.push(N.x,N.y,N.z);buf.c.push(color>>16,color>>8&255,color&255,typ);
  buf.h.push(p[3]??N.x,p[4]??N.y,p[5]??N.z);
 }
 buf.i.push(base,base+1,base+2);
 if(d)buf.i.push(base,base+2,base+3);
}
// Beide Zeichenpässe hängen starr am selben Bauteil. Für eine lokale
// Einheitsmatrix genügt die Kopie des Elternrahmens. Später beweglich
// gemachte Modelle behalten den vollständigen Three.js-Pfad.
const einheit=new T.Matrix4()
export function starreFlaeche102(force){
  if(this.matrixAutoUpdate||!this.parent||this.children.length||!this.matrix.equals(einheit))
    return T.Object3D.prototype.updateMatrixWorld.call(this,force)
  if(force||this.matrixWorldNeedsUpdate){
    this.matrixWorld.copy(this.parent.matrixWorld)
    this.matrixWorldNeedsUpdate=false
  }
}
export function bake(g){
  const parts=[];
  g.traverse(n=>{if(n.userData.build)parts.push(n);});
  for(const part of parts){
    const b=part.userData.build,geo=new T.BufferGeometry();
    for(const [key,src] of [['position','p'],['normal','n'],['hull','h']])
      geo.setAttribute(key,new T.Float32BufferAttribute(b[src],3));
    geo.setAttribute('paint',new T.Uint8BufferAttribute(b.c,4,true));
    geo.setIndex(b.i);
    // Nur der Träger bewegt sich. Beide Zeichenpässe behalten lokal
    // die Einheitsmatrix, auch wenn sich der Träger pro Bild dreht.
    const flaeche=new T.Mesh(geo,stock),kante=new T.Mesh(geo,outline);
    flaeche.matrixAutoUpdate=kante.matrixAutoUpdate=false;
    flaeche.updateMatrixWorld=kante.updateMatrixWorld=starreFlaeche102;
    part.add(flaeche,kante);
    delete part.userData.build;
  }
  return g;
}
export const box=(g,c,x,y,z,w,h,d,...r)=>geometry(g,unitBox,c,x,y,z,w,h,d,...r);
export const oval=(g,c,x,y,z,w,h,d,...r)=>geometry(g,ball,c,x,y,z,w,h,d,...r);
export const cyl=(g,c,x,y,z,r,h,...rot)=>geometry(g,tube,c,x,y,z,r,h,r,...rot);
export const barrel=(g,c,y,z,r,d,x=0)=>cyl(g,c,x,y,z,r,d,PI/2);
// Abgeplatzte Brünierung sitzt auf dem jeweiligen Teil, auch wenn Schlitten,
// Magazin oder Vorderschaft wandern. Der ungleichmässige Keil wird mitgebacken.
const chip=new T.BufferGeometry();
chip.setAttribute('position',new T.Float32BufferAttribute([
  0,0,-.5, 0,.45,-.36, 0,.26,-.17, 0,.5,.06, 0,.08,.5, 0,-.4,.18, 0,-.31,-.35
],3));
chip.setIndex([0,1,2,0,2,6,2,3,5,2,5,6,3,4,5]);chip.computeVertexNormals();
export function streak(g,c,x,y,z,length,width,tilt=0,typ){
  geometry(g,chip,c,x,y,z,1,width,length,tilt,x<0?PI:0,0,typ);
}
export function wear(g,x,y,z,length,seed,base=steel,shine=nickel){
  // Gleiche Seriennummer, gleiche Schrammen – auch nach einem Kontrollpunkt.
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<9;i++){
    const p=z+(rand()-.5)*length,d=2+rand()*length*.13;
    const ab=21+((seed>>>12)%222);
    streak(g,base,x,y+rand()*1.4,p,d,1.3+rand()*2.2,rand()*.1-.05,ab);
    if(i%3===0)streak(g,shine,x+Math.sign(x)*.08,y-.75,p+d*.2,d*.77,1.1,ab);
  }
  for(let j=0;j<4;j++){
    const d=3+rand()*12;
    streak(g,j===1?shine:base,x,y-3-rand()*4,z-length*.24+j*3,d,1.17,.65+rand()*.25,63+j*50);
  }
}
export function rod(g,c,a,b,r){
  const dir=V(...b).sub(V(...a)),length=dir.length();
  cyl(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,new T.Quaternion().setFromUnitVectors(axis,dir.normalize()));
}
export function join(node,a,b){
  P.copy(b).sub(a);
  node.position.copy(a).lerp(b,.5);
  node.scale.y=P.length();
  node.quaternion.setFromUnitVectors(axis,P.normalize());
}
export function ring(g,c,x,y,z,r,s,rx=0,ry=0,rz=0){
  geometry(g,new T.TorusGeometry(r,s,6,24),c,x,y,z,1,1,1,rx,ry,rz);
}
export function bevel(g,c,x,y,z,w,h,d,k=5){
  const profile=new T.Shape();
  const a=w*.5,b=h*.5;
  profile.moveTo(-a+k,b);profile.lineTo(-a,b-k);profile.lineTo(-a,-b+k);profile.lineTo(-a+k,-b);
  profile.lineTo(a-k,-b);profile.lineTo(a,-b+k);profile.lineTo(a,b-k);profile.lineTo(a-k,b);profile.closePath();
  const geo=new T.ExtrudeGeometry(profile,{depth:d,bevelEnabled:false}).translate(0,0,-d*.5);
  geometry(g,geo,c,x,y,z,1,1,1);
}
export function screw(g,x,y,z,r=3){
  cyl(g,K,x,y,z,r+1,1.8,0,0,PI/2);
  cyl(g,nickel,x+Math.sign(x),y,z,r,1.8,0,0,PI/2);
  box(g,K,x+Math.sign(x)*2,y,z,1,r*1.45,1,.56);
}
export function legend(g,label,x,y,z,w,h,ry=0,rx=0,col='#faefcf'){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=96;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=col;ctx.font='900 81px Arial';ctx.textBaseline='middle';
  ctx.fillText(label,3,53,378);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const plaque=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  g.add(plaque);plaque.position.set(x,y,z);plaque.rotation.set(rx,ry,0);
  return plaque;
}
// Der Oberflächenregler gehört zum gezeigten Exemplar. Arbeitskleidung
// hat eine eigene Textur und behält denselben Zustand beim Waffenwechsel.
function arbeitsstoff(teil){
  teil.traverse(q=>{
    const c=q.userData.build?.c;
    if(c)for(let j=3;j<c.length;j+=4)if(c[j]!==3)c[j]=6;
  });
}
export function sleeve(parent,side){
  // Stoff zwischen Ellbogen und Bund. Die Ringe folgen einer schrägen
  // Faltkante. Auf den Höhen liegt später die Skalierung des Unterarms.
  const stoff=group(parent),bund=group(parent)
  stoff.name='Arbeitsärmel';bund.name=side<0?'Manschette-L':'Manschette-R'
  const naht=0xb63d19,licht=0xff8b39
  let vorher
  for(const [y,r,schraeg,c] of [
    [-.65,65,0,naht],[-.26,60,.014,orange],[-.225,62,.014,naht],[-.204,58,.011,coal],
    [-.171,59,.003,orange],[-.102,56,-.033,orange],[-.065,60,-.028,licht],[-.012,54,-.017,naht],
    [.08,55,.039,orange],[.103,57,.041,licht],[.146,51,.038,naht],[.226,51,-.016,orange],
    [.255,52,-.018,licht],[.298,47,-.025,naht],[.424,41,.012,orange],[.5,38,0,naht]
  ]){
    const ring=[]
    for(let j=0;j<16;j++){
      const a=PI*j/8,x=Math.sin(a),z=Math.cos(a),w=r+1.9*Math.sin(a*3+y*17)
      ring.push([x*w,y+schraeg*x,z*w*.95,x,0,z])
    }
    if(vorher)for(let i=0;i<16;i++){
      const k=(i+1)%16
      facette(stoff,i===5?naht:c,vorher[i],vorher[k],ring[k],ring[i])
    }
    vorher=ring
  }
  if(side<0){
    for(const [x,y,z,r] of [[30,.071,40,13],[16,.012,50,8],[4,.047,52,5],[30,-.08,46,5],[-6,.129,49,5],[38,.12,35,3],[23,.124,43,3]]){
      oval(stoff,K,x,y,z,r,.0023*r,r)
    }
  }
  // Alle Teile am Handgelenk in festen Modellmassen. Die Steppnaht,
  // der reflektierende Saum und der Verschluss behalten ihre Breite.
  for(const [y,r,h,c] of [[-43,48,46,orange],[-60,50,5,white],[-45,49,11,white],
      [-26,46,10,naht],[-20,44,38,coal],[-34,45,5,K],[-4,44,7,K],[1,38,8,iron]]){
    cyl(bund,c,0,y,0,r,h)
  }
  for(let i=0;i<20;i++){
    const a=i*PI/10,x=Math.sin(a),z=Math.cos(a)
    box(bund,i%5?iron:K,43*x,-19,43*z,4,23,3,0,a)
    box(bund,i%5?steel:brass,44*x,-30,44*z,5,1.8,1.5,0,a)
  }
  for(const s of [-1,1]){
    box(bund,K,44*s,-18,0,5,22,32)
    box(bund,steel,47*s,-18,0,2,16,26)
    box(bund,leather,49*s,-18,0,3,11,22)
    cyl(bund,nickel,51*s,-18,5,3,2,0,0,PI/2)
  }
  arbeitsstoff(stoff);arbeitsstoff(bund)
  return {stoff,bund}
}
export function glove(parent,side){
  // Die rechte Hand umfasst die Griffachse. Die zweite ist gespiegelt.
  const g=group(parent),palm=group(g);
  palm.scale.x=side;
  oval(palm,coal,23,0,8,24,40,35,.14);
  oval(palm,K,25,-21,22,23,26,25);
  oval(palm,iron,42,4,13,7,28,24);
  box(palm,K,44,5,12,8,34,29,.15);
  box(palm,nickel,49,2,12,1,5,20,.15);
  box(palm,red,49,11,11,1,4,19,.15);
  // Umnähte Schutzplatte, ausgefranste Naht und blanke Schnalle.
  for(let i=0;i<6;i++){
    box(palm,steel,46.4,-9+i*4,29,2,2.1,1,.15);
    box(palm,steel,46,-9+i*4,-3,2,1.7,1,.15);
  }
  for(const z of [0,22])cyl(palm,nickel,49,2,z,2.5,2,0,0,PI/2);
  for(let i=0;i<3;i++)streak(palm,iron,48.2,-5,9+i*3,9-i,1.1,.73);
  oval(palm,coal,10,-13,36,28,30,16);
  oval(palm,coal,24,-19,39,29,32,28);
  // Die Finger beugen sich jeweils um den Knöchel. Die Spitze bleibt
  // ein Kind des Mittelglieds, auch auf dem gespiegelten Handschuh.
  const glieder=[]
  for(let i=0;i<3;i++){
    const y=8-i*17,k=1-i*.077,r=8.6-i*.42
    oval(palm,iron,29,y,-13,14,10,13)
    box(palm,K,39-2*i,y,-12,5,11,14,.15)
    rod(palm,coal,[31,y,-8],[24,y,-26],10)
    oval(palm,K,23,y,-26,11,9,11)
    const mitte=group(palm,23,y,-26),ende=group(mitte,-30*k,0,-4)
    mitte.name=['Mittelfinger','Ringfinger','Kleiner Finger'][i]
    ende.name='Fingerkuppe'
    rod(mitte,skin,[0,0,0],[-30*k,0,-4],r)
    rod(mitte,leather,[-1,0,0],[-6,0,-.8],r+1.5)
    rod(mitte,shade,[-18,4,-10.6],[-17,-4,-10.8],.82)
    oval(mitte,skin,-30*k,0,-4,9,8,9)
    rod(ende,skin,[0,0,0],[-12*k,-1,16*k],r-.86)
    oval(ende,shade,-11*k,-1,16*k,7.5,7,7.4)
    oval(ende,0xecccc0,-16*k,-.7,14*k,2.8,4.6,5,-.1,-.52)
    glieder.push({mitte,ende})
  }
  const finger=group(palm,30,25,-7);finger.name='Zeigefinger'
  rod(finger,coal,[0,0,0],[-4,5,-27],10)
  oval(finger,iron,-3,6,-19,10,9,8)
  oval(finger,skin,-5,5,-27,9,9,10)
  const druck=group(finger,-5,5,-27);druck.name='Abzugsfinger'
  rod(druck,skin,[0,0,0],[-13,1,-15],8.5)
  oval(druck,shade,-13,1,-15,8,8,9)
  rod(druck,skin,[-14,1,-15],[-29,1,-15],7)
  oval(druck,skin,-29,1,-15,8,7,7)
  oval(druck,0xf2c7a2,-28,1,-20.5,5,4.4,2.5)
  const thumb=group(palm,10,9,32);thumb.name='Daumenwurzel'
  oval(thumb,coal,-6,5,-3,18,20,16)
  rod(thumb,leather,[-5,6,-1],[-20,12,-11],13)
  rod(thumb,skin,[-17,11,-9],[-29,14,-16],11)
  oval(thumb,skin,-29,14,-16,11,11,11)
  const daumen=group(thumb,-29,14,-16);daumen.name='Daumenkuppe'
  rod(daumen,skin,[0,0,0],[-2,2,-22],9.5)
  oval(daumen,skin,-2,2,-22,9,9,10)
  oval(daumen,0xf6cfad,-10,3,-20,2.3,6.1,7.2)
  rod(daumen,shade,[-8,-4,-3],[-9,5,-4],.94)
  arbeitsstoff(g)
  return {g,finger,thumb,side,glieder,druck,daumen}
}
