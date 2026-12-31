import {vitrinen,regalboeden as shelves} from './vitrinen.js'
// Eigene, freigestellte Auslagen für FEHLDRUCK. Koordinaten pro Druckmotiv
// 160 × 240. Wand, Auslage und Regalkante liegen in drei verschiedenen Tiefen.
// Der Stempelatlas teilt die Motive über alle Geschäfte derselben Branche.
const ink='#201f25', slate='#39424a', paper='#f7eed5', stone='#b3b2a0'
const ochre='#d69c4c', gold='#f2cc7d', red='#b44135', rose='#e68f79', moss='#69815c'
const spruce='#284e48', blue='#47758c', sky='#95b9bf', bark='#734834', rust='#af653a'
const palette=[red,ochre,blue,stone,spruce,paper,rust,sky,moss,rose]

function press(g,W,H){
 g.scale(W/160,H/240)
 g.lineJoin='round'
 function rect(c,x,y,w,h){
   g.fillStyle=c;g.fillRect(x,y,w,h)
 }
 function oval(c,x,y,w,h=w,tilt=0){
   g.beginPath();g.ellipse(x,y,w,h,tilt,0,Math.PI*2);g.fillStyle=c;g.fill()
 }
 function line(c,w,...points){
   path(points);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function poly(c,...points){
   path(points);g.closePath();g.fillStyle=c;g.fill()
 }
 function path(points){
   g.beginPath();g.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
 }
 function group(x,y,scale,paint,flip=false){
   g.save();g.translate(x,y);g.scale(flip?-scale:scale,scale);paint();g.restore()
 }
 return {rect,oval,line,poly,group}
}

function room(d,kind){
 const {rect,poly,line}=d
 const warm=kind==='wood'
 rect(warm?'#3f302b':'#263139',0,0,160,240)
 rect(warm?'#5d4336':'#3a4546',0,32,160,158)
 for(let x=7;x<160;x+=25){
   rect('#18141730',x,33,4,144)
   line('#f6d99416',1,x+4,33,x+4,177)
 }
 rect(ink,0,28,160,4)
 rect(warm?'#725540':'#6c6d62',0,190,160,50)
 for(let i=-3;i<=3;i++)line('#30273177',1,80+i*14,190,80+i*63,240)
 for(const y of [195,204,220])rect('#30273177',0,y,160,1)
 if(kind==='frost'){
   rect('#72979b',0,36,160,146)
   for(let y=40;y<180;y+=5)rect('#aec1b5',0,y,160,2)
   rect(slate,75,32,8,152)
 }
 for(const x of [36,124]){
   poly('#fff7c010',x-7,15,x+7,15,x+57,142,x-57,142)
   rect(ink,x-14,11,28,6)
   rect(gold,x-10,15,20,3);rect(paper,x-8,15,16,2)
 }
}

function label(d,x,y){
 d.rect(paper,x,y,12,7)
 d.rect(ink,x+2,y+2,7,1)
 d.rect(bark,x+2,y+4,5,1)
}

function bottle(d,x,y,h,c,cap){
 const {rect,poly}=d
 const w=h*.32
 poly(c,x-w*.48,y,x-w*.45,y-h*.68,x-w*.18,y-h*.8,x-w*.18,y-h,x+w*.18,y-h,
   x+w*.18,y-h*.8,x+w*.46,y-h*.68,x+w*.48,y)
 rect(cap,x-w*.23,y-h,w*.46,h*.1)
 rect(paper,x-w*.48,y-h*.53,w*.96,h*.36)
 rect(cap,x-w*.32,y-h*.44,w*.66,h*.13)
 rect('#ffffff4f',x-w*.32,y-h*.65,w*.14,h*.59)
}
function leaves(d,x,y,size,bloom=false,offset=0){
 const {rect,oval,line,poly}=d
 d.group(x,y,size,()=>{
   for(let j=-3;j<=3;j++){
     const u=j*7,v=-76+Math.abs(j)*8
     line(spruce,2,0,-16,u,v)
     oval(j%2?moss:spruce,u-5,v+10,5,13,-.86)
     oval(j%2?spruce:'#97a75f',u+6,v+19,4,12,.88)
     if(bloom){
       for(let n=0;n<5;n++){
         const t=n*1.257
         oval([gold,red,rose,paper][(j+3+offset)%4],u+5*Math.cos(t),v+2*Math.abs(j)+5*Math.sin(t),4)
       }
       oval(ochre,u,v+2*Math.abs(j),2.7)
     }
   }
   poly(rust,-17,-23,17,-23,12,0,-12,0)
   poly(bark,7,-21,17,-21,12,0,3,0)
   rect(ochre,-19,-26,38,6);rect(bark,-17,-21,34,2)
 })
}
function dial(d,x,y,r,light){
 const {oval,line}=d
 oval(ink,x,y,r+2);oval(gold,x,y,r);oval(bark,x,y,r*.94);oval(light?paper:slate,x,y,r*.89)
 const c=light?ink:paper
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6,u=Math.cos(a)*r,v=Math.sin(a)*r
   line(c,i%3===0?2:1,x+.68*u,y+.68*v,x+.84*u,y+.84*v)
 }
 line(c,Math.max(1,r*.07),x-.46*r,y-.29*r,x,y,x+.53*r,y-.48*r)
 line(red,1,x,y,x+.14*r,y+.58*r);oval(gold,x,y,Math.max(1,r*.065))
}
function pendant(d,x,y,c){
 const {rect,oval,poly}=d
 rect(ink,x-1,0,2,y);rect(c,x-5,y-19,10,9)
 poly(c,x-20,y,x-6,y-13,x+6,y-13,x+20,y)
 poly('#17131d44',x+3,y-13,x+6,y-13,x+20,y,x+8,y)
 oval(ink,x,y,21,4);oval(gold,x,y,18,3);oval(paper,x,y+2,6,3)
}

