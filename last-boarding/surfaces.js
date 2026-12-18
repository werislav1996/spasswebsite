'use strict';
// One mipmapped lookup for four locally drawn finishes. RGB and alpha are data,
// not colour. The green channel follows the long grain of a brushed panel.
window.boardingSurfaces=function(T){
  const n=512,data=new Uint8Array(n*n*4);
  let seed=14197;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tau=Math.PI*2;
  for(let y=0,i=0;y<n;y++){
    const band=(random()-.5)*34;
    for(let x=0;x<n;x++,i+=4){
      const u=x/n,v=y/n;
      const tooth=(random()-.5)*38,cloud=9*Math.sin(tau*(u+2*v))+6*Math.cos(tau*(u*4-v*3));
      data[i]=134+tooth+cloud;
      data[i+1]=132+band+(random()-.5)*27+6*Math.sin(6*tau*v);
      const thread=(x+y)%8<4?x:y;
      data[i+2]=132+tooth*.5+22*Math.cos(thread*tau/4)+9*Math.cos(12*tau*(u-v));
      const w=3*tau*v+.8*Math.sin(tau*u*2)+.37*Math.cos(tau*(u+v*3));
      data[i+3]=129+tooth*.54+17*Math.sin(w)+19*Math.sin(7*w+1.7*Math.sin(w*2))+band*.48;
    }
  }
  // Crushed aggregate in the terrazzo, including fragments across tile boundaries.
  for(let j=0;j<6200;j++){
    const x=random()*n,y=random()*n,r=.65+Math.pow(random(),3)*2.86;
    const v=54+random()*154,lean=random()-.5;
    for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
      if(Math.abs(a+lean*b)+Math.abs(b)*1.36>r)continue;
      const index=4*((((y+b+n)|0)%n)*n+(((x+a+n)|0)%n));
      data[index]=v;
    }
  }
  const map=new T.DataTexture(data,n,n);
  map.wrapT=map.wrapS=T.RepeatWrapping;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
};

