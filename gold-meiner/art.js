/* GOLD MEINER! · Spielfeld, Fundstücke, Schaufenster und Effekte.
   Die Physik bleibt in Weltkoordinaten, auch im Hochformat und bei HiDPI. */
((GM) => {
  'use strict';
  const {sin, cos, PI, max, min, abs} = Math;
  const img = GM.images = {};
  const lowMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const people = ['martin','lara','diana'];
  const items = {
    can:[27,55,273,244], premium:[343,56,273,243], golden:[653,3,279,306], dry:[977,15,267,286],
    fish:[4,385,305,170], burger:[327,333,295,282], ball:[650,332,281,281], cheese:[959,342,294,257],
    bag:[10,619,288,307], box:[332,633,289,285], tnt:[653,635,278,289], carrot:[1025,619,171,308],
    mole:[1,945,298,296], cart:[321,933,305,308], mouse:[637,969,313,244], bird:[961,941,305,277]
  };
  const goods = {
    dynamite:[12,2,378,376], power:[455,2,287,379], polish:[794,35,387,341], book:[1205,5,380,373], clover:[1625,11,337,362],
    energy:[26,423,346,348], watch:[422,382,309,398], winch:[759,418,424,370], filter:[1223,384,344,396], insurance:[1616,379,351,411]
  };
  const cache = new Map();
  async function load() {
    const files = {};
    for (const name of ['ted','handR',...people]) files[name] = '../assets/cast/'+name+'.webp';
    for (const name of ['garden','worlds','shop','items','goods']) files[name] = 'art/'+name+'.webp';
    await Promise.all(Object.entries(files).map(async ([name,path]) => {
      const image = img[name] = new Image();
      image.src = GM.embedded?.[path] || path;
      await image.decode();
    }));
  }
  const polygon = (c,points,fill,stroke,width=1) => {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.closePath();
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  };
  function gem(c,k,rx,ry) {
    const shape = GM.hulls[k].map(([x,y])=>[x*rx,y*ry]);
    const gold = k.startsWith('gold'), rock = k.startsWith('rock');
    const colors = gold ? ['#fffcca','#ffeb56','#ffbd04','#ef7200','#a23e00','#ff9b00','#ffe02e']
      : rock ? ['#ddd9d0','#b6b1b0','#8c8990','#656575','#434251','#555467','#aca9af']
      : k==='ruby' ? ['#ffe1ed','#ff728e','#ff154e','#c20c42','#7f0738','#e30a45','#ff8ba2']
      : ['#fafffc','#8cffff','#2ce9ff','#009adb','#154699','#0877d5','#83ffff'];
    const edge=rock?'#281e2b':gold?'#542111':'#301834';
    const grad=c.createLinearGradient(-rx*.45,-ry,rx*.37,ry);
    for(const [i,n] of [0,1,2,5,3,4].entries())grad.addColorStop(i/5,colors[n]);
    c.lineJoin='round';
    polygon(c,shape,grad,edge,5.2);
    if (k==='diamond') {
      const [left,tl,tr,right,tip]=shape, a=[-.37*rx,-.28*ry], b=[.36*rx,-.28*ry], mid=[0,-.9*ry];
      const facets=[[left,tl,a],[tl,mid,a],[a,mid,b],[mid,tr,b],[b,tr,right],[left,a,tip],[tip,a,b],[tip,b,right]];
      facets.forEach((p,i)=>polygon(c,p,colors[[1,0,2,0,1,3,2,5][i]],'#d6ffff',1));
      polygon(c,[a,[.02*rx,-.27*ry],tip],'#efffff91');
    } else {
      const centre = shape.map(([x,y],i)=>[x*(.54+sin(i*75)*.13)-.07*rx,y*(.49+cos(i*23)*.13)-.13*ry]);
      shape.forEach(([x,y],i) => {
        const j=(i+1)%shape.length;
        const idx = y<-.4*ry ? (x>0?2:1) : y>ry*.28 ? (i%2?3:4) : x<0?6:5;
        polygon(c,[shape[i],shape[j],centre[j],centre[i]],colors[idx]);
        polygon(c,[shape[i],centre[i],centre[j]],idx<3?'#fff9d645':'#32112031');
      });
      polygon(c,centre,grad);
      polygon(c,[shape[1],shape[2],centre[1]],colors[0]);
      if (rock) {
        polygon(c,[shape[3],[.28*rx,-3],[.17*rx,6],[.25*rx,-6]],'#44414f');
      } else {
        polygon(c,[[-rx*.62,-ry*.2],[-rx*.29,-ry*.56],[-rx*.08,-ry*.48],[-rx*.5,-ry*.15]],'#fffbd9');
        if(rx>42) {
          polygon(c,[[.08*rx,.62*ry],[.36*rx,.25*ry],[.76*rx,.2*ry],[.46*rx,.62*ry]],colors[5]);
          polygon(c,[[.08*rx,.62*ry],[.36*rx,.25*ry],[.76*rx,.2*ry],[.39*rx,.35*ry]],colors[1]);
          polygon(c,[[-.47*rx,.27*ry],[-.4*rx,.12*ry],[-.09*rx,.31*ry],[-.24*rx,.33*ry]],'#f69608');
        }
      }
    }
    polygon(c,shape,null,edge,2.6);
  }
  // Vorberechnete, transparent beschnittene Einzelbilder bleiben auch unter file:// nutzbar.
  function sprite(k) {
    if(cache.has(k)) return cache.get(k);
    const [rx,ry] = GM.items[k] || [56,56];
    const s = document.createElement('canvas');
    s.width=6*(rx+4);s.height=6*(ry+4);
    const c=s.getContext('2d');
    c.scale(3,3);c.translate(rx+4,ry+4);c.imageSmoothingQuality='high';
    if (goods[k]||items[k]) {
      const [x,y,w,h]=goods[k]||items[k];
      const scale=goods[k]?min(rx/w,ry/h):1;
      const a=goods[k]?scale*w:rx, b=goods[k]?scale*h:ry;
      c.drawImage(goods[k]?img.goods:img.items,x,y,w,h,-a,-b,a*2,b*2);
      if (['can','premium','golden'].includes(k)) {
        c.font='10px Lilita';c.textAlign='center';c.lineWidth=2.4;c.strokeStyle='#461520';c.fillStyle='#fff2ae';
        const name={can:'FISCHLI',premium:'MIAU ROYAL',golden:'CHEF'}[k];
        c.strokeText(name,0,ry*.65,rx*1.53);c.fillText(name,0,ry*.65,rx*1.53);
      }
    } else gem(c,k,rx,ry);
    cache.set(k,s);
    return s;
  }
  function icon(canvas,k) {
    const c=canvas.getContext('2d'),size=canvas.width,s=sprite(k);
    const f=size/max(s.width,s.height);
    c.clearRect(0,0,size,size);
    c.drawImage(s,(size-s.width*f)/2,(size-s.height*f)/2,s.width*f,s.height*f);
    return canvas;
  }
  function glint(c,x,y,r,t) {
    if(r<.8) return;
    c.save();c.translate(x,y);c.rotate(t);
    polygon(c,[[0,-r],[r*.19,-r*.14],[r*.86,0],[r*.13,r*.18],[0,r],[-r*.16,r*.16],[-r*.86,0],[-r*.16,-r*.17]],'#fffdd5','#ffef93a6',1.6);
    c.restore();
  }
  function drawObject(c,o,t,pose='idle',action) {
    const {x,y,rx,ry,kind:k}=o;
    const idle=pose==='idle', moving=idle && o.range && !o.pause;
    if (people.includes(k)) {
      if(idle){
        const shade=c.createRadialGradient(x,y,ry*.6,x,y,ry*1.42);
        shade.addColorStop(0,'#15091bcc');shade.addColorStop(1,'#170c1700');c.fillStyle=shade;
        c.fillRect(x-ry*1.45,y-ry*1.45,ry*2.9,ry*2.9);
      }
      GM.person(c,k,x,y,rx,ry,lowMotion?0:t,pose,action);return;
    }
    c.save();c.translate(x,y);
    if (pose==='escape'&&!lowMotion) c.rotate(action.angle);
    if(moving && !o.belt && !lowMotion) {
      if(k==='ball') c.rotate((x-o.homeX)/rx);
      else if(k!=='cart') c.translate(0,sin(t*(k==='bird'?11:22))*1.9);
    }
    if(k==='fish' && o.id%2 || o.range && !o.belt && o.vx<0) c.scale(-1,1);
    const s=sprite(k);
    c.drawImage(s,-rx-4,-ry-4,2*rx+8,2*ry+8);
    if(!lowMotion && (k.startsWith('gold')||['diamond','ruby','cart','mole'].includes(k))){
      const phase = t*(k==='diamond'?3.7:2.1) + o.id*9.73;
      const r = max(0,cos(phase))**15;
      glint(c,-.46*rx,-.58*ry,(rx*.31+7)*r,phase*.57);
    }
    c.restore();
  }
  function conveyor(c,rail,load) {
    const {left,right,y}=rail;
    const direction=Math.sign(load.vx);
    c.save();c.translate(left,y+5);
    const width=right-left;
    c.beginPath();c.moveTo(0,0);c.lineTo(width,0);
    c.strokeStyle='#241426';c.lineWidth=19;c.stroke();
    c.strokeStyle='#795440';c.lineWidth=13;c.stroke();
    c.strokeStyle='#ffce6e';c.lineWidth=3.5;
    const offset=lowMotion?0:(load.x-load.homeX)%36;
    c.beginPath();
    for(let x=18+offset;x<width-11;x+=36) {
      if(x<11)continue;
      c.moveTo(x-direction*5,-4);c.lineTo(x+direction*2,0);c.lineTo(x-direction*5,4);
    }
    c.stroke();
    for(const x of [0,width]) {
      c.beginPath();c.arc(x,0,6,0,2*PI);c.fillStyle='#b7a48b';c.fill();
      c.beginPath();c.arc(x,0,2.5,0,2*PI);c.fillStyle='#352236';c.fill();
    }
    c.restore();
  }
  function terrain(c,g) {
    if(g.world===1) {
      c.drawImage(img.garden,0,0,1586,233,0,0,1200,173);
      c.drawImage(img.garden,0,233,1586,759,0,173,1200,587);
    } else {
      const left=(g.world-2)%2*793+1, top=g.world>3?497:1;
      const h=g.world>3?140:146;
      c.drawImage(img.worlds,left,top,791,h,0,0,1200,168);
      c.drawImage(img.worlds,left,top+h,791,493-h,0,168,1200,592);
    }
    c.lineCap='round';
    for(const rail of g.belts || []) {
      const load=g.objects.find(o=>o.belt===rail.id);
      if(load)conveyor(c,rail,load);
    }
    for(const o of g.objects) if(o.range && !o.belt) {
      const l=o.homeX-o.range-o.rx, r=o.homeX+o.range+o.rx, y=o.y, h=o.ry;
      if (o.kind==='cart') {
        for(let x=l+5;x<r;x+=27){
          polygon(c,[[x-3,y+h-4],[x+8,y+h-4],[x+5,y+h+4],[x-5,y+h+4]],'#865231','#2e1821',1.8);
        }
        c.beginPath();c.moveTo(l,y+h-3);c.lineTo(r,y+h-3);
        c.lineWidth=7;c.strokeStyle='#271a2c';c.stroke();
        c.lineWidth=3;c.strokeStyle='#b0b1bd';c.stroke();
      } else if (['mole','mouse'].includes(o.kind)) {
        const tunnel=c.createLinearGradient(l,y-h,l,y+h);
        tunnel.addColorStop(0,'#13081aa6');tunnel.addColorStop(.62,'#18091860');tunnel.addColorStop(1,'#d794552f');
        const pts=[];
        for(let i=0;i<=28;i++){
          const f=i/28;
          const extent=h*Math.min(1,Math.sqrt(12*f*(1-f)));
          pts.push([l+f*(r-l),y-extent*(1+.09*sin(i*3.72))]);
        }
        for(let i=28;i>=0;i--){
          const f=i/28;
          pts.push([l+f*(r-l),y+h*Math.min(1,Math.sqrt(12*f*(1-f)))*(.97+.07*cos(i*4.6))]);
        }
        polygon(c,pts,tunnel,'#1c0c204d',2.4);
        for(let j=0;j<18;j++){
          const x=l+17+(j*49)%(r-l-30), b=y+h-3+sin(j*36)*4;
          polygon(c,[[x-5,b],[x,b-4],[x+4,b-2],[x+6,b+1],[x,b+2]],'#41202a70','#130d1d40');
        }
      }
    }
  }
  function text(c,str,x,y,size,color='#fff3a4',limit=500) {
    c.save();c.font=size+'px Lilita, sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.lineJoin='round';c.lineWidth=size*.17;c.strokeStyle='#301321';c.fillStyle=color;
    c.strokeText(str,x,y,limit);c.fillText(str,x,y,limit);c.restore();
  }
  function explosion(c,e,a) {
    const r=min(1,a*5), s=e.kind==='tnt'?1.12:.87;
    c.save();c.translate(e.x,e.y);c.scale(s,s);
    for(let i=0;i<15;i++){
      const q=i*2.401, d=(48+i*4)*min(1,a*3.7);
      c.fillStyle=i%2?'#784234':'#ad7151';
      c.beginPath();c.arc(cos(q)*d,sin(q)*d-a*60,(14+i)*r,0,PI*2);c.fill();
    }
    if(a<.41) for(let j=0;j<3;j++){
      const points=[];
      for(let i=0;i<26;i++){
        const d=r*(i%2?92+21*cos(i*6.1):61)*(1-j*.27), q=i*PI/13;
        points.push([d*cos(q),d*sin(q)]);
      }
      polygon(c,points,['#d93810','#ff9528','#fff7ab'][j],j===0?'#38101c':null,4);
    }
    for(let i=0;i<23;i++){
      const d=(36+8*i)*a*2.8, q=i*2.4;
      glint(c,cos(q)*d,sin(q)*d+a*a*185,4+i%6,q+a*8);
    }
    c.restore();
  }
  function effects(c,g,fx,t) {
    for(const e of fx.events){
      const a=t-e.at;
      c.save();c.globalAlpha=min(1,max(0,(e.life-a)*4));
      if(e.type==='explosion') explosion(c,e,a);
      if(e.type==='escape'||e.type==='carrot') {
        const [rx,ry]=GM.items[e.kind];
        const y=e.y+(e.type==='carrot'?25+530*a*a:130*a-sin(a*3)*56);
        const x=e.x+(lowMotion?0:sin(5*a)*18);
        if(!people.includes(e.kind) && e.type==='escape'){
          c.beginPath();c.arc(x,y-ry-28,30,PI,2*PI);c.fillStyle='#ff5647';c.fill();
          polygon(c,[[x-30,y-ry-28],[x,y],[x+30,y-ry-28]],null,'#fff4c7',1.5);
        }
        drawObject(c,{kind:e.kind,x,y,rx,ry,id:0},t,'escape',{
          angle:e.type==='carrot'?a*4:.14*sin(a*5),relief:min(1,a*3)
        });
        if(e.type==='carrot')text(c,e.text,max(80,min(1120,e.x)),e.y-25-a*44,34,'#ff9e52');
      }
      if(e.type==='deliver' && e.amount){
        const big=e.amount>=250;
        text(c,'+'+GM.chf(e.amount),600,257-65*a,big?48:37,'#ffed58');
        if(!lowMotion) for(let i=0;i<(big?20:8);i++){
          const q=i*2.4, d=(70+i*6)*a;
          glint(c,600+cos(q)*d,192+sin(q)*d+100*a*a,12*(1-a*.72),q+a*3);
        }
      }
      if(e.type==='open'||e.type==='bonus'){
        text(c,e.text,600,305-a*41,32,'#b1fff1');
        if(e.type==='open' && a<.6) {
          const s=sprite(e.kind);
          for(const side of [-1,1]){
            c.save();c.translate(600+side*a*196,230+a*a*200);c.rotate(side*a*4);
            c.drawImage(s,side<0?0:s.width/2,0,s.width/2,s.height,side<0?-27:0,-35,27,70);c.restore();
          }
        }
      }
      if(e.type==='goal') text(c,'Ziel erreicht!',600,367-30*a,43,'#c4ff6d');
      c.restore();
    }
  }
  function field(c,g,fx) {
    const t=g.elapsed;
    c.save();c.scale(c.canvas.width/1200,c.canvas.height/760);
    if(fx.shake>0&&!lowMotion){
      c.translate(-7+sin(t*71)*fx.shake,-6+cos(t*67)*fx.shake);
      c.scale(1.012,1.017);
    }
    terrain(c,g);
    for(const o of g.objects) drawObject(c,o,t);
    for(const o of g.chain) drawObject(c,o,t);
    const cl=g.claw, grip=GM.grip(g,lowMotion);
    GM.crane(c,g,lowMotion?0:t,fx,grip);
    if(cl.item){
      // Last und Gurt drehen um den Kontakt mit der Kralle.
      c.save();
      c.translate(grip.x,grip.y);
      c.rotate(grip.swing);
      c.translate(-cl.x,-cl.y);
      drawObject(c,cl.item,t,'held',grip);
      c.restore();
    }
    GM.rope(c,g,lowMotion?0:t,grip);
    effects(c,g,fx,t);
    if(g.time<=10) {
      const grad=c.createLinearGradient(0,720,0,760);
      grad.addColorStop(0,'#ff440000');grad.addColorStop(1,'#ef250c68');
      c.fillStyle=grad;c.fillRect(0,720,1200,40);
    }
    c.restore();
  }
  function shop(c,t,pose){
    c.drawImage(img.shop,0,0,1200,760);
    c.save();c.beginPath();c.rect(0,0,1200,384);c.clip();
    GM.person(c,'lara',705,303,129,161,lowMotion?0:t,pose);
    c.restore();
    if(!lowMotion) glint(c,119,162,11+5*cos(t*4),t);
  }
  function gauge(c,g) {
    const a=g.claw.angle, item=g.claw.item;
    c.clearRect(0,0,640,188);
    c.save();c.translate(130,30);c.lineCap='round';
    for(let i=-75;i<=75;i+=5){
      const q=i*PI/180,r=i%15?89:75;
      c.strokeStyle=i===0?'#ffed77':'#ffe5ac';c.lineWidth=i%15?3:6;
      c.beginPath();c.moveTo(sin(q)*r,cos(q)*r);c.lineTo(sin(q)*104,cos(q)*104);c.stroke();
    }
    c.rotate(-a);polygon(c,[[-9,1],[0,94],[9,1]],'#ff5c30','#fcb141',3);
    c.beginPath();c.arc(0,0,13,0,2*PI);c.fillStyle='#ffcf4c';c.fill();c.restore();
    text(c, item?GM.titles[item.kind]:g.claw.state==='PENDULUM'?'Winkel wählen':'Seil unterwegs',436,59,42,'#ffe285',378);
    let value=item?.value;
    if(g.upgrades.polish && (item?.kind==='diamond'||item?.cargo==='diamond'))value=900;
    if(g.upgrades.book && item?.kind==='rock1')value=160;
    if(g.upgrades.book && item?.kind==='rock2')value=320;
    text(c,item?(value?GM.chf(value):item.kind==='carrot'?'Rüebli!':'Überraschung'):'Neigung  '+Math.round(abs(a)*180/PI)+'°',436,111,35,'#fff1cd');
  }
  GM.art={load,icon,field,shop,gauge};
})(window.GM);