// Geteilte Böden bei Reihenware. Die Vorderkante wird als Körper gesetzt.
const shelfTypes=new Set(['food','pharmacy','bakery','optics','shoes','books','gifts','toys'])
function merchandise(d,kind,alt){
 const {rect,oval,line,poly,group}=d
 for(let row=0;row<shelves.length;row++){
   const y=shelves[row],v=row+alt*3
   const col=i=>palette[(i+v*3)%palette.length]
   rect('#1712178c',0,y+2,160,10)
   if(kind==='optics'){
     for(let i=0;i<3;i++){
       const x=31+i*49,cy=y-13-13*(i%2),frame=[ink,bark,red,slate][(i+v)%4]
       rect(stone,x-1,cy,2,y-cy);rect(paper,x-10,y-3,20,3)
       line(frame,2,x-21,cy-4,x-14,cy-6,x-4,cy-2,x+4,cy-2,x+14,cy-6,x+21,cy-4)
       for(const side of [-1,1]){
         const u=x+side*10
         oval(frame,u,cy,9.3,7.5,-side*.2)
         oval((v+i)%3===0?slate:'#c2d4cc',u,cy,7.3,5.9,-side*.2)
         line(paper,1.4,u-4,cy+2,u,cy-4)
       }
     }
   }else if(kind==='bakery'){
     for(let i=0;i<4;i++){
       const x=21+39*i
       if((v+i)%5===2){
         rect(paper,x-16,y-4,32,4)
         for(const j of [0,1,2]){
           oval(j%2===0?bark:rose,x,y-8-j*4,14,4)
           rect(j%2===0?gold:paper,x-14,y-8-j*4,28,2)
         }
         for(const dx of [-7,0,7])oval(paper,x+dx,y-19,4,5)
         oval(red,x,y-24,3)
       }else if((v+i)%5===1){
         for(let j=0;j<4;j++){
           const z=x-12+j*7
           oval(j%2===0?rust:ochre,z,y-22,5,21,-.22+j*.17)
           for(let k=0;k<3;k++)line(gold,1.2,z-2,y-30+k*7,z+3,y-35+k*7)
         }
         rect(bark,x-17,y-14,35,14)
         for(let j=0;j<3;j++)rect(ochre,x-17,y-14+5*j,35,2)
       }else{
         for(let j=0;j<3;j++){
           const cx=x+(j-1)*2,cy=y-10-13*(2-j)
           oval(bark,cx,cy,18,9)
           oval((v+i+j)%2?ochre:rust,cx,cy-1,17,7)
           for(const b of [-8,0,8])line(gold,2,cx+b-3,cy+2,cx+b+2,cy-7)
         }
       }
     }
   }else if(kind==='shoes'){
     for(let i=0;i<2;i++)group(42+76*i,y,1,()=>{
       const boot=(i+v)%2
       poly(ink,-29,-2,-30,-22,-12,-19,-4,-22,10,-13,27,-9,31,-3,29,0,-28,0)
       poly(boot?bark:col(i),-28,-5,-28,boot?-38:-22,-7,boot?-37:-17,6,-12,26,-8,28,-4)
       if(boot)line(ochre,2,-28,-32,-9,-32,-8,-27)
       else line(paper,2,-18,-13,-5,-7,6,-12)
       for(let j=0;j<4;j++)line(paper,1,-7+j*4,-14+j*1.5,-3+j*4,-18+j*1.5)
       rect(boot?gold:paper,-29,-4,58,3);rect(ink,-27,-2,15,2)
     },alt===1)
   }else if(kind==='books'||(kind==='toys'&&row===1)){
     for(let i=0;i<15;i++){
       const x=6+10*i,h=28+(i*13+v*7)%17
       rect(col(i),x,y-h,9.5,h)
       rect('#1a151a47',x,y-h,2,h)
       rect(paper,x+3,y-h+6,4,h*.42)
       rect(gold,x+2,y-5,6,2)
     }
     const x=5+30*((v+1)%5)
     rect(ink,x,y-44,31,44);rect(paper,x+1,y-43,28,43)
     rect(slate,x+3,y-40,24,3);rect(slate,x+4,y-35,18,1)
     if(v%2===0)mountain(d,x+2,y-31,27,27)
     else{
       rect(spruce,x+3,y-31,24,26);oval(rose,x+16,y-18,9)
       poly(ochre,x+4,y-8,x+12,y-25,x+22,y-8)
     }
   }else if(kind==='gifts'){
     for(let i=0;i<3;i++){
       const x=30+50*i
       switch((v+i)%4){
       case 0:
         rect(bark,x-23,y-38,46,38);mountain(d,x-21,y-36,42,34)
         break
       case 1:
         for(let j=0;j<2;j++){
           const u=x+19*j-10,r=j===0?11:9
           rect(col(i+j),u-4,y-3*r,8,r*2)
           oval(col(i+j),u,y-r,r,r)
           rect(gold,u-r,y-r*1.13,r*2,3);oval(paper,u,y-3*r,5,2)
         }
         break
       case 2:
         for(let j=0;j<6;j++){
           const u=x+12*(j%3)-12,t=y-8-14*Math.floor(j/3)
           oval(col(i+j),u,t,8,8)
           for(let n=0;n<3;n++)line('#f8e7bf88',1,u-6,t+n*3,u+5,t+n*3-6)
         }
         line('#c2b69e',2,x-7,y-15,x+9,y-43)
         line('#c2b69e',2,x+11,y-12,x-9,y-40)
         break
       case 3:
         rect(paper,x-16,y-41,32,41)
         rect(spruce,x-13,y-38,26,35)
         for(let j=0;j<6;j++)oval(gold,x+7*Math.cos(j*1.047),y-20+8*Math.sin(j*1.047),4,4)
         oval(red,x,y-20,5)
       }
     }
   }else if(kind==='toys'){
     for(let i=0;i<3;i++){
       const x=30+50*i
       if((i+v)%2){
         rect(col(i),x-19,y-30,38,30);rect(gold,x-3,y-30,6,30);rect(gold,x-19,y-21,38,4)
         for(const side of [-1,1])oval(rose,x+side*5,y-33,8,4,side*-.55)
       }else{
         oval(rust,x,y-13,14,13)
         for(const side of [-1,1]){
           oval(bark,x+side*12,y-37,6);oval(ochre,x+side*12,y-6,7,6)
         }
         oval(ochre,x,y-28,14,12)
         oval(gold,x,y-23,8,6);oval(ink,x,y-25,3,2)
         for(const side of [-1,1])oval(ink,x+side*6,y-31,1.8)
         rect(red,x-10,y-18,20,4)
       }
     }
   }else{
     const medicine=kind==='pharmacy'
     for(let i=0;i<10;i++){
       const j=Math.floor(i/2),x=4+i*15,h=23+(j*11+v*7)%20
       if((j+v)%2)bottle(d,x+7,y,h,medicine?bark:col(j),medicine?spruce:gold)
       else{
         rect(medicine?paper:col(j),x,y-h,14,h);rect('#16151936',x+10,y-h,4,h)
         rect(medicine?col(j):paper,x,y-h*.7,14,6)
         for(let k=0;k<3;k++)rect(slate,x+2,y-h+2+k*2,8-k,1)
         rect(medicine?col(j):gold,x+1,y-5,9,2)
       }
     }
   }
   for(const x of [12,108])label(d,x,y-7)
 }
}

