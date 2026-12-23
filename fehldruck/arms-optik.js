import {PI,K,iron,steel,coal,nickel,brass,red,group,box,cyl,ring,barrel,bevel,screw,wear,legend} from './arms-mesh.js';
import {laserOffset,suppressorLength,suppressorRadius,suppressorSize} from './arms-punkte.js';
import {groups} from './ausruestung.js';
const T=globalThis.THREE;
const rails={
 eagle:[-135,45],rotation:[-72,57],sechser:[-35,66],rifle:[-48,38],m82:[-65,56],bow:[-37,38],
 gl:[-47,64],rocket:[-43,109],flare:[-66,58],taser:[-35,45],shield:[-23,35],rivet:[-78,54],
 fern:[-82,51],nail:[-38,49],flamer:[-32,42],double:[-24,38],pistol:[-18,31],compact:[-19,31],revolver:[-99,35],mp:[-67,37],mp5:[-95,43],uzi:[-96,45],
 sg550:[-68,46],akm:[-36,48],carbine:[-51,37],pump:[-61,35],lever:[-74,38],lmg:[-73,65]
};
const fenster=new T.PlaneGeometry(1,1);
const vertexShader=`varying vec2 p;
void main(){
 p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
// Ein Reflexvisier zeigt den Leuchtpunkt nur im physischen Fenster.
// Sein Ort ist der Schnitt des mittleren Sehstrahls mit dem Glas, auch
// wenn sich der Rahmen durch den Verschluss oder einen Schuss verschiebt.
function glas(g,w,h,ringpunkt){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{viewport:{value:new T.Vector2(1,1)},holo:{value:+ringpunkt},lit:{value:0}},
  vertexShader,fragmentShader:`varying vec2 p;uniform vec2 viewport;uniform float holo,lit;
   void main(){
    float border=max(abs(p.x),abs(p.y));
    vec2 d=gl_FragCoord.xy-.5*viewport;
    float r=length(d),k=clamp(min(viewport.x,viewport.y)/680.,.86,2.);
    float glow=1.-smoothstep(1.15*k,2.45*k,r);
    float annulus=1.-smoothstep(.32*k,1.7*k,abs(r-9.*k));
    float crossbar=(1.-smoothstep(.35*k,1.4*k,min(abs(d.x),abs(d.y))))*step(8.*k,r)*(1.-step(14.*k,r));
    float pair=1.-smoothstep(1.25*k,2.4*k,length(vec2(abs(d.x)-5.*k,d.y)));
    float light=lit*(holo>1.5?pair:max(glow,holo*max(annulus,crossbar)));
    vec3 ink=mix(vec3(.14,.47,.51),vec3(.94,.91,.75),smoothstep(.56,1.,p.y-p.x*.42));
    vec3 led=mix(vec3(1.,.095,.02),vec3(1.,.88,.61),1.-smoothstep(.1,1.3*k,r));
    gl_FragColor=vec4(mix(ink,led,light),max(.11+.1*border,light));
   }`});
 const mesh=new T.Mesh(fenster,material);mesh.scale.set(w,h,1);mesh.name='Visierglas';mesh.renderOrder=4;g.add(mesh);
 return mesh;
}
function reflex(a,k,y,z,klein){
 const holo=k==='holo',w=holo?74:klein?40:53,h=holo?47:klein?28:38,d=holo?55:klein?30:42;
 const g=group(a.optik);g.name=k==='twin'?'Doppelpunkt':holo?'Holo':klein?'Mikro-Rotpunkt':'Rotpunkt';
 const sitz=y+h/2+11;
 g.position.set(0,sitz,z);
 const b=-h/2;
 bevel(g,iron,0,b-6,-3,w+12,15,d+13,5);
 bevel(g,K,0,b-12,0,33,7,d+21,3);
 for(const i of [-1,1]){
  const x=i*(w/2+3);
  box(g,coal,x,0,0,6,h+8,d);
  box(g,steel,x,0,d/2,6.5,h+5,2);
  box(g,holo?brass:red,x,b+12,d/2+2,4,8,2);
  box(g,iron,x,0,-d/2,7,h+1,4);
  screw(g,x+i*4,b-5,1,3);
  if(holo){
   box(g,K,x+5*i,b+6,-5,12,16,d+5);
   for(let j=0;j<3;j++)box(g,steel,x+11*i,b+8,-18+j*13,3,8,6);
   box(g,nickel,x,h/2+1,d/2,9,5,3,0,0,-i*.6);
  }
 }
 bevel(g,coal,0,h/2+3,0,w+12,8,d,3);
 box(g,steel,0,h/2+6,1,w-8,3,d-7);
 box(g,K,0,b-4,d/2+3,w-4,9,12);
 box(g,red,0,b-4,d/2+9,5,2,2);
 if(holo)legend(g,'RASTER',-w/2-7,b+17,2,39,8,-PI/2);
 const lens=glas(g,w+.5,h+.6,k==='twin'?2:+holo);
 return {g,lens,y:sitz};
}
function prisma(a,y,z){
 const g=group(a.optik,0,y+38,z);g.name='Prisma 4×';
 for(const k of [-58,-52,-42,-39,-24,-12,5,17,33,41,49,53]){
  ring(g,k===41?brass:k===53?nickel:coal,0,0,k,29,5.8);
 }
 for(let i=0;i<12;i++){
  const t=i*PI/6;box(g,iron,31*Math.sin(t),31*Math.cos(t),0,19,7,86,0,0,-t);
 }
 bevel(g,K,0,-33,0,36,16,78,5);
 bevel(g,iron,0,-40,0,46,9,86,4);
 for(const i of [-1,1]){
  cyl(g,coal,i*34,0,0,10,21,0,0,PI/2);screw(g,i*45,0,0,6);
  box(g,nickel,-i*5,-1,43,14,1.2,1,0,0,i*.57);
 }
 cyl(g,K,0,37,0,11,13);barrel(g,red,2,44,1.8,3);
 return {g,y:y+38};
}
function leiter(a,z){
 const y=a.ironY+10;
 const stufe=group(a.optik,0,y,z);stufe.name='Klapprahmen';
 const dx=a.id==='flare'?23:33;
 for(const side of [-1,1]){
  box(stufe,coal,dx*side,3,0,5,67,11);
  box(stufe,steel,dx*side,9,6,2,45,1);
  screw(stufe,(dx+2)*side,-23,0,5);
  for(let k=-2;k<3;k++)box(stufe,k===0?brass:nickel,side*(dx*.5+5),10*k,0,dx-9,2,4);
 }
 bevel(stufe,iron,0,-29,0,2*dx+11,10,17,4);
 box(stufe,coal,0,33,0,2*dx+5,6,12);
 box(stufe,red,0,-6,0,3.5,11,4);
 return {g:stufe,y};
}
// Die Stirnplatte sitzt knapp hinter der berechneten Austrittsöffnung.
function kantig(g,id,l,{width:w,height:h,offsetY:y}){
 const gross=id==='m82',eagle=id==='eagle',kurz=id==='revolver';
 const material=gross?0x454a50:eagle?0x272b34:kurz?0x514b46:0x373c42;
 const z=-l*.5-5,beize=gross?0xd7a35c:eagle?0x9eb8c0:kurz?brass:0xc47142;
 const achshoehe=h+2*y,k=Math.min(w*.22,h*.205);
 // Gewinde und Öffnung liegen weiter auf der Achse, auch während der Montage.
 barrel(g,iron,0,-8,achshoehe*.48,18);
 bevel(g,material,0,y,z,w-4,h-3,l-21,k);
 bevel(g,coal,0,y,-23,w,h,27,k);
 bevel(g,iron,0,y,-l+13,w,h,17,k);
 bevel(g,coal,0,y,-l+5,w-5,h-5,5,k*.79);
 barrel(g,K,0,-l+1,achshoehe*.30,3);
 ring(g,steel,0,0,-l+1,achshoehe*.29,1.3);
 const n=gross?8:kurz?3:eagle?5:6;
 for(const side of [-1,1]){
  for(let j=0;j<n;j++){
   const zz=-45-j*(l-67)/n;
   box(g,coal,(w/2-1.8)*side,y,zz,1.6,h*.47,5,gross?.37:-.24);
   box(g,steel,(w/2-1.3)*side,y,zz-2.9,.9,h*.46,1.1,gross?.37:-.24);
  }
  box(g,beize,w*side*.5,y,-21,1.1,h*.47,4);
  for(const zz of [-16,-30,-l+12])screw(g,side*w/2,y,zz,2.8);
  if(gross)box(g,K,w*.31*side,y+h*.47,z-6,4,3,l-45);
 }
 box(g,beize,0,y+h*.5,-31,w*.44,1.4,3);
 box(g,K,0,y+h*.5-1,z-6,w*.33,2,l*.48);
 if(gross||eagle||kurz)legend(g,gross?'M82  •  S':eagle?'DE  /  50':'SETZER',0,y+h*.5+.3,z-7,w*.55,8,0,-PI*.5);
}
export function railsOn(a){
 const {id,body:b}=a;
 const angebot=groups({id}),optics=angebot.find(f=>f.key==='optic')?.options||[];
 const [z,y]=rails[id]||[-58,a.sight];
 a.scopeY=a.sight;
 a.mechanik??=a.body.getObjectByName('Offene Visierung');
 a.ironY=({rifle:54,bow:58,m82:81,fern:74})[id]||a.sight;
 if(optics.length){
  a.optik=group(b);a.optik.name='Visieraufnahme';
  a.sights={};
  for(const {value:k} of optics)if(k!=='iron'){
   if(k==='scope'){
    a.optik.add(a.scope);a.sights[k]={g:a.scope,y:a.scopeY};
   }else a.sights[k]=k==='ladder'?leiter(a,z):k==='prism'?prisma(a,y,z):reflex(a,k,y,z,['pistol','compact','revolver','eagle','taser','shield'].includes(id));
  }
 }
 if(!a.can&&angebot.some(f=>f.key==='silencer')){
  const g=a.can=group(b),l=suppressorLength(id),r=suppressorRadius(id);
  const mass=suppressorSize(id);
  if(mass.faceted)kantig(g,id,l,mass);
  else{
  barrel(g,coal,0,-l*.5+1,r,l-4);
  barrel(g,iron,0,-24,r+2,41);
  for(let i=0;i<7;i++)barrel(g,i===2?(id==='fern'?brass:red):steel,0,-6-6*i,r+3,2);
  for(let i=0;i<3;i++)barrel(g,i===1?nickel:K,0,-l+4+i*7,r+1,4);
  barrel(g,K,0,-l+1,r*.64,4);wear(g,-r-.25,0,-l*.55,l*.48,197,iron,steel);
  for(const i of [-1,1])legend(g,'FLÜSTER',r*i,0,-l*.55,Math.min(63,l*.43),13,i*PI/2);
  }
 }
 if(a.can)a.can.name='Schalldämpfer';
 if(angebot.some(f=>f.key==='laser')){
  const laser=a.laser=group(b);laser.name='Laser';
  const v=laserOffset({id},a.side<0?'L':'R');
  laser.position.set(v.right*1000,a.height+v.up*1000,-a.front+v.back*1000);
  bevel(laser,coal,0,0,29,23,21,52,4);
  if(v.right)box(laser,iron,10*a.side,1,32,16,26,32);
  else box(laser,iron,0,13,25,20,14,39);
  for(const i of [-1,1])screw(laser,i*12,0,36);
  barrel(laser,iron,0,9,9,15);barrel(laser,K,0,0,7,3);
  const led=a.led=group(laser);led.name='Laserdiode';
  barrel(led,red,0,-2,5,3);box(led,red,-11*a.side,2,23,4,4,10);
 }
 a.points={};
 for(const [name,key] of Object.entries({optic:'Visier',silencer:'Mündung',laser:'Laser',fireMode:'Wahlhebel',akimbo:'Führung',zoom:'Optikturm',magazine:'Vorrat',load:'Munition',underLoad:'Unterlaufmunition',grip:'Griff',support:'Stütze',extra:'Ausbau'})){
  const punkt=a.points[name]=group(b);punkt.name='Anker · '+key;
 }
}
export function einrichten(a,g,variant,view){
 const {id}=a,active=a.sights?.[g.optic],sight=active?.y||a.ironY;
 a.sight=sight;
 if(a.mechanik)a.mechanik.visible=!active;
 if(a.korn)a.korn.visible=!active;
 if(a.messing)a.messing.visible=variant==='prisma';
 if(a.optik){
  const elev=a.slide&&['pistol','compact','shield'].includes(id)?a.slide.position.z:0;
  a.optik.position.z=elev;
  for(const optic of Object.values(a.sights))optic.g.visible=optic===active;
  if(active?.lens){
   const u=active.lens.material.uniforms;
   u.viewport.value.set(view.width||1,view.height||1);
   u.lit.value=g.akimbo||view.menu||g.under?.active?0:Math.max(0,Math.min(1,(view.aim-.65)*3));
  }
 }
 if(a.laser){a.laser.visible=g.laser==='on'||g.laser==='off';a.led.visible=g.laser==='on';}
 const z=rails[id]?.[0]??-68;
 a.points.optic.position.set(-3,sight,g.optic==='scope'?z+53:z);
 a.points.zoom.position.set(0,sight+44,id==='bow'?-36:variant==='prisma'?-110:id==='fern'?-82:-57);
 a.points.akimbo.position.set(-8,-42,31);
 a.points.grip.position.set(-18,id==='bar'?-62:-92,id==='bar'?-135:12);
 a.points.fireMode.position.copy(a.selector?.position||{x:-17,y:-17,z:-57});
 a.points.laser.position.copy(a.laser?.position||{x:0,y:0,z:-a.front*.74});
}
export function fernblick(scene){
 const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,transparent:true,
  uniforms:{aspect:{value:1},blend:{value:0},kind:{value:0},zoom:{value:0}},
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 p;uniform float aspect,blend,kind,zoom;
  void main(){
   vec2 q=p*vec2(max(aspect,1.),max(1./aspect,1.))/.836;
   float r=length(q),f=max(fwidth(r),.0008);
   vec3 ink=vec3(.029,.035,.04);
   if(r>=1.){
    float gloss=.065+.071*q.x-.047*q.y;
    float band=step(1.014,r)*(1.-step(1.051,r));
    float shine=step(1.043,r)*(1.-step(1.052,r));
    vec3 rim=kind==2.?vec3(.96,.69,.32):kind==3.?vec3(.85,.68,.43):vec3(.46,.49,.47);
    gl_FragColor=vec4(ink+vec3(band*gloss)+shine*rim,blend*.98);return;
   }
   vec2 a=abs(q);
   float tick=abs(fract((q.y+.05)*10.)-.5)*.1;
   float line=min(a.x,a.y);
   float mark=(1.-smoothstep(.0018,.003+f,line))*step(.018,r);
   mark=max(mark,step(.64,r)*(1.-smoothstep(.008,.008+f,line)));
   float led=1.-smoothstep(.005,.007+f,r);
   if(kind==1.||kind==2.){
    float angle=abs(q.y-a.x*.65);
    led=max(led,(1.-smoothstep(.003,.004+f,angle))*(1.-step(.076,a.x)));
    mark*=step(.168,a.x)+step(q.y,-.08);
    if(kind==2.)led=max(led,(1.-smoothstep(.003,.004+f,abs(r-.126)))*step(-.077,q.y));
   }
   if(kind==3.||kind==1.||kind==2.){
    mark=max(mark,(1.-smoothstep(.0014,.002+f,tick))*step(a.x,.059-.032*a.y)*step(.064,-q.y)*step(-.81,q.y));
    if(kind==3.)mark=max(mark,step(abs(fract(q.x*10.+.5)-.5),.021)*step(a.y,.024)*step(.07,a.x)*step(a.x,.6));
   }
   if(kind==5.){
    mark=(1.-smoothstep(.0008,.0013+f,line))*step(.012,r);
    mark=max(mark,(1.-smoothstep(.0007,.0013+f,tick))*step(a.x,.024)*step(.07,a.y)*step(a.y,.71));
    led=1.-smoothstep(.002,.004+f,r);
   }
   if(kind==6.){
    // Freies Zentrum und zwei Reihen seitlicher Haltemarken am langen Glas.
    mark=(1.-smoothstep(.0008,.0016+f,line))*step(.024,r);
    float hf=abs(fract((q.x+.05)*10.)-.5)*.1;
    mark=max(mark,(1.-smoothstep(.001,.002+f,hf))*step(a.y,.021)*step(.065,a.x)*step(a.x,.72));
    mark=max(mark,(1.-smoothstep(.001,.002+f,tick))*step(a.x,.027+(1.-zoom)*.04)*step(q.y,-.08)*step(-.67,q.y));
    led=1.-smoothstep(.0028,.004+f,r);
   }
   if(kind==4.)mark=max(mark,(1.-smoothstep(.002,.003+f,abs(r-.155)))*step(-.14,q.y));
   float tint=.041+.55*smoothstep(.78,1.,r)+.053*zoom;
   vec3 rgb=mix(vec3(.12,.22,.24),ink,mark);
   rgb=mix(rgb,kind==2.?vec3(.19,1.,.84):vec3(1.,.163,.047),led);
   gl_FragColor=vec4(rgb,max(tint,max(led,mark))*blend);
  }`});
 const lens=new T.Mesh(new T.PlaneGeometry(2,2),material);
 lens.name='Okular';lens.visible=false;lens.frustumCulled=false;lens.renderOrder=51;scene.add(lens);
 return (g,variant,ratio,aim)=>{
  const blur=Math.max(0,Math.min(1,(aim-.74)/.23));
  lens.visible=blur>0&&!g.under?.active&&!g.akimbo&&(g.optic==='scope'||g.optic==='prism');
  if(!lens.visible)return false;
  const u=material.uniforms;
  u.kind.value=g.optic==='prism'?1:variant==='prisma'?(g.extra==='fine'?5:2):g.id==='m82'?3:g.id==='bow'?4:g.id==='fern'?6:0;
  u.aspect.value=ratio;u.blend.value=blur*blur*(3-2*blur);u.zoom.value=+!!g.zoom;
  return blur>=.43;
 };
}
