/* Shared inventory art in a 56 by 32 grid, rendered at the destination resolution. */
(function(MC){
'use strict';
const {gear,Kit:K,Spectacle:S,clamp}=MC,pi=Math.PI;
const outlines=[
 '',
 '-18,-8 16,-8 18,-4 16,0 -2,0 -6,3 -7,11 -16,10 -13,0 -18,-1',
 '-20,-10 18,-10 21,-6 21,1 0,1 -4,4 -5,12 -18,12 -14,1 -20,0',
 '-16,-7 -9,-7 -8,-10 6,-10 8,-6 19,-6 19,1 6,1 6,9 1,9 0,3 -6,3 -8,11 -16,10 -14,2 -18,1',
 '-23,-6 -15,-6 -14,-9 7,-9 9,-6 22,-6 22,-1 10,-1 10,3 7,3 9,12 2,12 0,3 -8,3 -11,11 -18,10 -15,1 -23,0',
 '-25,1 -12,-5 -2,-5 0,-8 24,-8 24,-3 13,-3 11,1 -5,1 -9,4 -12,2 -24,10',
 '-25,-7 -16,-6 -13,-10 1,-10 6,-7 24,-7 24,-1 18,-1 18,3 0,3 -4,11 -12,11 -10,2 -25,6',
 '-24,-10 -15,-6 -9,-9 10,-9 13,-6 17,-6 18,-10 24,-10 24,7 17,7 16,3 1,3 -4,11 -11,11 -10,3 -24,7',
 '-24,-4 -14,-6 -10,-10 0,-10 3,-7 22,-7 25,-3 25,3 5,3 1,9 -8,10 -12,5 -14,12 -21,12 -18,2 -24,2',
 '-24,-7 -21,-11 -8,-11 -6,-8 0,-8 4,-5 16,-5 23,-10 23,4 16,0 5,0 -2,5 -1,12 -10,13 -15,8 -23,8',
 '-25,-8 -18,-8 -16,-13 -5,-13 -2,-9 9,-9 9,-7 25,-7 25,6 4,6 -2,11 -11,11 -14,6 -25,6',
 '-12,-8 -8,-11 -3,-10 0,-13 5,-11 9,-10 12,-7 12,3 5,11 -9,11 -14,4',
 '-24,6 -12,2 10,-9 21,-12 25,-9 24,-4 14,0 -10,6 -19,10 -19,13 -24,13',
 '-22,11 -24,7 10,-10 18,-11 23,-7 23,1 19,4 17,-5 13,-5 -19,12',
 '-25,-5 -18,-5 -14,-10 -8,-10 -4,-6 4,-6 7,-8 21,-8 25,-3 22,3 6,5 3,10 -17,10 -24,6',
 '-7,-8 -6,-13 5,-13 6,-10 10,-8 13,0 9,9 3,13 -6,12 -12,6 -13,-2',
 '-10,-10 -6,-10 -6,-14 5,-14 6,-10 9,-10 10,12 -9,12',
 '-11,-7 -6,-10 -6,-14 7,-14 7,-10 11,-8 11,8 6,13 -7,13 -11,9',
 '-8,13 -10,6 -9,-1 -4,-6 -4,-13 3,-13 3,-6 9,0 10,10 7,13',
 '-22,-9 -15,-9 -14,-5 10,-5 10,-11 17,-11 17,-5 23,-5 23,0 16,0 16,6 10,6 10,0 -3,0 -3,12 -12,12 -12,0 -22,0',
 '-22,-4 -20,-12 -12,-6 -4,-8 5,-8 14,-14 17,-6 22,0 19,6 10,7 5,12 -7,12 -10,6 -19,5',
 '-21,0 -17,-8 -9,-12 6,-12 16,-7 20,-1 23,2 19,6 17,11 -15,11 -20,7 -23,3',
 '-21,-9 -13,-9 -13,-13 0,-13 0,-9 16,-9 24,-3 24,4 17,8 1,8 -5,12 -17,12 -17,6 -21,6',
 '-21,1 8,-13 20,-6 21,8 10,13 -21,10',
 '-25,-7 -13,-5 -9,-9 5,-9 8,-6 25,-6 25,-2 15,-2 12,2 5,2 9,11 3,12 -2,3 -8,3 -12,9 -17,9 -15,1 -25,6',
 '-25,-5 -13,-7 -6,-7 -5,-10 8,-10 9,-6 25,-6 25,-2 16,-2 16,2 8,2 8,9 -1,9 -1,2 -8,2 -12,9 -24,8',
 '-26,-3 -13,-6 -8,-6 -8,-11 6,-11 6,-7 1,-7 1,-5 25,-5 25,-2 11,-2 11,1 -4,1 -9,5 -13,3 -25,10'
];
const tokens=gear.map(v=>v.id?{trim:v.trim,shape:outlines[v.n].split(' ').map(p=>p.split(',').map(Number))}:null);
function paint(g){
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,c,h=r)=>{g.beginPath();g.ellipse(x,y,r,h,0,0,2*pi);g.fillStyle=c;g.fill()};
 const line=(x,y,u,v,c,w=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 return {box,dot,line}
}
function icon(g,id,t=0,spin=0){
 const art=tokens[id];if(!art)return;
 const n=gear[id].n,{box,dot,line}=paint(g),ink='#19212a',cream='#f4e7c7',trim=art.trim;
 g.save();g.lineJoin='round';g.beginPath();for(const [x,y] of art.shape)g.lineTo(x,y);g.closePath();
 g.strokeStyle='#10171c';g.lineWidth=3.6;g.stroke();g.fillStyle=trim;g.fill();g.clip();
 box(-27,-14,54,6,'#fffbe952');box(-27,3,54,13,'#131d3447');
 if(n===20){
   for(const x of [-8,8]){dot(x,-1,2.2,ink);dot(x-.3,-1.5,.7,cream)}
   dot(0,3,2.3,'#9b4d47');for(let j of [-1,1])line(4*j,4,16*j,3,ink)
 }else if(n===21){box(-24,-1,48,9,'#763820');box(-24,3,48,3,'#879c42');box(-24,0,48,2,'#f5ce51');for(let j=-2;j<3;j++)dot(j*6,-6+Math.cos(j)*2,1,cream)}
 else if(n===22){for(let j=0;j<13;j++)box(j*3-18,Math.sin(j*7)*6,2.5,4,['#93efbf',cream,ink][j%3])}
 else if(n===23){for(const [x,y,r] of [[-12,6,3],[6,5,4],[3,-5,2],[17,0,3]])dot(x,y,r,'#ab6618')}
 else if(n===11){for(let j=-9;j<10;j+=6)line(j,-11,j,0,ink,1.5);line(-12,2,7,2,ink,2);box(-13,8,24,4,'#b23c2b')}
 else if(n===12||n===13){for(let j=0;j<4;j++)line(j*3-20,1,j*3-16,10,ink,2)}
 else if(n===14){box(6,-7,23,12,'#bfc8c1');for(let j=6;j<25;j+=4)box(j,-3,2,4,ink);dot(-7,1,5,ink);dot(-7,1,3,trim)}
 else if(n>=15&&n<=18){
   box(-13,-14,26,6,ink);box(-13,-3,26,9,'#283442');box(-9,-2,2,6,cream);
   if(n===15){for(let j=-5;j<10;j+=5)box(j,-8,1,20,ink)}
   if(n===16)for(let j=-1;j<2;j++)dot(j*3,1-Math.cos(j)*2,2,cream);
   if(n===17)for(let j=0;j<4;j++)line(-4*Math.cos(j*.8),1-4*Math.sin(j*.8),4*Math.cos(j*.8),1+4*Math.sin(j*.8),cream,1.5);
   if(n===18){box(-5,-7,4,14,'#fff3b55e');box(-10,6,20,5,'#277459')}
 }else{
   box(-27,-5,54,7,'#394955');box(-25,-6,50,1.4,cream);
   box(-11,-3,11,4,ink);box(-9,-2,6,1,trim);
   for(let j=0;j<4;j++)line(-16+4*j,5,-18+4*j,12,ink,1.4);
   if(n===5){box(-24,-5,12,9,'#975b36');line(-20,-4,-15,3,'#d69357',1.3);line(6,-4,9,-2,cream,1)}
   else if(n===10){box(0,-8,26,15,ink);for(let j=0;j<3;j++){const a=t+j*pi*2/3;box(2,Math.sin(a)*5-1,23,2,Math.cos(a)>0?'#f6d996':'#778997')}box(5,-8,3,15,trim);box(20,-8,2,15,spin?'#ff9a44':trim)}
   else if(n===9||n===8||n===7){dot(-5,0,6,ink);dot(-5,0,4,trim);box(15,-9,3,14,ink)}
   else if(n===19){line(-1,-6,6,-2,cream,2);line(6,-2,0,2,cream,2)}
   else for(let i=0;i<1+n%5;i++)box(3+i*3,-5,1.6,5,trim)
 }
 g.restore()
}
function thumbnail(id){
 const c=document.createElement('canvas');c.width=168;c.height=96;c.setAttribute('aria-hidden','true');
 const g=c.getContext('2d');g.translate(84,48);g.scale(3,3);icon(g,id);return c
}
function scenery(g,v,s){
 const {box,dot,line}=paint(g);
 for(const p of S.props){
   if(!S.visible(s,p)||!v.visible(p.x,p.y,70))continue;
   const {x,y,kind}=p;
   if(S.broken(s,p)){
     if(kind==='sign')line(x-10,y-3,x+18,y+11,'#dbc9a5',5);
     for(let j=0;j<9;j++)box(x+Math.cos(j*7)*19,y+Math.sin(j*2)*12,6,4,kind==='glass'?'#a9d7cc':'#885e41');
     continue
   }
   dot(x+5,y+7,21,'#11191d66',10);
   if(kind==='glass'){
     box(x-24,y-10,48,21,'#283036');box(x-22,y-8,44,16,'#517581');
     for(let j=-15;j<20;j+=12)line(x+j,y+7,x+j+8,y-7,'#badad7',2)
   }else if(kind==='sign'){
     box(x-2,y-8,5,25,'#383731');box(x-13,y-13,27,17,'#dfdfbf');box(x-11,y-11,23,13,'#b54a33');box(x-7,y-6,15,3,'#f5dfa5')
   }else if(kind==='stall'){for(let i=-3;i<4;i++)box(x+i*7-3,y-13,7,26,i%2?'#ebc587':'#ad5034')}
   else{
     box(x-20,y-18,40,36,'#392e24');box(x-18,y-16,36,31,'#a17549');
     for(let k of [-1,1])line(x-k*16,y-14,x+k*16,y+13,'#c7aa75',4);
     box(x-11,y-7,22,14,'#252e30');for(let j=-9;j<10;j+=6)line(x+j,y-6,x+j+3,y-2,'#f9ebc3',2)
   }
 }
 for(const p of s.marks)if(S.visible(s,p)&&v.visible(p.x,p.y,90)){
   if(p.kind==='soot'||p.kind==='fire'){
     g.save();g.globalAlpha=clamp((p.end-s.time)/5,0,1);dot(p.x,p.y,33,'#2b211f80',20);
     for(let i=0;i<12;i++)dot(p.x+Math.cos(i)*28,p.y+Math.sin(i)*17,8,'#2f221f44',5);
     g.restore()
   }
 }
}
function effects(g,v,s){
 const {box,line,dot}=paint(g),t=v.still?0:s.time,detail=v.still||(v.lowDetail&&!K.prefs.ultra)?0:K.prefs.particles;
 const wind=9+(v.wet||0)*14;
 for(const p of s.marks){
   if(!S.visible(s,p)||!v.visible(p.x,p.y,185))continue;
   const {x,y,kind}=p;
   if(kind==='broken'&&p.key?.startsWith('b')){
     for(let j=0;j<5;j++)line(x,y,x+Math.sin(j*5)*15,y+Math.cos(j*5)*15,'#dbeae8',1.3)
   }
   if(kind!=='fire'&&kind!=='fog')continue;
   const fire=kind==='fire',alpha=clamp((p.end-s.time)/1.3,0,1);
   g.save();g.globalAlpha=alpha;
   if(fire){
     const r=detail?108+9*Math.sin(t*13):64,gr=g.createRadialGradient(x,y,1,x,y,r);
     gr.addColorStop(0,'#ffd163b8');gr.addColorStop(.43,'#ff6e204d');gr.addColorStop(1,'#ff581000');
     box(x-r,y-r,r*2,r*2,gr)
   }
   for(let i=0;i<4+detail*7;i++){
     const u=(i*.381+t*(fire?.72:.26))%1,dx=x+Math.sin(i*3.73)*(fire?17:45)+u*wind,dy=y-u*(fire?79:47)+Math.sin(i*7)*10;
     dot(dx,dy,(fire?8:31)+u*19,fire?'#3c383552':'#b6c8ce6c');
     if(fire&&u<.62){dot(dx,dy,9-u*7,'#fc6527',14);dot(dx,dy+6,6-u*4,'#ffe584',8)}
   }
   g.restore()
 }
 for(const q of s.shots){
   const a=gear[q.type];if(!a)continue;
   const f=1-q.left/a.reach;
   if(a.toss||a.secret){
     dot(q.x,q.y,9,'#161e235e',4);
     const arc=a.toss?[49,38,44,56][a.n-15]:0;
     const lift=a.toss?Math.sin(f*pi)*arc:a.cue==='cheese'?5+Math.abs(Math.sin(f*pi*3))*8:9;
     const turns=a.toss?[1.5,1,.75,.45][a.n-15]:a.cue==='cat'?.2:1;
     if(detail&&a.cue==='fog')dot(q.x-3,q.y-lift,9,'#bbc5d455');
     if(detail&&a.cue==='ember')dot(q.x,q.y-lift-7,5,'#fdac40bc');
     g.save();g.translate(q.x,q.y-lift);g.rotate(v.still?0:f*pi*2*turns);g.scale(.58,.58);icon(g,q.type);g.restore()
   }else if(a.cue==='burst')for(let j=0;j<4+detail*2;j++)dot(q.x-j*6*Math.cos(q.a),q.y-j*6*Math.sin(q.a),4+j,'#ccc3ab49')
 }
 for(const p of s.visual){
   if(!v.visible(p.x,p.y,170))continue;
   const u=clamp((s.time-p.at)/p.duration,0,1),c=p.cue,fade=1-u;
   g.save();g.translate(p.x,p.y);g.globalAlpha=fade;
   if(c==='jet'||c==='spin'||c==='pulse'||c==='brass'){
     g.rotate(p.a);if(!p.window)g.translate(26,6);
     if(c==='brass'){if(detail){g.translate(-8-21*u,6+21*u);g.rotate(u*11);box(-2,-1,6,3,'#f6cb72')}}
     else if(c==='jet')for(let i=0;i<7;i++){
       const size=3+i*1.2,dy=Math.sin(t*20+i)*i;
       dot(i*15,dy,size+6,'#fb6822ad');dot(i*15,dy,size,'#ffdd77')
     }
     else if(detail){dot(5,0,7,'#ffbf478c');line(2,0,16,0,'#fff3c3',3)}
   }else if(c==='steam'){
     if(!v.still&&detail){
       g.rotate(p.a);
       for(let i=0;i<4;i++){
         const y=5-u*(15+i*5),x=29+i*4+Math.sin(11*u+i)*3;
         dot(x,y,3+u*7,'#c2c7ca58');line(x-2,y,x+2,y-5,'#ffddaf6d',1)
       }
     }
   }else if(c==='spark'){
     for(let j=0;j<3;j++)line(j*6-7,j%2?-8:6,j*6-1,j%2?6:-8,'#9eeaff',3)
   }else if(c==='flash'){
     dot(0,0,22+u*42,K.prefs.glare&&!v.still?'#fff4db99':'#f6d58440');line(-16,0,16,0,'#fff6db',3);line(0,-16,0,16,'#fff6db',3)
   }else if(c!=='fog'){
     if(c==='burst'||c==='pop'){g.strokeStyle='#f6c075';g.lineWidth=4*fade+1;g.beginPath();g.arc(0,0,9+u*70,0,2*pi);g.stroke();dot(0,0,38*fade,'#ed7e39aa')}
     const amount=detail===0?3:c==='paper'?detail*23:detail*9;
     for(let i=0;i<amount;i++){
       const a=i*2.4,r=(v.still?.42:u)*(26+i%7*7),x=r*Math.cos(a),y=r*Math.sin(a)+u*u*22-13;
       if(c==='cat'&&i<3){g.save();g.translate(x,y);g.scale(.57,.57);icon(g,5);g.restore()}
       else if(c==='paper'||c==='burger')box(x,y,c==='paper'?4:9,5,(c==='paper'?['#f5dd68','#c66953','#9af4d3']:['#e49938','#82bf48','#873e26'])[i%3]);
       else if(c==='cheese'){
         const roll=v.still?0:u*11+i;
         dot(x,y,6,'#ffcc42');dot(x+3*Math.sin(roll),y+3*Math.cos(roll),2,'#b7781e')
       }
       else if(c==='glass'||c==='chips')line(x,y,x+6*Math.sin(i),y+6*Math.cos(i),c==='glass'?'#cdf4f0':'#ce965b',3);
       else dot(x,y,4+u*7,c==='dust'?'#bcab8977':'#dac9ac74')
     }
   }
   g.restore()
 }
}
MC.KitArt={tokens,icon,thumbnail,scenery,effects}
})(window.MC);
