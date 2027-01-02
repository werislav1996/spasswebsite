/* Heading-up map of the public halls, connecting stairs, jet bridge and cabin.
   Player coordinates and obstacle half-extents come from the mission model. */
window.createTerminalRadar=function createTerminalRadar(canvas,blocks,deck){
  'use strict';
  canvas.width=canvas.height=240;
  const g=canvas.getContext('2d'),tau=2*Math.PI,pixels=10,center=120;
  const base=document.createElement('canvas'),unit=15,left=-30,top=-34;
  base.width=59*unit;base.height=55*unit;
  const b=base.getContext('2d');
  b.setTransform(unit,0,0,unit,-left*unit,-top*unit);
  const fill=(x,z,w,d,c)=>{b.fillStyle=c;b.fillRect(x,z,w,d);};
  b.lineWidth=.18;b.strokeStyle='#b6c9bf';b.lineJoin='round';
  // One continuous perimeter leaves the three connecting doors visibly open.
  const perimeter=[[-16,20],[16,20],[16,4],[2.14,4],[2.14,-5],[28,-5],[28,-19],
    [-4.55,-19],[-4.55,-28], [deck.limit,-28],[deck.limit,-32.2],[-11.85,-32.2],[-11.85,-28],
    [-7.45,-28],[-7.45,-19],[-16,-19],[-16,-12.3],[-16.3,-12.3],[-16.3,-18],[-29,-18],[-29,-6],[-16.3,-6],[-16.3,-8.55],[-16,-8.55],[-16,-5],[-2.14,-5],[-2.14,4],[-16,4]];
  b.beginPath();
  for(const [x,z] of perimeter)b.lineTo(x,z);
  b.closePath();b.fillStyle='#273e41';b.fill();b.stroke();
  b.save();b.clip();
  fill(-16,-19,32,14,'#304748');fill(16,-19,12,14,'#464135');
  fill(-29,-18,13,12,'#514538');fill(-28.9,-11.98,.73,3.16,'#ffcd5c');
  fill(-7.45,-28,2.9,9,'#3c5552');
  for(let x=-16;x<=28;x+=2)fill(x,-33,.045,54,'#bde0dc1a');
  for(let z=-32;z<=20;z+=2)fill(-16,z,44,.045,'#bde0dc1a');
  for(let z=-4.6;z<4;z+=.66)fill(-2,z,4,.145,'#c9d29e98');
  fill(-.15,-5,.3,9,'#071a22');
  // The narrower destination colour begins at the actual flight deck door.
  fill(deck.door,-32.2,deck.limit-deck.door,4.2,'#755328');
  for(const z of [-32.12,-29.24]){
    fill(deck.door,z,.24,1.16,'#ffd273');
    fill(deck.door+.83,z,.9,.98,'#ab925b');
  }
  for(let x=-11;x<deck.door-.4;x+=1.28){
    if(x>-8.5&&x<-4.1)continue;
    fill(x-.4,-31.94,.87,1.06,'#78948e');
    fill(x-.4,-29.32,.87,1.06,'#78948e');
  }
  b.strokeStyle='#a7bab1';b.lineWidth=.1;
  for(const {x,z,w,d,radius} of blocks){
    if(radius){
      b.fillStyle='#6e8683';b.beginPath();b.arc(x,z,radius,0,2*Math.PI);b.fill();b.stroke();continue;
    }
    const width=Math.max(.15,w),depth=Math.max(.15,d);
    fill(x-width,z-depth,2*width,2*depth,'#6e8683');
    b.strokeRect(x-width,z-depth,2*width,2*depth);
  }
  b.restore();
  // Bake the scan rings, compass ticks and field-of-view gradient once.
  const overlay=document.createElement('canvas');overlay.width=overlay.height=240;
  const o=overlay.getContext('2d');o.translate(center,center);
  const cone=o.createLinearGradient(0,0,0,-94);
  cone.addColorStop(0,'#d1ff9d50');cone.addColorStop(1,'#d1ff9d00');
  o.fillStyle=cone;o.beginPath();o.moveTo(0,0);o.lineTo(-59,-97);o.lineTo(59,-97);o.fill();
  for(const radius of [50,100,115]){
    o.strokeStyle=radius===115?'#ccdfd4be':'#d2ede637';o.lineWidth=radius===115?2.4:1.4;
    o.beginPath();o.arc(0,0,radius,0,tau);o.stroke();
  }
  for(let k=0;k<36;k++){
    o.fillStyle=k%3?'#ccdfd455':'#ccdfd4ad';o.fillRect(-1,-114,2,k%3?4:8);o.rotate(tau/36);
  }
  function circle(x,z,r,c){
    g.beginPath();g.arc(x,z,r,0,tau);g.fillStyle=c;g.fill();
  }
  function finish(c,stroke=3){
    g.closePath();g.fillStyle=c;g.fill();g.strokeStyle='#0b171c';g.lineWidth=stroke;g.stroke();
  }
  const rooms=new Map();
  function floorPlan(sector){
    if(!rooms.has(sector)){
      const [l,r,a,b]=boardingOperation.bounds(sector),plot=document.createElement('canvas');
      plot.width=Math.ceil((r-l)*unit);plot.height=Math.ceil((b-a)*unit);
      const ctx=plot.getContext('2d');
      ctx.fillStyle='#61766b';
      for(let y=0;y<plot.height;y+=3)for(let x=0;x<plot.width;x+=3){
        if(boardingOperation.open(sector,l+x/unit,a+y/unit))ctx.fillRect(x,y,3,3);
      }
      rooms.set(sector,[plot,l,a,r-l,b-a]);
    }
    g.drawImage(...rooms.get(sector));
  }
  let last=-1,lastX,lastZ;
  return function renderRadar(player,foes,task,clock,low,ted,sector){
    if(clock>=last&&clock-last<(low?.09:.043)&&task?.[1]===lastX&&task?.[2]===lastZ)return;
    last=clock;lastX=task?.[1];lastZ=task?.[2];
    const c=Math.cos(player.yaw),s=Math.sin(player.yaw);
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,240,240);
    g.translate(center,center);g.lineJoin='round';
    circle(0,0,119,'#07141ce8');
    g.save();g.beginPath();g.arc(0,0,114,0,tau);g.clip();
    g.save();g.rotate(-player.yaw);g.scale(pixels,pixels);g.translate(-player.x,-player.z);
    if(sector)floorPlan(sector);
    else g.drawImage(base,left,top,base.width/unit,base.height/unit);
    if(task&&task[1]>0&&task[2]<-28){g.fillStyle='#ef8e64';g.fillRect(-7.44,-28.23,2.88,.34);}
    g.restore();g.drawImage(overlay,-center,-center);
    if(ted?.visible){
      const dx=ted.position.x-player.x,dz=ted.position.z-player.z;
      const x=pixels*(c*dx+s*dz),z=pixels*(c*dz-s*dx);
      if(Math.hypot(x,z)<107){
        circle(x,z,14,'#17392b');g.fillStyle='#deff93';g.font='bold 24px monospace';
        g.textAlign='center';g.textBaseline='middle';g.fillText('T',x,z);
      }
    }
    for(const f of foes){
      if(!(f.hp>0&&f.mesh.visible))continue;
      const dx=f.x-player.x,dz=f.z-player.z;
      if(dx*dx+dz*dz>114)continue;
      const x=pixels*(c*dx+s*dz),z=pixels*(c*dz-s*dx),r=f.captain?10:7;
      circle(x,z,r+2,'#260e0d');circle(x,z,r,f.captain?'#ff6246':'#ff7966');
      if(f.captain)circle(x,z,3.7,'#fff3de');
    }
    g.restore();
    // Keep N upright even while the map turns. The north tab sits beyond the objective.
    const nx=-s*105,nz=-c*105;
    circle(nx,nz,13,'#0c2028');
    g.fillStyle='#fffde5';g.textBaseline='middle';g.textAlign='center';g.font='900 20px Arial';
    g.fillText('N',nx,nz+1);
    if(task){
      const dx=task[1]-player.x,dz=task[2]-player.z;
      const x=pixels*(c*dx+s*dz),z=pixels*(c*dz-s*dx),d=Math.hypot(x,z);
      g.save();
      if(d>(task[3]===0?83:87)){
        g.rotate(Math.atan2(x,-z));g.beginPath();
        g.moveTo(0,-94);g.lineTo(13,-69);g.lineTo(0,-75);g.lineTo(-13,-69);finish('#ffdc68');
      }else if(!sector&&task[1]===deck.caseX&&task[2]<-28){
        // Keep the diamond inside the nose even as the radar turns.
        // Its short axis follows the aisle, its centre is the actual pickup.
        const reach=(deck.limit-deck.caseX)*pixels-1.5;
        g.translate(x,z);g.rotate(-player.yaw);
        g.beginPath();g.moveTo(reach,0);g.lineTo(0,12);g.lineTo(-reach,0);g.lineTo(0,-12);
        finish('#ffdc68',2.4);circle(0,0,2.1,'#fffde4');
      }else{
        const radius=task[3]===0?16:12;
        g.translate(x,z);g.rotate(Math.PI/4);
        g.lineWidth=7;g.strokeStyle='#10201c';g.strokeRect(-radius,-radius,radius*2,radius*2);
        g.lineWidth=4;g.strokeStyle='#ffdb63';g.strokeRect(-radius,-radius,radius*2,radius*2);
      }
      g.restore();
    }
    g.beginPath();g.moveTo(0,-16);g.lineTo(11,12);g.lineTo(0,7);g.lineTo(-11,12);
    finish('#d5ff8d',3.3);
  };
};
