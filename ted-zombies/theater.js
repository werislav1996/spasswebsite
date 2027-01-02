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
  if(r===1)return aged('#927359',3,4);
  if(r===3||r===5)return aged(r===3?'#80786a':'#667277',1,4);
  if(r===6||r===11||r===12||r===10){
    const material=paving(r===6?'terrazzo':r===11?'tile':r===10?'felt':'lino').clone();
    material.map=material.map.clone();
    material.map.wrapS=material.map.wrapT=T.RepeatWrapping;
    material.map.repeat.setScalar(r===11?6:4);material.map.needsUpdate=true;
    material.color.set(r===6?'#cfc1a5':r===10?'#af8883':'#9caba2');
    return material
  }
  return aged(r===4?'#b7877c':'#c5b59d',2,5);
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
    const age=m.power?t-(m.powerAt??-10):-1;
    const frame=m.power?Math.floor(age*12):-1;
    if(frame===last)return;last=frame;beam.visible=lens.visible=age>=3;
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
    }else if(age>=4&&age<5&&!m.song){
      g.fillStyle='#443b35';g.fillRect(0,0,896,308);
      g.strokeStyle='#e8d7b2';g.lineWidth=3;
      g.beginPath();g.arc(448,154,138,0,tau);g.stroke();
      type(g,'REX',448,127,244,92,cream);type(g,'1957   •   START',448,203,212,28,cream);
      if(!opts.reduce)for(let i=0;i<9;i++)g.fillRect((frame*17+i*83)%896,0,1,308);
    }else if(age>=0&&age<4){
      g.fillStyle='#25242a';g.fillRect(0,0,896,308);
      type(g,'REX',448,149,360,78,'#ae9a7b');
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
    // A shadow crosses the film very rarely. Never interrupt announcements.
    if(!opts.reduce&&age>62&&age%113>64&&age%113<64.32&&!world.speaking&&
       !m.song&&!m.onAir&&!m.boarding&&!m.exfil&&!m.canCall()&&!m.traps[1].left){
      g.save();g.translate(389,291);g.fillStyle='#111923ba';g.beginPath();
      g.moveTo(-97,0);g.lineTo(-101,-163);g.lineTo(-41,-115);g.lineTo(39,-115);
      g.lineTo(101,-163);g.lineTo(97,0);g.fill();g.restore()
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
  key.castShadow=world.autoShadows;key.shadow.mapSize.set(512,512);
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
  const cold=new T.Color();
  world.lightRoom=(m,t,near,opts,blend)=>{
    const floor=blend.mix(R.floor.floors[blend.a],R.floor.floors[blend.b]),hall=blend.weight(4),outdoor=blend.outside;
    const power=m.power?ease((t-(m.powerAt??-10)-1)/.8):0;
    const hunt=m.hounds&&!m.countdown,age=t-(m.weather?.start??-10);
    const flash=opts.reduce||!m.weather?.storm?0:Math.exp(-age*4.5);
    const brownout=opts.reduce||!m.weather||m.weather.storm||age>1?1:1-.61*Math.sin(age*pi);
    const mist=hunt?R.clamp((t-m.roundAt)/1.44,0,1):0;
    scene.fog.density=(.047-.016*outdoor)+mist*(opts.reduce?.014:.04);
    scene.fog.color.set(hunt?'#502329':'#182734').lerp(cold.set('#385365'),hunt?0:outdoor);
    horizon.position.set(m.player.x,altitude(m.player)+1.56,m.player.z);
    horizon.material.color.set(hunt?'#bf6261':'#859fb4').lerp(cold.set('#ffffff'),hunt?0:outdoor);
    scene.background.set('#1c334c').multiply(horizon.material.color);
    world.sky.intensity=(.83+.49*power)*brownout+flash*1.05;
    const pulse=opts.reduce?1:1+(1-outdoor)*(1-power)*(-.13+.1*Math.sin(t*3)+.03*Math.sin(t*11));
    key.color.set('#ffce90').lerp(cold.set('#c4dbff'),hall*power).lerp(cold.set('#b1d7fb'),outdoor);if(hunt)key.color.set('#ff7140');
    key.position.set(near.x-1.35+(opts.reduce?0:.7*Math.sin(t*.46)), floor+(3.69+hall*2.71),near.z-.6);
    key.target.position.set(near.x+.94,floor,near.z+2);
    key.intensity=(29+power*12+hall*(17+5*power)-outdoor*(7+12*power))*pulse*brownout;
    fill.position.set(near.x+4.96,floor+2.9,near.z-5.38);
    fill.color.set(flash>.24?'#a4daff':hunt?'#f53212':m.power?'#89b9ff':'#7895c4');
    fill.intensity=(10+7*power)*brownout+flash*97;
    world.blackout=brownout;
    for(let i=0;i<fog.length;i++){
      const f=fog[i],x=near.x+Math.sin(i*9.4)*5.81+Math.cos(t*.23+i)*.76,z=near.z+Math.cos(i*3.93)*6.02;
      f.visible=!opts.reduce&&dist(m.player,{x,z})>2;
      f.position.set(x,height(z,x)+.24+.12*Math.cos(i+t*.45),z);f.scale.set(6.1+mist,1.15+mist*1.55,1);
    }
    material.color.set(hunt?'#ff9f6e':'#b9d5fc');
    material.opacity=hunt?.41:.185+.095*outdoor;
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
  if(r===3){
    // The projectionist's repair station occupies the existing bench footprint.
    const work=props.find(o=>o.r===r&&o.kind==='bench');
    const desk=group(p,work.x-c.x,1.06,work.z-c.z);
    box(desk,0,.01,0,work.w-.12,.02,work.d-.08,'#284843');
    const machine=group(desk,-.41,0,0,-.29);
    box(machine,0,.13,0,1.32,.26,.71,metal);
    box(machine,0,.5,0,.98,.67,.57,'#648482');
    for(const s of [-1,1]){
      const spool=group(machine,s*.46,1.08,.16);
      spool.rotation.x=pi/2;
      drum(spool,0,0,0,.39,.09,brass);
      drum(spool,0,0,0,.31,.11,metal);
      drum(spool,0,0,0,.084,.19,brass);
      for(let j=0;j<5;j++){
        const a=j*tau/5;
        drum(spool,Math.sin(a)*.206,0,Math.cos(a)*.206,.068,.12,'#939e98');
      }
    }
    const lens=group(machine,.6,.44,0);
    lens.rotation.z=pi/2;drum(lens,0,0,0,.18,.34,metal);
    drum(lens,0,-.179,0,.113,.026,flat(ice));
    for(let j=0;j<4;j++)box(machine,-.23,.41+j*.068,.29,.32,.025,.014,metal);
    box(desk,1.07,.12,0,1.14,.23,.52,'#942e23');
    box(desk,1.07,.25,0,1.19,.07,.56,metal);
    box(desk,1.07,.11,.27,.24,.09,.03,brass);
    // Cold task lighting set apart from the warm industrial ceiling strips.
    for(const x of [-1.4,1.4])drum(desk,x,3.29,0,.024,1.26,metal);
    box(desk,0,2.69,0,3.47,.19,.5,metal);
    box(desk,0,2.57,0,3.28,.064,.44,flat(ice));
    glow(desk,0,2.47,0,4,1.56,ice,.39);
    panel(desk,0,3.13,.01,3.41,.73,plaque('Werkstatt',ice,'REX   •   35 MM'));
  }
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
    world.drift=new T.Points(flakes,new T.PointsMaterial({size:.036,color:'#def5ff',transparent:true,depthWrite:false}));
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
    // Clocked-in cards, the late shift rota and a lit coffee urn. Keep the
    // window, doors and floor entirely clear for the horde and players.
    const board=group(lockers,-2.15,1.56,.28);
    box(board,0,0,0,1.91,1.54,.075,brass);
    box(board,0,0,.04,1.84,1.47,.027,'#613b2b');
    panel(board,0,.51,.07,1.63,.37,plaque('Nachtschicht',cream));
    for(let i=-2;i<=2;i++){
      const u=i*.32,h=-.12+i%2*.064;
      const card=group(board,u,h,.08);card.rotation.z=i*.042;
      box(card,0,0,0,.27,.73,.03,i===1?'#ba6441':'#e1cd9e');
      for(let j=0;j<5;j++)box(card,0,.18-j*.103,.02,.18,.023,.01,metal);
      ball(card,0,.315,.036,.032,.032,.03,brass);
    }
    const clock=group(lockers,3.02,3.36,.12);
    clock.rotation.x=pi/2;
    drum(clock,0,0,0,.56,.12,metal);drum(clock,0,.06,0,.49,.04,flat('#ecc98f'));
    for(let i=0;i<12;i++)box(clock,Math.cos(i*pi/6)*.42,.106,Math.sin(i*pi/6)*.42,.04,.03,.04,metal);
    box(clock,0,.109,-.188,.039,.037,.39,metal);
    box(clock,-.114,.11,.077,.29,.037,.042,metal).rotation.y=.59;
    const counter=props.find(o=>o.r===r&&o.kind==='bench');
    const cafe=group(p,counter.x-c.x,1.06,counter.z-c.z,counter.angle);
    box(cafe,.28,.53,-.18,1.02,1.06,.82,'#903528');
    box(cafe,.28,.43,.235,.84,.65,.04,metal);
    box(cafe,.28,.75,.288,.86,.069,.109,brass);
    panel(cafe,.28,.91,.246,.86,.213,plaque('Kaffee',cream));
    for(const s of [-1,1])drum(cafe,.28+s*.21,.25,.39,.119,.21,'#ebddc2');
    for(let i=0;i<3;i++)drum(cafe,-.71,.164+i*.21,.01,.248,.211,metal);
    box(cafe,0,2.24,.04,2.55,.13,.41,brass);
    for(const s of [-1,1])drum(cafe,s*1.07,3.06,0,.025,1.62,metal);
    box(cafe,0,2.15,.06,2.44,.05,.33,flat(cream));
    glow(cafe,0,2.05,.09,3,1.42,gold,.43);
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

// REX_PASSAGE_STYLES — one assembly per undirected edge. Local -Z leads to "to".
const passageStyles=[
  ['7/6','Vorschau','oak'],['6/3','Personal','service'],['3/4','Bühne','felt'],
  ['7/8','Windfang','glass'],['8/5','Antrieb','plant'],['5/4','Brandschutz','fire'],
  ['7/4','Saal I','velvet'],['4/1','Bildwerfer','booth'],['1/0','Dachluke','frost'],
  ['1/2','Bergbahn','glass'],['0/3','Aussentreppe','frost'],['2/5','Seilführung','plant'],
  ['6/9','Anlieferung','service'],['9/3','Zufahrt','roller'],['9/10','Saal II','oak'],
  ['10/0','Fluchtweg','escape'],['8/11','WC','glass'],['11/12','Personal','tile'],['12/5','Betrieb','fire']
];
const ease=v=>{v=R.clamp(v,0,1);return v*v*(3-2*v)};
function seeded(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function painted(key,w,h,draw,options={}){
  if(!mats.has(key))mats.set(key,new T.MeshPhongMaterial({map:tex(w,h,draw),shininess:8,...options}));
  return mats.get(key);
}
function paving(kind){
  if(kind==='wood')return aged('#ab7045',3);
  if(kind==='concrete')return aged('#92968e');
  return painted('rex.'+kind,512,512,(a,w,h)=>{
    const rnd=seeded(1957);
    a.fillStyle={carpet:'#752534',tile:'#a5aaa0',metal:'#47545a',felt:'#44252c',velvet:'#78172a',terrazzo:'#b5ab96',lino:'#66766c'}[kind];a.fillRect(0,0,w,h);
    if(kind==='terrazzo'||kind==='lino'){
      a.strokeStyle='#382f264d';a.strokeRect(0,0,w,h);
      for(let j=0;j<4600;j++){
        a.fillStyle=kind==='lino'?'#cbccb412':['#533f3a70','#f6efd79a','#7a7064ac'][j%3];
        a.fillRect(rnd()*w,rnd()*h,kind==='lino'?18:2+4*rnd(),1+4*rnd());
      }
    }else if(kind==='tile'||kind==='metal'){
      const n=kind==='tile'?64:16;
      a.strokeStyle=kind==='tile'?'#555e59':'#20282b';a.lineWidth=2;
      for(let x=0;x<w;x+=n)for(let y=0;y<h;y+=n){
        if(kind==='tile'){a.strokeRect(x,y,n,n);a.fillStyle=rnd()<.1?'#394a4766':'#edd8be29';a.fillRect(x+1,y+1,n-2,n-2)}
        else{a.fillStyle='#15252a';a.fillRect(x,y,9,11);a.fillStyle='#aeb8b4';a.fillRect(x,y+11,10,2)}
      }
    }else if(kind==='carpet'){
      for(let i=0;i<2;i++){
        for(const [x,n] of [[6,2],[15,4],[38,2],[45,1]]){a.fillStyle='#c49255';a.fillRect(x,0,n,h)}
        for(let y=0;y<h;y+=32){
          a.save();a.translate(28,y+16);a.rotate(pi/4);a.fillStyle='#d5ab68';a.fillRect(-4,-4,8,8);a.restore()
        }
        a.translate(w,0);a.scale(-1,1);
      }
      for(let i=0;i<20000;i++){
        a.fillStyle='#dfa66b18';a.fillRect(256+145*(rnd()+rnd()-1),rnd()*512,2+rnd()*6,1+rnd()*3)
      }
    }else{
      a.translate(256,256);a.rotate(pi/4);
      for(let x=-384;x<=384;x+=64)for(let y=-384;y<=384;y+=64){
        const grad=a.createRadialGradient(x+29,y+24,1,x+32,y+32,47);
        grad.addColorStop(0,'#ff92712b');grad.addColorStop(.7,'#27091518');grad.addColorStop(1,'#13090b97');
        a.fillStyle=grad;a.fillRect(x,y,64,64);a.strokeStyle='#e9b08267';a.setLineDash([2,3]);a.strokeRect(x+1,y+1,62,62);
        a.fillStyle='#180c10';a.beginPath();a.arc(x,y,3.5,0,tau);a.fill();
      }
    }
    for(let i=0;i<33000;i++){a.fillStyle=i%2?'#fff2':'#0002';a.fillRect(rnd()*w,rnd()*h,1.55,1)}
  });
}
function tube(p,points,r,color){
  const line=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  return mesh(p,new T.TubeGeometry(line,points.length*3,r,7,false),color,0,0,0,1,1,1)
}
function deck(p,x,y,z,w,d,material){
  const q=panel(p,x,y,z,w,d,material);q.rotation.x=-pi/2;return q
}
function mountFrame(p,g,h,style,front){
  const w=g.width,timber=['oak','velvet','booth','felt'].includes(style),trim=timber?'#562f24':metal;
  for(const k of [-1,1]){
    box(p,k*(w/2+.073),1.74,0,.22,3.52,.35,trim);
    box(p,k*(w/2+.048),1.74,.188,.042,3.48,.025,brass);
    box(p,k*(w/2+.074),.16,.024,.248,.32,.374,brass);
    for(const y of [.62,2.86])drum(p,k*(w/2-.012),y,.106,.046,.28,brass);
  }
  box(p,0,3.74,0,w+.37,.58,.38,trim);
  box(p,0,3.48,.199,w+.34,.034,.035,brass);
  if(!R.floor.outdoor(g.r))box(p,0,(4+h)/2,-.073,w+.1,h-4,.19,wallTex(timber?'#68302e':''));
  const title=g.i===6&&front?'I   •   KINOSAAL':rooms[g.to];
  panel(p,0,3.755,.202,Math.min(w-.08,2.67),.422,plaque(title,cream,passageStyles[g.i][1],timber?'#361d20':'#1d3030'));
  for(const k of [-1,1]){
    box(p,k*(w/2-.17),3.77,.215,.09,.31,.085,flat(style==='escape'?'#8fd7a4':cream));
    glow(p,k*(w/2-.17),3.77,.274,.78,.86,style==='escape'?ice:gold,.33)
  }
}
// REX_DOOR_HARDWARE — the two viewpoints share one latch, clock and pair of leaves.
function doorHardware(p,g,style){
  const root=group(p),leaves=[],w=g.width/2;
  const glass=style==='glass',soft=style==='velvet',roll=style==='roller';
  for(const k of [-1,1]){
    const wing=group(root,k*w),leaf=group(wing,-k*w/2);
    const wood=['velvet','oak','booth'].includes(style);
    const color=wood?'#562f24':style==='fire'?'#663530':style==='service'?'#546961':'#38464a';
    box(leaf,0,1.73,0,w-.012,3.46,.134,color);
    if(style==='frost'||style==='fire'||style==='escape'||style==='plant'){
      for(const y of [.417,1.792,3.02]){
        box(leaf,k*(w/2-.196),y,.09,.398,.124,.053,metal);
        for(const j of [0,1])drum(leaf,k*(w/2-.11-j*.203),y,.131,.033,.024,brass).rotation.x=pi/2
      }
      box(leaf,-k*(w/2-.054),1.734,.097,.059,3.369,.071,style==='frost'?'#a8bdbf':'#141b1b');
      if(style==='fire')panel(leaf,0,2.937,.109,w*.623,.271,plaque('Brandschutz',cream,'Tür schliessen','#572a26'));
      if(style==='escape')panel(leaf,0,2.915,.109,w*.658,.31,plaque('Ausgang',cream,'','#284840'));
      if(style==='plant')for(let j=0;j<5;j++)box(leaf,0,2.75-j*.083,.11,w*.63,.036,.029,metal);
    }
    if(roll){
      for(let j=0;j<18;j++)box(leaf,0,.1+j*.19,.078,w,.164,.04,j%3?metal:'#455054');
    }else{
      const mat=soft?paving('velvet'):glass?frosted():style==='felt'?paving('felt'):wood?aged('#8b513a',3):aged(color);
      for(const f of [-1,1]){
        const face=group(leaf,0,0,.072*f,f<0?pi:0);
        panel(face,0,1.865,.009,w-.21,2.91,mat);
        for(const x of [-1,1])box(face,x*(w/2-.093),1.85,.022,.028,3,.022,wood?brass:metal);
        for(const y of [.36,3.34])box(face,0,y,.021,w-.155,.039,.029,brass);
        if(glass||style==='service'||style==='tile'){
          const width=glass?w-.19:w*.25;
          if(!glass)panel(face,0,2.44,.036,width,1.11,frosted());
          for(const x of [-1,1])box(face,x*width/2,2.44,.044,.048,1.18,.03,metal);
          for(const y of [1.87,3.01])box(face,0,y,.041,width,.046,.037,metal)
        }
        if(soft){
          for(let j=0;j<3;j++)box(face,0,.41+j*.044,.023,w-.23,.012,.02,brass);
          const x=-k*f*(w/2-.29);
          tube(face,[[x,1.04,.05],[x,1.17,.19],[x,1.66,.19],[x,1.79,.05]],.043,brass);
          for(const y of [1.04,1.79])drum(face,x,y,.052,.093,.068,brass).rotation.x=pi/2;
        }else box(face,0,1.24,.089,w*.78,.083,.114,brass);
        box(face,0,.196,.012,w-.07,.29,.022,wood?brass:metal);
      }
    }
    batch(wing);leaves.push({wing,k})
  }
  const catches=[];
  for(const k of [-1,1]){
    const latch=group(p,k*(w+.022),1.057,.196);
    box(latch,0,0,0,.127,.268,.095,metal);
    const pin=box(latch,0,0,.064,.166,.053,.052,brass);
    const tab=ball(latch,0,.084,.064,.025,.026,.019,flat(red));
    catches.push({pin,tab,k})
  }
  const safety=group(p,0,R.floor.floors[g.to]-R.floor.floors[g.r],-g.length,pi);
  box(safety,0,1.12,.051,g.width,.116,.091,brass);
  box(safety,0,1.21,.12,.371,.31,.109,metal);
  panel(safety,0,1.193,.184,1.2,.32,plaque('Verriegelt',cream,g.lock==='power'?'Kein Strom':'Rückweg'));
  const indicator=group(root),bolt=box(indicator,0,1.08,.19,.61,.083,.135,brass);
  const sign=panel(indicator,0,2.32,.147,Math.min(1.66,w*1.23),.448,plaque('REX'));
  const lamp=ball(indicator,0,2.02,.152,.047,.047,.048,flat(red));
  return {root,g,leaves,catches,safety,indicator,bolt,sign,lamp,roll,style};
}
function frosted(){
  return painted('rex.glass',256,384,(a,w,h)=>{
    const q=a.createLinearGradient(0,0,57,h);
    for(const [s,c] of [[0,'#9cb5b5'],[.45,'#526e7c'],[.64,'#243847'],[1,'#768589']])q.addColorStop(s,c);
    a.fillStyle=q;a.fillRect(0,0,w,h);
    for(let i=0;i<3;i++){a.fillStyle='#ffcc803b';a.fillRect(27+i*91,65+i*18,9,166)}
    a.strokeStyle='#ecfaff44';a.lineWidth=32;a.strokeRect(0,0,w,h);dust(a,w,h,6600)
  },{shininess:62});
}
function buildPassage(world,g){
  const f=R.floor,{i,width:w,length:l}=g,base=f.floors[g.r],rise=f.floors[g.to]-base;
  const [pair,,style]=passageStyles[i];
  if(pair!==g.r+'/'+g.to)throw Error('Rex passage '+i);
  const p=group(world.scene,g.x,base,g.z,g.face),fixed=group(p);
  const slope=group(fixed);slope.matrixAutoUpdate=false;slope.matrix.elements[9]=-rise/l;
  const outside=f.outdoor(g.r)&&f.outdoor(g.to),wood=['oak','velvet','booth','felt'].includes(style);
  const finish=wood?'#562f24':metal;
  const end=R.gates[2*i+1];
  mountFrame(fixed,g,g.r===4?7:5,style,true);
  mountFrame(group(fixed,0,rise,-l,pi),end,g.to===4?7:5,style,false);
  const n=rise?Math.ceil(Math.abs(rise)/.16):2;
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,z=-l*t,y=rise*t,d=l/n,kind=f.treadAt(g,t);
    box(fixed,0,y-.224,z,w+.09,.44,d+.003,finish);
    deck(fixed,0,y,z,w,d+.002,paving(kind));
    if(rise){
      const edge=z+Math.sign(rise)*(d/2-.026);
      box(fixed,0,y+.005,edge,w,.016,.043,i===7?brass:'#818681');
      for(const k of [-1,1])if(j%2===0)box(fixed,k*(w/2-.28),y+.011,edge,.18,.014,.038,flat(i===15?'#88bb98':'#ffca81'))
    }
  }
  for(const z of [-.08,-l+.08])box(slope,0,.013,z,w,.025,.093,brass);
  box(slope,0,-1.77,-l/2,w+.23,2.98,l+.02,metal);
  for(const k of [-1,1]){
    const side=group(slope,k*(w/2+.1),0,-l/2,-k*pi/2);
    const lining=i===6?paving('felt'):i===7?aged('#835043',3):wood?wallTex('#68302e'):aged('#596263');
    box(side,0,1.78,0,l+.04,4.6,.2,lining);
    box(side,0,.54,.114,l,1.08,.055,finish);
    for(const y of [.12,1.09,3.43])box(side,0,y,.153,l,.044,.032,wood?brass:'#899491');
    if(rise){
      box(side,0,1,.275,l,.077,.086,i===10?'#d5e1df':brass);
      for(let j=0;j<=3;j++){
        const x=(j/3-.5)*(l-.44);
        box(side,x,.892,.206,.055,.21,.151,metal);box(side,x,.886,.135,.14,.24,.05,brass);
      }
    }
    if(i===7||i===6){
      for(let j=0;j<3;j++){
        const x=(j-1)*l*.29;
        box(side,x,2.22,.14,.086,2.28,.086,brass);
        if(i===7){
          drum(side,x,2.19,.21,.29,.055,brass).rotation.x=pi/2;
          for(let b=0;b<5;b++)drum(side,x+.169*Math.sin(tau*b/5),2.19+.169*Math.cos(tau*b/5),.246,.062,.017,metal).rotation.x=pi/2;
        }
        box(side,x,.42,.155,.254,.157,.065,brass);
        box(side,x,.417,.198,.205,.099,.026,flat(cream));glow(side,x,.44,.27,.78,.86,gold,.35)
      }
    }
    passageDetail(side,fixed,slope,g,k);
  }
  if(!outside){
    box(slope,0,3.91,-l/2,w+.35,.34,l+.06,finish);
    for(const k of [-1,1])box(slope,k*w*.37,3.716,-l/2,.064,.065,l,brass)
  }
  box(slope,0,3.64,-l/2,1.04,.22,.35,metal);
  box(slope,0,3.506,-l/2,.89,.055,.284,flat(i===15?'#90e1ad':cream));
  const light=glow(p,0,rise/2+3.4,-l/2,3,1.53,[3,8,10,16].includes(i)?'#bfe4ff':gold,.42);
  if(i===6){
    deck(fixed,0,.032,2.62,5.62,5.24,paving('carpet'));
    deck(fixed,0,.032,-l-2.94,4.16,5.88,paving('carpet'));
  }
  if(i===0)deck(fixed,0,.027,1.05,3.36,2.1,paving('carpet'));
  if(i===2||i===5||i===14)deck(fixed,0,rise+.021,-l-.49,w-.17,.98,paving(i===14?'felt':'carpet'));
  if(i===12){
    box(fixed,0,3.92,-l-.514,w+.38,.153,1.26,metal);
    for(const k of [-1,1])box(fixed,k*(w/2+.057),3.654,-l-.35,.082,.079,.994,brass).rotation.x=.46
  }
  batch(fixed);
  const door=doorHardware(p,g,style);
  if(i===8){
    const seeds=seeded(907),flakes=new T.BufferGeometry();
    const xyz=Array.from({length:47},()=>[(seeds()-.5)*(w-.35),seeds()*1.12+.039,seeds()*.53]).flat();
    flakes.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    door.flurry=new T.Points(flakes,new T.PointsMaterial({color:'#e8f2f9',size:.038,transparent:true,depthWrite:false}));
    p.add(door.flurry)
  }
  world.doors.push(door);return {p,g,light,door};
}
function schedule(kind){
  if(mats.has(kind))return mats.get(kind);
  const rail=kind==='Fahrplan',torn=kind==='Matinée';
  const art=basic(tex(384,528,(a,w,h)=>{
    a.fillStyle='#ddc9a0';a.fillRect(0,0,w,h);
    a.strokeStyle='#622f25';a.lineWidth=5;a.strokeRect(12,12,w-24,h-24);
    type(a,rail?'SEILBAHN':'R E X',192,59,330,65,'#813c2d');
    type(a,rail?'WINTER   1957 / 58':torn?'SAAL II   •   MATINÉE':'DIESE WOCHE',192,109,320,26,'#303e39');
    if(rail){
      for(let j=0;j<7;j++){
        a.fillStyle='#834634';a.fillRect(31,144+j*44,320,2);
        type(a,(8+j*2)+'.15     REX   –   TAL',192,166+j*44,308,25,'#253934')
      }
    }else{
      a.fillStyle='#30504c';a.fillRect(32,142,320,184);
      a.fillStyle='#d2aa67';a.beginPath();a.arc(257,201,39,0,tau);a.fill();
      a.fillStyle='#141b24';a.beginPath();a.moveTo(32,286);a.lineTo(156,172);a.lineTo(206,246);a.lineTo(264,191);a.lineTo(352,274);a.lineTo(352,326);a.lineTo(32,326);a.fill();
      type(a,torn?'NEUN LEBEN':'DER LETZTE ZUG',192,362,327,38,'#792f26');
      type(a,torn?'Ted spielt alle Rollen':'Mit Lara, Diana & Martin',192,409,312,23,'#323531');
    }
    type(a,rail?'KEINE TALFAHRT BEI STURM':'Fr. 1.50   •   Ted gratis',192,473,321,24,'#773326');
    dust(a,w,h,9000);
    if(torn){a.globalCompositeOperation='destination-out';a.beginPath();a.moveTo(384,311);a.lineTo(290,392);a.lineTo(311,405);a.lineTo(163,528);a.lineTo(384,528);a.fill()}
  }),{alphaTest:.41});
  mats.set(kind,art);return art
}
function passageDetail(side,fixed,slope,g,k){
  const {i,length:l,width:w}=g,toward=k*(l/2-.42);
  const label=(text,sub='',x=0,y=2.05,width=1.19)=>panel(side,x,y,.222,width,.322,plaque(text,cream,sub));
  const pipe=(y,reach=l,col=metal)=>{
    box(side,0,y,.199,reach,.107,.115,col);
    for(const x of [-.36,.36])box(side,x*l,y,.192,.081,.182,.166,brass)
  };
  const poster=kind=>{
    box(side,0,2.19,.155,1.16,1.62,.098,brass);
    panel(side,0,2.19,.21,1.074,1.52,schedule(kind));
    box(side,0,3.046,.217,1.16,.073,.21,metal);
    box(side,0,3.002,.252,1.025,.037,.114,flat(cream));
    glow(side,0,2.871,.29,1.53,1.38,gold,.36)
  };
  const glass=()=>{
    const map=painted('alpine',640,320,(a,W,H)=>{
      const grad=a.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#384f67');grad.addColorStop(.7,'#c8dde1');grad.addColorStop(1,'#6c8596');
      a.fillStyle=grad;a.fillRect(0,0,W,H);
      for(let j=0;j<3;j++){
        a.fillStyle=['#879dac','#51677b','#283e50'][j];
        a.beginPath();a.moveTo(0,H);
        for(let x=0;x<=W;x++)a.lineTo(x,154+j*63+57*Math.sin(x*.021+j)+19*Math.sin(x*.049)+6*Math.sin(x*.24));
        a.lineTo(W,H);a.fill()
      }
      a.strokeStyle='#16232f';a.lineWidth=4;a.beginPath();a.moveTo(0,21);a.lineTo(640,133);a.stroke();
      a.fillStyle='#16232f';a.fillRect(363,84,6,42);a.fillRect(325,123,82,51);a.fillStyle='#f6d399';
      for(let j=0;j<3;j++)a.fillRect(332+25*j,129,19,19);
      a.strokeStyle='#e4f4ff55';a.lineWidth=35;a.strokeRect(0,0,W,H);
      a.fillStyle='#ffd99323';for(let j=0;j<3;j++)a.fillRect(42+j*177,17,17,232);
      dust(a,W,H,3600)
    },{shininess:74,emissive:'#18212a'});
    panel(side,0,2.267,.137,l-.32,2.051,map);
    for(let n=-1;n<2;n++)box(side,n*(l/2-.16),2.267,.17,.062,2.111,.082,metal);
    for(const y of [1.23,3.29])box(side,0,y,.173,l-.28,.062,.089,brass)
  };
  if(i===0){
    if(k===1)poster('Vorschau');
    for(let j=0;j<7;j++)ball(slope,k*(w/2-.21-.12*Math.sin(j*4)),.05,-.72-j*.136,.039,.032,.036,cream);
    glow(side,-.56*k,1.48,.21,2.06,3.2,'#ffc380',.29)
  }else if(i===1){
    panel(side,k*l*.25,1.57,.174,l/2,2.903,paving('tile'));pipe(3.181,l,brass);
    for(let j=0;j<4;j++)box(side,-k*.95,.49+j*.11,.166,1.19-j*.228,.018,.014,'#88795e')
  }else if(i===2){
    panel(side,-.252*k,1.77,.188,1.35,3.225,paving('felt'));
    for(let j=0;j<6;j++)drum(side,-k*(.41+j*.095),1.72,.195,.061,3.38-j*.024,j%2?'#281f25':'#39262c');
    box(side,-.313*k,1.81,.212,.023,3.13,.017,flat('#d8ad72'))
  }else if(i===3||i===9){
    if(i===9&&k<0)poster('Fahrplan');else glass()
  }else if(i===4||i===5){
    for(const y of [2.64,2.913])pipe(y,l, y>2.7?'#81563c':metal);
    if(i===4){
      const outlet=group(fixed,k*(w/2-.19),-.55,-l);
      for(const y of [2.64,2.913]){
        tube(outlet,[[0,y,.09],[0,y,-.53],[.6*k,y,-.98],[1.54*k,y,-1.02],[1.8*k,y,-.14]],.071,y>2.7?'#81563c':metal)
      }
      for(let j=0;j<5;j++)ball(fixed,k*(w/2-.236),.039,-.18-j*.087,.111,.06,.157,'#c3d8dd')
    }else{
      box(side,-.998*k,2.718,.183,.097,.714,.157,metal);
      box(side,0,3.28,.175,l,.216,.12,'#4c514d')
    }
  }else if(i===8||i===10){
    for(const x of [-1,1])box(side,x*(l*.5-.199),1.724,.178,.117,3.33,.106,'#9fb3bb');
    const end=i===8?-l+.154:-.154;
    for(let j=0;j<6;j++)ball(fixed,k*(w/2-.154),.021,end+(j%3)*.061,.11+j*.026,.094,.156,'#c2d9e3');
    if(i===8&&k===1){
      drum(fixed,w*.44,4.334,-l,.034,1.14,metal);
      box(fixed,w*.44-.24,4.734,-l,.514,.184,.052,'#944135');
      box(fixed,w*.44+.153,4.734,-l,.374,.045,.045,brass)
    }
    if(i===10)pipe(1.36,l,'#a5bcc6')
  }else if(i===11){
    box(side,0,2.129,.18,l,.93,.141,metal);
    for(const y of [1.75,2.51])box(side,0,y,.262,l,.04,.024,brass);
    for(let j=-3;j<=3;j++)box(side,j*.535,2.121,.26,.082,.487,.022,'#b78c3b').rotation.z=.42;
    label('Seilführung','Abstand halten',0,2.93)
  }else if(i===12){
    for(let j=0;j<5;j++)box(side,toward-j*.131*k,1.77,.178,.124,3.31,.058,j%2?'#393733':'#292a27');
    for(let j=0;j<12;j++)box(side,-1.18+j*.211,.76,.201,.164,.238,.031,j%2?metal:'#ba8437').rotation.z=.29;
    box(side,-k*1.16,.278,.166,.611,.554,.236,'#744431')
  }else if(i===13){
    pipe(3.19,l,'#786349');
    for(let j=0;j<7;j++)box(side,toward+k*.112*Math.sin(j),1.3+.177*j,.167,.181,.233,.041,'#958571').rotation.z=.4*j;
    box(side,toward,2.89,.218,.47,.234,.23,flat(cream));
    glow(side,toward,2.82,.29,1.5,2.3,gold,.37)
  }else if(i===14){
    if(k===1)poster('Matinée');else label('II','Nebeneingang')
  }else if(i===15){
    label(k>0?'‹   Ausgang':'Ausgang   ›','Dachterrasse');
    pipe(1.44,l,'#83432e');box(side,0,2.427,.19,.516,.093,.107,flat('#96dca7'))
  }else if(i===16||i===17){
    panel(side,0,1.638,.146,l-.12,2.97,paving('tile'));
    if(i===16)label('WC','Damen   •   Herren',0,2.06,.742);
    else{
      box(side,.61,1.55,.186,.735,.715,.061,'#5e756d');
      for(const y of [1.49,1.563,1.636])box(side,.61,y,.222,.429,.03,.027,metal);
      label('Personal','Nur für Angestellte',-.771,2.16);
      pipe(2.89,l,'#7c604b');drum(side,-.73,2.757,.19,.049,.31,metal);
      if(k<0)for(let j=0;j<3;j++)ball(side,-.73,.32+j*.75,.196,.016,.038,.016,'#87acbe')
    }
  }else if(i===18){
    pipe(3.18,l);box(side,0,2.893,.18,l,.29,.121,metal);
    if(k>0){
      box(side,.89,1.753,.19,.681,.951,.169,'#58675c');
      drum(side,.89,1.883,.287,.241,.055,cream).rotation.x=pi/2;
      box(side,.89,1.978,.328,.014,.204,.01,metal);
      box(side,.822,1.839,.329,.162,.022,.01,metal).rotation.z=.54;
      box(side,.89,1.466,.292,.382,.061,.042,metal)
    }else for(let j=0;j<6;j++){
      const x=-1.75+j*.692;label('0'+(j+1),'',x,2.041,.311);
      box(side,x,1.703,.221,.057,.22,.111,brass).rotation.x=.482
    }
  }
  if(k<0)return;
  if(i===3||i===12||i===16){
    const z=i===16?-.32:-l+.283;
    box(fixed,0,(R.floor.floors[g.to]-R.floor.floors[g.r])*(-z/l)+.028,z,w*.71,.054,.49,'#282b29');
    for(let j=0;j<5;j++){
      const u=(j+.52)/5,y=R.floor.floors[g.to]-R.floor.floors[g.r],n=y?Math.ceil(Math.abs(y)/.16):2;
      const foot=ball(fixed,.47+(j%2)*.176,y*(Math.floor(u*n)+.5)/n+.014,-l*u,.073,.009,.129,'#283032');foot.rotation.y=j%2?.11:-.14
    }
  }
  if(i===4)for(let j=-9;j<=9;j++)box(fixed,j*.173,.013-.55/8,-.31,.091,.018,.25,metal);
  if(i===5)box(fixed,0,3.63,-.25,w,.181,.143,'#485251');
  if(i===13){
    box(fixed,0,.011,-l*.32,w,.018,.118,'#827057');
    for(let j=0;j<4;j++)ball(fixed,-.57+j*.14,.011,-l*.31-j*.191,.114,.008,.243,'#282824')
  }
}
// Include neighbours before either threshold is reached. A second doorway
// is only visible if the sightline also crosses the first opening.
function visibleRooms(world,m){
  const p=m.player,rooms=world.visibleRooms;rooms.clear();rooms.add(m.room);
  const edges=world.links,visible=world.visibleGates;visible.clear();
  function visit(room,depth,left,right){
    if(depth===0)return;
    for(const g of edges[room]){
      // All portal surrounds belong to the current room, even at a
      // re-entrant corner. Clip remote portals against both jambs.
      if(left===-tau)visible.add(g.i);
      const x=g.x-p.x,z=g.z-p.z,d=x*g.dx+z*g.dz;
      if(d<-.02||x*x+z*z>38*38)continue;
      const h=g.width*.5+.31,side=x*g.dz-z*g.dx;
      let middle=Math.atan2(g.dx,-g.dz),offset=(left+right)*.5;
      middle+=Math.round((offset-middle)/tau)*tau;
      // Local +X is anticlockwise relative to the outward normal.
      const lo=middle-Math.atan2(side+h,Math.max(.01,d));
      const hi=middle-Math.atan2(side-h,Math.max(.01,d));
      if(hi<left||lo>right)continue;
      visible.add(g.i);
      if(!m.pass(g))continue;
      const a=Math.max(left,lo,middle-Math.atan2(side+h,d+g.length));
      const b=Math.min(right,hi,middle-Math.atan2(side-h,d+g.length));
      if(b<a)continue;
      rooms.add(g.to);visit(g.to,depth-1,a,b)
    }
  }
  const corridor=R.floor.passage(p.x,p.z,.32);
  if(corridor&&m.pass(corridor)){
    rooms.add(corridor.r);rooms.add(corridor.to);
    visit(corridor.r,3,-tau,tau);visit(corridor.to,3,-tau,tau)
  }else visit(m.room,3,-tau,tau);
  for(let i=0;i<world.halls.length;i++)world.halls[i].visible=rooms.has(i)
}
function updatePassages(world,m,t,opts,changed){
  const f=R.floor;
  for(const {g,door,p:root,light} of world.passages){
    const a=m.open.has(g.r),b=m.open.has(g.to),reverse=!a&&b;
    root.visible=world.visibleGates.has(g.i);
    if(changed){
      const facing=reverse?gates[g.i*2+1]:g,open=m.pass(g);
      if(open&&!door.open)door.at=world.ver<0?-10:t;
      door.open=open;
      door.root.position.set(0,reverse?f.floors[g.to]-f.floors[g.r]:0,reverse?-g.length:0);
      door.root.rotation.y=reverse?pi:0;
      door.indicator.visible=!open;
      door.safety.visible=a&&b&&!open;
      if(!open){
        const lock=m.access(facing),price=R.costs[facing.to];
        door.sign.material=plaque(lock?(g.lock==='return'?'Verriegelt':'Strom aus'):rooms[facing.to],lock?'#f4a982':cream,lock?(g.lock==='return'?'Rückweg':'Schalter im Saal'):price?price+' P':'Gratis','#272421');
        door.lamp.material=flat(lock?red:gold);
        door.bolt.visible=!!lock;
      }
    }
    if(!root.visible)continue;
    light.scale.x=2.1+(m.power?ease((t-(m.powerAt??-10)-2.14)/.48):0);
    light.visible=world.quality>.6;
    const age=t-door.at,u=opts.reduce?1:ease(age/.52);
    for(const {pin,tab,k} of door.catches){
      pin.position.x=k*(door.open?.049*ease((age-(g.i===6?.2:0))/.091):-.046);
      tab.material=flat(door.open?'#bee5ae':g.lock?red:gold)
    }
    if(door.flurry){
      door.flurry.visible=door.open&&!opts.reduce&&age<1.24;
      if(door.flurry.visible){
        door.flurry.position.z=-g.length+age*1.946;
        door.flurry.position.y=-.26*age;door.flurry.material.opacity=1-ease(age/1.24)
      }
    }
    for(const {wing,k} of door.leaves){
      const stair=f.floors[g.r]!==f.floors[g.to];
      if(door.roll){
        wing.visible=!door.open||u<1;
        wing.position.y=door.open?3.49+.22*u:0;
        wing.scale.y=door.open?.071*(1-u):1;
        continue;
      }
      wing.visible=!door.open||!stair||u<1;
      // Full navigable width is clear on the very first frame. The last
      // part of the swing settles into the recessed jamb beyond the opening.
      wing.rotation.y=door.open?-k*(pi/2+(stair?.53:.085)*u):0;
      wing.position.x=k*(g.width/2+(door.open?.075+(stair?.21:.014)*u:0));
      wing.position.z=door.open?-.17+.155*(1-u):0;
      wing.scale.x=door.open?Math.min(1,(g.length-.33)/(g.width*.5)):1;
    }
  }
}
// REX_WINDOW_REVEALS — measure along the original tangent before splitting
// the visible wall. The simulation keeps its complete perimeter segment.
function splitWalls(r){
  const runs=[],openings=[];
  for(const w of R.floor.walls[r]){
    const cut=windows.find(b=>b.r===r&&Math.abs(b.dx-w.tz)<.001&&Math.abs(b.dz+w.tx)<.001&&
      Math.abs((b.x-w.x)*w.tz-(b.z-w.z)*w.tx+.11)<.001&&along(b)>0&&along(b)<w.len);
    function along(b){return (b.x-w.x)*w.tx+(b.z-w.z)*w.tz}
    if(!cut){runs.push(w);continue}
    const at=along(cut),half=cut.half;
    openings.push({b:cut,half});
    runs.push({...w,len:at-half},{...w,x:w.x+w.tx*(at+half),z:w.z+w.tz*(at+half),len:w.len-at-half});
  }
  return {runs,openings};
}
function windowBay(world,room,p,opening,c,wall,ceiling){
  const {b}=opening;
  const r=b.r,id=b.id,h=opening.half,width=2*h;
  const g=group(p,b.x-c.x,0,b.z-c.z,b.face);
  const timber=[0,4,6,7,9,10,12].includes(r),frame=timber?'#562f24':metal;
  const side=R.floor.outdoor(r),trim=r===7||r===6?brass:r===11?'#a3b2a9':'#526164';
  const ledge=b.ledge,depth=1.28;
  if(!side){
    const head=ceiling-2.68;
    box(g,0,2.68+head/2,-.201,width+.026,head,.153,metal);
    panel(g,0,2.68+head/2,-.11,width+.03,head,wall);
    box(g,0,ceiling-.38,-.04,width,.07,.06,brass);
  }
  box(g,0,1.35,-depth,width+.14,2.73,.1,flat('#08131a'));
  for(const y of [.036,2.68])box(g,0,y,-.68,width+.18,.098,1.23,frame);
  box(g,0,ledge/2,-.07,width+.27,ledge,.25,frame);
  box(g,0,ledge,.027,width+.3,.064,.24,trim);
  box(g,0,2.65,-.036,width+.32,.17,.21,frame);
  box(g,0,2.572,.075,width+.22,.02,.037,trim);
  for(const k of [-1,1]){
    box(g,k*(h+.06),1.35,-.686,.12,2.7,1.213,aged('#3e4341',3));
    box(g,k*(h+.057),1.33,-.027,.185,2.66,.235,frame);
    box(g,k*(h-.026),1.34,.088,.026,2.49,.027,trim);
    for(const y of [.26,2.43])drum(g,k*(h+.045),y,.1,.035,.021,brass).rotation.x=pi/2;
    box(g,k*(h-.087),1.31,-.65,.089,2.54,.09,metal);
  }
  const cold=[0,2,8,9,11].includes(r),lit=cold?'#87b6ce':'#cd8d4f';
  box(g,-h*.48,1.55,-1.203,.041,1.7,.02,flat(lit));
  box(g,.17,2.21,-1.21,width*.77,.033,.023,flat(lit));
  glow(g,-.34,2.19,-1.07,1.85,1.72,lit,.32);
  for(let j=0;j<4;j++)box(g,-.71+j*.43,1.33,-1.024,.069,2.56,.097,metal).rotation.z=(j-2)*.078;
  if(r===6){
    panel(g,0,2.514,.079,1.06,.19,plaque('Rückgabe',cream,'','#35483b'));
    for(const k of [-1,1])box(g,k*(h-.19),2.351,-.183,.079,.614,.098,brass)
  }
  if(r===1)panel(g,0,2.666,.09,1.04,.193,plaque('Revision',cream));
  if(r===12)box(g,-h+.049,1.281,-.063,.092,.381,.288,brass);
  if(r===7||r===8){
    const glass=painted('brokenGlass'+r,512,512,(a,w,H)=>{
      a.fillStyle=r===7?'#c5a97594':'#b3dff89c';a.strokeStyle='#edf6ffdc';a.lineWidth=2;
      for(const pts of [[[0,0],[184,0],[110,48],[127,86],[48,103],[0,164]],[[512,0],[302,0],[382,53],[411,38],[395,113],[475,81],[512,197]],[[512,512],[362,512],[456,462],[437,427],[501,407],[512,321]]]){
        a.beginPath();for(const q of pts)a.lineTo(...q);a.fill();a.stroke()
      }
      for(let j=0;j<5;j++){a.beginPath();a.moveTo(452,54);a.lineTo(403+j*27,j%2?0:88);a.stroke()}
    },{transparent:true,depthWrite:false,side:T.DoubleSide});
    panel(g,0,1.368,-.143,width,2.43,glass);
    if(r===7){
      box(g,0,2.46,-.01,width,.134,.072,brass);
      panel(g,.02,2.46,.038,.91,.122,plaque('Billette    '+(id+1),cream,'','#492927'));
    }
  }else if(r===4||r===10){
    for(const k of [-1,1])for(let j=0;j<4;j++)drum(g,k*(h+.29-j*.105),1.7,.014,.085,2.82-j*.217,j%2?'#481624':'#721e2e').rotation.z=k*.053;
  }else if(r===3||r===5||r===1){
    for(let j=0;j<6;j++){
      const blade=box(g,(j-2.5)*width/6,2.425,-.093,.083,.28+.12*(j%3),.058,trim);
      blade.rotation.x=.22+.27*(j%3);blade.rotation.z=.17*Math.sin(j)
    }
    if(r===3)box(g,0,ledge+.073,-.22,width,.14,.53,aged('#686c67'));
  }else if(side){
    for(let j=0;j<7;j++)box(g,0,.26+j*.345,-.87,width,.096,.06,frame).rotation.z=.047*Math.cos(j);
    box(g,0,2.767,-.07,width+.34,.073,.37,'#b0c6cb')
  }else if(r===6)box(g,0,ledge,.02,width+.43,.083,.48,'#b7915f');
  else if(r===11){
    for(const k of [-1,1])for(let j=0;j<8;j++)box(g,k*(h+.23+.06*Math.sin(j)),.215+j*.302,-.023,.36,.287,.114,'#87a6a2').rotation.z=.11*Math.sin(j);
  }else if(r===12)box(g,h-.07,1.28,-.23,.185,2.6,.09,'#67756b').rotation.z=.084;
  // REX_BOARD_FEEDBACK — each logical plank owns its fasteners and torn edges.
  const mount=group(room,b.x-c.x,0,b.z-c.z,b.face),rnd=seeded(5701+id*37);
  const boards=[];
  for(let j=0;j<3;j++){
    const y=.594+j*.615+rnd()*.069,angle=(j===1?-1:1)*(.056+rnd()*.079);
    const pivot=group(mount,0,y,.136+j*.019);pivot.rotation.z=angle;
    const len=width+.31+rnd()*.053;
    box(pivot,0,0,0,len,.312,.078,'#543621');
    const grain=painted('plank'+((id+j)%7),768,100,(a,w,H)=>{
      const rand=seeded((id+j)%7+103);
      a.fillStyle=['#99613d','#af7751','#875034','#ae8055'][(id+j)%4];a.fillRect(0,0,w,H);
      for(let n=0;n<470;n++){
        a.strokeStyle=n%2?'#45230f45':'#ffdc9c4a';a.lineWidth=rand()*1.56;
        const x=rand()*w,y=rand()*H;a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x+39,y+rand()*6-3,x+rand()*221,y);a.stroke()
      }
      for(const x of [54,714]){
        a.fillStyle='#291c17';a.beginPath();a.moveTo(x,43);a.lineTo(x+(x<70?111:-116),56);a.lineTo(x,48);a.fill()
      }
      a.fillStyle='#f6ca8a';a.fillRect(0,0,w,3);a.fillStyle='#4a2b1a';a.fillRect(0,94,w,6)
    });
    panel(pivot,0,0,.041,len,.312,grain);
    for(const k of [-1,1]){
      const pin=drum(pivot,k*(h+.028),rnd()*.083-.04,.053,.036,.024,metal);pin.rotation.x=pi/2;
      box(pivot,k*(len/2-.04),.108,.006,.12,.061,.07,'#a77c4f').rotation.z=.21*k;
    }
    batch(pivot);boards.push({pivot,y,angle,broken:-10});
  }
  world.planks[id]={mount,boards};
}
function updateBoards(world,m,opts){
  for(const [id,q] of world.planks.entries()){
    if(!world.halls[windows[id].r].visible)continue;
    const n=m.boards[id],progress=m.repairId===id&&n<3&&!m.recovery?m.repair:0;
    for(const [j,b] of q.boards.entries()){
      const {pivot,y,angle}=b,age=m.time-b.broken;
      const bring=j===n&&progress>0,breakOff=age>=0&&age<.23&&!opts.reduce&&j>=n&&!bring;
      pivot.visible=j<n||bring||breakOff;
      if(!pivot.visible)continue;
      const u=bring?1-ease(progress):0,v=breakOff?age/.23:0;
      pivot.position.set(-u*.31,y-u*.53-v*v*.72,.136+j*.019+u*.31+.26*v);
      pivot.rotation.set(-v*1.32,0,angle-.14*u+v*.5);
      pivot.scale.y=breakOff?1-v:bring?.42+.58*progress:1
    }
  }
}
function chips(world,s,color,count){
  const rnd=seeded(s.id+17);
  for(let j=0;j<count;j++){
    const v=rnd()*2-1,o=box(world.scene,s.x-s.dz*v*.88,s.y??1.53,s.z+s.dx*v*.88,.024,.014,j===0?.068:.036,j===0?metal:color);
    world.fx.push({obj:o,vel:new T.Vector3(-s.dx*1.43-s.dz*v,1+rnd()*1.27,-s.dz*1.43+s.dx*v),t:.25+rnd()*.16});
  }
}
// REX_WALL_CHALK — project the same receiver, grip, fittings and magazine
// used by propModel. Extract both edges and holes from the side elevation.
function chalkDrawing(model,id){
  const gun=gear[id],rnd=seeded(57+id);
  const W=1024,H=512,d=model.d,rear=model.classic?.rear??.14,s=Math.min(875,878/(d+rear));
  return basic(tex(W,H,a=>{
    const stamp=document.createElement('canvas');stamp.width=W;stamp.height=H;
    const ctx=stamp.getContext('2d',{willReadFrequently:true});
    const root=model.root;root.updateWorldMatrix(true,true);
    const inv=root.matrixWorld.clone().invert(),x=z=>512-(z+(d-rear)*.5)*s,y=v=>169-v*s;
    const matrix=new T.Matrix4(),instance=new T.Matrix4(),point=new T.Vector3();
    for(const part of [root.children[0],model.unit,model.cell,model.charm?.parent,model.vents?.housing,model.lens,model.classic?.fore,model.classic?.back]){
      if(!part)continue;
      part.traverse(o=>{
        if(!o.isMesh||o.material.transparent)return;
        const geo=o.geometry,attr=geo.attributes.position,index=geo.index;
        for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
          matrix.multiplyMatrices(inv,o.matrixWorld);
          if(o.isInstancedMesh){o.getMatrixAt(j,instance);matrix.multiply(instance)}
          const points=[];
          for(let n=0;n<attr.count;n++){
            point.fromBufferAttribute(attr,n).applyMatrix4(matrix);
            points.push([x(point.z),y(point.y)]);
          }
          ctx.beginPath();
          for(let n=0;n<(index?.count||attr.count);n+=3){
            const A=points[index?index.getX(n):n],B=points[index?index.getX(n+1):n+1],C=points[index?index.getX(n+2):n+2];
            if((B[0]-A[0])*(C[1]-A[1])<(C[0]-A[0])*(B[1]-A[1]))continue;
            ctx.moveTo(...A);ctx.lineTo(...B);ctx.lineTo(...C);ctx.closePath();
          }
          ctx.fill()
        }
      })
    }
    model.icon=document.createElement('canvas');
    model.icon.width=220;model.icon.height=94;
    const ink=model.icon.getContext('2d');
    ink.drawImage(stamp,0,0,1024,438,0,0,220,94);ink.globalCompositeOperation='source-in';
    ink.fillStyle='#ffeac5';ink.fillRect(0,0,220,94);
    if(!gun.wall)return;
    const mask=ctx.getImageData(0,0,W,H).data,solid=i=>mask[i*4+3]>105;
    a.globalAlpha=.18;a.drawImage(stamp,0,5);a.globalAlpha=1;
    for(let py=2;py<H-2;py++)for(let px=2;px<W-2;px++){
      const i=py*W+px;
      if(!solid(i)||solid(i-1)&&solid(i+1)&&solid(i-W)&&solid(i+W))continue;
      a.fillStyle='#e7ddbf25';a.fillRect(px-10+rnd()*8,py-11+rnd()*9,14,14);
      if(rnd()>.19){a.fillStyle='#fff1d8cc';a.fillRect(px-3+rnd(),py-4+rnd(),4+rnd()*4,5+rnd()*4)}
    }
    const line=(X,Y,U,V,width=3)=>{
      a.beginPath();a.moveTo(x(X),y(Y));a.lineTo(x(U),y(V)+rnd()*2);a.strokeStyle='#fff2cfc9';a.lineWidth=width;a.stroke()
    };
    line(.081,-.013,-d*.67,-.013,4);line(.065,-.064,-d*.6,-.067);
    for(let j=0;j<7;j++)line(.076-.009*j,.036,.084-.009*j,.005);
    for(let j=0;j<3+id%5;j++)line(-d*.52-j*.019,.033,-d*.54-j*.019,.005,4);
    for(let j=0;j<4;j++)line(.016,-.088-j*.019,.07,-.087-j*.019,2);
    if(gun.family>=2)for(let j=0;j<9;j++)line(-d*.64+.089-.022*j,-.026,-d*.64+.09-.022*j,-.073);
    if(gun.family===4)for(let j=0;j<8;j++)line(-d*.46-.022*j,.052,-d*.46-.022*j,-.032);
    a.strokeStyle='#f9e5c9bc';a.lineWidth=3;
    a.beginPath();a.ellipse(x(-d*.37),y(.002),21,21,0,0,tau);a.stroke();
    a.font='italic bold 47px "Segoe Print", cursive';a.textAlign='right';a.fillStyle='#ffecca';
    a.fillText(gun.name+' · '+gun.model+'   /   '+(gun.cost?gun.cost+' P':'Gratis'),853,462,593);
    a.globalCompositeOperation='destination-out';dust(a,W,H,11500)
  }),{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
}
function wallDrawing(world,g,s){
  const outside=R.floor.outdoor(s.r);
  if(outside){
    box(g,0,1.56,-.061,2.42,1.24,.105,aged('#2e3939',3));
    for(const k of [-1,1]){
      box(g,k*1.095,1.05,-.108,.088,2.1,.069,metal);
      for(const y of [1.017,2.11])drum(g,k*1.107,y,.012,.028,.03,brass).rotation.x=pi/2;
    }
    batch(g)
  }
  const top=s.id===27?2.55:2.19;
  box(g,0,top,.012,1.32,.049,.089,metal);box(g,0,top-.027,.04,1.18,.014,.051,flat(cream));
  glow(g,0,top-.26,.048,2.66,.91,'#ffda9d',.21);
  const drawing=panel(g,0,s.id===27?1.921:1.564,outside?.014:-.122,2.38,1.19,world.prop.chalk(s.id));
  world.chalk.push({s,drawing});
}
// REX_POWER_CABINET — back plate is flush with the north wall. Connections
// return along the cornice and the east side of the booth opening.
function cabinet(world,g){
  const enamel=aged('#638279'),ivory='#e2d2a6',steel='#3a4542',base=group(g,0,0,-.49);
  box(base,0,1.397,0,1.68,2.23,.336,enamel);
  box(base,0,1.4,.179,1.516,2.045,.037,steel);
  box(base,0,1.4,.206,1.401,1.936,.031,aged('#78827a'));
  for(const k of [-1,1]){
    box(base,k*.793,1.39,.199,.08,2.19,.102,enamel);
    box(base,0,1.405+k*1.055,.201,1.536,.081,.11,enamel);
    drum(base,-.858,1.41+k*.711,.165,.053,.231,steel);
    for(const y of [.512,2.29]){
      drum(base,k*.644,y,.239,.032,.024,brass).rotation.x=pi/2;
      box(base,k*.644,y,.255,.047,.008,.009,metal).rotation.z=.7*k;
    }
    for(const y of [.18,2.57])drum(base,k*.42,y,0,.047,.39,metal);
    for(let j=0;j<4;j++)drum(base,k*.42,2.56+j*.045,0,.079,.027,ivory)
  }
  box(base,.42,2.903,0,.086,.523,.097,metal);
  box(base,1.29,3.133,0,1.81,.087,.092,metal);
  box(base,-.42,2.883,0,.086,.53,.097,metal);
  box(base,-1.176,3.126,0,1.57,.087,.092,metal);
  tube(base,[[-1.935,3.126,0],[-1.935,3.33,.24],[-1.935,4,2.37],[-1.935,4.094,10.42],[-1.935,4.097,16.36],[1.82,4.097,16.36]],.045,metal);
  for(const z of [3.1,8.1,13.1])box(base,-1.935,5.48,z,.024,2.9,.024,brass);
  const face=painted('meter',256,256,(a,w,h)=>{
    a.fillStyle='#f2e1b8';a.fillRect(0,0,w,h);
    for(let j=0;j<21;j++){
      a.save();a.translate(128,169);a.rotate((j-10)*.097);a.fillStyle=j>16?'#a33425':'#282621';
      a.fillRect(-2,-127,4,j%5?10:21);a.restore()
    }
    type(a,'0      110      220',128,103,179,18,'#291e1c');type(a,'V',128,202,60,38,'#292523')
  });
  const needles=[];
  for(const k of [-1,1]){
    const x=k*.321;
    drum(base,x,1.985,.269,.267,.089,metal).rotation.x=pi/2;
    drum(base,x,1.985,.322,.233,.025,brass).rotation.x=pi/2;
    mesh(base,new T.CircleGeometry(.218,36),face,x,1.985,.339,1,1,1);
    const pivot=group(g,x,1.913,-.139);
    box(pivot,0,.106,0,.012,.232,.012,'#9e2619');ball(pivot,0,0,.012,.026,.026,.013,metal);needles.push(pivot)
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.407;
    drum(base,x,1.575,.275,.101,.11,metal).rotation.x=pi/2;
    drum(base,x,1.575,.352,.082,.097,ivory).rotation.x=pi/2;
    drum(base,x,1.575,.41,.037,.015,brass).rotation.x=pi/2;
  }
  panel(base,0,1.395,.259,1.303,.157,painted('circuits',1024,128,a=>{
    a.fillStyle='#ded2a9';a.fillRect(0,0,1024,128);a.fillStyle='#192742';a.font='italic bold 59px "Segoe Print", cursive';a.textAlign='center';
    ['Saal','Vorführung','Bergbahn'].forEach((v,i)=>a.fillText(v,193+i*319,84,302));dust(a,1024,128,2100)
  }));
  box(base,0,.952,.259,.731,.73,.072,steel);
  for(const k of [-1,1]){
    box(base,0,.947+k*.31,.353,.509,.067,.107,brass);
    panel(base,-.509,.944+k*.246,.325,.256,.111,plaque(k===1?'EIN':'AUS',cream));
  }
  const lever=group(g,0,.948,-.102);
  drum(lever,0,0,0,.099,.54,metal).rotation.z=pi/2;
  for(const k of [-1,1]){
    box(lever,k*.177,.19,0,.054,.394,.061,brass);
    ball(lever,k*.296,.37,0,.066,.071,.069,'#291d18')
  }
  drum(lever,0,.37,0,.076,.587,'#211e1b').rotation.z=pi/2;
  for(const x of [-.24,.24])drum(lever,x,.37,0,.078,.027,'#937455').rotation.z=pi/2;
  panel(base,0,.512,.274,.977,.149,plaque('Vorsicht Hochspannung','#33241d','','#daa648'));
  panel(base,0,2.348,.271,1.08,.132,plaque('R E X   •   HAUPTSTROM',cream));
  for(const k of [-1,1])drum(base,.51, .948+k*.225,.295,.079,.064,metal).rotation.x=pi/2;
  batch(base);batch(lever);
  const lamp=ball(g,.51,.726,-.147,.058,.058,.034,flat('#ea7729'));
  const spark=glow(g,-.403,1.577,-.035,.53,.53,'#ffd68a',.83);
  world.lever=lever;world.panel={lamp,spark,needles};
}
// REX_POWER_SEQUENCE — purely cosmetic clock. pass() and all purchases
// already see the new state on the frame in which the player throws the switch.
function powerSequence(world,m,t,opts){
  const age=m.power?t-(m.powerAt??-10):-1,{lamp,spark,needles}=world.panel;
  const on=m.power,travel=opts.reduce?+on:ease(age/.21);
  world.lever.rotation.x=2.67-2.2*travel;
  lamp.position.y=on?1.173:.726;lamp.material=flat(on?'#a6e58b':'#df883d');
  spark.visible=!opts.reduce&&age>=.6&&age<.697;
  needles.forEach((q,i)=>{
    const u=Math.max(0,age-.2),bounce=opts.reduce?0:.26*Math.sin(26*u)*Math.exp(-4*u);
    q.rotation.z=.935-ease(u/.24)*(1.53+i*.18+bounce)
  });
  for(const [i,q] of world.footlights.entries())q.visible=i!==5&&age>=1+i*.064;
  for(const {drawing,s} of world.chalk)drawing.material.opacity=.77+.23*ease((4-dist(s,m.player))*.5)
}
function updateSnow(world,m,blend,opts){
  const s=world.snow,f=R.floor;
  s.visible=!opts.reduce&&blend.outside>0;
  if(!s.visible)return;
  const r=f.outdoor(blend.a)?blend.a:blend.b;
  const pts=s.geometry.attributes.position,seeds=world.snowSeeds;
  if(world.snowRoom!==r){
    world.snowRoom=r;const c=center(r);
    for(let j=0;j<pts.count;j++){
      let x=c.x+seeds[j*3],z=c.z+seeds[j*3+2];
      if(!f.inside(r,x,z)){x=c.x+(x-c.x)*.25;z=c.z+(z-c.z)*.25}
      pts.setX(j,x);pts.setZ(j,z)
    }
  }
  const n=world.quality<.7?620:pts.count;
  s.geometry.setDrawRange(0,n);
  for(let j=0;j<n;j++)pts.setY(j,f.floors[r]+(seeds[3*j+1]+18000-(m.time*.84)%9)%9);
  pts.needsUpdate=true;s.material.opacity=blend.outside*.78;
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
  const {runs,openings}=splitWalls(r);
  for(const w of runs){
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

  if(r===4){
    screening(world,p);gallery(p);
    for(let j=0;j<6;j++)for(const k of [-1,1]){
      const lamp=group(room,k*2.021,.033,7.58-j*1.068);
      box(lamp,0,0,0,.095,.045,.286,flat('#ffd18a'));
      glow(lamp,0,.04,0,.63,.29,gold,.43);world.footlights.push(lamp)
    }
  }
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
    for(const w of runs){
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
  for(const opening of openings)windowBay(world,room,p,opening,c,wall,ceiling);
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
        preview=world.prop.preview(active.item.id,'press');tray.add(preview);shown=active;
      }
      world.prop.preview(active.item.id,'press',f<.48?active.next-1:active.next,t,opts.reduce);
      preview.rotation.y=pi/2+(opts.reduce?0:tau*(.5-.5*Math.cos(pi*f)));
      preview.rotation.z=Math.sin(tau*f)*.14;
      tray.position.set(0,1.6+.054*Math.sin(pi*f),.77+.21*(1-cycle));
      tray.scale.setScalar(.66*(.55+.45*Math.min(1,cycle*4)));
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
  }else if(id===1){
    // Popcorn hopper with pleated paper sides, sitting left of the bore.
    const tub=group(mount,-.157,-.006,-.043);
    tub.scale.setScalar(.83);
    box(mount,-.086,-.032,-.043,.129,.024,.068,tin);
    mesh(tub,new T.CylinderGeometry(.073,.049,.124,14),cream,0,0,0,1,1,1);
    for(let i=0;i<7;i++){
      const a=tau*i/7,strip=group(tub,0,0,0,a);
      box(strip,0,0,.061,.025,.124,.002,'#ae3323').rotation.x=.19;
      ball(tub,.043*Math.sin(a),.069+.012*(i%2),.042*Math.cos(a),.023,.021,.024,i%3?cream:accent);
    }
    drum(tub,0,.061,0,.077,.009,tin);batch(tub);
  }else if(id===2){
    box(mount,-.057,-.008,.044,.041,.082,.12,tin);
    for(let j=0;j<3;j++){
      const stub=group(mount,-.083-.011*j,-.035-.043*j,.065-j*.012);
      stub.rotation.z=-.21;
      box(stub,0,0,0,.005,.047,.083,cream);
      for(let i=0;i<5;i++)box(stub,-.003,-.019,.032-i*.015,.003,.005,.008,rubber);
      box(stub,-.004,0,0,.003,.014,.054,accent);
    }
  }else if(id===3){
    for(const z of [-.096,.079]){
      const reel=group(mount,-.064,.046,z);
      drum(reel,0,0,0,.076,.04,edge).rotation.z=pi/2;
      for(let i=0;i<6;i++)drum(reel,-.022,.046*Math.cos(i*pi/3),.046*Math.sin(i*pi/3),.017,.006,rubber).rotation.z=pi/2;
      drum(reel,-.026,0,0,.014,.01,accent).rotation.z=pi/2;
    }
    box(mount,-.063,.119,-.009,.034,.005,.174,rubber);
  }else if(id===4){
    for(const k of [-1,1])for(let i=0;i<5;i++){
      const crystal=mesh(mount,new T.OctahedronGeometry(.029),i%2?edge:accent,k*.056,-.007,-.129+i*.038,1,1.55+.46*(i%3),.56);
      crystal.rotation.z=k*.38;crystal.rotation.x=-.24;
    }
  }else if(id===5){
    const cone=mesh(mount,new T.CylinderGeometry(.104,.045,.146,24,1,true),tin,0,-.027,-d*.39,1,1,1);
    cone.rotation.x=-pi/2;rim(mount,.104,0,-.027,-d*.54,accent);
  }else if(id===6){
    for(let i=0;i<12;i++){
      const a=i*.32-.16;
      ball(mount,-.059,.054+.066*Math.sin(a),.066*Math.cos(a),.012,.008+.011*Math.sin(i*pi/11),.014,accent);
    }
  }else if(id===7){
    for(let i=0;i<3;i++)rim(mount,.086-i*.01,0,-.028,-d*.49+i*.031,i===0?accent:tin);
    box(mount,0,-.134,.031,.143,.076,.18,rubber);
    for(const k of [-1,1])for(let i=0;i<5;i++)box(mount,k*.073,-.13,.082-i*.026,.007,.049,.011,tin);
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
  for(const k of [-1,1])box(body,-.342,k*.229,.19,.195,.05,.196,brass);
  box(body,0,0,-.494,.551,.763,.75,'#41251f');
  const cord=[];
  for(let j=0;j<=70;j++){
    const f=j/70;cord.push([-.36+.23*f+.031*Math.cos(j*1.33),-.39-.49*Math.sin(pi*f),.187+.031*Math.sin(j*1.33)])
  }
  tube(body,cord,.014,metal);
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
  const flap=group(g,0,.399,.655);
  box(flap,0,-.047,0,.939,.112,.041,brass);
  const state=panel(g,0,.959,.588,1.047,.205,plaque('REX'));
  world.soda.push({s,lamp,dial,cap,flap,state});
}
function boxMagic(g){
  const light=glow(g,0,1.49,.23,4,2,'#ffc57c',.41),sparks=group(g,0,1.06,0);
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
  for(const {s,receiver,lamp,dot,ring} of world.phones){
    const used=m.calls.has(s.id),buzz=!opts.reduce&&!used&&t>=ring&&t-ring<1&&s.r===m.room;
    receiver.rotation.z=used?.78:buzz?.053*Math.sin(t*33):0;
    receiver.position.y=used?-.5:0;
    lamp.visible=dot.visible=!used;
    lamp.scale.setScalar(buzz?.86:opts.reduce?.43:.41+.115*Math.sin(t*3));
  }
  for(const {s,lamp,dial,cap,state,flap} of world.soda){
    const on=!s.id||m.power,age=t-(m.lastDrink?.at??-10);
    const pulse=opts.reduce?0:.1*Math.sin(t*2+s.id)+(m.lastDrink?.id===s.id?Math.exp(-age*2.7):0);
    dial.visible=on;lamp.visible=cap.visible=on&&(!s.id||t-(m.powerAt??-10)>=2.5);
    state.material=plaque(m.perks.has(s.id)?'Gekauft':on?'Bereit':'Strom aus',cream);
    flap.rotation.x=!opts.reduce&&m.lastDrink?.id===s.id&&age<.68?-1.1*Math.sin(age*pi/.68):0;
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
  for(const x of [-.566,.566])box(base,x,2.255,-.134,.066,.789,.067,brass);
  tube(base,[[.461,.349,.483],[.585,.35,.531],[.645,.921,.52],[.59,1.217,.34],[.46,1.49,.173]],.023,metal);
  box(base,0,2.611,.112,1.693,.452,.566,metal);
  panel(base,0,2.611,.407,1.672,.418,plaque(title.name,id?'#95ccc9':'#ffcf81',title.price+' P    /    '+title.duration+' SEK.'));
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
  const indicator=panel(g,-.319,.333,.498,.408,.166,plaque('Aus'));
  const lever=group(g,.338,.342,.542);
  box(lever,0,.076,0,.049,.182,.046,brass);ball(lever,0,.161,0,.058,.052,.059,metal);
  world.trapViews[id]={rotor,fx,switchLight,indicator,lever};
}
function updateMachines(world,m,t,opts){
  for(const [id,view] of world.trapViews.entries()){
    const {rotor,fx,switchLight}=view,state=m.traps[id],active=state.left>0;
    switchLight.material=flat(!m.power?metal:active?cream:state.cool>0?red:'#40efad');
    view.indicator.material=plaque(!m.power?'Aus':active?'Aktiv':state.cool>0?'Lädt':'Bereit',cream);
    view.lever.rotation.z=!m.power?pi:active?-.86:state.cool>0?.86:0;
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
// REX_PROP_DETAILS — fixed mounts stay behind when an item is collected.
function supply(g){
  const timber=aged('#88593a',3);
  for(const k of [-1,1]){
    box(g,k*.656,.45,0,.146,.9,.82,metal);
    box(g,k*.769,1.142,.023,.088,.479,.891,timber);
    box(g,k*.743,1.135,.485,.129,.46,.053,brass)
  }
  box(g,0,.911,0,1.73,.148,1.036,timber);
  box(g,0,1.112,.436,1.509,.335,.102,timber);
  const cover=group(g,0,1.375,-.373);cover.rotation.x=-.14;
  box(cover,0,.456,0,1.625,.933,.1,timber);
  for(const x of [-.562,.562]){
    box(cover,x,.452,.064,.079,.86,.021,metal);box(g,x,1.249,.514,.119,.184,.055,brass)
  }
  panel(cover,0,.524,.071,.998,.327,plaque('Vorrat',cream,'Kassenservice'));
  for(const x of [-.29,.29])box(g,x,1.241,0,.052,.481,.839,timber);
  for(let j=0;j<3;j++)for(let k=0;k<4;k++){
    const x=(k-1.5)*.099,z=.194-j*.21;
    drum(g,x,1.257,z,.044,.312,brass);
    drum(g,x,1.426,z,.037,.053,'#924e32');
    box(g,x+.51,1.316,z,.078,.467,.144,metal).rotation.x=.165;
    if(k===0)box(g,-.511,1.241,z,.359,.37,.181,aged('#75806d',3))
  }
  batch(g)
}
function filmCan(world,g,s){
  const shelf=group(g);
  for(const k of [-1,1]){
    box(shelf,k*.46,.451,-.16,.063,.9,.065,metal);
    box(shelf,k*.46,.813,-.17,.069,.065,.62,brass)
  }
  box(shelf,0,.895,-.135,1.22,.077,.72,'#744431');batch(shelf);
  const take=group(g),reel=group(take,0,1.405,-.103);
  for(const [r,z,paint] of [[.477,0,brass],[.425,.049,metal],[.334,.066,'#40241c'],[.114,.096,brass],[.05,.111,metal]])
    drum(reel,0,0,z,r,.059,paint).rotation.x=pi/2;
  for(let j=0;j<7;j++){
    const a=tau*j/7;
    box(reel,.268*Math.sin(a),.268*Math.cos(a),.106,.061,.34,.026,brass).rotation.z=-a
  }
  batch(reel);
  drum(take,0,.994,.042,.429,.093,metal);
  panel(take,0,1.047,.242,.774,.204,plaque('Rolle '+'I'.repeat(s.id+1),cream,'12. Dez. 1957'));
  world.reels.push({g:take,s,reel})
}
function dispatch(world,g){
  const console=group(g,0,1.43,.948);
  box(console,0,0,0,1.319,.926,.377,'#394d48');
  for(const x of [-.613,.613])box(console,x,0,.194,.034,.896,.031,brass);
  for(const y of [-.45,.45])box(console,0,y,.199,1.286,.044,.036,brass);
  drum(console,-.309,-.178,.231,.153,.083,brass).rotation.x=pi/2;
  for(const x of [-.014,.188,.396])ball(console,x,-.163,.212,.048,.048,.039,'#352e24');
  batch(console);
  const key=group(console,-.309,-.178,.304);
  box(key,0,.069,0,.055,.202,.089,metal);box(key,0,.172,0,.174,.063,.112,brass);
  const lamp=ball(console,0,-.163,.242,.04,.04,.039,flat(gold));
  const sign=panel(console,0,.202,.204,1.055,.274,plaque('Bergbahn'));
  world.dispatch={key,lamp,sign}
}
function dispatchState(world,m){
  const n=m.boarding>0?3:m.exfil>0?2:m.canCall()?1:0,{key,lamp,sign}=world.dispatch;
  key.rotation.z=1.15-n*.74;lamp.position.x=[-.014,-.014,.188,.396][n];
  lamp.material=flat([red,cream,gold,ice][n]);
  sign.material=plaque(['Ruhe','Rufen','Unterwegs','Einsteigen'][n],cream,'Bergbahn   •   07');
}
function dialConsole(world,g,s){
  const music=s.kind==='music',mount=group(g);
  box(mount,0,1,0,1.59,1.99,.91,music?'#364b43':'#435863');
  for(const y of [.12,.93,1.96])box(mount,0,y,0,1.657,.073,.958,brass);
  for(let j=0;j<7;j++)box(mount,0,.267+j*.077,.462,1.194,.036,.046,metal);
  if(music){
    for(const k of [-1,1]){
      drum(mount,k*.368,1.49,.53,.313,.143,metal).rotation.x=pi/2;
      for(let j=0;j<5;j++)box(mount,k*.368,1.49,.612,.031,.561,.024,brass).rotation.z=j*pi/5;
    }
  }else{
    drum(mount,0,1.47,.519,.432,.147,metal).rotation.x=pi/2;
    for(let j=0;j<8;j++)box(mount,0,1.47,.604,.018,.8,.024,brass).rotation.z=j*pi/8
  }
  batch(mount);
  const flag=panel(g,0,.96,.511,1.38,.33,plaque('REX'));
  world.aux.push({music,flag})
}
function propStates(world,m){
  dispatchState(world,m);
  for(const {music,flag} of world.aux){
    const text=music?m.song?'Film läuft':m.reels.size===3?'Start':'Rollen '+m.reels.size+'/3':m.effects.snow?'Schnee':m.snowWait>0?'Lädt':'Bereit';
    flag.material=plaque(music?'Projektor':'Schneemaschine',cream,text);
  }
}
function buildSite(world,parent,s,c){
  const g=group(parent,s.x-c.x,height(s.z,s.x)-height(c.z,c.x),s.z-c.z,s.face);
  const k=s.kind,id=s.id;
  let text,sub,color=gold,y=2.68,w=3;
  shadow(g,0,.03,.25,3,1.7);
  if(k==='refill'){supply(g);return}
  if(k==='reel'){filmCan(world,g,s);return}
  if(k==='music'||k==='snow'){dialConsole(world,g,s);return}
  if(k==='trap'){trapMachine(world,g,s);return}
  if(k==='phone'){extensionPhone(world,g,s);return}
  if(k==='upgrade'){filmPress(world,g);return}
  if(k==='power'){cabinet(world,g);return}
  if(k==='wall'){wallDrawing(world,g,s);return}
  if(k==='perk'){
    color=['#ffa452','#84f4bc','#83e4ff','#ff674c','#eaaeff'][id];
    box(g,0,1.25,0,1.45,2.5,1.05,tones[id]);
    for(const yy of [.14,1.05,2.38])box(g,0,yy,0,1.49,.1,1.08,brass);
    box(g,0,.63,.53,.88,.45,.1,metal);
    const sign=drum(g,0,1.71,.57,.52,.13,aged(tones[id]));sign.rotation.x=pi/2;
    const bottle=group(g,0,1.69,.69);
    drum(bottle,0,-.06,0,.137,.42,tones[id]);drum(bottle,0,.19,0,.076,.19,tones[id]);
    drum(bottle,0,.31,0,.09,.056,metal);drum(bottle,0,-.065,0,.143,.14,cream);
    y=2.864;w=2.239;
    for(const x of [-.41,.41])box(g,x,2.578,.068,.061,.334,.066,brass);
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
    panel(g,0,.634,.696,.855,.427,basic(null,{color:'#bce2de',opacity:.139,transparent:true,depthWrite:false}));
    box(g,.536,1.169,.558,.16,.19,.062,brass);
    box(g,.536,1.169,.597,.028,.124,.022,metal);
    sodaTrim(world,g,s,color);
  }else if(k==='box'){
    text='Filmtransport';sub='REX   •   950 P';color=cream;
    box(g,0,.51,0,2.64,1.02,1.28,'#884527');
    for(const x of [-1.12,0,1.12])box(g,x,.52,0,.11,1.05,1.32,metal);
    for(const k of [-1,1]){
      box(g,k*1.295,.536,.635,.09,1.035,.091,brass);box(g,k*.925,.913,.677,.144,.27,.075,brass);
      for(const yy of [.097,.97])box(g,k*1.175,yy,.671,.314,.107,.061,metal)
    }
    box(g,0,.562,.677,1.643,.488,.021,'#462922');
    for(const k of [-1,1]){
      // Recessed spools, riveted case corners and a punched paw on the lid.
      for(let i=0;i<5;i++)drum(g,k*1.18,.11+i*.212,.692,.025,.026,brass).rotation.x=pi/2;
      drum(g,k*1.059,.519,.688,.178,.047,brass).rotation.x=pi/2;
      for(let i=0;i<5;i++)drum(g,k*1.059+.103*Math.sin(tau*i/5),.519+.103*Math.cos(tau*i/5),.715,.038,.012,metal).rotation.x=pi/2;
    }
    box(g,0,1.023,0,2.38,.015,1.14,flat('#db924a'));
    batch(g);
    const lid=group(g,0,1,-.62);box(lid,0,.14,.62,2.7,.29,1.34,brass);
    for(const x of [-1.115,1.115])box(lid,x,.142,.62,.103,.314,1.371,metal);
    box(lid,0,.15,.62,2.59,.308,1.293,'#744431');
    ball(lid,0,.119,1.277,.107,.06,.016,brass);
    for(let i=-1;i<=1;i++)ball(lid,i*.083,.222-.027*i*i,1.277,.032,.038,.013,brass);
    batch(lid);
    const seam=box(g,0,1.038,.671,2.53,.027,.042,flat(gold));
    const prize=panel(g,0,1.95,.6,2.45,.7,plaque('?',ice));
    world.boxes.push({s,g,lid,prize,seam,...boxMagic(g)});y=.562;w=1.52;
  }else if(k==='cable'){
    text='Bergbahn';sub='AB RUNDE 15';color=red;
    box(g,0,1.57,0,4.9,3.1,1.2,'#692120');
    for(const dx of [-1,1])box(g,dx*1.13,1.84,.7,2,1.9,.12,'#112634');
    box(g,0,3.3,0,.25,4,.26,metal);
    // The landing panel stays in front of the cabin throughout boarding.
    const car=group(g,0,0,-.35);
    box(car,0,1.5,0,4.58,2.85,2.35,'#c92e1c');
    for(const x of [-1.46,0,1.46])box(car,x,1.98,1.2,1.25,1.4,.08,flat('#dbac63'));
    panel(car,0,.7,1.2,2.6,.69,plaque('07  •  REX'));
    world.car=car;y=3.39;w=3.24;dispatch(world,g);
  }
  const heading=k==='perk'?panel(g,0,y,.15,w,w*.344,perkSign(id,color)):panel(g,0,y,.15,w,w*.29,plaque(text,color,sub));
  if(k==='box'){
    heading.position.z=.701;world.boxes[world.boxes.length-1].heading=heading;
    return
  }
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
    const entry=!e.inside&&R.entryPose(e);
    if(entry&&!entry.visible){p.visible=false;return}
    models[i].update(e,t,freeze,fall,low,entry);
    if(entry)p.position.set(entry.x-e.x,entry.y-altitude(e),entry.z-e.z);
    else p.position.set(0,0,0);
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
// Angles use the shortest arc. The attack direction is already locked in the
// simulation while the performer is still turning to face it.
function attackHeading(e){
  if(e.windAngle==null)return e.angle;
  const wind=e.stage==='wind'?R.attackPose(e):e.settle;
  if(!wind||wind.run||wind.landed)return e.angle;
  const delta=e.windAngle-e.angle,turn=1-ease(wind.wind/.2);
  return e.angle+Math.atan2(Math.sin(delta),Math.cos(delta))*turn*(1-ease((wind.age||0)/.21));
}
const blendJoint=(from,to,u)=>from+(to-from)*u;
// Let the feet settle before the full crouch. Keep them on the floor while
// the torso recovers, then release the stance into the original walk cycle.
function stance(e,wind,fall){
  const s=e.settle;
  let support=0;
  if(e.stage==='dash')support=1;
  else if(e.stage==='wind')support=ease(wind/.1);
  else if(e.stage==='rest'&&s){
    const initial=s.run||s.landed?1:ease(s.wind/.1);
    support=blendJoint(initial,1,ease(s.age/.14))*ease(e.timer/.14);
  }
  return support*(1-ease(fall/.26));
}
// Two links in the sagittal plane. A foreleg folds the opposite way to a
// hind leg. Keep the sole level independently of the shin and torso.
function plant(leg,knee,foot,a,b,weight,down,forward,tilt,fold,roll){
  const bend=fold*Math.acos(R.clamp((down*down+forward*forward-a*a-b*b)/(2*a*b),-1,1));
  const thigh=-Math.atan2(forward,down)-Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend));
  leg.rotation.x=blendJoint(leg.rotation.x,thigh-tilt,weight);
  knee.rotation.x=blendJoint(knee.rotation.x,bend,weight);
  foot.rotation.x=blendJoint(foot.rotation.x,roll-thigh-bend,weight);
}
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
    const pose=R.attackPose(e),{wind,run,land,progress}=pose,variant=e.variant||0;
    const phase=e.walk*1.55+e.id+variant*1.7,leap=R.houndLift(e)/.47;
    const active=Math.min(1,wind+run+land)*(1-ease(fall/.24));
    const support=stance(e,wind,fall);
    const reach=ease((progress-.55)/.39),tuck=leap*(1-reach);
    const posture=R.houndPosture(e,pose)*(1-ease(fall/.28));
    const vault=e.vault?e.lift/e.vault.lift||0:0;
    coat.position.z=(variant-1)*.092;coat.scale.y=[.49,1,1.25][variant];
    const sink=R.clamp(fall/.68,0,1);
    p.visible=true;p.position.set(e.x,altitude(e),e.z);p.rotation.y=attackHeading(e);
    body.position.y=posture+sink*.17-R.clamp((fall-.78)*2.45,0,1);
    body.rotation.z=sink*1.48;
    // The head rides the same vertical offset as the shot model. Pitch about
    // the shoulders while the forepaws reach out for the floor.
    const pitch=-.12*wind-.14*tuck+.11*reach*leap+.095*land;
    spine.position.y=.61+.029*Math.sin(phase*2)*(1-active);
    spine.rotation.x=blendJoint(.06*Math.sin(phase),pitch,active)-(e.headHit?0:e.hit*.64);
    head.position.y=.26+.503*Math.sin(pitch)*active;
    head.rotation.set(blendJoint(.044*Math.sin(phase),-pitch-.09*wind,active),
      .09*Math.sin(phase*.5)*(1-active),.085*Math.sin(phase*.32)*(1-active));
    if(e.headHit)head.rotation.x-=e.hit*1.98;
    spine.rotation.z=(e.hitSide||0)*e.hit*(low?.32:.72);
    ears.forEach((ear,i)=>{ear.rotation.x=blendJoint(-.12+.09*Math.sin(phase+i),-.91+.41*reach,active)});
    jaw.rotation.x=blendJoint(.1+.064*Math.sin(phase*2),.36-.25*land,active);
    tail.rotation.y=Math.sin(phase*.65)*(.59-.48*active);
    tip.rotation.x=.37+.23*Math.sin(phase*.74)-.48*tuck;
    for(const {k,side,leg,lower,foot} of legs){
      const a=phase+(k*side>0?pi:0);
      leg.rotation.x=-Math.sin(a)*.51+side*vault*.58;
      lower.rotation.x=-side*(vault*.58+.1+.48*Math.max(0,Math.cos(a)));
      leg.position.y=blendJoint(.605-.032*Math.sin(a)**2,.58,support);
      lower.position.z=side*.028*(1-support);foot.position.z=.009*(1-support);
      foot.rotation.x=-leg.rotation.x-lower.rotation.x;
      if(support){
        const fore=side>0;
        // Rear paws stay loaded through take-off, the leading pair unfold
        // before touchdown. Both pairs keep contact through the rebound.
        const lift=fore?.24*tuck:.125*leap*reach;
        const forward=fore?.092+.146*reach*leap-.23*tuck:-.067+.17*wind-.27*tuck;
        const down=.58-.064+Math.min(0,posture)-lift;
        plant(leg,lower,foot,.265,.267,support,down,forward,0,-side,fore?.66*tuck:.29*leap);
      }
    }
    for(let j=0;j<flames.length;j++){
      const fx=flames[j],heat=freeze?.5:.92+(low?0:.23*Math.sin(t*15+j*2.7+e.id))+.42*wind;
      fx.visible=!low||j%2===0;
      fx.scale.set(.197+.037*variant,heat*(j%3===variant?.64:.414),1);
      fx.position.x=.095*Math.sin(j*7.5+variant)+(low||freeze?0:.032*Math.sin(t*11+j));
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
// The same distances trigger the footsteps in Match. During stance the boot
// moves back by exactly the metres covered, then clears the floor on return.
function sprintPose(e,p,body,skull,scarf,limbs,side,fall,twitch,low){
  const {wind,run,travel,land}=R.attackPose(e);
  const weight=stance(e,wind,fall);
  if(!weight)return;
  const step=R.sprintStep,cycle=step*2,phase=(travel-R.sprintFirst)*pi/step;
  const scale=p.scale.y,dx=Math.sin(e.angle),dz=Math.cos(e.angle);
  const slope=(height(e.z+.36*dz,e.x+.36*dx,e.upper)-height(e.z-.36*dz,e.x-.36*dx,e.upper))/.72;
  const bounce=(low?.016:.036)*Math.sin(phase-.67)**2;
  const hipY=.716-.046*wind+run*bounce-.065*land-.19*Math.abs(slope);
  const hipZ=-.087*wind+.06*land;
  const tilt=.145+.198*wind+.085*run+.146*land+twitch*(e.flinch===1?.22:-.12);
  body.rotation.x=blendJoint(body.rotation.x,tilt,weight);
  body.rotation.z=blendJoint(body.rotation.z,side*(.045*wind-.13*twitch),weight);
  body.position.z=blendJoint(body.position.z,hipZ-.86*Math.sin(tilt),weight);
  body.position.y=blendJoint(body.position.y,hipY-.86*Math.cos(tilt),weight);
  skull.rotation.x=blendJoint(skull.rotation.x,-tilt-.065*wind-(e.headHit?.39*twitch:0),weight);
  skull.rotation.y=blendJoint(skull.rotation.y,side*(e.headHit?.65*twitch:0),weight);
  skull.rotation.z*=1-weight;
  scarf.rotation.x-=run*weight*(low?.38:.72);
  const load=e.stage==='wind'?1:e.settle?(e.settle.run?e.settle.wind:1):wind;
  const catchUp=e.settle?ease(e.settle.age/.18):0;
  for(const {k,leg,knee,boot,arm,hand} of limbs){
    const lead=k===side;
    const q=(cycle+travel-R.sprintFirst+(lead?0:step))%cycle;
    const swing=Math.max(0,q-.66)/(cycle-.66);
    const arc=Math.sin(pi*swing)**2;
    const z=q<=.66?.33-q:-.33+.66*ease(swing)-.084*Math.sin(tau*swing);
    // Back foot takes the weight, then the front foot pushes off. Shorter
    // strides in model space compensate for the larger boss skeleton.
    const footZ=lead?blendJoint(z/scale,-.265,load):
      blendJoint(.17-travel/scale,z/scale,ease((travel-.37)/.29));
    const lift=arc*(1-load)*(1-catchUp);
    plant(leg,knee,boot,.365,.376,weight,hipY-.091-.303*lift-slope*footZ,footZ-hipZ,tilt,1,.64*lift);
    const pump=(lead?1:-1)*Math.cos(phase-.64);
    const shoulder=blendJoint(blendJoint(-1.18,-.78+.86*pump,run),lead?-1.91:.13,wind);
    arm.position.z=.09*weight*(lead?1:-1)*wind;
    arm.rotation.x=blendJoint(arm.rotation.x,blendJoint(shoulder,-1.33,land)-.38*twitch,weight);
    hand.rotation.x=blendJoint(hand.rotation.x,-.84+.23*wind-.14*pump,weight);
  }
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
    const boot=group(knee,0,-.376,0);
    ball(boot,0,0,.056,.106,.091,.172,'#211817');
    ball(boot,0,-.05,.056,.105,.041,.178,'#110f10');
    for(let i=0;i<3;i++)drum(knee,0,-.32+i*.048,0,.102,.017,metal);
    for(let j=0;j<3;j++)box(arm,k*.08,-.296-j*.027,.01,.034,.015,.13,j?metal:brass);
    costume(knee,"shin");costume(boot,"boot");costume(hand,"hand"+k);
    limbs.push({k,leg,knee,boot,arm,hand,sleeve,shoulder,elbow,thigh});
  }
  let last=-1;
  function update(e,t,freeze,fall=0,low=false,entry){
    const m=e.type,sprinter=m===2&&!e.crawl,wind=!sprinter&&e.stage==='wind';
    const rest=!sprinter&&e.stage==='rest';
    const crawl=e.crawl;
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
    scarf.rotation.x=-.17+.23*Math.sin(a);
    p.visible=true;p.scale.setScalar(e.boss?1.29:1);p.position.set(e.x,altitude(e),e.z);p.rotation.y=sprinter?attackHeading(e):e.angle;
    body.position.z=0;
    body.position.y=bob;
    const local=e.hitSide!=null&&e.hit>0&&!fall;
    const twitch=Math.sin(pi*e.hit/.19)*(local?.24:1);
    body.rotation.x=!local&&e.hit>.085?-.13:wind?.22:rest?.21:.072+.054*Math.cos(a);
    body.rotation.z=(m===1?.107:.051)*Math.sin(a*.64+e.id);
    if(e.hit>0)body.rotation.z+=side*twitch*.114;
    if(m===1)body.rotation.x+=.106+.054*lurch;
    if(m===0){body.rotation.z+=.075*lurch;body.position.y-=.061*Math.max(0,lurch)}
    if(m===1&&!crawl)body.position.z+=.051*Math.sin(a*.74);
    if(rest)body.rotation.x+=.12*R.clamp(e.timer,0,1);
    {
      if(e.gait===1){body.rotation.z+=.095*Math.sin(a);body.position.y-=.075*Math.max(0,lurch)}
      if(e.gait===2){body.rotation.x+=.176;body.position.y-=.078;body.rotation.z+=.056*side}
      if(e.flinch===1)body.rotation.x+=twitch*.22;
      if(e.flinch===2)body.rotation.z-=twitch*.36*side;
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
      const k=l.k,swing=k*Math.sin(a)*.51;
      l.boot.rotation.x=0;
      l.leg.position.set(k*.147,.86,0);
      l.leg.rotation.x=swing*(m===0?.76:1)-.22*drop;
      l.knee.rotation.x=.11+Math.max(0,-swing*.72)+.53*Math.sin(slump*pi);
      l.arm.position.set(k*.34,1.381,0);
      l.arm.rotation.x=wind?-2.02:-(1.09+swing*.74);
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
    if(sprinter&&e.inside&&!e.vault)sprintPose(e,p,body,skull,scarf,limbs,side,fall,twitch,low);
    if(entry&&!fall){
      const {rise,pull,step,grip,spread,armAngle}=entry;
      const lead=style===1?-1:1;
      if(!crawl){
        body.rotation.x=blendJoint(body.rotation.x,.14+.13*pull,grip);
        body.rotation.z*=.18+.82*step;
        body.position.y*=1-grip;
        body.position.z-=.19*pull;
        skull.rotation.x-=.18*grip;
      }
      for(const {k,arm,hand,leg,knee} of limbs){
        const first=k===lead;
        if(crawl){
          // Pull along the sill on alternating elbows, keeping the belly low.
          const drag=k*Math.sin(tau*step+style);
          arm.rotation.x-=pull*(.48+.54*drag);
          hand.rotation.x+=pull*(.34-.48*drag);
          knee.rotation.x+=pull*(.33+.17*drag);
        }else{
          // Spread the palms onto the actual jambs, then draw a knee through.
          const brace=grip*(first?1:ease(rise/.98));
          arm.rotation.z=blendJoint(arm.rotation.z,k*spread,brace);
          arm.rotation.x=blendJoint(arm.rotation.x,armAngle,brace);
          hand.rotation.x=blendJoint(hand.rotation.x,-.16,brace);
          leg.rotation.x-=pull*(first?1.09:.54);
          knee.rotation.x+=pull*(sprinter?1.34:first?.98:.61);
        }
      }
    }
    // Recoil the struck shoulder after the walk/attack pose is solved. The
    // arms reset above each frame, including when a pooled actor is reassigned.
    if(local){
      const pressure=(e.hit/.19)**2*(low?.44:1);
      if(e.headHit){
        skull.rotation.x-=.29*pressure;
        skull.rotation.z-=.41*pressure*e.hitSide;
      }
      for(const {k,arm} of limbs){
        const amount=pressure*(.54+k*.46*e.hitSide)*(e.headHit?.5:1);
        arm.position.z-=.095*amount;
        arm.rotation.x+=.36*amount;
        arm.rotation.z+=k*.19*amount;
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
    const path=new Path2D(cutouts[id]||'');
    if(gear[id].model==='P90'){
      // Two lateral jets stay clear of the tall magazine bridge.
      for(const sign of [-1,1]){
        path.moveTo(6*sign,-10);path.lineTo(39*sign,-12);path.lineTo(68*sign,-7);
        path.lineTo(32*sign,0);path.lineTo(56*sign,18);path.lineTo(6*sign,9);path.closePath();
        path.moveTo(23*sign,-18);path.lineTo(42*sign,-35);
        path.moveTo(24*sign,21);path.lineTo(34*sign,30);
      }
      g.fillStyle=level?boosted:'#ff942e';g.fill(path);
    }else if(!cutouts[id]){
      const rays=4+id%7;
      for(let i=0;i<rays;i++){
        const a=tau*i/rays+id*.31+.13*Math.sin(5*i),r=43+22*Math.cos(4*i+id);
        path.moveTo(9*Math.cos(a-.23),9*Math.sin(a-.23));path.lineTo(r*Math.cos(a),r*Math.sin(a));
        path.lineTo(12*Math.cos(a+.14),12*Math.sin(a+.14));
      }
    }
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
  rig.name='weapon rig';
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
  const sleeves=[],forearms=[];
  const inverseArm=new T.Quaternion(),direction=new T.Vector3(),forward=new T.Vector3(0,0,1);
  function alignSleeves(){
    for(const {root,fore,s} of forearms){
      // Keep the cuff against the wrist. The elbow stays below and outside
      // the image even if the palm turns over a top magazine or a feed cover.
      inverseArm.multiplyQuaternions(rig.quaternion,root.quaternion).invert();
      direction.set(s*.86,-.99,.84).normalize().applyQuaternion(inverseArm);
      fore.position.copy(direction).multiplyScalar(.104);
      fore.quaternion.setFromUnitVectors(forward,direction);
    }
  }
  grip.name='trigger hand';support.name='support hand';
  function glove(root,left){
    const s=left?-1:1;
    const fore=group(root,s*.055,-.083,.125);fore.rotation.set(.51,s*.42,0);
    ball(fore,0,0,.127,.076,.074,.169,cloth);
    // Continue the sleeve past the frame when a long weapon rotates for reloading.
    if(root===grip||root===support){
      const extension=mesh(fore,new T.CylinderGeometry(.085,.073,.48,14),cloth,0,0,.36,1,1,1);
      extension.rotation.x=pi/2;extension.visible=false;sleeves.push(extension);
      fore.name='wrist cuff';
      forearms.push({root,fore,s});
    }
    for(let j=0;j<6;j++)ball(fore,0,0,j*.019,.064+j*.0025,.064+j*.0025,.029,j===0?rubber:cloth).rotation.y=j*.06;
    body(fore,0,0,-.023,.122,.105,.06,leather,.55);
    body(fore,-.02,.052,-.023,.061,.012,.042,rubber);
    ball(root,0,0,0,.059,.071,.084,skin);
    ball(root,s*.032,.014,.013,.041,.06,.078,leather);
    const digits=[],tips=[];
    for(let i=0;i<4;i++){
      const digit=group(root,-s*.029,.032-i*.026,-.058+i*.005,.24*s);
      digit.name=i?'finger '+i:'index finger';digits.push(digit);
      ball(digit,0,0,0,.035,.015,.019,skin);
      const tip=group(digit,-s*.024,0,0);
      ball(tip,-s*.012,0,.007,.023,.014,.016,leather);
      ball(digit,s*.024,0,.012,.019,.015,.021,graphite);
      tips.push(tip);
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
    // Stitched thumb pad, baked with the palm so no extra joints or draw
    // calls are needed when the support hand turns over the receiver.
    ball(root,s*.048,.047,.032,.018,.026,.038,skin).rotation.y=-s*.38;
    for(let i=0;i<6;i++){
      const a=i*.34-.75;
      box(root,s*.06,.047+.02*Math.sin(a),.034+.031*Math.cos(a),.003,.004,.002,stitch).rotation.x=-a;
    }
    // Keep the fingers separate from the static sleeve and palm.
    thumb.name='thumb';thumb.removeFromParent();
    for(const digit of digits)digit.removeFromParent();
    fore.removeFromParent();batch(fore);
    batch(root);root.add(thumb,fore);
    for(const digit of digits)root.add(digit);
    return (open,pulse,indexed=0)=>{
      thumb.rotation.y=s*(.4+.53*open);
      thumb.position.x=-s*(.021+.024*open);
      for(let j=0;j<4;j++){
        const finger=digits[j];
        const extend=R.clamp(open*(1.35-j*.11)-j*.055,0,1);
        tips[j].rotation.y=s*(.8-.84*extend+(j===0?.59:.09)*pulse);
        finger.rotation.y=s*(.24+open*(.74-j*.089)-(j===0?.49:.13)*pulse);
        finger.position.z=-.058+j*.005-.024*extend+(j===0?.012:0)*pulse;
        finger.rotation.x=open*(j-1.5)*.143;
        if(j===0){
          // Move the trigger finger along the frame while changing magazines.
          finger.position.x=s*(-.029+.043*indexed);
          finger.position.y=.032+.028*indexed;
          finger.position.z-=.022*indexed;
          finger.rotation.y-=1.62*s*indexed;
          tips[j].rotation.y*=1-indexed;
        }
      }
    };
  }
  const repairHand=group(camera);glove(repairHand,true);batch(repairHand);
  const grasp=glove(grip,false),reachHand=glove(support,true);
  // Dimensions and motion cues for the twelve wall models, in catalogue order.
  const paint={
    optic:new T.MeshPhongMaterial({color:'#1a2329',side:T.DoubleSide,shininess:26}),
    gilt:finish('#e1ac48',1,.92),blued:blue,graphite,black:finish('#303337',1,.26),nickel:finish('#a2a6a5',1,.86),
    sand:finish('#b09162',1,.36),clay:finish('#867663',1,.35),olive:finish('#60644c',1,.28),
    wood:finish('#a65a31',3,.38),amber:finish('#8d6438',1,.55),red:finish('#b6402b'),
    glass:new T.MeshPhongMaterial({color:'#6aa7ac',specular:'#acdfff',shininess:88,transparent:true,opacity:.19,depthWrite:false})
  };
  const kit={body,box,ball,mesh,drum,group,paint,edge,leather,tin,rubber,graphite,blue};
  const designs=[],lengths=[.29,.59,.42,.62,.51,.48,.39,.55,.254,.338,.411,.389,.602,.509,.483,.418,.532,.562];
  const enamelMap=tex(256,128,(g,w,h)=>{
    g.fillStyle='#452f31';g.fillRect(0,0,w,h);g.lineWidth=4;
    for(let i=-12;i<24;i++){
      g.strokeStyle=i%2?'#fff9d5':'#b7a197';
      g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16+36,64);g.lineTo(i*16,128);g.stroke();
    }
  });
  enamelMap.wrapS=T.RepeatWrapping;
  const mirrored=group(camera);let twin=null,twinGrip,graspLeft;
  function design(id){
    const root=group(pivot),shell=group(root),unit=group(root),cell=group(root),lens=group(root);
    const accent=new T.MeshBasicMaterial({color:gear[id].color});
    const classic=gear[id].classic?R.buildClassic(gear[id],{shell,unit,cell,root,accent},kit):null;
    const d=classic?.d??lengths[id],w=classic?.w??[.067,.112,.084,.084,.079,.138,.112,.126,.065,.072,.085,.092,.082,.131,.105,.126,.134,.125][id];
    const half=w*.5;
    let emblem,charm;
    if(classic){
      for(const part of [shell,unit,cell,classic.fore,classic.back])batch(part);
    }else{
      const panelColor=[blue,leather,graphite,cloth,edge,graphite,tin,graphite,edge,blue,cloth,tin,blue,leather,graphite,rubber,tin,blue][id];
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
      if(id===0){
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
      if(id===1||id===3||id===5){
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
      emblem=group(root,-half-.009,.012,-d*.37, -pi/2);
      charm=customTrim(root,id,w,d,accent,tin,edge,rubber);
      const radius=w*[.36,.41,.34,.52,.47,.43,.46,.5][id%8];
      const disk=drum(emblem,0,0,0,radius,.008,blue);disk.rotation.x=pi/2;
      mesh(emblem,new T.TorusGeometry(radius,.003,5,26),tin,0,0,.004,1,1,1);
      for(let j=0;j<id%8+3;j++){
        const a=j*tau/(id%8+3);
        const dot=box(emblem,Math.cos(a)*radius*.64,Math.sin(a)*radius*.64,.006,radius*.31,.004,.003,accent);
        dot.rotation.z=a;
      }
      batch(emblem);
    }
    const motif=group(root);
    const gilt=paint.gilt;
    for(const k of [-1,1]){
      // Burnished side plates and an individual punched inventory number.
      body(motif,k*(half+.003),-.009,-.065,.008,.047,.183,gilt);
      for(let j=0;j<6;j++)box(motif,k*(half+.009),-.008,.014-j*.021,.005,.006+((id+1>>j)&1)*.021,.007,blue).rotation.x=.4;
      box(motif,k*half,.025,-d*.36,.01,.014,d*.44,gilt);
    }
    const enamel=new T.MeshBasicMaterial({color:0xffb34d});
    for(let side of [-1,1]){
      for(let n=0;n<3;n++){
        const q=box(motif,side*(half+.009),.005,-.006+n*.019,.008,.055,.007,enamel);
        q.rotation.x=-.4;
      }
      body(motif,side*half,.033,-d*.39,.012,.018,d*.32,tin,.22);
      for(let j=0;j<4;j++)box(motif,side*(half-.014),.053,-.12-j*.023,.014,.005,.009,enamel);
    }
    const silk=new T.MeshBasicMaterial({map:enamelMap.clone(),color:0xffba52});
    for(const k of [-1,1]){
      box(motif,k*(half+.008),-.037,-d*.23,.005,.03,d*.42,silk);
      box(motif,k*(half-.007),.05,-d*.29,.012,.005,d*.51,silk);
    }
    // Keep tier trim on the receiver instead of spanning holes or the sight window.
    if(classic){
      const pistol=gear[id].family===0;
      motif.scale.set(1,pistol?.38:id===33?.19:.55,pistol?.66:id===33?.49:.83);
      motif.position.set(0,pistol?-.009:id===33?-.011:-.006,id===33?.127:0);
    }
    batch(motif);motif.visible=false;
    const inlays=[];
    for(let j=0;j<3;j++){
      const layer=group(motif);
      for(const k of [-1,1]){
        for(const s of [-1,1]){
          if(j===2){
          const beam=box(layer,k*(half+.012),.02*s,-d*.28,.009,.006,d*.53,enamel);
          beam.rotation.x=.11*s;
        }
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
    // Cache the feed envelope in its own frame. For cinematic props the
    // cartridge consists of several pieces, all inside the housing below.
    cell.name='feed assembly';
    const feedBounds=classic?cell.getObjectByName('magazine').geometry.boundingBox:
      new T.Box3(new T.Vector3(-w*.42,-.058,-.038),new T.Vector3(w*.42,.058,.038));
    // The spent magazine leaves the grip independently of the incoming one.
    // Share the immutable geometry. Never add moving meshes to archive copies.
    let spent,releaseButton;
    if(id===18){
      spent=cell.clone(true);root.add(spent);spent.visible=false;
      spent.name='spent magazine';spent.getObjectByName('magazine').name='spent body';
      cell.name='fresh magazine';
      const round=drum(cell,0,.082,0,.0056,.032,brass);
      round.rotation.x=pi/2;round.name='top round';
      const well=group(root,...classic.mag);well.name='magazine well';
      for(const side of [-1,1])box(well,.017*side,.004,0,.004,.008,.049,blue);
      releaseButton=drum(root,-.023,-.051,.018,.006,.008,tin);
      releaseButton.rotation.z=pi/2;releaseButton.name='magazine catch';
    }
    const flash=glow(root,0,classic?0:.02,-d,.52,.52,'#ffae4a',.93);
    const spark=glow(root,0,classic?0:.02,-d,.26,.26,'#fff4cb',1);
    return {classic,root,unit,cell,feedBounds,spent,releaseButton,lens,flash,spark,accent,d,w,emblem,motif,inlays,enamel,silk,charm,vents};
  }
  function finishStage(model,id,level,t,still){
    const {accent,motif,enamel,silk,inlays}=model;
    const wave=still?0:Math.sin(t*(level===3?6:3)+id);
    motif.visible=level>0;
    accent.color.set(level?R.tierColors[level]:gear[id].color);
    if(!level)return;
    enamel.color.copy(accent.color).multiplyScalar(level===1?1:1+.19*wave);
    silk.color.copy(accent.color);
    if(level>1)silk.color.lerp(new T.Color(gear[id].color),.42+.21*wave);
    silk.map.offset.x=still||level===1?0:(t*.18*level)%1;
    inlays.forEach((q,j)=>{
      q.visible=level>j;
      q.scale.y=still||level<3?1:1+.22*Math.sin(t*6-j);
    });
  }
  const motion=new R.ShotMotion();
  let current=-1,swap=0,lastYaw=0,lastPitch=0,swayX=0,swayY=0,scope=0,run=0;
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
  let interruptedAt=-10,pickup=null,sipAt=-10,blend=0,spring=0,revealAt=-10,boostAt=-10,inspecting=0;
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
  // Preserve the individual gestures of the eighteen cinema props.
  const response=[
    [-.064,.06,.19],[.012,-.025,-.11],[.055,.024,-.13],[-.048,.011,.17],
    [.016,.023,-.15],[-.01,-.033,.08],[.084,.021,.16],[-.09,.051,.1],
    [.088,.028,-.18],[-.057,.046,.19],[.003,-.026,.09],[.067,.009,-.17],
    [-.008,.041,-.04],[.014,.032,.17],[-.072,.04,-.11],[.063,-.04,.15],
    [.047,.068,-.14],[-.07,-.022,-.19]
  ];
  const palm=new T.Vector3(),station=new T.Vector3(),noGesture=()=>0;
  const feedMatrix=new T.Matrix4(),corner=new T.Vector3();
  function frameFeed(v,aspect,weight){
    if(weight<=0||!v.cell.visible)return;
    // Solve the four frustum planes in hand-camera space. Splitting the
    // correction between height and depth keeps rear magazines within reach.
    const slope=Math.tan((v.classic?(aspect<1?73:67):70)*pi/360)*.965;
    const {min,max}=v.feedBounds;
    rig.updateMatrix();v.cell.updateMatrix();
    feedMatrix.multiplyMatrices(rig.matrix,v.cell.matrix);
    let lower=0,side=0;
    for(let i=0;i<8;i++){
      corner.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyMatrix4(feedMatrix);
      lower=Math.max(lower,corner.z-corner.y/slope);
      side=Math.max(side,corner.z+Math.abs(corner.x)/(aspect*slope),corner.z+corner.y/slope);
    }
    // The same correction applies to the complete rig, including both palms.
    const retreat=Math.max(side,lower*.69);
    rig.position.z-=retreat*weight;
    rig.position.y+=Math.max(0,lower-retreat)*slope*weight;
  }
  function coltPose(v,m,aspect,f,path,smooth){
    const {release,seat,rack,close}=R.loadMarks;
    const {mag,hand}=v.classic,{cell,spent}=v;
    const portrait=aspect<1,empty=m.reloadEmpty;
    const up=path(0,.2,.72,1),cant=path(.055,release,.7,.99);
    const catchPress=path(.15,release,.24,.31);
    const seated=path(seat-.034,seat,seat+.012,seat+.066);
    // Only blend the free stance into this pose. There is no second roll
    // on the grip and the camera still owns the player's direction.
    rig.position.lerp(station.set(portrait?.027:.063,portrait?.009:.041,portrait?-.524:-.592),up);
    rig.position.y+=.006*seated;
    rig.rotation.x+=(.104-rig.rotation.x)*up;
    rig.rotation.y+=((portrait?.53:.67)-rig.rotation.y)*up;
    rig.rotation.z+=(-.35-rig.rotation.z)*cant;
    grip.position.fromArray(hand);
    grip.rotation.set(0,0,0);
    grasp(.095*catchPress,motion.right.press,path(0,.106,.878,.994));
    v.releaseButton.position.x=-.023+.005*catchPress;

    // The empty magazine clears the well along its axis, then falls away.
    // During a tactical exchange the palm takes it down to the belt instead.
    const out=smooth((f-release)/.16),fall=Math.max(0,(f-release)/.205);
    const retreat=empty?Math.min(.7,.053*fall+.48*fall*fall):.435*out;
    const side=empty?0:smooth((out-.26)/.74);
    spent.position.set(-.047*side,mag[1]-retreat,mag[2]+.022*side);
    spent.rotation.set(-.12*side,0,.085*side);
    spent.visible=!!m.reload&&f<(empty?.46:.38);
    // Pass the magazines below the frame. Both hands stay on their own
    // side of the well. The last part of the stroke is strictly axial.
    const lift=smooth((f-.38)/.092),insert=smooth((f-.472)/(seat-.472));
    const lead=1-smooth(insert/.67);
    cell.visible=!m.reload||f>=.38;
    cell.position.set(-.047*lead,mag[1]-.297*(1-lift)-.138*(1-insert),mag[2]+.022*lead);
    cell.rotation.set(-.12*lead,0,.085*lead);
    if(!m.reload){cell.position.fromArray(mag);cell.rotation.set(0,0,0)}
    const held=f<.38?spent:cell;
    const reach=path(.005,release,seat+.025,.94);
    palm.set(-.046,-.024,.008).applyQuaternion(held.quaternion).add(held.position);
    if(empty&&f<.38){
      palm.set(-.046-.047*out,-.024+mag[1]-.435*out,.008+mag[2]+.022*out);
    }
    const around=path(.015,.115,.13,release)+path(seat+.025,.76,.82,.95);
    support.position.set(-.047,-.092,.006).lerp(palm,reach);
    support.position.x-=.032*around;
    support.rotation.set(-.24+.21*reach,-.29+.17*reach,.31-.27*reach);
    const releaseSlide=empty?path(seat+.028,rack,.806,close):0;
    support.position.lerp(station.set(-.071,-.062,.023),releaseSlide);
    reachHand(.52*around+.18*releaseSlide+.29*inspecting,0);
    support.position.y-=.1*inspecting;
  }
  // All four actions share the simulation's contact marks. The P90 clears
  // the bridge vertically, the AK unhooks, the M4 keeps its axis through the
  // well and the MG4 hand moves back to the hinged lid after feeding the box.
  function feedPose(v,f,path,empty,aspect){
    const {mag,contacts,feed}=v.classic,{cell,unit}=v;
    const {grip:take,release,seat,rack,close}=R.loadMarks;
    const top=feed==='top',belt=feed==='belt',hook=feed==='banana';
    const lift=path(belt?.305:release,.406,.48,seat);
    const out=path(belt?.35:.303,.435,.475,.58);
    const rock=hook?path(release,.326,.553,seat):0;
    const lid=belt?path(.008,take,release,.306)+path(seat,rack,close,.989):0;
    const hold=path(belt?.22:.02,belt?.305:.195,seat,belt?rack:.798);
    const rackHand=empty&&!belt?path(seat,rack,.871,.984):0;
    const pose=path(.018,.228,.699,.978);
    const snap=path(.603,seat,.655,.704);
    cell.position.set(mag[0]-(top?.149:belt?.14:hook?.113:.085)*out,
      mag[1]+(top?.119:belt?-.157:hook?-.139:-.174)*lift,
      mag[2]+(top?.042:belt?.019:.035)*out-.064*rock*(1-lift));
    cell.rotation.set(.56*rock-.057*out,(top?-.31:.17)*out,(top?-.21:belt?.095:.18)*out);
    palm.fromArray(contacts).applyQuaternion(cell.quaternion).add(cell.position);
    support.position.lerp(palm,hold);
    station.set(-v.w*.64,belt?.061:.014,belt?.045:hook?-.026:-.061)
      .applyQuaternion(unit.quaternion).add(unit.position);
    support.position.lerp(station,Math.max(lid,rackHand));
    support.rotation.set(-.35+hold*(top?.6:.33)+.33*rock-.37*lid,
      -.31+hold*(top?-.59:.15)+cell.rotation.y,.43+hold*(top?-1.31:belt?.09:.29)+cell.rotation.z-.97*lid);
    reachHand(.72*path(.012,.093,.145,release)+.61*path(seat,.74,.77,.948),0);
    rig.position.y+=.009*snap-(top?.041:belt?-.026:0)*pose;
    rig.rotation.x-=.038*snap;
    rig.rotation.z+=((top?-.19:belt?.21:hook?.34:.23)-rig.rotation.z)*pose;
    rig.position.x+=((aspect<1?.04:.11)-rig.position.x)*pose;
    // Leave space for the bottom of the long STANAG body and the belt box.
    // For a top feed, open the space on the left of the optical axis.
    rig.position.z-=((aspect<1?.117:0)+(belt?.117:top?.04:hook?.022:.076))*pose;
    rig.position.x-=(top?.072*out:belt?.066*lid:0);
    rig.position.y+=(belt?.013:top?0:.018)*lift;
  }
  const view=(m,t,pending,aspect,dt,opts,preparing=false)=>{
    const a=m.item,p=m.player;
    const ease=1-Math.exp(-dt*12),still=opts.reduce;
    motion.sample(m,t,pending,still);
    const right=motion.right,otherHand=motion.left;
    if(current!==a.id){
      if(current>=0)designs[current].root.visible=false;
      current=a.id;lastYaw=p.yaw;lastPitch=p.pitch;
      revealAt=pickup?.id===current?t:seen.has(current)||t<.7?-10:t;seen.add(current);
    }
    const v=designs[current]??=design(current);
    view.model=v.classic;
    const dual=a.id===0&&a.plus;
    for(const sleeve of sleeves)sleeve.visible=!!v.classic;
    const small=gear[current].family===0&&!!v.classic;
    grip.scale.setScalar(small?.79:1);support.scale.setScalar(small?.76:1);
    // The cached right model may still be hidden after a slot change.
    v.root.visible=true;
    if(dual&&!twin){
      twin=v.root.clone(true);mirrored.add(twin);
      twinGrip=group(mirrored);graspLeft=glove(twinGrip,false);twinGrip.scale.x=-1;
    }
    mirrored.visible=dual;support.visible=!dual;
    const job=m.pack?.item===a?m.pack:null,press=job?R.clamp((R.cycleTime-job.left)*3.7,0,1):0;
    rig.visible=press<1;if(!rig.visible)mirrored.visible=false;
    if(v.vents){
      const {housing,metal,haze}=v.vents,heat=a.heat||0;
      housing.visible=heat>0;
      metal.color.setRGB(.09+heat*.91,.01+heat*heat*.35,.006);
      haze.visible=heat>.34&&!still;
      haze.scale.set(.48*heat,.24*heat,1);
    }
    const standard=v.classic;
    const [twist,lift,tempo]=standard?[standard.twist,.04*(1-standard.twist),1.18/standard.mass]:profiles[current];
    const raw=m.reload?R.clamp(1-m.reload/m.reloadDuration,0,1):0;
    const f=raw**gear[current].reloadPhase;
    finishStage(v,current,a.level,t,still);
    const duplicate=dual&&twin.children[v.root.children.indexOf(v.motif)];
    if(duplicate)duplicate.visible=true;
    v.inlays.forEach((q,j)=>{
      if(duplicate){
        const other=duplicate.children[v.motif.children.indexOf(q)];
        other.visible=q.visible;other.scale.y=q.scale.y;
      }
    });
    if(preparing||motion.fresh||m.focus||m.reload||m.inspection){revealAt=boostAt=sipAt=-10}
    const age=right.age,follow=right.follow;
    const puff=R.clamp((Math.min(age,otherHand.age)-.022)/.374,0,1);
    plume.visible=!still&&puff>0&&puff<1;
    if(plume.visible){
      const parent=motion.latest.left?mirrored:rig;
      if(plume.parent!==parent)parent.add(plume);
      const pressure=Math.min(1,(motion.history.length-1)*.14+(a.heat||0)*.4);
      plume.position.set(.028*Math.sin(3*puff),.025+(.154+.084*pressure)*puff,-v.d-.08*puff);
      plume.scale.setScalar(.043+(.122+.11*pressure)*puff);
      smokeMat.opacity=(1-puff)*(.19+.12*pressure)*Math.min(1,puff*8);
    }
    const smooth=x=>{x=R.clamp(x,0,1);return x*x*(3-2*x)};
    const path=(inAt,peak,hold,outAt)=>smooth((f-inAt)/(peak-inAt))*(1-smooth((f-hold)/(outAt-hold)));
    const colt=current===18;
    const generic=colt?noGesture:path;
    const tilt=generic(0,.26,.69,1),draw=generic(.14,.41,.48,.76);
    const arc=generic(.19,.38,.48,.61),reach=generic(.52,.63,.68,.81);
    const wind=generic(.06,.29,.31,.52),windBack=generic(.53,.67,.72,.96);
    const flutter=Math.sin(f*pi*6)*draw;
    const reveal=still?0:Math.sin(pi*R.clamp((t-revealAt)/.84,0,1));
    const upgrade=still?0:Math.sin(pi*R.clamp((t-boostAt)/1.15,0,1));
    if(t-revealAt>.85)pickup=null;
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
    const weightFactor=motion.profile.mass,feel=gear[current].feel;
    const heft=R.clamp(feel.aimMs/170,.63,1.75);
    const sprint=m.running&&!m.focus&&!m.reload&&!still&&
      Math.min(right.age,otherHand.age)>R.clamp(feel.rest*.63,.12,.29);
    const previous=blend;blend+=((sprint?1:0)-blend)*ease;
    spring+=(blend-previous)*.14;spring*=Math.exp(-dt*9);
    const drift=still?0:Math.sin(t*2.42)*.0035*weightFactor;
    // The draw ends at the existing fire gate. The simulation, sight, FOV and
    // spread all share one ADS clock. Sway follows angular speed, not frame count.
    swap=smooth(m.drawLeft)**(1.18/heft);
    scope=m.aim*(1-swap);
    run=preparing||motion.fresh?0:run+((sprint?1:0)-run)*(1-Math.exp(-dt*18/heft));
    const followRate=1-Math.exp(-dt*17/heft),step=Math.max(dt,.001);
    swayX+=(R.clamp((p.yaw-lastYaw)/step,-6,6)/60-swayX)*followRate;
    swayY+=(R.clamp((p.pitch-lastPitch)/step,-6,6)/60-swayY)*followRate;
    lastYaw=p.yaw;lastPitch=p.pitch;
    const bob=still?0:(1-scope*.8),stride=m.stride;
    const kick=right.press,bolt=right.bolt,scale=aspect<1?.76:1;
    const focusY=(standard?standard.line+.013:dual?.156:current>=12?.183:[2,3,4,7,8,9,10,11].includes(current)?.119:.076)*scale;
    const settle=colt?0:Math.sin(pi*R.clamp((f-.72)/.27,0,1));
    rig.scale.setScalar(scale);
    rig.position.set((.173*Math.min(aspect,1)-.034*tilt)*(1-scope)+bob*(.012*Math.sin(stride)-swayX*.31),
      -.177+(.157-focusY)*scope+.069*tilt-.014*settle-.28*swap*swap-.042*run+bob*(Math.sin(stride*2)*.007+swayY*.21+Math.sin(t*2.4)*.003),
      -.405-.042*scope-.056*tilt);
    rig.rotation.set(.088-.037*scope+.27*tilt-.48*swap-.14*run,.195*(1-scope)+.39*tilt+.39*run,-.043*(1-scope)+.88*tilt-.31*run+bob*Math.sin(stride)*.018);
    if(standard){
      const [x,y,z,yaw,pitch]=standard.stance,free=1-scope;
      rig.position.x+=(x-.173)*Math.min(aspect,1)*free;
      rig.position.y+=(y+.177)*free;
      rig.position.z+=(z+.405)*free;
      rig.rotation.y+=(yaw-.195)*free;
      rig.rotation.x+=(pitch-.088)*free;
    }
    rig.position.y-=.29*raise+spring;
    rig.position.x+=.055*raise+drift+.018*arc;
    rig.rotation.z+=.16*raise-.115*settle+.051*arc+drift*2;
    rig.rotation.z+=tilt*(twist-.56)*.79+.04*flutter;
    rig.rotation.y+=twist*(wind*.21-windBack*.17);
    rig.position.y+=lift*tilt;
    rig.position.z-=.04*wind;
    if(pickup?.id===current&&pickup.box){
      rig.position.z-=reveal*.18;rig.rotation.z-=reveal*.21;
    }
    const present=Math.max(reveal*(pickup?.box ? .63 : .42),upgrade*.65,inspecting);
    view.needsReady=present>.00001||raise>0||run>.00001||swap>0||m.reload>0;
    if(present>0){
      const turn=1.37+(still?0:(.14+.045*twist)*Math.sin(focusTime*2.83*tempo));
      const zoom=scale*Math.min(1.18,aspect*1.06,standard?1.24*aspect/(v.d+standard.rear):2);
      rig.scale.setScalar(scale+(zoom-scale)*present);
      rig.position.lerp(new T.Vector3((v.d*.39-.035)*zoom,-.042,-.6-.1*v.d),present);
      rig.rotation.y+=(turn-rig.rotation.y)*present;
      rig.rotation.z+=(-.038+(still?0:.136*Math.sin(focusTime*2.53))-rig.rotation.z)*present;
      rig.rotation.x+=(.24+(still?0:(.19+lift)*Math.sin(focusTime*2.24))-rig.rotation.x)*present;
    }
    rig.rotation.x+=.06*settle-.12*arc;
    rig.rotation.y+=.08*run*Math.sin(stride)-.15*arc;
    if(!still&&t-interruptedAt<m.drawDuration){
      const catchUp=1-smooth((t-interruptedAt)/m.drawDuration);
      rig.rotation.z+=.49*catchUp;rig.position.x-=.093*catchUp;
      rig.position.z-=.075*catchUp;
    }
    rig.position.z-=press*.36;rig.position.x-=press*.125;
    rig.position.y-=press*.18;
    rig.rotation.z+=press*.6;
    const z=gear[current].family===0?.018:-.153;
    grip.position.set(.019,-.119,.069);support.position.set(-.058-.151*draw-.036*arc,-.106-.106*draw+.036*settle+.04*reach,z+.097*draw-.05*reach);
    if(standard)support.position.set(-v.w*.52-.012,standard.holdY,standard.reach);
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
      if(standard.feed==='rear'||current===34){
        rig.rotation.z+=(.22-rig.rotation.z)*tilt;
        rig.rotation.y+=(.27-rig.rotation.y)*tilt;
        rig.position.x-=.092*tilt;
        rig.position.z-=.109*tilt;
      }
      const family=gear[current].family;
      if(family===3){
        support.position.z+=.072*Math.sin(f*pi*4)*draw;
        support.rotation.x-=.57*wind+.35*Math.sin(f*pi*4)*draw;
      }else if(family===4){
        support.position.x-=.085*arc;support.rotation.z+=.55*draw;
        rig.rotation.z-=.27*windBack;rig.position.y-=.035*wind;
      }else if(family===0){
        support.position.z+=.035*reach;support.rotation.y+=.49*windBack;
      }else{
        support.rotation.z+=(family===2?.67:-.5)*arc;
        support.position.z-=.08*reach;
      }
    }
    const {grip:take,release,seat,rack,close,first,last,press:contact}=R.loadMarks;
    const latch=m.reloadEmpty?path(gear[current].shells?last:.68,rack,.8,close):0;
    if(m.reload&&!colt){
      const empty=m.reloadEmpty?1:.34;
      support.position.z+=.054*empty*latch-.019*reach;
      support.rotation.y+=.33*twist*latch;grip.rotation.x=-.18*empty*draw;
      rig.rotation.x+=empty*latch*.065*weightFactor;
      rig.position.y-=.023*empty*draw;
    }else grip.rotation.x=0;
    support.position.y-=.1*inspecting;
    support.position.z-=v.d*.12*inspecting;
    // The wrist turns before the support palm takes up the remaining load.
    grip.rotation.x+=small?-.16*right.lift:-.038*right.brace;
    support.position.z+=(gear[current].family===3?.023:.009)*right.brace*(1-tilt);
    support.rotation.x-=.095*right.brace;
    grasp(.16*reveal+.19*tilt,kick);reachHand(.62*arc+.43*reach+.29*inspecting,right.brace*.32);
    if(!standard){
      v.emblem.rotation.z=-((a.turn||0)%18)*.37-tau*smooth(f)-kick*1.8+(current===3||current===7?t*.8:0);
      const grasped=path(take,release,.5,seat);
      v.cell.position.set(0,-.118,z).lerp(new T.Vector3(support.position.x+.058,support.position.y-.014,support.position.z),grasped);
      v.cell.rotation.set(.4*windBack*twist*grasped,reach*twist*grasped,draw*(.48+twist*.47)*grasped);v.unit.position.z=.041*bolt+.024*path(.68,rack,.8,close);
      v.unit.rotation.z=follow*.045*twist;v.unit.rotation.x=follow*.05;
    }else{
      const {mag,back,fore,feed}=standard;
      const {shells,lid,cycle:stops}=gear[current],top=feed==='top',drum=feed==='drum';
      rig.position.z-=tilt*(top?.19:shells?.035:.11);
      rig.position.y+=tilt*(top?-.014:shells?.011:.054);
      back.visible=present>.55;
      grip.position.set(...standard.hand);
      if(standard.aperture)standard.aperture.visible=scope>.86;

      // The same two mechanical stops drive the sound and the moving part.
      // An empty action is worked once at the end of the reload.
      let cycle=0;
      if(stops&&a.ammo){
        const [rear,front]=stops;
        cycle=smooth((age/rear-.42)/.58)*(1-smooth((age-rear-.025)/(front-rear-.025)));
      }
      const stroke=Math.max(cycle,latch);
      fore.position.z=current===19?.078*stroke:0;
      fore.rotation.x=feed==='lever'?.49*stroke:0;
      if(feed==='lever')grip.rotation.x+=.34*stroke;
      const open=small&&!a.ammo?smooth(age/.035)*(1-smooth((f-.8)/(close-.8))):0;
      v.unit.position.z=current===44?.097*stroke:.045*Math.max(bolt,open,stroke);
      if(lid){
        const angle=.83*path(take,release,rack,close);
        v.unit.rotation.x=-angle;
        v.unit.position.set(0,.224*Math.sin(angle)+.043*(1-Math.cos(angle)),
          -.224*(1-Math.cos(angle))+.043*Math.sin(angle));
      }else v.unit.rotation.x=0;
      v.unit.rotation.z=0;

      // Settle both ends of the sight axis on the camera ray. No idle drift in ADS.
      rig.rotation.x-=.051*scope;
      rig.position.x-=scope*(drift+bob*(.012*Math.sin(stride)-swayX*.31));
      rig.position.y+=scope*(.02+.013*scale-bob*(Math.sin(stride*2)*.007+swayY*.21+Math.sin(t*2.4)*.003));
      rig.rotation.z-=scope*(drift*2+bob*Math.sin(stride)*.018);
      // Slide the eye closer to the glass without changing the world zoom.
      if(standard.optic)rig.position.z+=scope*(aspect<1?.074:.047);
      if(present)rig.position.x-=standard.rear*.38*present;
      if(colt){
        const free=(1-scope)*(1-present);
        rig.position.x-=(aspect<1?.032:.019)*free;
        rig.position.y+=(aspect<1?.027:.052)*free;
        rig.position.z-=(aspect<1?.111:.158)*free;
        coltPose(v,m,aspect,f,path,smooth);
      }else if(standard.contacts&&m.reload){
        feedPose(v,f,path,m.reloadEmpty,aspect);
      }else{
        // Tube, drum and detachable box feeds retain their own number of strokes.
        const hand=shells?path(.01,first,last,rack):path(.01,.19,seat+.02,m.reloadEmpty||lid?rack:.83);
        let pull=path(lid?.3:release,.405,.48,seat);
        v.cell.visible=!shells;
        if(shells&&m.reload){
          const {from,period,count}=m.loadPlan;
          const at=R.clamp((raw-from)/period,0,count),u=at-Math.floor(at);
          // The round vanishes into the gate at contact. Only the empty hand returns.
          v.cell.visible=at>0&&at<count&&u<contact;
          pull=1-smooth(u/contact)+smooth((u-contact)/(1-contact));
        }
        const clear=smooth((pull-.32)/.68);
        const drop=small?.129:drum?.174:.151;
        if(small){
          // Keep the wrist aligned with the pistol even with a longer double stack.
          grip.rotation.x=0;
          rig.rotation.z+=(-.27+.12*twist-rig.rotation.z)*tilt;
          rig.position.x+=((aspect<1?.027:.085)-rig.position.x)*tilt;
          rig.position.z-=.099*tilt;
          rig.position.y+=.042*tilt;
        }
        v.cell.position.set(mag[0]-(top?.109:drum?.151:shells?.106:.123)*clear,
          mag[1]+(top?.113:shells?-.074:-drop)*pull,mag[2]+(top?.046:.081)*pull);
        v.cell.rotation.set(.22*pull*twist,.23*clear,(drum?.14:.29)*clear);
        support.position.z+=fore.position.z;
        const graspY=top?.012:shells?-.049:small?-.012:drum?-.103:-.058;
        const wrist=palm.set(drum||lid?-.091:shells?-.077:-.047,graspY,top?-.057:shells?.048:0);
        wrist.applyEuler(v.cell.rotation).add(v.cell.position);
        support.position.lerp(wrist,hand);
        support.rotation.x+=v.cell.rotation.x*hand;
        support.rotation.z+=top?-hand*.81:.24*clear*hand;
        if(lid){
          wrist.set(-.039,.057,.059).applyEuler(v.unit.rotation).add(v.unit.position);
          support.position.lerp(wrist,path(.01,take,release,.3)+path(seat,rack,close,.99));
        }else if(current!==19&&feed!=='lever'){
          const charging=m.reloadEmpty?path(shells?last:seat,rack,close,.99):0;
          // The Intervention handle follows the full bolt stroke. The
          // semi-automatics only need a charging gesture on an empty reload.
          wrist.set(-v.w*.6,current===44?.026:.004,(current===44?.04:-.054)+v.unit.position.z);
          support.position.lerp(wrist,Math.max(charging,current===44?cycle:0));
        }
      }
    }
    // The Colt follows its own path into and out of the belt. A shell in
    // a tube can disappear only at the contact phase of its individual stroke.
    if(!colt&&!dual&&!gear[current].shells){
      frameFeed(v,aspect,(1-scope)*(1-present)*(1-swap)*(1-run)*(1-raise)*(1-press));
    }
    v.lens.rotation.z=.16*Math.sin(t*2+f*tau);
    view.right=v.flash;view.left=null;
    muzzle(v.flash,v.spark,right,a,scope);
    if(!standard){
      v.charm.rotation.y=-(.11+present*1.39);
      if(current===10){
        v.charm.position.y=-.028*scope;
        v.charm.scale.x=1+.24*Math.sin(t*17)+.28*kick;
      }
      if(current===14)v.charm.rotation.y+=Math.sin(t*2.2)*.31+kick*.86;
      else if(current===12||current===17)v.charm.rotation.z=t*.85+f*tau;
      else if(current===16){
        // Keep the launch ring empty until the thrown burger clears the sight.
        const next=a.ammo?smooth((t-(a.firedAt??-1)-.28)/.22):smooth((f-.56)/.18);
        v.charm.scale.setScalar(next);
        v.charm.rotation.y=t*1.65+f*tau;
      }
      else if(current>=8)v.charm.rotation.x=.078*Math.sin(t*3)+.32*draw+.4*kick;
    }
    if(m.recovery||m.outro){
      const lower=m.recovery?Math.min((R.revivalTime-m.recovery)*3.2,m.recovery*2.1):m.outro*6;
      rig.position.y-=.5*smooth(lower);rig.rotation.z+=.31*smooth(lower);
    }
    if(dual){
      rig.position.x+=scope*.147+present*.223;rig.rotation.y+=scope*.15;
      rig.position.z-=present*.15;
      mirrored.position.copy(rig.position);mirrored.position.x*=-1;
      mirrored.rotation.set(rig.rotation.x,-rig.rotation.y,-rig.rotation.z);
      mirrored.scale.copy(rig.scale);
      twinGrip.position.copy(grip.position);graspLeft(.16*reveal+.19*tilt,otherHand.press);
      twinGrip.rotation.x=-.038*otherHand.brace;
      const part=obj=>twin.children[v.root.children.indexOf(obj)];
      part(v.unit).position.z=.041*otherHand.bolt+.024*path(.68,rack,.8,close);
      part(v.unit).rotation.set(otherHand.follow*.05,0,-otherHand.follow*.045*twist);
      part(v.cell).rotation.copy(v.cell.rotation);
      part(v.cell).position.copy(v.cell.position);part(v.cell).position.x*=-1;
      view.left=part(v.flash);
      muzzle(view.left,part(v.spark),otherHand,a,scope);
      recoil(mirrored,otherHand,current,-1,scope);
    }
    recoil(rig,right,current,1,scope);
    if(standard&&!m.recovery&&!m.outro){
      // Lock *after* the mechanical stroke. Travel and roll about the optical
      // axis remain visible even when front and rear sights are fully aligned.
      const lock=smooth((scope-.74)/.19)*(1-tilt)*(1-present)*(1-press)*(1-raise);
      if(lock>0){
        rig.rotation.x*=1-lock;rig.rotation.y*=1-lock;
        const y=standard.line*scale;
        rig.position.x+=(Math.sin(rig.rotation.z)*y-rig.position.x)*lock;
        rig.position.y+=(-Math.cos(rig.rotation.z)*y-rig.position.y)*lock;
      }
    }
    alignSleeves();
    const powerGrip=m.power&&t-m.powerAt<.28?(t-m.powerAt)/.28:0;
    const fix=!m.recovery&&m.status==='play'?m.repair||powerGrip:0;
    repairHand.visible=!!fix&&!still;
    if(repairHand.visible){
      const reach=Math.sin(pi*fix);
      repairHand.position.set(-.22*Math.min(1,aspect),-.37+.195*reach,-.39-.111*reach);
      repairHand.rotation.set(.12,-.32,.47*reach)
    }
    view.worldFov=70-(gear[current].family===7?34:standard?.optic?21:12)*scope+3*run;
    view.scope=scope;view.sighted=!!standard&&scope>.93;
    camera.fov=view.worldFov+(standard?(1-scope)*(aspect<1?3:-3):0);
    camera.updateProjectionMatrix();
    return motion.latest?.left?view.left:view.right;
  };
  function recoil(model,h,id,sign,scope){
    model.position.z+=.067*h.press;
    model.rotation.x+=.105*h.lift;
    model.rotation.y+=sign*h.side;model.rotation.z+=sign*h.roll;
    // Lower the receiver slightly as the muzzle rises behind the sight.
    model.position.y-=.036*scope*h.lift;
    if(response[id]){
      const [yaw,snap,twirl]=response[id];
      const swing=h.follow*(1-.61*scope);
      model.rotation.y+=sign*yaw*(h.press+.65*swing);
      model.rotation.x+=snap*h.lift;
      model.rotation.z+=sign*twirl*swing;
      model.position.x+=sign*yaw*.22*swing;
      model.position.y+=.011*swing;
    }
  }
  function muzzle(flash,spark,h,a,scope){
    flash.visible=h.glow>0||h.core>0;
    spark.visible=h.core>0;
    if(!flash.visible)return;
    const g=gear[a.id],top=g.model==='P90';
    const energy=g.classic?([.71,.81,1,1.14,1.06][g.family]??1.13):1;
    const size=(.158-.05*scope)*energy*(1+.045*a.level)*(a.special?1.09:1);
    // The world tracer still uses the exact bore. Only the luminous gas
    // extends ahead of the short barrel. Fade the halo after the jets vanish.
    const halo=size*Math.max(h.core,h.glow)*(top?1.38+.53*scope:1);
    flash.material=fade(a.plus?boosted:'#ffae4a',spark.visible?.78:.38);
    flash.scale.set(2.12*halo,(1.52-.45*scope)*halo,1);
    if(!spark.visible)return;
    spark.material=flareArt(a.id,a.level);
    const angle=(motion.latest?.serial||0)*2.4;
    if(g.classic)spark.material.rotation=top?.18*Math.sin(angle):angle;
    if(top)spark.position.z=flash.position.z-.073;
    const coreSize=size*(.67+.33*h.core);
    spark.scale.set(coreSize*(top?1.62+1.43*scope:1),coreSize*(top?1.23:.93),1);
  }
  view.motion=motion;
  view.drink=(id,t)=>{
    glassMat.color.set(tones[id]);badge.material=plaque(['K','M','S','P','F'][id],cream, '',tones[id]);sipAt=t;
  };
  view.interrupt=t=>{interruptedAt=t};
  view.pickup=(id,box)=>{pickup={id,box};seen.delete(id)};
  view.upgrade=t=>{boostAt=t};
  view.reset=()=>{interruptedAt=-10;pickup=null;seen.clear();motion.reset();scope=run=blend=spring=swayX=swayY=0;sipAt=boostAt=revealAt=-10;current=-1;for(const d of designs)if(d)d.root.visible=false};
  const miniatures=new Map();
  function modelFor(id){
    if(!designs[id]){
      const model=designs[id]=design(id);
      model.root.visible=false;
      if(!model.classic)model.cell.position.set(0,-.118,gear[id].family===0?.018:-.153);
    }
    return designs[id];
  }
  view.preview=(id,place='box',level=0,t=0,still=false)=>{
    const key=place+id;
    if(!miniatures.has(key)){
      const source=modelFor(id),c=source.classic;
      const copy=source.root.clone(true);copy.visible=true;
      const part=obj=>copy.children[source.root.children.indexOf(obj)];
      const motif=part(source.motif);
      const inlays=source.inlays.map(q=>motif.children[source.motif.children.indexOf(q)]);
      const {accent,enamel,silk}=source;
      const materials=new Map([accent,enamel,silk].map(m=>[m,m.clone()]));
      materials.get(silk).map=silk.map.clone();
      copy.traverse(o=>{
        if(o.isSprite||o.name==='eyepiece')o.visible=false;
        if(materials.has(o.material))o.material=materials.get(o.material);
      });
      if(source.charm){
        const mount=part(source.charm.parent);
        const jewel=mount.children[source.charm.parent.children.indexOf(source.charm)];
        jewel.rotation.set(0,id>=8?-pi/2:0,0);
        if(id===16)jewel.scale.setScalar(1);
      }
      if(source.vents)part(source.vents.housing).visible=false;
      if(source.spent){
        part(source.spent).visible=false;
        part(source.releaseButton).position.x=-.023;
      }
      if(c){
        part(c.back).visible=true;part(c.fore).position.z=0;part(c.fore).rotation.x=0;
        part(source.cell).visible=!['tube','lever'].includes(c.feed);
      }
      part(source.unit).position.set(0,0,0);part(source.unit).rotation.set(0,0,0);
      part(source.cell).position.set(...(c?.mag??[0,-.118,gear[id].family===0?.018:-.153]));
      part(source.cell).rotation.set(0,0,0);
      const turntable=new T.Group();turntable.add(copy);
      const rear=c?.rear??.16;
      const pistol=c&&gear[id].family===0;
      copy.position.set(0,pistol?.05:.035,(source.d-rear)*.5);
      const archive=place==='archive';
      turntable.scale.setScalar(1.76/Math.max(archive&&pistol?.344:.61,source.d+rear));
      miniatures.set(key,{turntable,motif,inlays,accent:materials.get(accent),enamel:materials.get(enamel),silk:materials.get(silk)});
    }
    const model=miniatures.get(key);
    finishStage(model,id,level,t,still);
    return model.turntable;
  };
  view.chalk=id=>{
    const model=modelFor(id);
    return model.drawing??=chalkDrawing(model,id);
  };
  view.icon=id=>{
    const model=modelFor(id);
    if(!model.icon)view.chalk(id);
    return model.icon;
  };
  return view;
}

// Reuse the small apparitions and thrown snacks across waves.
// Reuse a small trail for each visible prop. Reset it when a pool slot changes owner.
function tail(obj,projectile,origin,t){
  let trail=obj.userData.trail;
  if(!projectile){
    if(trail){trail.root.visible=false;trail.owner=null}
    return;
  }
  if(!trail){
    const root=group(obj.parent);
    trail=obj.userData.trail={root,dots:Array.from({length:6},(_,i)=>{
      const d=.21-i*.027;return glow(root,0,0,0,d,d,'#ffbd57',.57);
    })};
  }
  trail.root.visible=true;
  if(trail.owner!==projectile){
    trail.owner=projectile;
    for(const dot of trail.dots){
      dot.position.copy(origin||obj.position);
      dot.material=fade(projectile.level?boosted:'#ffbd57',.57);
    }
    trail.time=t;
  }
  const step=1-Math.exp(-67*(t-trail.time));trail.time=t;
  for(let i=trail.dots.length-1;i>=0;i--)
    trail.dots[i].position.lerp(i?trail.dots[i-1].position:obj.position,step);
}
function spectralCast(scene){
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
  return (m,t,reduced)=>{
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
      const u=Math.min(1,b.age/b.flight);
      q.name='burger-flight';q.position.copy(b);
      tail(q,b.landed||reduced?null:b,b.start,t);
      q.rotation.set(.17*Math.sin(u*pi),u*1.72,.095*Math.sin(u*tau));
      q.scale.setScalar(1.08);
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
// A path is fixed in world space when the shot is fired. Never re-project
// either end as the camera turns. Shorten only the near end at close range.
function traceStart(shot,end,cam){
  const depth=-end.clone().applyMatrix4(cam.matrixWorldInverse).z;
  if(depth<=cam.near)return null;
  const start=new T.Vector3().copy(shot.muzzle);
  const front=-start.clone().applyMatrix4(cam.matrixWorldInverse).z;
  if(front<=cam.near)return null;
  return front<depth?start:start.lerp(shot.origin,1-.65*depth/front);
}
// One tapered, instanced draw. Only a representative subset of the actual
// simulated pellets is visible, with no additional raycast or hit feedback.
class PelletFan{
  constructor(scene){
    this.trails=new T.InstancedMesh(sphere,basic(null,{color:'#ffdfaa',transparent:true,depthWrite:false}),5);
    this.trails.frustumCulled=false;this.trails.visible=false;scene.add(this.trails);
    this.pose=new T.Object3D();this.paths=[];
  }
  clear(){this.paths.length=0;this.trails.visible=false}
  launch(shot,cam,low){
    this.clear();
    const desired=Math.min(low?3:5,shot.ends.length);
    for(let i=0;i<desired;i++){
      const hit=shot.ends[Math.floor(i*shot.ends.length/desired)];
      const end=new T.Vector3().copy(hit),start=traceStart(shot,end,cam);
      if(!start||end.distanceToSquared(shot.origin)<9)continue;
      this.paths.push({start,end,length:start.distanceTo(end),offset:i*.042});
    }
    this.age=0;this.update(0);
  }
  update(dt){
    if(!this.paths.length)return;
    this.age+=dt;
    const u=this.age/.039,pose=this.pose;
    if(u>=1){this.clear();return}
    this.trails.material.opacity=.69*(1-u);
    let count=0;
    for(const {start,end,length,offset} of this.paths){
      const head=.25+offset+(.75-offset)*u,span=.11*(1-.6*u);
      pose.position.lerpVectors(start,end,head-span/2);pose.lookAt(end);
      pose.scale.set(.004,.004,span*length/2);pose.updateMatrix();
      this.trails.setMatrixAt(count++,pose.matrix);
    }
    this.trails.count=count;this.trails.visible=true;this.trails.instanceMatrix.needsUpdate=true;
  }
}
const traceLine=new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,-.5),new T.Vector3(0,0,.5)]);
function updateTracer(q){
  // At the near plane even 14% of a 20 m path can fill most of its screen
  // projection. Leave the first metres to the flash and expose a later slice.
  const u=1-R.clamp(q.t/q.duration,0,1),head=.31+.69*u,span=.13*(1-.22*u);
  q.obj.position.lerpVectors(q.start,q.end,head-span/2);
  q.obj.scale.z=span*q.length;
  q.obj.material.opacity=q.alpha*(1-u);
}
// On Windows WebKit the compositor can drop a visible WebGL canvas after
// resizing its drawing buffer, even though the GPU still renders the frame.
// Keep the WebGL context off the page there and present only complete frames.
R.createDisplay=(canvas,options)=>{
  const windowsWebKit=navigator.platform.startsWith('Win')&&navigator.vendor==='Apple Computer, Inc.';
  const output=windowsWebKit?canvas.getContext('2d',{alpha:options.alpha}):null;
  const surface=output?document.createElement('canvas'):canvas;
  const renderer=new T.WebGLRenderer({...options,canvas:surface});
  function present(){
    if(!output)return;
    if(canvas.width!==surface.width)canvas.width=surface.width;
    if(canvas.height!==surface.height)canvas.height=surface.height;
    // Replace the previous frame, including the transparent area around a prop.
    output.globalCompositeOperation='copy';
    output.drawImage(surface,0,0);
  }
  return {renderer,present};
};
// Ink and torn paper echo the cinema tickets. An open centre keeps the
// silhouette readable. The broken gold rim is independent of the hit zone.
function contactArt(crit,lethal){
  const key='contact'+crit+lethal;
  if(!mats.has(key)){
    const map=tex(96,96,g=>{
      g.translate(48,48);
      g.fillStyle=crit?'#ff543a':'#ffe6c6';
      for(let i=0;i<(crit?8:5);i++){
        g.rotate(tau/(crit?8:5));
        g.beginPath();g.moveTo(-3,10);g.lineTo(0,i%2?28:37);g.lineTo(3,13);g.fill();
      }
      if(lethal){
        g.strokeStyle='#ffce62';g.lineWidth=5;
        for(let i=0;i<4;i++){
          g.beginPath();g.arc(0,0,42,.06,1.16);g.stroke();g.rotate(pi/2);
        }
      }
    });
    mats.set(key,new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
  }
  return mats.get(key);
}
// Colour, width, length, velocity, lifetime and fragment count.
const debris={
  snow:['#eef6ff',.036,.041,1.14,.23,4],ice:['#a6e1ff',.016,.055,1.83,.28,5],
  concrete:['#afa89c',.027,.036,.95,.2,3],
  glass:[ice,.026,.068,1.72,.25,4],wood:['#c08a57',.017,.096,1.26,.22,3],
  plaster:['#e3d6c2',.033,.034,.78,.17,2],metal:['#ffc152',.011,.117,2.84,.14,5]
};
class Theater{
  constructor(canvas){
    // WebGL legt die Kantenglättung beim ersten Kontext fest. Auch ein
    // laufendes Touch-Spiel muss ohne Austausch von Szene und Leinwand umschalten können.
    this.autoShadows=!matchMedia('(pointer:coarse)').matches;
    this.display=R.createDisplay(canvas,{antialias:true,alpha:false,powerPreference:'high-performance'});
    const ren=this.renderer=this.display.renderer;
    this.antialias=!!ren.getContext().getContextAttributes()?.antialias;
    this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(70,1,.035,92);
    const cam=this.camera;cam.rotation.order='YXZ';this.scene.add(cam);
    const scene=this.scene;scene.background=new T.Color('#142636');scene.fog=new T.FogExp2('#182734',.054);
    this.sky=new T.HemisphereLight('#a2c3e4','#67676e',1.04);scene.add(this.sky);
    const moon=new T.DirectionalLight('#9fc3dc',1.08);moon.position.set(-6,11,4);scene.add(moon);
    this.lamp=new T.PointLight('#ffe0a6',11,12,1.53);scene.add(this.lamp);
    this.trapViews=[];this.phones=[];this.soda=[];this.bulbs=[];this.planks=[];this.doors=[];this.boxes=[];this.reels=[];this.fx=[];
    this.pendingExtraction=new WeakMap();this.pendingShots=[];this.neons=[];this.steam=[];this.valley=[];this.marks=[];this.markIndex=0;
    this.aux=[];this.chalk=[];this.footlights=[];
    atmosphere(this,scene);
    ren.shadowMap.enabled=this.keyLight.castShadow;ren.shadowMap.type=T.PCFShadowMap;

    // A fixed number of shared-geometry cases, also on the low mobile tier.
    this.casings=Array.from({length:20},()=>{
      const obj=new T.Group();
      const hull=drum(obj,0,0,0,1,1,brass);
      drum(obj,0,-.46,0,1.11,.11,'#f5cf78');
      drum(obj,0,.506,0,.81,.01,'#36251b');
      return {casing:true,obj,hull,speed:new T.Vector3(),spin:new T.Vector3(),start:new T.Vector3()};
    });
    this.fragments=[];this.actors=[];this.fallen=[];this.tracers=[];this.spectral=spectralCast(scene);
    this.waveCircle=new T.TorusGeometry(1,.016,5,48);
    this.moonMark=group(scene);
    this.moonMark.visible=false;
    mesh(this.moonMark,new T.TorusGeometry(.235,.046,6,24,pi*1.32),flat('#74ffb8'),0,0,0,1,1,1).rotation.z=.86;
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      ball(this.moonMark,.39*Math.cos(a),.39*Math.sin(a),0,.072,.02,.02,flat(ice)).rotation.z=a+pi/3;
    }
    this.hands=new T.Scene();
    this.handCam=R.collection().camera;
    this.hands.add(this.handCam,new T.HemisphereLight('#c3ddff','#998370',1.75));
    const key=new T.DirectionalLight('#ffdfbd',2.22);key.position.set(-3,5,1);this.hands.add(key);
    const rimLight=new T.DirectionalLight('#93bfe5',2.4);rimLight.position.set(1.4,2,-3.2);this.hands.add(rimLight);
    this.flare=new T.PointLight('#ffac59',0,1.7,1);this.hands.add(this.flare);
    this.flare.position.set(.1,.034,-.78);
    this.aimOffset=new T.Vector3();this.aimInverse=new T.Quaternion();
    this.prop=R.collection().prop;this.tick=0;this.quality=this.autoQuality=.92;this.ultra=false;
    this.visibleRooms=new Set();this.visibleGates=new Set();this.links=rooms.map((_,r)=>gates.filter(g=>g.r===r));
    this.halls=rooms.map((_,i)=>buildRoom(this,i));
    this.passages=R.floor.corridors.map(g=>buildPassage(this,g));
    this.loot=new Map();this.ver=-1;
    const flakes=new T.BufferGeometry(),arr=[];
    for(let i=0;i<1800;i++)arr.push(Math.random()*28-14,Math.random()*18,Math.random()*28-14);
    flakes.setAttribute('position',new T.Float32BufferAttribute(arr,3));
    const dustGeo=new T.BufferGeometry(),pts=[];
    for(let i=0;i<800;i++)pts.push(Math.random()*26-13,Math.random()*6-.5,Math.random()*26-13);
    dustGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    this.dust=new T.Points(dustGeo,new T.PointsMaterial({size:.016,transparent:true,opacity:.29,depthWrite:false,color:0xe9dbb6}));
    scene.add(this.dust);
    this.snow=new T.Points(flakes,new T.PointsMaterial({size:.046,color:0xc6efff,transparent:true,depthWrite:false}));
    this.snow.frustumCulled=false;scene.add(this.snow);
    this.snowSeeds=arr;
    this.resize();
  }
  setQuality(profile){
    const ultra=profile==='ultra';
    if(ultra===this.ultra)return;
    this.ultra=ultra;
    this.quality=ultra?1:this.autoQuality;
    this.keyLight.castShadow=ultra||this.autoShadows;
    this.renderer.shadowMap.enabled=this.keyLight.castShadow&&this.quality>.66;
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
    }else if(id===4){
      for(let j=0;j<3;j++)stroke(0,0,.025,.51,j*pi/3);
    }else if(id===6){
      for(let j=-3;j<=3;j++)stroke(.13*Math.cos(j*.45),.19*Math.sin(j*.45),.049,.107,j*.45);
    }else if(id===10){
      for(const side of [-1,1]){
        stroke(.132*side,.063,.113,.268,-side*.86);
        stroke(.087*side,-.075,.085,.171,side*.79);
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
  // Share the existing fx clock and leave room for tracers, even when every
  // pellet hits scenery. Retire fragments into a small reusable mesh pool.
  fragment(point,color,w,h,angle,speed,t){
    if(this.reduced||this.fx.length>=(this.quality<.7?12:42))return;
    const q=this.fragments.pop()||{obj:new T.Mesh(boxGeo,flat(color)),vel:new T.Vector3(),fragment:true};
    const {obj,vel}=q;
    obj.position.copy(point);obj.material=flat(color);obj.scale.set(w,h,.014);
    obj.rotation.set(angle*.7,0,angle);
    if(point.surface){
      // Shed splinters out of the struck face, including the thicker seat backs.
      vel.subVectors(this.camera.position,point).normalize().multiplyScalar(point.surface==='wood'?4.3:2.1);
      const side=speed*Math.cos(angle)*.5;
      vel.set(vel.x+vel.z*side,vel.y+speed*(.38+Math.sin(angle)),vel.z-vel.x*side);
    }else vel.set(Math.cos(angle)*speed,(.52+.63*Math.sin(3*angle))*speed,Math.sin(angle)*speed);
    q.t=t;q.drawn=false;this.scene.add(obj);this.fx.push(q);
  }
  retire(q){
    q.obj.removeFromParent();
    if(q.fragment)this.fragments.push(q);
    if(q.tracer)this.tracers.push(q);
    if(q.casing)this.casings.push(q);
  }
  contact(hit,serial){
    const {crit,lethal,x,y,z}=hit;
    const mark=group(this.scene,x,y,z),ink=new T.Sprite(contactArt(crit,lethal));
    // The simulation intersects the centre plane. Bring only the ink towards
    // the eye along that ray so the coat cannot obscure it. Keep depth testing.
    const d=mark.position.distanceTo(this.camera.position);
    mark.lookAt(this.camera.position);
    ink.position.z=Math.min(crit?.87:.73,d*.56);
    ink.scale.setScalar(Math.min(lethal?.59:crit?.49:.41,(d-ink.position.z)*.113));
    mark.add(ink);
    this.fx.push({obj:mark,t:lethal?.163:.119,contact:true,serial});
    for(let i=0;i<(this.quality<.7?1:crit?4:2);i++){
      this.fragment(hit,lethal?gold:crit?red:cream,.02,.057,hit.enemyId+i*2.4,1.78,.155+i*.022);
    }
  }
  impact(hit,time,scatter=true){
    const {x,y,z,surface}=hit,low=this.quality<.7||this.reduced;
    const [color,w,h,speed,t,count]=debris[surface];
    const cap=low?12:36,index=this.markIndex%cap;
    this.markIndex=(index+1)%cap;
    const mark=this.marks[index]??=ball(this.scene,0,0,0,.04,.04,.04,flat('#281d1a'));
    mark.material=flat(surface==='glass'||surface==='ice'?'#c6fff8':surface==='snow'?'#819ba5':'#281d1a');
    mark.position.set(x,y,z);mark.until=time+7;mark.visible=true;
    if(!scatter||this.reduced)return;
    if(!low&&['plaster','concrete','snow'].includes(surface)&&this.fx.length<42){
      const cloud=glow(this.scene,x,y,z,.48,.42,color,.48);
      this.fx.push({obj:cloud,t:.21});
    }
    for(let j=0;j<(low?1:count);j++){
      this.fragment(hit,j%2&&surface==='metal'?core:color,w,h,j*2.4+index,speed,t+j*.01);
    }
  }
  // Reproject the muzzle visible at trigger time into the world camera. Its
  // NDC already includes the offset used by the reduced-motion hand camera.
  shotMuzzle(m,shot,origin){
    // Leaving the sprint or an inspection can move the bore by hundreds of
    // pixels. Sample the ready pose with no kick or elapsed time before tracing.
    if(this.drawnItem!==m.item||this.prop.needsReady){
      this.handCam.aspect=this.camera.aspect;
      this.prop(m,m.time,[],this.camera.aspect,0,{reduce:this.reduced},true);
      this.drawnItem=m.item;
      this.camera.fov=this.prop.worldFov;
      this.camera.updateProjectionMatrix();
    }
    const flash=shot.left?this.prop.left:this.prop.right;
    if(!flash)return origin;
    const point=flash.getWorldPosition(new T.Vector3());
    this.handCam.updateWorldMatrix(true,false);
    const depth=-point.clone().applyMatrix4(this.handCam.matrixWorldInverse).z;
    if(depth<=this.camera.near)return origin;
    const {x,y}=point.project(this.handCam),h=depth*Math.tan(this.camera.fov*pi/360);
    const yaw=this.reduced?m.player.yaw:shot.sightYaw??m.player.yaw;
    const pitch=this.reduced?m.player.pitch:shot.sightPitch??m.player.pitch;
    point.set(x*h*this.camera.aspect,y*h,-depth).applyEuler(new T.Euler(pitch,-yaw,0,'YXZ')).add(origin);
    return {x:point.x,y:point.y,z:point.z};
  }
  eject(e,flash,m){
    const model=this.prop.model;
    if(!model||!flash||this.reduced||!this.casings.length)return;
    const g=gear[e.id],down=e.id===33,shell=g.family===3;
    // The last manual case stays behind until the reload's actual rack stop.
    if(g.cycle&&e.last){this.pendingExtraction.set(m.item,e.serial);return}
    const q=this.casings.pop(),{obj,start,speed,spin,hull}=q;
    const port=model.contacts;
    if(port)start.fromArray(port,3);
    else start.set(model.w*.54,g.family===0?.007:.013,g.family===0?-.043:-.068);
    flash.parent.localToWorld(start);
    this.handCam.worldToLocal(start);
    const ratio=Math.tan(this.camera.fov*pi/360)/Math.tan(this.handCam.fov*pi/360);
    const half=-start.z*Math.tan(this.camera.fov*pi/360);
    start.x=start.x*ratio+this.aimOffset.x*half*this.camera.aspect;
    start.y=start.y*ratio+this.aimOffset.y*half;
    start.applyMatrix4(this.camera.matrixWorld);
    const r=shell?.0095:g.family===0?.005:.006,variation=(e.serial%7)/7;
    obj.scale.set(r,shell?.056:g.family===0?.021:g.family===7?.052:g.family===1?.024:.039,r);
    hull.material=mat(shell?'#b83523':'#e7b962');
    speed.set(down?-.19:1.08+.44*variation,down?-1.67:.73+.46*variation,-.26).applyQuaternion(this.camera.quaternion);
    spin.set(14+variation*17,6+e.serial%5,down?-11:8+variation*21);
    q.id=e.id;q.serial=e.serial;q.drawId=m.drawId;q.floor=altitude(m.player)+r;
    q.ground=R.floor.threshold(m).material;
    q.at=e.at+(e.extract?0:g.cycle?.[0]??R.ShotMotion.actionAt(e.id));
    q.bounced=false;q.drawn=false;q.t=1.5;obj.visible=false;
    this.scene.add(obj);this.fx.push(q);
  }
  flyCase(q,m){
    const age=m.time-q.at;
    if(this.reduced||age<0&&m.drawId!==q.drawId){q.t=0;return}
    if(age<0)return;
    const {obj,start,speed,spin}=q;
    obj.visible=true;obj.position.copy(start).addScaledVector(speed,age);
    obj.position.y-=4.905*age*age;
    obj.rotation.set(.92+spin.x*age,.3+spin.y*age,.64+spin.z*age);
    if(obj.position.y<=q.floor){
      if(!q.bounced){
        q.bounced=true;q.hitAt=m.time;
        this.caseSound?.(q.id,q.ground);
      }
      const t=m.time-q.hitAt;
      obj.position.y=q.floor+Math.max(0,.67*t-4.905*t*t);
      obj.rotation.x=pi/2;
      if(t>.15)q.t=0;
    }
  }
  tracer(e,start,end){
    const family=gear[e.id].family;
    const duration=family===0?.029:family===7?.04:.036;
    const alpha=family===0?.56:family===1?.61:family===4?.83:family===7?.88:.73;
    let q=this.tracers.pop();
    if(!q){
      if(this.fx.filter(a=>a.tracer).length>=8)return;
      q={tracer:true,obj:new T.Line(traceLine,new T.LineBasicMaterial({transparent:true,depthWrite:false}))};
    }
    Object.assign(q,{start,end,length:start.distanceTo(end),duration,t:duration,serial:e.serial,alpha,drawn:false});
    q.obj.material.color.set(e.heat>.45?'#ffaf68':e.level?'#ffcc94':'#ffe5bb');
    q.obj.position.copy(start);q.obj.lookAt(end);updateTracer(q);
    this.scene.add(q.obj);this.fx.push(q);
  }
  launch(e,m,flash){
    if(e.id===1||e.id===16||e.id===15||e.id===17)return;
    this.camera.updateWorldMatrix(true,false);
    if(gear[e.id].classic){
      if(this.reduced)return;
      if(gear[e.id].pellets>1){
        this.fan??=new PelletFan(this.scene);
        this.fan.launch(e,this.camera,this.quality<.7);
        return;
      }
      if(((e.series??e.turn)-1)%4)return;
      const end=new T.Vector3().copy(e.ends[0]);
      if(end.distanceToSquared(e.origin)<9)return;
      const start=traceStart(e,end,this.camera);
      if(start)this.tracer(e,start,end);
      return;
    }
    const laser=e.id===10,tint=e.level?boosted:laser?'#99ff60':e.color;
    for(const hit of e.ends){
      const end=new T.Vector3().copy(hit),start=traceStart(e,end,this.camera);
      if(!start)continue;
      const length=start.distanceTo(end);
      if([7,10,14].includes(e.id)){
        // Projector, laser and transformation beam are sustained light.
        const width=(laser?.021:e.id===7?.039:.025)*(e.special?1.28:1);
        const line=box(this.scene,0,0,0,width,width,length,flat(e.level?core:tint));
        if(e.level)box(line,0,0,0,2.35,2.35,1,rim);
        line.position.lerpVectors(start,end,.5);line.lookAt(end);
        this.fx.push({obj:line,t:laser?.052:.085});
      }else if(!this.reduced){
        // Tickets and film travel broadside. Sound propagates as a ring, and
        // the other props leave a short coloured pulse with a matching print.
        const wave=e.id===5||e.id===13,film=e.id===3;
        const obj=group(this.scene),ink=flat(tint);
        if(wave)mesh(obj,this.waveCircle,ink,0,0,0,.18,.18,.18);
        else if(film){
          for(let j=-2;j<=2;j++)box(obj,0,0,j*.075,.086,.012,.061,ink);
        }else if(e.id===2)box(obj,0,0,0,.091,.04,.013,ink).rotation.z=.42;
        else if(e.id===12){
          for(let j=0;j<3;j++)box(obj,0,0,0,.018,.22,.034,ink).rotation.z=j*pi/3;
        }else ball(obj,0,0,0,.019,.019,Math.min(.14,length*.055),ink);
        obj.position.lerpVectors(start,end,.31);obj.lookAt(end);
        const duration=wave?.131:film?.114:e.id===12?.108:.067;
        this.fx.push({obj,t:duration,duration,start,end,wave,bolt:true});
      }
      // Guests already have a hit marker. Keep the extra print on scenery only.
      if(!this.reduced&&e.special&&!e.target&&this.quality>=.7){
        const emblem=new T.Sprite(flareArt(e.id,e.level));
        emblem.position.copy(end).lerp(start,.02);
        emblem.scale.setScalar(Math.min(.62+e.level*.1,.075*length));
        this.scene.add(emblem);this.fx.push({obj:emblem,t:.18});
      }
      if(!this.reduced){
        if([0,2,3,4,6,7,8,10,11,12,14].includes(e.id))this.stamp(e.id,start,end,tint);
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
    if(e.type==='loadBeat'&&e.action==='rack'&&e.empty&&this.pendingExtraction.has(m.item)){
      this.extract={id:e.id,drawId:m.drawId,serial:this.pendingExtraction.get(m.item),at:e.at,extract:true};
      this.pendingExtraction.delete(m.item);
    }
    if(e.type==='drop'&&e.kind===2){
      for(const q of this.planks)for(const b of q.boards)b.broken=-10
    }
    if(e.type==='knock'&&e.source&&e.board!=null){
      const s=e.source.entry,b=this.planks[s.id].boards[e.board];
      b.broken=m.time;
      if(!this.reduced)chips(this,{...s,y:altitude(s)+b.y},'#ca8a4b',this.quality<.7?3:8)
    }
    if(e.type==='buy'&&e.kind==='wall'&&!this.reduced)chips(this,{...e.source,y:altitude(e.source)+1.55},cream,6);
    if(e.type==='ring')this.phones.find(q=>q.s===e.source).ring=m.time;

    if(e.type==='switch'&&e.interrupted)this.prop.interrupt(m.time);
    if(e.type==='buy'&&e.received)this.prop.pickup(e.weapon,e.kind==='box');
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
      if(e.explosion&&!this.reduced){
        const y=altitude(e)+1;
        this.fx.push({obj:glow(this.scene,e.x,y,e.z,4.6,4.6,boosted,.92),t:.33});
        for(let i=0;i<(this.quality<.7?3:12);i++){
          const a=i*2.4,bit=box(this.scene,e.x,y,e.z,.048,.12,.048,flat(i%3?boosted:core));
          this.fx.push({obj:bit,t:.38,vel:new T.Vector3(4*Math.cos(a),3-i%6,4*Math.sin(a))});
        }
      }
      if(e.id===16&&!this.reduced){
        // Breadcrumbs, lettuce and sesame share the bounded debris pool.
        const colors=['#c57a35','#9cbf45','#ffd36c',cream];
        for(let i=0;i<(this.quality<.7?4:15);i++)
          this.fragment(e,colors[i%4],i%2?.067:.034,i%2?.12:.06,2.4*i,2.3+i%3,.33+.04*(i%4));
        this.fx.push({obj:glow(this.scene,e.x,e.y,e.z,2.1,1.34,'#ffb951',.74),t:.19});
      }
      if(e.id===1&&!this.reduced){
        const pop=glow(this.scene,e.x,e.y,e.z,2.5,2.5,e.level?boosted:'#ffbd43',.92);
        this.fx.push({obj:pop,t:.32});
        for(let i=0;i<(this.quality<.7?4:19);i++){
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
      if(e.echo){
        // A delayed M21 or shadow echo has no new muzzle or second tracer.
        const {x,y,z}=e.echo,mark=group(this.scene,x,y,z);
        mark.lookAt(this.camera.position);
        const ink=flat(e.level?boosted:gear[e.id].color);
        const lift=Math.min(.56,.5*mark.position.distanceTo(this.camera.position));
        mesh(mark,this.waveCircle,ink,0,0,lift,.26,.26,.26);
        if(e.id===9)mesh(mark,this.waveCircle,ink,0,0,lift,.16,.16,.16);
        this.fx.push({obj:mark,t:.16,echo:true});
        return;
      }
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
      this.kickColor=e.level?boosted:e.color;
      if(e.level&&(e.id===14||e.id===17)){
        const at=e.id===17?m.ghosts.find(g=>g.shot.serial===e.serial):e.castAt;
        if(at){
          const ring=mesh(this.scene,this.waveCircle,flat(boosted),at.x,altitude(at)+.42,at.z,1,1,1);
          ring.rotation.x=pi/2;this.fx.push({obj:ring,t:.49,radius:1.5});
        }
      }
      if(!this.reduced)for(const hit of e.contacts)this.contact(hit,e.serial);
      let bursts=this.quality<.7?1:3;
      if(![1,14,15,16,17].includes(e.id))
        for(const hit of e.ends)if(hit.surface)this.impact(hit,m.time,bursts-- > 0);
      this.pendingShots.push({match:m,shot:e});
    }else if(e.type==='down'){
      let slot=this.fallen.find(q=>!q.enemy);
      if(!slot&&this.fallen.length<4){
        slot=actor();this.scene.add(slot.p);this.fallen.push(slot);
      }
      if(slot){slot.enemy=e.enemy;slot.start=m.time}
      const b=e.enemy,point=e.point||{x:b.x,y:altitude(b)+(b.crawl?.51:1.24),z:b.z};
      for(let i=0;i<(this.quality<.7?2:5);i++)
        this.fragment(point,i%3?'#d78c45':'#1c1c21',.058,.125,b.id+i*2.4,2,.37+i*.043);
    }
  }
  begin(m,opts){
    this.reduced=opts.reduce;
    if(this.match!==m){
      for(const q of this.planks)for(const b of q.boards)b.broken=-10;
      for(const d of this.doors){d.open=false;d.at=-10}
      for(const q of this.phones)q.ring=-10;
      for(const q of this.boxes)q.lid.rotation.x=0;
      this.pendingShots.length=0;this.ver=-1;this.match=m;this.prop.reset();
      this.fan?.clear();this.drawnItem=this.extract=null;this.pendingExtraction=new WeakMap();
      m.projectMuzzle=(shot,origin)=>this.shotMuzzle(m,shot,origin);
      for(const q of this.fallen){q.enemy=null;q.p.visible=false}
      for(const q of this.fx)this.retire(q);this.fx=[];
      for(const g of this.loot.values())g.removeFromParent();this.loot.clear()
    }
  }
  update(m,dt,t,opts){
    this.begin(m,opts);
    const p=m.player,cam=this.camera;
    const changed=this.ver!==m.version;
    this.marks.forEach((mark,i)=>{
      if(changed||mark.until<=m.time||i>=12&&(this.quality<.7||opts.reduce))mark.visible=false;
    });
    visibleRooms(this,m);updatePassages(this,m,t,opts,changed);
    if(changed){
      for(const {g,s} of this.reels)g.visible=!m.reels.has(s.id);
      this.ver=m.version;
    }

    powerSequence(this,m,t,opts);
    this.animatePress(m,t,dt,opts);
    fixtures(this,m,t,opts);updateMachines(this,m,t,opts);
    for(const box of this.boxes){
      const {s,g,lid,prize}=box;
      if(box.display&&(!m.offer||s.r!==m.boxRoom)){box.display.removeFromParent();box.display=null}
      const leaving=m.departure?.room===s.r,age=leaving?t-m.departure.start:0;
      g.visible=m.boxRoom===s.r||leaving;if(!g.visible)continue;
      const {light,sparks,ted}=box,show=!!m.offer&&!leaving;
      box.seam.visible=!leaving&&!show;box.heading.visible=!leaving;ted.visible=leaving;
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
    propStates(this,m);
    for(const car of this.valley){
      car.position.set(opts.reduce?3:((t*.072)%1-.5)*55,-2.2,0);
      car.rotation.z=opts.reduce?0:Math.sin(t*1.42)*.041;
    }
    this.neons.forEach((sign,i)=>{
      const blink=!opts.reduce&&Math.sin(t*2.27+i*4)>.965;
      sign.material.color.setScalar(blink?.51+.24*Math.cos(t*35):1);
    });
    const blend=R.floor.threshold(m);
    const driftWeight=ease((7-dist(p,gates[6]))/4);
    this.drift.visible=!opts.reduce&&this.doors[3].open&&driftWeight>0;
    this.drift.material.opacity=driftWeight*.67;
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
    updateBoards(this,m,opts);
    this.car.position.y=m.boarding>0?0:Math.min(9,Math.max(0,m.exfil||9)*1.5);
    updateSnow(this,m,blend,opts);
    const a=center(blend.a),b=center(blend.b),near={x:blend.mix(a.x,b.x),z:blend.mix(a.z,b.z)};
    this.lightRoom(m,t,near,opts,blend);
    if(this.halls[4].visible)this.project(m,t,opts);
    this.dust.position.set(near.x+Math.sin(t*.34),altitude(p)+Math.sin(t*.51)*.34,near.z);
    this.dust.rotation.y=t*.016;
    for(let i=0;i<this.bulbs.length;i++){
      const pulse=opts.reduce||m.power?1:Math.sin(t*3.75+i*5.1)>.94?.34+Math.abs(Math.sin(t*31))*.53:.86;
      const warm=m.power?ease((t-(m.powerAt??-10)-(i===4?1:2.1))/(i===4?.8:.4)):0;
      this.bulbs[i].scale.set((8+6*warm)*pulse*this.blackout,4+3*warm,1);
    }
    this.dust.visible=!opts.reduce&&blend.outside<1;
    this.dust.material.opacity=.29*(1-blend.outside);
    this.dust.geometry.setDrawRange(0,this.quality<.7?260:800);
    this.prop(m,t,this.pendingShots,cam.aspect,dt,opts);
    this.drawnItem=m.item;
    const impulse=this.prop.motion;
    this.lamp.position.set(p.x,altitude(p)+2,p.z);
    this.lamp.intensity=(5.6+(m.power?2.4*ease((t-(m.powerAt??-10))/1.8):0))*this.blackout+(opts.reduce?0:5.2*impulse.light+.33*Math.sin(t*16));
    // Footfall remains on the model. The eye must stay on the ray origin,
    // especially when looking over low cover.
    cam.position.set(p.x,altitude(p)+1.56,p.z);
    cam.rotation.set(opts.reduce?p.pitch:m.sightPitch,opts.reduce?-p.yaw:-m.sightYaw,0,'YXZ');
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
    this.flare.color.set(this.kickColor||'#ffba76');
    this.flare.intensity=impulse.light*2.65;
    const lightTip=impulse.latest?.left?this.prop.left:this.prop.right;
    if(lightTip&&impulse.light>0){
      lightTip.getWorldPosition(this.flare.position);
      this.flare.position.z+=.06;
      if(this.prop.model?.feed==='top'){
        // Light the upper bridge from above while keeping the reticle clear.
        this.flare.position.y+=.138;
        this.flare.position.x-=.045;
      }
    }
    this.handCam.aspect=cam.aspect;cam.fov=this.prop.worldFov;
    cam.updateProjectionMatrix();this.handCam.updateProjectionMatrix();
    // Reduced motion holds the room steady. Project the unchanged game ray
    // into both the hand camera and the HUD instead of disabling recoil.
    const offset=this.aimOffset.set(0,0,0);
    if(opts.reduce&&!down&&!curtain&&(m.recoil.yaw||m.recoil.pitch)){
      offset.set(Math.sin(m.sightYaw),Math.tan(m.sightPitch),-Math.cos(m.sightYaw))
        .applyQuaternion(this.aimInverse.copy(cam.quaternion).invert()).applyMatrix4(cam.projectionMatrix);
      const matrix=this.handCam.projectionMatrix;
      matrix.elements[8]-=offset.x;matrix.elements[9]-=offset.y;
      this.handCam.projectionMatrixInverse.copy(matrix).invert();
    }
    if(!m.recovery)this.fan?.update(dt);
    for(const {match,shot} of this.pendingShots){
      if(match!==m||shot.id!==m.item.id||shot.level!==m.item.level||shot.drawId!==m.drawId||shot.id===15||shot.id===17)continue;
      const flash=shot.left?this.prop.left:this.prop.right;
      if(gear[shot.id].classic)this.eject(shot,flash,m);
      this.launch(shot,m,flash);
    }
    this.pendingShots.length=0;
    if(this.extract){
      if(this.extract.drawId===m.drawId&&this.extract.id===m.item.id)this.eject(this.extract,this.prop.right,m);
      this.extract=null;
    }
    while(this.actors.length<m.enemies.length){const a=actor();this.actors.push(a);this.scene.add(a.p)}
    this.actors.forEach((a,i)=>{
      const e=m.enemies[i];
      if(!e||e.cat>0||dist(p,e)>=36){a.p.visible=false;return}
      a.update(e,t,m.effects.freeze>0||e.slow>0||m.projected(e),0,opts.reduce||this.quality<.7);
    });
    this.corn??=[];
    for(let i=0;i<Math.max(this.corn.length,m.projectiles.length);i++){
      const q=m.projectiles[i];
      if(!this.corn[i]){
        const root=group(this.scene);
        ball(root,0,0,0,.071,.088,.066,flat('#ffc348'));
        for(let k=0;k<6;k++)ball(root,.061*Math.sin(k),.055*Math.cos(k),.036*Math.sin(2*k),.038,.043,.039,flat(k%2?'#fff0b6':'#ff9028'));
        glow(root,0,0,0,.45,.45,'#ffb349',.56);
        this.corn.push(root);
      }
      const obj=this.corn[i];obj.visible=!!q&&!q.blocked;
      if(obj.visible){
        obj.position.copy(q);
        obj.rotation.set(.57*q.d,Math.atan2(-q.dx,-q.dz),q.d*1.7);
        tail(obj,this.reduced?null:q,q.start,t);
      }else tail(obj);
    }
    this.moonMark.visible=!!m.lure;
    if(m.lure){
      const {x,z}=m.lure;
      this.moonMark.position.set(x,altitude(m.lure)+1.43,z);
      this.moonMark.lookAt(cam.position);
      if(!opts.reduce)this.moonMark.rotateZ(.21*Math.sin(t*5));
    }
    this.spectral(m,t,this.reduced);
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
    if(this.fx.length>budget)for(const q of this.fx.splice(0,this.fx.length-budget))this.retire(q);
    for(const a of this.fx){
      // Every short tracer must survive its first render, even on slower devices.
      if(m.recovery)continue;
      if(a.drawn)a.t-=dt;else a.drawn=true;
      if(a.casing)this.flyCase(a,m);
      if(a.tracer)updateTracer(a);
      if(a.echo)for(const ring of a.obj.children)ring.scale.multiplyScalar(Math.exp(-dt*5));
      if(a.bolt){
        const u=1-R.clamp(a.t/a.duration,0,1);
        a.obj.position.lerpVectors(a.start,a.end,.31+.69*u);
        if(a.wave)a.obj.scale.setScalar(1+3*u);
      }
      if(a.stamp)a.obj.scale.setScalar(Math.min(1.15,Math.max(.01,a.t*10)));
      if(a.contact)a.obj.scale.x=a.obj.scale.y=R.clamp(a.t*13,.01,1);
      if(a.obj.isSprite)a.obj.scale.multiplyScalar(Math.exp(-dt*8));
      if(a.radius)a.obj.scale.setScalar(a.radius*(1-Math.max(0,a.t/.49)**2));
      if(a.vel){a.obj.position.addScaledVector(a.vel,dt);a.vel.y-=10*dt;a.obj.rotation.x+=dt*8;a.obj.rotation.y+=dt*4}
      if(a.t<=0)this.retire(a)
    }
    this.fx=this.fx.filter(a=>a.t>0);
    if(!this.ultra&&++this.tick%110===0){
      const old=this.quality;
      if(this.average>.038)this.quality=Math.max(.52,old-.14);
      else if(this.average<.02)this.quality=Math.min(1,old+.08);
      if(old!==this.quality){
        this.autoQuality=this.quality;
        this.resize();
        this.renderer.shadowMap.enabled=this.keyLight.castShadow&&this.quality>.66;
      }
    }
    this.renderer.render(this.scene,cam);
    this.renderer.autoClear=false;this.renderer.clearDepth();
    if(down<.9&&curtain<.25)this.renderer.render(this.hands,this.handCam);
    this.renderer.autoClear=true;
    this.display.present();
    if(!this.ultra)this.average=(this.average||.016)*.96+dt*.04;
  }
}
let collection;
R.collection=()=>{
  if(!collection){
    const camera=new T.PerspectiveCamera(70,1,.015,3);
    collection={camera,prop:propModel(camera)};
  }
  return collection;
};
R.Theater=Theater;
})();
