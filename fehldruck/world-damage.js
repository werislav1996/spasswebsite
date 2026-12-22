import {emergency} from './nebenwege.js';
import {black,charcoal,slate,steel,light,paper,white,red,ox} from './world-ink.js';
import {lamps,damageScale} from './layout.js';

const T=globalThis.THREE,R=Math.PI/2;
const glassEdge=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const pulp=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const warm=0xffeaa8;

// Der Rahmen bleibt stehen. An den vier Falzen halten noch unregelmässige
// Glaszähne. Die Form wird aus der jeweiligen Fensterposition abgeleitet.
function brokenEdge(parent,width,height,x,z){
  const vertices=[],colors=[];
  const col=new T.Color();
  function vertex(u,v,w,color){
    vertices.push(u,v,w);
    col.setHex(color);colors.push(col.r,col.g,col.b);
  }
  const a=width/2,b=height/2,seed=x*.83+z*1.3;
  let serial=0;
  for(const [u,v,p,q] of [[-a,-b,a,-b],[a,-b,a,b],[a,b,-a,b],[-a,b,-a,-b]]){
    const dx=p-u,dy=q-v,len=Math.hypot(dx,dy),n=Math.ceil(len*5);
    for(let i=0;i<n;i++){
      const f=i/n,g=(i+1)/n,noise=Math.abs(Math.sin(seed+(++serial)*12.6+i*1.21));
      const h=(i===0||i===n-1?.335:.137)*(.13+noise*noise);
      const k=f+(g-f)*(.2+.71*noise);
      const px=u+dx*k-dy/len*h,py=v+dy*k+dx/len*h;
      vertex(u+dx*f,v+dy*f,0,0x759797);vertex(u+dx*g,v+dy*g,0,0xcad4c9);
      vertex(px,py,.026*noise,0xfffeec);
      vertex(px,py,.026*noise,white);vertex(u+dx*f,v+dy*f,0,white);
      vertex(u+dx*f-dy/len*.041,v+dy*f+dx/len*.041,-.011,0x3d555c);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  parent.add(new T.Mesh(g,glassEdge));
}

export function windowPiece(k,o,moving){
  const {x,y,z,w,h,d,kind,frost}=o,{box,begin,end,wire}=k;
  if(kind==='mullion'){box(x,y,z,w,h,d,black);return true;}
  if(kind==='guardBar'){
    box(x,y,z,w,h,d,red);
    for(const j of [-1,1])box(x,y+j*.042,z,w+.003,.013,d+.003,black);
    return true;
  }
  const wide=w>d,L=wide?w:d;
  const cross=(yc,height,depth,c,mode=0)=>box(x,yc,z,wide?L:depth,height,wide?depth:L,c,mode);
  if(kind==='transom'||kind==='sill'){
    if(kind==='transom')cross(y,h,.064,frost?paper:light,frost?9:8);
    else if(frost)cross(y,h,.143,slate,6);
    else if(h>.1)cross(y,h,.064,light,8);
    for(const sign of [-1,1])cross(y+sign*(h*.5-.026),.057,.158,black);
    if(kind==='sill'&&h>.9)cross(y+h*.5-.129,.086,.171,x===64?red:paper);
    return true;
  }
  if(kind!=='pane')return false;
  const panel=begin(x,y,z);panel.name='intact-'+o.damageId;
  cross(y,h,.042,frost?paper:light,frost?9:8);
  for(const off of [-1,1])for(let i=0;i<2;i++){
    const q=.24+i*.097,a=wide?0:.026*off,b=wide?.026*off:0;
    wire(x+a+(wide?q:0),y+h*.5-.48,z+b+(wide?0:q),
      x+a+(wide?q+.263:0),y+h*.5-.137,z+b+(wide?0:q+.263),i?.012:.028,paper,'beam',12);
  }
  end();
  const rim=begin(x,y,z);rim.name='broken-'+o.damageId;end();
  if(!wide)rim.rotation.y=-R;
  brokenEdge(rim,L,h,x,z);
  bruchSpur(k,o,moving);
  moving.push(s=>{
    rim.visible=!!s.damage?.[o.damageId]?.level;
    panel.visible=!rim.visible;
  });
  return true;
}

export function lightFittings(k,moving){
  const {box,wire,begin,end,flat,shaft,uniforms}=k;
  lamps.forEach((b,i)=>{
    const {x,y,z,w,d,radius,damageId:id}=b,wide=w>d,span=Math.max(w,d),L=span*.5;
    const a=wide?1:0,c=wide?0:1;
    const floor=id==='satz'?5:0,drop=y-floor-.104;
    const rail=(u,v,f,length,h,depth,col,mode=0)=>box(x+u*a+f*c,y+v,z+u*c+f*a,
      wide?length:depth,h,wide?depth:length,col,mode);
    rail(0,.126,0,span+.174,.156,Math.min(w,d)+.049,charcoal,6);
    for(const sign of [-1,1]){
      rail(sign*(L+.017),.017,0,.129,.309,Math.min(w,d)+.051,black);
      rail(sign*(L-.131),.181,0,.089,.036,Math.min(w,d)+.08,red);
    }
    const on=begin(x,y,z);on.name='intact-'+id;
    rail(0,-.004,0,span,.161,Math.min(w,d),warm,12);
    for(const q of [-1,1])rail(0,-.089,q*.081,span,.026,.061,white,12);
    shaft(x,y-drop*.5,z,radius*1.289,drop,radius*1.17,warm,15);
    flat(x,floor+.022,z,radius*1.504,radius*1.37,warm,13);
    end();
    const cracked=begin(x,y,z);cracked.name='broken-'+id;
    rail(0,.022,0,span,.089,Math.min(w,d),black);
    for(const sign of [-1,1]){
      for(let j=0;j<4;j++)rail(sign*(L-.105-j*.072),-.047-.01*j,.074*Math.cos(j),.066,.057+.013*j,.128,j%2?light:slate);
      rail(sign*(L-.351),-.036,0,.206,.052,.067,steel);
      const v=L-.153;
      wire(x+sign*a*v,y-.033,z+sign*c*v,x+sign*a*(v-.283),y-.503,z+sign*c*(v-.283),.029,sign===1?ox:black);
      wire(x+sign*a*(v-.283),y-.503,z+sign*c*(v-.283),x+sign*a*(v-.219),y-.652,z+sign*c*(v-.219),.022,light);
    }
    end();
    moving.push(s=>{
      const hit=s.damage?.[id];
      cracked.visible=!!hit?.level;
      on.visible=!cracked.visible&&!(id==='satz'&&s.flags.power)&&!emergency(s,{x,z});
      uniforms.fixture.value[i].w=on.visible?radius:-radius;
      if(cracked.visible){
        const age=Math.min(3,Math.max(0,s.t-(hit.at??-8)));
        cracked.rotation.z=c*.093*Math.exp(-2.6*age)*Math.sin(age*17);
        cracked.rotation.x=a*.093*Math.exp(-2.6*age)*Math.sin(age*17);
      }
    });
  });
}

// Ein endlicher Streifen löst sich von der Mantelfläche. Erst am unteren Ende
// knickt er um und legt sich auf den Boden. Die Fransenkante ist einzeln geschnitten.
function looseSheet(parent,b,side){
  const rows=21,cols=13,p=[],indices=[],colors=[],c=new T.Color();
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=j*(cols+1)+i;
    p.push(0,0,0);
    c.setHex(i<1||i===12?0x9c9990:j===4||j===5?ox:j%3===0?0xd9d7c9:paper);
    colors.push(c.r,c.g,c.b);
    if(j<rows&&i<cols)indices.push(u,u+1,u+cols+1,u+1,u+cols+2,u+cols+1);
  }
  const g=new T.BufferGeometry(),arr=new T.Float32BufferAttribute(p,3);
  g.setAttribute('position',arr);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);
  const mesh=new T.Mesh(g,pulp);parent.add(mesh);
  const initial=b.z<15?.71:b.x<10?1.35:b.x===16?-1.023:.354;
  return (scale,spin)=>{
    const radius=b.w*.5*scale;
    const progress=Math.min(1,(1-scale)*3.36);
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows;
      const fibre=.5+.5*Math.sin(i*27.19+3*side);
      const t=v*(1-Math.pow(v,6)*fibre*.142);
      const angle=initial+side*(.43+Math.sin(t*R)*.9);
      const f=Math.max(0,Math.min(1,(t-.104)*1.66));
      const fold=f*f*(3-2*f);
      const extra=u*(side===1?.77:.63);
      const dist=radius+.012+t*t*progress*(1.91+spin*.32)+fold*extra*.27;
      const height=b.h*(.841-.32*u)*(1-fold)+.028+.135*Math.sin(t*8.3)**4*fold+spin*.27*t;
      const tangent=(u-.5)*fold*.71*side;
      arr.setXYZ(j*(cols+1)+i,Math.sin(angle)*dist+Math.cos(angle)*tangent,
        height+.036*fibre*fold,Math.cos(angle)*dist-Math.sin(angle)*tangent);
    }
    arr.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  };
}