function mannequin(d,alt,tailored=false,variant=0){
 const {rect,oval,line,poly}=d
 const fabrics=[[blue,'#2b404f'],[red,'#7b3329'],[spruce,'#203733'],
   [ochre,'#89552d'],[rose,'#9e4842'],[stone,'#676554']]
 const [coat,shade]=tailored?[slate,ink]:fabrics[variant*2+alt]
 // Kleiderbüste mit Schal, Überschlag, aufgesetzten Taschen und Gurt.
 oval(ink,78,221,43,4);rect(stone,76,106,4,115)
 rect(stone,50,218,56,4);rect(paper,69,37,18,29);oval(stone,78,37,9,3)
 rect(ochre,75,32,6,4);oval(gold,78,31,6,3)
 if(!alt){
   poly(ink,49,111,104,111,102,201,85,201,77,146,72,201,52,201)
   line(slate,2,56,128,59,196);line(slate,2,94,128,95,196)
 }
 const hem=alt?186:135
 poly(coat,70,47,43,57,24,121,38,126,53,87,55,99,40,hem,115,hem,
   100,98,102,84,119,126,132,121,112,57,86,47)
 poly(shade,44,62,28,119,37,123,53,87,54,101,46,hem,57,hem,61,96)
 poly(shade,105,63,97,90,97,112,105,hem,115,hem,100,98,102,84,119,126,122,124)
 poly(paper,61,50,77,96,94,50)
 poly(shade,58,50,49,67,60,67,56,72,77,101,93,73,89,68,101,65,94,50,77,90)
 line(alt?gold:sky,1.5,52,65,60,66,56,72,77,101,77,hem)
 if(alt){
   for(let i=0;i<4;i++){
     const x=59+12*i
     poly(shade,x,119,x-6,hem,x,hem)
   }
   rect(bark,54,99,47,6);rect(gold,72,98,12,8);rect(bark,74,100,8,4)
 }else for(let i=0;i<4;i++)oval(gold,72,103+i*8,2)
 if(tailored){
   poly(red,72,50,84,50,80,58,83,79,77,88,72,79,76,58)
   line(paper,2,90,75,99,75)
   return
 }
 const scarf=alt?spruce:ochre
 poly(scarf,66,42,86,46,91,56,74,65,71,96,60,91,68,59,63,51)
 line(paper,1,67,50,74,57,88,51)
 line(paper,2,62,86,71,89)
 line(ink,2,34,116,26,113);line(ink,2,116,116,129,112)
 // Handtasche auf dem Präsentationssockel.
 const bag=alt?ochre:red
 oval(ink,123,222,28,3)
 line(bag,4,111,196,116,182,124,179,131,184,134,196)
 poly(bag,103,194,141,194,145,221,99,221)
 poly(bark,104,194,140,194,136,203,109,203)
 rect(gold,119,200,6,6);label(d,105,212)
}
function restaurant(d,alt){
 const {rect,oval,poly,line}=d
 pendant(d,alt?57:102,56,alt?rust:spruce)
 const chair=alt?bark:spruce
 for(const side of [-1,1]){
   const x=80+side*56
   rect(chair,x-15,120,30,60)
   oval(chair,x,120,15,5)
   for(let i=-1;i<=1;i++)rect(ink,x+6*i-2,129,4,36)
   rect(rust,x-22,174,44,6)
   for(const k of [-1,1])line(ink,4,x+14*k,180,x+17*k,222)
 }
 rect(ink,76,140,8,82);oval(ink,80,220,32,5);rect(stone,77,154,2,63)
 const cloth=alt?'#d0b087':'#eee0be'
 rect(bark,25,139,110,7)
 poly(cloth,27,137,132,137,140,164,116,161,95,170,75,161,60,164,24,162)
 for(const x of [34,64,96,124])line('#ab5a4b88',5,x,138,x+2,161)
 rect('#ab5a4b88',28,152,107,4)
 if(alt){
   bottle(d,82,137,40,spruce,red)
   for(const x of [52,107]){
     oval(sky,x,116,7,10);oval('#763c35',x,120,6,5)
     rect(paper,x-1,125,2,12);rect(paper,x-6,135,12,2)
   }
 }else{
   leaves(d,80,137,.51,true)
   for(const x of [49,112]){
     oval(paper,x+9,129,6,5);oval(slate,x+9,129,4,3)
     oval(paper,x,135,14,2);oval(paper,x,128,10,7);rect(paper,x-10,122,20,5)
     oval(bark,x,123,9,2)
   }
 }
}
function jewellery(d,alt){
 const {rect,oval,poly,line}=d
 dial(d,80,75,40,alt)
 for(const x of [35,80,125]){
   const y=x===80?134:159
   const leather=x===80?ink:bark
   rect(stone,x-17,y+24,34,207-y)
   rect(paper,x-17,y+24,30,204-y)
   poly(leather,x-8,y-14,x+8,y-14,x+10,y+30,x-10,y+30)
   rect(ochre,x-7,y-11,14,3)
   for(let i=0;i<3;i++)rect(gold,x-7,y+21+3*i,14,1)
   dial(d,x,y+9,12,(x===80)!==!!alt)
   label(d,x-7,y+36)
 }
 rect(ochre,9,210,142,9);rect(bark,14,219,132,5)
 for(const x of [25,135]){
   line(gold,1,x,2,x,97)
   oval(gold,x,102,5,8);oval(paper,x,102,3,6)
 }
}
function salon(d,alt){
 const {rect,oval,line,poly}=d
 const c=alt?blue:'#89382c'
 rect(bark,18,42,95,103);oval(bark,65,52,47,23)
 rect(sky,23,49,85,91);oval(sky,65,52,42,18)
 poly('#cde1db',23,106,76,35,94,39,23,131)
 line('#fdf8de',3,30,130,97,43)
 for(const x of [18,114])for(let i=0;i<4;i++)oval(gold,x,54+i*22,3)
 rect(bark,4,141,152,8);rect(ochre,4,141,152,2)
 for(let i=0;i<3;i++)bottle(d,119+i*13,141,34-i*4,[spruce,paper,rust][i],ink)
 oval(ink,69,222,35,4);rect(slate,59,180,20,41);rect(stone,62,180,4,40)
 oval(stone,69,220,35,3)
 rect(ink,27,164,84,23);rect(c,30,164,78,20)
 rect(ink,33,105,72,64);rect(c,35,108,68,54)
 for(let i=0;i<6;i++)rect('#201c283d',43+i*10,108,3,52)
 rect(ink,64,98,10,9);rect(ink,46,80,46,20);rect(c,48,82,42,14)
 for(const x of [20,117]){
   rect(stone,x-3,149,6,29);rect(ink,x-9,144,18,9);rect(c,x-8,144,16,5)
 }
}
function mountain(d,x,y,w,h){
 const {rect,poly,oval}=d
 d.group(x,y,w/100,()=>{
   const b=h*100/w
   rect(paper,0,0,100,b)
   rect(blue,5,5,90,b-10)
   oval(gold,72,b*.27,9)
   poly(sky,5,b*.74,33,b*.23,42,b*.45,55,b*.3,95,b*.75,95,b-5,5,b-5)
   poly(paper,19,b*.48,33,b*.23,42,b*.45,31,b*.37,28,b*.45,26,b*.4)
   poly(spruce,5,b*.58,47,b*.75,95,b*.54,95,b-5,5,b-5)
   rect(moss,5,b*.8,90,b*.2-5)
 })
}
function desk(d,kind,alt){
 const {rect,oval,poly,group}=d
 const tech=kind==='tech',bank=kind==='bank'
 if(!tech&&alt){
   // Wartebereich neben dem Schalter.
   mountain(d,13,50,82,54)
   const seat=bank?red:spruce
   rect(ink,7,147,98,42);rect(seat,10,149,92,38)
   rect(ink,6,183,101,20);rect(seat,10,183,93,15)
   for(const x of [13,94])rect(slate,x,201,5,22)
   for(const x of [4,52,102]){
     rect(ink,x,172,6,24);rect(stone,x-1,171,8,4)
   }
   leaves(d,132,224,1.23)
   return
 }
 group(alt?160:0,0,1,()=>{
   if(!tech){
     mountain(d,12,44,55,72)
     rect(paper,76,61,40,55)
     rect(bank?red:spruce,79,64,34,13)
     for(let i=0;i<6;i++)rect(slate,80,82+i*4,30-i%3*4,1)
   }
   if(tech){
     rect(ink,16,44,127,69)
     mountain(d,19,47,121,63)
     oval(sky,79,111,1.2)
   }
   const counter=bank?0:13
   rect(bark,counter,161,160-2*counter,6)
   rect(tech?ink:stone,counter+4,167,152-2*counter,57)
   rect(tech?slate:paper,counter+4,167,147-2*counter,46)
   rect(tech?sky:bank?red:spruce,counter+4,173,147-2*counter,4)
   if(tech){
     rect(ink,27,126,54,32);rect(blue,30,129,48,26)
     poly(sky,30,154,38,144,53,150,78,133,78,155)
     rect(stone,24,158,60,3)
     for(let i=0;i<3;i++){
       const x=92+16*i
       rect(ink,x,134,13,27);rect([rose,sky,gold][i],x+1,136,11,22)
       rect(paper,x+3,139,7,3)
     }
     for(let i=0;i<4;i++){rect(ink,24+31*i,187,22,20);oval(stone,35+31*i,197,6)}
   }else{
     rect(slate,50,143,5,18);rect(ink,26,119,51,29)
     rect(slate,30,122,43,20);rect(ink,38,159,29,2)
     for(let i=0;i<3;i++)rect([sky,paper,rust][i],80,157-i*4,23,4)
     leaves(d,132,224,1.52)
   }
 },!!alt)
}
// Autogarage mit Wandbrett, Kanistern und Rädern.
function workshop(d,alt){
 const {rect,oval,poly,line}=d
 rect(ink,12,40,136,79)
 rect('#786245',15,43,130,72)
 for(let i=0;i<12;i++)for(let j=0;j<6;j++){
   rect('#493325',19+11*i,48+11*j,2,2)
 }
 if(alt){
   for(let i=0;i<6;i++){
     const x=30+i*20,y=59+i*3,r=10-.8*i
     oval(stone,x,y,r);oval(ink,x,y-4,r*.6)
     rect(stone,x-3,y,6,43-i*3);rect(paper,x-2,y,1,39-i*3)
     oval(stone,x,102,6);oval(ink,x,102,3)
   }
 }else{
   for(let i=0;i<7;i++){
     const x=26+i*18
     rect(stone,x-1,60,3,47)
     rect(i%2?ink:red,x-5,55,10,22+i)
     rect('#efe8d024',x-3,55,2,21)
   }
 }
 rect(slate,8,151,144,71)
 rect(ink,4,143,152,9)
 rect(ochre,4,143,152,2)
 for(let i=0;i<3;i++){
   rect(alt?red:blue,13,157+21*i,134,18)
   rect(stone,30,158+21*i,100,3)
 }
 for(let i=0;i<3;i++){
   const x=86+i*23,c=[ochre,blue,red][i]
   poly(c,x,143,x,127,x+6,119,x+18,119,x+18,143)
   rect(ink,x+13,116,6,4);rect(ink,x+5,123,8,4)
   rect(paper,x+3,130,13,9);rect(slate,x+3,132,10,3)
 }
 for(let i=0;i<2;i++){
   const x=i===0?43:113,y=alt&&i===1?198:187,r=y===198?26:37
   oval(ink,x,y,r)
   for(let j=0;j<24;j++){
     const t=j*Math.PI/12,u=Math.cos(t)*r,v=Math.sin(t)*r
     line(slate,1.4,x+.77*u,y+.77*v,x+u,y+v)
   }
   oval(stone,x,y,r*.69);oval(slate,x,y,r*.61)
   const n=alt?8:5
   for(let j=0;j<n;j++){
     const a=j*Math.PI*2/n
     line(paper,4,x,y,x+.61*r*Math.cos(a),y+.61*r*Math.sin(a))
   }
   oval(stone,x,y,7);oval(ink,x,y,3)
 }
}

