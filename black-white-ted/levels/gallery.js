import {boundaries} from './footprints.js';
import {ground} from './data.js';

const P=Math.PI;
function ramp(stage,level,q){
  const [x,start,width,end,base]=q,top=level.annex.bridge[4];
  const h=top-base,len=Math.abs(end-start),dz=Math.sign(end-start);
  const pitch=-dz*Math.atan2(h,len),span=Math.hypot(h,len),mid=(start+end)*.5;
  const b=stage.batch(),{box}=b;
  box(0,x,(base+top)/2-.127,mid,width,.21,span,pitch);
  box(225,x,(base+top)/2-.032,mid,width-.21,.057,span,pitch);
  for(let i=0;i<15;i++){
    const k=(i+.5)/15,z=start+k*(end-start),y=base+h*k;
    // Der untere, nicht durchgehbare Teil ist mit Blech verschalt.
    box(i%2?34:65,x,y/2-.24,z,width-.12,y+.08,len/15+.014);
    box(0,x,y+.012,z,width-.36,.025,.064,pitch);
    if(i%5===2)for(const s of [-1,1]){
      box('red',x+s*.34,y+.051,z,.88,.052,.19,pitch,dz*s*.47);
    }
  }
  for(const s of [-1,1]){
    box('red',x+s*(width/2-.16),(base+top)/2+.038,mid,.17,.069,span,pitch);
    const edge=x+s*(width/2-.04);
    for(let i=1;i<9;i++)box(0,edge,base+h*i/9+.29,start+(end-start)*i/9,.076,.61,.076);
    box(0,edge,(base+top)/2+.61,mid,.084,.084,span,pitch);
  }
  stage.scene.userData.occluders.push(b.done());
}

// Publikum in drei starren Gruppen pro Bezirk. Bereits ein kleiner
// Tiefenversatz erzeugt eine Welle in der Tribüne, ohne Einzel-Draw pro Fan.
function audience(stage,l,i){
  const [left,right,north,south]=l.bounds;
  const b=stage.batch(),{box}=b;
  const banks=[[0,south],[left,3],[right,north+8]];
  const groups=[stage.batch(),stage.batch(),stage.batch()];
  for(const [u,v] of banks){
    const score=e=>Math.hypot(u-(e.x+e.x2)*.5,v-(e.z+e.z2)*.5);
    const e=boundaries[i].filter(edge=>edge.len>8).sort((a,b)=>score(a)-score(b))[0];
    const x=(e.x+e.x2)*.5+e.nx*.91,c=(e.z+e.z2)*.5+e.nz*.91,turn=-Math.atan2(e.dz,e.dx);
    // Auch an ansteigenden Wänden bleibt die niedrige Kamerabahn unter
    // der Tribüne frei. Die Galerie selbst bekommt eine höhere Stirnreihe.
    const h=Math.max(ground(i,x,c)+5.38,v===south?6.3:5.4);
    const span=Math.min(e.len-.58,10.56),seats=Math.min(6,Math.floor((span-.82)/1.54));
    const dx=Math.cos(turn),dz=-Math.sin(turn);
    box(0,x,h-.14,c,span,.35,1.28,0,turn);
    box(244,x+Math.sin(turn)*.62,h-.11,c+Math.cos(turn)*.62,span-.35,.12,.062,0,turn);
    const front=stage.batch(stage.root,[x,h,c],turn);
    for(const k of [-span*.46,0,span*.46])front.box(0,k,.53,.58,.067,1.06,.067);
    front.box(0,0,.97,.58,span-.35,.076,.074);
    front.label(['ZÜRI!','SUVA?','HUUP!','SALE','ZUGABE','FREIGANG','MIAU','APPLAUS'][i],0,.27,.63,3.68,.8,0,'red');
    front.done();
    for(let j=-seats;j<=seats;j++){
      const a=groups[(j+6)%3],px=x+dx*j*.77,pz=c+dz*j*.77;
      const white=j%3===0,scarf=j%4===0?'red':white?0:244;
      const k=h+1.11+.11*Math.sin(j*3+i);
      a.box(white?235:0,px,k-.52,pz,.51,.71,.36,0,turn);
      a.box(0,px,k,pz,.42,.44,.39,0,turn);
      a.box(white?10:234,px+.19*Math.sin(turn),k+.045,pz+.19*Math.cos(turn),.31,.12,.047,0,turn);
      a.box(scarf,px,k-.24,pz,.54,.093,.38,0,turn);
      for(const s of [-1,1])a.box(j%2===0?0:scarf,px+dx*.36*s,k-.16,pz+dz*.36*s,.122,.66,.17,0,turn,-s*(j%3?.43:1.05));
    }
  }
  b.done();
  groups.forEach((g,j)=>{
    const fans=g.done();
    stage.jobs.push((game,t)=>{
      const show=game?.floor?.show;
      const cheer=show?Math.sin(P*show.left/show.duration):0;
      fans.position.y=((game?.combo||0)>4?.24:.09)*Math.sin(t*5.55+j*1.54)
        +cheer*(.46+.29*Math.sin(t*16+j*1.5));
      fans.scale.y=1+cheer*.085;
    });
  });
}