export function paperDamage(k,b,moving,draw){
  const {x,y,z,h}=b;
  const reel=k.begin(x,y,z);reel.name='reel-'+b.damageId;
  draw();k.end();
  const scraps=k.begin(x,y-h/2,z);scraps.name='broken-'+b.damageId;k.end();
  const strips=[looseSheet(scraps,b,1),looseSheet(scraps,b,-1)];
  let previous=-1;
  moving.push(s=>{
    const scale=damageScale(s,b);
    const hit=s.damage?.[b.damageId];
    const age=hit?Math.max(0,s.t-(hit.at??-4)):0;
    reel.scale.set(scale,1,scale);
    reel.rotation.y=(1-scale)*6.5;
    scraps.visible=scale<.999;
    if(!scraps.visible||scale===previous&&age>1.42)return;
    const spin=age>1.42?0:Math.sin(Math.min(1,age/1.42)*Math.PI)*Math.exp(-1.6*age);
    strips[0](scale,spin);strips[1](scale,spin*.491);
    scraps.children[1].visible=scale<.745;
    previous=age>=1.42?scale:-1;
  });
}

// Die Risslinie liegt auf beiden Seiten des getroffenen Feldes. Nur der
// lokale Treffpunkt wird gesichert, die Linienform ergibt sich aus der Lage.
export function bruchSpur(k,b,moving){
 const {x,y,z,w,d,h,damageId:id}=b
 if(!id)return
 const wide=w>d,L=Math.max(w,d),glas=b.kind==='pane'
 const g=k.begin(x,y,z)
 g.name='anbruch-'+id
 const line=(u,v,U,V,r,c,width)=>k.wire(x+(wide?u:r),y+v,z+(wide?r:u),
  x+(wide?U:r),y+V,z+(wide?r:U),width,c,'beam',glas?12:0)
 for(const s of [-1,1]){
  const r=s*(glas?.026:Math.min(w,d)*.5+.022)
  for(let i=0;i<(glas?7:4);i++){
   const a=2.437*i+x,l=.117+.16*Math.abs(Math.sin(a*3))
   const u=Math.cos(a)*l,v=Math.sin(a)*l*(glas?1:.53)
   line(0,0,u*.42,v*.55,r,glas?white:black,.014)
   line(u*.42,v*.55,u,v,r,glas?light:0xe2b67d,.008)
  }
 }
 k.end()
 moving.push(s=>{
  const hit=s.damage?.[id]
  g.visible=hit?.level===0&&(!s.sw||!s.sw.doors[b.door]?.open)
  if(!g.visible)return
  const u=Math.max(.29-L/2,Math.min(L/2-.29,hit.u*L)),v=Math.max(.29-h/2,Math.min(h/2-.29,hit.v*h))
  g.position.set(x+(wide?u:0),y+v,z+(wide?0:u))
 })
}

