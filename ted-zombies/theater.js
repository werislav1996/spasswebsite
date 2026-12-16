(function(){
'use strict';
const T=THREE,R=Rex,{rooms,center,height,altitude,props,sites,windows,gates,gear,perks,dist,tau}=R;
const pi=Math.PI,cream='#ffe5af',ice='#98f9ef',gold='#f8bf65',red='#fc4b29',metal='#273036',brass='#ba8742';
const tones=['#bb6239','#267861','#156082','#b32722','#734b92'];
const faces=['martin','lara','diana','ted'];
const mats=new Map(),loader=new T.TextureLoader();
const tex=(w,h,draw)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});draw(g,w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
};
function basic(map,options={}){return new T.MeshBasicMaterial({map,...options})}
function photo(src){
  const t=loader.load(src);t.colorSpace=T.SRGBColorSpace;
  return t;
}
function mat(col){
  if(typeof col!=='string')return col;
  if(!mats.has(col)){
    const wood=['#562f24','#884527','#a77c4f','#90603b','#744431','#251f1e','#5e4940'].includes(col);
    mats.set(col,aged(col===brass?'#a88758':col,wood?3:1));
  }
  return mats.get(col);
}
function flat(col){
  if(!mats.has('f'+col))mats.set('f'+col,new T.MeshBasicMaterial({color:col}));
  return mats.get('f'+col);
}
function dust(g,w,h,n){
  for(let i=0;i<n*.62;i++){
    g.fillStyle=i%2?'#fff1':'#0002';g.fillRect(Math.random()*w,Math.random()*h,Math.random()*2+1,1+Math.random()*4);
  }
}
function type(g,str,x,y,w,size,color){
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px Impact, "Arial Narrow", sans-serif';
  g.fillText(str,x,y,w);
}
function plaque(text,color=cream,sub='',bg='#121e20'){
  const k=[text,color,sub,bg].join('|');if(mats.has(k))return mats.get(k);
  const m=basic(tex(512,144,(g,w,h)=>{
    g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=3;g.strokeRect(7,7,w-14,h-14);
    g.shadowColor=color;g.shadowBlur=9;type(g,text.toUpperCase(),256,sub?53:72,454,sub?71:84,color);g.shadowBlur=0;
    if(sub)type(g,sub.toUpperCase(),256,107,446,31,'#f9eacb');dust(g,w,h,1400)
  }));mats.set(k,m);return m;
}
function perkSign(id,color){
  const [name,cost,effect]=perks[id];
  return basic(tex(768,264,(g,w,h)=>{
    g.fillStyle='#0c151b';g.fillRect(0,0,w,h);
    g.strokeStyle=color;g.lineWidth=5;g.strokeRect(9,9,w-18,h-18);
    g.shadowColor=color;g.shadowBlur=10;
    type(g,name.toUpperCase(),384,67,685,82,color);g.shadowBlur=0;
    g.font='bold 43px Arial, sans-serif';g.fillStyle='#fffae9';
    g.fillText(effect,384,143,696);
    type(g,cost.toLocaleString('de-CH')+' P',384,209,270,44,color);
    for(const x of [65,502])g.fillRect(x,209,201,3);
  }));
}
// Render the back faces of a wider shell so its luminous core stays visible.
const boosted='#ff1834',core='#fff3dd',rim=new T.MeshBasicMaterial({color:boosted,side:T.BackSide});
const boxGeo=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,9),cyl=new T.CylinderGeometry(1,1,1,16),plane=new T.PlaneGeometry();
function group(parent,x=0,y=0,z=0,angle=0){
  const o=new T.Group();o.position.set(x,y,z);o.rotation.y=angle;parent.add(o);return o
}
function mesh(p,geo,col,x,y,z,w,h,d){
  const o=new T.Mesh(geo,mat(col));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;
}
const box=(p,x,y,z,w,h,d,c)=>mesh(p,boxGeo,c,x,y,z,w,h,d);
const ball=(p,x,y,z,w,h,d,c)=>mesh(p,sphere,c,x,y,z,w,h,d);
const panel=(p,x,y,z,w,h,m)=>mesh(p,plane,m,x,y,z,w,h,1);
const drum=(p,x,y,z,r,h,c)=>mesh(p,cyl,c,x,y,z,r,h,r);
function fade(c,alpha=.75){
  const key='glow'+c+alpha;
  if(!mats.has(key)){
    const map=tex(128,128,g=>{
      const grad=g.createRadialGradient(64,64,0,64,64,64);
      grad.addColorStop(0,c);grad.addColorStop(.2,c+'88');grad.addColorStop(1,c+'00');
      g.fillStyle=grad;g.fillRect(0,0,128,128);
    });
    mats.set(key,new T.SpriteMaterial({map,blending:T.AdditiveBlending,opacity:alpha,transparent:true,depthWrite:false}));
  }
  return mats.get(key)
}
function glow(p,x,y,z,w,h,c=gold,a=.55){
  const s=new T.Sprite(fade(c,a));s.position.set(x,y,z);s.scale.set(w,h,1);p.add(s);return s
}
const shade=basic(tex(128,128,g=>{
  const q=g.createRadialGradient(64,64,14,64,64,64);q.addColorStop(0,'#000c');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,128,128)
}),{transparent:true,depthWrite:false});
function shadow(p,x,y,z,w,d){const q=panel(p,x,y,z,w,d,shade);q.rotation.x=-pi/2;return q}
const keyArt=photo('rex.png');
const portraits=faces.map(name=>photo('../assets/cast/'+name+'.webp'));
const atlas=photo('surfaces.png');
atlas.anisotropy=4;
// A single albedo atlas keeps all four surfaces on the same GPU allocation.
// Sample within each quadrant, including a small guard band for the mipmaps.
function aged(color,index=1,repeat=1){
  const key=['aged',color,index,repeat].join(':');
  if(mats.has(key))return mats.get(key);
  const m=new T.MeshPhongMaterial({map:atlas,color,specular:index===1?0x646c73:0x282b2f,shininess:index===1?24:10});
  const uv=['0.,.5','.5,.5','0.,0.','.5,0.'][index];
  m.customProgramCacheKey=()=>index+'-'+repeat;
  m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec2 localUv = fract(vMapUv * ${repeat.toFixed(1)});
      vec2 surfaceUV = vec2(${uv}) + .006 + localUv * .488;
      vec3 albedo = texture2D(map,surfaceUV).rgb;
      diffuseColor.rgb *= ${['albedo*1.25','clamp(albedo*9.0+.065,.035,1.65)','albedo*.8','clamp(albedo*5.2+.025, .025,1.7)'][index]};
      ${index===2?`vec2 edgeDist=min(fract(vMapUv+.5),1.-fract(vMapUv+.5));
      diffuseColor.rgb *= .16+.84*smoothstep(.0,.18,min(edgeDist.x,edgeDist.y));
      diffuseColor.rgb *= .5+vec3(.56,.45,.37)*max(0.,1.-2.*length(vMapUv-.5));`:''}
    `);
  };
  mats.set(key,m);return m;
}
function wallTex(color){return aged(color==='#68302e'||color==='#7b232b'?'#fae8dc':'#a7b2bc',0)}
function floorTex(r){
  if(R.floor.outdoor(r))return aged('#9ab0b7',1,4);
  return aged(['#e9f6ff','#a0b6bf','#9ba8aa','#bf9671','#b7877c','#949695','#ae8765','#c5b59d',null,null,'#78565b','#adcac6','#677571'][r],2,5);
}
function wreckage(p,r){
  // Fixed, room-specific scatter so the level stays consistent between runs.
  let seed=157+r*53;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const rubble=[aged('#827764'),aged('#67584a',3),aged('#b4ab96')];
  for(let i=0;i<18;i++){
    const x=rnd()*14-7,z=rnd()*14-7,c=center(r);if(!R.floor.inside(r,x+c.x,z+c.z))continue;
    shadow(p,x,.014,z,1.8,1.5);
    for(let j=0;j<10;j++){
      const o=box(p,x+rnd()-.5,.027,z+rnd()-.5,.025+rnd()*.24,.019+rnd()*.043,.03+rnd()*.14,rubble[j%3]);
      o.rotation.set((rnd()-.5)*.6,rnd()*pi,rnd()*.42);
    }
    if(i%2)box(p,x,.017,z,.29,.008,.391,aged('#bdad91')).rotation.y=rnd()*pi;
  }
  if(R.floor.outdoor(r))return;
  for(let i=0;i<7;i++){
    const z=rnd()*14-7,x=rnd()*8-4,len=2+rnd()*5;
    const path=new T.CatmullRomCurve3([new T.Vector3(x-len/2,4.91,z),new T.Vector3(x,3.3+rnd(),z+.25),new T.Vector3(x+len/2,4.87,z-.1)]);
    mesh(p,new T.TubeGeometry(path,16,.023,5,false),metal,0,r===4?2:0,0,1,1,1);
  }

}

// Batch inert architectural parts by material to keep the number of draw calls stable.
function batch(p){
  p.updateWorldMatrix(true,true);const inverse=p.matrixWorld.clone().invert(),parts=new Map();
  p.traverse(o=>{
    if(!o.isMesh||o.material.transparent||o.isInstancedMesh)return;
    const k=o.material.uuid+o.geometry.uuid;
    if(!parts.has(k))parts.set(k,[]);
    parts.get(k).push(o)
  });
  for(const group of parts.values()){
    if(group.length<2)continue;
    const inst=new T.InstancedMesh(group[0].geometry,group[0].material,group.length);
    group.forEach((m,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));m.removeFromParent()});
    p.add(inst);
  }
}
function furnishing(p,o){
  const {w,d,h,kind}=o;
  shadow(p,0,.027,0,w+2.8,d+2.8);
  if(kind==='stalls'||kind==='lockers')return;
  if(kind==='fountain'){
    const stone=aged('#42545a',1);
    box(p,0,.37,0,w,.74,d,stone);
    box(p,0,.77,0,w-.23,.08,d-.2,'#488f9a');
    for(const k of [-1,1]){
      box(p,k*(w-.1)/2,.89,0,.15,.31,d,brass);
      box(p,0,.89,k*(d-.1)/2,w,.31,.15,brass);
    }
    for(let i=-2;i<=2;i++){
      drum(p,0,.86,i*1.12,.45,.12,metal);
      const ring=mesh(p,new T.TorusGeometry(.37,.027,6,32),flat(ice),0,.96,i*1.12,1,1,1);
      ring.rotation.x=pi/2;glow(p,0,.99,i*1.12,1.7,.81,ice,.4);
    }
    return;
  }
  if(kind==='wash'){
    box(p,0,.54,0,w,1.04,d,'#9cadaa');
    for(const k of [-1,1]){
      ball(p,k*.65,1.04,0,.49,.102,.36,'#cbded8');ball(p,k*.65,1.11,0,.4,.04,.29,metal);
      drum(p,k*.65,1.22,-.37,.039,.35,brass);
    }
    return;
  }
  if(kind==='cabin'){
    box(p,0,1.5,0,w,2.88,d,'#832520');
    for(const k of [-1,1]){
      for(let i=-1;i<=1;i++)box(p,i*1.34,1.88,k*d*.506,1.19,1.42,.063,'#17303a');
      box(p,0,.95,k*d*.511,w,.072,.1,brass);
      box(p,k*w*.503,1.83,0,.06,1.4,2.3,'#213c49');
    }
    box(p,0,3,0,w+.2,.23,d+.19,metal);box(p,0,3.76,0,.18,1.54,.18,brass);
    panel(p,0,.52,d*.51,1.51,.63,plaque('07',cream));return;
  }
  if(kind==='seats'){
    const count=Math.floor(Math.max(w,d)/.82),wide=w>d;
    if(!wide)p.rotation.y=o.x<0?pi/2:-pi/2;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*.88;
      box(p,x,.29,0,.55,.5,.48,metal);box(p,x,.53,0,.83,.19,.74,'#9f3026');
      const torn=o.r===10&&i%2===0;
      const back=group(p,x,.54,.32);
      back.rotation.x=torn?1.24:.1;
      box(back,0,.31,0,.82,.87,.2,'#821923');
      if(torn)for(let j=-2;j<=2;j++)box(back,j*.114,.59,.13,.074,.26,.07,'#997557').rotation.z=j*.16;
      box(back,0,.32,.11,.57,.58,.05,'#561a20');
      box(p,x-.4,.66,0,.085,.16,.77,brass)
    }return;
  }
  if(kind==='shelf'){
    for(const x of [-1,1])for(const z of [-1,1])box(p,x*(w/2-.055),h/2,z*(d/2-.05),.08,h,.08,metal);
    box(p,0,h*.47,0,w,h*.93,.06,aged('#574539',3));
    for(let i=0;i<5;i++){
      box(p,0,i*.62+.17,0,w,.074,d,aged('#84624c',3));
      if(i===4)break;
      for(let j=-2;j<=2;j++){
        const x=j*w*.18;
        if((j+i)%3===0)continue;
        box(p,x,i*.62+.43,0,w*.165,.438,d*.87,(i+j)%2?metal:'#744431');
        for(const sign of [-1,1])box(p,x,i*.62+.45,sign*d*.44,.2,.068,.013,brass);
      }
    }return;
  }
  if(kind==='pipe'){
    for(let j=-2;j<=2;j++){
      drum(p,j*w*.18,h*.5,0,.19,h,j%2?metal:'#8c382c');
      for(const y of [.13,h-.25])drum(p,j*w*.18,y,0,.22,.12,brass);
    }
    box(p,0,h,0,w,.28,d,metal);return;
  }
  if(kind==='kiosk'){
    box(p,0,.55,0,w,1.1,d,'#562f24');
    for(let i=0;i<10;i++)box(p,-1.22+i*.27,.53,d/2,.05,.89,.08,brass);
    for(const y of [1.1,h])box(p,0,y,0,w+.2,.16,d+.15,brass);
    for(const x of [-1.25,1.25])for(const z of [-1.1,1.1])box(p,x,1.85,z,.09,1.5,.09,brass);
    for(const k of [1,-1]){
      for(let j=0;j<3;j++){
        const b=box(p,1.26*k,1.36+j*.35,0,.08,.18,2.4,aged('#98725e',3));b.rotation.x=(j-1)*.22;
      }
      const f=group(p,0,0,k*1.24,k<0?pi:0);
      panel(f,0,2.43,.04,2.42,.48,plaque('Billette',gold));box(f,0,1.23,-.51,.65,.2,.45,metal)
    }
    return;
  }
  box(p,0,.49,0,w,.96,d,kind==='motor'?metal:'#744431');
  box(p,0,1,0,w+.08,.12,d+.09,kind==='bar'?'#ceb27e':brass);
  if(kind==='projector'||kind==='motor'){
    const motor=kind==='motor';box(p,0,1.49,0,w*.71,.92,d*.75,'#344347');
    for(const x of [-w*.38,w*.38])for(const z of [-d*.2,d*.2]){
      const wheel=group(p,x,1.65,z);wheel.rotation.z=pi/2;
      drum(wheel,0,0,0,.52,.13,motor?'#953a26':brass);
      drum(wheel,0,0,0,.39,.17,metal);drum(wheel,0,0,0,.115,.2,brass);
      for(let i=0;i<6;i++)box(wheel,Math.cos(i*pi/3)*.28,0,Math.sin(i*pi/3)*.28,.14,.18,.13,'#111b1f')
    }
    glow(p,0,1.54,d*.4,1.6,1,motor?red:ice);
  }else if(kind==='bar'){
    for(let i=0;i<5;i++){
      const x=(i-2)*w*.14;drum(p,x,1.25,0,.1,.36,i%2?'#c43e25':'#866326');ball(p,x,1.45,0,.115,.08,.115,cream);
    }
  }else{
    for(const dx of [-1,1])box(p,dx*(w/2-.15),.55,0,.1,1.1,d+.15,metal);
    box(p,0,.5,d/2+.05,w*.67,.12,.1,brass).rotation.z=.28;
  }
}
// The screen runs a short, original silent loop at twelve frames per second.
function screening(world,p){
  const canvas=document.createElement('canvas');canvas.width=896;canvas.height=308;
  const g=canvas.getContext('2d'),film=new T.CanvasTexture(canvas);
  film.colorSpace=T.SRGBColorSpace;film.generateMipmaps=false;film.minFilter=T.LinearFilter;
  const display=basic(film);box(p,0,5.037,-7.59,9.22,3.45,.22,metal);
  panel(p,0,5.04,-7.445,8.98,3.14,display);
  for(const k of [-1,1]){
    for(let i=0;i<8;i++)drum(p,k*(4.72+i*.28),4.996,-7.69,.215,3.75,i%2?'#75111e':'#491724');
    // Both legs of the L-shaped stairs share the same rise as height().
    for(let j=0;j<8;j++){
      const x=2.15+2.5*j/8,z=1.55+2.5*j/8,y=.15*(j+1),end=8-j/6;
      box(p,k*(x+end)/2,y/2,(z+end)/2,end-x,y,end-z,aged('#6a3533',3));
      box(p,k*(x+end)/2,y+.005,z,end-x,.02,.047,brass);
      box(p,k*x,y+.005,(z+end)/2,.047,.02,end-z,brass);
      box(p,k*(x+.108),y+.006,z+.108,.095,.021,.095,flat('#ffc775'));
    }
    panel(p,k*6.35,4.47,7.8,1.79,.58,plaque(k<0?'Loge I':'Loge II',cream)).rotation.y=pi;
    for(const j of [-1,1]){
      if(j>0)continue;
      const post=group(p,k*6.6,0,j*5.9);
      drum(post,0,5.09,0,.214,3.85,metal);drum(post,0,4.9,0,.38,.15,brass);
      drum(post,0,6.03,0,.26,2.15,'#662324');
    }
    box(p,k*7.43,4.95,-4.9,1.13,.33,6.2,aged('#5e342c',3));
    for(let i=-10;i<=-3;i++)drum(p,k*6.95,5.57,i*.74,.04,.95,brass);
    box(p,k*6.95,6,-4.9,.101,.104,6.2,brass);
    box(p,k*6.9,4.79,-4.9,.059,.047,6.2,flat('#d3723e'));
  }
  box(p,0,5.36,7.58,2.85,1.62,.68,metal);
  const lens=glow(p,0,5.32,7.19,2.8,2.8,'#bdeaff',.82);
  const cone=new T.CylinderGeometry(.083,4.9,14.48,32,1,true);
  const beam=mesh(p,cone,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;void main(){float a=.05+.11*pow(u.y,4.);gl_FragColor=vec4(.48,.72,.92,a*(.8+.2*sin(u.x*122.)));}'
  }),0,5.2,-.09,1,1,.33);beam.rotation.x=pi/2-.019;
  let last=-2;
  world.project=(m,t,opts)=>{
    const frame=m.power&&t-(m.powerAt??-10)>.52?Math.floor(t*12):-1;
    if(frame===last)return;last=frame;beam.visible=lens.visible=frame>=0;
    const phase=(frame%240)/12;
    g.fillStyle=m.power?'#bed0d0':'#221c21';g.fillRect(0,0,896,308);
    if(m.traps[1].left>0){
      g.fillStyle='#112231';g.fillRect(0,0,896,308);
      type(g,'STANDBILD',448,107,688,119,ice);
      type(g,Math.ceil(m.traps[1].left)+' SEKUNDEN',448,225,426,57,cream);
    }else if(m.power&&(phase<3||phase>17)&&(m.canCall()||m.exfil||m.boarding)){
      g.fillStyle='#142936';g.fillRect(0,0,896,308);
      g.strokeStyle='#d7ac66';g.lineWidth=4;g.strokeRect(23,20,850,268);
      type(g,'BERGSTATION',448,109,728,84,cream);
      type(g,m.mission.toUpperCase(),448,217,760,49,ice);
    }else if(!m.power||phase<3||phase>17){
      g.fillStyle=m.power?'#17222b':'#271c20';g.fillRect(0,0,896,308);
      g.strokeStyle='#b89360';g.lineWidth=3;g.strokeRect(20,18,856,272);g.strokeRect(29,26,838,256);
      type(g,!m.power?'R E X':phase<3?'DIE LETZTE GONDEL':'ENDE ?',448,134,732,83,m.power?'#efdabc':'#b69878');
      type(g,!m.power?'•   KEIN STROM   •':phase<3?'REX  •  FILMARCHIV 1957':m.song?'GEHEIMVORSTELLUNG':'FILMROLLEN   '+m.reels.size+' / 3',448,225,708,36,'#cda977');
    }else{
      const grad=g.createLinearGradient(0,0,0,308);grad.addColorStop(0,'#314359');grad.addColorStop(1,'#f4e6c8');
      g.fillStyle=grad;g.fillRect(0,0,896,308);
      g.fillStyle='#f8e7b3';g.beginPath();g.arc(660,89,60,0,tau);g.fill();
      for(let j=0;j<3;j++){
        g.fillStyle=['#778a96','#435465','#192533'][j];g.beginPath();g.moveTo(0,308);
        for(let i=0;i<=900;i+=3){
          const x=i+phase*(4+j*7);
          g.lineTo(i,128+j*65+Math.sin(x*.014+j)*46+Math.sin(x*.051)*11+Math.sin(x*.189)*4);
        }
        g.lineTo(900,310);g.fill();
      }
      g.strokeStyle='#0c151d';g.lineWidth=5;g.beginPath();g.moveTo(0,18);g.lineTo(896,117);g.stroke();
      g.save();const x=(phase-3)*76-80;g.translate(x,18+x*.11);g.rotate(Math.sin(t*3)*.045);
      g.fillStyle='#101821';g.fillRect(-5,0,10,32);g.fillRect(-58,30,116,82);
      g.fillStyle='#f8cc80';for(let j=-1;j<2;j++)g.fillRect(j*35-14,39,28,35);
      g.fillStyle='#1c2730';g.beginPath();g.arc(0,61,13,0,tau);g.fill();g.restore();
      g.fillStyle='#e2e7dbbd';
      for(let i=0;i<130;i++)g.fillRect((i*57+t*17)%900,(i*i*11+t*(55+i%43))%310,2,3);
    }
    if(!opts.reduce){g.fillStyle='#ffe8b825';g.fillRect((frame*13)%896,0,1,308)}
    display.color.setScalar(!m.power?.63:opts.reduce?1:.95+.04*Math.sin(t*17));
    film.needsUpdate=true;
  };
}
// A continuous alpine skyline, drawn once. Repeating harmonics join at the seam.
function skyline(scene){
  const map=tex(4096,768,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,448);
    sky.addColorStop(0,'#1c334c');sky.addColorStop(.44,'#1a364e');
    sky.addColorStop(.78,'#52758a');sky.addColorStop(1,'#e6a378');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let j=1;j<1560;j++){
      g.fillStyle=j%6?'#bcdcfa6b':'#fff2c9cc';
      g.fillRect(j*397%w,22+(j*j*43)%307,1+j%2,1+j%2);
    }
    for(let l=0;l<3;l++){
      const ridge=x=>{
        const a=x*tau/w;
        return 258+69*l+56*Math.sin(8*a+l*1.67)+26*Math.cos(19*a+l)+
          18*Math.sin(37*a-l)+8*Math.cos(71*a+l)+4*Math.sin(157*a)+2*Math.cos(427*a);
      };
      const face=g.createLinearGradient(0,169+l*58,0,405+l*55);
      face.addColorStop(0,['#637d96','#415871','#1e3445'][l]);
      face.addColorStop(1,['#354e68','#1c3045','#0c1d2b'][l]);
      const outline=new Path2D();
      outline.moveTo(0,h);
      for(let x=0;x<=w;x++)outline.lineTo(x,ridge(x));
      outline.lineTo(w,h);outline.closePath();
      g.fillStyle=face;g.fill(outline);
      g.save();g.clip(outline);
      // Taper each snowfield towards the valley, leaving dark spurs between couloirs.
      for(let x=-96;x<w+96;x+=3){
        const y=ridge(x),fall=Math.max(0,Math.min(113,(326-y)*.63+9*Math.sin(x*.13)+4*Math.cos(x*3.7)));
        const slope=(ridge(x+13)-ridge(x-13))/24;
        const dx=fall*(.54*Math.sin(x*.046)+.36*Math.sin(x*.016)+.25*slope);
        g.fillStyle=slope>.38?'#c0d7e2a6':slope>-.6?'#8eacc3a6':'#728ba37a';
        g.beginPath();g.moveTo(x-4,y-6);g.lineTo(x+6,y-6);
        g.lineTo(x+dx*.68+4,y+fall*.63);g.lineTo(x+dx,y+fall);
        g.lineTo(x+dx*.46-3,y+fall*.47);g.fill();
      }
      g.restore();
    }
  });
  map.wrapS=T.RepeatWrapping;
  return mesh(scene,new T.CylinderGeometry(63,63,74,96,1,true),basic(map,{side:T.BackSide,fog:false,depthWrite:false}),0,0,0,1,1,1);
}
function atmosphere(world,scene){
  const horizon=skyline(scene);horizon.renderOrder=-2;
  const key=world.keyLight=new T.SpotLight('#ffd593',34,17,.97,.61,1.5);
  key.castShadow=!matchMedia('(pointer:coarse)').matches;key.shadow.mapSize.set(512,512);
  key.shadow.bias=-.00045;key.shadow.normalBias=.026;key.shadow.camera.near=.24;
  scene.add(key,key.target);
  const fill=world.fillLight=new T.PointLight('#6995c4',9,10,1.7);scene.add(fill);
  const haze=tex(128,64,(g,w,h)=>{
    const q=g.createRadialGradient(64,64,2,64,64,63);
    q.addColorStop(0,'#c8d6e5a6');q.addColorStop(1,'#8cb8ce00');
    g.scale(1,.5);g.fillStyle=q;g.fillRect(0,0,w,h*2);
  });
  const material=new T.SpriteMaterial({map:haze,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending});
  const fog=Array.from({length:10},()=>{
    const sprite=new T.Sprite(material);scene.add(sprite);return sprite;
  });
  world.lightRoom=(m,t,near,opts)=>{
    const floor=height(near.z,near.x),hall=m.room===4,outdoor=R.floor.outdoor(m.room);
    const hunt=m.hounds&&!m.countdown,age=t-(m.weather?.start??-10);
    const flash=opts.reduce||!m.weather?.storm?0:Math.exp(-age*4.5);
    const brownout=opts.reduce||!m.weather||m.weather.storm||age>1?1:1-.61*Math.sin(age*pi);
    const mist=hunt?R.clamp((t-m.roundAt)/1.44,0,1):0;
    scene.fog.density=(outdoor?.031:.047)+mist*(opts.reduce?.014:.04);
    scene.fog.color.set(hunt?'#502329':outdoor?'#385365':'#182734');
    horizon.position.set(m.player.x,altitude(m.player)+1.56,m.player.z);
    horizon.material.color.set(hunt?'#bf6261':outdoor?'#ffffff':'#859fb4');
    scene.background.set('#1c334c').multiply(horizon.material.color);
    world.sky.intensity=(m.power?1.32:.83)*brownout+flash*1.05;
    const pulse=opts.reduce||m.power||outdoor?1:.87+.1*Math.sin(t*3)+.03*Math.sin(t*11);
    key.color.set(hunt?'#ff7140':outdoor?'#b1d7fb':hall&&m.power?'#c4dbff':'#ffce90');
    key.position.set(near.x-1.35+(opts.reduce?0:.7*Math.sin(t*.46)), floor+(hall?6.4:3.69),near.z-.6);
    key.target.position.set(near.x+.94,floor,near.z+2);
    key.intensity=(outdoor?22:hall?63:m.power?41:29)*pulse*brownout;
    fill.position.set(near.x+4.96,floor+2.9,near.z-5.38);
    fill.color.set(flash>.24?'#a4daff':hunt?'#f53212':m.power?'#89b9ff':'#7895c4');
    fill.intensity=(m.power?17:10)*brownout+flash*97;
    world.blackout=brownout;
    for(let i=0;i<fog.length;i++){
      const f=fog[i],x=near.x+Math.sin(i*9.4)*5.81+Math.cos(t*.23+i)*.76,z=near.z+Math.cos(i*3.93)*6.02;
      f.visible=!opts.reduce&&dist(m.player,{x,z})>2;
      f.position.set(x,height(z,x)+.24+.12*Math.cos(i+t*.45),z);f.scale.set(6.1+mist,1.15+mist*1.55,1);
    }
    material.color.set(hunt?'#ff9f6e':'#b9d5fc');
    material.opacity=hunt?.41:outdoor?.28:.185;
  };
}
// The floor plan is also the source of the rendered shell. Local coordinates
// keep props, portals, stations and the ray tests on the same boundaries.
function gallery(p){
  const {inner,outer,foot,front,back,rise}=R.floor.gallery;
  const carpet=aged('#7d2025',3),depth=back-front;
  box(p,0,rise-.12,(front+back)/2,outer*2,.24,depth,carpet);
  for(const edge of [front,back]){
    const width=edge===front?inner:outer;
    box(p,0,rise+.43,edge,width*2,.86,.096,'#642326');
    for(const y of [-.18,.05,.76,.89])box(p,0,rise+y,edge,width*2,.062,.155,brass);
    for(let x=-5;x<=5;x++)box(p,x,rise+.43,edge,.043,.68,.14,brass);
  }
  const sign=panel(p,0,rise+.397,front-.085,3.1,.6,plaque('Galerie',gold,'LOGEN   •   REX'));
  sign.rotation.y=pi;
  const n=24,dz=(front-foot)/n;
  for(const k of [-1,1]){
    const x=k*(outer+inner)/2;
    for(let j=0;j<n;j++){
      const y=rise*(j+1)/n,z=foot+(j+.5)*dz;
      box(p,x,y/2,z,outer-inner,y,dz+.006,carpet);
      box(p,x,y+.008,z-dz*.46,outer-inner,.025,.044,brass);
      for(const side of [-1,1]){
        const xx=x+side*((outer-inner)/2-.035);
        if(j%3===0)drum(p,xx,y+.45,z,.033,.96,brass);
        if(j%2===0)box(p,xx,y+.045,z,.072,.095,.074,flat(gold));
      }
    }
    for(const a of [inner,outer]){
      const rail=box(p,k*a,rise/2+.95,(foot+front)/2,.08,.08,Math.hypot(front-foot,rise),brass);
      rail.rotation.x=-Math.atan2(rise,front-foot);
    }
    box(p,k*outer,rise+.38,(front+back)/2,.08,.76,depth,carpet);
    box(p,k*outer,rise+.8,(front+back)/2,.13,.08,depth,brass);
    const guide=group(p,k*(outer+.03),1.16,1.89,k*pi/2);
    panel(guide,0,0,0,2.05,.38,plaque(k<0?'Galerie  ›':'‹  Galerie',gold));
  }
}
function sideRooms(world,room,p,r,c){
  if(r===7){
    for(const k of [-1,1]){
      const color=k<0?'#ffab52':'#91f3ff';
      const a=group(p,k*2.82,3.78,-2.23,-k*.14);
      for(const s of [-1,1])drum(a,s*.96,.76,0,.018,1.37,brass);
      panel(a,0,0,0,2.59,.73,plaque(k<0?'‹  Buffet':'Perron  ›',color,k<0?'WERKSTATT   •   BOX':'MASCHINENRAUM'));
      for(let j=0;j<6;j++){
        const strip=box(p,k*(4.5+j*.91),.022,2.31-j*.17,.48,.012,.056,flat(color));strip.rotation.y=k*.21;
      }
      glow(room,k*8.8,2.98,k<0?0:1,5.3,4.6,color,.48);
    }
  }
  if(r===7){
    const flakes=new T.BufferGeometry(),dust=[];
    for(let j=0;j<54;j++)dust.push(9.18+.39*Math.sin(j*7),0,1+Math.sin(j*4.82)*2.35);
    flakes.setAttribute('position',new T.Float32BufferAttribute(dust,3));
    world.drift=new T.Points(flakes,new T.PointsMaterial({size:.036,color:'#def5ff'}));
    world.drift.frustumCulled=false;room.add(world.drift);
  }
  if(r===6||r===7){
    const steam=group(room,r===7?-8.9:-2.9,1.34,r===7?0:-.8);
    for(let i=0;i<7;i++)glow(steam,0,0,0,1,1,'#ffddb6',.16);
    world.steam.push(steam);
  }
  if(r===9){
    // The courtyard is an old open-air screening terrace.
    const stage=group(p,-.6,0,-12.85);
    world.neons.push(panel(stage,0,5.02,0,7.4,1.19,plaque('Lichtspielhof',gold,'SOMMERPROGRAMM   •   SAAL II')));
    for(const k of [-1,1])box(stage,k*3.41,2.5,0,.11,5,.11,metal);
    for(const z of [-5.2,.4,7.3]){
      const wire=group(p,-2,0,z);
      for(let i=0;i<16;i++){
        const x=i*.875-6.56,y=4.67+.029*x*x;
        box(wire,x,y,0,.92,.025,.028,metal).rotation.z=.058*x;
        drum(wire,x,y-.092,0,.038,.18,metal);
        ball(wire,x,y-.23,0,.08,.119,.08,flat(i%3?cream:'#e78643'));
        if(i%4===1)glow(wire,x,y-.23,0,1.04,1.04,'#ffb95d',.58);
      }
    }
  }
  if(r===10){
    const screen=group(p,.6,0,-7.53);
    box(screen,0,2.86,0,8.7,3.69,.12,metal);
    panel(screen,0,2.87,.073,8.42,3.45,basic(keyArt,{color:'#8e8983'}));
    for(let i=0;i<7;i++){
      const tear=box(screen,-3.31+i*.85,1.96,.11,.08,1.43+i%3*.4,.03,'#241d22');tear.rotation.z=.19;
    }
    for(const k of [-1,1])for(let j=0;j<5;j++)drum(screen,k*(4.26-j*.19),2.37,.28,.18,4.7,j%2?'#3b151d':'#711f28');
    panel(screen,0,.85,.145,3.5,.68,plaque('Saal II',red,'VORSTELLUNG AUSGEFALLEN'));
    for(let i=-4;i<=4;i++)box(p,i*.95,.017,3.1,.73,.02,.085,flat('#895533'));
  }
  if(r===11){
    const wall=group(p,1,0,-3.91);
    for(let i=-2;i<=2;i++)for(let j=0;j<6;j++)box(wall,i*.75,.36+j*.74,0,.734,.721,.045,(i+j)%3?'#558788':'#658f8b');
    box(wall,0,2.12,.08,3.22,1.41,.072,metal);
    box(wall,0,2.12,.13,3.09,1.27,.06,'#90acad');
    panel(wall,0,2.16,.18,2.19,.51,plaque('Rolle III',cream,'IM MASCHINENRAUM'));
    box(wall,0,3.06,.23,2.85,.055,.12,flat(ice));
    panel(wall,1.57,1.74,.13,.48,.69,plaque('WC',ice));
    for(let i=0;i<3;i++){
      const stall=group(p,-2.8+1.8*i,0,3.1,pi);
      box(stall,0,1.21,0,1.75,2.22,.14,'#3c5559');
      box(stall,.57,1.12,.12,.17,.12,.13,brass);
      panel(stall,0,1.85,.11,.47,.24,plaque('WC',ice));
    }
  }
  if(r===12){
    const lockers=group(p,-.45,0,-7.71);
    for(let j=-3;j<=3;j++){
      const x=j*1.07;
      box(lockers,x,1.345,0,1.043,2.69,.43,j%2?'#475558':'#435352');
      for(let i=0;i<4;i++)box(lockers,x,2.16+i*.073,.226,.56,.031,.018,metal);
      box(lockers,x+.32,1.39,.257,.072,.39,.082,brass);
      panel(lockers,x,1.91,.23,.54,.23,plaque('0'+(j+4),cream));
    }
    panel(lockers,0,3.38,0,4.42,.78,plaque('Personal',gold,'DIENSTWEG   •   NUR MIT STROM'));
    moviePoster(group(p,-4.81,0,3.8,pi/2),2);
  }
  if(!R.floor.outdoor(r))return;
  const car=group(room);
  box(car,0,0,0,1.8,1.43,1.27,'#8c3122');
  box(car,0,.24,0,1.86,.69,1.32,flat('#ffbf6d'));
  for(const x of [-.83,0,.83])box(car,x,.24,0,.086,.78,1.37,metal);
  box(car,0,.83,0,2,.17,1.5,metal);box(car,0,1.51,0,.085,1.39,.12,metal);
  batch(car);
  const a=r===8?pi/2:r===9?-pi/2:pi;
  const line=group(room,Math.sin(a)*22,6.64,Math.cos(a)*22,a);
  box(line,0,0,0,62,.044,.044,metal);
  line.add(car);world.valley.push(car);
}

function buildRoom(world,r){
  const f=R.floor,c=center(r),base=f.floors[r],room=group(world.scene,c.x,base,c.z),p=group(room);
  const outdoor=f.outdoor(r),ceiling=r===4?7:5;
  const color=['#395760','#31505a','#365561','#624633','#7b232b','#375050','#285250','#68302e','#2b4a5b','#42565a','#69373d','#578980','#493c35'][r];
  const wall=wallTex(color);
  const shape=new T.Shape(f.outlines[r].map(([x,z])=>new T.Vector2(x-c.x,c.z-z)));
  const polygon=new T.ShapeGeometry(shape),uv=polygon.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/16,uv.getY(j)/16);
  mesh(p,polygon,floorTex(r),0,0,0,1,1,1).rotation.x=-pi/2;
  if(!outdoor){
    mesh(p,polygon,new T.MeshBasicMaterial({color:'#1a2229',side:T.BackSide}),0,ceiling,0,1,1,1).rotation.x=-pi/2;
    for(let i=0;i<3;i++){
      const x=(i-1)*3.7;
      box(p,x,ceiling-.13,0,.13,.22,10.5,metal);
      box(p,x,ceiling-.26,0,.045,.03,7.3,flat(r===5?ice:'#d89a5b'));
    }
    if(r===6||r===7){
      drum(p,0,4.55,0,.055,.97,brass);drum(p,0,4.08,0,1.42,.13,brass);
      drum(p,0,4,0,1.29,.06,flat('#ffda91'));glow(p,0,3.79,0,6,3,'#ffb875',.36);
    }
  }
  wreckage(p,r);
  for(const w of f.walls[r]){
    const x=w.x+w.tx*w.len/2,z=w.z+w.tz*w.len/2;
    const side=group(p,x-c.x,0,z-c.z,w.face);
    if(outdoor){
      box(side,0,.25,0,w.len,.5,.22,metal);
      for(let i=0,n=Math.ceil(w.len/2);i<=n;i++)box(side,w.len*(i/n-.5),.73,0,.09,1.02,.1,metal);
      for(const h of [.75,1.16])box(side,0,h,0,w.len,.075,.12,h>1?'#c7e3ec':brass);
    }else{
      box(side,0,ceiling/2,-.083,w.len+.09,ceiling,.13,'#354149');
      panel(side,0,ceiling/2,0,w.len+.03,ceiling,wall);
      box(side,0,.48,.036,w.len,.96,.07,aged(r===4?'#5d1722':'#59362d',3));
      for(const h of [.13,.97,ceiling-.38])box(side,0,h,.075,w.len,.07,.06,brass);
      if(w.len>3){
        for(let i=0,n=Math.max(1,Math.round(w.len/5));i<n;i++){
          const a=group(side,((i+.5)/n-.5)*w.len,0,0);
          box(a,0,3.44,.13,.23,.75,.15,metal);box(a,0,3.42,.23,.105,.57,.09,flat([1,5].includes(r)?ice:'#ffd899'));
          glow(a,0,3.37,.32,1.5,2.3,r===5?ice:gold,.3);
        }
      }
      if(w.len>5&&r<9&&![...sites,...windows].some(s=>s.r===r&&dist({x,z},s)<2.9))moviePoster(side,(r+1)%4);
    }
  }
  for(const door of gates.filter(g=>g.r===r)){
    const w=door.width,side=group(room,door.x-c.x,0,door.z-c.z,door.face);
    for(const k of [-1,1]){
      box(side,k*w/2,1.88,0,.16,3.76,.33,metal);
      box(side,k*w/2,1.88,.176,.043,3.52,.024,brass);
    }
    if(door.lock==='return'&&door.i>=12){
      for(const k of [-1,1])for(let j=0;j<9;j++){
        const rock=box(side,k*(w/2+.13),.23+j*.399,.17,.35+(j%3)*.092,.39,.46,aged('#786354',1));
        rock.rotation.z=k*.12*(j%4-1.5);
      }
    }
    box(side,0,3.84,0,w+.16,.69,.38,metal);
    if(!outdoor)box(side,0,(4.15+ceiling)/2,0,w,ceiling-4.15,.18,'#33252a');
    panel(side,0,3.82,.205,w-.15,.56,plaque(rooms[door.to],door.lock?ice:gold,door.lock==='return'?'Rückweg':door.lock?'Stromnetz':'Rex  •  Zugang'));
    const bars=group(side);
    for(let j=0;j<14;j++)box(bars,0,.128+j*.25,0,w,.242,.13,j%3?'#363d42':'#4c555d');
    for(const k of [-1,1])box(bars,k*w*.38,1.75,.083,.105,3.49,.052,brass);
    batch(bars);
    const sign=panel(side,0,1.7,.166,Math.min(w-.2,3.2),.89,plaque('Zutritt'));
    const lamp=box(side,0,3.48,.18,w,.062,.06,flat(red));
    world.doors.push({door,bars,sign,lamp});
  }
  if(r===4){screening(world,p);gallery(p)}
  sideRooms(world,room,p,r,c);
  if(r===7){
    world.neons.push(panel(p,0,4.57,-7.78,5.95,.72,plaque('R E X',red,'B E R G K I N O   •   1 9 5 7','#230e14')));
    for(let j=-10;j<=10;j++)ball(p,j*.28,4.18,-7.71,.041,.041,.04,flat(cream));
    // Brass inlay follows the curve of the ticket lobby.
    for(let j=-6;j<=6;j++){
      const a=j*.157;
      box(p,Math.sin(a)*7.8,.023,Math.cos(a)*7.8,1.23,.026,.062,brass).rotation.y=a;
    }
  }
  if(outdoor){
    // Snow caps, deck marker lamps and ridge lines remain visible in the fog.
    for(const w of f.walls[r]){
      const rail=group(p,w.x-c.x,0,w.z-c.z,w.face);
      box(rail,w.len/2,1.214,0,w.len,.062,.18,'#e9f3fa');
      box(rail,0,1.32,0,.145,.26,.145,flat('#ffbe61'));
      glow(rail,0,1.32,0,.7,.68,'#ffad42',.51);
    }
    if(r===8){
      const canopy=group(p,-4,0,-4.4,.46);
      box(canopy,0,4.04,0,9.8,.3,4.5,metal);
      for(let i=-4;i<=4;i++)box(canopy,i,3.83,0,.07,.07,4.35,brass);
      box(canopy,0,3.8,2.12,9.8,.08,.05,flat(ice));
      panel(canopy,0,3.38,2.13,4,.7,plaque('PERRON  07',ice,'R E X   •   1 9 4 6   M'));
    }else if(r===0){
      const screen=group(p,-3,0,-6.7,.22);
      for(const k of [-1,1])box(screen,2.75*k,1.6,0,.155,3.2,.13,brass);
      box(screen,0,3.35,0,7.2,3.3,.18,brass);
      panel(screen,0,3.35,.11,7,3.1,basic(keyArt));
    }else for(const k of [-1,1])box(p,k*1.5+3.4,6,-8,.08,.09,28,metal).rotation.y=-.41;
  }
  for(const o of props)if(o.r===r)furnishing(group(p,o.x-c.x,0,o.z-c.z,o.angle),o);
  for(const b of windows)if(b.r===r){
    const w=group(p,b.x-c.x,altitude(b)-height(c.z,c.x),b.z-c.z,b.face);
    box(w,0,1.47,0,2.43,2.94,.15,metal);
    panel(w,0,1.59,.095,2.21,2.57,plaque('×','#355263','','#09141e'));
    for(const x of [-1.14,1.14])box(w,x,1.47,.13,.11,2.89,.12,brass);
    panel(w,0,2.71,.15,1.42,.35,plaque('Einlass',ice));
    const plank=group(room,b.x-c.x,altitude(b)-height(c.z,c.x),b.z-c.z,b.face);
    for(let j=0;j<3;j++){
      const board=box(plank,0,.69+j*.57,.22+j*.01,2.5,.32,.11,j%2?'#90603b':'#a77c4f');board.rotation.z=j%2?-.17:.12;
    }
    world.planks[b.id]=plank;
  }
  const mood=glow(p,0,3.42,0,11,4,'#ff982c',.12);
  world.bulbs.push(mood);
  for(const s of sites)if(s.r===r)buildSite(world,room,s,c);
  batch(p);
  p.traverse(obj=>{
    if(!obj.isMesh||obj.material.transparent||obj.material.isMeshBasicMaterial)return;
    obj.receiveShadow=true;
    obj.castShadow=!obj.isInstancedMesh&&obj.geometry!==plane&&obj.scale.y>.3;
  });
  return room;
}
// Art Deco film press in the projection booth. The tray is driven by the
// simulation clock so the reveal, sound and transfer pause together.
function filmPress(world,g){
  const base=group(g),body=aged('#275551',1),trim=aged('#c4893d',1);
  const sign=flat('#ffc363'),strip=flat('#74f3e4'),redPanel=aged('#6d2727',3);
  box(base,0,1.37,0,3.48,2.74,.92,body);
  box(base,0,2.72,0,3.58,.45,.99,redPanel);
  for(const y of [.13,.89,2.36,2.91])box(base,0,y,.04,3.63,.088,1.03,trim);
  box(base,0,1.63,.47,2.63,1.34,.056,'#111a1e');
  for(let i=0;i<17;i++)box(base,0,1.02+i*.074,.517,2.58,.026,.025,metal);
  const rotors=[],bars=[];
  for(const k of [-1,1]){
    box(base,k*1.56,1.64,.53,.23,2.31,.22,trim);
    box(base,k*1.56,1.58,.661,.066,1.85,.04,strip);
    box(base,k*1.34,.58,.55,.185,.51,.17,redPanel);
    for(let j=0;j<5;j++)box(base,k*1.28,.31+j*.094,.698,.23,.045,.05,sign);
    const wheel=group(g,k*1.43,2.77,.658);
    for(const [r,z,c] of [[.373,0,metal],[.335,.022,trim],[.25,.041,body],[.072,.065,strip]]){
      drum(wheel,0,0,z,r,.047,c).rotation.x=pi/2;
    }
    for(let j=0;j<12;j++){
      const a=j*pi/6;
      box(wheel,.362*Math.cos(a),.362*Math.sin(a),.015,.093,.072,.088,trim).rotation.z=a;
      if(j%2===0)box(wheel,0,0,.047,.046,.45,.034,trim).rotation.z=a;
    }
    batch(wheel);rotors.push(wheel);
  }
  for(let j=0;j<12;j++){
    const light=box(g,(j-5.5)*.181,.79,.592,.141,.089,.08,strip);
    bars.push(light);
  }
  panel(base,0,2.67,.68,2.16,.536,plaque('Pack-a-Punch',gold,'R E X   /   FILMWERK','#421e24'));
  panel(base,0,.417,.59,2.04,.42,plaque('I    •    II    •    III',cream));
  box(base,0,.97,.75,2.7,.108,.51,trim);
  const tray=group(g,0,1.67,.93),glint=glow(g,0,1.71,.92,3.4,2.7,ice,.56);
  const info=panel(g,0,1.64,.62,2.31,.69,plaque('REX',gold));
  let shown=null,preview=null;
  batch(base);
  world.animatePress=(m,t,dt,opts)=>{
    const active=m.pack,n=active?active.next:m.item.level;
    const f=active?1-active.left/R.cycleTime:0;
    const cycle=Math.sin(pi*f);
    for(const [i,q] of rotors.entries())q.rotation.z+=(i?-1:1)*dt*(active?3+cycle*5:m.power?.36:0);
    info.visible=!active;tray.visible=!!active;
    if(!active){
      info.material=plaque(!m.power?'Kein Strom':n===3?'Premiere':R.stages[n+1],
        R.tierColors[Math.min(3,n+1)],n===3?'MAXIMALSTUFE':R.upgradePrices[n]+' P  /  STUFE '+(n+1));
    }else{
      if(shown!==active){
        if(preview)preview.removeFromParent();
        preview=world.prop.preview(active.item.id,true);tray.add(preview);shown=active;
      }
      preview.rotation.y=pi/2+(opts.reduce?0:tau*(.5-.5*Math.cos(pi*f)));
      preview.rotation.z=Math.sin(tau*f)*.14;
      tray.position.set(0,1.67+.084*Math.sin(pi*f),.89+.43*(1-cycle));
      tray.scale.setScalar(.8*(.55+.45*Math.min(1,cycle*4)));
    }
    glint.visible=!!active;glint.scale.set(2.36+cycle,1.31+cycle,1);
    for(let i=0;i<bars.length;i++)bars[i].material=
      i<(active?Math.ceil(f*12):n*4)?flat(R.tierColors[n]):mat(metal);
  };
}
function burger(parent){
  const b=group(parent);
  ball(b,0,.085,0,.265,.123,.26,'#c88736');
  drum(b,0,.016,0,.253,.052,'#52a234');
  box(b,0,-.013,0,.41,.021,.41,'#ffb722').rotation.y=.47;
  drum(b,0,-.067,0,.24,.084,'#5f3120');
  ball(b,0,-.124,0,.25,.061,.25,'#c5883b');
  for(let j=0;j<9;j++)ball(b,Math.sin(j*2)*.153,.187-(j%2)*.022,Math.cos(j*2)*.107,.026,.009,.012,cream);
  batch(b);return b;
}
function customTrim(root,id,w,d,accent,tin,edge,rubber){
  const mount=group(root,0,.035,-d*.46);
  const jewel=group(mount),rim=(part,r,x,y,z,c)=>{
    const band=mesh(part,new T.TorusGeometry(r,.005,6,23),c,x,y,z,1,1,1);
    return band;
  };
  if(gear[id].source==='wall'){
    const family=gear[id].family;
    if(family===3){
      for(const k of [-1,1])drum(mount,k*w*.25,-.011,-d*.13,w*.24,d*.68,edge).rotation.x=pi/2;
      for(let j=0;j<7;j++)box(jewel,0,-.09,-d*.1-j*.019,w*1.12,.058,.015,j%2?tin:rubber);
    }else if(family===4){
      for(const k of [-1,1]){
        box(jewel,k*w*.54,-.011,-.04,.024,.09,.27,edge);
        for(let i=0;i<9;i++)box(jewel,k*w*.66,-.033,.052-i*.022,.008,.046,.014,rubber);
      }
      box(mount,0,-.158,.03,.134,.126,.128,tin);
    }else if(family===1){
      for(let i=0;i<6;i++)box(mount,0,.02,-.03-i*.018,w*.72,.016,.014,i===1?accent:rubber);
    }else if(family===2){
      rim(mount,id===28?.043:.033,0,.067,.041,edge);
      box(mount,0,.028,.041,.04,.039,.046,rubber);
    }else for(let k of [-1,1])box(mount,k*w*.52,-.037,.057,.003,.033,.09,edge);
    return jewel;
  }
  if(id>=14){
    for(let j=0;j<4;j++)rim(mount,w*.65,0,-.034,-d*.33+j*.034,j%2?tin:accent);
    for(const k of [-1,1]){
      box(mount,k*w*.55,-.056,.013,.021,.059,d*.43,accent);
      for(let j=0;j<6;j++)box(mount,k*w*.62,-.056,-.073+j*.028,.015,.069,.009,tin).rotation.x=.4;
    }
  }
  if(id===0){
    for(const k of [-1,1]){
      box(mount,k*(w*.5+.004),-.033,.058,.005,.034,.125,tin);
      for(let i=0;i<4;i++)box(mount,k*(w*.5+.008),-.032,.03+i*.02,.003,.012,.012,edge).rotation.x=.785;
    }
  }else if(id===8){
    ball(jewel,0,.045,0,.026,.02,.018,accent);
    for(let j=-1;j<=1;j++)ball(jewel,.022*j,.068-Math.abs(j)*.006,0,.008,.009,.008,tin);
  }else if(id===9){
    for(let i=0;i<8;i++){
      const a=-.96+i*.275;ball(jewel,.055*Math.cos(a)-.024,.065+.052*Math.sin(a),0,.009,.013,.014,accent);
    }
    for(const k of [-1,1])box(mount,k*w*.56,0,.036,.014,.05,.19,'#86324c');
  }else if(id===10){
    for(const k of [-1,1]){
      const wing=ball(jewel,k*.047,.04,.01,.016,.045,.098,accent);
      wing.rotation.z=-k*.72;wing.rotation.y=k*.35;
      box(mount,k*.048,.015,0,.015,.031,.276,tin);
    }
  }else if(id===11){
    for(let i=0;i<6;i++)box(jewel,0,.05,i*.042-.097,.095,.018,.022,i%2?tin:accent).rotation.z=(i%2?.34:-.34);
  }else if(id===12){
    rim(mount,.067,0,.074,0,edge);
    for(let i=0;i<4;i++)box(jewel,0,.074,0,.006,.114,.007,accent).rotation.z=i*pi/4;
    for(const s of [-1,1])box(mount,s*.059,0,-.018,.016,.024,.285,'#415469');
  }else if(id===13){
    for(const k of [-1,1]){
      const bell=group(mount,k*.092,0,0);bell.rotation.x=pi/2;
      mesh(bell,new T.CylinderGeometry(.034,.078,.2,18),tin,0,0,0,1,1,1);
      drum(bell,0,-.095,0,.081,.018,edge);
    }
    ball(jewel,0,.073,.015,.029,.026,.028,accent);
  }else if(id===14){
    const cat=group(jewel,0,.072,0);
    ball(cat,0,0,0,.078,.069,.076,'#373236');
    for(const k of [-1,1]){
      mesh(cat,new T.ConeGeometry(.033,.071,5),'#463846',k*.049,.063,0,1,1,1);
      ball(cat,k*.031,.004,.067,.015,.009,.01,accent);
      for(let i=-1;i<2;i++)box(cat,k*.068,-.018+i*.005,.065,.067,.002,.003,tin).rotation.z=i*k*.14;
    }
    ball(cat,0,-.013,.075,.01,.006,.008,'#ff9988');
  }else if(id===15){
    const glove=group(jewel,0,.055,0);
    box(glove,0,0,0,.111,.082,.057,'#9b2349');
    for(let j=-1;j<=1;j++){
      const len=j?.036:.119;
      ball(glove,j*.033,.018+len*.5,.012,.018,len*.66,.021,accent);
    }
    for(const k of [-1,1])box(mount,k*.093,0,.077,.021,.065,.21,'#921437');
  }else if(id===16){
    const food=burger(jewel);food.scale.setScalar(.38);food.position.y=.082;
    rim(mount,.118,0,.082,-.05,tin);
  }else if(id===17){
    for(let k of [-1,1]){
      const reel=group(jewel,k*.073,.076,0);
      rim(reel,.061,0,0,0,tin);rim(reel,.035,0,0,0,accent);
      for(let j=0;j<4;j++)box(reel,0,0,0,.007,.116,.015,edge).rotation.z=j*pi/4;
    }
    for(let i=0;i<3;i++)rim(mount,.095,0,0,-.155-i*.04,i===1?accent:rubber);
  }
  batch(jewel);return jewel;
}
// Wall phones, bottle displays and the travelling box share the room's transforms.
function extensionPhone(world,g,s){
  const body=group(g,0,1.5,.15);
  box(body,0,0,0,.88,1.21,.27,'#521d19');
  for(const y of [-.61,.61])box(body,0,y,0,.94,.06,.32,brass);
  panel(body,0,.415,.147,.68,.198,plaque('REX   /   0'+(s.id+1),cream));
  const dial=group(body,.085,-.073,.166);
  drum(dial,0,0,0,.271,.067,brass).rotation.x=pi/2;
  drum(dial,0,0,.045,.126,.021,cream).rotation.x=pi/2;
  for(let i=0;i<10;i++)drum(dial,Math.sin(i*.55)*.202,Math.cos(i*.55)*.202,.043,.041,.021,metal).rotation.x=pi/2;
  for(let i=0;i<14;i++)ball(body,-.316+.106*i/13,-.39-.388*Math.sin(pi*i/13),.224,.038,.064,.039,metal);
  batch(body);
  const receiver=group(body,-.346,0,.264);
  box(receiver,0,0,0,.115,.626,.126,metal);
  for(const k of [-1,1])ball(receiver,0,.305*k,-.04,.129,.11,.114,'#191d1d');
  const lamp=glow(body,.336,.41,.188,.45,.45,'#ff6127',.96);
  const dot=ball(body,.336,.41,.166,.044,.044,.035,flat(red));
  world.phones.push({s,receiver,lamp,dot});
}
function sodaTrim(world,g,s,color){
  const id=s.id;
  const plaqueTop=group(g,0,2.41,.11);
  for(const k of [-1,1]){
    box(plaqueTop,k*.613,0,0,.103,.29,.914,tones[id]);
    for(let n=0;n<3;n++)box(g,k*(.48+.069*n),2.18-.056*n,.552,.045,.28,.046,brass);
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    ball(g,.55*Math.sin(a),1.71+.55*Math.cos(a),.626,.036,.036,.025,flat(i%2?cream:color));
  }
  box(g,0,.254,.62,1.03,.105,.318,metal);
  for(let i=0;i<12;i++)box(g,-.43+i*.078,.313,.642,.023,.014,.223,brass);
  batch(g);
  const lamp=glow(g,0,1.68,.82,1.65,1.65,color,.34);
  const dial=panel(g,0,1.628,.842,.225,.13,plaque(['IX','M','S','P','F'][id],cream,'',tones[id]));
  const cap=group(g,0,2.47,0);
  for(let j=-2;j<=2;j++)box(cap,j*.158,0,.44,.104,.051,.071,flat(color));
  world.soda.push({s,lamp,dial,cap});
}
function boxMagic(g){
  const light=glow(g,0,1.49,.23,4,2,ice,.65),sparks=group(g,0,1.06,0);
  for(let i=0;i<18;i++)box(sparks,0,0,0,.018,.104,.018,flat(i%3?ice:cream));
  const ted=group(g);
  ball(ted,0,-.35,-.06,.34,.42,.28,'#28272c');
  for(const k of [-1,1]){
    ball(ted,k*.32,-.446,.14,.145,.142,.152,'#555051');
    for(let i=0;i<3;i++)ball(ted,k*.32+(i-1)*.058,-.456,.265,.021,.029,.015,cream);
  }
  panel(ted,0,.061,.16,.95,.97,basic(portraits[3],{transparent:true,alphaTest:.16}));
  glow(ted,0,.06,-.245,2.6,2.6,'#ff933e',.62);
  return {light,sparks,ted};
}
function fixtures(world,m,t,opts){
  for(const {s,receiver,lamp,dot} of world.phones){
    const used=m.calls.has(s.id),buzz=!opts.reduce&&!used&&t>m.ringAt-19&&t<m.ringAt-18&&s.r===m.room;
    receiver.rotation.z=used?.78:buzz?.053*Math.sin(t*33):0;
    receiver.position.y=used?-.5:0;
    lamp.visible=dot.visible=!used;
    lamp.scale.setScalar(buzz?.86:opts.reduce?.43:.41+.115*Math.sin(t*3));
  }
  for(const {s,lamp,dial,cap} of world.soda){
    const on=!s.id||m.power,age=t-(m.lastDrink?.at??-10);
    const pulse=opts.reduce?0:.1*Math.sin(t*2+s.id)+(m.lastDrink?.id===s.id?Math.exp(-age*2.7):0);
    cap.visible=dial.visible=lamp.visible=on;
    lamp.scale.setScalar(1.6+pulse);
    cap.position.y=2.47+pulse*.119;
  }
}
function trapMachine(world,g,s){
  const id=s.id,color=id?ice:gold,paint=id?'#305261':'#962c21',base=group(g);
  box(base,0,.574,0,1.51,1.13,.95,paint);
  for(const y of [.08,.95,1.12])box(base,0,y,0,1.59,.067,1.02,brass);
  for(const k of [-1,1])box(base,.65*k,.56,.49,.043,.96,.055,brass);
  panel(base,0,.67,.493,.94,.27,plaque(id?'PROJEKTION':'CINÉ • MAIS',cream,'',metal));
  const title=R.traps[id];
  panel(base,0,2.69,.407,2.24,.576,plaque(title.name,id?'#95ccc9':'#ffcf81',title.price+' P    /    '+title.duration+' SEK.'));
  const rotor=group(g,0,1.66,.03),fx=group(g);
  if(id){
    box(base,0,1.49,0,1.16,.73,.79,metal);
    for(const x of [-.34,.34]){
      const wheel=group(rotor,x,.342,.364);
      for(const [r,z,c] of [[.322,0,brass],[.276,.02,metal],[.075,.062,brass]]){
        drum(wheel,0,0,z,r,.08,c).rotation.x=pi/2;
      }
      for(let j=0;j<6;j++){
        const a=pi*j/3;
        box(wheel,Math.cos(a)*.17,Math.sin(a)*.17,.068,.235,.033,.035,brass).rotation.z=a;
      }
    }
    for(const [r,z,c] of [[.244,.46,brass],[.209,.54,metal],[.173,.601,flat(ice)]])
      drum(base,0,1.432,z,r,.11,c).rotation.x=pi/2;
    const ray=mesh(fx,new T.CylinderGeometry(.15,2.08,9.4,24,1,true),
      basic(null,{color:0x82f8fc,transparent:true,opacity:.075,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),
      0,.98,5.25,1,1,1);
    ray.rotation.x=-pi/2+.095;
    glow(fx,0,1.42,.76,2.3,2.3,ice,.8);
  }else{
    box(base,0,1.66,-.39,1.43,1.03,.12,'#462521');
    for(const x of [-.689,.689])for(const z of [-.397,.397])box(base,x,1.66,z,.066,1,.067,brass);
    for(let i=0;i<11;i++)box(base,(i-5)*.146,2.181,0,.146,.22,1.11,i%2?paint:cream);
    for(let j=0;j<72;j++)ball(base,Math.sin(j*1.97)*.56,1.2+(j%7)*.046,.26*Math.cos(j*2.44),.084,.085,.089,j%3?cream:gold);
    drum(rotor,0,.113,0,.344,.244,brass);drum(rotor,0,.239,0,.37,.055,metal);
    for(let i=0;i<45;i++)ball(fx,0,0,0,.059,.055,.058,flat(i%4?cream:gold));
    glow(base,0,1.94,0,1.63,1.71,'#ffac32',.42);
  }
  batch(base);
  const switchLight=ball(g,0,.322,.502,.104,.104,.078,flat(red));
  world.trapViews[id]={rotor,fx,switchLight};
}
function updateMachines(world,m,t,opts){
  for(const [id,view] of world.trapViews.entries()){
    const {rotor,fx,switchLight}=view,state=m.traps[id],active=state.left>0;
    switchLight.material=flat(!m.power?metal:active?cream:state.cool>0?red:'#40efad');
    fx.visible=active;
    if(!active)continue;
    if(id){
      for(const wheel of rotor.children)wheel.rotation.z=opts.reduce?0:t*4;
    }else{
      rotor.rotation.z=opts.reduce?0:Math.sin(t*9)*.21;
      fx.children.forEach((piece,i)=>{
        const a=i*2.4,u=(i*.239+(opts.reduce?0:t*.71))%1;
        const side=Math.sin(a),reach=3+(i%7)*1.25;
        piece.position.set((side*4.7-3.8)*u,1.73*(1-u)+10*u*(1-u),.5+u*reach);
      });
    }
  }
}
function moviePoster(parent,index){
  const titles=['DER BURGERMEISTER','DIE LETZTE LOGE','VORTRITT!','NEUN LEBEN'];
  const tag=['Martin • 19.15','Lara • 21.00','Diana • 22.45','Ted • 00.01'][index];
  const ink=['#cf6639','#7a9297','#b64029','#bc914f'][index];
  box(parent,0,2.29,.071,3.51,3.55,.11,brass);
  box(parent,0,2.29,.14,3.36,3.39,.056,'#201a1d');
  for(let k=-3;k<=3;k++){
    const a=k*.23;
    box(parent,Math.sin(a)*1.14,2.025+Math.cos(a)*1.025,.175,.109,1.48,.016,flat(ink)).rotation.z=-a;
  }
  panel(parent,0,2.45,.196,2.13,2.18,basic(portraits[index],{color:0xe9c7a5,transparent:true,alphaTest:.16}));
  panel(parent,0,1.199,.239,3.24,.96,plaque(titles[index],cream,tag,'#371c1a'));
  for(let i=0;i<5;i++){
    const edge=box(parent,-1.5+.133*i,3.27+.086*i,.216,.149,.39-.052*i,.012,'#b9986e');
    edge.rotation.z=.37-i*.16;edge.rotation.x=.12+.073*i;
  }
}
function buildSite(world,parent,s,c){
  const g=group(parent,s.x-c.x,height(s.z,s.x)-height(c.z,c.x),s.z-c.z,s.face);
  const k=s.kind,id=s.id;
  let text,sub,color=gold,y=2.68,w=3;
  shadow(g,0,.03,.25,3,1.7);
  if(k==='trap'){trapMachine(world,g,s);return}
  if(k==='phone'){extensionPhone(world,g,s);return}
  if(k==='upgrade'){filmPress(world,g);return}
  if(k==='wall'){
    text=gear[id].name;sub=gear[id].cost?gear[id].cost+' P   /   WANDKAUF':'GRATIS   /   START';color=gear[id].color;
    box(g,0,1.53,0,2.8,1.56,.16,metal);
    const shape=basic(tex(512,256,(a,b,h)=>{
      a.fillStyle='#162325';a.fillRect(0,0,b,h);dust(a,b,h,6500);
      a.strokeStyle=color;a.lineWidth=6;a.lineJoin='round';a.shadowBlur=18;a.shadowColor=color;
      // Chalk inventory silhouettes refer to the same fictional designs.
      const family=gear[id].family,end=[323,387,442,465,453][family];
      a.lineWidth=4;a.shadowBlur=5;a.translate((458-end)*.46,0);
      const outline=[[63,88],[end-74,88],[end-74,100],[end,100],[end,127],[end-62,127],[end-74,145],[193,145],[166,205],[101,205],[115,145],[63,139]];
      a.beginPath();for(const [x,y] of outline)a.lineTo(x,y);a.closePath();a.stroke();
      if(family===2||family===4)a.strokeRect(146,54,64,33);
      if(family===3)a.strokeRect(225,146,120,19);
      for(let i=0;i<6;i++)a.strokeRect(81+i*8,98,1,24);
      if(family===1)a.strokeRect(202,145,35,58);
      if(family===4){a.beginPath();a.arc(213,133,42,0,tau);a.stroke()}
      a.lineWidth=2;for(let i=0;i<3;i++)a.strokeRect(137+i*6,160,1,33);
      type(a,'R E X     '+String(id+1).padStart(2,'0'),238,118,106,20,cream);
    }));
    panel(g,0,1.53,.1,2.7,1.43,shape);
  }else if(k==='perk'){
    color=['#ffa452','#84f4bc','#83e4ff','#ff674c','#eaaeff'][id];
    box(g,0,1.25,0,1.45,2.5,1.05,tones[id]);
    for(const yy of [.14,1.05,2.38])box(g,0,yy,0,1.49,.1,1.08,brass);
    box(g,0,.63,.53,.88,.45,.1,metal);
    const sign=drum(g,0,1.71,.57,.52,.13,flat(color));sign.rotation.x=pi/2;
    const bottle=group(g,0,1.69,.69);
    drum(bottle,0,-.06,0,.137,.42,tones[id]);drum(bottle,0,.19,0,.076,.19,tones[id]);
    drum(bottle,0,.31,0,.09,.056,metal);drum(bottle,0,-.065,0,.143,.14,cream);
    y=3.22;w=3.04;
    for(const side of [-1,1]){
      for(let i=0;i<4;i++)box(g,side*.607,.44+i*.12,.532,.133,.038,.04,metal);
      box(g,side*.673,1.26,.53,.026,2.28,.05,brass);
    }
    for(let j=0;j<4;j++){
      drum(g,-.284+j*.19,.61,.607,.073,.239,tones[id]);
      drum(g,-.284+j*.19,.746,.607,.036,.092,tones[id]);
      drum(g,-.284+j*.19,.8,.607,.041,.024,brass);
      drum(g,-.284+j*.19,.61,.607,.074,.08,cream);
    }
    panel(g,0,.958,.559,1.04,.202,plaque('R E X   •   '+(id+1),cream));
    sodaTrim(world,g,s,color);
  }else if(k==='box'){
    text='Waffenbox';sub='?    /    950 P';color='#88f7ff';
    box(g,0,.51,0,2.64,1.02,1.28,'#884527');
    for(const x of [-1.12,0,1.12])box(g,x,.52,0,.11,1.05,1.32,metal);
    panel(g,0,.57,.68,1.75,.63,plaque('?    ?    ?',color));
    const lid=group(g,0,1,-.62);box(lid,0,.14,.62,2.7,.29,1.34,brass);
    box(g,0,1.032,0,2.6,.05,1.22,flat(color));glow(g,0,1.21,0,4,2,color);
    const prize=panel(g,0,1.95,.6,2.45,.7,plaque('?',ice));
    world.boxes.push({s,g,lid,prize,...boxMagic(g)});y=2.98;
  }else if(k==='cable'){
    text='Bergbahn';sub='AB RUNDE 15';color=red;
    box(g,0,1.57,0,4.9,3.1,1.2,'#692120');
    for(const dx of [-1,1])box(g,dx*1.13,1.84,.7,2,1.9,.12,'#112634');
    box(g,0,3.3,0,.25,4,.26,metal);
    const car=group(g,0,0,0);
    box(car,0,1.5,0,4.58,2.85,2.35,'#c92e1c');
    for(const x of [-1.46,0,1.46])box(car,x,1.98,1.2,1.25,1.4,.08,flat('#dbac63'));
    panel(car,0,.7,1.2,2.6,.69,plaque('07  •  REX'));
    world.car=car;y=3.7;w=4;
  }else{
    const tags={refill:['Vorrat','KASSENSERVICE'],power:['Strom','MITTELPORTAL'],snow:['Schnee','500 P   /   8 SEK.'],music:['Projektor','DREI FILMROLLEN'],reel:['Filmrolle','I'.repeat(id+1)]};
    [text,sub]=tags[k];color=k==='power'?red:k==='reel'?cream:ice;
    if(k==='reel'){
      const reel=group(g,0,1.42,0);reel.rotation.x=pi/2;
      drum(reel,0,0,0,.57,.19,brass);
      for(let j=0;j<6;j++)drum(reel,Math.cos(j*pi/3)*.36,0,Math.sin(j*pi/3)*.36,.12,.22,metal);
      world.reels.push({g,s,reel});w=2;y=2.39;
    }else{
      box(g,0,1,0,1.9,2,.72,metal);box(g,0,1.5,.38,1.61,.68,.03,'#111b1d');
      for(let i=-2;i<=2;i++)box(g,i*.3,1.5,.42,.13,.27,.04,flat(i<0?red:color));
      for(let i=0;i<6;i++)box(g,0,.4+.09*i,.38,1.2,.034,.06,brass);
      if(k==='power'){
        const lever=group(g,0,1.07,.47);box(lever,0,.3,0,.15,.69,.15,brass);box(lever,0,.65,0,.74,.19,.22,flat(red));world.lever=lever;
      }
    }
  }
  const heading=k==='perk'?panel(g,0,y,.15,w,w*.344,perkSign(id,color)):panel(g,0,y,.15,w,w*.29,plaque(text,color,sub));
  if(k==='box')world.boxes[world.boxes.length-1].heading=heading;
  glow(g,0,y,.43,w*1.6,1.8,color,.15);
}
// A tapered torso, torn hems and separate wardrobe pieces for the projection doubles.
function garmentGeometry(){
  const pos=[],uv=[],ix=[],rings=[
    [.76,.259,.171],[.89,.254,.161],[1.04,.226,.143],
    [1.27,.277,.175],[1.402,.307,.163],[1.484,.201,.113]
  ],n=24;
  for(const [r,[y,w,d]] of rings.entries())for(let j=0;j<=n;j++){
    const a=j*tau/n,rag=r?0:Math.max(0,Math.sin(13*a)*.06+.034*Math.sin(7*a));
    pos.push(w*Math.sin(a),y-rag,d*Math.cos(a));uv.push(j/n,r/(rings.length-1));
    if(j<n&&r<rings.length-1){
      const i=r*(n+1)+j;ix.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  return geo;
}
const coatCut=garmentGeometry();
// Rigid costume parts share one indexed mesh per cut across the whole cast.
// Bake the cloth tint into vertices, keeping moving joints and portrait maps separate.
const costumes=new Map();
function costume(root,key){
  const parts=root.children.filter(q=>q.isMesh&&q.material.map===atlas);
  if(!costumes.has(key)){
    const positions=[],normals=[],uv=[],colors=[],indices=[];
    for(const part of parts){
      part.updateMatrix();
      const geo=part.geometry.clone().applyMatrix4(part.matrix),a=geo.attributes;
      const base=positions.length/3;
      positions.push(...a.position.array);normals.push(...a.normal.array);uv.push(...a.uv.array);
      for(let i=0;i<a.position.count;i++)part.material.color.toArray(colors,colors.length);
      for(const index of geo.index.array)indices.push(index+base);
      geo.dispose();
    }
    const joined=new T.BufferGeometry();
    for(const [name,data,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
      joined.setAttribute(name,new T.Float32BufferAttribute(data,size));
    joined.setIndex(indices);
    const base=mat(metal),fabric=base.clone();
    fabric.color.set(0xffffff);fabric.vertexColors=true;fabric.shininess=6;fabric.specular.set(0x272023);
    fabric.onBeforeCompile=base.onBeforeCompile;fabric.customProgramCacheKey=base.customProgramCacheKey;
    costumes.set(key,{joined,fabric});
  }
  const {joined,fabric}=costumes.get(key);
  for(const q of parts)root.remove(q);
  root.add(new T.Mesh(joined,fabric));
}
function wardrobe(body,skull){
  const coats=[],hairPieces=[];
  for(let i=0;i<3;i++){
    const root=group(body),head=group(skull),jacket=['#852921','#285559','#29232c'][i];
    const trim=[brass,'#dfbe8c','#9b2721'][i];
    mesh(root,coatCut,jacket,0,0,0,i===0?1.12:.95,1,1);
    const belt=drum(root,0,.971,0,.251,.083,'#201918');belt.scale.z=.163;
    box(root,0,.969,.17,.087,.053,.018,brass);
    for(const k of [-1,1]){
      const lapel=box(root,k*.072,1.337,.159,.082,.293,.027,i===1?trim:metal);
      lapel.rotation.z=-k*.42;lapel.rotation.x=-.19;
      ball(root,k*.263,1.405,0,.121,.081,.133,jacket);
      if(i===0){
        box(root,k*.254,1.469,0,.165,.035,.18,brass);
        for(let j=0;j<3;j++)ball(root,k*.101,1.114+j*.101,.167,.019,.019,.016,brass);
      }else if(i===1){
        const lock=ball(head,k*.19,-.095,-.039,.084,.25,.146,hairMats[1]);
        lock.rotation.z=k*.16;
      }else{
        for(let j=0;j<2;j++)box(root,k*.218,1.296-j*.05,.118,.125,.028,.05,j?cream:trim).rotation.z=k*.27;
      }
    }
    if(i===0){
      // Brass burger pin on Martin's usher jacket.
      ball(root,-.169,1.303,.164,.053,.024,.02,'#efb240');
      box(root,-.169,1.285,.166,.099,.017,.036,'#452c18');
      box(root,-.169,1.274,.166,.095,.01,.044,'#5b9346');
    }else if(i===1){
      for(const k of [-1,1])ball(root,k*.052,1.429,.18,.07,.041,.043,'#b04d3a').rotation.z=k*.36;
      const sash=box(root,.074,1.304,.191,.066,.234,.014,'#9d4132');sash.rotation.z=.42;
      const skirt=mesh(root,new T.CylinderGeometry(.228,.314,.296,18), '#193137',0,.769,0,1,1,.75);
      skirt.rotation.x=-.044;
    }else{
      ball(head,0,.046,-.23,.11,.122,.154,hairMats[2]);
      ball(head,0,-.134,-.29,.083,.227,.092,hairMats[2]).rotation.x=.32;
      const scarf=drum(root,0,1.46,0,.183,.113,trim);scarf.scale.z=.157;
      box(root,-.093,1.169,.169,.027,.38,.022,brass).rotation.z=-.27;
    }
    // Continue the hairline behind the curved portrait around both temples.
    for(const k of [-1,1]){
      const lock=ball(head,k*(i===1?.196:.173),.067,-.003,.066,i===0?.108:.145,.129,hairMats[i]);
      lock.rotation.x=.28;
      ball(head,k*.154,.156,-.095,.072,.066,.125,hairMats[i]);
      for(let j=0;j<3;j++){
        const hem=box(root,k*(.064+j*.071),.865-.019*((i+j)%3),.119-j*.009,.062,.097+.022*j,.047,jacket);
        hem.rotation.z=k*(j-.5)*.2;
      }
    }
    costume(root,"coat"+i);batch(head);coats.push(root);hairPieces.push(head);
  }
  return type=>{coats.forEach((c,i)=>c.visible=hairPieces[i].visible=i===type)};
}
// Each cell of the common alpha atlas is draped over a sculpted facial surface.
// The head is attached to the articulated skeleton, independent of the viewer.
const undead=photo('doppelgaenger.png');
const heads=[
  [92,9,564,572,.51,.585],[655,6,1214,615,.575,.62],
  [107,624,566,1252,.47,.625],[652,640,1214,1241,.57,.576]
].map(([x0,y0,x1,y1,w,h],i)=>{
  const surface=new T.PlaneGeometry(1,1,36,32),{position:p,uv}=surface.attributes;
  for(let j=0;j<p.count;j++){
    const u=uv.getX(j),v=uv.getY(j),x=u*2-1,y=v*2-1;
    const nose=Math.exp(-x*x*(i===3?5:32)-(y+.27)**2*14);
    const arc=Math.sqrt(Math.max(0,1-x*x*.97-y*y*.79));
    const z=.002+arc*(i===3?.24:.217)+nose*(i===3?.09:.055)-.091*x**4;
    p.setXYZ(j,x*w*.5,y*h*.5,z);
    uv.setXY(j,(x0+(x1-x0)*u)/1254,1-(y1-(y1-y0)*v)/1254);
  }
  surface.computeVertexNormals();return surface;
});
const hairMats=['#5b402d','#39261e','#312421','#534b48'].map(color=>new T.MeshLambertMaterial({color}));
const undeadSkin=new T.MeshLambertMaterial({color:'#907860'});
function faceMesh(parent,i){
  return mesh(parent,heads[i],basic(undead,{alphaTest:.32,side:T.DoubleSide,color:'#e1dcd1'}),0,0,0,1,1,1);
}
function actor(){
  const p=new T.Group(),models=[];
  return {p,update(e,t,freeze,fall=0,low=false){
    const i=e.type===3?1:0;
    if(!models[i]){
      models[i]=i?hound():guest();p.add(models[i].p);
    }
    p.visible=true;if(models[1-i])models[1-i].p.visible=false;
    models[i].update(e,t,freeze,fall,low);
  }};
}
const fireSheet=new T.SpriteMaterial({map:tex(96,164,g=>{
  const color=g.createLinearGradient(0,160,0,0);
  for(const [at,c] of [[0,'#ff720000'],[.15,'#fff4ab'],[.39,'#ff9e19'],[.75,'#e8370aab'],[1,'#ff410000']])color.addColorStop(at,c);
  g.fillStyle=color;g.beginPath();g.moveTo(48,160);
  g.bezierCurveTo(1,147,10,87,21,70);g.quadraticCurveTo(20,105,38,101);
  g.bezierCurveTo(51,64,18,54,59,0);g.bezierCurveTo(45,43,82,48,65,94);
  g.quadraticCurveTo(78,92,80,59);g.bezierCurveTo(98,106,81,148,48,160);g.fill();
}),transparent:true,blending:T.AdditiveBlending,depthWrite:false});
function hound(){
  const p=new T.Group(),body=group(p),spine=group(body,0,.61,0),head=group(spine,0,.26,.503);
  const legs=[],ears=[],flames=[],fur='#403f43',silver='#81766c',coal='#232126';
  shadow(p,0,.015,0,1.33,2.08);
  ball(spine,0,0,0,.228,.236,.541,fur);
  ball(spine,0,.045,.273,.266,.298,.306,coal);
  ball(spine,0,.045,-.355,.239,.22,.243,fur);
  ball(spine,0,.135,.422,.181,.245,.186,silver).rotation.x=.44;
  ball(head,0,-.027,-.03,.238,.214,.218,hairMats[3]);
  ball(head,0,-.077,.029,.226,.188,.189,hairMats[3]);
  const ruff=group(head);
  for(const k of [-1,1]){
    for(let j=0;j<4;j++)ball(ruff,k*(.182+j*.009),-.033-j*.032,-.018-j*.025,.051,.108,.094,j%2?fur:silver).rotation.z=k*.64;
    ball(ruff,k*.067,-.1,.164,.087,.077,.094,silver);
    glow(head,k*.101,k===1?.016:.009,.237,.099,.054,'#ff6208',1);
  }
  batch(ruff);faceMesh(head,3);
  const jaw=group(head,0,-.171,.147);
  ball(jaw,0,-.014,.03,.134,.066,.119,'#554941');
  ball(jaw,0,.021,.057,.113,.033,.102,'#481b21');
  const fang=new T.ConeGeometry(.016,.048,6);
  for(const k of [-1,1])mesh(jaw,fang,cream,k*.091,.051,.102,1,1,1);
  batch(jaw);
  for(const k of [-1,1]){
    const ear=group(head,k*.169,.117,.048);ears.push(ear);
    const tuft=new T.ConeGeometry(.093,.21,7);
    mesh(ear,tuft,hairMats[3],0,.064,0,1,1,.76).rotation.z=-k*.32;
    mesh(ear,tuft,'#633932',0,.073,.026,.67,.72,.61).rotation.z=-k*.32;
    for(let j=0;j<3;j++){
      const hair=box(head,k*.231,-.105-j*.022,.209,.201,.005,.006,'#efc599');hair.rotation.z=k*(.15-j*.167);
      ball(spine,k*.21,.075,-.29+j*.132,.023,.119,.024,coal).rotation.x=.55;
    }
    for(const side of [-1,1]){
      const leg=group(body,k*.151,.605,side*.331),lower=group(leg,0,-.265,side*.028),foot=group(lower,0,-.267,.009);
      ball(leg,0,-.101,0,.105,.225,side>0?.109:.148,fur);
      ball(lower,0,-.11,0,.069,.188,.07,silver);
      ball(foot,0,0,.044,.096,.064,.125,coal);
      for(let j=-1;j<=1;j++)ball(foot,j*.054,-.014,.134,.027,.034,.05,'#bdad91');
      costume(foot,"paw");legs.push({k,side,leg,lower,foot});
    }
  }
  const tail=group(spine,0,.054,-.456),tip=group(tail,0,.085,-.37);
  ball(tail,0,.04,-.2,.064,.073,.247,fur).rotation.x=.19;
  ball(tip,0,.077,-.123,.057,.063,.185,coal).rotation.x=.54;
  const coat=group(spine),prints=[],smoke=glow(spine,0,.58,-.32,.45,.48,'#a88b84',.22);
  for(const k of [-1,1]){
    for(let j=0;j<4;j++)ball(coat,k*.213,.032,-.24+.133*j,.026,.136,.048,j%2?coal:silver).rotation.x=-.53;
    const mark=glow(p,k*.144,.042,-.44,.22,.077,'#ff5e10',.82);
    prints.push(mark);
  }
  costume(coat,"stripes");costume(spine,"fur");
  for(let i=0;i<6;i++){
    const fx=new T.Sprite(fireSheet);
    fx.center.set(.5,.1);fx.position.set(Math.sin(i*7.5)*.112,.195,.26-i*.135);
    spine.add(fx);flames.push(fx);
  }
  glow(spine,0,.22,-.12,.94,.72,'#ff510a',.48);
  return {p,update(e,t,freeze,fall=0,low=false){
    const wind=e.stage==='wind',dash=e.stage==='dash',variant=e.variant||0;
    const phase=e.walk*1.55+e.id+variant*1.7,leap=R.houndLift(e)/.47;
    const vault=e.vault?e.lift/e.vault.lift||0:0;
    coat.position.z=(variant-1)*.092;coat.scale.y=[.49,1,1.25][variant];
    const sink=R.clamp(fall/.68,0,1);
    p.visible=true;p.position.set(e.x,altitude(e),e.z);p.rotation.y=e.angle;
    body.position.y=leap*.47+sink*.17-R.clamp((fall-.78)*2.45,0,1);
    body.rotation.z=sink*1.48;
    spine.position.y=.61+.029*Math.sin(phase*2)-(wind?.149:0);
    spine.rotation.x=(wind?.17:0)+.06*Math.sin(phase)-(e.headHit?0:e.hit*.64);
    head.rotation.set(wind?-.27:.044*Math.sin(phase),.09*Math.sin(phase*.5),.085*Math.sin(phase*.32));
    if(e.headHit)head.rotation.x-=e.hit*1.98;
    ears.forEach((ear,i)=>{ear.rotation.x=wind?-.91:-.12+.09*Math.sin(phase+i)});
    jaw.rotation.x=wind||dash?.36:.1+.064*Math.sin(phase*2);
    tail.rotation.y=Math.sin(phase*.65)*.59;tip.rotation.x=.37+.23*Math.sin(phase*.74);
    for(const {k,side,leg,lower,foot} of legs){
      const a=phase+(k*side>0?pi:0),stride=dash?.76:.51;
      const tuck=wind?.68:leap*.78+vault*.58;
      leg.rotation.x=-Math.sin(a)*stride+side*tuck;
      lower.rotation.x=-side*(tuck+.1+.48*Math.max(0,Math.cos(a)));
      leg.position.y=.605-(wind?.133:0)-.032*Math.sin(a)**2;
      foot.rotation.x=-leg.rotation.x-lower.rotation.x;
    }
    for(let j=0;j<flames.length;j++){
      const fx=flames[j],heat=freeze?.5:.92+.23*Math.sin(t*15+j*2.7+e.id)+(wind?.42:0);
      fx.visible=!low||j%2===0;
      fx.scale.set(.197+.037*variant,heat*(j%3===variant?.64:.414),1);
      fx.position.x=.095*Math.sin(j*7.5+variant)+.032*Math.sin(t*11+j);
    }
    const puff=(t*1.9+.3*e.id)%1;
    smoke.visible=!low&&!freeze;smoke.scale.setScalar(.49*(1-puff*puff));
    smoke.position.set(.078*Math.sin(t*4),.47+.42*puff,-.23-.37*puff);
    prints.forEach((mark,i)=>{
      const u=((phase/tau+i*.5)%1+1)%1;
      mark.visible=!low&&!freeze&&!fall&&!wind&&!leap&&!vault&&e.stage==='walk';
      mark.position.z=-.32-.61*u;mark.scale.set(.23*(1-u),.112*(1-u),1);
    });
  }};
}
function guest(){
  const p=new T.Group(),body=group(p),limbs=[];
  shadow(p,0,.018,0,1.8,1.35);
  const skull=group(body),face=faceMesh(skull,0);
  const hair=ball(skull,0,.013,-.051,.219,.26,.193,hairMats[0]);
  const skin=group(skull);
  ball(skin,0,-.039,.025,.203,.238,.181,undeadSkin);
  ball(skin,0,-.151,.073,.162,.119,.119,undeadSkin);
  for(const k of [-1,1])ball(skin,k*.196,-.036,-.008,.04,.078,.042,undeadSkin);
  batch(skin);
  const tunic=new T.LatheGeometry([[.32,-.5],[.41,-.46],[.47,-.32],[.45,-.23],[.507,-.03],[.54,.22],[.49,.42],[.32,.5]].map(([x,y])=>new T.Vector2(x,y)),12);
  const tears=[0,1,2].map(variant=>{
    const patches=group(body),k=variant===1?-1:1;
    for(let j=0;j<=variant+1;j++){
      const rip=box(patches,k*(.128+j*.018),1.19-j*.049,.173-j*.005,.117-j*.014,.023,.028,j%2?'#682729':'#21191c');
      rip.rotation.z=k*.46;
      const seam=box(patches,-k*.135,1.28-j*.048,-.158,.162,.024,.024,'#191718');
      seam.rotation.z=-k*.51;
    }
    if(variant!==0){
      const ticket=box(patches,-k*.17,1.313,.177,.087,.111,.018,variant===1?'#e0bd84':'#578788');
      ticket.rotation.z=k*.32;
      box(patches,-k*.17,1.33,.19,.055,.012,.011,metal).rotation.z=k*.32;
    }
    costume(patches,"patch"+variant);return patches;
  });
  const dress=wardrobe(body,skull);
  drum(body,0,1.5,0,.132,.233,'#716148');
  const cap=group(skull,0,.274,0,-.14);cap.rotation.z=.11;
  drum(cap,0,0,0,.26,.116,'#76291e');drum(cap,0,-.05,0,.262,.028,brass);
  box(cap,0,-.075,.186,.433,.032,.156,metal);
  costume(cap,"cap");
  const scarf=group(body,-.115,1.44,-.14);
  box(scarf,0,-.212,-.119,.109,.49,.043,'#a22d27').rotation.x=.51;
  for(const k of [-1,1]){
    const arm=group(body);const sleeve=mesh(arm,tunic,metal,0,-.192,0,.217,.45,.214);
    const shoulder=ball(arm,0,-.042,0,.133,.135,.12,metal);
    const elbow=ball(arm,0,-.388,.008,.094,.088,.09,'#866551');
    const hand=group(arm,0,-.4,0);mesh(hand,tunic,'#77755f',0,-.167,0,.166,.353,.17);
    ball(hand,0,-.018,.007,.087,.104,.084,'#77755f');
    ball(hand,0,-.361,.023,.073,.114,.074,'#9b9878');
    ball(hand,-k*.067,-.364,.048,.033,.078,.031,'#9b9878').rotation.z=-k*.44;
    for(let j=0;j<3;j++)ball(hand,k*.067,-.137-j*.023,.021,.012,.009,.046,'#644336').rotation.x=-.44;
    for(let j=0;j<4;j++)ball(hand,.029*j-.043,-.45+.005*Math.abs(j-1),.057,.017,.068-.006*Math.abs(j-1),.022,'#9b9878').rotation.x=-.38-.083*j;
    const leg=group(body);const thigh=mesh(leg,tunic,'#253240',0,-.19,0,.24,.44,.25);
    const knee=group(leg,0,-.365,0);mesh(knee,tunic,'#302e33',0,-.205,0,.185,.42,.22);
    ball(knee,0,-.015,.016,.11,.123,.12,'#302e33');
    ball(knee,0,-.376,.056,.106,.091,.172,'#211817');
    ball(knee,0,-.426,.056,.105,.041,.178,'#110f10');
    for(let i=0;i<3;i++)drum(knee,0,-.32+i*.048,0,.102,.017,metal);
    for(let j=0;j<3;j++)box(arm,k*.08,-.296-j*.027,.01,.034,.015,.13,j?metal:brass);
    costume(knee,"boot");costume(hand,"hand"+k);
    limbs.push({k,leg,knee,arm,hand,sleeve,shoulder,elbow,thigh});
  }
  let last=-1;
  function update(e,t,freeze,fall=0){
    const m=e.type,wind=e.stage==='wind',run=e.stage==='dash';
    const crawl=e.crawl&&e.inside,entry=!e.inside&&e.stage==='entry';
    const style=e.entryStyle||0;
    const variant=e.variant||0,vault=e.vault&&!fall?e.lift/e.vault.lift||0:0;
    const brace=wind?1-R.clamp(e.timer/((m===2?.85:.45)+(e.boss?.27:0)),0,1):0;
    const a=e.walk+e.id*.27,bob=(m===0?.024:.044)*Math.sin(2*a);
    const lurch=Math.sin(a+.64*e.id),side=e.id%2===0?1:-1;
    const slump=R.clamp(fall/.66,0,1),drop=slump*slump*(3-2*slump);
    if(m*3+variant!==last){
      last=m*3+variant;tears.forEach((q,i)=>q.visible=i===variant);
      cap.rotation.z=[.11,-.24,.29][variant];
      face.geometry=heads[m];dress(m);cap.visible=m===0;scarf.visible=m===2;
      hair.scale.set(m===1?.24:.211,m===1?.288:.255,.205);
      hair.material=hairMats[m];
      for(const f of limbs){
        f.sleeve.material=f.shoulder.material=mat(['#83321f','#3b6162','#282431'][m]);
        f.elbow.material=mat(['#96755c','#697665','#8a594a'][variant]);
        f.sleeve.scale.y=variant===2||variant===1&&f.k===1?.31:.45;
        f.sleeve.position.y=.02-f.sleeve.scale.y*.47;
      }
    }
    scarf.rotation.x=-.17+.23*Math.sin(a)+(run?-.72:0);
    p.visible=true;p.scale.setScalar(e.boss?1.29:1);p.position.set(e.x,altitude(e),e.z);p.rotation.y=e.angle;
    body.position.z=0;
    body.position.y=bob+(e.inside?0:-.17);
    body.rotation.x=e.hit>.085?-.13:wind?.22:e.stage==='rest'?.21:run?.24:.072+.054*Math.cos(a);
    body.rotation.z=(m===1?.107:.051)*Math.sin(a*.64+e.id);
    if(e.hit>0)body.rotation.z+=side*Math.sin(e.hit*pi/.19)*.114;
    if(m===1)body.rotation.x+=.106+.054*lurch;
    if(m===0){body.rotation.z+=.075*lurch;body.position.y-=.061*Math.max(0,lurch)}
    if(m===1&&!crawl)body.position.z+=.051*Math.sin(a*.74);
    if(m===2&&wind){body.position.z=-.143*brace;body.rotation.x+=.18*brace}
    if(e.stage==='rest')body.rotation.x+=.12*R.clamp(e.timer,0,1);
    if(m===2&&wind){body.position.y-=.13;body.rotation.x+=.098}
    const twitch=freeze?0:Math.sin(pi*e.hit/.19);
    {
      if(e.gait===1){body.rotation.z+=.095*Math.sin(a);body.position.y-=.075*Math.max(0,lurch)}
      if(e.gait===2){body.rotation.x+=.176;body.position.y-=.078;body.rotation.z+=.056*side}
      if(e.flinch===1)body.rotation.x+=twitch*.22;
      if(e.flinch===2)body.rotation.z-=twitch*.36*side;
      if(entry){body.rotation.x+=.13*Math.cos(e.timer*7);body.position.z=-.24}
    }
    body.position.y-=vault*.082;
    body.rotation.x+=vault*[.28,.43,.18][style];
    body.rotation.z+=vault*side*[.04,.28,.13][style];
    if(fall){
      body.rotation.x=-drop*1.48;
      body.rotation.z=side*drop*.37;
      body.position.y+=drop*.214-.22*Math.sin(slump*pi)-R.clamp((fall-.86)*2.7,0,1)*.85;
    }
    skull.position.set(0,1.76,.125);
    skull.rotation.z=.1*Math.sin(a*.32+e.id);skull.rotation.x=wind?-.15:.035;
    skull.rotation.y=.14*Math.sin(a*.47+e.id);skull.rotation.z+=m===1?.16:m===2?-.088:0;
    if(crawl){
      body.position.set(0,.025+.029*Math.sin(a*2)-drop*.34,-.97);
      body.rotation.set(1.125+.045*Math.cos(a*2)-.135*twitch+drop*.25,0,.083*Math.sin(a));
      skull.rotation.x=-.96+.13*Math.sin(a);
    }else{
      skull.rotation.y+=side*twitch*(e.headHit?.65:.19);
      if(e.headHit)skull.rotation.x-=twitch*.39;
      else body.rotation.x+=twitch*.137;
      skull.rotation.x+=.13*Math.cos(a*.6)-.18*wind;
    }
    for(const l of limbs){
      const k=l.k,swing=k*Math.sin(a)*(run?.85:.51);
      l.leg.position.set(k*.147,.86,0);
      l.leg.rotation.x=swing*(m===0?.76:1)-.22*drop;
      l.knee.rotation.x=.11+Math.max(0,-swing*.72)+.53*Math.sin(slump*pi);
      l.arm.position.set(k*.34,1.381,0);
      l.arm.rotation.x=wind?-2.02:run?-.78-swing:-(1.09+swing*.74);
      l.arm.rotation.z=k*(.16);l.hand.rotation.x=-.42;
      {
        l.arm.rotation.x+=(m===0?.22:m===1?-.14*k:.21*k)+drop*.9;
        l.arm.rotation.z+=k*(drop*.64+(m===1?.22:0));
        l.hand.rotation.x+=Math.sin(a*1.3+k)*.17;
        if(crawl){
          const reach=Math.sin(a)*k;
          l.arm.rotation.x=-1.03-.72*reach;
          l.hand.rotation.x=-.36+.53*reach;
          l.arm.position.y-=.061*Math.max(0,reach);
          l.arm.rotation.z=k*.38;
          l.leg.rotation.x=-.35+.16*reach;
          l.knee.rotation.x=.66-.16*reach;
        }else{
          if(e.gait===1&&k===side)l.arm.rotation.x+=.43;
          if(e.gait===2)l.arm.rotation.z+=.18*k;
          l.arm.rotation.x-=twitch*(k===side?.54:.17);
          if(entry)l.arm.rotation.x=-1.77+.54*k*Math.cos(e.timer*7);
          const lead=k===side;
          l.leg.rotation.x-=vault*(lead?1.23:.62);
          l.knee.rotation.x+=vault*(style===2?1.29:.94);
          l.arm.rotation.x+=(lead?1:.61)*vault*(.23-l.arm.rotation.x);
          l.hand.rotation.x+=vault*.34;
          if(wind)l.arm.rotation.x+=.66*brace*(lead?1:-.54);
          l.arm.rotation.z+=vault*k*(style===2?.54:.23);
        }
      }
    }
    face.material.opacity=freeze?.67:1;
  }
  p.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial)o.castShadow=true});
  return {p,update};
}
// Animated, fictional ghost-projectors. Render the hands on their own depth layer.
// Cut-out flashes in the style of the cinema's marquee. Coordinates are
// centred on the flash, leaving room for the bright core and the hit marker.
const cutouts=[
  'M-9 -12 A25 25 0 1 0 -9 12 M9 -12 A25 25 0 1 1 9 12', // double exposure
  'M-26 15 Q-59 4 -32 -18 Q-42 -45 -13 -39 Q6 -64 20 -32 Q57 -34 39 -4 Q59 25 24 25',
  'M-55 -20 H-24 V-34 H32 V-20 H55 M-55 20 H-24 V34 H32 V20 H55',
  'M-58 -27 H58 M-58 27 H58 M-45 -40 h13 m13 0 h13 m13 0 h13 m13 0 h13 M-45 40 h13 m13 0 h13 m13 0 h13 m13 0 h13',
  'M0 -60 V-18 M-14 -46 L0 -32 L14 -46 M0 60 V18 M-14 46 L0 32 L14 46 M-50 -30 L-16 -10 M50 30 L16 10 M-50 30 L-16 10 M50 -30 L16 -10',
  'M-25 -25 Q-46 0 -25 25 M-39 -38 Q-69 0 -39 38 M25 -25 Q46 0 25 25 M39 -38 Q69 0 39 38',
  'M19 -49 A49 49 0 1 0 34 37 Q-21 17 19 -49',
  'M-48 -14 V-39 H-19 M19 -39 H48 V-14 M-48 14 V39 H-19 M19 39 H48 V14',
  'M-38 -2 q-18 -21 -3 -25 q14 0 12 19 M-20 -23 q-9 -29 5 -29 q13 1 4 26 M20 -23 q9 -29 -5 -29 q-13 1 -4 26 M38 -2 q18 -21 3 -25 q-14 0 -12 19 M-24 19 Q0 44 24 19',
  'M-46 7 Q-35 -38 -11 -46 M-48 24 Q-26 -12 -8 -17 M46 -7 Q35 38 11 46 M48 -24 Q26 12 8 17',
  'M-10 -5 Q-68 -74 -49 -12 Q-40 11 -12 6 Q-42 59 -18 38 L-7 21 M10 -5 Q68 -74 49 -12 Q40 11 12 6 Q42 59 18 38 L7 21',
  'M-53 18 L-38 -15 L-30 -3 L-13 -27 M53 -18 L38 15 L30 3 L13 27',
  'M0 -62 L8 -16 L48 -40 L18 -8 L65 0 L18 8 L47 37 M0 62 L-8 16 L-48 40 L-18 8 L-65 0 L-18 -8 L-47 -37',
  'M-21 -41 Q-44 -25 -38 5 L-53 22 H-18 M21 -41 Q44 -25 38 5 L53 22 H18 M-12 36 Q0 53 12 36',
  'M-37 7 L-39 -43 L-13 -20 M37 7 L39 -43 L13 -20 M-27 15 L-59 21 M27 15 L59 21 M-24 24 L-51 39 M24 24 L51 39',
  'M-50 28 L-35 -15 L-22 1 M-8 -18 L0 -62 L8 -18 M22 1 L35 -15 L50 28',
  'M-49 -10 Q-42 -45 0 -45 Q42 -45 49 -10 M-47 13 L-25 24 L-13 14 M47 13 L25 24 L13 14 M-39 32 Q0 46 39 32',
  'M-34 21 Q-48 -49 0 -49 Q48 -49 34 21 L30 40 L14 25 L0 43 L-14 25 L-30 40 Z',
  'M-55 0 L-16 -5 M55 0 L16 5 M0 -58 L-4 -14 M0 58 L4 14 M-29 -29 L-12 -12 M29 29 L12 12',
  'M-60 -26 L-24 -6 M-38 -49 L-11 -14 M0 -59 V-22 M38 -49 L11 -14 M60 -26 L24 -6 M-48 22 L-21 12 M48 22 L21 12',
  'M-26 -26 L0 -52 L26 -26 M-26 26 L0 52 L26 26 M-52 0 L-33 -18 M52 0 L33 18',
  'M-56 19 L-17 -27 M-54 42 L-20 4 M56 -19 L17 27 M54 -42 L20 -4',
  'M-56 0 L-40 -19 L-30 12 L-14 -8 M56 0 L40 19 L30 -12 L14 8',
  'M-44 -14 H-25 V-34 M44 -14 H25 V-34 M-44 14 H-25 V34 M44 14 H25 V34',
  'M-61 0 L-34 -26 M-61 0 L-34 26 M-40 0 L-17 -24 M40 0 L17 24 M61 0 L34 -26 M61 0 L34 26',
  'M0 -61 V-17 M-53 31 L-15 8 M53 31 L15 8 M-29 -25 Q0 -42 29 -25',
  'M-37 26 Q-55 7 -32 -35 L-23 -13 Q-7 -29 -8 -58 M8 -18 L29 -47 L30 -21 Q56 -4 37 26',
  'M-51 -17 Q-28 -44 0 -29 Q28 -44 51 -17 M-51 17 Q-28 44 0 29 Q28 44 51 17',
  'M-43 -8 A44 44 0 0 1 -8 -43 M8 -43 A44 44 0 0 1 43 -8 M43 8 A44 44 0 0 1 8 43 M-8 43 A44 44 0 0 1 -43 8',
  'M-59 14 L-35 -25 L-23 -8 L0 -48 L23 -8 L35 -25 L59 14 M-37 26 L-20 11 M37 26 L20 11'
];
function flareArt(id,level){
  const key='flare:'+id+':'+level;
  if(mats.has(key))return mats.get(key);
  const color=level?boosted:gear[id].color;
  const map=tex(160,160,g=>{
    g.translate(80,80);
    const path=new Path2D(cutouts[id]);
    g.lineJoin=g.lineCap='round';g.strokeStyle=color;
    g.shadowBlur=11;g.shadowColor=color;g.lineWidth=7;g.stroke(path);
    g.shadowBlur=0;g.strokeStyle=core;g.lineWidth=2;g.stroke(path);
    if(level>=2){
      g.strokeStyle=R.tierColors[level];g.lineWidth=3;
      for(let i=0;i<level*4;i++){
        g.rotate(tau/(level*4));g.beginPath();g.moveTo(62,0);g.lineTo(69+(i%2)*6,0);g.stroke();
      }
    }
    const grad=g.createRadialGradient(0,0,0,0,0,33);
    grad.addColorStop(0,core);grad.addColorStop(.35,color+'bd');grad.addColorStop(1,color+'00');
    g.fillStyle=grad;g.fillRect(-34,-34,68,68);
  });
  const material=new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  mats.set(key,material);return material;
}
function propModel(camera){
  const rig=group(camera),pivot=group(rig),grip=group(rig),support=group(rig);
  // Grazing highlights, shallow pits and patchy edge wear on the foreground props.
  function finish(color,grain=1,polish=.7){
    const material=new T.MeshPhongMaterial({map:atlas,color,shininess:30+45*polish,specular:new T.Color('#c0c7d0').multiplyScalar(polish*.52)});
    material.customProgramCacheKey=()=>['prop',grain,polish].join('/');
    material.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        vec2 uvG = clamp(vMapUv,.006,.994);
        vec3 grain = texture2D(map,vec2(.505,${grain===3?'0.005':'.505'}) + uvG*.49).rgb;
        vec3 pitting = texture2D(map,vec2(.508,.508)+.48*fract(uvG*vec2(2.17,1.21))).rgb;
        float patina = clamp(grain.r*6.+pitting.g*2.,.0,1.);
        float uWear = .5-max(abs(uvG.x-.5),abs(uvG.y-.5));
        float edge = (1.-smoothstep(.003,.043,uWear)) * smoothstep(.025,.115,pitting.r);
        float metalness = ${polish.toFixed(2)};
        diffuseColor.rgb *= (.27+grain*6.7+pitting*1.55);
        diffuseColor.rgb += vec3(.4,.42,.43)*edge*metalness;
        diffuseColor.rgb += vec3(.065,.022,.009)*smoothstep(.35,.71,patina)*metalness;
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+vec3(dFdx(patina),dFdy(patina),0.)*.25);
      `).replace('#include <opaque_fragment>',`
        vec3 reflected = reflect(-normalize(vViewPosition), normal);
        float rim = pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
        float band = pow(max(0.,dot(reflected,normalize(vec3(-.12,.83,-.33)))),11.);
        outgoingLight += (vec3(.19,.26,.34)*rim+vec3(.29,.35,.42)*band)*metalness*(.27+patina+edge);
        #include <opaque_fragment>
      `);
    };
    return material;
  }
  const graphite=finish('#4a5056'),edge=finish('#8e9497',1,.91),rubber=finish('#1d2126',1,.15);
  const leather=finish('#613729',3,.13),cloth=finish('#46504a',1,.06),tin=finish('#a37a43',1,.68);
  const skin=finish('#342c27',3,.09),stitch=finish('#af9674',3,.06),blue=finish('#2c343c',1,.85);
  const ridge=new T.TorusGeometry(.006,.00155,5,15);
  function rivet(parent,x,y,z){
    mesh(parent,ridge,graphite,x,y,z,1,1,1);
    const cap=drum(parent,x,y,z,.0048,.003,edge);cap.rotation.x=pi/2;
    box(parent,x,y,z+.002,.0078,.0016,.0014,rubber).rotation.z=x*17+y*8;
  }
  const bevelCache=new Map();
  function body(root,x,y,z,w,h,d,color,cut=.16){
    const key=[w,h,d,cut].join();
    if(!bevelCache.has(key)){
      const u=w/2,v=h/2,k=Math.min(u,v)*cut,shape=new T.Shape();
      shape.moveTo(-u+k,-v);
      for(const [a,b] of [[u-k,-v],[u,-v+k],[u,v-k],[u-k,v],[-u+k,v],[-u,v-k],[-u,-v+k],[-u+k,-v]])shape.lineTo(a,b);
      const b=Math.min(w,h,d)*.045;
      const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2});
      geo.translate(0,0,-d/2);geo.computeBoundingBox();
      const uv=geo.attributes.uv,xyz=geo.attributes.position,n=geo.attributes.normal;
      for(let i=0;i<uv.count;i++){
        const a=Math.abs(n.getZ(i))>.65?xyz.getX(i)/w:xyz.getZ(i)/d;
        const b=Math.abs(n.getY(i))>.65?xyz.getX(i)/w:xyz.getY(i)/h;
        uv.setXY(i,.5+a*.92,.5+b*.92);
      }
      bevelCache.set(key,geo);
    }
    return mesh(root,bevelCache.get(key),color,x,y,z,1,1,1);
  }
  function glove(root,left){
    const s=left?-1:1;
    const fore=group(root,s*.055,-.083,.125);fore.rotation.set(.51,s*.42,0);
    ball(fore,s*.025,-.05,.083,.081,.079,.206,cloth);
    for(let j=0;j<6;j++)ball(fore,0,-.011+j*.004,j*.018,.075,.064,.037,j===0?rubber:cloth).rotation.y=j*.06;
    body(fore,0,0,-.023,.122,.105,.06,leather,.55);
    body(fore,-.02,.052,-.023,.061,.012,.042,rubber);
    ball(root,0,0,0,.064,.079,.092,skin);
    ball(root,s*.032,.014,.013,.041,.06,.078,leather);
    const digits=[];
    for(let i=0;i<4;i++){
      const digit=group(root,-s*.029,.032-i*.026,-.058+i*.005,.24*s);
      digits.push(digit);
      ball(digit,0,0,0,.046,.017,.022,skin);
      ball(digit,s*.025,0,.014,.02,.016,.022,graphite);
    }
    const thumb=ball(root,-s*.021,.056,-.021,.025,.023,.074,leather);
    thumb.rotation.set(.39,s*.4,-s*.41);
    for(let i=0;i<9;i++){
      const a=i*.24-.9;
      box(root,s*.062,.02+Math.sin(a)*.047,.012+Math.cos(a)*.066,.003,.006,.002,stitch).rotation.x=-a;
    }
    for(let j=0;j<3;j++){
      ball(root,s*.057,.048-j*.027,-.013,.016,.014,.038,rubber).rotation.y=s*.22;
      box(fore,0,.048,.026+j*.011,.072,.004,.003,leather);
    }
    // Keep the fingers separate from the static sleeve and palm.
    for(const digit of digits)digit.removeFromParent();
    batch(root);
    for(const digit of digits)root.add(digit);
    return (open,pulse)=>{
      for(let j=0;j<4;j++){
        const finger=digits[j];
        finger.rotation.y=s*(.24+open*(.74-j*.089)-(j===0?.49:.13)*pulse);
        finger.position.z=-.058+j*.005-.021*open;
        finger.rotation.x=open*(j-1.5)*.143;
      }
    };
  }
  const grasp=glove(grip,false),reachHand=glove(support,true);
  // Dimensions and motion cues for the twelve wall models, in catalogue order.
  const standards=[
    [.27,.061,blue, .74,.86,.70,.015,1.3],
    [.57,.103,leather,1.18,1.51,-.27,-.013,.72],
    [.345,.07,tin,.89,1.12,.81,.035,1.06],
    [.375,.076,graphite,.88,.39,.43,.024,1.52],
    [.41,.079,cloth,.94,.44,.55,.017,1.33],
    [.55,.085,graphite,1.1,.66,.82,.033,1.2],
    [.342,.071,leather,.83,.36,-.27,.02,1.63],
    [.51,.088,blue,1.04,.54,.75,.011,1.31],
    [.61,.101,cloth,1.35,1.13,.67,.057,.82],
    [.636,.116,tin,1.27,1.39,.36,-.022,.81],
    [.596,.082,edge,1.11,.82,.93,.012,1.11],
    [.67,.108,leather,1.44,1.07,.54,.044,.87]
  ];
  const designs=[],lengths=[.29,.59,.42,.62,.51,.48,.39,.55,.254,.338,.411,.389,.602,.509,.483,.418,.532,.562];
  const enamelMap=tex(256,128,(g,w,h)=>{
    g.fillStyle='#452f31';g.fillRect(0,0,w,h);g.lineWidth=4;
    for(let i=-12;i<24;i++){
      g.strokeStyle=i%2?'#fff9d5':'#b7a197';
      g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16+36,64);g.lineTo(i*16,128);g.stroke();
    }
  });
  enamelMap.wrapS=T.RepeatWrapping;
  const mirrored=group(camera);let twin=null;
  function design(id){
    const root=group(pivot),shell=group(root),unit=group(root),cell=group(root),lens=group(root);
    const standard=standards[gear[id].wallIndex];
    const d=standard?.[0]??lengths[id],w=standard?.[1]??[.067,.112,.084,.084,.079,.138,.112,.126,.065,.072,.085,.092,.082,.131,.105,.126,.134,.125][id];
    const accent=new T.MeshBasicMaterial({color:gear[id].color});
    const panelColor=standard?.[2]??[blue,leather,graphite,cloth,edge,graphite,tin,graphite,edge,blue,cloth,tin,blue,leather,graphite,rubber,tin,blue][id];
    const half=w*.5;
    body(shell,0,-.031,-d*.31,w,.088,d*.66+.12,rubber,.43);
    body(shell,0,-.104,.038,.067,.144,.093,leather,.36).rotation.x=-.25;
    for(let j=0;j<6;j++)box(shell,0,-.066-j*.016,.048+j*.003,.071,.007,.094,rubber);
    body(unit,0,.014,-d*.35+.046,w+.003,.064,d*.7+.113,panelColor,.51);
    // Etched inventory and individual housings from the cinema workshop.
    const stamp=basic(tex(512,128,(g,w,h)=>{
      g.clearRect(0,0,w,h);g.fillStyle='#cac1a0';
      g.textAlign='center';g.font='bold 61px Consolas,monospace';
      g.fillText('R E X   •   '+String(id+1).padStart(2,'0'),w/2,85);
      g.globalCompositeOperation='destination-out';dust(g,w,h,2300)
    }),{transparent:true,opacity:.71,depthWrite:false});
    const label=panel(unit,-half-.005,.009,-.068,.098,.022,stamp);
    label.rotation.y=-pi/2;
    for(const side of [-1,1]){
      box(unit,side*(half-.009),.046,.02,.003,.002,.142,edge);
      box(unit,side*(half+.003),-.01,-d*.245,.002,.004,d*.54,rubber);
      box(shell,side*(half+.003),-.021,-d*.25,.003,.004,d*.49,blue);
      for(let j=0;j<4+id%3;j++){
        box(unit,side*(half+.003),.013,-d*.51+j*.013,.003,.021,.007,rubber).rotation.x=-.33;
      }
    }
    const arch=group(unit,0,.016,-d*.38);
    if(id===0||standard&&gear[id].family===0){
      body(arch,0,.03,.064,.039,.006,.122,blue,.52);
      for(let j=0;j<3;j++)box(arch,0,.034,.04+j*.011,.028,.001,.005,rubber);
      body(arch,0,.032,-.032,.045,.01,.056,edge,.72);
      body(arch,0,.037,-.032,.035,.005,.044,blue,.41);
      body(arch,0,.041,-.032,.015,.003,.038,tin);
    }else if(id===1||id===5){
      for(let i of [-1,1]){
        const rounding=drum(arch,i*w*.24,.016,-.015,w*.25,d*.56,blue);rounding.rotation.x=pi/2;
        for(let j=0;j<3;j++)drum(arch,i*w*.24,.016,.134-j*.061,w*.264,.011,j===1?tin:graphite).rotation.x=pi/2;
      }
      body(unit,0,.023,.064,w*.96,.063,.085,leather,.74);
    }else if(id===2||id===4){
      body(arch,0,.023,.012,w*.92,.038,d*.53,blue,.65);
      for(let j=0;j<8;j++)box(arch,0,.043,.083-j*.023,w*.54,.005,.008,graphite);
    }else if(id===3){
      for(let side of [-1,1])for(let j=0;j<3;j++){
        body(unit,side*half,.008,-.12-.05*j,.014,.056,.044,j===1?leather:cloth,.42);
      }
    }
    body(unit,0,.017,.107,w*.92,.055,.012,blue,.57);
    body(unit,0,.017,.114,w*.72,.042,.006,graphite,.66);
    for(const side of [-1,1])rivet(unit,side*w*.26,.003,.118);
    body(unit,0,.026,.118,w*.59,.02,.003,rubber);
    for(let j=-2;j<=2;j++)box(unit,j*.007,.026,.121,.003,.011,.002,j?blue:tin);
    for(let j=0;j<4;j++)box(unit,0,-.016-.006*j,.093,.049,.0018,.005,j===0?edge:graphite);
    for(const s of [-1,1]){
      for(let j=0;j<7;j++)box(unit,s*(half+.004),.012,.087-j*.009,.004,.047,.004,rubber).rotation.x=-.17;
      for(let j=0;j<3;j++)box(shell,s*(half+.002),-.027,-.014-j*.025,.005,.014,.015,j===2?accent:tin);
      for(const z of [.07,-.1,-d*.47]){
        const screw=drum(shell,s*(half+.002),-.045,z,.006,.008,edge);screw.rotation.z=pi/2;
      }
      body(unit,s*.023,.056,.075,.016,.031,.033,blue,.44);
      body(unit,s*.022,.055,.056,.018,.021,.022,graphite,.4);
      box(unit,s*.022,.065,.092,.01,.011,.001,rubber);
      box(unit,s*.022,.065,.093,.005,.006,.002,accent);
    }
    const glass=group(shell,0,.012,-d*.68);
    glass.rotation.x=pi/2;
    drum(glass,0,0,0,w*.39,d*.63,graphite);
    for(let j=0;j<(id?6:2);j++)drum(glass,0,-d*.27+j*.021,0,w*.47,.013,j===1?tin:rubber);
    box(unit,0,.064,-d*.66,.009,.029,.022,rubber);
    box(unit,0,.074,-d*.66,.004,.007,.024,accent);
    if(id!==0)for(let j=0;j<Math.ceil(d*13);j++)box(unit,0,.05,-j*.03,.049,.004,.012,graphite);
    if(id===1||id===3||id===5||standard&&gear[id].family>=2){
      body(shell,0,-.046,-d*.64,w*1.08,.072,.214,id===1?leather:cloth,.7);
      for(let j=0;j<9;j++)body(shell,0,-.043,-d*.64+.09-j*.022,w*1.11,.076,.006,graphite,.6);
    }
    if([2,3,4,7].includes(id)){
      const r=id===4?.049:id===2?.035:.041;
      const ring=mesh(unit,new T.TorusGeometry(r,.008,9,42),blue,0,.095,-.065,1,1,1);
      mesh(unit,new T.TorusGeometry(r-.005,.0015,6,42),edge,0,.095,-.06,1,1,1);
      mesh(unit,new T.CircleGeometry(r-.006,40),new T.MeshBasicMaterial({color:0x447777,opacity:.16,transparent:true,depthWrite:false}),0,.095,-.064,1,1,1);
      for(let side of [-1,1]){
        const pin=drum(unit,side*r,.095,-.075,.012,.031,graphite);pin.rotation.z=pi/2;
        for(let j=0;j<6;j++)drum(unit,side*(r+.004+j*.002),.095,-.075,.0125,.001,blue).rotation.z=pi/2;
      }
      body(unit,0,.059,-.065,.062,.013,.06,graphite);
      ball(unit,0,.093,-.06,.0028,.0028,.0028,flat('#ff4932'));
      if(id===4){for(let i=0;i<4;i++)mesh(unit,ring.geometry,i===1?tin:graphite,0,.095,-.075-i*.018,1,1,1)}
    }
    if([5,6,7,13,17].includes(id)){
      for(const s of [-1,1]){
        const coil=group(shell,s*w*.58,-.012,-.16);coil.rotation.z=pi/2;
        drum(coil,0,0,0,.09,.047,rubber);drum(coil,0,0,0,.078,.052,tin);drum(coil,0,0,0,.065,.055,graphite);
        for(let j=0;j<6;j++)drum(coil,.042*Math.cos(j*pi/3),0,.042*Math.sin(j*pi/3),.013,.058,accent);
      }
    }
    if(id===6||id===7){
      ball(lens,0,.088,-.17,.055,.052,.055,accent);
      for(let j=0;j<3;j++)mesh(lens,new T.TorusGeometry(.067,.006,7,28),tin,0,.088,-.18+j*.014,1,1,1);
    }
    body(cell,0,0,0,w*.8,.115,.072,graphite);
    for(let j=0;j<4;j++)body(cell,0,.03-j*.021,0,w*.82,.008,.075,j===0?accent:rubber);
    batch(shell);batch(unit);batch(cell);
    // Kinetic cinema emblems are distinct for each of the eight props.
    const emblem=group(root,-half-.009,.012,-d*.37, -pi/2);
    const charm=customTrim(root,id,w,d,accent,tin,edge,rubber);
    const radius=w*[.36,.41,.34,.52,.47,.43,.46,.5][id%8];
    const disk=drum(emblem,0,0,0,radius,.008,blue);disk.rotation.x=pi/2;
    mesh(emblem,new T.TorusGeometry(radius,.003,5,26),tin,0,0,.004,1,1,1);
    for(let j=0;j<id%8+3;j++){
      const a=j*tau/(id%8+3);
      const dot=box(emblem,Math.cos(a)*radius*.64,Math.sin(a)*radius*.64,.006,radius*.31,.004,.003,accent);
      dot.rotation.z=a;
    }
    batch(emblem);
    const motif=group(root);
    const enamel=new T.MeshBasicMaterial({color:0xffb34d});
    for(let side of [-1,1]){
      for(let n=0;n<3;n++){
        const q=box(motif,side*(half+.009),.005,-.006+n*.019,.008,.055,.007,enamel);
        q.rotation.x=-.4;
      }
      body(motif,side*half,.033,-d*.39,.012,.018,d*.32,tin,.22);
      for(let j=0;j<4;j++)box(motif,side*(half-.014),.053,-.12-j*.023,.014,.005,.009,enamel);
    }
    const silk=new T.MeshBasicMaterial({map:enamelMap,color:0xffba52});
    for(const k of [-1,1]){
      box(motif,k*(half+.008),-.037,-d*.23,.005,.03,d*.42,silk);
      box(motif,k*(half-.007),.05,-d*.29,.012,.005,d*.51,silk);
    }
    batch(motif);motif.visible=false;
    const inlays=[];
    for(let j=0;j<3;j++){
      const layer=group(motif);
      for(const k of [-1,1]){
        for(const s of [-1,1]){
          const stroke=box(layer,k*(half+.014),.009*s,-.046-j*.037,.008,.025,.01,j===0?flat(gold):j===1?flat(ice):flat(cream));
          stroke.rotation.x=s*.72;
        }
      }
      batch(layer);inlays.push(layer);
    }
    // Heat shines through the Guss vents without recolouring the level trim.
    let vents;
    if(id===26){
      const housing=group(root),metal=new T.MeshBasicMaterial({color:'#ff6b19'});
      for(const side of [-1,1])for(let j=0;j<8;j++){
        const z=-d*.67+j*.023;
        box(housing,side*(w*.54+.013),.034,z,.005,.039,.008,metal).rotation.x=-.33;
        box(housing,side*w*.54,.070,z,.017,.004,.009,metal);
      }
      batch(housing);
      const haze=glow(housing,-w*.69,.072,-d*.49,.41,.21,'#ff481b',.76);
      housing.visible=false;vents={housing,metal,haze};
    }
    const flash=glow(root,0,.02,-d,.52,.52,'#ffae4a',.93);
    const spark=glow(root,0,.02,-d,.26,.26,'#fff4cb',1);
    return {root,unit,cell,lens,flash,spark,accent,d,w,emblem,motif,inlays,enamel,silk,charm,vents};
  }
  let lastShot=0,impulse=0,roll=0,current=-1,swap=0,lastYaw=0,lastPitch=0,swayX=0,swayY=0,scope=0,run=0;
  const drink=group(camera),glassMat=new T.MeshPhongMaterial({color:0x176347,shininess:95});
  drum(drink,0,0,0,.042,.166,glassMat);ball(drink,0,.081,0,.042,.037,.042,glassMat);
  drum(drink,0,.131,0,.018,.089,glassMat);
  drum(drink,0,.174,0,.019,.006,brass);
  drum(drink,0,.178,0,.014,.003,flat('#170d09'));
  const stopper=drum(drink,0,.171,0,.023,.016,tin);
  const fizz=Array.from({length:9},()=>ball(drink,0,.15,0,.003,.003,.003,flat(cream)));
  drum(drink,0,.107,0,.019,.014,brass);
  drum(drink,0,0,0,.043,.079,cream);
  const badge=panel(drink,0,.002,.044,.072,.046,plaque('REX',cream));
  const spareHand=group(drink,-.036,-.047,.007);glove(spareHand,true);
  let sipAt=-10,blend=0,spring=0,revealAt=-10,boostAt=-10,inspecting=0,shotAt=-10;
  const seen=new Set();
  const smokeMat=new T.SpriteMaterial({map:fade('#dedbd3').map,transparent:true,depthWrite:false,opacity:0});
  const plume=new T.Sprite(smokeMat);rig.add(plume);
  // Signed arcs, lift and speed determine the individual animation curves.
  const profiles=[
    [.62,.014,1.26],[-.24,-.007,.76],[.45,.021,1.43],[.81,.035,1.22],
    [-.34,.045,.93],[.23,-.032,.73],[-.55,.049,.85],[.57,.06,.7],
    [.85,.032,1.38],[-.32,.042,.86],[.48,.016,1.45],[.94,.026,1.33],
    [.38,.024,.91],[.63,.035,.72],[-.21,.038,.84],[.7,.025,.86],
    [.36,.052,.64],[-.27,.051,.81]
  ];
  // Signed yaw, upward snap, roll on return and oscillation speed.
  // These only animate the prop. Camera aim and hit detection remain independent.
  const response=[
    [-.064,.06,.19,21],[.012,-.025,-.11,14],[.055,.024,-.13,38],[-.048,.011,.17,31],
    [.016,.023,-.15,17],[-.01,-.033,.08,12],[.084,.021,.16,16],[-.09,.051,.1,13],
    [.088,.028,-.18,39],[-.057,.046,.19,19],[.003,-.026,.09,42],[.067,.009,-.17,34],
    [-.008,.041,-.04,24],[.014,.032,.17,10],[-.072,.04,-.11,28],[.063,-.04,.15,12],
    [.047,.068,-.14,16],[-.07,-.022,-.19,15],[-.045,.084,.12,26],[.018,.027,-.08,13],
    [.059,.052,-.086,18],[-.022,.009,.065,37],[.067,.025,-.079,33],[-.024,.039,.071,25],
    [.036,-.012,-.062,41],[-.039,.027,.14,32],[.027,-.022,-.16,20],[-.041,.017,.12,15],
    [.006,.059,-.067,23],[-.047,.008,.082,17]
  ];
  const view=(m,t,k,aspect,dt,opts)=>{
    const a=m.item,p=m.player;
    const ease=1-Math.exp(-dt*12),still=opts.reduce;
    if(t<dt*1.1){impulse=roll=scope=run=blend=spring=0;lastShot=0}
    if(current!==a.id||t<dt*1.1){
      if(current>=0)designs[current].root.visible=false;
      current=a.id;swap=1;lastYaw=p.yaw;lastPitch=p.pitch;shotAt=-10;
      revealAt=seen.has(current)||t<.7?-10:t;seen.add(current);
      impulse=roll=0;
    }
    const v=designs[current]??=design(current);
    const dual=a.id===0&&a.plus;
    if(dual&&!twin){
      twin=v.root.clone(true);mirrored.add(twin);mirrored.add(grip.clone(true));
    }
    mirrored.visible=dual;support.visible=!dual;
    const job=m.pack?.item===a?m.pack:null,press=job?R.clamp((R.cycleTime-job.left)*3.7,0,1):0;
    rig.visible=press<1;if(!rig.visible)mirrored.visible=false;
    v.root.visible=true;v.accent.color.set(a.plus?R.tierColors[a.level]:gear[a.id].color);
    if(v.vents){
      const {housing,metal,haze}=v.vents,heat=a.heat||0;
      housing.visible=heat>0;
      metal.color.setRGB(.09+heat*.91,.01+heat*heat*.35,.006);
      haze.visible=heat>.34&&!still;
      haze.scale.set(.48*heat,.24*heat,1);
    }
    const standard=standards[gear[current].wallIndex];
    const [twist,lift,tempo]=standard?standard.slice(5):profiles[current];
    const raw=m.reload?R.clamp(1-m.reload/m.reloadDuration,0,1):0;
    const f=raw**gear[current].reloadPhase;
    v.motif.visible=a.plus;
    if(a.plus){
      v.enamel.color.set(R.tierColors[a.level]).multiplyScalar(still?1:.95+.2*Math.sin(t*3));
      v.silk.color.set(R.tierColors[a.level]);
      enamelMap.offset.x=still?0:(t*.13*a.level)%1;
    }
    const duplicate=dual&&twin.children[v.root.children.indexOf(v.motif)];
    if(duplicate)duplicate.visible=true;
    v.inlays.forEach((q,j)=>{
      q.visible=a.level>j;
      q.scale.y=still||a.level<3?1:1+.23*Math.sin(t*6-j);
      if(duplicate){
        const other=duplicate.children[v.motif.children.indexOf(q)];
        other.visible=q.visible;other.scale.y=q.scale.y;
      }
    });
    if(m.shots!==lastShot||m.focus||m.reload||m.inspection){revealAt=boostAt=-10;sipAt=-10}
    if(m.shots!==lastShot)shotAt=t;
    const age=(t-shotAt)*tempo;
    const follow=still?0:Math.sin(age*27)*Math.exp(-age*12);
    const puff=R.clamp(age/.48,0,1);
    plume.visible=!still&&puff<1;
    if(plume.visible){
      plume.position.set(.028*Math.sin(3*puff),.025+.154*puff,-v.d-.08*puff);
      plume.scale.setScalar(.043+.122*puff);smokeMat.opacity=(1-puff)*.24;
    }
    const smooth=x=>{x=R.clamp(x,0,1);return x*x*(3-2*x)};
    const path=(inAt,peak,hold,outAt)=>smooth((f-inAt)/(peak-inAt))*(1-smooth((f-hold)/(outAt-hold)));
    const tilt=path(0,.26,.69,1),draw=path(.14,.41,.48,.76);
    const arc=path(.19,.38,.48,.61),reach=path(.52,.63,.68,.81);
    const wind=path(.06,.29,.31,.52),windBack=path(.53,.67,.72,.96);
    const flutter=Math.sin(f*pi*6)*draw;
    const reveal=still?0:Math.sin(pi*R.clamp((t-revealAt)/.84,0,1));
    const upgrade=still?0:Math.sin(pi*R.clamp((t-boostAt)/1.15,0,1));
    const focusTime=m.inspection?t-m.inspection.start:0;
    const lookAt=m.inspection?smooth(focusTime/.43)*(1-smooth((focusTime-2.02)/.5)):0;
    inspecting=m.inspection?lookAt:0;
    const sip=R.clamp((t-sipAt)/1.24,0,1);
    const raise=smooth(sip/.35)*(1-smooth((sip-.62)/.38));
    drink.visible=sip>0&&sip<1;
    if(drink.visible){
      const pop=R.clamp((sip-.176)/.42,0,1);
      stopper.visible=pop<1;
      stopper.position.set(-.124*pop,.177+.21*Math.sin(pop*pi)-.17*pop,.04*pop);
      stopper.rotation.x=pop*9;
      fizz.forEach((q,i)=>{
        const u=(pop-i*.047)*1.93;q.visible=!still&&u>0&&u<1;
        if(q.visible)q.position.set(.046*Math.sin(i*2.39)*u,.17+.109*Math.sin(u*pi),.047*Math.cos(i*2.39)*u);
      });
      const sipBob=still?0:Math.sin(39*sip)*.009*raise;
      drink.position.set(-.21+raise*.096,-.53+raise*.446+sipBob,-.365+raise*.03);
      drink.rotation.set(.06+smooth(sip/.62)*raise*.95,-.12,-.59*raise);
    }
    // A short critically damped follow-through gives the heavy props more inertia.
    const weightFactor=standard?.[3]??[.79,1.28,.96,1.1,1.05,1.42,.95,1.27,.73,.98,.89,.91,1.15,1.44,1.01,1.16,1.32,1.2][current];
    const previous=blend;blend+=((m.running&&!still?1:0)-blend)*ease;
    spring+=(blend-previous)*.14;spring*=Math.exp(-dt*9);
    const drift=still?0:Math.sin(t*2.42)*.0035*weightFactor;
    swap=Math.max(0,swap-dt*4.7/weightFactor);
    scope+=((m.focus&&!m.reload&&!swap?1:0)-scope)*ease;
    run+=((m.running&&!m.focus&&!m.reload&&!still?1:0)-run)*ease;
    swayX+=(R.clamp(p.yaw-lastYaw,-.1,.1)-swayX)*ease;
    swayY+=(R.clamp(p.pitch-lastPitch,-.1,.1)-swayY)*ease;lastYaw=p.yaw;lastPitch=p.pitch;
    const bob=still?0:(1-scope*.8),stride=m.stride;
    if(m.shots!==lastShot){
      const weight=standard?.[4]??[.93,1.33,.43,.54,.72,1.46,.81,1.16,.55,1.05,.37,.5,.91,1.54,.65,1.31,1.38,.82][current];
      impulse=m.shots?weight:0;roll=(Math.random()-.5)*weight;lastShot=m.shots;
    }
    const rawKick=impulse*(still?.22:1)*(scope>.5?.65:1);
    const left=dual&&a.turn%2===0,kick=left?0:rawKick,scale=aspect<1?.76:1;
    impulse*=Math.exp(-dt*16*tempo);roll*=Math.exp(-dt*12*tempo);
    const focusY=(standard?[.092,.099,.132,.1,.119][gear[current].family]:dual?.156:current>=12?.183:[2,3,4,7,8,9,10,11].includes(current)?.119:.076)*scale;
    const settle=Math.sin(pi*R.clamp((f-.72)/.27,0,1));
    rig.scale.setScalar(scale);
    rig.position.set((.173*Math.min(aspect,1)-.034*tilt)*(1-scope)+bob*(.012*Math.sin(stride)-swayX*.31),
      -.177+(.157-focusY)*scope+.069*tilt-.014*settle-.28*swap*swap-.042*run+bob*(Math.sin(stride*2)*.007+swayY*.21+Math.sin(t*2.4)*.003),
      -.405-.042*scope+.077*kick-.056*tilt);
    rig.rotation.set(.088-.037*scope+.113*kick+.27*tilt-.48*swap-.14*run,.195*(1-scope)+.39*tilt+.39*run,-.043*(1-scope)+(still?0:roll*.094)+.88*tilt-.31*run+bob*Math.sin(stride)*.018);
    rig.position.y-=.29*raise+spring;
    rig.position.x+=.055*raise+drift+.018*arc;
    rig.rotation.z+=.16*raise-.115*settle+.051*arc+drift*2;
    rig.rotation.z+=tilt*(twist-.56)*.79+.04*flutter+follow*.06;
    rig.rotation.y+=twist*(wind*.21-windBack*.17);
    rig.position.y+=lift*tilt+follow*.013;
    rig.position.z-=.04*wind;
    const present=Math.max(reveal*.42,upgrade*.65,inspecting);
    if(present>0){
      const turn=1.37+(still?0:(.14+.045*twist)*Math.sin(focusTime*2.83*tempo));
      const zoom=scale*Math.min(1.18,aspect*1.06);
      rig.scale.setScalar(scale+(zoom-scale)*present);
      rig.position.lerp(new T.Vector3((v.d*.39-.035)*zoom,-.042,-.6-.1*v.d),present);
      rig.rotation.y+=(turn-rig.rotation.y)*present;
      rig.rotation.z+=(-.038+(still?0:.136*Math.sin(focusTime*2.53))-rig.rotation.z)*present;
      rig.rotation.x+=(.24+(still?0:(.19+lift)*Math.sin(focusTime*2.24))-rig.rotation.x)*present;
    }
    // Short, springy pulses for light props, a longer settling motion for heavy ones.
    const echo=still?0:Math.sin(age*19/weightFactor)*Math.exp(-age*7.3/weightFactor);
    rig.position.y+=echo*.012*weightFactor;
    rig.rotation.z+=echo*.037*twist;
    const [yaw,snap,twirl,frequency]=response[current];
    const side=(current===22||current===27)&&a.beat===2?-1:1;
    const swing=still?0:Math.sin(age*frequency)*Math.exp(-age*9)*(1-.6*scope);
    const force=kick*(1-.7*scope)*(a.special?1.27:1);
    rig.rotation.y+=yaw*side*(force+.68*swing);
    rig.rotation.x+=snap*force;
    rig.rotation.z+=twirl*swing*side;
    rig.position.x+=yaw*.22*swing;
    rig.rotation.x+=.06*settle-.12*arc;
    rig.rotation.y+=.08*run*Math.sin(stride)-.15*arc;
    rig.position.y-=press*.38;
    rig.rotation.z+=press*.6;
    const z=gear[current].family===0?.018:-.153;
    grip.position.set(.019,-.119,.069);support.position.set(-.058-.151*draw-.036*arc,-.106-.106*draw+.036*settle+.04*reach,z+.097*draw-.05*reach);
    support.rotation.set(-.35+.88*draw-.36*reach,-.31-.35*draw,.43+.43*draw+.14*arc);
    grip.rotation.z=0;
    // Different performances for the animated film, frost, mint and sound props.
    switch(current){
      case 0:support.position.x-=.036*wind;support.rotation.y+=.47*windBack;break;
      case 1:support.position.z+=.088*flutter;support.rotation.x-=.67*wind;break;
      case 2:support.position.y+=.054*windBack;support.rotation.z-=.77*reach;break;
      case 3:support.position.x+=Math.sin(f*tau)*.065*tilt;support.rotation.z+=tau*draw*.43;break;
      case 4:support.position.z-=.115*draw;support.rotation.y-=.88*reach;break;
      case 5:support.position.y+=.042*flutter;support.rotation.x+=.6*windBack;break;
      case 6:support.position.x-=.095*windBack;support.position.y+=.125*arc;break;
      case 7:support.position.x-=.068*wind;support.position.z+=.13*reach;support.rotation.z+=1.15*tilt;break;
      case 8:support.position.y+=.089*arc;support.rotation.z+=.88*reach;break;
      case 9:support.position.x-=.12*reach;rig.rotation.z-=.42*wind;break;
      case 10:support.rotation.y+=.73*flutter;support.position.z-=.08*reach;break;
      case 11:support.position.x-=.07*flutter;support.rotation.z-=.57*arc;break;
      case 12:support.position.z-=.16*arc;rig.rotation.x+=.15*reach;break;
      case 13:support.position.y+=.064*flutter;rig.rotation.z+=.155*flutter;break;
      case 14:support.rotation.z+=.8*wind;support.position.x-=.041*reach;break;
      case 15:rig.rotation.y-=.32*arc;support.position.y+=.112*reach;break;
      case 16:support.position.x-=.124*wind;support.position.y+=.17*reach;break;
      case 17:support.rotation.y-=1.04*arc;rig.rotation.z+=.37*windBack;break;
      // The wall props have individual gestures on top of the family pose.
      case 18:grip.rotation.z-=.34*wind;support.position.x+=.074*reach;rig.rotation.x+=.18*windBack;break;
      case 19:support.position.y-=.073*arc;support.position.z-=.085*windBack;rig.rotation.z-=.27*draw;break;
      case 20:rig.rotation.z+=.38*wind;support.position.y+=.091*reach;support.rotation.z-=.77*windBack;break;
      case 21:rig.position.x-=.054*wind;support.rotation.x+=.63*arc;support.position.x+=.058*windBack;break;
      case 22:support.position.z+=.056*flutter;support.rotation.y+=.83*reach;rig.rotation.y-=.23*windBack;break;
      case 23:rig.rotation.z-=.35*wind;support.position.x-=.082*arc;support.rotation.x-=.63*reach;break;
      case 24:rig.rotation.x-=.29*wind;support.position.y+=.092*arc;support.rotation.z-=.92*windBack;break;
      case 25:support.position.y+=.038*flutter;support.rotation.y+=.77*arc;rig.rotation.z+=.15*flutter;break;
      case 26:rig.position.y+=.042*wind;support.rotation.z-=1.18*tilt;support.position.z-=.136*windBack;break;
      case 27:rig.rotation.y+=.27*arc;support.position.x+=.064*flutter;support.rotation.x-=.65*reach;break;
      case 28:rig.rotation.x+=.24*wind;support.rotation.z-=.67*reach;support.position.z-=.104*settle;break;
      case 29:support.position.y+=.113*windBack;support.position.x-=.073*wind;rig.rotation.y+=.34*reach;break;
    }
    if(standard){
      const family=gear[current].family;
      const pulse=Math.sin(Math.min(pi,age*21))*Math.exp(-age*4);
      if(family===3){
        const slide=Math.sin(f*pi*4)*draw;
        support.position.z+=.072*slide+.086*pulse;
        support.rotation.x-=.57*wind+.35*slide;
        v.charm.position.z=.072*pulse;
        // Keep the fan in view above the sights during aimed fire.
        rig.rotation.x+=.068*pulse*(1-.64*scope)-.069*kick*scope;
        rig.position.y-=.022*scope*(kick+.62*pulse);
      }else if(family===4){
        support.position.x-=.085*arc;support.rotation.z+=.55*draw;
        rig.rotation.z-=.27*windBack;rig.position.y-=.035*wind;
      }else if(family===0){
        support.position.z+=.035*reach;support.rotation.y+=.49*windBack;
      }else{
        support.rotation.z+=(family===2?.67:-.5)*arc;
        support.position.z-=.08*reach;rig.rotation.y+=.036*follow;
      }
    }
    if(m.reload){
      const latch=path(.73,.81,.84,.96),empty=m.reloadEmpty?1:.34;
      support.position.z+=.054*empty*latch-.019*reach;
      support.rotation.y+=.33*twist*latch;grip.rotation.x=-.18*empty*draw;
      rig.rotation.x+=empty*latch*.065*weightFactor;
      rig.position.y-=.023*empty*draw;
    }else grip.rotation.x=0;
    support.position.y-=.1*inspecting;
    support.position.z-=v.d*.12*inspecting;
    grasp(.16*reveal+.19*tilt,kick);reachHand(.62*arc+.43*reach+.29*inspecting,kick*.32);
    v.emblem.visible=!standard;
    v.emblem.rotation.z=-(m.shots%18)*.37-tau*smooth(f)-kick*1.8+(current===3||current===7?t*.8:0);
    v.cell.position.set(support.position.x+.058,support.position.y-.014,support.position.z);
    v.cell.rotation.set(.4*windBack*twist,reach*twist,draw*(.48+twist*.47));v.unit.position.z=.041*kick+.024*Math.sin(pi*R.clamp((f-.78)/.22,0,1));
    v.unit.rotation.z=follow*.045*twist;v.unit.rotation.x=follow*.05;
    v.flash.material=fade(a.plus?boosted:'#ffae4a',.93);
    v.lens.rotation.z=.16*Math.sin(t*2+f*tau);
    v.spark.material=flareArt(current,a.level);
    const size=(still?.084:scope>.5?.129:.172)*(1+.055*a.level)*(a.special?1.13:1)*(1+.2*rawKick);
    v.spark.scale.set(size,size,1);
    v.flash.visible=!still&&kick>.12;v.spark.visible=kick>.13;
    if(v.flash.visible)v.flash.scale.set(.29+k*.16,.21+k*.18,1);
    v.charm.rotation.y=-(.11+present*1.39);
    if(current===10){
      v.charm.position.y=-.028*scope;
      v.charm.scale.x=1+.24*Math.sin(t*17)+.28*kick;
    }
    if(current===14)v.charm.rotation.y+=Math.sin(t*2.2)*.31+kick*.86;
    else if(current===12||current===17)v.charm.rotation.z=t*.85+f*tau;
    else if(current===16)v.charm.rotation.y=t*1.65+f*tau;
    else if(current>=8)v.charm.rotation.x=.078*Math.sin(t*3)+.32*draw+.4*kick;
    if(m.recovery||m.outro){
      const lower=m.recovery?Math.min((R.revivalTime-m.recovery)*3.2,m.recovery*2.1):m.outro*6;
      rig.position.y-=.5*smooth(lower);rig.rotation.z+=.31*smooth(lower);
    }
    if(dual){
      rig.position.x+=scope*.147+present*.223;rig.rotation.y+=scope*.15;
      rig.position.z-=present*.15;
      mirrored.position.copy(rig.position);mirrored.position.x*=-1;
      mirrored.position.z+=.072*(left?rawKick:-kick);
      mirrored.rotation.set(rig.rotation.x+(left?rawKick:-kick)*.108,-rig.rotation.y,-rig.rotation.z);
      mirrored.scale.copy(rig.scale);
      const twinGrip=mirrored.children[1];twinGrip.position.copy(grip.position);twinGrip.scale.x=-1;
      twin.children[1].position.z=left?rawKick*.038:0;
      twin.children[2].rotation.copy(v.cell.rotation);
      twin.children[2].position.copy(v.cell.position);twin.children[2].position.x*=-1;
      const twinFlash=twin.children[v.root.children.indexOf(v.flash)];
      twinFlash.visible=!still&&left&&rawKick>.35;twinFlash.material=v.flash.material;
      const twinSpark=twin.children[v.root.children.indexOf(v.spark)];
      twinSpark.material=v.spark.material;twinSpark.scale.copy(v.spark.scale);twinSpark.visible=left&&rawKick>.13;
    }
    camera.fov=70-12*scope+3*run;camera.updateProjectionMatrix();
    return left?twin.children[v.root.children.indexOf(v.flash)]:v.flash;
  };
  view.drink=(id,t)=>{
    glassMat.color.set(tones[id]);badge.material=plaque(['K','M','S','P','F'][id],cream, '',tones[id]);sipAt=t;
  };
  view.upgrade=t=>{boostAt=t};
  view.reset=()=>{seen.clear();lastShot=scope=run=roll=impulse=blend=spring=swayX=swayY=0;sipAt=shotAt=boostAt=revealAt=-10;current=-1;for(const d of designs)if(d)d.root.visible=false};
  const miniatures=new Map();
  view.preview=(id,press=false)=>{
    const key=(press?'press':'box')+id;
    if(miniatures.has(key))return miniatures.get(key);
    const source=designs[id]??=design(id);
    source.root.visible=id===current;
    const copy=source.root.clone(true);copy.visible=true;
    copy.traverse(o=>{if(o.isSprite)o.visible=false});
    copy.children[source.root.children.indexOf(source.motif)].visible=false;
    // The mascot on the turntable looks out into the room.
    copy.children[source.root.children.indexOf(source.charm.parent)].rotation.y=-pi/2;
    copy.children[1].position.z=0;copy.children[2].position.set(0,-.118,gear[id].family===0?.018:-.153);
    copy.children[2].rotation.z=0;
    const turntable=new T.Group();turntable.add(copy);
    copy.position.z=source.d*.4;turntable.scale.setScalar(1.82/(source.d+.19));
    miniatures.set(key,turntable);return turntable;
  };
  return view;
}

