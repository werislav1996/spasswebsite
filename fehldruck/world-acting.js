// Echte Gelenkketten: Handwurzel, Ellbogen, Schulter. Für Kontakte wird der
// Zielpunkt aus der Welt in den lokalen Raum des Schultergürtels zurückgerechnet.
const T=globalThis.THREE;
const wrist=new T.Vector3(),axis=new T.Vector3(),bend=new T.Vector3(),upper=new T.Vector3(),lower=new T.Vector3();
const rest=new T.Vector3(0,-1,0),inv=new T.Quaternion(),q=new T.Quaternion();
export function reach(r,j,x,y,z,amount=1,world=true){
  if(amount<=0)return;
  const {arm,elbow,side}=j;
  wrist.set(x,y,z);
  if(world)r.body.worldToLocal(wrist);
  axis.copy(wrist).sub(arm.position);
  const d=Math.min(.636,Math.max(.038,axis.length()));
  axis.normalize();
  const cord=(.322*.322-.315*.315+d*d)/(2*d),rise=Math.sqrt(Math.max(0,.322*.322-cord*cord));
  bend.set(side*.55,-1,-.38);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  upper.copy(axis).multiplyScalar(cord).addScaledVector(bend,rise);
  lower.copy(axis).multiplyScalar(d).sub(upper);
  inv.setFromUnitVectors(rest,upper.normalize());arm.quaternion.slerp(inv,amount);
  lower.normalize().applyQuaternion(inv.invert());
  q.setFromUnitVectors(rest,lower);elbow.quaternion.slerp(q,amount);
}
const profiles={
  diana:[.288,.464,.704,.475,.498,.178,.108,.048],
  lara:[.331,.453,.596,.491,.496,.225,.072,.047],
  ted:[.324,.544,.61,.565,.476,.298,.077,.067]
};
// Die vier individuellen WebP-Konturen bleiben erhalten. Über der Stirn und
// den Wangen krümmt sich ein Netz. Augenlider, Blick und Lippen sitzen an den
// gemessenen Positionen des jeweiligen Freistellers.
export function portrait(o,img,w,h,z,kind){
  const size=kind==='ted'?256:384;
  const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*img.height/img.width);
  const ctx=c.getContext('2d');ctx.filter='grayscale(1) contrast(1.28)';ctx.drawImage(img,0,0,c.width,c.height);
  const original=new T.CanvasTexture(c);
  const [a,b,d,e,mx,my,rx,ry]=profiles[kind];
  const uniforms={photo:{value:original},eye:{value:new T.Vector4(a,b,d,e)},mouth:{value:new T.Vector2(mx,my)},
    radius:{value:new T.Vector2(rx,ry)},play:{value:new T.Vector3()}};
  const mat=new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec2 page;
      void main(){page=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 page;uniform sampler2D photo;
      uniform vec4 eye;uniform vec2 radius,mouth;uniform vec3 play;
      void main(){
        vec2 c=page.x<(eye.x+eye.z)*.5?eye.xy:eye.zw;
        vec2 p=(page-c)/radius;
        float amount=1.-smoothstep(.48,1.12,length(p));
        vec4 face=texture2D(photo,page-vec2(.014*play.y*amount,0.));
        if(face.a<.48)discard;
        float tone=clamp(.08+floor(face.r*7.)*.141,0.,1.);
        vec3 ink=mix(vec3(.042,.048,.054),vec3(1.,.975,.915),tone);
        if(play.x>.01 && length(p)<1.1){
          float h=.78*sqrt(max(0.,1.-p.x*p.x));
          float shut=1.-smoothstep(.07,.15,abs(p.y-.17*p.x*p.x));
          vec3 skin=vec3(.69,.66,.62)*(1.-shut*.89);
          ink=mix(ink,skin,play.x*(1.-smoothstep(h-.15,h+.09,abs(p.y))));
        }
        vec2 lip=(page-mouth)/vec2(.128,.042);
        float open=1.-smoothstep(.83,1.,length(vec2(lip.x,(lip.y-lip.x*lip.x*.26)/max(.02,play.z))));
        ink=mix(ink,vec3(.109,.04,.046),open*min(1.,play.z*5.));
        gl_FragColor=vec4(ink,1.);
      }`
  });
  const g=new T.PlaneGeometry(w,h,18,15),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)/(w*.5),v=p.getY(i)/(h*.5);
    p.setZ(i,z-.109*u*u-.043*v*v);
  }
  g.computeBoundingSphere();
  const m=new T.Mesh(g,mat);o.add(m);
  return (t,yaw=0,talking=false,sleep=0)=>{
    const phase=(t+e*7.15)%(kind==='ted'?4.73:3.71);
    const blink=Math.max(0,1-Math.abs(phase-.09)/.089);
    uniforms.play.value.set(Math.max(sleep,blink),Math.sin(3.31*t)*.14+Math.max(-1,Math.min(1,yaw)),talking?(.24+.54*Math.abs(Math.sin(t*15))):0);
  };
}