// Repeated fixtures use one texture per design. Keep text, buttons and screens
// on their own faces so material grain cannot diminish the contrast of signage.
window.boardingFittings=function(T,paper,scene){
  const quad=new T.PlaneGeometry(),plates=new Map();
  function face(name,draw,x,y,z,w,h,rx=0,ry=0){
    if(!plates.has(name)){
      const g=paper(512,256);draw(g);
      const map=new T.CanvasTexture(g.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
      plates.set(name,new T.MeshLambertMaterial({map}));
    }
    const mesh=new T.Mesh(quad,plates.get(name));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.rotation.set(rx,ry,0);scene.add(mesh);
  }
  function desk(g){
    const paint=g.createLinearGradient(0,0,0,256);
    paint.addColorStop(0,'#033b43');paint.addColorStop(.19,'#0b7679');paint.addColorStop(.88,'#04565e');paint.addColorStop(1,'#00343e');
    g.fillStyle=paint;g.fillRect(0,0,512,256);
    for(let i=0;i<512;i+=8){
      g.fillStyle='#002d394a';g.fillRect(i,0,2,256);
      g.fillStyle='#91e9ee20';g.fillRect(i+2,0,1,256);
    }
    g.fillStyle='#022b37';g.fillRect(28,35,288,158);
    g.fillStyle='#0b6268';g.fillRect(31,38,282,152);
    g.fillStyle='#093e48';g.fillRect(45,59,252,4);
    for(let i=0;i<6;i++){
      g.fillStyle='#053844';g.fillRect(46,85+i*14,184,6);
      g.fillStyle='#509598';g.fillRect(46,91+i*14,184,1.5);
    }
    g.fillStyle='#cae2dc';g.font='bold 14px monospace';g.fillText('B7   /   TED AIRWAYS',46,54);
    g.fillStyle='#f3bc4b';g.beginPath();g.moveTo(508,48);g.lineTo(411,185);g.lineTo(341,185);g.lineTo(429,101);g.fill();
    g.fillStyle='#e3e9df';g.beginPath();g.moveTo(492,134);g.lineTo(455,185);g.lineTo(427,185);g.fill();
    for(const x of [13,498,301])for(const y of [14,205]){
      g.fillStyle='#00313b';g.beginPath();g.arc(x,y,5,0,7);g.fill();
      g.fillStyle='#93acaa';g.fillRect(x-2,y-3,4,4);
    }
    g.fillStyle='#dfac47';g.fillRect(0,223,512,8);
    g.fillStyle='#042d35';g.fillRect(0,232,512,24);
  }
  function display(g){
    g.fillStyle='#0b2536';g.fillRect(0,0,512,256);
    g.fillStyle='#f8c95a';g.fillRect(0,0,512,50);
    g.fillStyle='#082639';g.font='900 28px Arial';g.fillText('TED 141   /   CHECK-IN',18,35);
    g.fillStyle='#e6f9f6';g.font='bold 21px monospace';g.fillText('ZRH   ›   PMI',18,90);
    g.font='bold 36px monospace';g.fillText('B7',416,94);
    for(let i=0;i<5;i++){
      g.fillStyle=i===2?'#248478':'#17445b';g.fillRect(15,108+i*26,477,23);
      g.fillStyle='#b8d6d6';g.font='16px monospace';g.fillText('0'+(i+1)+'   '+['MARTIN','LARA','GENERAL TED','MIA','LEO'][i],23,125+i*26);
      for(let j=0;j<16;j++)g.fillRect(356+j*8,113+i*26,j%3+2,12);
    }
  }
  function keyboard(g){
    g.fillStyle='#1e2d39';g.fillRect(0,0,512,256);
    for(let j=0;j<6;j++)for(let i=0;i<15;i++){
      if(j===5&&i>3&&i<10)continue;
      const x=8+33*i,y=8+40*j,w=j===5&&i===3?226:29;
      g.fillStyle=i===14&&j===3?'#edbb59':'#516372';g.fillRect(x,y,w,32);
      g.fillStyle='#a3b5b5';g.fillRect(x+5,y+6,7,4);
    }
  }
  // This cabinet carries the separate TED 141 plate on the centre rail.
  function dispatch(g){
    desk(g);
    g.fillStyle='#063340';g.fillRect(0,0,512,218);
    for(let k=0;k<16;k++){
      const a=k*32;
      const rib=g.createLinearGradient(a,0,a+32,0);
      rib.addColorStop(0,'#003d4e');rib.addColorStop(.13,'#15919b');
      rib.addColorStop(.22,'#0f727f');rib.addColorStop(.94,'#045263');
      g.fillStyle=rib;g.fillRect(a+1,0,30,218);
    }
    g.fillStyle='#112d3d';g.fillRect(76,18,360,129);
    g.fillStyle='#fff3cc';g.font='900 38px Arial';g.fillText('03',14,91);g.fillText('03',452,91);
    g.fillStyle='#d5efed';g.font='bold 14px monospace';g.fillText('PRIORITY     /     BAG DROP     /     B7',81,193);
    for(let i=0;i<26;i++)g.fillRect(414+i*3,181,1+i%2,14);
  }
  function endPlate(g){
    g.fillStyle='#0a454e';g.fillRect(0,0,512,256);
    g.fillStyle='#052936';g.fillRect(20,13,472,210);
    g.fillStyle='#1d6972';g.fillRect(26,16,460,200);
    for(let i=0;i<12;i++){
      g.fillStyle='#0b3744';g.fillRect(46,39+i*11,181,6);
      g.fillStyle='#51989b';g.fillRect(46,45+i*11,181,1);
    }
    g.fillStyle='#e6ae50';g.fillRect(258,30,205,141);
    g.fillStyle='#133246';g.font='900 115px Arial';g.fillText('B7',285,142,148);
    g.fillStyle='#f1e3bd';g.font='bold 19px monospace';g.fillText('TED AIRWAYS    /    FLY 141',50,201,392);
    g.fillStyle='#efb848';g.fillRect(0,226,512,7);
    for(const x of [12,500])for(const y of [9,213]){g.fillStyle='#9cb6b8';g.fillRect(x-4,y-2,8,4);}
  }
  function station(x,i){
    if(i===2)face('dispatch',dispatch,x,.54,9.804,2.32,1.06);
    else face('desk',desk,x,.54,9.804,2.32,1.06);
    if(i===0||i===3){
      const side=i===0?-1:1;
      face('end',endPlate,x+side*1.175,.546,9.2,1.19,1.059,0,side*Math.PI/2);
    }
    face('screen',display,x-.36,1.4,9.242,.65,.392);
    face('keys',keyboard,x-.36,1.195,9.52,.636,.226,-Math.PI/2);
  }
  // A folded blade with a raised midrib and curved, tapering sides.
  const positions=[],uv=[],indices=[];
  for(let row=0;row<=12;row++){
    const t=row/12,w=.016+.484*Math.sin(Math.PI*Math.pow(t,1.28))**.72;
    for(let col=-1;col<=1;col++){
      positions.push(.12*t*t-.057*(1-col*col)*Math.sin(t*Math.PI),t-.5,w*col);
      uv.push(.5+col*.5,t);
      if(row&&col<1){
        const a=(row-1)*3+col+1;
        indices.push(a,a+3,a+1,a+1,a+3,a+4);
      }
    }
  }
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  leaf.setAttribute('uv',new T.Float32BufferAttribute(uv,2));leaf.setIndex(indices);leaf.computeVertexNormals();
  const g=paper(128,256),tone=g.createLinearGradient(0,0,0,256);
  tone.addColorStop(0,'#f0ffc1');tone.addColorStop(.37,'#b0da96');tone.addColorStop(1,'#43624c');
  g.fillStyle=tone;g.fillRect(0,0,128,256);
  for(const side of [-1,1]){
    g.strokeStyle='#edffce60';g.lineWidth=1.6;
    for(let i=0;i<19;i++){
      const y=i*14+12;
      g.beginPath();g.moveTo(64,y);g.quadraticCurveTo(64+side*41,y-8,64+side*70,y-45);g.stroke();
    }
  }
  g.fillStyle='#effba096';g.fillRect(62,0,4,256);
  const map=new T.CanvasTexture(g.canvas);map.colorSpace=T.SRGBColorSpace;
  const foliage=new T.MeshLambertMaterial({map,side:T.DoubleSide});
  const ridges=paper(256,32);
  ridges.fillStyle='#bfd1d2';ridges.fillRect(0,0,256,32);
  for(let i=0;i<256;i+=8){
    ridges.fillStyle='#596974';ridges.fillRect(i,0,3,32);
    ridges.fillStyle='#ffffff';ridges.fillRect(i+3,0,2,32);
  }
  const tread=new T.CanvasTexture(ridges.canvas);
  tread.wrapS=T.RepeatWrapping;tread.repeat.x=3;tread.colorSpace=T.SRGBColorSpace;
  // Glass panels range from 60 cm high to the whole curtain wall. Repeat the
  // same physical 3 m motif without stretching it across the terminal.
  function glass(mesh,width,height){
    const uv=mesh.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/3,uv.getY(i)*height/3);
    uv.needsUpdate=true;
    mesh.userData.curtainWall=true;
  }
  return {station,leaf,foliage,tread,glass};
};
