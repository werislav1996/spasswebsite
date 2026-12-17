/* Cached architectural details and street scenes. All painting in world units. */
(function(){
'use strict';
const M=MC.Metro,L=MC.Layout,pi=Math.PI;
const rand=(a,b)=>{const x=Math.sin(a*1.734+b*577.5)*13513;return x-Math.floor(x)};
function tools(g){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fill()};
 const line=(x,y,a,b,c,w=2)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
 const poly=(points,c)=>{g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()};
 function bush(x,y,r){
   oval(x+5,y+7,r*1.05,r*.95,'#16292367');
   oval(x,y,r,r*.85,'#304a39');oval(x-2,y-3,r*.87,r*.73,'#526a44');
   oval(x-r*.27,y-r*.24,r*.52,r*.45,'#7c8a4e');oval(x+r*.36,y-r*.3,r*.36,r*.42,'#657e55')
 }
 return {rect,oval,line,poly,bush}
}
function roof(g,b,i){
 const {w,h,style:k,color:c}=b,{rect,oval,line,poly,bush}=tools(g),x=w/2,y=h/2;
 const ink='#282c2c',cream='#dbcfae',rust='#984d35',glass='#4c7279';
 rect(0,0,w,h,ink);rect(5,5,w-10,h-10,c);
 function glasshouse(a,d,W,H){
   const grad=g.createLinearGradient(a,d,a,d+H);
   for(const [s,col] of [[0,'#29444b'],[.27,'#759a9e'],[.42,'#b8ccc2'],[.48,'#7c9b9b'],[.7,'#41616b'],[1,'#1e373e']])grad.addColorStop(s,col);
   rect(a,d,W,H,grad);
   for(let j=0;j<=W;j+=22){rect(a+j,d,4,H,ink);rect(a+j,d,1,H,'#d2cfb3')}
   for(let j=1;j<4;j++)rect(a,d+H*j/4,W,2,'#364644')
 }
 function tiles(a,d,W,H,col){
   rect(a,d,W,H,col);
   for(let j=0;j<H;j+=8){
     rect(a,d+j,W,2,'#301b1966');rect(a,d+j+2,W,1,'#fff0bd44');
     for(let u=j%16?1:6;u<W;u+=11)rect(a+u,d+j,1,7,'#2a1e193e')
   }
 }
 function stripes(a,d,W,H,col){
   for(let j=0;j<W;j+=12){rect(a+j,d,12,H,(j/12)%2?col:cream);rect(a+j,d+H-5,12,6,'#271c1966')}
 }
 function pool(a,d,W,H){
   rect(a-8,d-8,W+16,H+16,'#d5c7a5');rect(a-3,d-3,W+6,H+6,'#26484d');rect(a,d,W,H,'#39949b');
   for(let j=0;j<W*H/90;j++)rect(a+rand(j,12)*(W-12),d+rand(j,18)*H,10,1,'#b0e6cf60');
   for(let j=1;j<5;j++){
     rect(a,d+H*j/5,W,2,'#e8d288');
     for(let m=3;m<W;m+=14)rect(a+m,d+H*j/5,7,2,'#b04736')
   }
   for(let j=0;j<5;j++)rect(a-7,d+H*(j+.5)/5-4,10,9,'#fcf1d2')
 }
 // Roof silhouettes and painted service decks stay in the existing texture cache.
 if(b.name==='PARKHAUS WEST'){
   rect(5,5,w-10,h-10,'#525e60');
   for(const row of [21,h-100])for(let j=0;j<6;j++){
     const a=24+j*28;
     rect(a,row,2,64,'#e4d7a9');
     if(j!==5&&(j+row)%3!==0){
       rect(a+5,row+9,20,49,'#243033');rect(a+6,row+6,18,49,['#9f674d','#496986','#cec3a8'][j%3]);
       rect(a+7,row+16,16,8,'#263f49');rect(a+7,row+39,16,6,'#20343e')
     }
   }
   rect(x-30,99,60,60,'#255883');g.save();g.fillStyle='#ffedc5';g.font='bold 49px sans-serif';g.textAlign='center';g.fillText('P',x,145);g.restore();
   for(let j=0;j<3;j++)stripes(8+j*69,h-130,56,14,'#c58330');
   return
 }
 if(b.name==='PFOTENBANK'){
   glasshouse(4,4,w-8,h-8);
   for(let r=104;r>7;r-=12)oval(x,y,r,r,r%24===8?'#485660':'#9da7a1');
   for(let j=0;j<12;j++){
     const a=j*pi/6;oval(x+86*Math.cos(a),y+86*Math.sin(a),4,4,cream)
   }
   for(let j=0;j<3;j++){
     const a=j*pi*2/3;line(x,y,x+55*Math.cos(a),y+55*Math.sin(a),'#dfbd78',9)
   }
   oval(x,y,12,12,'#d7b46e');return
 }
 if(b.region&&b.x>6430&&b.x<7950&&b.y> -510&&b.y<980&&b.style==='cargo'){
   const r=Math.min(w*.19,h*.29);
   rect(4,4,w-8,h-8,'#725e4a');
   for(const m of [-1,1]){
     const u=x+m*w*.22;
     oval(u+7,y+5,r,r,'#423930');oval(u,y-6,r,r,'#b5b7a9');oval(u,y-6,r-4,r-4,'#627677');
     oval(u,y-6,r-6,r-6,'#b1b0a2');rect(u-5,y-16,10,15,'#565a56');
     line(u,y-5,u,3,'#e2b763',4)
   }
   return
 }
 switch(k){
 case 'terminal':
   for(let j=0;j<w;j+=76)glasshouse(j+3,5,68,h-10);
   rect(0,y-11,w,22,cream);rect(0,y-9,w,8,'#968c73');break;
 case 'lodge':case 'barn':
   tiles(4,5,w-8,h-9,k==='lodge'?'#734434':'#965039');
   rect(5,y,w-10,y-3,'#1f1d213e');rect(4,y-3,w-8,6,k==='lodge'?'#e8e4d5':'#d19161');
   if(k==='lodge')for(let j=5;j<w-6;j+=8)rect(j,5,9,8+rand(j,i)*y*.5,'#d7dace');
   for(let j=14;j<w-28;j+=51){rect(j,y+13,29,21,ink);rect(j+2,y+14,25,16,glass);rect(j,y+10,30,5,cream)}
   rect(w-33,12,19,21,'#412e24');rect(w-29,16,11,13,ink);break;
 case 'depot':case 'marina':
   for(let a=4;a<w-4;a+=11)rect(a,4,10,h-8,k==='marina'?'#478385':'#8a8270');
   glasshouse(12,y-18,w-24,36);rect(18,13,24,18,ink);oval(30,22,8,8,'#b5b8a7');break;
 case 'arena':{
   oval(x,y,x,y,'#bcb598');oval(x,y,x-18,y-17,'#37424a');
   for(let j=0;j<104;j++){
     const a=j*pi/52,cs=Math.cos(a),sn=Math.sin(a);
     line(x+cs*(x-25),y+sn*(y-22),x+cs*(x-100),y+sn*(y-90),j%9===0?cream:j%17<9?'#a34c39':'#547890',10)
   }
   oval(x,y,x-93,y-84,'#953d31');oval(x,y,x-105,y-98,'#567843');
   g.save();g.translate(x,y);g.scale(w/620,h/487);
   for(let j=0;j<10;j++)rect(-161+j*32,-90,32,180,j%2?'#659451':'#5c874c');
   g.strokeStyle='#e5e5c2';g.lineWidth=3;g.strokeRect(-160,-89,320,178);g.strokeRect(-160,-46,48,92);g.strokeRect(112,-46,48,92);
   line(0,-89,0,89,cream,3);g.beginPath();g.arc(0,0,31,0,pi*2);g.stroke();
   for(let j=0;j<20;j++)oval(Math.sin(j*44)*136,Math.cos(j*13)*74,4,4,j%2?cream:rust);g.restore();break
 }
 case 'glass':
   for(let j=0;j<2;j++)glasshouse(5,j*y+5,w-10,y-9);break;
 case 'saw':case 'garage':
   for(let j=0;j<w;j+=65){
     rect(j,0,65,h,'#8b8878');rect(j,0,22,h,glass);
     for(let n=0;n<h;n+=19)rect(j,n,23,3,ink);
     rect(j+21,0,6,h,ink);rect(j+27,0,2,h,cream);
     for(let a=32;a<65;a+=5)rect(j+a,0,2,h,'#36373555')
   }
   if(k==='garage')stripes(22,h-39,w-45,28,'#a2442f');break;
 case 'pool':
   rect(0,0,w,h,'#b9a27d');pool(30,24,w-65,h-75);
   for(let j=36;j<w-12;j+=38){rect(j,h-35,17,28,cream);oval(j-5,h-32,14,14,j%4?rust:'#eabb5f')}
   oval(w-43,y,22,22,ink);oval(w-46,y-4,20,20,'#e0d9bc');rect(w-95,y-8,56,10,'#f5ecc6');break;
 case 'record':case 'reservoir':{
   const r=Math.min(x,y)-9;
   rect(0,0,w,h,k==='record'?'#7e5947':'#817d6e');
   for(let j=r;j>0;j-=5)oval(x,y,j,j,k==='record'?(j%2?'#222329':'#393437'):(j%2?'#49777c':'#4a8186'));
   oval(x,y,r*.34,r*.34,k==='record'?'#bc5a40':'#284f55');oval(x,y,5,5,cream);
   if(k==='record'){line(x+r,y-r*.7,x+r*.76,y+r*.3,cream,6);line(x+r*.76,y+r*.3,x+r*.52,y+r*.4,ink,8)}
   else for(let j=0;j<4;j++)line(x,y,x+Math.cos(j*pi/2)*r,y+Math.sin(j*pi/2)*r,cream,5);
   break
 }
 case 'hospital':case 'precinct':
   rect(0,0,w,h,k==='hospital'?'#d0cabc':'#5e7581');glasshouse(12,12,w-24,32);
   rect(20,y-48,w-40,96,k==='hospital'?'#e6dfcc':'#354550');
   if(k==='hospital'){rect(x-12,y-36,24,72,rust);rect(x-36,y-12,72,24,rust);glasshouse(13,h-81,w-26,44)}
   else {poly([[x-33,y-31],[x,y-40],[x+33,y-31],[x+29,y+12],[x,y+33],[x-29,y+12]],'#cfb576');oval(x,y-4,19,21,'#2a434d');for(let j=0;j<3;j++)oval(x-11+j*11,y-11-(j%2)*6,4,5,cream);oval(x,y+3,10,8,cream)}
   break;
 case 'market':
   rect(0,0,w,h,'#503d2d');
   for(let j=12;j<w-40;j+=77)for(let n=8;n<h-27;n+=63){
     const col=['#a34332','#49756a','#c78c38'][(Math.floor(j/70)+Math.floor(n/58))%3];
     stripes(j,n,63,45,col);rect(j,n+21,72,4,'#45291985');rect(j,n+45,72,4,'#191919')
   }break;
 case 'cargo':
   rect(0,0,w,h,'#6c685b');
   for(let j=9;j<w-12;j+=87)for(let n=11;n<h-21;n+=42){
     rect(j+3,n+4,81,35,ink);rect(j,n,81,35,[rust,'#8c8f79',glass,'#a88a4e'][Math.floor(rand(n,j)*4)]);
     for(let a=4;a<80;a+=6)rect(j+a,n+2,2,31,'#e1d8b437');
     rect(j+4,n+4,17,6,cream)
   }break;
 case 'dance':case 'patio':case 'garden':
   for(let j=0;j<h;j+=9)rect(0,j,w,8,k==='garden'?'#777a63':'#84614a');
   if(k==='dance'){
     for(let j=-5;j<5;j++)for(let m=-3;m<3;m++)rect(x+j*21,y+m*21,19,19,['#c47e57','#613b46','#485b64','#b09a74'][(j+m+12)%4]);
     for(const a of [30,w-64]){rect(a,28,36,h-56,ink);for(let n=45;n<h-35;n+=33)oval(a+18,n,13,13,'#66645c')}
   }else if(k==='patio'){
     for(let j=38;j<w-25;j+=70)for(let n=38;n<h-20;n+=65){
       oval(j+6,n+7,22,22,'#34292190');oval(j,n,22,22,cream);
       for(let a=0;a<4;a++){g.beginPath();g.moveTo(j,n);g.arc(j,n,22,a*pi/2,a*pi/2+pi/4);g.fillStyle=rust;g.fill()}
     }
   }else{glasshouse(18,17,Math.max(35,w*.5),h*.32);for(let j=23;j<w-15;j+=34)bush(j,h-26,17)}
   break;
 case 'tower':
   for(let j=0;j<4;j++){const a=5+j*10;rect(a,a,w-2*a,h-2*a,ink);rect(a+2,a+2,w-2*a-4,h-2*a-4,j%2?'#918f87':'#6f7778')}
   glasshouse(w*.25,h*.32,w*.5,h*.36);break;
 case 'pagoda':
   for(let j=0;j<3;j++){const a=5+j*15;tiles(a,a,w-a*2,h-a*2,'#436457');rect(a,a,w-a*2,4,'#ceb069');rect(a,h-a-4,w-a*2,4,ink)}
   line(20,y,w-20,y,cream,6);break;
 default:
   tiles(0,0,w,h,k==='solar'?'#75665a':i%3===0?'#a45034':i%3===1?'#925442':'#965c3b');
   poly([[0,0],[w*.23,y],[w*.77,y],[w,0]],'#ffc48a33');poly([[0,h],[w*.23,y],[w*.77,y],[w,h]],'#19141c40');
   for(const a of [0,w])for(const d of [0,h])line(a,d,a===0?w*.23:w*.77,y,'#522e23',4);
   line(w*.23,y,w*.77,y,ink,5);line(w*.23,y-2,w*.77,y-2,'#d89c70',2);
   if(k==='solar')for(let j=20;j<w-40;j+=35)for(let n=13;n<h-30;n+=29){rect(j,n,32,26,'#273c4d');line(j,n+13,j+32,n+13,'#6e8f99',1)}
   else {rect(29,18,20,21,'#46342b');rect(24,14,20,21,'#c19572');rect(28,18,12,13,ink)}
   if(k==='awning')stripes(12,h*.64,w-30,h*.26,i%2?'#38675c':rust)
 }
 for(let j=0;j<w*h/80;j++)rect(rand(i,j)*w,rand(j,i)*h,2,2,j%2?'#120e152f':'#fff6d426');
}

function landscape(g,s,X,Y,size){
 const {rect,line,oval,bush,poly}=tools(g);
 if(X<6400&&Y>=-2400)return;
 const north=Y< -2400,alps=north&&X<3200,runway=north&&X>=3200&&X<6400;
 const farm=X>=6400&&Y< -600;
 rect(X,Y,size,size,alps?'#75827a':runway?'#848968':farm?'#86925a':Y<800?'#877e6e':'#789360');
 if(alps){
   // Continuous contour lines cross tile boundaries. The darker south edge
   // of each outcrop is followed by a broken cap of snow.
   rect(X,Y,size,size,'#7a896e');
   for(let j=0;j<54;j++){
     const x=rand(j,82)*3200,y=rand(j,17)*1600-4000,w=97+rand(j,55)*246,h=45+rand(j,31)*96;
     if(x<X-360||x>X+size+360||y<Y-200||y>Y+size+200)continue;
     for(let k=0;k<5;k++){
       const ring=[];
       for(let i=0;i<30;i++){
         const a=i*pi/15,r=(.84+.09*Math.sin(3*a+j)+.11*rand(i,j))*(1-k*.135);
         ring.push([x+r*w*Math.cos(a)+k*6,y+r*h*Math.sin(a)-k*10+7*Math.sin(a*7+j)])
       }
       poly(ring,['#596658','#697369','#969d8e','#bec4b2','#d8dccd'][k])
     }
   }
   for(let j=0;j<970;j++){
     const x=rand(j,103)*3200,y=rand(j,46)*1600-4000,r=9+rand(j,22)*15;
     if(x<X-45||x>X+size+45||y<Y-45||y>Y+size+45||L.asphalt(s,x,y,32))continue;
     if(s.buildings.some(b=>x>b.x-35&&x<b.x+b.w+40&&y>b.y-45&&y<b.y+b.h+54))continue;
     oval(x+7,y+9,r,r*.88,'#17271f55');
     for(let k=0;k<3;k++){
       const branch=[];
       for(let i=0;i<18;i++){
         const a=pi*i/9+k*.17,d=r*(i%2?1:.58)*(1-k*.24);
         branch.push([x+d*Math.cos(a)-k,y+d*Math.sin(a)-3*k])
       }
       poly(branch,['#324a43','#53715c',j%3?'#75917a':'#dbe2d1'][k])
     }
   }
   for(const [r,c] of [[1,'#d4d0af'],[.93,'#30565a'],[.87,'#428987']])oval(2490,-3260,260*r,196*r,c);
   for(let i=0;i<100;i++)rect(2280+rand(i,4)*392,-3350+rand(i,9)*186,21,2,'#b4d9bb86');
   for(let i=0;i<19;i++)rect(2230+i*29,-3090+Math.sin(i*.17)*17,28,28,'#a8a697')
 }
 if(runway){
   g.save();g.translate(3740,-3490);g.rotate(.047);
   rect(0,-116,2160,232,'#989685');rect(0,-90,2160,180,'#4b5152');
   for(const j of [-1,1]){rect(0,j*82,2160,3,'#d9d3b8');for(let i=10;i<2160;i+=48)rect(i,j*95,7,6,'#f9c961')}
   for(let i=150;i<2020;i+=115)rect(i,0,62,4,'#e5deca');
   for(let i=-6;i<7;i++)for(const x of [10,2050])rect(x,11*i,95,6,'#ede6ca');
   g.restore()
 }
 if(farm){
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     const x=X+200*i,y=Y+j*267,n=Math.floor(rand(i+X,j+Y)*4);
     rect(x,y,196,260,['#b29958','#9b854e','#687941','#8eab55'][n]);
     for(let k=8;k<190;k+=14)line(x+k,y+6,x+k+3,y+252,'#443f2637',7);
     if(n===2)for(let a=20;a<195;a+=44)for(let b=15;b<249;b+=55){bush(x+a,y+b,15);oval(x+a+7,y+b,3,3,'#e89f52')}
   }
   for(let j=Y;j<Y+size;j+=4){
     const a=7090+120*Math.sin(j/177);
     rect(a-48,j,96,5,'#adad78');rect(a-39,j,78,5,'#476f6b');rect(a-30,j,55,5,'#5a8980')
   }
 }
 if(X>=6400&&Y>=-800&&Y<800){
   for(let i=0;i<6;i++){
     const y=68+i*37;
     line(7940,y,8900,y,'#534d43',23);
     for(let j=7950;j<8890;j+=12)rect(j,y-13,6,27,'#70604f');
     for(let d of [-6,6]){line(7940,y+d,8900,y+d,'#b1a68a',3);line(8900,y+d,9060,68+d,'#413932',4)}
   }
   rect(9060,56,550,24,'#635748')
 }
 if(X>=6400&&Y>=800){
   for(let i=0;i<34;i++)bush(X+rand(i,X)*size,Y+rand(i,Y)*size,21);
   rect(7912,2005,1058,91,'#afa88a');rect(7920,2012,1040,77,'#356870');
   for(let i=0;i<145;i++)rect(7927+rand(i,77)*1000,2014+rand(i,45)*71,11+rand(i,2)*16,1,'#80acaa');
   for(let i=0;i<9;i++){
     const x=7930+i*119;
     rect(x,2005,10,41,'#b2925e');rect(x,2044,11,3,'#624d36');
     if(i===3||i===6)continue;
     const len=23+rand(i,1)*13;
     oval(x+46,2031,len+2,12,'#203e43');oval(x+46,2028,len,11,i%2?'#dddabb':'#c68a54');
     rect(x+35,2021,23,14,'#41555b');rect(x+37,2022,13,12,i%3?'#ded3ab':'#6f9b98')
   }
   for(let x=7020;x<7580;x+=98)for(let y=1220;y<1450;y+=105){
     poly([[x-29,y+34],[x-15,y-24],[x+21,y-32],[x+32,y+28]],'#d1b077');poly([[x-28,y+34],[x,y-22],[x+30,y+29]],'#855b39')
   }
 }
}
function vehicles(g,c,s,l,w,still){
 const t=still?0:s.time,{line,oval,rect,poly}=tools(g),m=MC.models[c.type],k=c.color;
 const job=s.work?.car===c.id?s.work:null,open=job?.wait>0||c.phase==='wait';
 const dark='#263336',pale='#dfd8bc',steel='#82938e',load='#a66f42';
 if(m.tail){
   g.save();g.translate(-l-4,0);g.rotate((c.tailAngle??c.angle)-c.angle);
   const L=m.tail;rect(-L,7,L,7,dark);rect(-L-1,-w+6,L+7,2*w,'#101a1d88');
   rect(-L-4,-w,L,2*w,dark);rect(-L-1,-w+3,L-6,2*w-6,k);
   for(const a of [-1,1]){rect(-L+10,a*w-3,17,6,'#171918');rect(-L-5,a*(w-6)-2,4,5,'#d44331')}
   if(c.type===21){
     rect(-L+3,-w+5,L-14,2*w-10,pale);rect(-L+21,-9,20,18,steel);
     for(let i=0;i<6;i++)rect(-11+3*i,-w,2,w*2,i%2?'#454a43':'#777768');
     if(open)rect(-L+9,w-3,28,9,'#cae1d7')
   }else{
     rect(-L,-w+1,L-8,w*2-2,load);
     for(let i=0;i<3;i++)for(let j=0;j<2;j++){
       const x=-L+i*22+11,y=j*16-8;
       oval(x,y,10,8,'#e3b553');oval(x,y,7,6,'#c28b3a');rect(x-2,y-7,2,14,'#7b4e2c')
     }
   }
   g.restore()
 }
 if(Math.floor(t*3)%2&&(c.blink||open)){
   for(let side of [-1,1])if(open||side===c.blink)for(let x of [-l,l])oval(x,side*(w-5),4,3,'#ffc443')
 }
 if(c.type<21)return;
 if(c.type===24&&c.speed>25){oval(4,Math.sin(c.angle-(c.course??c.angle))*8,7,6,'#475360');oval(6,0,5,5,'#d3d0a9')}
 if(c.type===30&&c.speed>20)for(const j of [-1,1])rect(-l-48,j*16-6,48,11,'#30332e63');
 if(c.type===21){
   rect(-l+3,-w+5,l*1.5,w*2-10,pale);
   for(let n=-32;n<15;n+=25){rect(n,-10,18,20,steel);for(let i=0;i<4;i++)rect(n+2+i*4,-8,2,16,dark)}
   if(open)rect(10,w-3,28,10,'#cae1d7')
 }else if(c.type===22||c.type===23){
   const tilt=job?.wait||Math.max(0,1.25-(s.time-(c.finishAction??-3)));
   rect(-l-tilt*7,-w+2,l+17+tilt*7,w*2-4,dark);
   for(let i=0;i<7;i++)rect(-l-tilt*7+3+i*9,-w+5,7,w*2-10,steel);
   if(c.type===22){
     rect(13,-w,6,2*w,'#feb537');
     if(job?.part||tilt>0){
       const x=-47-(job.part?0:(2.2-tilt)*21);rect(x,-14,54,28,'#9d3b32');rect(x+12,-11,31,22,dark);rect(x+18,-10,17,20,pale);rect(x,-1,54,3,'#f5be43')
     }
   }else for(let j=0;j<54;j++)oval(-43+rand(j,7)*49-tilt*10,rand(j,6)*22-11,5,5,j%2?'#85674b':'#ba9565')
 }else if(c.type===24){rect(-23,-9,14,18,dark);rect(-22,-7,12,14,'#e59a44');rect(-21,-5,8,2,pale)}
 else if(c.type===25||c.type===32){
   for(let x of [-17,5])rect(x,-w,4,2*w,dark);
   rect(-20,-10,32,20,c.type===25?pale:dark);
   if(c.type===32){rect(-14,-7,19,14,'#efbd52');for(let i=-6;i<=6;i+=4)rect(-11,i,12,2,dark)}
   if(open)rect(-31,w,24,6,k)
 }else if(c.type===26){
   rect(-l+2,-w-3,5,2*w+6,dark);for(let j of [-5,2])rect(-l+7,j,2*l-12,3,pale)
 }else if(c.type===27||c.type===31){
   rect(-l+3,-w+3,l+13,w*2-6,pale);
   rect(-l+12,-11,18,22,steel);rect(-l+15,-8,11,16,'#39505b');
   const a=open||c.speed<1&&!c.traffic?25:4;
   for(let i=0;i<8;i++)rect(-l+3+i*6,w-3,6,a,i%2?pale:c.type===31?'#cd6558':'#548476');
   if(c.type===31){poly([[-10,-7],[6,-7],[-2,12]],'#b97c36');oval(-2,-9,9,9,'#ec8182')}
 }else if(c.type===28){
   for(const side of [-1,1]){rect(-l,side*w-4,24,9,'#272826');for(let i=0;i<5;i++)rect(-l+i*5,side*w-4,2,9,'#4a4c44')}
   rect(-19,-14,21,28,'#dcd8a8');rect(1,-7,26,14,k)
 }else if(c.type===29){
   oval(-17,0,31,18,'#dedbbe');
   for(let i=-1;i<2;i++)line(-39+i*12,-11,-18+i*12,12,'#bc5538',5+3*Math.cos(t*4+i));
   oval(-44,0,6,11,dark)
 }else if(c.type===30){
   for(let side of [-1,1]){const x=29,y=side*20;oval(x,y,13,13,dark);for(let i=0;i<8;i++){const a=t*9+i*pi/4;line(x,y,x+13*Math.cos(a),y+13*Math.sin(a),steel)}}
   rect(-l+4,-11,32,22,steel)
 }
}
function activity(g,view,game,t){
 const s=game.s,{line,oval,rect,poly,bush}=tools(g),T=MC.Transit,hour=T.clock(s);
 const label=(x,y,name,color='#ffe2a6')=>{
   g.save();g.font='bold 14px sans-serif';g.textAlign='center';const w=g.measureText(name).width+18;
   rect(x-w/2,y-16,w,23,'#152329ec');rect(x-w/2,y-16,3,23,color);g.fillStyle=color;g.fillText(name,x,y);g.restore()
 };
 function visitor(x,y,coat,i=0){
   oval(x+3,y+4,9,7,'#16191870');oval(x,y,10,6,coat);oval(x,y-2,5,5,i%2?'#8a573c':'#d7a779');oval(x,y-4,4,3,'#493929')
 }
 for(const p of MC.Region.places){
   const {x,y}=p.door;if(!view.visible(x,y,240))continue;
   rect(x-28,y-33,56,12,'#754831');rect(x-24,y-25,48,5,'#e7ce97');oval(x,y,13,13,'#182522');
   label(x,y+5,MC.distance(s.player,p.door)<134?'F · '+p.name:'F')
 }
 if(view.visible(2900,-730,650)){
   const phase=T.clock(s);
   if(phase>=1192&&phase<1395){
     const clean=MC.clamp((phase-1340)/55,0,1);
     for(let i=0;i<70;i++){
       const x=2370+rand(i,93)*760,y=-754+rand(i,12)*44;
       if(x>2370+clean*760&&!s.work?.swept?.some(p=>MC.distance(p,{x,y})<45))rect(x,y,6,4,i%2?'#ded8bc':'#c79b64')
     }
     if(clean>0){
       const x=2370+clean*760;
       rect(x-33,-751,65,35,'#bd7034');rect(x+8,-749,19,31,'#45585a');
       for(let i=0;i<2;i++)oval(x+33,-756+i*39,13,13,'#353938')
     }
   }
 }
 if(view.visible(300,-2640,370)){
   for(const j of [-1,1])for(let i=0;i<11;i++){
     const y=-2720+i*19,x=400+L.offset(true,400,y)+j*56;
     rect(x-6,y,14,18,'#464941');rect(x-5,y,10,4,'#d6cfb4')
   }
 }
 if(view.visible(4820,-3400,1260)){
   const x=3730+(t*78)%2250,y=-3490+(x-3740)*.047;
   for(const offset of [17,0]){
     const c=offset?'#151a1e68':'#d6ded4';poly([[x-60,y+offset-4],[x-15,y+offset-4],[x-27,y+offset-64],[x+11,y+offset-11],[x+51,y+offset],[x+11,y+offset+11],[x-27,y+offset+64],[x-15,y+offset+4],[x-60,y+offset+4]],c);oval(x,y+offset,60,10,c)
   }
   oval(x+38,y,6,8,'#315363');rect(x-50,y-17,11,34,'#a74933');for(let k=0;k<9;k++)rect(x-22+k*6,y-8,3,3,'#384f54');
   const arrival=(hour%30)/30;
   for(let i=0;i<12;i++){
     const u=MC.clamp((arrival-i*.024)*1.6,0,1);
     if(u>0&&u<1)visitor(4900+(i*29-177)*u,-3034+u*77+Math.sin(t+i)*8,'#617777',i)
   }
 }
 if(view.visible(8610,65,1120)){
   const closed=t%42<7;
   for(let i=0;i<10;i++){
     const x=8880+(t%42)*175-i*133;
     if(x<7900||x>9650)continue;
     rect(x,47,128,46,'#252829');rect(x+3,50,121,37,['#b95b43','#8f8c68','#617e7b'][i%3]);
     for(let j=0;j<13;j++)rect(x+6+j*9,52,4,33,'#29323564')
   }
   for(const k of [-1,1]){
     const y=68+k*64;rect(8989,y-5,12,12,'#282b28');
     for(let i=0;i<13;i++)rect(8990+11*i,y,11,6,closed?(i%2?'#b23e2c':'#f9e4cb'):'#cfbc8c48');
     oval(8998,y,6,6,closed?'#ff5935':'#91ce80')
   }
   rect(8220,76,368,16,'#a6692d');rect(8218,79,370,4,'#e6bb57');
   const a=8400+Math.sin(t*.35)*162;rect(a,62,43,48,'#453b2b');rect(a+4,64,34,36,'#d19637')
 }
 if(view.visible(8500,2175,1150)){
   const x=7984+(t*23)%912,y=2067;
   for(let j=0;j<5;j++)line(x-36,y,x-119-j*7,y+(j-2)*9,'#c3e0d655',2);
   oval(x,y,56,14,'#e7dfcb');rect(x-37,y-9,64,18,'#334c51');rect(x-28,y-7,39,13,'#e9d9a7');
   oval(8850,2464,229,94,'#bda467');oval(8850,2464,214,84,'#758657');bush(8840,2424,35);bush(8920,2411,23)
 }
 if(view.visible(2150,-2480,480)&&(s.work?.snow||s.weather===6)){
   for(let i=0;i<12;i++)oval(2090+i*17,-2480+5*Math.sin(i),17,12,'#d7e7eb');
   label(2190,-2518,'Schnee · via Talroute')
 }
 for(const c of s.cars){
   if(!c.active||c.phase!=='wait'&&c.pull!=='wait'||!view.visible(c.x,c.y,150))continue;
   const p=Math.min(1,Math.max(0,(c.wait??c.pause)/5)),d=Math.sin(p*pi);
   const bus=[3,7,17,20,25,32].includes(c.type),n=bus?3:1;
   for(let i=0;i<n;i++){
     const x=c.x+Math.cos(c.angle)*((i-1)*18)-Math.sin(c.angle)*(32+d*57),y=c.y+Math.sin(c.angle)*((i-1)*18)+Math.cos(c.angle)*(32+d*57);
     visitor(x,y,bus?'#d8a456':'#618898',i);
     if(!bus)for(let j=0;j<2;j++){rect(x+6+j*10,y-3,9,10,'#c08a53');rect(x+7+j*10,y-3,7,3,'#f1cc96')}
   }
 }
 for(const e of T.schedule){
   if(!view.visible(e.x,e.y,560)||T.event(s,e.area)!==e)continue;
   const {x,y,id,name}=e,u=(hour-e.at)/e.len;
   label(x,y-62,name+'  ·  '+T.time(s));
   if(id===0)for(let i=0;i<1+u*5;i++){
     rect(x-125+i*49,y-36,45,24,'#593f2f');
     for(let j=0;j<6;j++)rect(x-125+i*49+j*7,y-39,7,17,j%2?'#bf634a':'#ece0b1')
   }
   if(id===1||id>=8)for(let i=0;i<15;i++)visitor(x+Math.sin(i*4)*52+u*(i%2?112:-112),y+Math.cos(i)*23-u*77,i%3?'#c28f4d':'#78696f',i);
   if(id===10)for(let j=0;j<6;j++)rect(x-56+18*j,y+11,11,8,j%2?'#62b4ce':'#eab948');
   if(id===11){
     for(let j=-5;j<=5;j++){const a=x+j*32,b=y-41+Math.cos(j*.64)*10;
       line(a-16,b-3,a+16,b+2,'#40372d',2);rect(a,b,13,14,['#ec7652','#57bda5','#fece69'][(j+6)%3])}
     for(const j of [-1,1]){rect(x+141*j,y-18,24,36,'#1d2530');oval(x+12+141*j,y,8,8,'#c28169')}
   }
   if(id===12)for(let j=-2;j<=2;j++){rect(x+j*44,y-14,3,27,'#714832');rect(x+j*44-17,y-28,37,19,'#ffe5ac');rect(x+j*44-10,y-19,23,3,'#463b30')}
   if(id===13||id===14)for(let j=-2;j<=2;j++){rect(x+j*32,y-12,29,21,id===13?'#9f674d':'#618b89');rect(x+j*32+11,y-12,6,21,'#e7be74')}
   if(id===2||id===4){
     rect(x-36,y-13,70,30,'#973f35');rect(x-18,y-11,34,26,'#3d5253');
     for(let i=0;i<4;i++)rect(x-47+i*22,y+22,19,17,'#bd8d51');
     if(id===2&&u>.52){rect(x+42,y-20,97,40,'#d69a3d');rect(x+50,y-15,55,30,'#56686a')}
   }
   if(id===3)for(let i=0;i<8;i++){oval(x+i*22,y,9,8,'#673d23');oval(x+i*22,y,6,5,'#ef8932');rect(x-5+i*22,y,10,2,'#f8dfac')}
   if(id===5)for(let i=0;i<5;i++){const a=x-278+u*602-i*86;rect(a,y,66,31,'#f2dfbe');rect(a+16,y+3,27,25,'#54686a');oval(a+33,y+16,7,7,'#ae554d')}
   if(id===6){visitor(x,y,'#bd7140');for(let i=0;i<5;i++)oval(x+Math.sin(i)*38,y-(i*13+t*28)%60,4,3,'#ffdb79')}
   if(id===7)for(let i=0;i<120;i++){const a=x-325+rand(i,2)*655,b=y-200+(rand(i,1)*420+t*395)%420;line(a,b,a-4,b+14,'#dcf5ff88')}
 }
 if(view.visible(2890,2160,360)){
   const a=MC.Altstadt.ferry(t);
   if(a.phase<7.5){
     for(let i=0;i<3;i++){
       const f=MC.clamp((a.phase-.65-i*.48)/4,0,1);if(f<=0||f>=1)continue;
       visitor(2840+f*65+i*11,2322-f*235,'#ce9c65',i)
     }
   }
   for(let i=0;i<12;i++)rect(2967,2050+14*i,5,8,'#e7cc8c')
 }
 if(view.visible(7100,-1410,420)){
   for(let x=6880;x<7070;x+=12){rect(x,-1468,10,116,'#8f6e4d55');rect(x,-1469,11,9,'#594c38');rect(x,-1357,11,9,'#594c38')}
 }
 if(view.visible(4810,1660,400)){
   const wet=view.wet>.45||T.event(s,'Seebad Ost');
   for(let i=0;i<6;i++){
     const x=4630+i*57,y=1664;
     oval(x+5,y+6,wet?6:19,wet?6:15,'#19272065');
     oval(x,y,wet?5:19,wet?6:16,i%2?'#d59855':'#3f8580');
     if(!wet)for(let j=-1;j<=1;j++)line(x-14,y+9*j,x+14,y-9*j,'#efe2bf',3)
   }
 }
 for(const c of s.cars)if(c.active&&c.type===31&&c.speed<2&&view.visible(c.x,c.y,160)&&view.wet<.48&&hour>500&&hour<1170){
   for(let i=0;i<4;i++)visitor(c.x-22+i*19,c.y+51+Math.sin(t+i)*5,'#bf7652',i)
 }
 const w=s.work;
 if(w){
   if(w.swept)for(let i=1;i<w.swept.length;i++){
     const a=w.swept[i-1],b=w.swept[i];line(a.x,a.y,b.x,b.y,'#24323735',46)
   }
   const opts=MC.Work.options(s);
   for(const [i,q] of opts.entries()){
     const {x,y}=q;if(!view.visible(x,y,260))continue;
     if(!w.side&&w.id===4&&w.part%2===1){
       const n=q.label.startsWith('Duo')?2:6;
       for(let i=0;i<n;i++)visitor(x-40+i*21,y-78+6*Math.sin(t+i),'#46807c',i);
       for(let i=0;i<(n===2?4:2);i++)rect(x-29+i*18,y-61,14,11,i%2?'#a96849':'#474555')
     }
     if(!w.side&&w.id===3&&w.part<3){
       for(let i=0;i<3;i++){rect(x-48+i*27,y-90,24,22,'#af7a49');for(let j=0;j<4;j++)oval(x-42+i*27+(j%2)*10,y-84+(j>>1)*9,4,4,['#cc4830','#bdcc58','#9b2432'][i])}
     }
     if(!w.side&&w.id===0&&!w.part){
       rect(x-34,y-15,68,32,'#a24737');rect(x-16,y-12,34,25,i===2?'#934331':'#fff5dc');
       rect(x-31,y-3,62,4,'#eba242');if(!i)rect(x-31,y+4,62,4,'#eba242')
     }else if(!w.side&&w.id===1){
       rect(x-130,y+54,260,5,'#f0c657');rect(x-130,y-57,260,5,'#f0c657');
       for(let i=0;i<q.n;i++)visitor(x-94+i*17,y+78+8*Math.sin(i+t),'#bb8254',i);
       label(x,y-74,q.label+(q.n?' · '+q.n:''))
     }else{oval(x,y,26+2*Math.sin(t*3),23,'#f4cb654a');label(x,y-30,q.label)}
   }
 }
}
function terrain(g,s,X,Y,size){
 const {rect,oval,poly,line,bush}=tools(g),inside=(x,y,m=0)=>x>=X-m&&x<X+size+m&&y>=Y-m&&y<Y+size+m;
 const high=Y<0,park=X>=4000&&high,vines=high&&X<2000;
 if(X>=3200||high){
   rect(X,Y,size,size,park?'#687856':vines?'#8a8b5d':high?'#838475':'#9e967c');
   for(let j=0;j<2000;j++)rect(X+rand(j,X)*size,Y+rand(Y,j+14)*size,4+rand(j,Y)*11,2,j%2?'#1d302621':'#fff4c125')
 }
 landscape(g,s,X,Y,size);
 if(high&&Y>=-2400&&X<2300){
   for(let j=0;j<26;j++)for(let n=0;n<21;n++){
     const x=26+n*38+X,y=Y+4+j*32-16*Math.sin(x*.012);
     if(!inside(x,y,12))continue;
     line(x,y,x+27,y-3,'#675636',6);line(x,y-3,x+25,y-6,'#516039',7);
     line(x,y-6,x+25,y-9,'#9c9e55',3)
   }
 }
 for(const b of s.buildings)if(inside(b.x,b.y,680)&&b.metro){
   const {x,y,w,h}=b;
   rect(x-24,y-28,w+48,h+56,'#756e58');rect(x-21,y-25,w+42,h+50,'#b4aa91');
   for(let k=x-18;k<x+w;k+=16)line(k,y+h,k,y+h+24,'#9a927e',1)
 }
 if(X>=4000&&X<6400&&Y>=-2400&&Y<0){
   for(let j=-2400;j<=-660;j+=3){
     const a=M.river(j);
     rect(a-94,j,188,4,'#b5ad90');rect(a-74,j,148,4,'#30585b');rect(a-64,j,128,4,'#437779');
     rect(a-58+rand(j,8)*97,j,19,1,'#96c5ab')
   }
 }
 for(let j=0;j<7200;j++){
   const x=rand(j,835)*M.width,y=rand(j,933)*(M.height-80)+M.minY;
   if(!inside(x,y,44)||y< -2400&&x<3200||x>7900&&x<9190&&y>8&&y<300||x>7840&&x<8990&&y>1980&&y<2160||y< -2400&&x>3200&&x<6400||x<3200&&y>=0||y<0&&x<1800&&j%3||x>4200&&y<0&&Math.abs(x-M.river(y))<105)continue;
   if(L.asphalt(s,x,y,49)||s.buildings.some(b=>x>b.x-35&&x<b.x+b.w+35&&y>b.y-36&&y<b.y+b.h+44))continue;
   bush(x,y,9+rand(x,y)*24)
 }
 if(Y===1600&&X>=3200){
   rect(X,2335,size,65,'#d4be85');rect(X,2362,size,38,'#376570');
   for(let j=0;j<75;j++)rect(X+rand(j,1)*size,2367+rand(j,2)*31,14,1,'#87afac');
   for(let j=0;j<3;j++){const x=X+114+j*255;rect(x,2320,45,80,'#694c35');for(let i=0;i<8;i++)rect(x+1,2321+i*10,43,8,'#a17952')}
 }
}
function details(g,s){
 const {rect,line,oval,bush}=tools(g);
 // Lakeside parasols, café tables and paving. The central path stays clear.
 for(let x=3260;x<6090;x+=68){
   for(const y of [2277,2325])rect(x,y,55,3,'#ccb88e');
   if(x%3)continue;
   oval(x,2294,18,18,'#513e3688');oval(x-3,2291,16,16,'#f2ddac');
   for(let k=0;k<6;k+=2){
     g.beginPath();g.moveTo(x-3,2291);g.arc(x-3,2291,16,k*pi/3,(k+1)*pi/3);g.fillStyle=x%5?'#ba5244':'#318b88';g.fill()
   }
   for(const m of [-1,1])oval(x+22*m,2290,5,5,'#805337')
 }
 for(const [x,y] of [[600,477],[1470,470],[3020,480],[638,1774]]){
   oval(x,y,58,27,'#b5a689');oval(x,y,54,24,'#63784e');
   for(const m of [-1,1])bush(x+m*31,y,17);
   for(let j=-1;j<=1;j++)rect(x-12,y+j*4,24,3,'#b78259')
 }
 for(const [x,y] of [[574,1214],[1742,982],[2260,1777],[2658,2078]]){
   rect(x,y,43,26,'#283b37');rect(x+2,y+2,39,19,'#486756');
   for(let k=5;k<40;k+=5)rect(x+k,y+3,2,17,'#77927b');
   for(const k of [3,31])rect(x+k,y+24,8,4,'#171d1f')
 }

 for(const y of [-2120,-1410,-1040,-660]){
   const a=M.river(y),h=y===-1040?43:56;
   for(let i=-123;i<125;i+=13)rect(a+i,y-h,12,h*2,'#846a4e');
   for(const k of [-1,1]){rect(a-125,y+k*h-3,250,6,'#463728');line(a-125,y+k*h-3,a+125,y+k*h-3,'#dbb47d')}
 }
 for(const [x,y] of [[145,607],[223,952],[534,109],[920,338],[1020,479],[1830,186],[2100,988],[1320,1244],[278,2047],[2824,2238],[1763,2040],[3258,443],[4521,1490]]){
   if(!L.asphalt(s,x,y,24))bush(x,y,25)
 }
 for(const [x,y] of [[3570,-660],[4370,1120],[6060,360]]){
   oval(x,y,87,87,'#454b4b');oval(x,y,27,27,'#aaa589');oval(x,y,23,23,'#545c42');bush(x-4,y-3,15);bush(x+9,y+8,10);
   for(let j=0;j<4;j++){
     g.save();g.translate(x,y);g.rotate(pi*j/2);
     g.strokeStyle='#d1c7ad';g.lineWidth=2;g.beginPath();g.arc(0,0,60,.21,1.26);g.stroke();
     line(58,12,49,20,'#d1c7ad');line(58,12,63,24,'#d1c7ad');g.restore()
   }
 }
 for(const [x,y] of [[3570,360],[4370,1880],[2800,-660],[2000,-660],[5200,1120],[1200,-1410],[6060,-1410]]){
   for(const side of [-1,1])for(let j=-48;j<55;j+=15){rect(x+j,y-98*side,8,21,'#d2c696');rect(x-98*side,y+j,21,8,'#d2c696')}
 }

}
function animate(g,view,game){
 const s=game.s,t=view.still?0:s.time,{rect,oval,line,poly,bush}=tools(g);
 if(s.oldTown)return;
 activity(g,view,game,t);
 for(const [x,y,w,line1,line2,col] of [
   [695,922,141,'MARTINS BURGER','2 FÜR 1 · OHNE BROT','#f5b958'],
   [1505,645,166,'PFOTENBANK','9 LEBEN · 1 KREDIT','#97e2d2'],
   [1540,2130,149,'NACHTWELLE','99.7   /   LIVE','#ff869e'],
   [7034,-310,135,'KROKETT & CO.','TROCKEN SEIT 1978','#eeaf68'],
   [7167,560,174,'NASSFUTTER AG','DIE DOSE MIT BISS','#f3ba71']
 ]){
   if(!view.visible(x,y,w))continue;
   g.save();g.translate(x,y);rect(-w/2,-24,w,48,'#10242b');
   for(let j=4;j<w-4;j+=8)for(const k of [-1,1])rect(j-w/2,k*20,4,2,(j/8+Math.floor(t*4))%3<1?col:'#6d5241');
   g.textAlign='center';g.fillStyle=col;g.font='bold 15px Impact';g.fillText(line1,0,-1);
   g.font='bold 10px Consolas';g.fillStyle='#ffedbf';g.fillText(line2,0,13);g.restore()
 }
 for(const p of MC.Region.places){
   const {x,y}=p.door;if(!view.visible(x,y,360))continue;
   if(view.night>.3)for(let j=-2;j<=2;j++)rect(x+28*j-6,y-42,15,6,'#ffc975')
 }
 for(const [x,y,w] of M.steps){
   if(!view.visible(x+w/2,y,w))continue;
   rect(x-16,y-20,w+32,40,'#252925');rect(x-14,y-15,w+28,30,'#b2a88b');
   for(let i=-12;i<w+15;i+=9){rect(x+i,y-15,2,30,'#655d4c');rect(x+i+2,y-14,1,28,'#d9d2ba')}
   for(const corner of [x-6,x+w+5])for(const side of [-1,1]){
     oval(corner,y+side*21,6,6,'#292c2b');oval(corner,y+side*21,4,4,'#f4d784')
   }
 }
 for(const [x,y,w,h] of M.covers){
   if(!view.visible(x+w/2,y+h/2,w))continue;
   g.save();g.translate(x,y);
   const vertical=h>w;
   if(vertical){g.translate(w,0);g.rotate(pi/2)}
   const W=vertical?h:w,H=vertical?w:h;
   rect(0,0,W,H,'#151c22a8');
   if(MC.Pursuit.covered(s,s.player)&&Math.abs(s.player.x-x)<w+10&&Math.abs(s.player.y-y)<h+10)g.globalAlpha=.34;
   rect(0,-15,W,H+30,'#292f2d');rect(4,-14,W-8,H+26,'#77756b');
   for(let i=3;i<W-5;i+=13)rect(i,-12,8,H+24,'#635544');
   for(const a of [13,H-18]){rect(0,a,W,6,'#252623');rect(0,a,W,2,'#c5bd9e')}
   for(const a of [1,W-8])for(let i=0;i<H;i+=19)rect(a,i,7,10,'#e2b460');
   g.restore()
 }
 if(view.visible(1020,-1330,1100)){
   g.save();g.translate(615,-1010);g.rotate(-.61);
   for(const k of [-1,1]){
     const y=k*22;
     line(0,y,1110,y,'#302f2d',5);line(0,y,1110,y,'#a1a097',2);
     for(let i=0;i<1100;i+=140)rect(i,y-8,6,16,'#34362e');
     const x=522+482*k*Math.cos(t*.22);
     rect(x,y-14,68,30,'#362429');rect(x+2,y-12,64,26,'#b7402b');
     for(let i=5;i<64;i+=13)rect(x+i,y-9,9,18,'#93ada8')
   }g.restore()
 }
 if(view.visible(1700,1430,560)||view.visible(2460,2150,450)){
   for(const [x,y] of [[1764,1416],[2620,2110]]){
     g.save();g.translate(x,y);g.rotate(-1.79+.38*Math.sin(t*.34));
     rect(-40,-10,207,21,'#433929');rect(-40,-9,207,17,'#c59440');
     for(let j=-38;j<152;j+=17)line(j,-9,j+15,8,'#70542a',3);
     rect(-42,-18,34,36,'#675644');oval(0,0,20,20,'#e2b860');rect(120+22*Math.cos(t),-9,12,19,'#363332');g.restore()
   }
 }
 if(view.visible(2320,1390,320)&&!MC.Life.shelter(s,s.player)){
   const n=MC.clamp((MC.distance(s.player,{x:2390,y:1410})-95)/130,0,1);
   rect(2341,1321,126,29,'#252524');
   for(let j=0;j<5*n;j++)rect(2341,1321+6*j,126,5,'#a0563c')
 }
 if(view.visible(830,970,380)){
   const phase=MC.Transit.clock(s);
   for(let i=0;i<6;i++){
     const x=619+i*69,y=987+4*Math.sin(i);
     rect(x,y,55,17,'#4c3424');rect(x,y,55,10,'#b48554');
     if(view.wet<.5&&phase>325+i*19&&phase<1150+i*8){
       for(let j=0;j<7;j++)rect(x+j*8,y-8,8,17,j%2?'#e4cd9c':i%2?'#37726c':'#a34e37')
     }
   }
 }
 if(view.visible(2850,2220,300)){
   const crossing=MC.Altstadt.ferry(t);
   rect(2888,2300,32,99,'#916846');
   for(let j=0;j<5;j++)line(2890,2311+j*16,2918,2311+j*16,'#594533',3);
   const y=2370+crossing.offset*225;
   oval(2800,y,75,32,'#163039');rect(2735,y-24,130,48,'#cdc1a8');rect(2758,y-14,90,28,'#416977');rect(2760,y-2,86,6,'#a3492c');
   if(crossing.open&&MC.distance(s.player,{x:2800,y:2300})>139){
     const leave=crossing.phase<4,u=leave?(crossing.phase-.75)/3.25:(7.25-crossing.phase)/3.25;
     const X=leave?2766:2829,Y=2360-193*u;
     rect(X-14,Y-25,29,51,'#182524');rect(X-12,Y-23,25,47,leave?'#ecdbad':'#9b5438');
     rect(X-9,Y-14,19,28,'#355462');rect(X-8,Y-9,16,16,leave?'#ecdbad':'#9b5438')
   }
 }
 if(view.visible(1560,2170,315)&&view.night>.27){
   g.save();g.globalAlpha=view.night*.62;
   for(let i=0;i<8;i++)for(let j=0;j<4;j++){
     const color=['#e4ba67','#9a5269','#5a9095'][Math.floor(i+j+t*2)%3];
     rect(1501+i*20,2152+j*17,17,15,color)
   }
   g.restore()
 }
 if(view.visible(4800,1450,430)){
   for(let j=0;j<4;j++){
     const x=4680+115*(1+Math.sin(t*.69+j*1.3)),y=1329+j*52;
     if(view.wet<.5){oval(x,y,6,5,'#f9dfad');line(x-15,y+1,x-5,y,'#bce7db',3)}
   }
 }
}
function chase(g,v,s){
 const {oval,line,rect}=tools(g),t=v.still?0:s.time;
 for(const q of s.departures||[]){
   g.save();g.globalAlpha=Math.min(1,q.life);g.translate(q.x,q.y);g.rotate(q.angle);rect(-30,-15,60,30,'#bfbfab');rect(-19,-13,33,26,'#39484f');rect(-6,-14,10,28,'#5286a5');g.restore()
 }
 for(const q of s.police)if(q.active&&(q.out||q.health<100)){
   for(let j=0;j<5;j++){const k=(t*1.2+j*.19)%1;oval(q.x+8*Math.sin(j)+14*k,q.y-7-47*k,5+9*k,6+8*k,q.out?'#2826249c':'#8d928faf')}
 }
 if(s.chopper?.fall)for(let j=0;j<4;j++)oval(s.chopper.x-6*j,s.chopper.y-7*j,12,10,j%2?'#e8a246':'#403c38');
 const a=s.reticle;
 if(a&&a.until>=s.time)for(const k of [-1,1])for(const m of [-1,1]){
   const x=a.x+k*a.r,y=a.y+m*a.r;
   line(x,y,x-8*k,y,'#ffde85',3);line(x,y,x,y-8*m,'#ffde85',3)
 }
}
MC.Architecture={vehicles,roof,terrain,details,animate,chase};
})();
