/* Eigener Zeichensatz für die Titelgrafik. Das Vorspiel ist vom Spielstand getrennt. */
(function(SM){
  'use strict';
  const T=SM.Tour;
  const {box,glint,house,tower,dirigible}=T.icons;
  const ink='#142044',white='#fffbe4';
  const letters={
    S:['011111','110000','110000','011110','000011','000011','111110'],
    U:['110011','110011','110011','110011','110011','110011','011110'],
    P:['111110','110011','110011','111110','110000','110000','110000'],
    E:['111111','110000','110000','111110','110000','110000','111111'],
    R:['111110','110011','110011','111110','111100','110110','110011'],
    M:['1100011','1110111','1111111','1101011','1100011','1100011','1100011'],
    A:['011110','110011','110011','111111','110011','110011','110011'],
    T:['111111','111111','001100','001100','001100','001100','001100'],
    I:['1111','0110','0110','0110','0110','0110','1111'],
    N:['110011','111011','111011','111111','110111','110011','110011']
  };
  const colours=[
    ['#ff6650','#e6393d','#ab2145','#ffb989'],['#ffdf45','#ffad19','#dd5c26','#fff897'],
    ['#5de6fb','#1999f6','#3158c6','#cdfffa'],['#8bea64','#31c879','#107f70','#e3fd8d'],
    ['#ffca3f','#ff8830','#d24929','#fff489'],['#ff7f9d','#f54369','#a4295a','#ffd3b5']
  ];
  function word(c,name,x,y,k){
    const unit=name==='SUPER',gap=unit?1.45:1.22;
    let start=-([...name].reduce((w,l)=>w+letters[l][0].length+gap,0)-gap)/2;
    c.save();c.translate(x,y);c.scale(k,k);
    const cells=[];
    for(const [i,l] of [...name].entries()){
      const map=letters[l],offset=unit?Math.abs(i-2)*.22:[.09,-.23,0,-.32,-.1,.14][i];
      const palette=unit?['#fffef1','#ffe8a6','#f07935','#ffffff']:colours[i];
      for(let r=0;r<7;r++)for(let j=0;j<map[r].length;j++)if(map[r][j]==='1'){
        cells.push([start+j,r+offset,palette,r,map[r-1]?.[j]!=='1',map[r+1]?.[j]!=='1',map[r][j-1]!=='1']);
      }
      start+=map[0].length+gap;
    }
    const dx=c.getTransform().e,dy=c.getTransform().f;
    const rect=(x,y,w,h,col)=>{
      // Gemeinsame, gerundete Kanten vermeiden helle Nähte zwischen den Pixeln.
      const a=Math.round(dx+x*k),b=Math.round(dy+y*k);
      c.fillStyle=col;c.fillRect((a-dx)/k,(b-dy)/k,(Math.round(dx+(x+w)*k)-a)/k,(Math.round(dy+(y+h)*k)-b)/k);
    };
    for(const [a,b] of cells)rect(a-.34,b+.43,2.02,2.18,ink);
    for(const [a,b] of cells)rect(a-.49,b-.49,1.98,2.08,ink);
    for(const [a,b,p] of cells)rect(a+.15,b+.3,1.04,1.68,p[2]);
    for(const [a,b,p,r,top,bottom,left] of cells){
      rect(a,b,1.04,1.04,r<4?p[0]:p[1]);
      if(top)rect(a,b,1.04,.25,p[3]);
      if(left)rect(a,b,.16,1,p[3]);
      if(bottom)rect(a,b+.78,1.04,.24,p[2]);
    }
    c.restore();
  }
  function cloud(c,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    for(const [colour,dy] of [['#5796e6',7],['#b3e5ff',4],['#fffdf2',-2]]){
      for(const [a,b,w,h] of [[-56,0,114,12],[-49,-8,98,14],[-33,-17,57,13],[-23,-26,32,10],[21,-13,18,8]])
        box(c,a,b+dy,w,h,colour);
    }
    box(c,-29,6,49,4,'#dffaff');box(c,15,6,29,4,'#c4edff');c.restore();
  }
  function hill(c,x,y,w,h,floor,light,mid,shadow){
    for(let j=0;j<w;j+=5){
      const top=y+5*Math.floor(h*(1-Math.sqrt(1-((j-w/2)/(w/2))**2))/5);
      box(c,x+j,top,5,floor-top,shadow);
      box(c,x+j,top+4,5,floor-top-4,j<w*.75?mid:shadow);
      if(j<w*.54)box(c,x+j,top+4,5,9,light);
      if(j>w*.12&&j<w*.22)box(c,x+j,top+23,5,16,light);
    }
  }
  function pine(c,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);box(c,-5,-30,10,30,'#774133',3);
    for(let j=0;j<3;j++){
      const w=32-j*6;
      for(let i=0;i<5;i++){
        const a=Math.round(w*(1-i*.2)),v=-24-j*21-i*6;
        box(c,-a,v,a*2,7,'#115354',3);box(c,-a+1,v,a*2-3,6,'#209d68');
        box(c,-a+2,v,a,6,'#80d93c');box(c,-a+2,v,5,5,'#ceee4b');
      }
    }
    c.restore();
  }
  function star(c,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    const rows=[1,1,2,2,3,6,5,4,3,3,4,2];
    for(let i=0;i<12;i++){
      const w=rows[i]*3;box(c,-w,i*3-18,2*w,4,ink,3);
    }
    for(let i=0;i<11;i++){
      const w=rows[i]*3;box(c,-w,i*3-18,2*w,3,i<6?'#ffef65':'#ffab2d');
    }
    box(c,-6,-4,4,8,ink);box(c,3,-4,4,8,ink);box(c,-3,-14,4,5,white);c.restore();
  }
  function ribbon(c,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      for(let i=0;i<7;i++)box(c,112,-7+i*4,43+Math.abs(i-3)*4,4,'#7b284e',3);
      for(let i=0;i<7;i++)box(c,112,-7+i*4,43+Math.abs(i-3)*4,4,'#d9374d');
      box(c,112,9,22,12,'#982b4f');c.restore();
    }
    box(c,-134,-16,268,35,'#90274e',4);box(c,-134,-16,268,30,'#ed3c4e');
    box(c,-132,-15,264,3,'#ff9067');
    c.textAlign='center';c.textBaseline='middle';c.font='26px Cartridge,monospace';
    c.fillStyle='#98253f';c.fillText('DIE GROSSE FUTTERTOUR',0,3);c.fillStyle=white;c.fillText('DIE GROSSE FUTTERTOUR',0,1);
    for(const d of [-1,1])glint(c,119*d,0,'#ffe97a',.58);c.restore();
  }
  function ground(c,w,h,y,t){
    box(c,0,y,w,h-y,'#ad5432');
    for(let x=-16;x<w+28;x+=32){
      for(let j=0;j<4;j++)box(c,x+(j%2)*16,y+23+j*15,29,12,j%2?'#c86c38':'#d68042');
      box(c,x,y+1,32,18,'#153d4e');box(c,x+4,y+11,14,13,'#153d4e');
      box(c,x,y+3,32,12,'#41b74d');box(c,x+6,y+9,10,12,'#258846');
      box(c,x,y+3,32,5,'#c6f941');box(c,x+2,y+8,10,4,'#8be437');
      if(x%96===16){const dy=Math.sin(t*2+x)*2;
        box(c,x+7,y-10,3,10,'#155344');box(c,x+2,y-13+dy,13,5,'#fffad8');box(c,x+6,y-17+dy,5,13,'#fffad8');box(c,x+6,y-13+dy,5,5,'#ff9f23');}
    }
  }
  T.title=(canvas,t,assets)=>{
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const aspect=rect.width/rect.height,W=aspect>=1.25?960:540,H=Math.round(W/aspect),narrow=aspect<1.25;
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
    const c=canvas.getContext('2d'),cx=W/2,groundY=Math.round(H*.89),k=Math.min(W/960,H/540);
    c.imageSmoothingEnabled=false;
    const sky=c.createLinearGradient(0,0,0,H*.82);
    sky.addColorStop(0,'#2878e9');sky.addColorStop(.54,'#5abfff');sky.addColorStop(.93,'#ffedbc');
    box(c,0,0,W,H,sky);
    for(let i=0;i<16;i++){
      const a=(i*191+7*t)%(W+120)-65,b=H*(.09+(i*47%65)/100);
      if(i%3===0)glint(c,a,b,'#fffee3',.42+.21*Math.sin(i+t*3));
      else{box(c,a,b,25+i*3,3,'#ffffff3b');box(c,a-12,b+3,18,3,'#ffffff3b');}
    }
    for(const [x,y,z] of [[.07,.26,.89],[.89,.18,1.3],[.33,.45,.67],[.79,.48,.86],[.19,.52,1.35],[.46,.68,.96],[.96,.59,.69]]){
      cloud(c,(x*W+t*(5+z*2)+90)%(W+180)-90,y*H,z*(narrow?.72:1));
    }
    for(let j=0;j<3;j++)for(let i=-1;i<9;i++){
      const w=(125+j*20)*(narrow?.7:1);
      const x=i*(w*.8)+j*32,y=groundY-H*(.09+(2-j)*.066+.075*Math.cos(i*9+j*2))-(i%6===0?H*.062:0);
      hill(c,x,y,w,groundY-y,groundY,...[
        ['#c1ffff','#70d2eb','#3997ca'],['#98efca','#43c2af','#278999'],['#b5eb66','#70ce55','#339557']
      ][j]);
    }
    const scale=narrow?.69:1;
    if(narrow&&H>880)dirigible(c,cx+Math.sin(t*.4)*67,H*.368+Math.sin(t)*5,.48,'#ff9763');
    if(!narrow)dirigible(c,117+Math.sin(t*.32)*29,H*.39+Math.cos(t)*5,.65,'#ff9763');
    for(let i=0;i<5;i++)pine(c,(.02+i*.055)*W,groundY,(.65+.39*Math.cos(i*4))*scale);
    house(c,W*.213,groundY-4,.69*scale,'#ffd99a','#f25445');
    for(let i=0;i<3;i++)tower(c,W*(.824+i*.063),groundY-14,(i===1?1.65:1.14)*scale,'#927fc1');
    for(let i=0;i<11;i++)pine(c,W*(.62+i*.043),groundY,(.46+.23*Math.sin(i*8))*scale);
    ground(c,W,H,groundY,t);
    // Ein kompletter Durchlauf über die Wiese mit Aufnehmen, Wachsen und Überspringen.
    const step=(t*.111+.19)%1,x=step*(W+120)-60,food=.295*W;
    const q=(x-W*.54)/(W*.24),jump=q>0&&q<1?Math.sin(q*Math.PI)*74*scale:0;
    const actor=(name,x,y,z,props={})=>window.SM.drawCharacter(c,name,x,y,z*scale,{time:t,assets,...props});
    actor('joshi',W*.107,groundY,.93,{moving:true});
    actor('lara',W*.793,groundY,.81,{facing:-1,rescued:true});
    actor('ted',W*.916,groundY,.71,{facing:-1});
    if(x<food-10)T.icon(c,'burger',food,groundY-23+Math.sin(t*6)*2,t);
    const enemy=W*.65-10*Math.sin(t*2);
    T.foe(c,{kind:'burger',x:enemy-21,y:groundY-38,w:42,h:38,vx:-1,originX:0},t);
    for(let j=0;j<5;j++){
      const a=W*(.385+j*.049),b=groundY-40*scale-Math.max(0,j-2)*12*scale;
      if(x>a)continue;
      T.spinCoin(c,a,b,t+j*.37,.89*scale);
    }
    const growth=Math.max(0,Math.min(1,(x-food+10)/41));
    actor('martin',x,groundY-jump,.66+.32*growth,{small:growth<.5,power:growth>.5?1:0,moving:true,inAir:jump>0,vy:-450*Math.cos(q*Math.PI)});
    if(growth>0&&growth<1)for(let i=0;i<6;i++)glint(c,x+Math.cos(i)*38,groundY-43+Math.sin(i)*37,white);
    const size=Math.min(W*.019,H*.0206),top=narrow?Math.max(H*.11,(H*.415-17*W*.019)*.65):H*.054;
    word(c,'SUPER',cx,top,size*.58);
    const base=top+size*5.7;
    word(c,'MARTIN',cx,base,size);
    for(const d of [-1,1])star(c,cx+d*size*13.9,top+size*2.55+Math.sin(t*3+d)*2,size*.099);
    ribbon(c,cx,base+size*10.64,size*.084);
    for(const [dx,y] of [[-21,2],[20,5],[8,-5],[-13,7]]){
      const z=.71+.46*Math.sin(t*3+dx);glint(c,cx+size*dx,base+y*size,white,z);
    }
  };
})(window.SM);