export function schirmbruch(k,b,moving){
 const {x,y,z,w,h,d,damageId:id}=b,side=b.seite??-1
 const g=k.begin(x,y,z)
 g.name='dunkel-'+id
 const plane=z+side*(d/2+.009)
 k.box(x,y,plane,w*.935,h*.9,.017,0x0b1216)
 for(let j=0;j<7;j++){
  const a=j*2.448,u=.18*Math.cos(a),v=.116*Math.sin(a)
  k.wire(x+.063,y+.026,plane+side*.011,x+u,y+v,plane+side*.011,.009,j%2?slate:steel)
  k.wire(x+u,y+v,plane+side*.011,x+u*1.33+.041,y+v*1.53,plane+side*.011,.006,slate)
 }
 k.end()
 moving.push(s=>g.visible=!!s.damage?.[id]?.level)
}

export function regalBild(k,b,moving,draw){
 if(!b.damageId){draw();return}
 const {x,y,z,w,h,d,damageId:id}=b,low=y-h/2,wide=w>d,L=Math.max(w,d),t=Math.min(w,d)
 const intact=k.begin(x,y,z);intact.name='intact-'+id;draw();k.end()
 bruchSpur(k,b,moving)
 const base=k.begin(x,low,z);base.name='broken-'+id
 k.box(x,low+.055,z,w,.11,d,charcoal)
 for(let j=0;j<Math.ceil(L*3);j++){
  const u=(j*.331+.15)-L/2
  k.box(x+(wide?u:0),low+.129,z+(wide?0:u),wide?.285:t*.87,.061,wide?t*.87:.285,j%3?0x945332:paper,17,0,.14*Math.sin(j))
 }
 k.end()
 moving.push(s=>{
  base.visible=!!s.damage?.[id]?.level
  intact.visible=!base.visible
 })
}
