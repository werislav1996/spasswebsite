// Gemeinsamer Stempelatlas und Instanzen für den Einsatz und die freie Begehung.
export const black=0x111418, charcoal=0x26282b, slate=0x515457, steel=0x858789, light=0xc0beb5,
  paper=0xf8f3df, white=0xfffdf3, red=0xe22427, ox=0x812124, petrol=0x1cd6c5;
const VERTEX=kontur=>`
${kontur?.deklaration??''}
attribute vec4 pigment;
attribute vec4 atlas;
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
void main() {
  mat4 m=modelMatrix*instanceMatrix;
  vec4 p=m*vec4(position,1.);
  ${kontur?.projektion??''}
  world=p.xyz;
  mat3 b=mat3(m);
  norm=normalize(b*(normal/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2]))));
  dye=pigment;
  ${kontur?.faerbung??''}
  rim=uv;
  printUV=vec4(atlas.xy+uv*atlas.zw,atlas.z,atlas.w);
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
export const raster=`float rule(float p,float weight) {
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
`;
export function druckbogen(scene,fragmentShader,lamps=[],extra={},kontur) {
  const T=globalThis.THREE;
  let seed=1729;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const tiles=new Map(),zusatz=new WeakMap();
  const sheet=new T.CanvasTexture(canvas);
  sheet.anisotropy=4;
  const uniforms={...extra,hofHimmel:{value:new T.Vector4(0,0,0,0)},hofLicht:{value:new T.Vector4()},hofMasten:{value:new T.Vector4()},hofEtagen:{value:new T.Vector3()},luftsicht:{value:1},lampe:{value:0},infrarot:{value:0},weather:{value:new T.Vector3()},details:{value:1},staff:{value:new T.Vector2()},circuits:{value:new T.Vector2()},sheet:{value:sheet},tick:{value:0},blackout:{value:0},halt:{value:0},
     fixture:{value:lamps.map(b=>new T.Vector4(b.x,b.y,b.z,b.radius))},searchBeam:{value:new T.Vector4()}};
  const ink=new T.ShaderMaterial({vertexShader:VERTEX(kontur),fragmentShader:fragmentShader(),uniforms});
  const glaze=ink.clone();glaze.uniforms=uniforms;glaze.depthWrite=false;glaze.transparent=true;glaze.side=T.DoubleSide;glaze.forceSinglePass=true;
  const cube=new T.BoxGeometry(), tube=new T.CylinderGeometry(.5,.5,1,16),
    orb=new T.SphereGeometry(.5,10,7), plane=new T.PlaneGeometry(),
    cone=new T.CylinderGeometry(.05,.5,1,24,1,true),ring=new T.TorusGeometry(.44,.06,6,20);
  // Nur die Stoffbahnen brauchen unterteilte Flächen für den Wind.
  let stoffKasten,stoffDruck;
  const batches=new Map(),tr=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
  let current=scene, origin=new T.Vector3();
  function begin(x=0,y=0,z=0) {
    current=new T.Group(); current.position.set(x,y,z); origin.copy(current.position);scene.add(current);return current;
  }
  function end(){current=scene;origin.set(0,0,0);}
  function place(g,x,y,z,w,h,d,color,mode=0,rx=0,ry=0,rz=0,uv=null,q=null) {
    if(kontur?.faerbung&&mode>=168&&mode<174){
      if(g===cube)g=stoffKasten??=new T.BoxGeometry(1,1,1,4,10,4);
      if(g===plane)g=stoffDruck??=new T.PlaneGeometry(1,1,10,10);
    }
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
  function sign(str,x,y,z,w,h,angle=0,fg=paper,bg=black,roll=0,tilt=0,high=str.length<4?104:74,mode=1) {
    const uv=stamp([str,fg,bg].join('/'),w/h,(c,W,H)=>{
      if(bg!==null){c.fillStyle=css(bg);c.fillRect(0,0,W,H);}
      c.fillStyle=css(fg);
      const family='Impact, "Arial Narrow", Arial, sans-serif';
      c.font='900 '+Math.round(H*.97)+'px '+family;c.textAlign='center';c.textBaseline='middle';
      c.translate(W/2,H*.52);
      c.scale(W*.9/c.measureText(str).width,1);
      c.fillText(str,0,0);
    },high);
    quad(x,y,z,w,h,1,white,mode,tilt,angle,roll,uv);
  }
  function poster(uv,x,y,z,w,h,angle=0,roll=0,tilt=0,mode=1) {
    quad(x,y,z,w,h,1,white,mode,tilt,angle,roll,uv);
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