// Geneigte Gemüsekisten. Die Holzleisten verdecken den unteren Teil der Ware.
function produce(d,alt){
 const {rect,oval,line,poly}=d
 for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   const x=7+75*i,y=87+57*j,k=(2*j+i+3*alt)%6
   rect(bark,x,y-29,71,49)
   for(let a=0;a<3;a++)for(let b=0;b<4;b++){
     const u=x+10+17*b+2*(a%2),v=y-23+13*a+2*(b%2)
     if(k===1){
       poly('#eb7f27',u-4,v-7,u+6,v-5,u,v+10)
       line(moss,3,u-3,v-12,u,v-6,u+4,v-14)
     }else if(k===2){
       for(let q=0;q<4;q++)oval(q%2?spruce:moss,u-4+q*3,v,4,10,q*.54-.8)
       oval('#99ad59',u,v,5,6)
     }else{
       const c=[red,null,null,ochre,'#8ca749','#8d4551'][k]
       oval(bark,u,v+1,9,8);oval(c,u,v,8,8)
       oval('#fff5bf86',u-3,v-4,2,1.3,-.7)
       if(k!==3)oval(spruce,u+3,v-7,4,2,-.5)
     }
   }
   for(const a of [0,1])rect(ochre,x,y+6+8*a,71,6)
   for(const b of [0,1])rect(rust,x+66*b,y-29,5,49)
   label(d,x+20+i*19,y+8)
 }
}
function takeaway(d,alt){
 const {rect,poly,line,oval}=d
 rect(ink,11,42,138,56)
 for(let i=0;i<3;i++){
   const x=14+i*46
   rect(red,x,45,41,9)
   for(let j=0;j<5;j++)rect(paper,x+1,60+6*j,31-j%2*7,1.4)
 }
 rect(slate,8,124,144,96);rect(stone,8,130,144,57)
 for(let i=0;i<7;i++)rect(i%2===0?spruce:red,11+i*20,147,18,24)
 rect(ink,9,186,142,8);rect(rust,10,194,140,30)
 rect(ochre,11,199,138,3)
 const x=alt?115:45
 rect(slate,x-29,85,58,84);rect(ink,x-24,90,48,73)
 line(stone,3,x,90,x,163)
 poly(rust,x-19,97,x+20,97,x+12,155,x-11,155)
 for(let i=0;i<12;i++)line(i%2?bark:ochre,2,x-16+i*.56,99+4*i,x+17-i*.56,103+4*i)
 for(const n of [0,1]){
   const u=(alt?32:93)+n*33
   oval(paper,u,156,19,13);oval(ochre,u,155,17,11);oval(gold,u,155,14,9)
   for(let i=0;i<5;i++)oval(n?red:spruce,u+10*Math.cos(i*1.25),155+6*Math.sin(i*1.25),2.8,2)
 }
 rect(paper,4,168,152,4);rect(ink,4,172,152,5)
}

