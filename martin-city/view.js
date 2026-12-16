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
function asphalt(s){
 const tile=surface(3200,2400);
 rect(0,0,3200,2400,'#72746b');
 for(let x=0;x<3200;x+=38)for(let y=0;y<2400;y+=38){
   const k=hash(x,y);rect(x,y,37,37,k>.9?'#86857b':k>.62?'#807f76':'#7c7e76');
   if(k<.07)stroke(x+10,y,x+23,y+36,'#45494588')
 }
 // A railway spur and the timber harbour edge.
 for(let y=2360;y<2400;y+=2)rect(0,y,3200,2,y%6?'#334855':'#253946');
 for(let x=0;x<3200;x+=41)rect(x,2350,38,13,'#55544b');
 for(let x=2200;x<2630;x+=13)rect(x,757,8,84,'#534e45');
 for(let y of [770,830])rect(2150,y,540,5,'#393c39');
 const xs=s.roads.vertical,ys=s.roads.horizontal;
 for(let w of [178,172,166,160]){
   const color=w===178?'#404440':w===172?'#b3ac96':w===166?'#272e32':'#43494a';
   for(const x of xs)rect(x-w/2,0,w,2400,color);
   for(const y of ys)rect(0,y-w/2,3200,w,color);
 }
 for(const q of s.roads.passages){
   rect(q.x-q.length/2,q.y-q.width/2,q.length,q.width,'#555958');
   for(let i=-q.length/2;i<q.length/2;i+=29)rect(q.x+i,q.y,15,2,'#d5be8799')
 }
 function lane(x,y,len,turn,ints){
   g.save();g.translate(x,y);g.rotate(turn);
   for(let j=12;j<len;j+=39){
     if(ints.some(v=>Math.abs(v-j)<113))continue;
     rect(j,-1,23,2,'#d2bc859e');
     for(const k of [-1,1]){
       rect(j,70*k,40,1.5,'#b6b5a8bb');
       if(j%5===0)rect(j,k*82,19,5,'#b8ab77');
       if(j%9===0){dot(j,48*k,8,'#313938');dot(j,48*k,6,'#525551');for(let m=-3;m<5;m+=3)rect(j-4,48*k+m,8,1,'#262b2b')}
     }
     if(hash(j,x+y)<.22)rect(j,27,31,14,'#2c353636');
   }
   for(const j of ints)for(const k of [-1,1]){
     for(let i=-66;i<=66;i+=14)rect(j+99*k-7,i,14,7,'#c1c1b1ad');
     rect(j+116*k,k<0?5:-64,3,59,'#d4d1bb99')
   }
   g.restore()
 }
 xs.forEach(x=>lane(x,0,2400,Math.PI/2,ys));ys.forEach(y=>lane(0,y,3200,0,xs));
 for(const b of s.buildings){
   rect(b.x-10,b.y-10,b.w+20,b.h+20,'#535750');
   rect(b.x+4,b.y+4,b.w+7,b.h+8,'#0d141744');
   for(let i=0;i<b.w;i+=25)rect(b.x+i,b.y-8,23,8,'#aaa695')
 }
 for(let j=0;j<120000;j++){
   const x=hash(j,1)*3200,y=hash(j,2)*2400;
   rect(x,y,hash(j)*3+.6,hash(j,7)*2+.45,j%4?'#10181126':'#e2dbc133')
 }
 return tile
}
function rooftop(b,i){
 const {w,h}=b,tex=surface(w,h);
 const color=['#64635d','#6a645b','#514e47','#596366','#68594e','#716d61'][i%6];
 rect(0,0,w,h,'#252c2d');rect(3,3,w-6,h-6,'#99978c');rect(7,7,w-14,h-14,color);
 for(let n=12;n<h-8;n+=b.type==='market'?6:23){rect(7,n,w-14,1,'#1e272736');rect(7,n+1,w-14,1,'#efe2b416')}
 for(let n=43;n<w-10;n+=73)rect(n,7,1,h-14,'#222b2a52');
 for(let n=0;n<w*h/40;n++)rect(hash(n,8)*w,hash(n,72)*h,3,2,n%3?'#1c1d1b1e':'#c9bf9b25');
 for(let j=0;j<Math.min(3,Math.floor(w/84));j++){
   const x=18+j*45,y=18+(i%2)*7;
   rect(x+6,y+8,38,36,'#22241f80');rect(x,y,38,35,'#999c92');
   rect(x+2,y+3,33,30,'#545958');dot(x+19,y+18,13,'#222928');
   for(let k=0;k<6;k++)stroke(x+19,y+18,x+19+Math.sin(k*TAU/6)*11,y+18+Math.cos(k*TAU/6)*11,'#69726e',4);
   dot(x+19,y+18,3,'#9b9a8e')
 }
 if(h>151){
   rect(w-69,h-86,53,57,'#252b2a');rect(w-66,h-82,46,49,'#484d4b');
   for(let j=0;j<3;j++)rect(w-64+j*15,h-81,11,44,'#758787');
   for(let j=0;j<3;j++)rect(w-64,h-81+j*14,42,2,'#313b3b')
 }
 if(h>200){rect(24,95,4,h-126,'#4b4740');rect(25,95,2,h-127,'#c3beaa')}
 const accent=b.type==='police'?'#a5c5cf':b.type==='club'?'#e69b78':'#e8cea0';
 sign(w/2,h-21,b.name,accent,Math.min(17,Math.floor((w-25)/b.name.length/.62)));
 return tex
}
// Original arcade tokens, drawn in profile with an extruded edge and a moving highlight.
const tokens=[
 null,
 {shape:[[-17,-8],[16,-8],[18,-4],[16,0],[-2,0],[-6,3],[-7,11],[-16,10],[-13,0],[-17,-1]],trim:'#f4b759'},
 {shape:[[-21,-6],[-15,-6],[-14,-9],[7,-9],[9,-6],[20,-6],[20,-1],[10,-1],[10,3],[7,3],[9,12],[2,12],[0,3],[-8,3],[-11,11],[-18,10],[-15,1],[-21,0]],trim:'#6ec2c1'},
 {shape:[[-25,1],[-12,-5],[-2,-5],[0,-8],[24,-8],[24,-3],[13,-3],[11,1],[-5,1],[-9,4],[-12,2],[-24,10]],trim:'#ec845d'},
 {shape:[[-22,-8],[-13,-6],[-11,-9],[10,-9],[13,-6],[17,-6],[18,-10],[23,-10],[23,6],[17,6],[16,3],[1,3],[-4,11],[-11,11],[-10,3],[-22,5]],trim:'#e5b7ee'}
];
function token(q,s,still){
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
 path();g.clip();
 rect(-28,-5,56,19,'#687986');rect(-28,-3,56,15,'#334450');
 rect(-28,-8,56,3,art.trim);rect(-28,1,56,12,art.trim);
 for(let j=-22;j<24;j+=5)rect(j,4,2,8,'#151f286b');
 if(id===4)rect(-6,-8,10,12,'#f9dcef');
 if(!still){
   const sheen=(s.time*39+q.x)%100-50;
   poly([[sheen,-14],[sheen+7,-14],[sheen-4,14],[sheen-11,14]],'#ffffffe0')
 }
 g.restore();
 if(grab)txt('+'+q.gain,x,y-21,15,'#ffdf96','Arial');
 else if(!s.player.inCar&&distance(q,s.player)<130){
   sign(q.x,q.y-47,gear[id].name.toUpperCase(),art.trim,11)
 }
 g.restore()
}
class View{
 constructor(canvas,s){
   this.canvas=canvas;this.floor=asphalt(s);this.roofs=s.buildings.map(rooftop);this.zoom=1;
   this.puddles=[];
   for(let i=0;i<145;i++){
     const x=hash(i,28)*3200,y=hash(i,79)*2400;
     if(s.roads.vertical.some(a=>Math.abs(a-x)<79)||s.roads.horizontal.some(a=>Math.abs(a-y)<79))
       this.puddles.push([x,y,21+hash(i)*71])
   }
   this.lights=[];
   for(const x of s.roads.vertical)for(const y of s.roads.horizontal)for(const k of [-1,1])for(const n of [-1,1])this.lights.push([x+k*99,y+n*99]);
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
   const relief=['apartments','mall'].includes(b.type)?.145:.092;
   const dx=clamp((x+w/2-this.cx)*relief,-46,46),dy=clamp((y+h/2-this.cy)*relief,-46,46);
   const X=x+dx,Y=y+dy;
   const night=this.night;
   const behind=q=>q&&q.x>=X-18&&q.x<=X+w+18&&q.y>=Y-18&&q.y<=Y+h+18;
   g.save();if(behind(player)||behind(target))g.globalAlpha=.43;
   function wall(a,b,u,v,c){
     const len=Math.hypot(u,v);
     poly([[a,b],[a+u,b+v],[a+u+dx,b+v+dy],[a+dx,b+dy]],c);
     g.save();g.transform(u/len,v/len,dx/32,dy/32,a,b);
     for(let j=1;j<30;j+=6)rect(0,j,len,1,'#1c151641');
     rect(0,0,len,3,'#1314148a');rect(0,27,len,4,'#211b1b73');
     rect(0,29,len,1.5,'#c2b79487');
     for(let j=6;j<len-17;j+=26){
       rect(j,6,16,21,'#262626');rect(j+2,9,12,14,hash(a+j,b)>1-night*.79?(j%4?'#e0a861':'#f1c580'):'#384549');rect(j+6,9,1,15,'#302922');rect(j-1,26,18,2,'#a19580')
     }
     g.restore()
   }
   wall(x,y+(dy<0?h:0),w,0,i%2?'#734b3c':'#75675c');
   wall(x+(dx<0?w:0),y,0,h,i%2?'#563d33':'#504842');
   g.drawImage(this.roofs[i],X,Y);
   rect(X+3,Y+h-5,w-6,3,'#211f1d88');rect(X+4,Y+3,w-8,2,'#d7c9aa94');
   g.restore()
 }
 // Characters face local +x. Shoes, opposite arms and a shifting shoulder plane
 // share one gait cycle, while the head and equipped item turn towards the aim.
 person(p,role=''){
   const hero=role==='martin',diana=role==='diana',lara=role==='lara',guest=role==='gast';
   const named=hero||diana||lara||p.chief,angle=p.angle||0,phase=p.anim??p.step??0;
   const coat=hero?(this.outfit||'#ca8547'):diana?'#b6372c':lara?'#488878':guest?'#a09888':p.color||'#696566';
   if(p.down>0&&p.down<12)return;
   g.save();g.translate(p.x,p.y);g.rotate(angle);
   const scale=named?1.17:p.uniform?1.08:1;
   g.scale(scale,scale);
   const stride=this.still?0:Math.sin(phase)*(named?this.gait:p.scared?1.1:.72);
   const fall=p.down?clamp((16-p.down)*4,0,1):p.stumble>0&&!this.still?Math.sin(clamp(p.stumble/.7,0,1)*Math.PI):0;
   if(fall){
     g.rotate(fall*.57);
     g.translate(3*fall,0)
   }
   g.save();g.translate(3,4);g.scale(1+.6*fall,.82);dot(0,0,14,'#1016196b');g.restore();
   const hand=hero&&tokens[this.selected],skin='#dda27c',hair=diana?'#37241f':lara?'#663d2c':'#513626';
   for(const side of [-1,1]){
     const swing=side*stride;
     const x=-5+swing*8-10*fall,y=side*(5+2*fall);
     rect(x-6,y-3,13,6,'#111920');rect(x-4,y-2,8,4,'#384655');
     rect(x+3,y-2,3,4,named?'#d2b998':'#191f23');
     const reach=hand?10:4-6*swing+fall*8;
     stroke(-3,side*8,reach-2,side*11,'#17202a',7);
     stroke(-3,side*8,reach-2,side*11,coat,5);
     dot(reach,side*11,2.8,skin)
   }
   g.translate(Math.abs(stride)*1.35+fall*4,0);
   g.rotate(stride*.13);
   rect(-8-5*fall,-9,16+5*fall,18,'#141b20');rect(-7-5*fall,-8,14+5*fall,16,coat);
   rect(-7,-8,13,2,'#f9ddbc55');rect(-7,6,13,2,'#121b2470');
   if(named){
     for(const side of [-1,1])rect(-6,side*8-1,8,2,diana?'#efe1cd':lara?'#97b6a1':'#e6b16e');
     rect(-7,-6,3,12,diana?'#791f1a':lara?'#255344':'#e9be80')
   }
   if(p.uniform){
     rect(-7,-9,3,18,'#aad6ff');rect(-5,4,5,4,'#f5c36b')
   }
   g.translate(2+5*fall,0);
   const r=named?7.5:6.5;
   dot(0,0,r+1,'#1a1716');dot(1,0,r,skin);
   if(p.chief){
     dot(-1,0,9,'#777b80');
     for(const k of [-1,1]){
       poly([[-3,2*k],[-10,9*k],[1,8*k]],'#b7bab8');
       poly([[-3,4*k],[-8,8*k],[-1,7*k]],'#735855');
       dot(4,k*4,2,'#ffe090');rect(4,k*4-1,1,2,'#22190d');
       for(let j=0;j<2;j++)stroke(5,3*k,9+j,(7+j*2)*k,'#e2e2d8')
     }
     dot(7,0,3,'#ced0c9');dot(7.5,0,1.4,'#252d34')
   }else if(p.uniform){
     dot(-1,0,7,'#183451');rect(4,-6,5,12,'#101c2a');
     rect(2,-6,2,12,'#8bc4ef');rect(1,-2,4,4,'#ffce64')
   }else{
     const hairTint=named?hair:guest?'#8b8a86':['#352827','#513c2d','#392b28','#906648'][(p.id||0)%4];
     if(diana){stroke(-4,0,-15,2*stride,hair,7);dot(-9,0,2,'#ecb453')}
     if(lara)for(const k of [-1,1]){dot(-4,k*4,6,hair);dot(-1,k*6,3.5,'#845037')}
     dot(-1,0,r-.4,hairTint);
     stroke(-4,-3,2,-4,'#fff1ce45',2);
     rect(5,-3,1.6,6,'#b27b58');
     if(hero)rect(6,-3,1.5,6,'#523526')
   }
   if(hand){
     g.save();g.translate(12,7);g.scale(.52,.52);
     g.beginPath();for(const [x,y] of hand.shape)g.lineTo(x,y);g.closePath();
     g.lineWidth=3;g.strokeStyle='#141c24';g.stroke();g.fillStyle=hand.trim;g.fill();
     g.clip();rect(-27,-4,55,6,'#384955');g.restore()
   }
   g.restore();
   if(p.uniform){
     if(p.chief)sign(p.x,p.y-32,'TED','#bcdfff',10);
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
   if(this.still||s.entry?.id!==c.id)return null;
   const u=clamp((s.time-s.entry.at)/.5+Math.abs(c.speed||0)/230,0,1);
   if(u===1)return null;
   const entering=s.player.inCar===c.id;
   if(!entering&&s.player.inCar)return null;
   return {u,inside:entering?u:1-u,side:s.entry.side<0?-1:1,entering}
 }
 people(game,c){
   const s=game.s,p=s.player,vehicle=c||s.cars.find(v=>s.entry?.id===v.id&&v.active);
   const transit=vehicle&&this.crossing(s,vehicle);
   if(c&&!transit)return;
   const from=transit?.entering?{x:s.entry.fromX??vehicle.x,y:s.entry.fromY??vehicle.y}:p;
   const draw=(role,second)=>{
     let x=from.x,y=from.y,angle=p.angle;
     if(second){
       for(const [dx,dy] of [[-29,19],[29,19],[-29,-19],[29,-19],[0,-32],[0,32]]){
         if(game.isClear(x+dx,y+dy,11)){x+=dx;y+=dy;break}
       }
     }
     if(transit){
       const {inside,side}=transit;
       if(inside>.82)return;
       const a=vehicle.angle,offset=side*(second?-1:1)*(models[vehicle.type].w/2+10);
       const k=clamp(inside/.55,0,1),m=clamp((inside-.55)/.45,0,1);
       x=(x*(1-k)+(vehicle.x-offset*Math.sin(a))*k)*(1-m)+vehicle.x*m;
       y=(y*(1-k)+(vehicle.y+offset*Math.cos(a))*k)*(1-m)+vehicle.y*m;
       angle=Math.atan2(vehicle.y-y,vehicle.x-x)+(transit.entering?0:Math.PI)
     }
     this.person({x,y,angle,anim:p.anim,stumble:second?0:p.stumble},role);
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
   const age=s.time-wreck.at;
   if(age<0||age>=2.3||!this.visible(wreck.x,wreck.y,130))return;
   const spec=models[wreck.type],l=spec.len/2,w=spec.w/2;
   g.save();g.translate(wreck.x,wreck.y);g.globalAlpha=clamp((2.3-age)*2,0,1);
   g.save();g.rotate(wreck.angle);
   rect(-l,-w,2*l,2*w,'#242727');rect(-l+4,-w+3,2*l-8,2*w-6,'#493831');
   for(const k of [-1,1])for(const j of [-1,1])rect(k*l*.6-6,j*w-3,13,6,'#191a19');
   g.restore();
   if(!this.still){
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
 bike(c,s,l,k,occupied){
   const racing=c.type===10;
   for(const j of [-1,1]){
     rect(j*(l-8)-8,-4,16,8,'#11171b');rect(j*(l-8)-8,-2,16,2,'#353939')
   }
   rect(-l+5,-5,l*2-10,10,'#151719');rect(-l+6,-4,2*l-14,8,k);
   rect(-l+6,-3,4,6,'#ff5b37');rect(l-6,-3,4,6,'#fff7ce');
   dot(5,0,racing?10:7,k);rect(10,-11,3,22,'#181d23');
   if(racing)poly([[8,-8],[18,-4],[18,4],[8,8]],'#91bac7');
   if(occupied||c.occupied){
     for(const j of [-1,1])stroke(0,j*5,11,j*9,'#212932',4);
     dot(0,0,8,occupied?(this.outfit||'#c78448'):'#445d68');
     dot(3,0,6,'#1a1f25');rect(5,-5,3,10,'#8aaab6');
     if(occupied&&s.passenger){dot(-13,0,7,this.passengerCoat(s));dot(-12,0,5,'#28323a')}
   }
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
 car(c,s){
   const v=models[c.type],l=v.len/2,w=v.w/2,k=c.color;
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
   const bike=c.type===9||c.type===10;
   if(c.slip>.18&&c.speed>35&&!this.still){
     for(const j of [-1,1])for(let i=0;i<4;i++){
       const k=(i*.25+s.time*1.8)%1;
       dot(-l*.6-k*32,j*(w-2+k*7),k*(5+8*c.slip),this.wet>.25?'#cee8f250':'#d2d4ce4d')
     }
   }
   if(this.wet>.28&&c.speed>4){
     for(const side of [-1,1]){
       for(let j=0;j<6;j++)rect(-l-j*5,side*(w-5)+Math.sin(j*6.6)*3,4,3,'#f34b323d')
     }
   }
   if(bike){
     this.bike(c,s,l,k,occupied);this.dents(c,l,w);g.restore();return
   }
   if(lift<.15)rect(-l+4,-w+5,2*l+5,2*w+3,'#0b0e1299');
   rect(-l,-w+2,l*2,2*w-4,'#181e20');
   for(const side of [-1,1])for(const end of [-1,1])rect(end*l*.64-7,side*w-2,14,5,'#15191a');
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
   if(occupied){
     const x=l*.4;
     dot(x,-6,4.5,this.outfit||'#d89956');dot(x-1,-6,2.7,'#463225');
     if(s.passenger){dot(x,6,4.5,this.passengerCoat(s));dot(x-1,6,2.6,'#392822')}
   }
   if(c.type===8){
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
     const open=this.still?0:Math.sin(transit.u*Math.PI)*1.23;
     for(const side of s.passenger?[-1,1]:[transit.side]){
       g.save();g.translate(l*.3,w*side);g.rotate(-side*open);
       rect(-24,-4,25,8,'#12191d');rect(-23,-3,24,6,k);rect(-22,-2,19,3,'#384d55');
       rect(-19,-1,4,1,'#bbc7c6');g.restore()
     }
   }
   for(const j of [-1,1]){
     rect(l-4,j*(w-6)-3,4,6,'#ffefc4');rect(-l+1,j*(w-6)-3,4,6,'#ff4f37');
     if(c.speed)glow(-l,j*(w-6),14,'#f647306c');
     rect(9,j*w-2,6,4,'#161d20')
   }
   this.dents(c,l,w);
   if(c.health<50)for(let i=0;i<4;i++){let t=(i*.25+(this.still?0:s.time))%1;dot(l-10-t*16,t*17-6,3+t*7,'#282828a0')}
   g.restore();
   if(c.chief&&!c.officer)sign(c.x,c.y-47,'TED','#adcde0',10)
 }
 updateAtmosphere(s,dt){
   const t=s.time,stamp=performance.now(),dynamic=!s.weather;
   this.still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   this.time=t;this.outfit=s.outfit;this.selected=s.selected;
   const old=this.walker;
   const elapsed=old?t-old.t:0;
   const speed=elapsed>0&&elapsed<.2?distance(old,s.player)/elapsed:0;
   const pace=clamp(speed/168,0,1.35);
   this.gait=(this.gait||0)+(pace-(this.gait||0))*clamp(dt*16,0,1);
   this.walker={x:s.player.x,y:s.player.y,t};
   const cycle=t/52;
   const night=dynamic?.46+.44*Math.cos(cycle):[0,.72,0,.39,.86,1][s.weather]??.5;
   const rain=dynamic?clamp((Math.cos(t/24)-.15)*1.25,0,1):s.weather===1||s.weather===4?1:0;
   const mist=dynamic?clamp((Math.cos(cycle+1.7)-.8)*2,0,1):s.weather===3?1:s.weather===4?.24:0;
   // Smooth changes in the pause menu as well as natural weather transitions.
   const k=this.night==null||t<this.lastTime||this.still?1:clamp((stamp-this.stamp)/690,0,1);
   this.stamp=stamp;this.lastTime=t;
   this.night=(this.night??night)*(1-k)+k*night;
   this.wet=(this.wet??rain)*(1-k)+k*rain;
   this.fog=(this.fog??mist)*(1-k)+k*mist;
   this.sun=dynamic?cycle:.62;
   this.lightning=!this.still&&s.weather===4?Math.pow(Math.max(0,1-Math.abs((t+4)%10.8-5.4)*2.7),2):0;
 }
 shadows(s){
   const day=1-this.night;
   for(const b of s.buildings){
     if(!this.visible(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)))continue;
     const height=b.type==='apartments'?61:b.type==='mall'?47:30;
     const dx=Math.cos(this.sun)*height,dy=height*(.32+Math.abs(Math.sin(this.sun))*.54);
     const x=b.x,y=b.y,w=b.w,h=b.h;
     g.save();g.globalAlpha=.15+day*.22;
     g.beginPath();g.moveTo(x,y);
     if(dx>0)g.lineTo(x+w,y);
     g.lineTo(x+w+dx,y+dy);g.lineTo(x+w+dx,y+h+dy);g.lineTo(x+dx,y+h+dy);
     if(dx>0)g.lineTo(x,y+h);else g.lineTo(x+dx,y+dy);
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
   this.updateAtmosphere(s,dt);
   const target=game.target(),night=this.night,still=this.still;
   const outro=still?0:clamp(s.outro||0,0,1);
   const base=clamp(Math.min(w,h)/640,.72,1.54)*(1-.2*(c?.speed||0)/430);
   this.zoom+=(base*(1+.38*outro)-this.zoom)*Math.min(1,dt*5);
   const z=this.zoom,hw=w/z/2,hh=h/z/2;
   this.cx=clamp(s.camera.x,Math.min(1600,hw),3200-Math.min(1600,hw));
   // Keep the player above the controls at the quay and below the HUD at the station.
   const edge=clamp(h*.29,112,255)/z;
   this.cy=clamp(s.camera.y,Math.min(1200,hh,Math.max(hh-edge,p.y)),2400-Math.min(1200,hh,Math.max(hh-edge,2400-p.y)));
   this.sx=w/2-this.cx*z;this.sy=h/2-this.cy*z;
   g=this.canvas.getContext('2d');g.setTransform(this.d,0,0,this.d,0,0);
   rect(0,0,w,h,'#28343b');g.save();g.translate(this.sx,this.sy);g.scale(z,z);
   g.drawImage(this.floor,0,0);
   MC.Extra?.drawRamps?.(g,this,game);
   this.shadows(s);
   if(this.wet>.01){
     g.save();g.globalAlpha=this.wet;
     for(const [x,y,r] of this.puddles)if(this.visible(x,y,r)){
       g.save();g.translate(x,y);g.scale(1,.29);glow(0,0,r,'#abc4cf60');g.restore()
     }
     g.restore()
   }
   if(this.visible(2380,795,420)){
     for(let i=0;i<12;i++)rect(2175+38*i,789,27,10,'#dec88470');
     for(const y of [750,839]){
       rect(2150,y,530,4,'#292d2b');
       for(let x=2165;x<2670;x+=64){rect(x,y-4,10,11,'#2d3332');rect(x+2,y-3,6,7,'#ebca85')}
     }
   }
   if(this.visible(795,970,230)){
     const drop=s.scene?clamp(2.7-s.scene.left,0,.5)*2:s.mission.number>=2&&!s.freePlay?1:0;
     rect(742,970,110,24,'#251d1a');
     for(let i=0;i<6*drop;i++){rect(744,970+4*i,106,3,'#837668');rect(745,970+4*i,104,1,'#a69c8b')}
     if(s.scene)glow(852,980,112,Math.sin(17*s.scene.left)>0?'#ed3915bb':'#ed391522')
   }
   if(this.visible(1200,1090,180)){
     rect(1148,1064,31,27,'#333030');rect(1150,1067,27,21,'#933c2e');
     rect(1153,1070,21,12,'#acbeb5');txt('TEL',1163,1076,9,'#18221f','Arial')
   }
   if(this.cy+hh>2398){
     rect(0,2398,3200,hh,'#233b47');
     for(let i=0;i<500;i++){
       const x=hash(i,3)*3200,y=2400+hash(i,9)*600;
       if(this.visible(x,y,40))rect(x+5*Math.sin(t+i),y,5+hash(i)*37,1.6,'#799daa55')
     }
     for(let x=100;x<3200;x+=405){
       rect(x,2387,38,128,'#534a3d');for(let i=0;i<128;i+=7)rect(x,2387+i,38,1,'#141e1fba');
       dot(x,2514,5,'#918873');dot(x+38,2514,5,'#918873');
       glow(x,2514,47,'#ffc2756e')
     }
   }
   if(this.cy-hh<0){
     for(let y=-32;y>this.cy-hh-65;y-=65){
       for(let x=0;x<3200;x+=17)rect(x,y-23,10,46,'#3f403a');
       for(const side of [-1,1]){rect(0,y+side*15,3200,5,'#171c1d');rect(0,y+side*15,3200,2,'#979388')}
     }
     for(let i=0;i<15;i++){
       const x=(i*196+t*72)%3400-200;
       rect(x,-125,187,54,'#101616');rect(x+4,-122,179,49,i%2?'#6a3d32':'#5e6259');
       for(let j=9;j<180;j+=9)rect(x+j,-122,3,49,'#121b1f44')
     }
   }
   for(const v of s.skids){
     if(!this.visible(v.x,v.y,44))continue;
     const width=v.width??12;
     g.save();g.translate(v.x,v.y);g.rotate(v.a);
     g.globalAlpha=clamp(v.life,0,1)*(.32+.52*(v.intensity??.5));
     for(const k of [-width,width])rect(-23,k-2,22,4,'#181918');
     g.restore()
   }
   if(this.wet>.05)for(const [x,y] of this.lights)if(this.visible(x,y)){
     g.save();g.globalAlpha=this.wet;
     for(let i=0;i<13;i++){
       const len=4+hash(i,x)*33;
       rect(x-len/2+Math.sin(y+i*111)*7,y+12+4*i+Math.sin(still?i:t+i),len,1.6,'#fbd39227')
     }
     g.restore()
   }
   for(const [x,y] of this.lights)if(this.visible(x,y)){
     dot(x,y,6,'#202a29');stroke(x,y,x+8,y-10,'#222522',4);dot(x+8,y-10,4,'#ffe0a0')
   }
   for(const b of s.barriers){
     g.save();g.translate(b.x,b.y);g.rotate(b.angle);rect(-36,-6,72,12,'#d6d1bb');
     for(let j=-35;j<33;j+=17)stroke(j,-6,j+7,6,'#b14123',7);g.restore()
   }
   for(const [i,b] of s.buildings.entries())this.building(b,i,p,target);
   MC.City?.draw?.(g,this,game,'street');
   for(const wreck of s.wrecks||[])this.wreck(wreck,s);
   for(const v of s.pedestrians)if(this.visible(v.x,v.y,40))this.person(v);
   for(const v of s.cars)if(v.active&&this.visible(v.x,v.y,180))this.car(v,s);
   MC.City?.draw?.(g,this,game,'above');
   MC.Extra?.draw?.(g,this,game);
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
   if(s.mission.phase==='rescue'){
     this.person({...loc('yard'),angle:Math.PI/2,step:0},'lara')
   }
   if(s.rescue){
     const r=s.rescue;
     if(r.left<6){
       const a=game.roadProjection(r),u=Math.max(0,r.left-4)+Math.min(0,r.left-2);
       g.save();g.translate(a.x,a.y);if(a.vertical)g.rotate(Math.PI/2);g.translate(-u*166,0);
       rect(-36,-18,72,36,'#e9e1ce');rect(14,-16,12,32,'#304248');rect(-34,-17,46,4,'#b44232');
       rect(-19,-3,20,6,'#c4483e');rect(-12,-10,6,20,'#c4483e');
       glow(10,Math.sin(t*14)>0?12:-12,26,'#62adff');g.restore()
     }
     rect(r.x-12,r.y-40,24,24,'#d5d9cd');rect(r.x-3,r.y-36,6,16,'#a53326');rect(r.x-8,r.y-31,16,6,'#a53326')
   }
   this.people(game,c);
   for(const v of s.criminals)this.person(v);
   g.fillStyle='rgba(10,22,39,'+(.04+.31*night)+')';g.fillRect(this.cx-hw,this.cy-hh,hw*2,hh*2);
   for(const [x,y] of this.lights)if(this.visible(x,y)){
     g.globalAlpha=.26+.74*night;glow(x+8,y-10,133,'#ffc2756e');glow(x+8,y-10,29,'#ffcd8391');g.globalAlpha=1
   }
   if(s.wanted>=5)glow(p.x+Math.sin(t*1.07)*189,p.y+Math.cos(t*1.23)*143,157,'#b6ddff99');
   for(const v of s.shots){stroke(v.x,v.y,v.x-14*Math.cos(v.a),v.y-14*Math.sin(v.a),v.type<0?'#fe7850':'#ffe199',3);glow(v.x,v.y,15,'#ffd585ac')}
   for(const v of s.fx)for(let i=0;i<8;i++){const r=(.33-v.life)*80;dot(v.x+Math.sin(i*2.4)*r,v.y+Math.cos(i*2.4)*r,2,'#ffc476')}
   if(this.fog>.01||this.lightning){
     g.save();g.setTransform(this.d,0,0,this.d,0,0);
     this.mist(w,h,t);
     if(this.lightning)rect(0,0,w,h,'rgba(208,223,255,'+this.lightning*.25+')');
     g.restore()
   }
   for(const q of s.pickups)if(this.visible(q.x,q.y)){
     if(tokens[q.kind]){token(q,s,still);continue}
     if(q.wait>0)continue;
     let k=q.kind,color=k==='aid'?'#db674d':k==='cash'?'#93b78a':k==='vest'?'#8aafc2':'#dbc692';
     const y=q.y+(still?0:Math.sin(t*3+q.x)*2);
     dot(q.x,q.y+5,13,'#18191b61');rect(q.x-12,y-12,24,24,'#212927');rect(q.x-10,y-10,20,20,color);
     txt(gear[k]?.symbol||{cash:'$',ammo:'III',vest:'V',aid:'+'}[k],q.x,y,15,'#172224')
   }
   for(const id of ['garage','club','phone','noodle','station','pier']){
     const a=loc(id);
     if(!this.visible(a.x,a.y)||target&&distance(a,target)<90)continue;
     const job=s.freePlay&&Object.values(jobs).find(v=>v[1]===id);
     if(job||id==='garage'||id==='phone')sign(a.x,a.y,job?'☎ '+job[0]:id==='garage'?'SERVICE':'TEL','#c9c5ad',11)
   }
   if(target){
     const {x,y}=target;
     if(target.id==='case'){
       rect(x-17,y-11,34,23,'#161516');rect(x-15,y-9,30,18,'#99623b');
       rect(x-6,y-14,12,4,'#372514');for(const k of [-9,8])rect(x+k,y-9,3,18,'#edca80')
     }
     g.strokeStyle='#ffd880';g.lineWidth=2.5;g.setLineDash([10,6]);g.lineDashOffset=-t*17;
     g.beginPath();g.arc(x,y,41+Math.sin(t*3)*2,0,TAU);g.stroke();g.setLineDash([]);
     sign(x,y-60,target.label.toUpperCase(),'#ffd280',14)
   }
   if(s.pressure>0){
     const y=p.y+(c?58:33);
     rect(p.x-31,y-2,62,9,'#131920');rect(p.x-29,y,58,5,'#5c3b36');
     rect(p.x-29,y,58*s.pressure/3,5,'#ff9266')
   }
   const py=p.y-(c?48:31);
   poly([[p.x-9,py-7],[p.x+9,py-7],[p.x,py+2]],'#20180f');
   poly([[p.x-7,py-7],[p.x+7,py-7],[p.x,py]],'#ffd67b');
   g.restore();
   if(target){
     const x=target.x*z+this.sx,y=target.y*z+this.sy;
     const touch=document.body.classList.contains('touch'),portrait=h>w;
     const lx=clamp(x,38,w-38),ly=clamp(y,portrait?158:103,h-(touch?(portrait?Math.min(h*.38,320):Math.min(183,h*.46)):95));
     if(Math.abs(x-lx)+Math.abs(y-ly)>40){
       g.save();g.translate(lx,ly);g.rotate(Math.atan2(y-ly,x-lx));dot(0,0,17,'#111817ee');poly([[-7,-9],[12,0],[-7,9],[-3,0]],'#ffcb62');g.restore()
     }
   }
   if(!still&&this.wet>.05){
     for(let i=0;i<(s.weather===4?170:110)*this.wet;i++){
       const x=(hash(i)*w+t*144)%w,y=(hash(i,3)*h+t*(390+hash(i,7)*200))%h;
       stroke(x,y,x+2,y+8,'#dde8f42a')
     }
   }
   if(s.flash>0&&!still)rect(0,0,w,h,'rgba(160,38,19,'+s.flash*.61+')')
 }
 map(canvas,game,full=false){
   const s=game.s,W=canvas.width,H=canvas.height,p=s.player,m=game.target();
   g=canvas.getContext('2d');g.setTransform(1,0,0,1,0,0);rect(0,0,W,H,'#202a29');
   const z=full?W/3200:W/1340,ox=full?0:W/2-p.x*z,oy=full?0:H/2-p.y*z;
   g.save();g.translate(ox,oy);g.scale(z,z);
   for(const b of s.buildings)rect(b.x,b.y,b.w,b.h,'#4c5650');
   for(const x of s.roads.vertical)rect(x-63,0,126,2400,'#71756c');
   for(const y of s.roads.horizontal)rect(0,y-62,3200,124,'#71756c');
   for(const q of s.roads.passages)rect(q.x-q.length/2,q.y-23,q.length,46,'#868a79');
   if(m){
     g.beginPath();g.moveTo(p.x,p.y);for(const v of game.roadPath(p,m))g.lineTo(v.x,v.y);
     g.lineTo(m.x,m.y);g.strokeStyle='#ffca66';g.lineWidth=4/z;g.stroke()
   }
   for(const v of s.police)if(v.active){
     dot(v.x,v.y,(v.officer?4:6)/z,v.officer?'#557893':'#7ebdff');
     if(v.officer)dot(v.officer.x,v.officer.y,4.5/z,'#a9e9ff')
   }
   for(const v of s.pickups)if(v.wait<=0){
     if(full)txt(gear[v.kind]?.symbol||({cash:'$',aid:'+',vest:'V',ammo:'III'})[v.kind],v.x,v.y,21/z,'#e9dcbb','Arial');
     else dot(v.x,v.y,3.8/z,'#c6c8ac')
   }
   if(full){
     for(const [x,y,k] of [[815,187,'MARKT'],[2390,120,'BAHNHOF'],[1180,1460,'WERKHOF'],[1650,2270,'HAFEN']])sign(x,y,k,'#d9d4c0',61);
     for(const id of ['garage','club','pier','phone','station','noodle']){
       const q=loc(id);txt(q.label,q.x,q.y+65,55,'#faf5da','Arial')
     }
     for(const v of s.cars)if(v.active&&!v.traffic&&v.type!==8)rect(v.x-17,v.y-10,34,20,'#b0d4c3')
   }
   if(m){dot(m.x,m.y,10/z,'#efbc5b');dot(m.x,m.y,4/z,'#302719')}
   g.translate(p.x,p.y);g.rotate(p.angle);g.scale(1/z,1/z);
   poly([[15,0],[-10,10],[-6,0],[-10,-10]],'#fff9df');g.restore()
 }
}
MC.View=View;
})();