// Reuse the small apparitions and thrown snacks across waves.
// Reuse a small trail for each visible prop. Reset it when a pool slot changes owner.
function tail(obj,projectile,origin,t){
  let trail=obj.userData.trail;
  if(!projectile?.level){
    if(trail){trail.root.visible=false;trail.owner=null}
    return;
  }
  if(!trail){
    const root=group(obj.parent);
    trail=obj.userData.trail={root,dots:Array.from({length:6},(_,i)=>{
      const d=.88-i*.112;return glow(root,0,0,0,d,d,boosted,.93);
    })};
  }
  trail.root.visible=true;
  if(trail.owner!==projectile){
    trail.owner=projectile;
    for(const dot of trail.dots)dot.position.copy(origin||obj.position);
    trail.time=t;
  }
  const step=1-Math.exp(-67*(t-trail.time));trail.time=t;
  for(let i=trail.dots.length-1;i>=0;i--)
    trail.dots[i].position.lerp(i?trail.dots[i-1].position:obj.position,step);
}
function spectralCast(scene,origins){
  const cats=[],snacks=[],doubles=[];
  const catFace=basic(portraits[3],{transparent:true,alphaTest:.25});
  const ear=new T.ConeGeometry(.087,.16,5);
  function cat(){
    const root=group(scene),body=group(root),feet=[];
    shadow(root,0,.013,0,1.2,1);
    ball(body,0,.31,0,.214,.196,.351,'#676766');
    ball(body,0,.53,.24,.238,.214,.175,'#595959');
    for(const k of [-1,1]){
      mesh(body,ear,'#615853',.146*k,.696,.259,1,1,1).rotation.z=-k*.31;
      for(const j of [-1,1])feet.push(ball(root,k*.134,.138,j*.19,.072,.131,.088,'#817e73'));
    }
    panel(body,0,.534,.42,.558,.536,catFace);
    const tail=group(body,0,.29,-.235);
    ball(tail,0,.17,-.144,.05,.236,.049,'#787777').rotation.x=-.62;
    ball(tail,0,.402,-.244,.052,.114,.05,'#a49a96');
    glow(body,0,.37,-.16,1.72,1.53,'#74fcca',.48);
    return {root,body,feet,tail};
  }
  function spectre(){
    const a=actor(),pose={x:0,z:0,walk:0,id:2,type:1,inside:true,angle:0,stage:'walk',hit:0};
    scene.add(a.p);a.update(pose,0,false);
    const tint=basic(null,{color:0xa683ff,transparent:true,opacity:.23,depthWrite:false});
    a.p.traverse(o=>{
      if(o.isSprite)o.visible=false;
      if(!o.isMesh)return;
      if(o.material.map===undead)o.material=basic(undead,{color:0xcebaff,transparent:true,opacity:.87,depthWrite:false});
      else o.material=tint;
    });
    glow(a.p,0,1.16,0,2.1,2.65,'#ae75f6',.43);
    return {root:a.p,a,pose,tint};
  }
  return (m,t)=>{
    let count=0;
    for(const e of m.enemies)if(e.cat>0){
      const c=cats[count]??=cat();count++;
      c.root.visible=true;c.root.position.set(e.x,altitude(e),e.z);
      c.root.rotation.y=Math.atan2(m.player.x-e.x,m.player.z-e.z);
      c.body.position.y=.036*Math.cos(e.walk*2);
      c.tail.rotation.z=Math.sin(e.walk)*.51;
      c.feet.forEach((leg,i)=>leg.rotation.x=Math.sin(e.walk+(i===1||i===2?pi:0))*.52);
    }
    for(let i=count;i<cats.length;i++)cats[i].root.visible=false;
    for(let i=0;i<Math.max(snacks.length,m.burgers.length);i++){
      const b=m.burgers[i],q=snacks[i]??=burger(scene);q.visible=!!b;
      if(!b){tail(q);continue}
      const u=Math.min(1,b.age/.32);
      const top=height(b.fromZ,b.fromX,b.fromUpper)+1.36,ground=altitude(b)+.42;
      q.position.set(b.fromX+(b.x-b.fromX)*u,top+(ground-top)*u+Math.sin(u*pi)*.78+.056*Math.sin(t*7),b.fromZ+(b.z-b.fromZ)*u);
      const origin=origins.get(b);
      if(origin)q.position.lerp(origin,Math.max(0,1-3*u)**2);
      tail(q,u<1?b:null,origin,t);
      q.rotation.set(.18,u*tau+t,.078);q.scale.setScalar(1.28+.07*Math.cos(t*14));
    }
    for(let i=0;i<Math.max(doubles.length,m.ghosts.length);i++){
      const g=m.ghosts[i],q=doubles[i]??=spectre();q.root.visible=!!g;
      if(!g)continue;
      Object.assign(q.pose,{x:g.x,z:g.z,upper:g.upper,angle:g.angle,walk:g.age*2.2,stage:g.next-g.age>.53?'wind':'walk'});
      q.a.update(q.pose,t,false);
      q.root.position.y+=.13+.058*Math.sin(t*3);q.tint.opacity=.22+.045*Math.cos(t*5);
      q.root.scale.setScalar(Math.min(1,g.age*5,(g.ttl-g.age)*4));
    }
  };
}
// Sample the posed model after recoil. The two cameras share a field of view.
// Near cover shortens the line while preserving its exact screen-space origin.
function traceStart(local,end,cam){
  const depth=-end.clone().applyMatrix4(cam.matrixWorldInverse).z;
  if(depth<=cam.near||local.z>=0)return null;
  return local.clone().multiplyScalar(Math.min(1,.65*depth/-local.z)).applyMatrix4(cam.matrixWorld);
}
// One reusable pair of draws for the moving pellets and their short trails.
// The shot event owns the endpoints. This animation never applies damage.
class PelletFan{
  constructor(scene){
    const count=Math.max(...gear.map(g=>g.pellets));
    this.tips=new T.InstancedMesh(sphere,flat(cream),count);
    this.trails=new T.InstancedMesh(boxGeo,flat(gold),count);
    this.rims=new T.InstancedMesh(boxGeo,rim,count);
    for(const mesh of [this.tips,this.trails,this.rims]){
      mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
    }
    this.pose=new T.Object3D();
    this.paths=[];
  }
  clear(){
    this.paths.length=0;
    this.tips.visible=this.trails.visible=this.rims.visible=false;
  }
  launch(shot,local,cam){
    this.clear();
    this.boosted=shot.level>0;
    this.trails.material=flat(this.boosted?core:'#f6a852');
    for(const hit of shot.ends){
      const end=new T.Vector3(hit.x,hit.y,hit.z);
      const start=traceStart(local,end,cam);
      if(!start)continue;
      const length=start.distanceTo(end);
      this.paths.push({start,end,length,duration:Math.min(.12,.038+length*.005)});
    }
    this.age=0;
  }
  update(dt){
    if(!this.paths.length)return;
    this.age+=dt;
    const pose=this.pose;
    let count=0;
    for(const {start,end,length,duration} of this.paths){
      const u=this.age/duration;
      if(u>=1)continue;
      const initial=Math.min(.32,.58/length+.06);
      const head=Math.min(1,initial+(1.08-initial)*u),tail=u*.94;
      const size=Math.min(.019*length,.012*(1+head*length*.19));
      pose.position.lerpVectors(start,end,(tail+head)/2);
      pose.lookAt(end);
      pose.scale.set(size*.63,size*.63,(head-tail)*length);
      pose.updateMatrix();this.trails.setMatrixAt(count,pose.matrix);
      if(this.boosted){
        pose.scale.x=pose.scale.y=size*1.83;
        pose.updateMatrix();this.rims.setMatrixAt(count,pose.matrix);
      }
      pose.position.lerpVectors(start,end,head);
      pose.scale.setScalar(size);
      pose.updateMatrix();this.tips.setMatrixAt(count++,pose.matrix);
    }
    for(const mesh of [this.tips,this.trails,this.rims]){
      mesh.count=count;mesh.visible=count>0&&(mesh!==this.rims||this.boosted);
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
    }
    if(!count)this.paths.length=0;
  }
}
class Theater{
  constructor(canvas){
    const ren=this.renderer=new T.WebGLRenderer({canvas,antialias:!matchMedia('(pointer:coarse)').matches,alpha:false,powerPreference:'high-performance'});
    this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(70,1,.035,92);
    const cam=this.camera;cam.rotation.order='YXZ';this.scene.add(cam);
    const scene=this.scene;scene.background=new T.Color('#142636');scene.fog=new T.FogExp2('#182734',.054);
    this.sky=new T.HemisphereLight('#a2c3e4','#67676e',1.04);scene.add(this.sky);
    const moon=new T.DirectionalLight('#9fc3dc',1.08);moon.position.set(-6,11,4);scene.add(moon);
    this.lamp=new T.PointLight('#ffe0a6',11,12,1.53);scene.add(this.lamp);
    this.trapViews=[];this.phones=[];this.soda=[];this.bulbs=[];this.planks=[];this.doors=[];this.boxes=[];this.reels=[];this.fx=[];
    this.pendingShots=[];this.neons=[];this.steam=[];this.valley=[];this.marks=[];this.markIndex=0;
    this.halls=rooms.map((_,i)=>buildRoom(this,i));
    atmosphere(this,scene);
    ren.shadowMap.enabled=this.keyLight.castShadow;ren.shadowMap.type=T.PCFShadowMap;
    this.passages=[];
    for(const g of R.floor.corridors){
      const {dx,dz,width:w,length:l}=g,base=R.floor.floors[g.r],rise=R.floor.floors[g.to]-base;
      const p=group(scene,g.x+dx*l/2,base+rise/2,g.z+dz*l/2,g.face);
      const steps=rise?Math.ceil(Math.abs(rise)/.16):1;
      for(let i=0;i<steps;i++){
        const z=l*(.5-(i+.5)/steps),y=rise*((i+.5)/steps-.5);
        box(p,0,y-.13,z,w,.26,l/steps+.01,metal);
        if(rise)box(p,0,y+.006,z,w,.014,.047,brass);
      }
      const outside=R.floor.outdoor(g.r)||R.floor.outdoor(g.to);
      // Carry the slope up the passage without tipping its ends through the screen.
      const shell=group(p);shell.matrixAutoUpdate=false;shell.matrix.elements[9]=-rise/l;
      for(const k of [-1,1]){
        const side=group(shell,k*w/2,0,0);
        box(side,0,outside?.48:1.6,0,.13,outside?1:6.3,l+.04,metal);
        box(side,-k*.08,1.04,0,.08,.09,l,flat(outside?ice:'#d09155'));
      }
      if(!outside)box(shell,0,4.51,0,w+.12,.24,l,metal);
      this.passages.push({g,p});
    }
    this.actors=[];this.fallen=[];this.origins=new WeakMap();this.spectral=spectralCast(scene,this.origins);
    this.waveCircle=new T.TorusGeometry(1,.016,5,48);
    this.moonMark=group(scene);
    this.moonMark.visible=false;
    mesh(this.moonMark,new T.TorusGeometry(.235,.046,6,24,pi*1.32),flat('#74ffb8'),0,0,0,1,1,1).rotation.z=.86;
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      ball(this.moonMark,.39*Math.cos(a),.39*Math.sin(a),0,.072,.02,.02,flat(ice)).rotation.z=a+pi/3;
    }
    this.hands=new T.Scene();
    this.handCam=new T.PerspectiveCamera(70,1,.015,3);
    this.hands.add(this.handCam,new T.HemisphereLight('#c3ddff','#998370',1.75));
    const key=new T.DirectionalLight('#ffdfbd',2.22);key.position.set(-3,5,1);this.hands.add(key);
    const rimLight=new T.DirectionalLight('#93bfe5',2.4);rimLight.position.set(1.4,2,-3.2);this.hands.add(rimLight);
    this.flare=new T.PointLight('#ffac59',0,1.7,1);this.hands.add(this.flare);
    this.flare.position.set(.1,.034,-.78);
    this.prop=propModel(this.handCam);this.recoil=0;this.tick=0;this.quality=.92;
    this.loot=new Map();this.ver=-1;
    const flakes=new T.BufferGeometry(),arr=[];
    for(let i=0;i<1800;i++)arr.push(Math.random()*28-14,Math.random()*18,Math.random()*28-14);
    flakes.setAttribute('position',new T.Float32BufferAttribute(arr,3));
    const dustGeo=new T.BufferGeometry(),pts=[];
    for(let i=0;i<800;i++)pts.push(Math.random()*26-13,Math.random()*6-.5,Math.random()*26-13);
    dustGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    this.dust=new T.Points(dustGeo,new T.PointsMaterial({size:.016,transparent:true,opacity:.29,depthWrite:false,color:0xe9dbb6}));
    scene.add(this.dust);
    this.snow=new T.Points(flakes,new T.PointsMaterial({size:.046,color:0xc6efff}));scene.add(this.snow);
    this.resize();
  }
  resize(){
    this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix();
    const factor=Math.min(devicePixelRatio,1.6,Math.sqrt(1550000/(innerWidth*innerHeight)))*this.quality;
    this.renderer.setSize(innerWidth*factor,innerHeight*factor,false);
  }
  // The same short-lived shapes work on a hit and at the visible end of a miss.
  stamp(id,start,end,tint){
    const mark=group(this.scene);
    mark.position.copy(end).lerp(start,.016);
    mark.lookAt(start);
    const ink=flat(tint),stroke=(x,y,w,h,angle=0)=>{
      box(mark,x,y,0,w,h,.014,ink).rotation.z=angle;
    };
    if(id===0){
      for(const k of [-1,1])mesh(mark,this.waveCircle,ink,k*.045,0,0,.105,.105,.105);
    }else if(id===2){
      stroke(0,0,.24,.114,.42);
      for(let i=-1;i<=1;i++)stroke(.084*i,.07+.035*i,.03,.027,.42);
    }else if(id===3||id===7){
      for(const k of [-1,1]){
        stroke(k*.25,0,.019,.316);stroke(0,k*.15,.5,.018);
        if(id===3)for(let j=-2;j<=2;j++)stroke(j*.1,k*.2,.057,.031);
      }
    }else if(id===8){
      ball(mark,0,-.054,0,.105,.08,.03,ink);
      for(let j=0;j<4;j++)ball(mark,(j-1.5)*.076,.087-Math.abs(j-1.5)*.037,0,.031,.048,.022,ink);
    }else if(id===11){
      stroke(-.041,.077,.037,.196,-.55);stroke(.01,0,.21,.034,.21);stroke(.055,-.073,.037,.22,-.53);
    }else if(id===12){
      for(let j=0;j<4;j++)stroke(0,0,.026,j%2?.28:.59,j*pi/4);
    }else if(id===14){
      for(const k of [-1,1])for(let j=-1;j<=1;j++)stroke(k*.23,.066*j,.31,.017,k*j*.26);
    }
    this.fx.push({obj:mark,t:id===12?.32:.19,stamp:true});
  }
  impact(hit,time){
    const {x,y,z,surface}=hit,low=this.quality<.7||this.reduced;
    const [color,count]=({glass:[ice,4],plaster:['#d2bfa1',3],wood:['#b78057',3],metal:['#ffbd58',4]})[surface];
    const cap=low?12:36,index=this.markIndex%cap;
    this.markIndex=(index+1)%cap;
    const mark=this.marks[index]??=ball(this.scene,0,0,0,.04,.04,.04,flat('#281d1a'));
    mark.material=flat(surface==='glass'?'#c6fff8':'#281d1a');
    mark.position.set(x,y,z);mark.until=time+7;mark.visible=true;
    if(!low&&surface==='plaster'){
      const cloud=glow(this.scene,x,y,z,.43,.37,color,.46);
      this.fx.push({obj:cloud,t:.21});
    }
    for(let j=0;j<(low?1:count);j++){
      const a=j*2.4+index,sliver=surface==='glass'||surface==='wood';
      const chip=box(this.scene,x,y,z,.018,sliver?.076:.031,.013,flat(color));
      this.fx.push({obj:chip,t:.17+.021*j,vel:new T.Vector3(Math.cos(a)*.85,.48+.43*j,Math.sin(a)*.85)});
    }
  }
  launch(e,m,flash){
    const local=this.handCam.worldToLocal(flash.getWorldPosition(new T.Vector3()));
    this.camera.updateWorldMatrix(true,false);
    if(e.id===1||e.id===16){
      const q=(e.id===1?m.projectiles:m.burgers).find(o=>o.shot.serial===e.serial);
      if(q)this.origins.set(q,local.applyMatrix4(this.camera.matrixWorld));
      return;
    }
    for(const hit of e.ends)if(hit.surface)this.impact(hit,m.time);
    if(gear[e.id].pellets>1){
      this.fan??=new PelletFan(this.scene);
      this.fan.launch(e,local,this.camera);this.fan.update(0);
      return;
    }
    const laser=e.id===10,boxShot=gear[e.id].source==='box';
    const width=(laser?.024:e.id===3?.055:e.id===12?.033:boxShot?.015:.008)*(e.special?1.42:1);
    const tint=e.level?boosted:laser?'#99ff60':e.heat>.45?'#ff661c':boxShot||e.special?e.color:'#ffdfac';
    for(const hit of e.ends){
      const end=new T.Vector3(hit.x,hit.y,hit.z);
      const start=traceStart(local,end,this.camera);
      if(!start)continue;
      const line=box(this.scene,0,0,0,width,e.id===3?.009:width,start.distanceTo(end),flat(e.level?core:tint));
      if(e.level)box(line,0,0,0,3,3,1,rim);
      line.position.lerpVectors(start,end,.5);line.lookAt(end);
      this.fx.push({obj:line,t:laser?.052:e.id===12?.19:e.id===3?.146:.073});
      // Guests already have a hit marker. Keep the extra print on scenery only.
      if(!this.reduced&&e.special&&!e.target&&this.quality>=.7){
        const emblem=new T.Sprite(flareArt(e.id,e.level));
        emblem.position.copy(end).lerp(start,.02);
        emblem.scale.setScalar(Math.min(.62+e.level*.1,.075*line.scale.z));
        this.scene.add(emblem);this.fx.push({obj:emblem,t:.18});
      }
      if(boxShot&&!this.reduced){
        if([0,2,3,7,8,11,12,14].includes(e.id))this.stamp(e.id,start,end,tint);
        const count=this.quality<.7?0:e.swarm?9:e.id===4?6:e.id===2?3:e.id===8?4:0;
        for(let i=0;i<count;i++){
          const a=i*tau/count;
          const bit=box(this.scene,end.x,end.y,end.z,.042,e.id===4?.32:.092,.021,flat(tint));
          bit.rotation.z=a;
          this.fx.push({obj:bit,t:.32,vel:new T.Vector3(1.9*Math.cos(a),1.45+1.8*Math.sin(a),.48)});
        }
        if([5,6,7,9,14].includes(e.id)){
          const ring=mesh(this.scene,this.waveCircle,flat(tint),hit.x,hit.y,hit.z,1,1,1);
          ring.lookAt(start);this.fx.push({obj:ring,t:.45,radius:e.id===5?2.15:.65});
        }
      }
    }
  }
  event(e,m){
    if(e.type==='packReady'&&e.slot===m.slot)this.prop.upgrade(m.time);
    if(e.type==='buy'&&e.kind==='perk')this.prop.drink(e.id,m.time);
    if(e.type==='arrive'&&e.typeId===3&&!this.reduced){
      const q=e.source;
      // A temporary branching arc marks Ted's entry window.
      const y=altitude(q);
      let tip=new T.Vector3(q.x,y+.12,q.z);
      for(let i=0;i<8;i++){
        const next=new T.Vector3(q.x+.32*Math.sin(i*13.9),y+.69+i*.56,q.z+.32*Math.cos(i*13.9));
        const ray=box(this.scene,0,0,0,.047,.04,tip.distanceTo(next),flat('#fff0ab'));
        ray.position.lerpVectors(tip,next,.5);ray.lookAt(next);
        this.fx.push({obj:ray,t:.22+i*.017});tip=next;
      }
      for(let i=0;i<10;i++){
        const spark=box(this.scene,q.x,altitude(q)+.33,q.z,.044,.206,.044,flat(i%2?red:gold));
        this.fx.push({obj:spark,t:.63+i*.035,vel:new T.Vector3(Math.sin(i*2.4)*1.14,3+i*.32,Math.cos(i*2.4)*1.14)});
      }
    }
    if(e.type==='land'&&!this.reduced&&dist(m.player,e.source)<15){
      const q=e.source,y=altitude(q);
      for(const k of [-1,1]){
        const x=q.x+Math.sin(q.angle)*.42+Math.cos(q.angle)*k*.15;
        const z=q.z+Math.cos(q.angle)*.42-Math.sin(q.angle)*k*.15;
        const ember=glow(this.scene,x,y+.08,z,.58,.28,'#ff7a32',.82);
        this.fx.push({obj:ember,t:.25});
      }
    }
    if(e.type==='pulse'){
      const tint=e.level?boosted:gear[e.id].color;
      if(e.explosion){
        const y=altitude(e)+1;
        this.fx.push({obj:glow(this.scene,e.x,y,e.z,4.6,4.6,boosted,.92),t:.33});
        for(let i=0;i<(this.reduced?3:12);i++){
          const a=i*2.4,bit=box(this.scene,e.x,y,e.z,.048,.12,.048,flat(i%3?boosted:core));
          this.fx.push({obj:bit,t:.38,vel:new T.Vector3(4*Math.cos(a),3-i%6,4*Math.sin(a))});
        }
      }
      if(e.id===1){
        const pop=glow(this.scene,e.x,e.y,e.z,2.5,2.5,e.level?boosted:'#ffbd43',.92);
        this.fx.push({obj:pop,t:.32});
        for(let i=0;i<(this.reduced?4:19);i++){
          const a=i*2.4;
          const bit=ball(this.scene,e.x,e.y,e.z,.105,.14,.105,flat(i%2?cream:'#ff9e28'));
          this.fx.push({obj:bit,t:.54,vel:new T.Vector3(3*Math.cos(a),1.9+i%4,3*Math.sin(a))});
        }
      }
      for(let i=0;i<2;i++){
        const ring=mesh(this.scene,this.waveCircle,flat(tint),e.x,(e.y??altitude(e)+.27)+.34*i,e.z,1,1,1);
        ring.rotation.x=pi/2;this.fx.push({obj:ring,t:.49,radius:e.radius*(1-.17*i)});
      }
    }else if(e.type==='arc'){
      const from=new T.Vector3(e.source.x,altitude(e.source)+1.22,e.source.z);
      const to=new T.Vector3(e.target.x,altitude(e.target)+1.28,e.target.z);
      if(e.id===22){
        // A broken line between the contacts distinguishes Transit from a fan of straight arcs.
        let tip=from;
        for(let j=1;j<=5;j++){
          const q=from.clone().lerp(to,j/5);
          if(j<5)q.y+=j%2?.16:-.12;
          const spark=box(this.scene,0,0,0,.031,.031,tip.distanceTo(q),flat(e.level?core:ice));
          if(e.level)box(spark,0,0,0,2.6,2.6,1,rim);
          spark.position.lerpVectors(tip,q,.5);spark.lookAt(q);
          this.fx.push({obj:spark,t:.19});tip=q;
        }
        return;
      }
      const line=box(this.scene,0,0,0,.031,.031,from.distanceTo(to),flat(e.level?core:gear[e.id].color));
      if(e.level)box(line,0,0,0,2.5,2.5,1,rim);
      line.position.lerpVectors(from,to,.5);line.lookAt(to);
      this.fx.push({obj:line,t:.157});
    }else if(e.type==='shot'){
      this.recoil=[.81,.49,.66,1.06,1.22,.86,.68][gear[e.id].family];
      this.kickColor=e.level?boosted:e.color;
      if(e.level&&(e.id===14||e.id===17)){
        const at=e.id===17?m.ghosts.find(g=>g.shot.serial===e.serial):m.magicPoint(e.target,7);
        if(at){
          const ring=mesh(this.scene,this.waveCircle,flat(boosted),at.x,altitude(at)+.42,at.z,1,1,1);
          ring.rotation.x=pi/2;this.fx.push({obj:ring,t:.49,radius:1.5});
        }
      }
      if(e.target&&!this.reduced){
        const q=e.target,y=altitude(q)+(q.crawl?.64:q.type===3?.8:e.crit?1.82:1.27);
        const spark=glow(this.scene,q.x,y,q.z,e.crit?1.03:.64,.63,this.kickColor,.84);
        this.fx.push({obj:spark,t:.174});
        for(let i=0;i<(this.quality<.7?1:e.crit?6:3);i++){
          const angle=tau*i/6+m.shots;
          const chip=box(this.scene,q.x,y,q.z,.023,.069,.019,flat(i%2?cream:this.kickColor));
          this.fx.push({obj:chip,t:.21+i*.017,vel:new T.Vector3(Math.cos(angle)*1.67,.44+i*.45,Math.sin(angle)*1.67)});
        }
      }
      if(e.id!==15&&e.id!==17)this.pendingShots.push({match:m,shot:e});
    }else if(e.type==='down'){
      let slot=this.fallen.find(q=>!q.enemy);
      if(!slot&&this.fallen.length<4){
        slot=actor();this.scene.add(slot.p);this.fallen.push(slot);
      }
      if(slot){slot.enemy=e.enemy;slot.start=m.time}
      for(let i=0;i<6;i++){
        const a=Math.random()*tau,b=e.enemy;
        const strip=box(this.scene,b.x,altitude(b)+(b.crawl?.51:1.24),b.z,.087,.19,.025,flat(i%3?'#d78c45':'#1c1c21'));
        this.fx.push({obj:strip,t:.54+Math.random()*.22,vel:new T.Vector3(Math.cos(a)*2,Math.random()*3,Math.sin(a)*2)})
      }
    }
  }
  update(m,dt,t,opts){
    const p=m.player,cam=this.camera;this.reduced=opts.reduce;
    if(this.match!==m){
      this.recoil=0;this.ver=-1;this.match=m;this.prop.reset();
      this.fan?.clear();
      for(const q of this.fallen){q.enemy=null;q.p.visible=false}
      for(const q of this.fx)q.obj.removeFromParent();this.fx=[];
      for(const g of this.loot.values())g.removeFromParent();this.loot.clear()
    }
    const changed=this.ver!==m.version;
    this.marks.forEach((mark,i)=>{
      if(changed||mark.until<=m.time||i>=12&&(this.quality<.7||opts.reduce))mark.visible=false;
    });
    if(changed){
      for(const gate of this.doors){
        const {door,sign,lamp}=gate,open=m.pass(door);
        sign.visible=!open;
        if(this.ver<0||!open)gate.lift=open?1:0;
        gate.open=open;
        const lock=m.access(door);
        if(!open)sign.material=plaque(lock?(door.lock==='return'?'Rückweg':'Kein Strom'):rooms[door.to],lock?red:gold,lock?'GESPERRT':(R.costs[door.to]||'GRATIS')+'   /   ÖFFNEN');
        lamp.material=flat(open?ice:lock?red:gold)
      }
      for(const {p,g} of this.passages)p.visible=m.pass(g);
      for(const {g,s} of this.reels)g.visible=!m.reels.has(s.id);
      this.lever.rotation.x=m.power?2.5:.42;
      this.sky.intensity=m.power?1.46:.88;
      this.ver=m.version;
    }
    for(const gate of this.doors){
      const {bars,open}=gate;
      if(open)gate.lift=opts.reduce?1:Math.min(1,gate.lift+dt*3.6);
      bars.visible=gate.lift<1;
      bars.position.y=3.5*gate.lift;bars.scale.y=Math.max(.001,1-gate.lift);
    }
    for(let i=0;i<rooms.length;i++)this.halls[i].visible=m.open.has(i)&&dist(p,center(i))<48;
    this.animatePress(m,t,dt,opts);
    fixtures(this,m,t,opts);updateMachines(this,m,t,opts);
    for(const box of this.boxes){
      const {s,g,lid,prize}=box;
      if(box.display&&(!m.offer||s.r!==m.boxRoom)){box.display.removeFromParent();box.display=null}
      const leaving=m.departure?.room===s.r,age=leaving?t-m.departure.start:0;
      g.visible=m.boxRoom===s.r||leaving;if(!g.visible)continue;
      const {light,sparks,ted}=box,show=!!m.offer&&!leaving;
      box.heading.visible=!leaving&&!show;ted.visible=leaving;
      const lift=R.clamp((age-1.52)/.98,0,1);
      g.position.y=height(s.z,s.x)-R.floor.floors[s.r]+(opts.reduce?0:lift*lift*3.8);
      g.scale.setScalar(1-lift*.97);
      if(leaving){
        const rise=Math.min(1,age*3);
        ted.position.set(0,1.04+rise*.91,.215);
        ted.scale.setScalar(rise);
        ted.rotation.z=opts.reduce?0:.24*Math.sin(age*7);
        ted.rotation.y=opts.reduce?0:lift*tau;
      }
      lid.rotation.x+=(((show||leaving)?-1.27:0)-lid.rotation.x)*(1-Math.exp(-dt*9));
      prize.visible=show;light.visible=show||leaving;sparks.visible=light.visible&&!opts.reduce;
      if(light.visible){
        light.scale.set(3.4,opts.reduce?2:2.2+.47*Math.sin(t*5),1);
        if(sparks.visible)sparks.children.forEach((spark,i)=>{
          const f=(t*.71+i*.283)%1,theta=i*2.4+f*2;
          spark.position.set(Math.sin(theta)*(.94-.47*f),1.42*f,.54*Math.cos(theta));
          spark.scale.y=.119*(1-f);
        });
      }
      if(show){
        const spinning=m.offer.wait>0,age=3-Math.max(0,m.offer.wait);
        const id=spinning?m.offer.pool[Math.floor(10*age-1.28*age*age)%m.offer.pool.length]:m.offer.id;
        if(!box.display||box.item!==id){
          box.display?.removeFromParent();box.display=this.prop.preview(id);box.item=id;g.add(box.display);
        }
        const rise=R.clamp(age*2.2,0,1);
        box.display.position.set(0,1.08+.64*rise+(opts.reduce?0:.075*Math.sin(t*3)),.18);
        box.display.rotation.set(.06,pi/2+(opts.reduce?0:Math.sin(t*1.5)*.33+(1-rise)*pi),0);
        prize.position.y=2.36;prize.scale.set(1.96,.44,1);
        prize.material=plaque(spinning?'?  ?  ?':gear[id].name,spinning?ice:gear[id].color);
      }
    }
    for(const {reel} of this.reels)reel.rotation.y=t*.72;
    for(const car of this.valley){
      car.position.set(opts.reduce?3:((t*.072)%1-.5)*55,-2.2,0);
      car.rotation.z=opts.reduce?0:Math.sin(t*1.42)*.041;
    }
    this.neons.forEach((sign,i)=>{
      const blink=!opts.reduce&&Math.sin(t*2.27+i*4)>.965;
      sign.material.color.setScalar(blink?.51+.24*Math.cos(t*35):1);
    });
    this.drift.visible=!opts.reduce&&m.room===7;
    if(this.drift.visible){
      const snow=this.drift.geometry.attributes.position;
      for(let i=0;i<snow.count;i++)snow.setY(i,3.51-(i*1.71+t*(.83+i%5*.11))%3.48);
      snow.needsUpdate=true;
    }
    for(const steam of this.steam){
      steam.visible=!opts.reduce&&this.quality>.6;
      steam.children.forEach((bit,i)=>{
        const u=(t*.42+i/7)%1;
        bit.position.set(.42*Math.sin(i*4.7+u*3),2.27*u,.23*Math.cos(i*3.2));
        bit.scale.setScalar((.38+u)*Math.sin(u*pi)*1.62);
      });
    }
    this.planks.forEach((q,i)=>q.children.forEach((b,j)=>b.visible=j<m.boards[i]));
    this.car.position.y=m.boarding>0?0:Math.min(9,Math.max(0,m.exfil||9)*1.5);
    this.snow.visible=R.floor.outdoor(m.room)&&!opts.reduce;
    const near=center(m.room);
    this.snow.position.set(near.x,altitude(p)-1-(t*.8)%7,near.z);
    this.lightRoom(m,t,near,opts);
    if(this.halls[4].visible)this.project(m,t,opts);
    this.dust.position.set(near.x+Math.sin(t*.34),altitude(p)+Math.sin(t*.51)*.34,near.z);
    this.dust.rotation.y=t*.016;
    for(let i=0;i<this.bulbs.length;i++){
      const pulse=opts.reduce||m.power?1:Math.sin(t*3.75+i*5.1)>.94?.34+Math.abs(Math.sin(t*31))*.53:.86;
      const warm=m.power?R.clamp((t-(m.powerAt??-10)-(i===4?0:.86))/.38,0,1):0;
      this.bulbs[i].scale.set((8+6*warm)*pulse*this.blackout,4+3*warm,1);
    }
    this.dust.visible=!opts.reduce&&!R.floor.outdoor(m.room);
    this.lamp.position.set(p.x,altitude(p)+2,p.z);
    this.lamp.intensity=(m.power?8:5.6)*this.blackout+(opts.reduce?0:17*this.recoil+.33*Math.sin(t*16));
    this.recoil=Math.max(0,this.recoil-dt*6);
    const bounce=opts.reduce?0:Math.sin(m.stride*2)*.032;
    cam.position.set(p.x,altitude(p)+1.56+bounce,p.z);
    cam.rotation.set(p.pitch+(opts.reduce?0:this.recoil*.016),-p.yaw,0,'YXZ');
    // Rescue and closing shot move the camera without moving the player.
    const smooth=v=>{v=R.clamp(v,0,1);return v*v*(3-2*v)};
    const age=R.revivalTime-m.recovery;
    const down=m.recovery?smooth(age/.53)*smooth(m.recovery/.81):0;
    const curtain=smooth(m.outro||0),won=m.status==='escaped';
    if(down||curtain){
      cam.position.y-=down*(opts.reduce?.63:1.15)+curtain*(won?-.88:1.28);
      cam.rotation.x=cam.rotation.x*(1-Math.max(down,curtain))+.19*down+curtain*(won?.24:.08);
      if(!opts.reduce){
        cam.rotation.z=down*(.159+.016*Math.sin(age*8))+curtain*(won?0:.59);
        cam.rotation.y+=curtain*(won?-.72:.43);
      }
    }
    const flash=this.prop(m,t,this.recoil,cam.aspect,dt,opts);
    this.flare.color.set(this.kickColor||'#ffba76');
    this.flare.intensity=opts.reduce?0:this.recoil*4.2;
    this.handCam.aspect=cam.aspect;cam.fov=this.handCam.fov;
    cam.updateProjectionMatrix();this.handCam.updateProjectionMatrix();
    if(!m.recovery)this.fan?.update(dt);
    for(const q of this.pendingShots){
      if(q.match===m&&q.shot.id===m.item.id)this.launch(q.shot,m,flash);
    }
    this.pendingShots.length=0;
    while(this.actors.length<m.enemies.length){const a=actor();this.actors.push(a);this.scene.add(a.p)}
    this.actors.forEach((a,i)=>{
      const e=m.enemies[i];if(e&&!(e.cat>0)&&dist(p,e)<36)a.update(e,t,m.effects.freeze>0||e.slow>0||m.projected(e),0,opts.reduce||this.quality<.7);else a.p.visible=false;
    });
    this.corn??=[];
    for(let i=0;i<Math.max(this.corn.length,m.projectiles.length);i++){
      const q=m.projectiles[i];
      if(!this.corn[i]){
        const root=group(this.scene);
        ball(root,0,0,0,.126,.15,.12,flat('#ffc348'));
        for(let k=0;k<6;k++)ball(root,.096*Math.sin(k),.1*Math.cos(k),.059*k,.068,.058,.062,flat(k%2?'#fff0b6':'#ff9028'));
        glow(root,0,0,0,1.2,1.2,'#ffb349',.7);
        this.corn.push(root);
      }
      const obj=this.corn[i];obj.visible=!!q;
      if(q){
        obj.position.set(q.x,q.y,q.z);
        const start=this.origins.get(q);
        if(start)obj.position.lerp(start,Math.max(0,1-q.d/1.62)**2);
        obj.rotation.set(0,Math.atan2(-q.dx,-q.dz),q.d*2);
        tail(obj,q,start,t);
      }else tail(obj);
    }
    this.moonMark.visible=!!m.lure;
    if(m.lure){
      const {x,z}=m.lure;
      this.moonMark.position.set(x,altitude(m.lure)+1.43,z);
      this.moonMark.lookAt(cam.position);
      if(!opts.reduce)this.moonMark.rotateZ(.21*Math.sin(t*5));
    }
    this.spectral(m,t);
    for(const q of this.fallen){
      const age=t-q.start;
      if(!q.enemy||age>1.26){q.enemy=null;q.p.visible=false;continue}
      q.update(q.enemy,t,false,age+.001);
    }
    for(const [d,g] of this.loot)if(!m.pickups.includes(d)){g.removeFromParent();this.loot.delete(d)}
    for(const d of m.pickups){
      if(!this.loot.has(d)){
        const a=group(this.scene,d.x,1,d.z);this.loot.set(d,a);
        const can=drum(a,0,0,0,.175,.46,flat('#61d99d'));can.rotation.z=.22;
        glow(a,0,0,0,1.8,1.8,'#27ff88',.79);panel(a,0,.48,0,1.9,.46,plaque(R.drops[d.kind],ice));
      }
      const q=this.loot.get(d);q.position.y=altitude(d)+.73+Math.sin(t*4)*.09;q.rotation.y=Math.atan2(p.x-d.x,p.z-d.z);
    }
    const budget=this.quality<.7||opts.reduce?64:144;
    if(this.fx.length>budget)for(const q of this.fx.splice(0,this.fx.length-budget))q.obj.removeFromParent();
    for(const a of this.fx){
      // Every short tracer must survive its first render, even on slower devices.
      if(m.recovery)continue;
      if(a.drawn)a.t-=dt;else a.drawn=true;
      if(a.stamp)a.obj.scale.setScalar(Math.min(1.15,Math.max(.01,a.t*10)));
      if(a.obj.isSprite)a.obj.scale.multiplyScalar(Math.exp(-dt*8));
      if(a.radius)a.obj.scale.setScalar(a.radius*(1-Math.max(0,a.t/.49)**2));
      if(a.vel){a.obj.position.addScaledVector(a.vel,dt);a.vel.y-=10*dt;a.obj.rotation.x+=dt*8;a.obj.rotation.y+=dt*4}
      if(a.t<=0)a.obj.removeFromParent()
    }
    this.fx=this.fx.filter(a=>a.t>0);
    this.renderer.render(this.scene,cam);
    this.renderer.autoClear=false;this.renderer.clearDepth();
    if(down<.9&&curtain<.25)this.renderer.render(this.hands,this.handCam);
    this.renderer.autoClear=true;
    if(++this.tick%110===0){
      const old=this.quality;
      if(this.average>.038)this.quality=Math.max(.52,old-.14);
      else if(this.average<.02)this.quality=Math.min(1,old+.08);
      if(old!==this.quality){
        this.resize();
        this.renderer.shadowMap.enabled=this.keyLight.castShadow&&this.quality>.66;
      }
    }
    this.average=(this.average||.016)*.96+dt*.04;
  }
}
R.Theater=Theater;
})();