function gallery(d,alt){
 const {rect,oval,line,poly}=d
 if(alt){
   rect(ink,19,49,121,94)
   mountain(d,22,52,115,88)
 }else{
   rect(ochre,26,41,106,123);rect(paper,29,44,100,117)
   rect(spruce,35,50,88,104)
   oval(rose,78,84,29)
   poly(ochre,35,154,35,126,87,86,123,111,123,154)
   poly(blue,35,154,35,144,93,104,123,98,123,154)
   line(ink,3,42,83,77,139,104,72)
 }
 const x=alt?42:114
 rect(paper,x-26,167,52,57)
 rect(stone,x+18,167,8,56)
 oval(bark,x,162,23,5);oval(rust,x,143,14,18)
 oval(ochre,x,127,9,13,.57);oval(gold,x+8,115,7)
 label(d,x-8,173)
}

function studio(d,alt){
 const {rect,oval,poly,line}=d
 if(alt){
   mountain(d,14,47,87,61);mountain(d,108,47,41,61)
   rect(slate,12,190,136,34)
   for(const x of [48,112]){
     rect(ink,x-27,158,54,32);rect(ink,x-12,152,24,10)
     rect(stone,x-21,154,9,5)
     oval(stone,x,174,16);oval(ink,x,174,14);oval(blue,x,174,8)
     oval(paper,x-4,170,3)
   }
 }else{
   for(const x of [40,119]){
     line(slate,4,x,63,x,216)
     for(const side of [-1,1])line(ink,3,x,171,x+side*24,223)
     poly(ink,x-28,59,x-20,47,x+19,47,x+28,61,x+27,106,x-28,106)
     rect(paper,x-24,57,48,46);rect(stone,x-22,61,44,37)
   }
   oval(ink,80,222,33,3);rect(bark,77,165,6,58)
   oval(red,80,164,25,8)
 }
}