export function gallery(stage,i,l){
  const {annex}=l,[left,right,front,back,h]=annex.bridge;
  const cx=(left+right)/2,cz=(front+back)/2,w=right-left,d=back-front;
  const b=stage.batch(),{box,label}=b;
  // Mehrere getrennte Segmente lassen die Kamera unter der Brücke arbeiten.
  for(let j=0;j<3;j++){
    const t=stage.batch(),x=left+w*(j+.5)/3;
    t.box(0,x,h-.22,cz,w/3,.38,d);
    t.box(i%2===0?229:195,x,h-.035,cz,w/3-.026,.067,d-.036);
    for(let k=-2;k<=2;k++)t.box(37,x+k*w/15,h+.008,cz,.034,.012,d-.041);
    for(const s of [-1,1]){
      t.box('red',x,h-.13,cz+d*.5*s,w/3,.146,.06);
      for(let n=-2;n<=2;n++)t.box(255,x+n*w/15,h-.13,cz+d*.5*s,.28,.16,.091,0,0,.32);
    }
    stage.scene.userData.occluders.push(t.done());
  }
  for(const s of [-1,1]){
    const x=s<0?left:right;
    for(const z of [front+.44,back-.44]){
      box(0,x,h-.68,z,.31,1.04,.36);
      box(0,x,h-.84,z,.17,1.37,.19,0,0,s*.68);
    }
    box(0,x,h+.28,cz,.09,.56,.11);
    box(0,x,h+.61,cz,.102,.073,d);
    for(const z of [front+.13,back-.13])box(0,x,h+.29,z,.11,.64,.11);
  }
  for(const q of annex.ramps)ramp(stage,l,q);
  // Auf Boden und Blende lesbar. Schilder ausserhalb des Durchgangs.
  label(annex.name.toUpperCase(),cx,h-.42,front-.055,Math.min(6,w*.41),.78,P,'red');
  label('OBERDECK',cx,h+.026,cz,3.45,.85,0,false,-P/2);
  for(const [x,start,width,end,base] of annex.ramps){
    const sign=Math.sign(end-start),z=start-sign*.52;
    label('RAMPE',x,ground(i,x,z)+.035,z,width*.8,.76,sign>0?P:0,true,-P/2);
  }
  const arrowX=l.spawn[0]+(i%2?3.21:-3.1),arrowZ=l.spawn[1]-1.68;
  label('↓  '+annex.name.toUpperCase(),arrowX,ground(i,arrowX,arrowZ)+.07,arrowZ,3.23,.86,0,false,-P/2);
  // Druckspuren und diagonale Schatten unter der Konstruktion.
  for(const s of [-1,1]){
    box(17,cx,.025,cz+s*(d*.5+.15),w,.017,.12);
    for(let j=-12;j<=12;j++)box(55,cx+w*j/25,.022,cz+s*(d*.5+.61),.08,.017,1.06,0,.52);
  }
  b.done();
  audience(stage,l,i);
}
