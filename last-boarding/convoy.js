'use strict';
window.boardingConvoy=function({T,scene,paper}){
  const world=new T.Group();scene.add(world);world.position.z=-1200;world.visible=false;
  const navy=0x142c40,teal=0x096669,gold=0xc89754,white=0xfff4d8;
  const box=new T.BoxGeometry(),work=new T.Object3D(),paint=new T.Color();
  const build=(parent,size)=>{
    const mesh=new T.InstancedMesh(box,new T.MeshLambertMaterial(),size);
    mesh.count=0;parent.add(mesh);
    return (x,y,z,w,h,d,c,tilt=0)=>{
      work.position.set(x,y,z);work.scale.set(w,h,d);work.rotation.set(0,0,tilt);work.updateMatrix();
      mesh.setMatrixAt(mesh.count,work.matrix);mesh.setColorAt(mesh.count++,paint.setHex(c));
    };
  };
  const mark=(parent,text,x,y,z,w,h,bg,fg)=>{
    const g=paper(768,112);g.fillStyle=bg;g.fillRect(0,0,768,112);g.fillStyle=fg;
    g.font='bold 79px Arial';g.textAlign='center';g.fillText(text,384,84,729);
    const map=new T.CanvasTexture(g.canvas);map.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.position.set(x,y,z);parent.add(m);
  };
  const put=build(world,900);
  put(0,-.21,-54,260,.32,300,0x818889);
  put(0,0,-49,13,.12,147,0x404852);
  for(let i=0;i<30;i++){
    const z=14-i*4.5;
    for(const side of [-1,1]){
      put(side*1.81,.068,z,.114,.013,2.48,white);
      put(side*6.68,.26,z,.41,.44,4.49,i%2?white:gold);
      put(side*6.21,.067,z,.15,.012,4.53,gold);
      if(i%3===0){
        put(side*8,2.8,z,.17,5.6,.18,navy);
        put(side*7.11,5.39,z,2.2,.12,.32,white);
      }
    }
    put(15.9,3.56,z,8,7.2,4.45,i%3?0x718e98:teal);
    put(11.89,4,z,.16,1.7,4.15,navy);
    put(11.14,6.91,z,2.3,.2,4.51,0xe7ddc7);
    put(-42,1,z,12,4+(i%7),6,0x818f94);
    if(i%4===0){
      put(-23,1.5,z,8.4,2.65,2.3,white);
      put(-23,1.86,z,8.47,.8,2.35,teal);
      put(-23,1.24,z,1.75,.19,11,white);
      put(-26,3.56,z,2.29,1.93,.26,teal,.32);
    }
  }
  put(-18,8,-104,3.79,16,4.4,0x85939b);
  put(-18,16,-104,10,3.1,9,navy);put(-18,17.6,-104,10.6,.4,9.5,gold);
  put(0,4,-115,35,8,5,teal);put(0,7.5,-111.5,37,.49,5,white);
  mark(world,'TERMINAL  B    /    ABFLUG',0,5,-112.4,15,2,'#113948','#ffe1a4');
  for(const z of [-11,-45,-79]){
    for(const side of [-1,1])put(side*6.2,3.61,z,.22,7.2,.16,navy);
    put(0,6.81,z,12.55,.19,.15,navy);
    mark(world,'↑    TED 141     /     B7',0,6.02,z+.13,8,1.55,'#10364a','#ffd665');
  }
  const car=new T.Group();world.add(car);
  const van=build(car,45);
  van(0,.97,0,2.05,1.69,3.92,teal);van(0,1.49,-.12,2.03,1.34,3.65,white);
  van(0,1.68,0,2.064,.68,3.46,navy);van(0,2.13,0,2.16,.16,3.9,white);
  van(0,2.29,0,.74,.16,.38,gold);van(0,.42,2.03,2.19,.18,.2,navy);
  for(const side of [-1,1]){
    van(side*.86,.81,1.99,.19,.32,.084,0xff442e);
    for(const z of [-1.28,1.28])van(side*.94,.35,z,.26,.68,.68,0x222427);
  }
  mark(car,'TED   /   02',0,1.2,1.978,1.64,.31,'#075657','#fff2cd');

  const second=car.clone();world.add(second);
  const hood=build(world,9);
  hood(0,1.03,-.1,2.22,.37,1.6,0x283839);
  for(const side of [-1,1]){
    hood(side*1.06,1.86,-.63,.109,1.56,.11,navy,0,0,.13*side);
    hood(side*.85,1.29,-.95,.22,.059,.12,0x536267);
  }
  const dashboard=world.children[world.children.length-1];
  return (camera,f)=>{
    world.visible=f>=0&&f<1;
    if(!world.visible)return;
    const d=22+f*45;
    car.position.set(-2.58+Math.sin(f*2)*.6,.07,-d-9.32);
    second.position.set(2.14,.07,-d-16.12-f*4);
    dashboard.position.z=-d;
    camera.position.set(.16,1.83+.017*Math.sin(f*42),-1200-d+.58);
    camera.lookAt(-1.67+f*2,1.81,-1200-d-14);
    camera.updateMatrixWorld();
  };
};