function furniture(d,alt){
 const {rect,oval,poly}=d
 const cloth=alt?moss:rust
 mountain(d,46,43,90,68)
 rect(stone,23,84,3,137)
 oval(ink,24,221,18,3)
 poly(gold,4,94,12,54,37,54,46,94)
 rect(bark,55,201,6,23);rect(bark,136,201,6,23)
 rect(cloth,50,124,96,81);rect(bark,50,199,96,7)
 rect(alt?spruce:bark,56,129,84,54)
 rect(cloth,57,129,39,43);rect(cloth,99,129,40,43)
 rect(stone,53,173,87,3)
 rect(cloth,38,156,15,42);rect(cloth,142,156,15,42)
 poly(alt?gold:sky,102,158,128,141,140,165,115,176)
}

function stillLife(d,kind,alt,variant){
 if(shelfTypes.has(kind))merchandise(d,kind,alt)
 else if(kind==='fashion'||kind==='suits')mannequin(d,kind==='suits'?0:alt,kind==='suits'&&alt,variant)
 else if(kind==='kids'){
   d.group(alt?10:46,70,.69,()=>mannequin(d,alt))
   d.group(alt?97:5,130,.39,()=>merchandise(d,'toys',alt))
 }
 else if(kind==='studio')studio(d,alt)
 else if(kind==='furniture')furniture(d,alt)
 else if(kind==='watches')jewellery(d,alt)
 else if(kind==='cafe')restaurant(d,alt)
 else if(kind==='salon')salon(d,alt)
 else if(kind==='cars')workshop(d,alt)
 else if(kind==='produce')produce(d,alt)
 else if(kind==='pizza')takeaway(d,alt)
 else if(kind==='gallery')gallery(d,alt)
 else if(kind==='flowers'){
   const {rect}=d
   for(let i=0;i<2;i++){
     const x=alt===i?48:114,h=alt===i?100:44
     rect(bark,x-28,224-h,57,h)
     for(let j=0;j<h;j+=13)rect(ochre,x-27,224-h+j,55,2)
     leaves(d,x,224-h,1.14,true,2*i+alt)
   }
   leaves(d,alt?32:129,224,.88);leaves(d,78,224,1.16,true,3-alt)
 }else desk(d,kind,alt)
}

