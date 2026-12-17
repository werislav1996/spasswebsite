// Martin City · shared room coordinates. Indoor movement never moves the outside player.
(function(MC){
'use strict';
const TAU=Math.PI*2;
const rooms={
 market:{name:'MARTINS BURGER',desk:'BESTELLEN',wall:'#84302b',floor:'#ae895f',accent:'#ffcf66',boxes:[[60,190,121,78],[460,190,121,78],[60,307,121,78],[460,307,121,78]]},
 noodle:{name:'NUDELBAR',desk:'KÜCHE',wall:'#325553',floor:'#75543d',accent:'#ffb268',boxes:[[60,190,121,78],[460,190,121,78],[60,307,121,78],[460,307,121,78]]},
 garage:{name:'LARAS GARAGE',desk:'WERKSTATT',wall:'#493e37',floor:'#626260',accent:'#edaf50',boxes:[[71,152,144,204],[459,141,117,61],[472,271,94,85],[65,69,138,44],[452,68,138,42]]},
 shop:{name:'KIOSK 24',desk:'KASSE',wall:'#3a5554',floor:'#8b897e',accent:'#f7bd55',boxes:[[50,68,149,53],[437,68,149,53],[85,177,116,56],[85,277,116,56],[439,177,116,56],[439,277,116,56],[52,362,74,36],[510,359,78,40]]},
 loft:{name:'MARTIN LOFTS',desk:'SCHREIBTISCH',wall:'#57463e',floor:'#8a6044',accent:'#efbc78',boxes:[[56,75,138,139],[447,86,119,60],[443,189,139,58],[465,290,92,47],[68,301,113,62],[552,349,41,43]]},
 club:{name:'DIANAS CLUB',desk:'BAR',wall:'#40263b',floor:'#393843',accent:'#ff9873',boxes:[[48,68,151,60],[442,68,151,60],[67,178,120,67],[452,178,120,67],[70,299,103,58],[472,283,95,89],[210,94,27,55],[403,94,27,55]]}
};
for(const [i,p] of (MC.Region?.places||[]).entries()){
 rooms[p.id]={name:p.name.toUpperCase(),desk:p.desk.toUpperCase(),
   wall:['#70432f','#375061','#485836','#474842','#386061'][i],
   floor:['#a47b51','#9daba7','#aa895c','#78796d','#7c908a'][i],accent:['#f7d7a6','#aaf4f3','#fed76a','#ffc171','#c1ebd0'][i],
   boxes:[[68,80,138,56],[447,80,133,56],[78,217,122,111],[452,217,122,111]]}
}
const hosts={
 market:['Mara','Der Kühlwagen ist da. Die Sauce fehlt.'],noodle:['Mei','Einmal scharf oder morgen noch einmal?'],
 shop:['Reto','Den Kassenbon kann man auch anziehen.'],club:['Diana','DJ-Pult links. Ausreden bitte draussen lassen.'],
 garage:['Lara','Bring den Wagen mit. Ich muss das Klappern selber hören.'],loft:['Ted','Die Schale steht links. Der Hunger ist überall.'],
 visit0:['Urs','Die Talroute bleibt frei.'],visit1:['Noa','Band B läuft wieder. Bitte keine Kartons aufgeben.'],
 visit2:['Rosa','Der Pfeffer ist frisch gemahlen.'],visit3:['Jan','Der Güterzug hat Vorfahrt.'],visit4:['Nina','Zum Bootsrennen geht es am Steg entlang.']
};
const venues=[
 ['office','Depotbuch','Silvia','Wollen Sie das Parkhaus oder nur den Schlüssel?','#397779','office'],
 ['fuel','Shop','Beat','Die Zapfsäule steht draussen. Hier gibt es Reiseapotheken.','#bd563c','pump'],
 ['hotel','Empfang','Liv','Zimmer neun ist besetzt. Ihr Frühstück ist noch warm.','#96534a','beds'],
 ['police','Fundbüro','Wachtmeisterin Kim','Die Quartierstreife steht links vor der Wache. Mit H gibst du ein kurzes Einsatzsignal.','#426484','cells'],
 ['shelter','Aufnahme','Dr. Noé','Zeig mir, wo der Gurt gedrückt hat.','#5a918d','beds'],
 ['factory','Abfüllung','Nuri','Die Sauce ist geheim. Den Schichtplan darfst du haben.','#497979','factory'],
 ['cats','Pfotenrat','Ted','Das Passwort lautet immer noch Miau.','#74548d','cat'],
 ['villa','Salon','Mila','Hinter dem Salon hat der Chef sein eigenes Zimmer.','#9d7247','salon'],
 ['tedRoom','Napf','Ted','Der Teppich ist jetzt offiziell mein Kratzbaum.','#74638c','cat'],
 ['depot','Disposition','Kuno','Nur trockene Ware. Nasse Geschäfte besorgt Ted.','#828347','storage'],
 ['taxi','Funk','Selma','Ohne Fahrer bleiben Flottentaxis auf dem Hof.','#bd8e33','office'],
 ['ally','Wareneingang','Enzo','Die neuen Kisten bitte oben stapeln.','#97623c','storage']
];
for(const [id,desk,name,line,wall,theme] of venues){
 hosts[id]=[name,line];
 rooms[id]={name:id==='tedRoom'?'TEDS ZIMMER':MC.Extra.rooms[id].toUpperCase(),desk:desk.toUpperCase(),
   wall,theme,floor:theme==='beds'?'#899797':theme==='cat'?'#936b51':'#646764',accent:'#ffda89',
   boxes:[[67,90,129,75],[443,90,129,75],[67,241,129,100],[443,241,129,100]]}
}
const counter=[237,105,166,45];
function enter(id,game){
 const config=rooms[id];
 if(!config)throw new Error('Unbekannter Ort '+id);
 return {id,x:320,y:339,angle:-Math.PI/2,step:0,speed:0,time:0,boxes:[counter,...config.boxes]}
}
function near(room){
 if(room.y>=373&&Math.abs(room.x-320)<=54)return 'exit';
 if(room.y>=150&&room.y<=202&&Math.abs(room.x-320)<=92)return 'counter';
 return null
}
function clear(r,x,y){
 return x>=43&&x<=597&&y>=80&&y<=400&&!r.boxes.some(([a,b,w,h])=>
   Math.hypot(Math.max(0,a-x,x-a-w),Math.max(0,b-y,y-b-h))<14)
}
function move(r,dt,input={}){
 const dx=input.moveX||0,dy=input.moveY||0,len=Math.hypot(dx,dy);
 r.time+=dt;
 if(len<.09){r.speed=0;return}
 const travel=Math.min(.15,dt)*(input.sprint?224:152)/Math.max(1,len);
 const steps=Math.max(1,Math.ceil(travel*len/8)),x=r.x,y=r.y;
 r.angle=Math.atan2(dy,dx);
 for(let j=0;j<steps;j++){
   const a=r.x+dx*travel/steps,b=r.y+dy*travel/steps;
   if(clear(r,a,r.y))r.x=a;
   if(clear(r,r.x,b))r.y=b
 }
 const d=Math.hypot(r.x-x,r.y-y);
 r.speed=d>0?1:0;r.step+=d*.083
}
let g;
const hash=n=>{const v=Math.sin(n*114.63+8)*4281;return v-Math.floor(v)};
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function line(x,y,u,v,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function text(str,x,y,c,size=12){
 g.font='bold '+size+'px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(str,x,y)
}
function light(x,y,r,c){
 const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,c);k.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,k)
}
function block(x,y,w,h,c){
 box(x+5,y+8,w,h,'#100e1280');box(x-2,y-2,w+4,h+6,'#1d2122');
 box(x,y,w,h,c);box(x+2,y+1,w-4,3,'#ffefd03e');box(x,y+h-6,w,6,'#0f0e154d')
}
function rug(x,y,w,h,c,trim){
 box(x,y,w,h,c);
 for(const j of [3,9]){
   const a=x+j,b=y+j;
   box(a,b,w-j*2,2,trim);box(a,b+h-2*j,w-j*2,2,trim);box(a,b,2,h-2*j,trim);box(a+w-2*j,b,2,h-2*j,trim)
 }
 for(let i=x+4;i<x+w-4;i+=4){box(i,y-3,2,3,trim);box(i,y+h,2,3,trim)}
}
function bottle(x,y,c){
 dot(x+2,y+2,4,'#090e1599');dot(x,y,4,c);dot(x-1,y-1,2,'#f4dbad')
}
function plant(x,y){
 dot(x+6,y+6,20,'#14181977');dot(x,y,15,'#a06343');
 for(let k=0;k<9;k++){const a=k*TAU/9;line(x,y,x+Math.cos(a)*20,y+Math.sin(a)*18,k%2?'#5e8658':'#365c43',8)}
 dot(x,y,8,'#81a75c')
}
function roomShell(r,c){
 const home=r.id==='loft',club=r.id==='club';
 box(14,14,612,422,'#0d1319');box(20,20,600,410,c.wall);
 box(28,67,584,348,c.floor);
 const w=home?96:32,h=home?13:32;
 g.save();g.beginPath();g.rect(28,67,584,348);g.clip();
 for(let row=0;row<348/h;row++)for(let i=-1;i<584/w;i++){
   const x=28+i*w+(home?row%3*31:0),y=67+row*h;
   box(x,y,w-1,h-1,(i+row)%2?'#0b152029':'#f8daa90b');
   if(home)line(x+13,y+3,x+77,y+4,'#f5c9802b');
   if(r.id==='garage'&&(row+i)%4===0)line(x+4,y+1,x+19,y+19,'#292d2f33')
 }
 for(let i=0;i<540;i++)box(28+hash(i)*583,65+hash(i+300)*348,1+hash(i+160)*3,1,'#1011182f');
 g.restore();
 box(28,67,584,8,'#0c0c1544');box(28,25,584,4,'#e8d7ba42');
 for(let x=29;x<611;x+=28)box(x,31,1,34,'#18171a5e');
 for(const x of [56,460]){
   block(x,32,124,26,club?'#33253d':'#233e48');
   for(let i=3;i<121;i+=20){
     box(x+i,34,17,20,club?'#683854':'#34515c');
     for(let j=0;j<3;j++)box(x+i+2+5*j,38+hash(i+5*j)*10,3,5,j%2?'#ae8753':'#788989')
   }
   box(x+1,56,122,2,'#c5b39b')
 }
 for(const x of [24,609])for(const y of [93,250,378]){
   box(x-4,y-3,15,25,'#262126');box(x,y,7,17,c.accent);light(x,y+7,63,c.accent+'59')
 }
 block(211,28,218,30,'#16212a');box(215,55,210,2,c.accent);
 text(c.name,320,43,c.accent,18);
 box(26,412,588,12,'#27282c');box(265,412,110,21,'#11151d');box(268,417,104,4,c.accent);
 for(let i=0;i<4;i++)box(270,421+i*3,100,1,'#a9875759');
 box(24,406,237,6,'#87725d');box(379,406,237,6,'#87725d')
}
// Indoor activities read the live inventory. Only explicit wardrobe input changes it.
const activities=[
 ['tv',507,133,'Fernseher'],['closet',121,310,'Kleiderschrank'],['shelf',507,297,'Sammlungsregal']
];
function nearby(r){
 return r.id==='loft'&&activities.find(([,x,y])=>Math.hypot(r.x-x,r.y-y)<76)
}
function action(r){
 const a=nearby(r);return a?a[3]:''
}
function interact(r,game){
 const a=nearby(r);if(!a)return false;
 const s=game.s;
 if(a[0]==='closet'){
   const colors=[...new Set(['#b68148',...s.assets.wardrobe])];
   const current=s.outfit||colors[0];
   if(colors.length>1){
     s.outfit=colors[(colors.indexOf(current)+1)%colors.length];
     game.save()
   }
 }
 r.activity={id:a[0],at:r.time};return true
}
function job(r,game,offer){
 if(r.id==='garage'){
   const v=MC.Extra.carAt(game);
   if(v)r.service={at:r.time,id:v.id,label:offer?.label||'Service'}
 }
}
function loftDetails(r,s){
 const a=s.assets;
 // Clothing rail, separate hangers, small standing mirror.
 block(68,301,113,62,'#734a39');box(75,307,96,46,'#312c2c');line(77,315,169,315,'#c3b495',3);
 const wardrobe=[...new Set(['#b68148',...a.wardrobe])];
 wardrobe.forEach((k,j)=>{
   const x=85+j*18;box(x,316,13,31,k);box(x-3,316,19,8,k);line(x+6,312,x+6,336,'#f9e2ab',1);
   if(k===(s.outfit||'#b68148'))box(x-1,349,15,3,'#f8c75d')
 });
 // Live gold-paw cabinet.
 block(465,290,92,47,'#594539');
 for(let i=0;i<8;i++){
   const x=480+(i%4)*20,y=304+Math.floor(i/4)*18,have=a.secrets.includes(i);
   dot(x,y,4,have?'#ffce61':'#352b2c');
   for(const j of [-1,0,1])dot(x+j*4,y-5+Math.abs(j),1.6,have?'#ffe795':'#352b2c')
 }
 for(const [key,x,y,title] of activities){
   const focus=nearby(r)?.[0]===key;
   const base=key==='tv'?y+21:y-25;
   const yy=Math.abs(r.x-x)<69&&Math.abs(r.y-base)<27?y+(key==='tv'?-43:45):base;
   if(focus)light(x,yy,39,'#f8bd6280');
   box(x-57,yy-9,114,18,'#131c21dc');text(title,x,yy+1,focus?'#ffcf77':'#eedebc',11)
 }
 if(!r.activity||r.time-r.activity.at>5.5)return;
 const id=r.activity.id;
 const title=activities.find(q=>q[0]===id)[3];
 const body=id==='tv'?(MC.Voices?.headline?.(s,1)||'Martin City meldet freie Fahrt am Hafen.'):
   id==='closet'?wardrobe.length===1?'Eine Jacke im Schrank. Am Kiosk gibt es weitere Farben.':
   'Jacke '+(wardrobe.indexOf(s.outfit)+1)+' von '+wardrobe.length+' angezogen.':
   a.secrets.length+'/8 Goldpfoten   ·   '+a.jumps.length+'/4 Sprünge   ·   '+a.cars.length+' eigene Wagen';
 const y=r.y<220?296:88;
 block(132,y,376,76,'#152329');text(title.toUpperCase(),320,y+16,'#f6c46d',13);
 const words=String(body).split(' ');let row='',n=0;
 for(const word of words){
   if((row+' '+word).length>46){text(row,320,y+35+n*15,'#efe4cd',13);n++;row=''}
   row+=(row?' ':'')+word
 }
 text(row,320,y+35+n*15,'#efe4cd',13)
}
function vehicleOnLift(r,game,t){
 const c=MC.Extra.carAt(game);
 if(!c){text('FREI',143,250,'#dfc782',15);return}
 const model=MC.models[c.type],age=r.service?.id===c.id?r.time-r.service.at:99;
 const active=age<2.8,lift=t&&active?Math.sin(Math.PI*age/2.8):0;
 const w=model.w*1.8,h=model.len*1.78,k=c.color;
 g.save();g.translate(143,251-lift*11);g.scale(1+lift*.1,1+lift*.1);
 for(const j of [-1,1])for(const i of [-1,1])box(j*(w/2-2)-5,h*i*.32-10,10,20,'#101418');
 block(-w/2,-h/2,w,h,k);
 const glass='#324751';
 box(-w*.44,-h*.29,w*.88,h*.52,glass);
 box(-w*.4,-h*.11,w*.8,h*.26,k);
 for(let i=0;i<3;i++)line(-w*.18+i*7,-h*.27,-w*.3+i*7,-h*.13,'#cddfdf88',2);
 if([2,5,7].includes(model.family??model.id))box(-w*.43,-h*.04,w*.86,h*.48,k);
 if(model.bike){dot(0,-5,9,'#20282b');box(-w*.65,-h*.23,w*1.3,5,'#191e21')}
 for(const j of [-1,1]){box(j*w*.31-4,-h*.49,8,5,'#fff4d9');box(j*w*.31-4,h*.44,8,6,'#d35b48')}
 for(const [i,edge] of ['front','right','rear','left'].entries()){
   const severity=c.dents?.[edge]||0;if(!severity)continue;
   g.save();g.rotate(i*Math.PI/2);g.translate(0,-(i%2?w:h)*.5);
   for(let j=0;j<4;j++)line(-10+j*5,1,-4+j*4,5+severity*10,'#352725',3);g.restore()
 }
 g.restore();
 if(active){
   const m=201+lift*8;
   person(m,217+lift*61,Math.PI,Math.sin(t*22)*4,'#498779','#573222','garage');
   if(t)for(let i=0;i<6;i++){const d=(t*3+i/6)%1;dot(m-16-d*13,212+lift*61-17*d,2-d,'#ffd47a')}
 }
 box(64,365,158,34,'#151921ed');
 text(active?r.service.label:model.name,143,375,'#f7d588',12);
 text(Math.round(c.health)+' %'+(c.tuned?'  ·  SPORT':''),143,390,'#e4e1d9',11)
}
function garage(t,r,game){
 for(const x of [71,202]){
   box(x,145,13,221,'#2b3030');
   for(let i=0;i<211;i+=15)line(x,148+i,x+13,156+i,'#e2ac4f',5)
 }
 block(92,151,102,205,'#41535b');
 for(const y of [185,304])for(const x of [86,183])block(x,y,17,28,'#d39c38');
 vehicleOnLift(r,game,t);
 for(let j=0;j<5;j++){dot(83+25*j,87,16,'#1d2227');dot(83+25*j,87,10,'#4e5759');dot(83+25*j,87,6,'#20282a')}
 block(455,69,131,40,'#40565c');
 for(let i=0;i<8;i++){const x=462+i*15;line(x,78,x+4,99,'#afb6ad',3);dot(x,78,4,'#d3d7c9');dot(x,78,2,'#415961')}
 block(459,141,117,61,'#8f3529');
 for(let i=0;i<4;i++){box(463,145+i*13,109,10,'#bb5038');box(501,146+i*13,37,2,'#dfccae')}
 block(472,271,94,85,'#3c4243');
 for(const x of [495,541])for(const y of [292,334]){
   dot(x,y,19,'#181d22');dot(x,y,16,x===495?'#ab5a3d':'#376278');dot(x-4,y-4,6,'#c7c8aa');dot(x-4,y-4,3,'#37454e')
 }
 text('01',299,285,'#eee1b566',58);text('SERVICE',299,321,'#eee1b594',14);
 for(const x of [228,404])for(let y=198;y<380;y+=28)box(x,y,3,16,'#f4cb615c');
 light(145,232,106,'#ffdf9b45');light(509,148,88,'#b8ecff3d');

}
function shop(t){
 const goods=['#cd6947','#edd18b','#718c69','#bf9b56','#407f86','#e8d7c1'];
 for(const x of [50,437]){
   block(x,68,149,53,'#334749');
   for(let i=0;i<3;i++){
     const a=x+4+i*48;
     box(a,71,44,42,'#526f70');
     for(let j=0;j<3;j++)for(let k=0;k<5;k++)box(a+2+8*k,74+j*13,6,9,goods[(i+j+k)%6]);
     box(a,71,44,43,'#c4feff3a');line(a+8,111,a+27,73,'#e5f8ef75',4)
   }
   light(x+73,117,96,'#b9f8ee4f')
 }
 for(const x of [85,439])for(const y of [177,277]){
   block(x,y,116,56,'#424845');
   for(let j=0;j<3;j++){
     for(let i=0;i<8;i++){
       const a=x+5+13.5*i,b=y+4+16*j;
       box(a,b,11,13,goods[(Math.floor(i/3)+j+y+x)%6]);box(a+1,b+4,9,4,'#f1e6ca88')
     }
     box(x+1,y+17+j*16,114,2,'#e5d4ae')
   }
 }
 for(const x of [52,510]){
   block(x,360,74,37,'#9a6744');
   for(let j=0;j<2;j++)for(let i=0;i<5;i++){
     const a=x+9+14*i,b=369+16*j;
     dot(a,b,6,x===52?'#c15432':'#90a742');dot(a-2,b-2,2,'#e6bd70')
   }
 }
 box(235,286,170,47,'#444745');box(239,290,162,39,'#91463c');
 text('24 / 7',320,309,'#fae1bb',25);
 light(320,85,92,'#9ccde53b')
}
function bowl(x,y,s){
 const full=s.time<s.assets.career.meal+120;
 dot(x+2,y+3,16,'#20191c88');dot(x,y,15,'#a93f31');dot(x,y,12,'#f4c18e');dot(x,y,10,full?'#80402e':'#704c48');
 if(full)for(let i=0;i<8;i++)dot(x+Math.cos(i*5)*6,y+Math.sin(i*5)*6,2.6,i%2?'#e68e63':'#c86443')
}
function loft(t,r,game){
 rug(417,161,179,199,'#804935','#bd8e67');rug(60,274,142,108,'#4f6867','#94a195');
 block(56,75,138,139,'#594439');box(61,79,128,127,'#e0caab');
 for(const x of [65,128]){box(x,83,56,31,'#c7b79d');box(x+2,85,52,25,'#efe0bc')}
 box(61,116,128,90,'#52716b');box(61,119,128,10,'#86a08e');
 for(let i=0;i<5;i++)box(68+i*25,130,2,76,'#648079');
 block(447,86,119,60,'#4c342d');box(457,90,97,44,'#15252f');box(461,94,89,35,'#3f6772');
 for(let i=0;i<10;i++)box(465+i*8,98,6,29,'#30565b');
 text('PIER 09',506,112,'#efcb83',13);light(504,127,58,'#8ee4ff4a');
 block(443,189,139,58,'#34565b');
 for(let i=0;i<3;i++)block(453+i*39,193,36,37,'#5a807f');
 box(447,231,130,10,'#32484e');box(449,191,9,45,'#456561');box(568,191,9,45,'#456561');
 plant(575,372);
 MC.Life.cat(g,{x:521,y:211,angle:.5,step:0},true);bowl(107,242,game.s);
 text('z',539,198-4*Math.sin(t*1.6),'#f1debb',12);
 light(178,108,140,'#f7bf7460')
}
function restaurant(t,r){
 const burger=r.id==='market',color=burger?'#b43531':'#305956';
 for(const x of [74,470]){
   block(x,73,99,54,'#222b2e');text(burger?'TED MENÜ':'RAMEN',x+49,89,'#f3ce87',13);
   for(let j=0;j<3;j++)line(x+12,101+j*7,x+84-j*6,101+j*7,'#e3d8aa',2)
 }
 for(const [x,y] of rooms[r.id].boxes){
   for(const j of [0,91])block(x+j,y,30,78,color);
   block(x+31,y+6,59,66,'#cda56c');dot(x+59,y+34,17,'#eee0bf');
   dot(x+59,y+34,12,burger?'#b16a2b':'#b24a33');
   for(let i=0;i<4;i++)line(x+51,y+29+i*3,x+67,y+30+i*3,'#edd072',1);
   if(!burger)for(let i=0;i<3;i++)dot(x+56+5*i,y+23-9*((t+i/3)%1),3,'#fff3df55');
   bottle(x+74,y+47,'#617d56')
 }
 person(170,228,Math.PI,0,'#34516a','#382c28');
 person(478,350,0,0,'#d8834b','#59382e');plant(393,352)
}
function club(t){
 // The centre stays clear for the dance floor and the route to the bar.
 person(242,380,-Math.PI/2+Math.sin(t*.75)*.3,0,'#19212b','#312822','guest');
 for(const j of [-1,1]){
   person(320+j*108,330+Math.sin(t*3+j)*12,-j*.9,5*Math.sin(t*4),'#71528a','#292935');
   person(320+j*178,219,j*Math.PI/2,0,'#426a71','#5c342d');
   person(320+j*112,168,Math.PI/2,0,'#c29169','#362726');
   g.save();g.globalAlpha=.13;g.fillStyle=j===1?'#ffad8c':'#b8dbff';
   g.beginPath();g.moveTo(320+j*98,118);g.lineTo(280+j*42+Math.sin(t*.8)*72,352);
   g.lineTo(358+j*42+Math.sin(t*.8)*72,352);g.fill();g.restore()
 }
 const floor=['#733747','#64425f','#414b61','#775559'];
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   box(215+i*35,195+35*j,33,33,floor[(i+j)%4]);
   box(215+i*35,195+35*j,33,33,'rgba(243,174,146,'+(.08+.08*Math.sin(t*2+i+j))+')')
 }
 for(const x of [48,442]){
   block(x,68,151,60,'#181924');
   for(let i=0;i<10;i++)for(let j=0;j<2;j++)bottle(x+11+i*14,87+j*24,['#a8a658','#ca934f','#597f7c'][i%3]);
   box(x+1,97,149,3,'#ba8159');box(x+1,118,149,3,'#ba8159')
 }
 for(const x of [67,452]){
   block(x,178,120,67,'#643045');box(x+7,184,106,14,'#8c4251');
   for(let j=0;j<3;j++)box(x+7+j*36,200,34,32,'#994758');
   box(x+10,237,100,4,'#dd8762')
 }
 for(const x of [210,403]){
   block(x,94,27,55,'#252333');for(const y of [108,132]){dot(x+13,y,11,'#11161b');dot(x+13,y,6+1.6*Math.sin(t*6),'#454b57')}
 }
 block(70,299,103,58,'#623939');box(77,306,89,40,'#336358');
 for(let j=0;j<6;j++)dot(104+j*6,325+j%2*5,3,['#f9cf72','#db8c68','#102218'][j%3]);
 line(78,309,158,339,'#d4aa78',2);
 block(472,283,95,89,'#222337');
 for(const x of [495,544]){dot(x,308,18,'#131924');dot(x,308,7,'#be6652')}
 for(let i=0;i<10;i++){const y=11+9*Math.cos(i+t*4);box(480+8*i,356-y,5,y,i%2?'#de8563':'#68b0a6')}
 for(const j of [-1,1]){
   person(320+j*81,248+12*Math.sin(t*2+j),j===1?Math.PI:0,Math.sin(t*5)*4,j===1?'#6d97aa':'#c49154','#382c2c');
   light(320+Math.cos(t)*95*j,264+Math.sin(t)*72*j,105,j===1?'#e89f7473':'#6fb4d988');
   light(320+200*j,130,126,'#f5738c63')
 }
}
function person(x,y,a,step,c,hair,role){
 g.save();g.translate(x,y);g.rotate(a);dot(3,4,16,'#08091273');
 for(const j of [-1,1]){
   const k=j*step;
   box(-10+k,j*6-4,13,7,'#202734');box(-6-k,j*13-4,14,7,c);dot(8-k,j*13,3,'#dba680')
 }
 box(-11,-12,22,24,'#1a1e23');box(-9,-10,18,20,c);box(-9,-9,4,18,'#ebd4aa77');
 dot(3,0,10,'#d79e71');dot(0,0,9,hair);
 if(role==='club')dot(-11,0,5,hair);
 if(role==='garage')for(let i of [-1,1])dot(-4,i*6,6,hair);
 box(-4,-7,7,2,'#e2b89065');g.restore()
}
function venue(t,r,game){
 const c=rooms[r.id],kind=c.theme;
 if(['salon','cat','beds'].includes(kind))rug(216,211,208,123,c.wall,c.accent);
 for(const [x,y,w,h] of c.boxes){
   block(x,y,w,h,c.wall);
   if(kind==='office'){
     box(x+9,y+9,w-18,h-18,'#1c3137');
     for(let i=0;i<9;i++)box(x+14+i*11,y+h-15-(i*21+y)%35,7,5+(i*21+y)%35,i%3?'#7bc8a6':'#f1b464');
     text(r.id==='taxi'?'FUNK  09':'MC  '+Math.round(game.s.cash),x+64,y+18,'#fff4ca',11)
   }else if(kind==='beds'){
     box(x+4,y+4,w-8,h-10,'#e9e1ce');box(x+45,y+6,76,h-14,c.wall);box(x+10,y+14,28,h-31,'#fff7e2');
     if(r.id==='shelter'){box(x+79,y+h/2-13,8,26,'#fff');box(x+70,y+h/2-4,26,8,'#fff')}
     else bottle(x+100,y+h*.5,'#c3a168')
   }else if(kind==='factory'||kind==='pump'){
     box(x+6,y+12,w-12,h-24,'#243537');
     for(let j=0;j<4;j++){
       const a=x+20+(25*j+(kind==='factory'?t*26:0))%95;
       box(a-8,y+h/2-13,17,27,'#bf573d');box(a-8,y+h/2-5,17,9,'#f8d992');box(a-8,y+h/2-15,17,3,'#ccc6ab')
     }
   }else if(kind==='cells'){
     box(x+6,y+6,w-12,h-12,'#263445');
     for(let j=0;j<7;j++)box(x+14+16*j,y+4,6,h-8,'#8c989b')
   }else if(r.id==='tedRoom'){
     const cx=x+w/2,cy=y+h/2;
     if(x<200&&y<200){
       const soft=game.s.assets.career.decisions[29]===1;
       if(soft){dot(cx,cy-3,32,'#422c45');dot(cx,cy-3,27,'#b05b77');dot(cx,cy-3,21,'#913e59')}
       else{box(cx-37,cy-31,74,55,'#e0a76c');box(cx-30,cy-26,60,44,'#85533a');box(cx-8,cy-31,16,7,'#ffda9a')}
       text(soft?'SAMT':'KARTON',cx,y+h-8,'#fff3cd',10)
     }else if(x<200){
       rug(x+8,y+8,w-16,h-16,'#47757b','#8cbbc0');
       bowl(cx-22,cy-5,game.s);dot(cx+20,cy-5,15,'#c8cec1');dot(cx+20,cy-5,11,'#4ba7be');
       text('FISCH & WASSER',cx,y+h-19,'#f7e6c1',10)
     }else if(y<200){
       dot(cx,cy,31,'#52374b');dot(cx,cy,26,'#eab06a');dot(cx,cy,20,'#52374b');dot(cx+Math.cos(t*2)*23,cy+Math.sin(t*2)*23,5,'#ec5842');
       dot(cx,cy,12,'#bc8899')
     }else{
       box(cx-46,cy-35,92,70,'#d2a06b');for(let i=-30;i<=30;i+=5)line(cx-41,cy+i,cx+40,cy+i,'#a16a4a',2);
       dot(cx-18,cy-8,22,'#67515a');dot(cx-18,cy-8,17,'#edae7d');line(cx-9,cy+1,cx+25,cy+19,'#f8eed1',2);dot(cx+25,cy+19,7,'#e56049')
     }
   }else if(kind==='cat'){
     dot(x+63,y+h/2,32,'#473746');dot(x+63,y+h/2,26,'#a37882');
     MC.Life.cat(g,{x:x+64,y:y+h/2,angle:x<200?0:Math.PI,step:t},!t,['#8997a5','#d8a377','#e6d7b4'][(x+y)%3]);
   }else if(kind==='salon'){
     block(x+4,y+6,w-8,h-10,'#38615b');for(let j=0;j<3;j++)block(x+10+j*37,y+14,34,h-28,'#64887e');
     plant(x+12,y+8)
   }else{
     for(let i=0;i<3;i++){const a=x+6+40*i;block(a,y+8,36,h-16,'#b78a56');box(a+14,y+8,7,h-16,'#edce97');text('07',a+19,y+31,'#35271f')}
   }
 }
 if(r.id==='villa')text('TED  ›',527,203,'#fff1bc',16);
 if(r.id==='cats'||r.id==='tedRoom')MC.Life.cat(g,{x:318,y:87,angle:Math.PI/2,step:t},!t)
}
function draw(canvas,r,game){
 const c=rooms[r.id],w=canvas.width,h=canvas.height;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,t=still?0:r.time;
 g=canvas.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);
 box(0,0,w,h,'#11191e');light(w/2,h/2,Math.max(w,h)*.68,c.accent+'27');
 // Leave the central exit and Martin clear of the HTML action buttons below.
 const cssH=canvas.clientHeight||h,px=h/cssH;
 const reserve=px*(w<h?155:cssH<546?92:112);
 const usable=Math.max(h*.64,h-reserve),z=Math.min(w/658,usable/456);
 const cy=Math.min(h*.5,usable-225*z);
 g.translate(w/2-320*z,cy-225*z);g.scale(z,z);
 roomShell(r,c);
 if(r.id.startsWith('visit')){
   const n=Number(r.id.slice(5));
   rug(242,229,157,87,c.wall,c.accent);
   for(const [x,y,w,h] of c.boxes){
     block(x,y,w,h,'#553d2b');
     if(n===0){box(x+6,y+5,w-12,h-10,'#342d29');for(let i=12;i<w-10;i+=15)dot(x+i,y+h*.62,7+Math.sin(i+t*7)*3,'#f29b48')}
     if((n===1||n===3)&&y>160){
       if(x<200){
         for(let j=0;j<4;j++){box(x+7,y+8+24*j,w-14,18,'#282f32');box(x+10,y+9+24*j,w-21,11,'#70777a')}
       }else{
         box(x+6,y+6,w-12,h-12,'#343d41');for(let j=0;j<6;j++){const a=x+26+j%3*31,b=y+26+46*(j>>1);box(a-11,b-9,22,26,j%2?'#b76240':'#d7a451');box(a-6,b-15,12,5,'#1b2428')}
       }
     }else if(n===1||n===3){box(x+4,y+5,w-8,h-11,'#1f302e');for(let k=0;k<3;k++)text((n===1?'MC ':'S ')+(31+k)+'   '+String((Math.floor(MC.Transit.clock(game.s)/60)+k+(x<200?0:3))%24).padStart(2,'0')+':25',x+w/2,y+12+k*14,c.accent,10)}
     if(n===2)for(let a=10;a<w-9;a+=16)for(let b=11;b<h-6;b+=15)dot(x+a,y+b,7,a%3?'#b74632':'#a4be53');
     if(n===4){box(x+5,y+5,w-10,h-10,'#315c63');for(let i=12;i<w-6;i+=26){dot(x+i,y+h/2,10,'#e2764e');dot(x+i,y+h/2,6,'#315c63')}}
   }
   plant(85,370);plant(552,363)
 }else if(c.theme)venue(t,r,game);
 else ({garage,shop,loft,club,market:restaurant,noodle:restaurant})[r.id](t,r,game);
 if(r.id!=='loft'&&r.id!=='cats'&&r.id!=='tedRoom')person(320+Math.sin(t*.8)*5,86,Math.PI/2+Math.sin(t*.7)*.13,0,
   {garage:'#508674',shop:'#435971',club:'#c24232'}[r.id]||c.accent,r.id==='garage'?'#653e2e':'#342420',r.id);
 const property=MC.Career.at(r.id),book=property&&game.s.assets.career.books[property.id];
 for(let i=0;i<(book?.staff||0);i++){
   const u=t*1.22+i*Math.PI,x=320+(i?1:-1)*(65+17*Math.sin(u));
   person(x,82,Math.PI/2+.17*Math.cos(u),4*Math.cos(u),c.wall,'#573930',r.id)
 }
 if(hosts[r.id]){box(263,62,114,14,'#14252b');text(hosts[r.id][0],320,69,c.accent,11)}
 block(...counter,r.id==='garage'?'#365563':'#734d38');
 box(240,109,160,25,r.id==='garage'?'#718284':'#b1835b');
 box(244,127,152,4,'#151a1d66');box(267,129,106,18,'#20232a');
 text(c.desk,320,138,c.accent,12);
 box(361,108,28,17,'#242d32');box(363,110,24,7,'#aad0a4');
 for(let i=0;i<5;i++)box(364+i*5,119,3,3,'#d6d2c2');
 if(r.id==='loft'){box(252,108,25,18,'#f6e7ce');line(259,112,272,112,'#806e62',2)}
 else if(r.id==='tedRoom'||r.id==='cats')bowl(266,114,game.s);
 else for(let i=0;i<3;i++)bottle(254+i*13,118,i===1?'#86a979':'#d7b369');
 const at=near(r),up=at==='counter',out=at==='exit',glow=3*Math.sin(t*3);
 box(273,384,94,22,out?'#e7bc72':'#10191edc');text('AUSGANG',320,396,out?'#151c24':'#f1e5c8',13);
 for(const dir of [-1,1]){
   const y=dir===-1?161+glow:376-glow,focused=dir===-1?up:out;
   for(const j of [-1,1])line(320+j*9,y,320,y+dir*6,focused?'#fff5cf':c.accent,3)
 }
 if(up)light(320,146,69,c.accent+'82');
 if(out)light(320,405,70,c.accent+'80');
 person(r.x,r.y,r.angle,still?0:r.speed*7*Math.sin(r.step),game.s.outfit||'#c98747','#553725');
 if(r.id==='loft')loftDetails(r,game.s);
 g.restore()
}
MC.Rooms={hosts,rooms,enter,move,draw,near,job,action,interact};
})(window.MC);
