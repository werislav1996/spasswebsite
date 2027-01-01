// Screen-space weapon actions in the original 256px atlas coordinates.
globalThis.TedoomArsenal=(()=>{
  'use strict';
  const fraction=n=>Math.min(1,Math.max(0,n));
  const curve=n=>fraction(n)**2*(3-2*fraction(n));
  function glow(g,x,y,r,col,opacity){
    if(opacity<=0)return;
    const gradient=g.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,col);gradient.addColorStop(1,col+'00');
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=fraction(opacity);
    g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  function smoke(g,t,power){
    g.save();
    for(let i=0;i<7;i++){
      const f=(t-i*.031)/.53;
      if(f<0||f>=1)continue;
      const x=127+(i-3)*(2+3*f)+10*Math.sin(f*5+i)*f,y=78-88*f;
      const r=6+f*25,cloud=g.createRadialGradient(x,y,1,x,y,r);
      cloud.addColorStop(0,'#ede2ce');cloud.addColorStop(.55,'#9c958c88');cloud.addColorStop(1,'#73696000');
      g.globalAlpha=power*(1-f)**2;g.fillStyle=cloud;g.fillRect(x-r,y-r,r*2,r*2);
    }
    g.restore();
  }
  function casing(g,age,slot){
    const t=age-.035;
    if(t<0||t>.32)return;
    g.save();g.translate(153+450*t,(slot===2?128:146)-444*t+2020*t*t);
    g.rotate(1.15+t*23);
    for(const [x,w,col] of [[-4,8,'#381e11'],[-3,6,'#b06b27'],[-2,2,'#ffe196'],[1,1,'#dc943e']]){
      g.fillStyle=col;g.fillRect(x,-8,w,16);
    }
    g.fillStyle='#ffd584';g.fillRect(-4,6,8,2);g.fillStyle='#211409';g.fillRect(-3,-8,6,2);
    g.restore();
  }
  function swipe(g,img,age){
    // Wind up, sweep across the centre, then recover. Keep the guard paw low.
    const rise=curve(age/.092),cut=curve((age-.078)/.112),back=curve((age-.19)/.17);
    const reach=rise*(1-back),turn=cut*(1-back);
    g.save();g.translate(218-9*reach,158+12*reach);g.scale(-1,1);g.rotate(.29);
    g.drawImage(img,-62,-6,118,177);g.restore();
    g.save();g.translate(52+21*reach+108*turn,155-116*reach+66*turn);
    g.rotate(.24-.55*reach+1.24*turn);g.scale(1+.29*reach,1+.29*reach);
    if(reach>.04){
      for(const [x,y] of [[-22,10],[-4,2],[13,4],[28,12]]){
        g.save();g.translate(x,y);g.scale(1,reach);
        g.fillStyle='#b28a65';g.beginPath();g.moveTo(-5,7);g.quadraticCurveTo(-6,-10,6,-22);g.quadraticCurveTo(2,-8,5,6);g.fill();
        g.fillStyle='#ffedc9';g.beginPath();g.moveTo(-3,6);g.quadraticCurveTo(-4,-9,6,-22);g.lineTo(0,6);g.fill();g.restore();
      }
    }
    g.drawImage(img,-68,0,126,189);g.restore();
  }
  function pistol(g,img,t){
    const slide=curve(t/.048)*(1-curve((t-.048)/.087));
    const travel=Math.round(slide*17);
    // Fixed frame and paws, moving slide with exposed guide rails.
    g.drawImage(img,0,148,256,108,0,148,256,108);
    g.fillStyle='#252025';g.fillRect(112,108,32,travel+43);
    g.fillStyle='#948677';g.fillRect(114,108,3,travel+43);g.fillRect(139,108,3,travel+43);
    g.drawImage(img,90,60,76,90,90,60+travel,76,90);
  }
  function chain(g,pose){
    const hit=pose.sawContact,phase=pose.time*4.6;
    // Follow both runs and the two semicircles of the guide bar.
    g.save();g.translate(hit?178:180,hit?105:109);g.rotate(hit?-.918:-.91);
    for(let i=0;i<32;i++){
      const d=((i/32+phase)%1)*280;
      let x,y,a;
      if(d<90){x=d-45;y=-16;a=0;}
      else if(d<140){a=(d-90)*Math.PI/50;x=45+16*Math.sin(a);y=-16*Math.cos(a);}
      else if(d<230){x=185-d;y=16;a=Math.PI;}
      else{a=Math.PI+(d-230)*Math.PI/50;x=-45+16*Math.sin(a);y=-16*Math.cos(a);}
      g.save();g.translate(x,y);g.rotate(a);
      g.fillStyle='#302523';g.fillRect(-4,-2,8,4);g.fillStyle=i%2?'#ac9d8a':'#ded1bb';g.fillRect(-3,-3,5,2);g.restore();
    }
    if(hit)for(let i=0;i<19;i++){
      const f=(pose.time*6+i*.377)%1,a=i*2.4;
      const x=55+Math.cos(a)*f*61,y=Math.sin(a)*f*66;
      g.strokeStyle=i%2?'#ff9a27':'#fff8ad';g.lineWidth=1.8*(1-f)+.4;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8);g.stroke();
    }
    g.restore();
  }
  function energy(g,pose){
    const plasma=pose.slot===6,t=pose.time,k=plasma?pose.pulse:pose.chargeProgress;
    if(plasma){
      for(let i=0;i<5;i++){
        const wave=(Math.sin(t*19+i*1.14)+1)*.5;
        g.save();g.translate(128,127-i*8);g.scale(1,.28);
        glow(g,0,0,28-i*2,'#23cfff',.24+wave*.45+.55*k);g.restore();
      }
      return;
    }
    if(pose.charging){
      g.save();g.globalCompositeOperation='lighter';
      for(let i=0;i<12;i++){
        const a=i*2.4+t*3,r=18+52*(1-(t*2+i*.381)%1);
        glow(g,128+r*Math.cos(a),125+r*Math.sin(a),3+k*4,'#b1ff45',.3+k*.6);
      }
      g.restore();
    }else if(pose.elapsed<.5){
      for(let i=0;i<3;i++){
        const f=(pose.elapsed-.067*i)/.36;if(f<0||f>=1)continue;
        g.save();g.strokeStyle='#baff69';g.globalAlpha=.7*(1-f);g.lineWidth=5-4*f;
        g.beginPath();g.arc(128,95,15+157*f,0,Math.PI*2);g.stroke();g.restore();
      }
    }
  }
  function details(r,pose,previous,dt){
    const {slot,elapsed:t}=pose,g=r.g;
    if(slot===2||slot===5)casing(g,t,slot);
    if(slot===4)smoke(g,t-.045,.76);
    if(slot===5){
      const heat=pose.heat=fraction((previous?.slot===5?previous.heat||0:0)+dt*(pose.spin>.96?1.12:-.65));
      for(const offset of [-17,0,17]){
        g.save();g.translate(128+offset,101);g.scale(.55,1.5);
        glow(g,0,0,21,'#ff500e',heat*.72);g.restore();
      }
      if(heat>.12)smoke(g,t+.04,heat*.5);
      if(pose.spin)for(let n=1;n<=2;n++)if(heat>.09*n)casing(g,t+n*.1,slot);
    }
    if(slot===6||slot===7)energy(g,pose);
    if(slot===8&&pose.sawing)chain(g,pose);
  }
  return {swipe,pistol,details};
})();