// Nur bei passender Nutzung ersetzen. Mehrere Geschäfte können sich
// dieselbe Gebäude-ID teilen.
const special={
 1441448:['fashion','suits'],       // Muralt
 1441531:['fashion','kids'],        // Regenbogen
 1441532:['gifts','toys'],          // Bübü
 1441524:['tech','studio'],         // Fotografica
 1441523:['gifts','furniture'],     // marti's
 1441548:['gifts','gallery']        // Artdirekt
}

export function display(s,kind,u,width,bottom,top,seed=0,accent=0x865b41){
 const height=top-bottom
 if(!(width>0&&height>0))return
 const match=special[s.id]
 if(match&&kind===match[0])kind=match[1]
 const {k,box,poster}=s,regular=shelfTypes.has(kind)
 const finish=['office','bank'].includes(kind)?'frost':
   ['cafe','bakery','books','gifts','flowers','produce','watches','furniture'].includes(kind)?'wood':'steel'
 const back=k.stamp('Auslage Raum '+finish,2/3,(g,W,H)=>room(press(g,W,H),finish),144)
 const count=Math.max(1,Math.round(width/Math.min(1.55,height*.68)))
 const w=width/count,h=Math.min(height,w*1.75)
 for(let i=0;i<count;i++){
   const x=u+w*(i+.5-count/2)
   poster(back,x,bottom+.5*height,.08,w,height)
   const alt=(seed+i)&1
   if(kind==='fashion'||kind==='suits'||kind==='kids'){
     const rail=k.stamp('Auslage Kleiderstange '+alt,2/3,(g,W,H)=>{
       const d=press(g,W,H)
       d.rect(stone,0,64,160,3)
       for(let j=0;j<6;j++)d.group(4+j*24,62,.49,()=>jacket(d,(j+alt*3)%8))
       g.globalCompositeOperation='source-atop';d.rect('#12162165',0,62,160,118)
     },144)
     poster(rail,x,bottom+.5*h,.11,w,h)
   }
   const variant=kind==='fashion'?(s.id+Math.floor((seed+i)/2))%3:0
   const stamp=k.stamp('Auslage '+kind+alt+'/'+variant,2/3,(g,W,H)=>stillLife(press(g,W,H),kind,alt,variant),240)
   poster(stamp,x,bottom+.5*h,.219,w,h)
   if(regular&&s.p&&!s.flach)vitrinen(s,kind,x,w,bottom,h,seed+i)
   if(regular&&i>0)box(u+w*(i-count/2),bottom+h*.39,.13,.024,h*.78,.072,accent)
 }
 const base=regular ? .15 : 1/15
 box(u,bottom+h*base*.5,.168,width,h*base,.18,0x393230,19)
 for(const y of regular?shelves:[224]){
   const level=bottom+h*(1-y/240),t=h*.017
   box(u,level-t*.5,.203,width,t,.255,accent)
   box(u,level-t*.86,.334,width,t*.28,.015,0xc5a773)
 }
}

