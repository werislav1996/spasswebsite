(()=>{
'use strict';
const {models,gear,loc,jobs,clamp,distance}=MC,TAU=Math.PI*2;
const hash=(i,j=0)=>{const n=Math.sin(i*92.17+j*241.13)*1973.14;return n-Math.floor(n)};
let g;
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function stroke(x,y,X,Y,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function poly(points,c){g.fillStyle=c;g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()}
function txt(str,x,y,n,c,font='Impact',align='center'){
 g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.font=(font==='Impact'?'':'bold ')+n+'px '+font+',sans-serif';g.fillText(str,x,y)
}
function glow(x,y,r,c){
 const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,grad)
}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;g=c.getContext('2d');return c}
function sign(x,y,str,c='#e4ce99',n=13){
 const w=Math.ceil(str.length*n*.62)+18;
 rect(x-w/2-2,y-n/2-5,w+4,n+12,'#11141988');rect(x-w/2,y-n/2-5,w,n+9,'#1a2426');rect(x-w/2+3,y+n/2+1,w-6,1,c);
 txt(str,x,y-1,n,c,'Arial')
}
function tile(s,X,Y,size){
 const previous=g,canvas=surface(size,size);
 g.translate(-X,-Y);
 rect(X,Y,size,size,'#72746b');
 if(X<3200&&Y>=0){
   for(let x=Math.floor(X/38)*38;x<X+size;x+=38)for(let y=Math.floor(Y/38)*38;y<Y+size;y+=38){
     const k=hash(x,y);rect(x,y,37,37,k>.9?'#86857b':k>.62?'#807f76':'#7c7e76');
     if(k<.07)stroke(x+10,y,x+23,y+36,'#45494588')
   }
 }
 MC.Architecture.terrain(g,s,X,Y,size);
 MC.Urban.ground(g,s);
 MC.Architecture.details(g,s);
 for(const b of s.buildings)if(b.x<X+size+10&&b.x+b.w>X-10&&b.y<Y+size+10&&b.y+b.h>Y-10){
   MC.Urban.path(g,MC.Layout.outline(b),true);MC.Urban.stroke(g,'#474842',14);
   MC.Urban.stroke(g,'#aba38e',8)
 }
 for(let j=0;j<6800;j++){
   const x=hash(j,1)*size+X,y=hash(j,2)*size+Y;
   rect(x,y,hash(j)*3+.6,hash(j,7)*2+.45,j%4?'#10181126':'#e2dbc133')
 }
 g=previous;return canvas
}
function rooftop(b,i){
 const {w,h}=b,previous=g,tex=surface(w,h);
 MC.Architecture.roof(g,b,i);
 if(b.name&&b.style!=='arena'&&b.style!=='pool'&&b.style!=='precinct'){
   const font=Math.min(15,Math.floor((w-24)/b.name.length/.64));
   sign(w/2,['LARAS GARAGE','HAFENWERK','STADTDEPOT','WESTHOF','AFTER HOURS'].includes(b.name)?h*.49:h-21,b.name,b.type==='club'?'#e69b78':'#f5d7a0',font)
 }
 g=previous;return tex
}
function cached(map,key,create,max){
 if(!map.has(key)){
   if(map.size>=max)map.delete(map.keys().next().value);
   map.set(key,create())
 }
 const value=map.get(key);map.delete(key);map.set(key,value);return value
}
// Original arcade tokens, drawn in profile with an extruded edge and a moving highlight.
const {tokens}=MC.KitArt;
function token(q,s,still,nearest){
 const id=q.kind,art=tokens[id],t=still?0:s.time,phase=t*2.25+q.x*.017;
 const elapsed=s.time-q.collected,grab=q.wait>0;
 if(grab&&(!(elapsed<.62)||still))return;
 const progress=grab?elapsed/.62:0,fade=1-progress;
 const turn=still?1:Math.cos(phase),tilt=Math.sin(phase);
 const size=1.06*(grab?1+.3*Math.sin(progress*Math.PI*2):1);
 const x=q.x+(s.player.x-q.x)*progress,y=q.y-14+4*tilt-progress*45;
 g.save();g.globalAlpha=fade;
 if(!grab){
   g.save();g.translate(q.x,q.y+8);g.scale(1,.26);
   dot(0,0,19+Math.abs(turn)*7,'#11191891');dot(0,0,14+Math.abs(turn)*5,'#0b101481');g.restore();
   for(const k of [-1,1]){
     stroke(q.x+k*25,q.y+4,q.x+k*30,q.y+8,art.trim,2);
     stroke(q.x+k*30,q.y+8,q.x+k*25,q.y+12,art.trim,2)
   }
 }else{
   for(let j=0;j<9;j++){
     const a=j*TAU/9,dx=Math.cos(a),dy=Math.sin(a),r=15+progress*37;
     stroke(q.x+dx*r,q.y-12+dy*r,q.x+dx*(r+6),q.y-12+dy*(r+6),j%2?art.trim:'#fff4ce',2)
   }
 }
 g.save();g.translate(x,y);g.rotate(-.14+tilt*.08);
 g.scale(size*(.16+.84*Math.abs(turn)),size);
 const path=()=>{g.beginPath();for(const [a,b] of art.shape)g.lineTo(a,b);g.closePath()};
 g.lineJoin='round';
 for(let i=3;i>=0;i--){
   g.save();g.translate(i*tilt*1.7,i*.8);path();
   g.lineWidth=3;g.strokeStyle='#10181d';g.stroke();
   g.fillStyle=i?'#43525a':'#e4e5da';g.fill();g.restore()
 }
 MC.KitArt.icon(g,id,t);path();g.clip();
 if(!still){
   const sheen=(s.time*39+q.x)%100-50;
   poly([[sheen,-14],[sheen+7,-14],[sheen-4,14],[sheen-11,14]],'#ffffffe0')
 }
 g.restore();
 if(grab)txt(q.gain?'+'+q.gain:'✓',x,y-21,15,'#ffdf96','Arial');
 else if(nearest===q){
   sign(q.x,q.y-47,(q.full?'VOLL · ':'')+gear[id].name.toUpperCase(),art.trim,11)
 }
 g.restore()
}
class View{
 constructor(canvas,s){
   this.canvas=canvas;this.tiles=new Map();this.roofs=new Map();this.zoom=1;
   this.puddles=[];
   for(let i=0;i<530;i++){
     const x=hash(i,28)*MC.Metro.width,y=hash(i,79)*MC.Metro.height+MC.Metro.minY;
     if(MC.Layout.asphalt(s,x,y,-12))
       this.puddles.push([x,y,21+hash(i)*71])
   }
   this.lights=[];
   for(const x of s.roads.vertical)for(const y of s.roads.horizontal)for(const k of [-1,1])for(const n of [-1,1])this.lights.push([x+k*99,y+n*99]);
   for(const r of MC.Layout.roads(s))if(r.kind==='road')for(let t=r.start+200;t<r.end;t+=380){
     const q=MC.Layout.point(r,t,r.width/2+9);this.lights.push([q.x,q.y])
   }
   this.resize()
 }
 resize(){
   const d=this.d=Math.min(1.7,devicePixelRatio||1);
   this.w=innerWidth;this.h=innerHeight;this.canvas.width=this.w*d;this.canvas.height=this.h*d;
 }
 visible(x,y,r=140){return Math.abs(x-this.cx)<this.w/this.zoom/2+r&&Math.abs(y-this.cy)<this.h/this.zoom/2+r}
 building(b,i,player,target){
   const {x,y,w,h}=b;
   if(!this.visible(x+w/2,y+h/2,Math.max(w,h)))return;
   // Project the four facade edges away from the camera's ground point.
   const relief=.04+(b.height||35)*.0021;
   const dx=clamp((x+w/2-this.cx)*relief,-46,46),dy=clamp((y+h/2-this.cy)*relief,-46,46);
   const X=x+dx,Y=y+dy;
   const night=this.night,style=b.style;
   const behind=q=>q&&q.x>=X-18&&q.x<=X+w+18&&q.y>=Y-18&&q.y<=Y+h+18;
   g.save();if(behind(player)||behind(target))g.globalAlpha=.43;
   function wall(a,b,u,v,c){
     const len=Math.hypot(u,v);
     poly([[a,b],[a+u,b+v],[a+u+dx,b+v+dy],[a+dx,b+dy]],c);
     g.save();g.transform(u/len,v/len,dx/32,dy/32,a,b);
     for(let j=1;j<30;j+=6)rect(0,j,len,1,'#1c151641');
     rect(0,0,len,3,'#1314148a');rect(0,27,len,4,'#211b1b73');
     rect(0,29,len,1.5,'#c2b79487');
     if(['saw','cargo','garage','market'].includes(style)){
       for(let j=3;j<len-3;j+=7)rect(j,0,2,30,'#1c151644');
       for(let j=14;j<len-42;j+=68){
         rect(j,0,42,24,'#302b26');rect(j+2,1,38,21,'#776f5e');
         for(let k=0;k<5;k++)rect(j+2,2+k*4,38,1,'#292c2a')
       }
     }else if(['glass','tower','pool','arena','hospital'].includes(style)){
       const step=style==='arena'?34:style==='tower'?13:22;
       for(let j=3;j<len-step;j+=step){
         rect(j,2,step-2,25,'#2c3d42');rect(j+1,3,step-5,21,hash(a+j,b)<night*.62?'#deb478':'#678188');
         rect(j+1,8,step-5,3,'#a3c1c4');rect(j,16,step-2,2,'#394348')
       }
     }else for(let j=6;j<len-17;j+=26){
       rect(j,6,16,21,'#262626');rect(j+2,9,12,14,hash(a+j,b)>1-night*.79?(j%4?'#e0a861':'#f1c580'):'#384549');rect(j+6,9,1,15,'#302922');rect(j-1,26,18,2,'#a19580')
     }
     g.restore()
   }
   const ring=MC.Layout.outline(b);
   for(let n=0;n<ring.length;n++){
     const a=ring[n],z=ring[(n+1)%ring.length],u=z.x-a.x,v=z.y-a.y;
     if(u*dy-v*dx>0)wall(a.x,a.y,u,v,Math.abs(u)>Math.abs(v)?b.color:(i%2?'#563d33':'#504842'))
   }
   MC.Urban.path(g,ring,true,dx,dy);g.clip();
   g.drawImage(cached(this.roofs,i,()=>rooftop(b,i),40),X,Y);
   if(this.snow>.01){
     g.save();g.globalAlpha*=this.snow;
     rect(X+5,Y+5,w-10,h-45,'#e3efef99');
     for(let k=0;k<w-22;k+=13)rect(X+6+k,Y+3,13,6+hash(k,i)*6,'#eef4f5');
     for(let k=0;k<h-42;k+=14)rect(X+3,Y+7+k,5+hash(i,k)*5,14,'#ebf7f7cb');
     for(let k=0;k<w-22;k+=15)rect(X+5+k,Y+h-7,15,5+hash(i,k)*6,'#e5ebee');
     g.restore()
   }
   MC.Urban.path(g,ring,true,dx,dy);MC.Urban.stroke(g,'#292c2c',12);
   MC.Urban.stroke(g,'#b7ac97',7);MC.Urban.stroke(g,'#48453e',3);
   g.restore()
 }
 // Characters face local +x. Shoes, opposite arms and a shifting shoulder plane
 // share one gait cycle, while the head and equipped item turn towards the aim.
 person(p,role=''){
   const hero=role==='martin',diana=role==='diana',lara=role==='lara',guest=role==='gast',chief=!!p.chief;
   const named=hero||diana||lara||chief,time=this.still?0:this.time;
   const motion=chief?(p.phase==='exit'?1.3:p.phase==='chase'?1.05:.4):p.transit?1:hero||p.partner?this.gait:0;
   const resting=1-clamp(motion*1.8,0,1),sprint=clamp((motion-1)*3.2,0,1);
   const idle=resting*Math.sin(time*(diana?2.7:lara?1.8:2.2)+(diana?2:0));
   const angle=(p.angle||0)+(hero&&!this.still&&!p.transit?this.fadeTurn:0);
   const phase=(p.anim??p.step??0)+(diana?1.5:lara?.72:0);
   const coat=hero?(this.outfit||'#ca8547'):diana?'#b6372c':lara?'#488878':guest?'#a09888':p.color||'#696566';
   if(p.down>0&&p.down<12&&!p.awaiting)return;
   const rise=this.still||!hero?0:Math.sin(this.vault*Math.PI);
   const scale=named?this.figureScale:p.uniform?1.12:1.02;
   const flight=chief&&p.phase==='exit'&&!this.still?Math.sin(Math.PI*p.clock/.62):0;
   const civilian=!named&&!guest&&!p.scared&&!p.down&&!p.uniform&&!p.enemy&&Number.isInteger(p.id);
   const action=civilian?(p.role==='kiosk'?'talk':p.role==='stall'?'bag':p.id%5===1?'phone':p.id%5===3?'bag':p.id%4===0?'talk':''):'';
   const transition=hero&&!this.still&&!p.transit&&this.pose;
   const progress=transition?clamp((this.time-transition.started)/(transition.duration||.32),0,1):1;
   const swap=transition?.kind==='switch'&&progress<1;
   const id=swap&&progress<.5?transition.from:this.selected;
   const equip=swap?Math.abs(2*progress-1):1;
   const pulse=transition?.kind==='pulse'?Math.sin(progress*Math.PI):0;
   const charge=transition?.kind==='charge'?Math.sin(progress*Math.PI):0;
   const style=gear[id],sweep=transition&&['throw','swing'].includes(transition.kind)?Math.sin(progress*Math.PI):0;
   const heavy=style?.group===4,hand=hero&&!p.transit&&tokens[id],skin='#dda27c',hair=diana?'#37241f':lara?'#663d2c':'#513626';
   const stride=this.still?0:Math.sin(phase)*(named?motion:p.scared?1.1:.72);
   const u=clamp(1-(p.stumble||0)/.7,0,1);
   const fall=p.down?clamp((16-p.down)*4,0,1):this.still?0:Math.min(1,u*3.4,(1-u)*2.55);
   g.save();g.translate(p.x,p.y);
   g.save();g.translate(this.sunX*(6+rise*8),this.sunY*(6+rise*8));g.rotate(angle);
   g.scale(scale*(1+.72*fall),.87*scale);dot(0,0,14,'#10161962');g.restore();
   g.translate(0,-rise*19-flight*8);g.rotate(angle);g.scale(scale,scale);
   if(fall){g.rotate(fall*.75);g.translate(3*fall,0)}
   if(chief){
     const tail=8*Math.sin(time*4.7),sweep=10*Math.sin(time*3);
     g.beginPath();g.moveTo(-6,0);g.quadraticCurveTo(-15,tail,-22,sweep);
     g.strokeStyle='#35363b';g.lineWidth=6;g.stroke();g.strokeStyle='#929592';g.lineWidth=3;g.stroke();
     dot(-22,sweep,2.5,'#393d42')
   }
   for(const side of [-1,1]){
     const swing=side*stride,x=-5+swing*(lara?6:diana?7:8)-10*fall+side*6*rise,y=side*(5+2*fall+rise*2);
     rect(x-6,y-3,13,6,'#111920');rect(x-4,y-2,8,4,lara?'#364740':'#384655');
     rect(x+3,y-2,3,4,named?'#e1caac':'#191f23');
     let reach=hand?4+equip*7-5*charge-3*pulse:4-(diana?7.5:lara?4.2:6)*swing+fall*8;
     let arm=11+rise*3+(diana?1:0)+sprint;
     if(hand){
       reach+=side*(heavy?5:style.n===11?2:1)*stride+(side===1?9:-4)*sweep;
       arm+=heavy?2:style.n===11?-2:0;
       if(heavy)reach-=2;
       if(style.n===3||style.n===4)reach+=side*stride*(style.n===3?1.5:2.8);
       if(style.n===24)reach+=side*stride*2.4;
       if(style.cue==='spark')arm+=Math.sin(time*26)*pulse*4;
       if(style.n===11)dot(reach,side*arm,4,'#a56e47')
     }
     if(hero&&!hand&&side===1)reach-=resting*6;
     if(lara&&side<0)reach-=resting*8;
     if(action==='talk'&&side===1){reach=9+Math.sin(time*6+p.id)*4;arm=12+Math.cos(time*5)*3}
     if(action==='phone'&&side===-1){reach=6;arm=8}
     stroke(-3,side*8,reach-2,side*arm,'#17202a',7);
     stroke(-3,side*8,reach-2,side*arm,coat,5);
     dot(reach,side*arm,2.8,skin);
     if(action==='bag'&&side===1){
       stroke(reach-3,13,reach+3,14,'#d9cab0',3);rect(reach-6,14,12,6,'#ad7044');rect(reach-5,15,10,2,'#f5ddb2')
     }
   }
   g.translate(Math.abs(stride)*1.35+fall*4+2*sprint+idle*.55,0);
   g.rotate(stride*(lara?.095:.15)+idle*(diana?.13:lara?-.05:.04));
   rect(-8-5*fall,-9,16+5*fall,18,'#141b20');rect(-7-5*fall,-8,14+5*fall,16,coat);
   rect(-7,-8,13,2,'#f9ddbc55');rect(-7,6,13,2,'#121b2470');
   if(named){
     for(const side of [-1,1])rect(-6,side*8-1,8,2,diana?'#efe1cd':lara?'#97b6a1':'#e6b16e');
     rect(-7,-6,3,12,diana?'#791f1a':lara?'#255344':'#e9be80')
   }
   if(p.uniform){rect(-7,-9,3,18,'#aad6ff');rect(-5,4,5,4,'#f5c36b')}
   g.translate(2+5*fall,0);
   const r=named?7.5:6.5;
   dot(0,0,r+1,'#1a1716');dot(1,0,r,skin);
   if(chief){
     g.rotate(.44*Math.sin(time*2.3)*(p.phase==='chase'?.17:1));
     dot(-1,0,9,'#777b80');
     for(const k of [-1,1]){
       const ear=9+Math.max(0,Math.sin(time*4+k))**7*3;
       poly([[-3,2*k],[-10,ear*k],[1,8*k]],'#b7bab8');
       poly([[-3,4*k],[-8,(ear-1)*k],[-1,7*k]],'#735855');
       dot(4,k*4,2,'#ffe090');rect(4,k*4-1,1,2,'#22190d');
       for(let j=0;j<2;j++)stroke(5,3*k,9+j,(7+j*2)*k,'#e2e2d8')
     }
     dot(7,0,3,'#ced0c9');dot(7.5,0,1.4,'#252d34')
   }else if(p.uniform){
     dot(-1,0,7,'#183451');rect(4,-6,5,12,'#101c2a');rect(2,-6,2,12,'#8bc4ef');rect(1,-2,4,4,'#ffce64')
   }else{
     const hairTint=named?hair:guest?'#8b8a86':['#352827','#513c2d','#392b28','#906648'][(p.id||0)%4];
     if(diana){stroke(-4,0,-17,3*stride+idle,hair,7);dot(-9,0,2,'#ecb453')}
     if(lara)for(const k of [-1,1]){dot(-4,k*4,6,hair);dot(-1,k*6,3.5,'#845037')}
     dot(-1,0,r-.4,hairTint);stroke(-4,-3,2,-4,'#fff1ce45',2);
     rect(5,-3,1.6,6,'#b27b58');
     if(hero)rect(6,-3,1.5,6,'#523526');
     if(action==='phone'){rect(-2,-10,10,5,'#192129');rect(0,-10,6,3,'#99d5df')}
   }
   if(hand&&equip>.025&&style.n!==11){
     if(style.cue==='swing'&&sweep&&!this.still){
       g.save();g.strokeStyle='#f4dec34a';g.lineWidth=5;g.beginPath();g.arc(12,7,17,-.3,sweep*1.5);g.stroke();g.restore()
     }
     const buzz=style.cue==='buzz'&&pulse?Math.sin(time*75)*1.6:0;
     g.save();g.translate(4+11*equip-4*pulse-7*charge+8*sweep,7+3*charge+buzz);
     g.rotate((1-equip)*1.25+charge*.85+pulse*(id===7?-.4:-.12)+sweep*(style.toss?-1.2:1.34));
     const f=(heavy?.68:style.toss?.42:style.close?.6:.53)*equip;
     g.scale(f,f);MC.KitArt.icon(g,id,this.still?0:this.spinAngle,this.spin);
     g.restore()
   }
   g.restore();
   if(p.uniform){
     if(chief)sign(p.x,p.y-32,'TED','#bcdfff',10);
     else poly([[p.x-6,p.y-24],[p.x+6,p.y-24],[p.x+5,p.y-18],[p.x,p.y-15],[p.x-5,p.y-18]],'#84c6ff')
   }
   if(p.enemy)poly([[p.x-5,p.y-23],[p.x+5,p.y-23],[p.x,p.y-17]],'#fa6a4b')
 }
 dog(d){
   const phase=this.still?0:Math.sin(d.step??this.time*15);
   g.save();g.translate(d.x,d.y);g.rotate(d.angle||0);
   stroke(-14,0,-23,phase*5,'#64462f',4);
   for(const k of [-1,1])for(const j of [-1,1])rect(k*(9+phase*4*j)-4,6*j-2,7,4,'#bf8a5a');
   rect(-13,-6,24,12,'#835533');rect(-8,-7,13,14,'#24384d');rect(-6,-6,3,12,'#7cbee0');
   dot(11,0,7,'#af7950');dot(16,0,4,'#382b22');dot(19,0,2,'#191e22');
   for(const k of [-1,1])poly([[12,k*4],[5,k*10],[6,k*2]],'#51331f');
   g.restore()
 }
 // The simulation hands control over immediately. Only the visible occupants
 // cross the threshold here. A fast departure cuts the blend short.
 crossing(s,c){
   const entry=s.entry;
   if(this.still||entry?.id!==c.id)return null;
   const entering=s.player.inCar===c.id;
   if(!entering&&s.player.inCar)return null;
   const depart=entering?Math.abs(c.speed||0)/220:distance(s.player,c)>90?.55:0;
   const elapsed=s.mode==='failed'?s.outro*1.5:s.time-entry.at;
   const u=clamp(elapsed/.68+depart,0,1);
   if(u===1)return null;
   if(this.doorEntry!==entry){
     this.doorEntry=entry;
     const clear=side=>{
       const r=models[c.type].w*.5+19;
       const x=c.x-Math.sin(c.angle)*side*r,y=c.y+Math.cos(c.angle)*side*r;
       return this.world.isClear(x,y,11)&&!s.cars.some(v=>v.active&&v!==c&&Math.hypot(v.x-x,v.y-y)<v.radius+7)
     };
     let side=entry.side<0?-1:1;
     if(!clear(side)&&clear(-side))side*=-1;
     this.driverSide=side;this.passengerSide=clear(-side)?-side:side
   }
   const inside=entering?u:1-u;
   const door=clamp(Math.min((inside-.28)/.3,(1-inside)/.17),0,1);
   return {u,inside,door,side:this.driverSide,passengerSide:this.passengerSide,entering}
 }
 people(game,c){
   const s=game.s,p=s.player,vehicle=c||s.cars.find(v=>s.entry?.id===v.id&&v.active);
   const transit=vehicle&&this.crossing(s,vehicle);
   if(!s.passenger||c&&!transit)this.companion=null;
   if(c&&!transit)return;
   const from=transit?.entering?{x:s.entry.fromX??vehicle.x,y:s.entry.fromY??vehicle.y}:p;
   const draw=(role,second)=>{
     let x=from.x,y=from.y,angle=s.aim?.a??p.angle;
     if(second){
       // Select a free place behind Martin, then walk there without hopping sides.
       const a=p.angle,ca=Math.cos(a),sa=Math.sin(a);
       const rel=[[-33,19],[-33,-19],[0,35],[0,-35],[34,13],[34,-13]];
       for(const [f,side] of rel){
         const X=x+ca*f-sa*side,Y=y+sa*f+ca*side;
         if(game.isClear(X,Y,11)&&!s.cars.some(v=>v.active&&Math.hypot(v.x-X,v.y-Y)<v.radius+4)){
           x=X;y=Y;break
         }
       }
       const prev=this.companion;
       if(prev&&prev.role===role&&!this.still&&distance(prev,{x,y})<112){
         const d=Math.hypot(x-prev.x,y-prev.y);
         const k=Math.min(1,(s.time-prev.t)*298/Math.max(.001,d));
         angle=d>7?Math.atan2(y-prev.y,x-prev.x):angle;
         const X=prev.x+(x-prev.x)*k,Y=prev.y+(y-prev.y)*k;
         if(game.isClear(X,Y,10)){x=X;y=Y}
       }
       this.companion={x,y,role,t:s.time}
     }
     if(transit){
       const {inside}=transit;
       if(inside>.82)return;
       const side=second?transit.passengerSide:transit.side;
       const a=vehicle.angle,offset=side*(models[vehicle.type].w/2+15);
       const along=second&&side===transit.side?-17:3;
       const k=clamp(inside/.42,0,1),m=clamp((inside-.57)/.32,0,1);
       x=(x*(1-k)+(vehicle.x-offset*Math.sin(a)+along*Math.cos(a))*k)*(1-m)+vehicle.x*m;
       y=(y*(1-k)+(vehicle.y+offset*Math.cos(a)+along*Math.sin(a))*k)*(1-m)+vehicle.y*m;
       angle=Math.atan2(vehicle.y-y,vehicle.x-x)+(transit.entering?0:Math.PI)
     }
     this.person({x,y,angle,anim:transit?transit.u*10:p.anim,partner:second,transit:!!transit,stumble:second?0:p.stumble},role);
     if(!second&&s.bag){rect(x-14,y+5,12,8,'#b0844c');rect(x-10,y+6,2,6,'#392216')}
   };
   if(s.passenger)draw(s.passenger,true);
   draw('martin',false)
 }
 // All dimensions below are in the vehicle's local frame.
 dents(c,l,w){
   if(!c.dents||c.health>=100)return;
   for(const [key,angle,edge] of [['front',0,l],['right',Math.PI/2,w],['rear',Math.PI,l],['left',-Math.PI/2,w]]){
     const severity=clamp(c.dents[key]||0,0,1);
     if(!severity)continue;
     const bite=3+severity*9;
     g.save();g.rotate(angle);g.translate(edge-1,0);
     poly([[0,-10],[-bite*.45,-7],[-bite,-2],[-bite*.6,3],[-bite*.85,6],[0,10]],'#262826');
     stroke(-bite,-2,-bite*.6,3,'#d1c9ae',1.6);stroke(-bite*.45,-7,-bite,-2,'#87857a',1.6);
     for(let i=0;i<3;i++)stroke(-4-i,-7+5*i,-bite-2-i,-4+5*i,'#1a212793',1.3);
     if(severity>.24){
       const x=key==='front'?-l*.57:key==='rear'?-l*.49:-5;
       for(let i=0;i<6;i++){
         const a=i*TAU/6,k=4+severity*6;
         stroke(x,0,x+Math.cos(a)*k*.66,Math.sin(a)*k,'#d6e8ebc2',1)
       }
     }
     g.restore()
   }
 }
 wreck(wreck,s){
   this.fragments(wreck.id,s);
   const age=s.time-wreck.at;
   if(age<0||age>=2.3||!this.visible(wreck.x,wreck.y,130))return;
   const spec=models[wreck.type],l=spec.len/2,w=spec.w/2;
   g.save();g.translate(wreck.x,wreck.y);g.globalAlpha=clamp((2.3-age)*2,0,1);
   g.save();g.rotate(wreck.angle);
   rect(-l,-w,2*l,2*w,'#242727');rect(-l+4,-w+3,2*l-8,2*w-6,'#493831');
   for(const k of [-1,1])for(const j of [-1,1])rect(k*l*.6-6,j*w-3,13,6,'#191a19');
   g.restore();
   if(!this.still&&!wreck.cold){
     const bloom=Math.sin(Math.PI*clamp(age/.54,0,1));
     if(bloom>0)glow(0,0,50+bloom*65,'#ff9733c2');
     for(let i=0;i<22&&age<.76;i++){
       const a=hash(i,6)*TAU,r=age*(48+hash(i,3)*90);
       stroke(Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*(r+5),Math.sin(a)*(r+5),i%2?'#e3844b':'#ffcf71',2)
     }
     for(let i=0;i<13;i++){
       const u=(i/13+age*1.6)%1,x=(hash(i,45)-.5)*l*1.5,y=(hash(i,64)-.5)*w-age*4-u*25;
       const r=(5+hash(i)*13+bloom*13)*(1-u)*clamp(1.7-age,0,1);
       if(r>0){dot(x,y,r,'#d45123de');dot(x,y+2,r*.64,'#ffbb43');dot(x,y+4,r*.33,'#fff4a9')}
     }
   }
   for(let i=0;i<9;i++){
     const u=(hash(i,8)+age*.54)%1;
     dot((hash(i)-.5)*l+u*17,-u*62-10,4+u*19,'#292a2c92')
   }
   g.restore()
 }
 fragments(id,s){
   if(this.still||!s.debris?.length)return;
   for(const part of s.debris){
     if(part.id!==id)continue;
     const t=s.time-part.at,d=part.speed*(1-Math.exp(-3*t))/2;
     const x=part.x+Math.cos(part.angle)*d,y=part.y+Math.sin(part.angle)*d;
     const hop=Math.abs(Math.sin(t*10))*13*Math.max(0,1-t*1.55);
     g.save();g.globalAlpha=clamp((1.55-t)*3,0,1);
     dot(x,y+3,3,'#1619176d');g.translate(x,y-hop);g.rotate(part.angle+part.spin*Math.min(.65,t));
     rect(-4,-2,8,4,'#10191a');rect(-3,-1,6,2,part.color);g.restore()
   }
 }
 wheel(c,x,y,front,wide=6){
   const m=c.motion;
   g.save();g.translate(x,y);if(front)g.rotate(m?.steer||0);
   rect(-8,-wide/2,16,wide,'#101518');rect(-7,-wide/2+1,14,wide-2,'#2d3031');
   const phase=this.still?0:(m?.roll||0);
   for(let j=0;j<3;j++)rect(-7+(phase*1.5+j*4.5)%13.5,-wide/2,1.3,wide,'#615e58');
   g.restore()
 }
 lamps(c,s,l,w,bike=false){
   const m=c.motion,braking=m?.brake>0;
   const on=m?.indicator&&(this.still||s.time% .72<.37);
   for(const j of [-1,1]){
     const y=j*(bike?3:w-5),blink=on&&m.indicator===j;
     rect(l-4,y-2,4,4,'#ffefc4');rect(-l+1,y-2,4,4,braking?'#ffddbd':'#b12a24');
     if(braking||c.speed>0)glow(-l,y,braking?26:13,braking?'#ff372bd6':'#f6473059');
     if(blink)for(const end of [-1,1]){
       rect((l-3)*end-2,y-2,5,5,'#ffbe28');glow(end*l,y,22,'#ffa421d7')
     }
     if(this.wet>.14&&(braking||blink||c.speed>4)){
       g.save();g.globalAlpha=this.wet*(.45+.55*this.night);
       for(let i=0;i<7;i++){
         const dx=l+4+i*5,dy=y+Math.sin(i*6.7)*2;
         rect(-dx,dy,4,braking?4:2,blink?'#ffb33eaa':braking?'#ff543393':'#f34b323d');
         if(blink)rect(dx,dy,4,2,'#ffb33e80')
       }
       g.restore()
     }
   }
 }
 glass(c,l,w){
   if(c.type===12||c.type===18)return;
   const sweep=this.still?0:(1-Math.cos(TAU*(c.motion?.wiper||0)))*.5;
   for(const j of [-1,1]){
     const x=l*.53,y=j*(w-5);
     stroke(x,y,x-1-sweep*l*.21,y-j*(w-7)*(1-.58*sweep),'#172128',1.45)
   }
 }
 grime(c,l,w){
   if(!(c.dirt>.04))return;
   g.save();g.globalAlpha=clamp(c.dirt,0,1)*.72;
   for(let i=0;i<26;i++){
     const x=(hash(i,c.type)-.5)*1.78*l,y=(i%2?1:-1)*(w-1-hash(i,29)*w*.44);
     dot(x,y,1+hash(i,44)*2.25,i%3?'#614b34':'#9c805d')
   }
   g.restore()
 }
 bonnet(c,l,w,s){
   const rise=c.motion?.hood||0;if(!rise||[12,18].includes(c.type))return;
   const flap=this.still?0:Math.sin(s.time*13)*clamp(c.speed/210,0,1)*1.6;
   const left=l*.52-(rise*4+flap),right=l-3,edge=w-4;
   rect(l*.59,-edge,l*.37,edge*2,'#1a2023');
   for(let n=-edge+3;n<edge;n+=5)rect(l*.72,n,l*.16,2,'#635b54');
   const end=right-rise*l*.18;
   poly([[left,-edge],[end,-edge-1],[end-3,edge+1],[left,edge]],c.color);
   stroke(left,-edge,end,-edge-1,'#d3c7a7',1.4);
   stroke(left+1,0,end-5,2,'#251f1e',2);
   stroke(end-3,edge+1,end,-edge-1,'#312b29',2)
 }
 bike(c,s,l,k,occupied){
   const police=c.type===8,racing=c.type===10,lean=(c.motion?.lean||0);
   for(const j of [-1,1])this.wheel(c,j*(l-8),0,j===1,8);
   this.suspension(c,s);
   g.save();g.translate(0,lean*4);g.rotate(lean*.075);
   rect(-l+5,-5,l*2-10,10,'#151719');rect(-l+6,-4,2*l-14,8,k);
   dot(5,0,racing?10:7,k);rect(10,-11,3,22,'#181d23');
   if(racing||police)poly([[8,-8],[18,-4],[18,4],[8,8]],'#91bac7');
   if(police)for(const j of [-1,1]){
     rect(-l+6,j*8-4,12,8,'#d6dedb');rect(-l+7,j*8-3,8,6,'#28486c');
     if(this.still||j*Math.sin(s.time*12)>0)glow(-l+9,j*8,23,'#54a1ffff')
   }
   if(occupied||c.occupied){
     g.translate(0,lean*3.5);
     for(const j of [-1,1])stroke(0,j*5,11,j*9,'#212932',4);
     dot(0,0,8,police?'#29486c':occupied?(this.outfit||'#c78448'):'#445d68');
     dot(3,0,6,police?'#d9e1df':'#1a1f25');rect(5,-5,3,10,'#8aaab6');
     if(!police&&occupied&&s.passenger&&models[c.type].seats!==1){
       dot(-13,0,7,this.passengerCoat(s));dot(-12,0,5,'#28323a')
     }
   }
   g.restore();this.lamps(c,s,l,6,true)
 }
 passengerCoat(s){return s.passenger==='lara'?'#69a591':s.passenger==='diana'?'#dc5340':'#a59f93'}
 trim(c,l,w,s){
   switch(c.type){
     case 8:{
       const unit=c.unit??(c.chief?2:0);
       const stripe=['#3d6b8b','#c25c40','#dcaf55','#447f7c','#63729c'][unit]||'#497491';
       for(const j of [-1,1])rect(-l+5,j*(w-4)-2,l*2-10,4,stripe);
       if(c.chief){
         dot(-l*.58,0,9,'#18354b');dot(-l*.58,2,4,'#f7c861');
         for(let i=-1;i<2;i++)dot(-l*.58+i*4,-3,1.6,'#f7c861')
       }else txt(String(unit+1).padStart(2,'0'),-l*.56,0,10,'#f2edd3','Arial');
       break
     }
     case 11:
       for(const j of [-1,1])rect(-l+4,j*5-2,l*2-8,4,'#f1dfb2');
       rect(-l+2,-w,5,w*2,'#181c21');dot(0,0,8,'#f5e9c8');txt('7',0,0,12,'#1c2631','Arial');break;
     case 12:
       rect(-l*.55,-w+3,l*.79,2*w-6,'#192426');
       for(const y of [-7,7]){rect(-12,y-5,10,10,'#a3643d');rect(-12,y-5,3,10,'#daa273')}break;
     case 13:
       rect(-l+5,-w+4,l*1.07,2*w-8,'#275c70');
       for(let i=0;i<3;i++)for(const j of [-1,1]){dot(-l+12+i*11,j*6,5,'#b9c9c9');dot(-l+12+i*11,j*6,3,'#6c8489')}break;
     case 14:
       rect(-l+4,-w+4,l*1.12,2*w-8,'#353b3b');dot(-4,0,11,'#db9b31');
       rect(-l+2,-5,l,10,'#f2bb44');for(let i=-l+6;i<-7;i+=9)stroke(i,-5,i+4,5,'#302d26',3);break;
     case 15:
       for(let j of [-1,1])rect(-l+4,j*6-1,l*1.2,3,'#b3bdbd');
       for(let i=-l+7;i<l*.2;i+=6)rect(i,-6,2,12,'#d9d6c7');break;
     case 16:
       rect(-l+5,-w+2,l*1.15,2*w-4,'#eae7cd');rect(-l*.37-3,-10,6,20,'#b13c33');rect(-l*.37-10,-3,20,6,'#b13c33');break;
     case 17:
       for(let j of [-1,1])for(let i=-l+6;i<l-8;i+=6)rect(i,j*(w-4)-2,3,4,'#f4ce69');
       rect(-8,-9,15,18,'#161a20');rect(-6,-7,11,14,'#f9ca5a');break;
     case 18:
       for(let j of [-1,1]){stroke(-l*.52,j*10,l*.4,-j*10,'#bbad86',3);for(let k of [-1,1])rect(k*l*.59-8,j*(w+1)-5,16,10,'#1a2022')}break;
     case 19:
       rect(-l+2,-w+3,3,2*w-6,'#e1d8b7');rect(l-5,-w+3,3,2*w-6,'#e1d8b7');
       rect(-l*.4,-w+4,l*.59,2*w-8,'#e0d8bc');for(const j of [-1,1])dot(l-7,j*8,4,'#fff0bc');break;
     case 20:
       for(const j of [-1,1])rect(-l+3,j*(w-5)-2,l*1.18,4,'#b73d2b');
       rect(-l*.6,-10,l*.57,20,'#e5dec5');txt('09',-l*.32,0,15,'#322c26','Arial');break
   }
   if(c.type===15||c.type===16){
     const x=l*.19;rect(x,-12,6,24,'#1c3449');
     for(const j of [-1,1]){rect(x,j*8-4,6,8,'#528cc2');if(!this.still&&c.speed>5&&j*Math.sin(s.time*9)>0)glow(x,j*8,24,'#5ca7ffcc')}
   }
 }
 suspension(c,s){
   if(this.still)return;
   const shift=MC.Driving.recoil(c,s.time);
   if(shift)g.translate(shift.x,shift.y)
 }
 car(c,s){
   this.fragments(c.id,s);
   const policeBike=c.type===8&&(c.unit===3||c.livery==='motor');
   const v=models[c.type],l=policeBike?25:v.len/2,w=policeBike?9:v.w/2,k=c.color;
   const transit=this.crossing(s,c),family=v.family??c.type;
   const occupied=transit?transit.inside>.82:s.player.inCar===c.id;
   const lift=s.stunt?.car===c.id&&!this.still?Math.sin(Math.PI*clamp((s.time-s.stunt.at)/.52,0,1)):0;
   if(lift>0){
     g.save();g.translate(c.x+lift*7,c.y+lift*7);g.rotate(c.angle);rect(-l,-w,l*2,w*2,'#0a101481');g.restore()
   }
   g.save();g.translate(c.x,c.y-lift*31);g.rotate(c.angle);g.scale(1+lift*.12,1+lift*.12);
   if(c.speed>5||c.id===s.player.inCar){
     const grad=g.createLinearGradient(l,0,l+122,0);grad.addColorStop(0,'#fff1bc65');grad.addColorStop(1,'#fff6dc00');
     for(const side of [-1,1])poly([[l-4,side*w],[l+123,side*51],[l+123,-side*18],[l-4,side*6]],grad)
   }
   const bike=v.bike||policeBike;
   if(c.slip>.18&&c.speed>35&&!this.still){
     for(const j of [-1,1])for(let i=0;i<4;i++){
       const k=(i*.25+s.time*1.8)%1;
       dot(-l*.6-k*32,j*(w-2+k*7),k*(5+8*c.slip),this.wet>.25?'#cee8f250':'#d2d4ce4d')
     }
   }
   if(bike){
     const rider=policeBike?(!c.officer||c.officer.phase==='exit'&&c.officer.clock<.25||
       c.officer.phase==='board'&&c.officer.clock>.37):occupied;
     this.bike(c,s,l,k,rider||c.occupied);MC.Architecture.vehicles(g,c,s,l,w,this.still);this.grime(c,l,w);this.dents(c,l,w);g.restore();return
   }
   if(lift<.15)rect(-l+4,-w+5,2*l+5,2*w+3,'#0b0e1299');
   rect(-l,-w+2,l*2,2*w-4,'#181e20');
   for(const side of [-1,1])for(const end of [-1,1])this.wheel(c,end*l*.64,side*(w+1),end===1,8);
   this.suspension(c,s);
   rect(-l+2,-w,l*2-5,2*w,k);
   rect(-l+5,-w+2,2*l-11,2,'#ffffff72');rect(-l+4,w-4,2*l-9,3,'#121b1f63');
   rect(-l*.62,-w+2,l*1.18,2*w-4,'#111d23');
   rect(l*.28,-w+4,l*.25,2*w-8,'#4e6166');
   stroke(l*.38,-w+5,l*.31,w-4,'#98adab');
   rect(-l*.43,-w+4,l*.7,2*w-8,k);rect(-l*.4,-w+5,l*.63,1,'#ffffff6a');
   if(c.type===3){rect(-9,-8,14,16,'#1f2425');rect(-7,-6,10,12,'#f3c647')}
   if(family===2||family===5||family===7||c.livery==='van'){
     rect(-l+5,-w+3,l*1.24-6,2*w-6,k);
     for(let j of [-1,1])rect(-l+8,j*(w-6),l*1.14,2,'#363d3c')
   }
   if(family===7)for(let j=0;j<3;j++){rect(-l+11+j*22,-9,14,18,'#272f35');rect(-l+12+j*22,-8,12,16,'#999992')}
   if(family===6){rect(-l+5,-w+3,l*.82,w*2-6,'#303637');for(let j=-10;j<=10;j+=5)rect(-l+7,j,l*.77,2,'#515952')}
   if(family===4)for(let j of [-1,1])rect(l*.61,6*j-2,7,4,'#352424');
   this.trim(c,l,w,s);
   const waiting=c.id==='park-6'&&!c.owned&&s.pedestrians.some(p=>p.role==='taxi'&&!p.down&&distance(p,c)<14);
   const driver=occupied||c.occupied||waiting||c.kind==='police'&&(!c.officer||
      c.officer.phase==='exit'&&c.officer.clock<.25||c.officer.phase==='board'&&c.officer.clock>.37);
   if(driver){
     const open=c.type===12||c.type===18,wide=family===7||family===5;
     const x=open?-5:l*.395;
     const occupant=(x,y,color)=>{
       dot(x,y,wide?5:4.6,'#161c21');dot(x,y,wide?4.45:4,color);dot(x-1,y,2.55,'#372c25')
     };
     occupant(x,-6,occupied?(this.outfit||'#d89956'):c.kind==='police'?'#4277ad':'#9d9377');
     if(waiting||occupied&&s.passenger&&v.seats!==1){
       if(family===3){
         rect(-l*.63,1,l*.21,11,'#304454');occupant(-l*.53,6,this.passengerCoat(s))
       }else occupant(x,6,this.passengerCoat(s))
     }
   }
   this.glass(c,l,w);this.grime(c,l,w);this.bonnet(c,l,w,s);MC.Architecture.vehicles(g,c,s,l,w,this.still);
   if(c.type===34){
     for(const j of [-1,1]){rect(-l+6,j*(w-2)-2,l*2-12,4,'#254e7a');rect(-5,j*8-6,8,12,'#314759')}
     rect(-l+4,-13,11,26,'#254e7a');txt('P',-l+10,4,11,'#fbeaaa','Arial')
   }
   if(c.type===8||c.type===34&&occupied&&s.priorityCar===c.id&&s.priorityUntil>s.time){
     rect(-9,-w+1,16,2*w-2,'#252d31');
     for(let j of [-1,1]){
       const col=(this.still?1:Math.sin(s.time*12))*j>0?'#65a9ff':'#ef4c37';
       rect(-5,j*9-6,8,12,col);glow(0,j*10,42,col+'a0')
     }
   }
   const cop=c.officer;
   if(cop&&(cop.phase==='exit'||cop.phase==='board')){
     const open=Math.sin(Math.PI*clamp(cop.clock/.62,0,1));
     g.save();g.translate(l*.32,w*cop.side);g.rotate(-cop.side*open*1.26);
     rect(-26,-4,27,8,'#142331');rect(-25,-3,24,6,'#d8ded9');rect(-23,-2,20,3,'#426685');g.restore()
   }
   if(transit){
     const open=this.still?0:(transit.door??Math.sin(transit.u*Math.PI))*1.23;
     for(const side of new Set(s.passenger?[transit.side,transit.passengerSide??-transit.side]:[transit.side])){
       g.save();g.translate(l*.3,w*side);g.rotate(-side*open);
       rect(-24,-4,25,8,'#12191d');rect(-23,-3,24,6,k);rect(-22,-2,19,3,'#384d55');
       rect(-19,-1,4,1,'#bbc7c6');g.restore()
     }
   }
   if(c.beat){
     rect(-8,-w,16,w*2,'#1a425a');rect(-5,-13,10,26,'#85b6db');rect(-4,-5,8,10,'#eaf2ec');
     if(s.wanted&&!this.still)glow(0,Math.sin(s.time*11)>0?8:-8,24,'#4495ff')
   }
   if(c.type===33){
     for(const j of [-1,1]){rect(-l+8,j*(w-3),l*2-15,1.8,'#edca84');rect(-l+15,5*j-4,10,8,'#334f59')}
     for(let i=-3;i<=3;i++)rect(l-5,i*3,4,1.3,'#ccc5b2')
   }
   if(c.company!=null){
     const team=MC.Life.crews[c.company];
     if(team){rect(-15,-9,17,18,'#10232a');txt(team.mark,-6,4,12,team.color,'Arial')}
   }
   const dispatch=MC.Career.dispatch(s,c);
   if(dispatch){
     for(const i of [-1,1])rect(-l+6,i*(w-3),2*l-14,2,'#2e7768');
     rect(-14,-9,23,18,'#17473f');txt('M'+dispatch,-3,4,11,'#ffde84','Arial')
   }
   if(c.plate){rect(-l-1,-9,5,18,'#fff3d6');rect(-l-1,-9,5,4,'#a33e38')}
   if(occupied&&s.call?.guest){dot(l*.37,7,5,s.call.id===14?'#f27076':'#f2c354');dot(l*.34,7,3,'#422c27')}
   if(occupied&&s.companion&&s.companion.mode!=='walk'){
     const t=s.companion,hop=t.mode==='dash'?(this.still?1:Math.sin(Math.PI*(t.dash-s.time)/2)):0;
     g.save();g.translate(l*.35+9*hop,7-7*hop);g.rotate(-.13+hop*.35);
     dot(-2,0,6,'#262321');dot(1,0,5,'#8998aa');
     for(const i of [-1,1]){
       poly([[0,i*2],[-3,i*6],[4,i*3]],'#43332c');
       stroke(3,i*1.4,4,i*2.3,t.mode==='sleep'?'#342621':'#e2fa8e',1.5)
     }
     dot(5,0,1.3,'#edafa2');g.restore()
   }
   if(c.glass){
     poly([[l*.24,-w+5],[l*.49,-w+8],[l*.32,-1],[l*.52,5],[l*.27,w-5]],'#12252d');
     for(const j of [-1,1])stroke(l*.38,1,l*.52,j*(w-6),'#cff3f2',1.4)
   }
   this.lamps(c,s,l,w);
   for(const j of [-1,1])rect(9,j*w-2,6,4,'#161d20');
   this.dents(c,l,w);
   if(c.health<50)for(let i=0;i<4;i++){let t=(i*.25+(this.still?0:s.time))%1;dot(l-10-t*16,t*17-6,3+t*7,'#282828a0')}
   g.restore();
   if(c.plate&&c.speed<12&&distance(c,s.player)<125)sign(c.x,c.y-35,c.plate,'#f9dc90',10);
   if(c.beep>s.time)sign(c.x,c.y-32,'MÖÖP','#f4d091',10);
   if(c.chief&&!c.officer)sign(c.x,c.y-47,'TED','#adcde0',10)
 }
 updateAtmosphere(s,dt){
   const t=s.time,dynamic=!s.weather,old=this.walker;
   const reset=!old||old.player!==s.player||old.oldTown!==!!s.oldTown||t<old.t;
   const elapsed=reset?0:clamp(t-old.t,0,.2);
   if(reset){
     this.traces=[];this.trackLast=new WeakMap();this.gait=0;this.fadeTurn=0;
     this.companion=null;this.sunPhase=0;this.driverSide=null;this.passengerSide=null
   }
   this.still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   this.figureScale=Math.min(this.w,this.h)<580?1.34:1.22;
   this.time=t;this.outfit=s.outfit;this.selected=s.selected;this.pose=s.pose;this.spin=s.spin;this.spinAngle=s.spinAngle;
   this.vault=s.vault?clamp((t-s.vault.at)/s.vault.duration,0,1):0;
   const speed=elapsed>0&&!s.player.inCar?distance(old,s.player)/elapsed:0;
   const pace=clamp(speed/165,0,1.38);
   this.gait+=(pace-this.gait)*clamp(elapsed*(pace>this.gait?27:15),0,1);
   const turn=reset?0:s.player.angle-old.angle;
   if(elapsed>0)this.fadeTurn=clamp((this.fadeTurn-Math.atan2(Math.sin(turn),Math.cos(turn))*.26)*Math.exp(-elapsed*10),-.38,.38);
   this.walker={x:s.player.x,y:s.player.y,t,player:s.player,oldTown:!!s.oldTown,angle:s.player.angle};
   const cycle=MC.Transit.clock(s)*Math.PI/720;
   this.night=dynamic?.46+.44*Math.cos(cycle):[0,.72,0,.39,.86,1,.29][s.weather]??.5;
   const rain=s.shower?1:dynamic?clamp((Math.cos(t/24)-.15)*1.25,0,1):s.weather===1||s.weather===4?1:0;
   const mist=dynamic?clamp((Math.cos(cycle+1.7)-.8)*2,0,1):s.weather===3?1:s.weather===4?.24:s.weather===6?.15:0;
   const snow=Number(s.weather===6||s.work?.snow&&s.player.y< -2000);
   const damp=(val,target,rate)=>reset||this.still?target:val+clamp(target-val,-elapsed*rate,elapsed*rate);
   this.wet=damp(this.wet,rain,.96);this.fog=damp(this.fog,mist,1.7);
   this.snow=damp(this.snow,snow,snow?1.3:.66);
   this.sun=dynamic?cycle:[0,.84,.3,1.87,2.58,2.91,2.25][s.weather]??.62;
   this.sunX=Math.cos(this.sun);this.sunY=.32+Math.abs(Math.sin(this.sun))*.54;
   this.wind=this.still?0:.62+.26*Math.sin(t*.83)+.12*Math.sin(t*1.8);
   this.lightning=!this.still&&s.weather===4?Math.pow(Math.max(0,1-Math.abs((t+4)%10.8-5.4)*2.7),2):0;
 }
 // Only motion between rendered positions leaves tracks. Never modify the simulation.
 winter(s,W,H){
   if(this.snow<.01){if(this.traces.length){this.traces=[];this.trackLast=new WeakMap()}return}
   const opacity=this.snow,t=s.time;
   g.save();g.globalAlpha=opacity;
   const shore=s.oldTown?1090:2360,half=s.roads.width*.5;
   rect(0,s.oldTown?0:MC.Metro.minY,W,s.oldTown?shore:MC.Metro.height,'#e0e8ec55');
   // Broken snowbanks follow kerbs, leaving junctions and the waterfront clear.
   for(const road of MC.Layout.roads(s)){
     if(road.kind==='tram')continue;
     const v=road.vertical;
     for(let i=0;i<road.end-road.start;i+=24){
       const t=road.start+i;
       if((v?s.roads.horizontal:s.roads.vertical).some(a=>Math.abs(a-t-12)<half+18))continue;
       for(const side of [-1,1]){
         const off=side*(road.width/2-3),a=MC.Layout.point(road,t,off);
         if(!this.visible(a.x,a.y,50))continue;
         const b=MC.Layout.point(road,Math.min(t+24,road.end),off);
         stroke(a.x,a.y,b.x,b.y,'#edf3f5a9',6+hash(t,road.axis)*10)
       }
     }
   }
   if(s.oldTown)for(const b of s.buildings)if(this.visible(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h))){
     rect(b.x+2,b.y+2,b.w-4,6,'#f2f8f8d3');
     for(let i=3;i<b.w-11;i+=14)rect(b.x+i,b.y+b.h-6,14,4+hash(i,b.x)*6,'#e2ebecab')
   }
   const mark=(p,w)=>{
     if(!this.visible(p.x,p.y,30))return;
     const old=this.trackLast.get(p),d=old?distance(old,p):0;
     if(old&&d<(w?9:12))return;
     const step=old?-old.step:1;
     const point={x:p.x,y:p.y,step};
     this.trackLast.set(p,point);
     if(!old||d>86)return;
     this.traces.push({...point,w,t,a:Math.atan2(p.y-old.y,p.x-old.x),d})
   };
   for(const c of s.cars)if(c.active&&c.speed>2)mark(c,models[c.type].w*.38);
   if(!s.player.inCar&&!s.vault)mark(s.player,0);
   for(const p of s.pedestrians)if(!p.down)mark(p,0);
   if(this.traces.length>440)this.traces.splice(0,this.traces.length-440);
   while(this.traces.length&&t-this.traces[0].t>9)this.traces.shift();
   for(const v of this.traces){
     if(!this.visible(v.x,v.y,65))continue;
     g.save();g.translate(v.x,v.y);g.rotate(v.a);g.globalAlpha=opacity*clamp((9-t+v.t)/2,0,1);
     if(v.w)for(const side of [-1,1]){
       rect(-v.d-.5,v.w*side-2,v.d+1,4,'#3741469c');rect(-v.d,v.w*side+2,v.d,1,'#d3dde0a1')
     }
     else{rect(-4,v.step*4,7,3.5,'#34414b95');rect(-7,v.step*4,2,3.5,'#34414b80')}
     g.restore()
   }
   g.restore()
 }
 water(t){
   const time=this.still?0:t;
   rect(0,2398,MC.Metro.width,700,'#223947');rect(0,2398,MC.Metro.width,6,'#627887');
   const begin=Math.max(0,Math.floor((this.cx-this.w/this.zoom/2-60)/110));
   const end=Math.min(59,Math.ceil((this.cx+this.w/this.zoom/2+60)/110));
   for(let i=begin;i<=end;i++){
     for(let k=0;k<24;k++){
       const x=i*110+hash(i,k)*110,y=2405+hash(k,i)*440;
       const crest=Math.sin(time*1.6+y*.32+x*.022);
       rect(x+7*crest,y+1.6*crest,8+hash(i+5,k)*23,1.5,k%4?'#769aaa59':'#a1bdba72')
     }
   }
   for(let x=100;x<3200;x+=405)if(this.visible(x,2454,148)){
     rect(x+5,2400,43,125,'#0a192865');rect(x,2387,38,128,'#5b4c3d');
     for(let i=0;i<128;i+=7){rect(x,2387+i,38,1,'#141e1fba');rect(x+3,2388+i,32,1,'#b899693d')}
     for(const side of [0,38]){dot(x+side,2514,6,'#483e31');dot(x+side,2514,4,'#ffd38c')}
     glow(x,2514,47,'#ffc2756e');
     for(let k=0;k<17;k++)rect(x+3+Math.sin(time*3.6+k)*8,2520+k*3,11+hash(k,x)*17,2,'#f7c1755e')
   }
   const x=(time*53+1520)%3570-170,y=2559+3*Math.sin(time*1.7);
   if(this.visible(x,y,225)){
     g.save();g.translate(x,y);
     for(const sign of [-1,1])for(let j=0;j<21;j++){
       const r=(j*8+time*27)%167;
       rect(-52-r,(17+r*.14+Math.sin(.5*r)*3)*sign,11,2,'#aecac584')
     }
     poly([[-65,-18],[31,-18],[66,-7],[74,0],[66,7],[31,18],[-65,18]],'#e0cdb1');
     rect(-57,-14,93,28,'#445e65');rect(-22,-13,42,26,'#ead8b7');
     for(let i=0;i<12;i++)rect(-53+i*7,-14,4,4,'#d6dddc');
     rect(17,-12,6,24,'#303b40');dot(-43,0,8,'#882e25');dot(-43,0,4,'#222d33');
     glow(55,0,36,'#ffe6af91');g.restore()
   }
 }
 shadowCar(c){
   const model=models[c.type],len=model.len,w=model.w;
   const x=this.sunX*13,y=this.sunY*13;
   g.save();g.translate(c.x+x,c.y+y);g.rotate(c.angle);
   rect(-len/2,-w/2,len,w,'#1017274b');g.restore()
 }
 spray(c){
   if(this.still||this.wet<.18||c.speed<52)return;
   const m=models[c.type];
   g.save();g.translate(c.x,c.y);g.rotate(c.angle);
   g.globalAlpha=clamp(c.speed/252,.15,.83)*this.wet;
   for(const side of [-1,1])for(let k=0;k<7;k++){
     const u=(this.time*2.9+k/7)%1;
     const x=-m.len*.31-u*32,y=side*(m.w*.45+u*(6+hash(k)*15));
     stroke(x,y,x-4,y+side,'#b1d5e9ce',2)
   }
   g.restore()
 }
 breezes(s,W,H){
   const t=this.still?0:this.time,wind=this.wind;
   for(const [i,x] of s.roads.vertical.entries())for(const [j,y] of s.roads.horizontal.entries()){
     const a=x+(i%2?128:-128),b=y+(j%2?-122:128);
     if(a<32||b<32||a>=W-32||b>=H-32||!this.visible(a,b,75))continue;
     if(s.buildings.some(r=>a>r.x-22&&a<r.x+r.w+22&&b>r.y-22&&b<r.y+r.h+22))continue;
     g.save();g.translate(a,b);
     dot(this.sunX*21,this.sunY*21,19,'#12202b59');dot(0,0,6,'#553e32');
     g.translate(wind*4,wind*1.3);
     for(let k=0;k<7;k++){
       const px=Math.cos(k)*13,py=Math.sin(k)*12;
       dot(px,py,12,k%2?'#3b5940':'#4d6b49');dot(px-1,py-3,9,k%2?'#566d46':'#6b8359');
       if(this.snow>.1){g.globalAlpha=this.snow;dot(px-1,py-6,7,'#e2ebeb');g.globalAlpha=1}
     }
     dot(0,0,12,this.snow>.6?'#dce8e7':'#819159');g.restore()
   }
   for(let j=0;j<42;j++){
     const x=(hash(j,87)*W+t*24-5*Math.cos(t*.83)+W)%W,y=(hash(j,50)*H+t*5+Math.sin(t+j)*6)%H;
     if(!this.visible(x,y,22))continue;
     g.save();g.translate(x,y);g.rotate(j+wind*.33+t*.25);rect(-5,-3,10,6,'#d7d7bfad');
     if(j%3===0){rect(-3,-2,6,1,'#6e696276');rect(-3,0,4,1,'#6e696276')}
     g.restore()
   }
 }
 shadows(s){
   const day=1-this.night;
   for(const b of s.buildings){
     if(!this.visible(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)))continue;
     const height=b.height||35;
     const dx=Math.cos(this.sun)*height,dy=height*(.32+Math.abs(Math.sin(this.sun))*.54);
     const x=b.x,y=b.y,w=b.w,h=b.h;
     g.save();g.globalAlpha=.15+day*.22;
     const ring=MC.Layout.outline(b);
     MC.Urban.path(g,ring,true,dx,dy);
     for(let j=0;j<ring.length;j++){
       const a=ring[j],d=ring[(j+1)%ring.length];
       if((d.x-a.x)*dy-(d.y-a.y)*dx>0)continue;
       g.moveTo(a.x,a.y);g.lineTo(d.x,d.y);g.lineTo(d.x+dx,d.y+dy);g.lineTo(a.x+dx,a.y+dy);g.closePath()
     }
     g.closePath();g.fillStyle='#111b25';g.fill();g.restore()
   }
 }
 mist(w,h,t){
   if(this.fog<.015)return;
   g.save();g.globalAlpha=this.fog;
   rect(0,0,w,h,'#c0c8cc2b');
   const cycle=this.still?0:t*6;
   for(let i=0;i<5;i++){
     const x=((hash(i,55)*(w+480)+cycle)%(w+480))-240;
     g.save();g.translate(x,h*hash(i,91));g.scale(1,.38);
     glow(0,0,Math.min(480,w*.54),'#d9e4eb4f');g.restore()
   }
   g.restore()
 }
 draw(game,dt){
   const s=game.s,p=s.player,c=game.currentCar(),w=this.w,h=this.h,t=s.time;
   this.world=game;this.updateAtmosphere(s,dt);
   const target=game.target(),night=this.night,still=this.still;
   const oldTown=!!s.oldTown,W=oldTown?1600:MC.Metro.width,H=oldTown?1200:MC.Metro.maxY;
   const skyLights=oldTown?[]:this.lights;
   const outro=still?0:clamp(s.outro||0,0,1);
   const base=clamp(Math.min(w,h)/640,.72,1.54)*(1-.2*(c?.speed||0)/430);
   const jump=!still&&s.stunt?clamp((t-s.stunt.at)/.52,0,1):0;
   const rise=Math.sin(Math.PI*jump);
   const collision=!still&&MC.Kit.prefs.shake?clamp(Math.max((s.flash||0)/.33,(s.kick||0)*3),0,1):0;
   const scale=base*(1+.38*outro-.045*rise)*(!c&&gear[s.selected].cue==='wide'&&!s.scene?.82:1);
   this.zoom+=(scale-this.zoom)*Math.min(1,dt*5);
   const z=this.zoom,hw=w/z/2,hh=h/z/2;
   const drift=still?0:Math.min(1,Math.abs((c?.speed||0)/240));
   const cx=s.camera.x+drift*rise*Math.cos(p.angle)*10+Math.sin(collision*8)*collision*3;
   const cy=s.camera.y-12*rise+Math.sin(collision*11)*collision*4;
   this.cx=clamp(cx,Math.min(W/2,hw),W-Math.min(W/2,hw));
   // Keep the player above controls at the harbour and below the HUD at the station.
   const edge=clamp(h*.29,112,255)/z;
   this.cy=oldTown?clamp(cy,Math.min(H/2,hh),H-Math.min(H/2,hh)):
     clamp(cy,MC.Metro.minY+Math.min(hh,Math.max(hh-edge,p.y-MC.Metro.minY)),H-Math.min(hh,Math.max(hh-edge,H-p.y)));
   this.sx=w/2-this.cx*z;this.sy=h/2-this.cy*z;
   game.viewport={x:this.cx,y:this.cy,hw,hh};
   g=this.canvas.getContext('2d');g.setTransform(this.d,0,0,this.d,0,0);
   rect(0,0,w,h,'#28343b');g.save();g.translate(this.sx,this.sy);g.scale(z,z);
   if(oldTown)MC.Altstadt?.draw?.(g,this,game,'street');
   else{
     const size=800;
     for(let X=Math.max(0,Math.floor((this.cx-hw)/size)*size);X<Math.min(W,this.cx+hw);X+=size)
       for(let Y=Math.max(MC.Metro.minY,Math.floor((this.cy-hh)/size)*size);Y<Math.min(H,this.cy+hh);Y+=size){
         const canvas=cached(this.tiles,X+','+Y,()=>tile(s,X,Y,size),18);
         g.drawImage(canvas,X,Y,size+.35,size+.35)
       }
     MC.Extra?.drawRamps?.(g,this,game)
   }
   MC.Streets?.ground?.(g,this,game);
   this.winter(s,W,H);
   if(!oldTown)this.shadows(s);
   if(!oldTown&&!this.lowDetail&&this.wet>.01){
     g.save();g.globalAlpha=this.wet;
     for(const [x,y,r] of this.puddles)if(this.visible(x,y,r)){
       g.save();g.translate(x,y);g.scale(this.wet,.33*this.wet);glow(0,0,r,'#91bdd583');
       if(!still){
         const u=(x+t*1.2)%1;
         g.beginPath();g.arc(0,0,4+u*20,0,TAU);g.strokeStyle='rgba(223,235,238,'+(1-u)*.36+')';g.lineWidth=1.6;g.stroke()
       }
       g.restore()
     }
     g.restore()
   }
   if(!oldTown&&this.visible(2380,795,420)){
     for(let i=0;i<12;i++)rect(2175+38*i,789,27,10,'#dec88470');
     for(const y of [750,839]){
       rect(2150,y,530,4,'#292d2b');
       for(let x=2165;x<2670;x+=64){rect(x,y-4,10,11,'#2d3332');rect(x+2,y-3,6,7,'#ebca85')}
     }
   }
   if(!oldTown&&this.visible(795,970,230)){
     const drop=s.scene?clamp(2.7-s.scene.left,0,.5)*2:s.mission.number>=2&&!s.freePlay?1:0;
     rect(742,970,110,24,'#251d1a');
     for(let i=0;i<6*drop;i++){rect(744,970+4*i,106,3,'#837668');rect(745,970+4*i,104,1,'#a69c8b')}
     if(s.scene)glow(852,980,112,Math.sin(17*s.scene.left)>0?'#ed3915bb':'#ed391522')
   }
   if(!oldTown&&this.visible(1200,1090,180)){
     rect(1148,1064,31,27,'#333030');rect(1150,1067,27,21,'#933c2e');
     rect(1153,1070,21,12,'#acbeb5');txt('TEL',1163,1076,9,'#18221f','Arial')
   }
   if(!oldTown&&this.cy+hh>2398)this.water(t);
   for(const v of s.skids){
     if(!this.visible(v.x,v.y,44))continue;
     const width=v.width??12;
     g.save();g.translate(v.x,v.y);g.rotate(v.a);
     g.globalAlpha=clamp(v.life,0,1)*(.32+.52*(v.intensity??.5));
     for(const k of [-width,width])rect(-23,k-2,22,4,'#181918');
     g.restore()
   }
   if(this.wet>.05)for(const [x,y] of skyLights)if(this.visible(x,y)){
     g.save();g.globalAlpha=this.wet;
     for(let i=0;i<13;i++){
       const len=4+hash(i,x)*33;
       rect(x-len/2+Math.sin(y+i*111)*7,y+12+4*i+Math.sin(still?i:t+i),len,1.6,'#fbd39227')
     }
     g.restore()
   }
   for(const [x,y] of skyLights)if(this.visible(x,y)){
     dot(x,y,6,'#202a29');stroke(x,y,x+8,y-10,'#222522',4);dot(x+8,y-10,4,'#ffe0a0')
   }
   for(const b of s.barriers){
     if(b.opens>s.time){sign(b.x,b.y,'SPERRE · ↗','#ff9e64',13);continue}
     const {halfLength:l,halfWidth:w}=MC.Pursuit.barrier;
     g.save();g.translate(b.x,b.y);g.rotate(b.angle||0);
     rect(-l,-w,2*l,2*w,'#d6d1bb');
     for(let j=1-l;j<l-3;j+=17)stroke(j,-w,j+7,w,'#b14123',7);g.restore()
   }
   this.breezes(s,W,H);
   if(!oldTown){
     for(const [i,b] of s.buildings.entries()){
       this.building(b,i,p,target);
       if(b.pass||b.secret){
         const y=b.pass||b.secret,h=b.pass?46:18;
         rect(b.x,y-h,b.w,h*2,'#243035');
         for(const side of [-1,1]){
           stroke(b.x,y+side*(h-4),b.x+b.w,y+side*(h-4),'#8fa49d',2);
           for(let x=b.x+12;x<b.x+b.w;x+=30)rect(x,y+side*(h-9),12,3,'#eab563')
         }
         if(b.pass)sign(b.x+b.w/2,y-20,'P  /  DECK 01   ↔','#84dfd9',11)
       }
       if(b.nightPass){
         rect(b.x,b.nightPass-46,b.w,92,'#353e40');
         stroke(b.x,b.nightPass-43,b.x+b.w,b.nightPass-43,'#d9af61',4);
         stroke(b.x,b.nightPass+43,b.x+b.w,b.nightPass+43,'#d9af61',4);
         sign(b.x+b.w/2,b.nightPass-29,'↔  HOF OFFEN','#96ddc2',12)
       }
     }
     MC.City?.draw?.(g,this,game,'street')
   }
   MC.KitArt.scenery(g,this,s);
   for(const wreck of s.wrecks||[])this.wreck(wreck,s);
   for(const v of s.pedestrians)if(!v.inside&&this.visible(v.x,v.y,40))this.person(v);
   for(const v of s.cars)if(v.active&&this.visible(v.x,v.y,180)){
     this.shadowCar(v);this.spray(v);this.car(v,s);
     if(v.health<32&&v.type!==8)for(let i=0;i<4;i++){
       const u=(i*.25+(still?0:t*.85))%1;
       dot(v.x+28*Math.cos(v.angle)+u*12,v.y+28*Math.sin(v.angle)-u*38,5+u*10,'#37383a8c')
     }
   }
   if(oldTown)MC.Altstadt?.draw?.(g,this,game,'above');
   else{
     MC.City?.draw?.(g,this,game,'above');
     MC.Extra?.draw?.(g,this,game)
   }
   for(const v of s.police){
     const o=v.officer;
     if(!v.active||!o||!this.visible(o.x,o.y,52))continue;
     if(o.phase==='exit'&&o.clock<.25||o.phase==='board'&&o.clock>.37)continue;
     if(o.dog)this.dog(o.dog);
     if(s.failure==='Festgenommen'&&o.phase==='chase'&&distance(o,p)<108){
       const a=Math.atan2(o.y-p.y,o.x-p.x),k=clamp((outro-.27)*2,0,1);
       this.person({...o,x:o.x+(p.x+Math.cos(a)*21-o.x)*k,y:o.y+(p.y+Math.sin(a)*21-o.y)*k,angle:a+Math.PI,step:o.step+8*k})
     }else this.person(o)
   }
   if(!oldTown&&s.mission.phase==='rescue'){
     this.person({...loc('yard'),angle:Math.PI/2,step:0},'lara')
   }
   MC.Architecture.animate(g,this,game);
   if(s.outing?.id===3){
     const dog=s.outing.part===2?{x:p.x-25*Math.cos(p.angle),y:p.y-25*Math.sin(p.angle),step:p.anim,angle:p.angle}:{x:5210,y:-1030,step:0,angle:1.4};
     this.dog(dog)
   }
   MC.Streets?.draw?.(g,this,game);
   if(!s.boat)this.people(game,c);
   MC.Outings.drawBoat(g,game);
   for(const v of s.criminals)if(this.visible(v.x,v.y,45))this.person(v);
   MC.Night.draw(g,this,game);MC.Encounters.draw(g,this,game);
   MC.Life.draw(g,this,game);MC.Campaign.draw(g,this,game);MC.Calls.draw(g,this,game);
   g.fillStyle='rgba(10,22,39,'+(.04+.31*night)+')';g.fillRect(this.cx-hw,this.cy-hh,hw*2,hh*2);
   for(const [x,y] of skyLights)if(this.visible(x,y)){
     g.globalAlpha=.26+.74*night;glow(x+8,y-10,133,'#ffc2756e');glow(x+8,y-10,29,'#ffcd8391');g.globalAlpha=1
   }
   if(s.chopper&&!s.chopper.fall&&!still&&t%5<3.5)glow(s.chopper.x,s.chopper.y+71,144,'#b6ddff66');
   MC.Streets?.effects?.(g,this,game);MC.Architecture.chase(g,this,s);MC.KitArt.effects(g,this,s);MC.Urban.debug(g,s);
   if(!still&&MC.Kit.prefs.particles)for(const v of s.fx){
     const age=.33-v.life,trim=tokens[v.type]?.trim||'#ffc476';
     g.save();g.globalAlpha=clamp(v.life*4,0,1);
     glow(v.x,v.y,26,trim+'77');
     for(let i=0;i<8;i++){
       const r=age*(v.type===7?129:80),x=v.x+Math.sin(i*2.4)*r,y=v.y+Math.cos(i*2.4)*r;
       if(v.type===7)rect(x,y,3,7,i%2?'#ffe281':'#89e8d1');
       else dot(x,y,2,trim)
     }
     dot(v.x,v.y-age*39,4+age*16,'#dfd8c466');g.restore()
   }
   if(this.fog>.01||this.lightning){
     g.save();g.setTransform(this.d,0,0,this.d,0,0);
     this.mist(w,h,t);
     if(this.lightning&&MC.Kit.prefs.glare)rect(0,0,w,h,'rgba(208,223,255,'+this.lightning*.25+')');
     g.restore()
   }
   let nearest,limit=130;
   if(!p.inCar)for(const q of s.pickups){
     if(!tokens[q.kind]||q.wait>0)continue;
     const d=distance(q,p);if(d<limit){nearest=q;limit=d}
   }
   for(const q of s.pickups)if(this.visible(q.x,q.y)){
     if(tokens[q.kind]){token(q,s,still,nearest);continue}
     if(q.wait>0)continue;
     let k=q.kind,color=k==='aid'?'#db674d':k==='cash'?'#93b78a':k==='vest'?'#8aafc2':'#dbc692';
     const y=q.y+(still?0:Math.sin(t*3+q.x)*2);
     dot(q.x,q.y+5,13,'#18191b61');rect(q.x-12,y-12,24,24,'#212927');rect(q.x-10,y-10,20,20,color);
     txt(q.category?MC.Kit.labels[q.category].slice(0,2).toUpperCase():gear[k]?.symbol||{cash:'$',ammo:'III',vest:'V',aid:'+'}[k],q.x,y,15,'#172224')
   }
   if(!oldTown)for(const id of ['garage','club','phone','noodle','station','pier']){
     const a=loc(id);
     if(!this.visible(a.x,a.y)||target&&distance(a,target)<90)continue;
     const job=s.freePlay&&Object.values(jobs).find(v=>v[1]===id);
     if(id==='phone'&&MC.Night.offers(s).includes(0)){sign(a.x,a.y-40,'☎ DIANA · F','#ffd376',12);continue}
     if(job||id==='garage'||id==='phone')sign(a.x,a.y-(distance(a,p)<84?60:0),job?'☎ '+job[0]:id==='garage'?'SERVICE':'TEL','#c9c5ad',11)
   }
   if(target){
     const {x,y}=target;
     if(target.id==='case'){
       rect(x-17,y-11,34,23,'#161516');rect(x-15,y-9,30,18,'#99623b');
       rect(x-6,y-14,12,4,'#372514');for(const k of [-9,8])rect(x+k,y-9,3,18,'#edca80')
     }
     g.strokeStyle='#ffd880';g.lineWidth=2.5;g.setLineDash([10,6]);g.lineDashOffset=-t*17;
     g.beginPath();g.arc(x,y,27+Math.sin(t*3)*1.5,0,TAU);g.stroke();g.setLineDash([]);
     if(distance(p,target)>70)sign(x,y-43,target.label.toUpperCase(),'#ffd280',11)
   }
   if(s.pressure>0){
     const y=p.y+(c?58:33);
     rect(p.x-31,y-2,62,9,'#131920');rect(p.x-29,y,58,5,'#5c3b36');
     rect(p.x-29,y,58*s.pressure/3,5,'#ff9266')
   }
   MC.Combat.draw(g,this,game);
   const py=p.y-(c?48:31)-(still?0:Math.sin(this.vault*Math.PI)*19);
   poly([[p.x-9,py-7],[p.x+9,py-7],[p.x,py+2]],'#20180f');
   poly([[p.x-7,py-7],[p.x+7,py-7],[p.x,py]],'#ffd67b');
   g.restore();
   if(target){
     const x=target.x*z+this.sx,y=target.y*z+this.sy;
     const touch=document.body.classList.contains('touch'),portrait=h>w;
     const lx=clamp(x,38,w-38),ly=clamp(y,portrait?158:103,h-(touch?(portrait?Math.min(h*.38,320):Math.min(183,h*.46)):95));
     if(Math.abs(x-lx)+Math.abs(y-ly)>40){
       g.save();g.translate(lx,ly);g.rotate(Math.atan2(y-ly,x-lx));dot(0,0,13,'#111817ee');poly([[-7,-9],[12,0],[-7,9],[-3,0]],'#ffcb62');g.restore()
     }
   }
   if(!still&&this.snow>.01){
     g.save();g.globalAlpha=this.snow;
     for(let i=0;i<112;i++){
       const d=1+(i%3)*.48;
       const x=(hash(i,6)*w+t*14*d+Math.sin(i+t)*6)%w,y=(hash(i,9)*h+t*32*d)%h;
       dot(x,y,d,'#f7f8ffbb')
     }
     g.restore()
   }
   if(!still&&this.wet>.05){
     for(let i=0;i<(s.weather===4?170:110)*this.wet;i++){
       const x=(hash(i)*w+t*144)%w,y=(hash(i,3)*h+t*(390+hash(i,7)*200))%h;
       stroke(x,y,x+2,y+8,'#dde8f42a')
     }
   }
   if(s.flash>0&&!still)rect(0,0,w,h,'rgba(160,38,19,'+s.flash*.61+')')
 }
 map(canvas,game,full=false,detail=false){
   const s=game.s,W=canvas.width,H=canvas.height,p=s.player,m=game.target();
   g=canvas.getContext('2d');g.setTransform(1,0,0,1,0,0);rect(0,0,W,H,'#202a29');
   const z=full?W/(s.oldTown?1600:detail?3600:MC.Metro.width):W/(s.oldTown?930:1340);
   const ox=full&&!detail?0:detail?clamp(W/2-p.x*z,W-MC.Metro.width*z,0):W/2-p.x*z;
   const oy=full&&!detail?(s.oldTown?0:-MC.Metro.minY*z):detail?clamp(H/2-p.y*z,H-MC.Metro.maxY*z,-MC.Metro.minY*z):H/2-p.y*z;
   if(full)canvas.mapFrame={z,ox,oy};
   g.save();g.translate(ox,oy);g.scale(z,z);
   if(!s.oldTown){
     rect(0,-4000,3250,1600,'#556259');rect(3250,-4000,3550,1600,'#525247');
     rect(6800,-4000,2800,3400,'#475331');rect(6400,-600,3200,1650,'#473f38');rect(6400,1050,3200,1350,'#37534a');
     stroke(3740,-3490,5900,-3387,'#788381',140);rect(7860,2005,1110,91,'#366b78');
     rect(0,-2400,2000,2400,'#414834');rect(4040,-2400,2360,2400,'#2a4338');
     rect(3200,0,3200,2400,'#384946');rect(0,2350,MC.Metro.width,1200,'#214659');
     for(let y=-2400;y<-658;y+=24)rect(MC.Metro.river(y)-63,y,126,25,'#386774')
   }
   for(const b of s.buildings){MC.Urban.path(g,MC.Layout.outline(b),true);MC.Urban.fill(g,'#4c5650')}
   MC.Urban.streets(g,s,true);
   if(!s.oldTown)for(const [x,y,w] of MC.Metro.steps)stroke(x,y,x+w,y,'#968568',26);
   if(m){
     g.beginPath();g.moveTo(p.x,p.y);for(const v of s.boat?[m]:game.roadPath(p,m))g.lineTo(v.x,v.y);
     g.strokeStyle='#ffca66';g.lineWidth=4/z;g.stroke()
   }
   if(s.wanted&&s.trace&&s.searching){
     const t=s.trace;g.save();g.setLineDash([7/z,4/z]);g.beginPath();
     g.arc(t.point.x,t.point.y,50+340*s.heat/MC.Pursuit.duration[t.level],0,TAU);
     g.fillStyle='#f8965524';g.fill();g.strokeStyle='#ffb574';g.lineWidth=1.8/z;g.stroke();g.restore();dot(t.point.x,t.point.y,4/z,'#ffb574')
   }
   for(const v of MC.Life.patrols(s))dot(v.x,v.y,3.5/z,'#8dd5ff');
   for(const b of s.barriers)txt('×',b.x,b.y,22/z,'#ff8355');
   if(s.chopper&&!s.chopper.fall)txt('H',s.chopper.x,s.chopper.y,14/z,'#a4d8ff','Arial');
   for(const v of s.police)if(v.active&&!v.out){
     dot(v.x,v.y,(v.officer?4:6)/z,v.officer?'#557893':'#7ebdff');
     if(v.officer)dot(v.officer.x,v.officer.y,4.5/z,'#a9e9ff')
   }
   for(const v of s.pickups)if(v.wait<=0&&MC.Kit.visible(s,v)){
     if(full&&!s.oldTown&&tokens[v.kind]){dot(v.x,v.y,(detail?9:4.2)/z,tokens[v.kind].trim);if(detail)txt(gear[v.kind].symbol,v.x,v.y,10/z,'#192026','Arial')}
     else if(full&&(s.oldTown||detail)){
       const symbol=v.category?MC.Kit.labels[v.category].slice(0,2).toUpperCase():gear[v.kind]?.symbol||({cash:'$',aid:'+',vest:'V',ammo:'III'})[v.kind];
       dot(v.x,v.y,(s.oldTown?13:9)/z,'#1e302e');txt(symbol,v.x,v.y,(s.oldTown?19:11)/z,'#e9dcbb','Arial')
     }
     else dot(v.x,v.y,(full?1.8:3.8)/z,'#c6c8ac')
   }
   if(s.oldTown)rect(0,1090,1600,110,'#20465a');
   function waypoint(v,label){
     dot(v.x,v.y,5/z,'#8be0cd');
     if(full&&s.oldTown)txt(label,clamp(v.x,45/z,(W-45)/z),v.y-11/z,15/z,'#c2fff5','Arial')
   }
   for(const gate of MC.Altstadt.gates)waypoint(s.oldTown?gate.old:gate.main,gate.label);
   if(s.oldTown){
     for(const id of ['market','tramWest','tramEast','exhibition','promenade']){
       const q=MC.Altstadt.places[id];waypoint(q,q.label)
     }
     if(full)for(const v of s.cars)if(v.active&&v.type!==8)rect(v.x-10,v.y-6,20,12,'#b0d4c3')
   }else for(const q of MC.Streets.stops)waypoint(q,q.label);
   if(full&&!s.oldTown){
     if(detail)for(const b of MC.Layout.bays)if(!b.old&&b.use!=='P'){
       dot(b.x,b.y,4/z,'#a6dfc9');txt(b.use,b.x,b.y+9/z,10/z,'#e6efe2','Arial')
     }
     if(s.weather===6||s.work?.snow)sign(2190,-2480,'×','#ff8460',19/z);
     if(s.time%42<7)sign(9070,68,'×','#ff8460',19/z);
     for(const e of MC.Transit.schedule)if(MC.Transit.event(s,e.area)===e)dot(e.x,e.y,8/z,'#ff853d');
     if(s.work)for(const q of MC.Work.options(s))dot(q.x,q.y,5/z,'#ffcc6f');
     for(const q of MC.Metro.stops.filter((_,i)=>i<4||i>=9)){
       sign(q.x,q.y-194,q.label.toUpperCase(),'#f7cf86',detail?76:168);
       dot(q.x,q.y,35,'#f7cf86')
     }
     for(const [x,y,k] of [[736,390,'DOWNTOWN'],[1660,155,'BANKEN'],[2490,348,'BAHNHOF'],[1180,1370,'WERKHOF'],[1180,2120,'CLUBMEILE'],[2620,2170,'HAFEN'],[4790,2160,'ZÜRICHSEE'],[7110,703,'DOSENWERK']])sign(x,y,k,'#fbebd0',detail?62:109);
     for(const [x,y,w,h] of MC.Life.hideouts)sign(x+w/2,y+h/2,'P','#92dacc',detail?54:86);
     for(const v of s.cars)if(v.active&&!v.traffic&&v.type!==8)rect(v.x-17,v.y-10,34,20,'#b0d4c3')
   }
   MC.Night.map(g,game,z,full);
   if(s.call?.id>=10)for(const q of MC.Errands.options(s))dot(q.x,q.y,6/z,'#f5a649');
   if(s.contract)for(const q of MC.Extra.destinations(s.contract))dot(q.x,q.y,6/z,'#f5a649');
   if(m){dot(m.x,m.y,10/z,'#efbc5b');dot(m.x,m.y,4/z,'#302719')}
   g.translate(p.x,p.y);g.rotate(p.angle);g.scale(1/z,1/z);
   poly([[15,0],[-10,10],[-6,0],[-10,-10]],'#fff9df');g.restore()
 }
}
MC.View=View;MC.tokens=tokens;
})();