// Ein einzelnes Kleidungsstück auf seinem Bügel. Dieselben Schnitte hängen
// innen hinter den Büsten und in eigenen, schräg gestellten Ebenen am Ständer.
const clothColours=[slate,'#253952',red,spruce,ochre,'#171923',stone,blue]
const hems=[212,229,191,216,197,227,195,220]
function jacket(d,index){
 const {poly,line,rect}=d,cloth=clothColours[index],hem=hems[index]
 line(stone,2,68,4,73,1,82,2,86,7,80,12,80,20)
 line(ochre,6,20,42,80,20,140,42)
 poly(cloth,55,28,65,22,96,22,106,29,139,41,146,49,157,168,135,170,
   120,98,128,hem,31,hem,38,98,26,170,4,168,15,48,21,41)
 poly('#0c122240',19,48,40,86,35,hem,51,hem,49,104,39,66)
 poly('#0c12224d',135,46,119,99,128,hem,106,hem,108,94,126,54)
 line('#fff1cb4f',2,17,48,53,33,80,82,106,33,139,44)
 poly(ink,58,28,99,28,80,79)
 poly(index%2?sky:paper,63,33,94,33,80,68)
 poly('#1b233480',54,30,54,46,61,48,57,53,80,80,103,53,99,48,107,46,106,30,80,70)
 line(ink,2,79,76,79,hem);line('#fff1cb75',1.4,82,79,82,hem)
 for(let y=83;y<hem-5;y+=21)rect(index%3===0?gold:ink,74,y,3,3)
 line(ink,2,38,139,62,132);line(ink,2,96,132,119,139)
 line(ink,2,6,158,26,160);line(ink,2,134,159,156,157)
 rect('#00000050',32,hem-5,95,5)
 if(index%2===0)label(d,89,63)
}

export function rack(s,u,y,v){
 const {k,p,box,a}=s,chrome=0xa8a8a0
 // Fussabdruck 1,20 × 0,54 m, Oberkante der Haken bei 1,55 m.
 for(const side of [-1,1]){
   const x=u+side*.553
   box(x,y+.109,v,.041,.042,.54,0x303236)
   k.cyl(...p(x,y+.808,v),.037,1.41,.037,chrome)
   for(const end of [-1,1]){
     const z=v+end*.225
     k.cyl(...p(x,y+.042,z),.084,.039,.084,0x202228,0,Math.PI/2,a)
     box(x,y+.081,z,.032,.065,.047,chrome)
   }
 }
 box(u,y+.16,v,1.1,.027,.026,0x222429)
 box(u,y+1.504,v,1.2,.034,.036,chrome)
 // Vorder- und Rückseite stehen parallel zum schrägen Kleiderbügel.
 const hue=Math.abs(Math.floor(u*7))%8
 for(let i=0;i<11;i++){
   const index=[0,5,1,6,7,5,0,1,5,3,2][(i+hue)%11]
   const stamp=k.stamp('Jacke '+index,.445,(g,W,H)=>jacket(press(g,W,H),index),180)
   const x=u+(i-5)*.086,turn=1.145,cos=Math.cos(turn),sin=Math.sin(turn)
   const offset=(w,h,z)=>p(x+cos*w+sin*z,y+h,v-sin*w+cos*z)
   const color=Number.parseInt(clothColours[index].slice(1),16)
   const h=(hems[index]-48)*1.14/240
   box(x,y+1.433,v,.01,.155,.012,chrome)
   k.box(...offset(0,1.361,0),.199,.092,.038,color,32,0,a+turn)
   // Die Ärmel und der Korpus haben Volumen, damit man beim Vorbeigehen
   // auch längs einer Jacke auf den Stoff blickt.
   k.box(...offset(0,1.33-.5*h,0),.26,h,.043,color,32,0,a+turn)
   for(const side of [-1,1]){
     k.box(...offset(.172*side,1.045,0),.054,.54,.055,color,32,0,a+turn)
     k.poster(stamp,...offset(0,.98,side*.029),.49,1.14,a+turn+(side===1?0:Math.PI))
   }
 }
}
