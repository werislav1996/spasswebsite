'use strict';
const $=id=>document.getElementById(id), screenCtx=$('screen').getContext('2d');
// Mehr Details im Gesicht bei unverändertem Spielraster von 320 × 338.
screenCtx.scale(2,2);
screenCtx.imageSmoothingQuality='high';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const glyph={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f','+':'0004041f040400','!':'04040404040004',
 Ä:'0a000e111f1111',Ö:'0a000e1111110e',
 0:'0e11111111110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',
 4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',
 8:'0e11110e11110e',9:'0e11110f01010e'
};
const font=Object.fromEntries(Object.entries(glyph).map(([k,v])=>[k,v.match(/../g).map(x=>parseInt(x,16))]));
function box(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
}
function label(c,txt,x,y,size,color,scaleY=size){
  const start=Math.round(x-(txt.length*6-1)*size/2);
  [...txt].forEach((ch,i)=>{
    const letter=font[ch];if(!letter)return;
    letter.forEach((bits,j)=>{
      for(let k=0;k<5;k++)if(bits&(16>>k))
        box(c,start+(i*6+k)*size,y+j*scaleY,size,scaleY,Array.isArray(color)?color[j]:color);
    });
  });
}
function sparkle(c,x,y,n,col){
  box(c,x-n,y,2*n+1,1,col);box(c,x,y-n,1,2*n+1,col);
  if(n>2)box(c,x-1,y-1,3,3,col);
}
function drawSky(){
  const s=$('sky'),c=s.getContext('2d'),ratio=innerHeight<560?2:3;
  const w=s.width=Math.ceil(innerWidth/ratio),h=s.height=Math.ceil(innerHeight/ratio);
  let seed=1221;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const night=c.createLinearGradient(0,0,0,h);
  night.addColorStop(0,'#080a1b');night.addColorStop(.6,'#070a1a');night.addColorStop(1,'#16143b');
  box(c,0,0,w,h,night);
  for(let i=0;i<w*h/290;i++){
    const x=Math.floor(rand()*w),y=Math.floor(rand()*h);
    const center=Math.abs(x-w/2)<$('board').clientWidth/ratio*.48;
    const color=center?'#22223f':['#242749','#373557','#494971','#686293','#404978'][i%5];
    if(!center&&i%17===0)sparkle(c,x,y,i%3?1:2,color);else box(c,x,y,1,1,color);
  }
  // Zwei ferne Monde und eine eigene, gestufte Mondlandschaft.
  function moon(x,y,r,colors,rings){
    const ring=(front)=>{
      for(let i=-r*1.8;i<=r*1.8;i+=.23){
        const dy=Math.sqrt(Math.max(0,1-(i/(r*1.8))**2))*r*.32;
        box(c,x+i,y-i*.31+(front?dy:-dy),1,Math.max(1,Math.floor(r/7)),front?'#8d6388':'#543e74');
        if(front)box(c,x+i,y-i*.31+dy,1,1,'#daa08c');
      }
    };
    if(rings)ring(false);
    for(let j=-r;j<=r;j++){
      const span=Math.floor(Math.sqrt(r*r-j*j));
      for(let i=-span;i<=span;i++){
        const band=Math.sin((j+i*.18)*.64);
        const light=(i-r*.48)**2+(j-r*.27)**2;
        let shade=light>r*r*1.92?0:light>r*r*1.33?1:light>r*r*.93?2:3;
        if(band>.64&&shade<3)shade++;
        box(c,x+i,y+j,1,1,colors[shade]);
      }
    }
    if(rings)ring(true);
  }
  if(innerWidth-$('board').clientWidth>250){
    const r=Math.min(27,Math.floor(w*.045));
    moon(Math.round(w*.13),Math.round(h*.32),r,['#b884ac','#72528c','#473572','#2e2756'],true);
    moon(Math.round(w*.88),Math.round(h*.63),Math.ceil(r*.55),['#93abdb','#5265a0','#37477b','#262e59'],false);
    for(const [px,py] of [[.16,.56],[.81,.25],[.92,.15],[.06,.49],[.85,.72],[.2,.18]]){
      sparkle(c,Math.round(w*px),Math.round(h*py),2,'#76729e');
    }
  }else if($('board').getBoundingClientRect().top>134){
    const top=$('board').getBoundingClientRect().top/ratio;
    moon(Math.round(w*.22),Math.round(top*.65),Math.round(Math.min(w*.069,top*.22)),
        ['#b884ac','#72528c','#473572','#2e2756'],true);
    sparkle(c,Math.round(w*.73),Math.round(top*.57),2,'#a0a0d1');
    sparkle(c,Math.round(w*.81),Math.round(top*.75),1,'#8987b9');
    sparkle(c,Math.round(w*.55),Math.round(top*.42),1,'#776aa8');
  }
  for(let layer=0;layer<3;layer++){
    let jitter=0;
    for(let x=0;x<w;x++){
      const distance=Math.abs(x/w-.5)*2;
      jitter=Math.max(-4,Math.min(4,jitter+(rand()-.5)*2.3));
      const peak=(Math.sin(x*.052+layer*4)*5+Math.cos(x*.104)*2+jitter);
      const mh=2+Math.floor(distance**2*((.2-layer*.061)*h+peak*1.7));
      const col=['#24214d','#181938','#0d1026'][layer];
      box(c,x,h-mh,1,mh,col);
      if(layer<2&&rand()>.42)box(c,x,h-mh,1,1,['#39305b','#28294c'][layer]);
    }
  }
}
const bat=[
 'p...............p','ppp...p...p...ppp','pppp..ppppp..pppp','pphppppppppppphpp',
 'p.hhppdpppdpphh.p','..phppwpppwpphp..','..p.ppppdpppp.p..','....pprrrrrpp....',
 '.....rrwrwrr.....','......r...r......'
];
const fish=[
 '.........y.......','.......yyy.......','y....yyyyyyyyy...','yy..yyyywwwwyyy..',
 'yyyyyyyyyyydyyyy.','yoyyyoyyoyydyyyyy','yyyyyoyyoyyyoooo.','yy..oyyyyyyoyyyy.',
 'y....oooooooooo..','........oo.......','.........o.......'
];
const mouse=[
 '..vvv.......vvv..','.vvllv.....vllvv.','.vlllvvvvvvvlllv.','.vvvvlvvvvvlvvvv.',
 '..vvlvvvvvvvlvv..','...vvdvvvvvdvv...','...vvdvvvvvdvv...','..lllvlllllvlll..',
 'vvv.lllppplll.vvv','...llvllpllvl....','.vv...lllll...vv.','......v...v......'
];
const vacuum=[
 '.......cc........','.......c.........','...ccccccccccc...','..cwwwwwwwwwwcc..',
 '.cccdddddddddccc.','.ccddcdddddcddcc.','.ccddddddddddecc.','..eecccccccccee..',
 '...eeeeeeeeeee...','..cc..eeeee..cc..','.ee...ccccc...ee.'
];
const palette={d:'#080b20',w:'#fffde4',p:'#ff7795',r:'#d43c69',h:'#ffb0c2',y:'#ffd076',
 o:'#ec7542',l:'#e1cbff',v:'#aa86ff',c:'#67f5d7',e:'#2ba9b4'};
const actors=[bat,fish,mouse,vacuum];
function sprite(c,rows,x,y,f=0){
  const ox=Math.round(x)-8,oy=Math.round(y)-5;
  rows.forEach((line,j)=>{
    for(let i=0;i<line.length;i++){
      const k=line[i];if(k==='.')continue;
      let yy=j;
      if(f){
        if(rows===bat&&(i<5||i>11))yy=8-j;
        if(rows===fish&&i<3)yy=j+(i===0?2:1);
        if(rows===mouse&&j<=3)yy=j+1;
        if(rows===vacuum&&j>8)yy=j-1;
      }
      box(c,ox+i,oy+yy,1,1,palette[k]);
    }
  });
}
// Teds Pfoten liegen bei beiden Posen auf demselben Napfrand.
const tedSoft=$('ted-soft'),tedAlert=$('ted-alert');
function ted(c,g,t,ready){
  const motion=!reduced.matches;
  const bob=ready&&motion?Math.round(Math.sin(t*2.8)):0;
  c.save();c.translate(Math.round(g.x),PLAYER_Y+bob);
  if(ready){
    const pulse=motion&&Math.sin(t*3)>0;
    sparkle(c,-32,-21,pulse?2:1,'#ffd980');
    sparkle(c,32,-13,pulse?1:2,'#ffedae');
    sprite(c,['.pp..pp.','phpppppp','pppppppp','.pppppp.','..prrp..','...rr...'],-3,-42);
  }
  // Der Napf bleibt während der Fahrt innerhalb der 32 Rasterpunkte am Rand.
  const scale=ready?2:1;
  c.save();c.translate(0,ready?1:6);c.scale(scale,scale);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    box(c,0,0,15,2,'#fff0ae');box(c,0,2,13,2,'#ff9b47');
    box(c,0,4,10,2,'#df5c43');box(c,0,6,7,1,'#963555');
    box(c,1,4,2,1,'#ffeb7b');box(c,6,7,3,1,'#65fae5');
    c.restore();
  }
  c.restore();
  // Der prüfende Blick zeigt, dass Teds einziger Schuss noch unterwegs ist.
  const face=g.shot?tedAlert:tedSoft;
  const w=ready?44:26, h=ready?47:28;
  if(face.naturalWidth)c.drawImage(face,-w/2,(ready?7:9)-h,w,h);
  c.restore();
}
function can(c,x,y){
  x=Math.round(x);y=Math.round(y);
  for(let k=-1;k<=1;k+=2){
    for(let i=0;i<3;i++)box(c,x+(k<0?-14:7)+i*(k<0?2:0),y-3+i*2,7-i*2,1,'#ffe5ac');
  }
  box(c,x-6,y-5,12,11,'#ffb22f');box(c,x-7,y-5,14,2,'#fff5b2');
  box(c,x-7,y+5,14,1,'#ffdb80');box(c,x-5,y-2,10,6,'#ff644c');
  box(c,x-1,y-1,3,3,'#fff9b2');box(c,x-3,y-1,1,3,'#fff9b2');
}
function logo(c,g){
  const orange=['#fff4be','#ffe590','#ffda75','#ffcb63','#ffac4d','#ff9846','#ff8240'];
  const teal=['#ebfffa','#caffef','#99fbe9','#77f2df','#5eead5','#48d5cf','#3ec4ce'];
  for(const [name,x,colors,shadow] of [['TED',58,orange,'#952e45'],['INVADERS',202,teal,'#225278']]){
    label(c,name,x,10,4,shadow);label(c,name,x,8,4,shadow);
    label(c,name,x,6,4,colors);
  }
  label(c,g.arcade?'ARCADE '+(g.wave+1)+' '+waves[g.wave].name.toUpperCase():'DIE LETZTE DOSE',160,45,1,'#f3dc9f');
  for(const x of [78,211]){box(c,x,48,31,1,'#8d6a6b');sparkle(c,x+15,48,2,'#ffc77b')}
}
function hud(c,g){
  label(c,'PUNKTE',40,62,1,'#aeb8dc');label(c,'REKORD',160,62,1,'#aeb8dc');
  label(c,'LEBEN',280,62,1,'#aeb8dc');
  const pad=n=>String(n).padStart(5,'0');
  label(c,pad(g.score),40,73,1,'#f6f5ff',1);
  label(c,pad(Math.max(g.arcade?arcadeBest:record,g.score)),160,73,1,'#ffe080',1);
  for(let k=0;k<3;k++)['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((line,j)=>{
    [...line].forEach((s,i)=>{if(s==='1')box(c,265+k*12+i,73+j,1,1,k<g.lives?(j<2?'#ff97a8':'#ff5374'):'#353754')});
  });
  for(let i=12;i<308;i+=4)box(c,i,85,2,1,'#2b355b');
}
function render(g,t){
  const c=screenCtx;c.clearRect(0,0,320,338);logo(c,g);hud(c,g);
  for(const b of g.shields){
    b.mask.forEach((on,i)=>{
      if(!on)return;
      const x=i%38,y=Math.floor(i/38);
      const col=!b.mask[i-38]?'#b2ffe7':!b.mask[i+38]?'#217f85':y<10?'#61f4bf':y<16?'#44dca9':'#29b891';
      box(c,b.x+x,b.y+y,1,1,col);
    });
  }
  const still=g.state==='ready';
  const frame=reduced.matches?0:still?Math.floor(t*2)%2:g.beat%2;
  for(const a of g.fleet)sprite(c,actors[a.row],a.x,a.y,frame);
  if(g.bonus)can(c,g.bonus.x,g.bonus.y);
  if(g.shot){box(c,g.shot.x-1,g.shot.y,3,5,'#ff914a');box(c,g.shot.x,g.shot.y,1,4,'#fffdd8')}
  if(g.invul>0)c.globalAlpha=reduced.matches?.55:.58+.38*Math.sin(27*g.t);
  ted(c,g,t,still);
  c.globalAlpha=1;
  // Anfliegende Treffer bleiben bis zum Kontakt vor Teds Ohren sichtbar.
  for(const b of g.incoming){
    for(let j=0;j<6;j++)box(c,b.x+((j>>1)%2),b.y-j,2,1,j<3?'#fff2e4':'#ff5479');
  }
  for(const p of g.fx){
    const m=1-p.life/p.duration;
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;box(c,p.x+Math.cos(a)*12*m,p.y+Math.sin(a)*10*m,2,2,p.color);
    }
    if(p.points)label(c,'+'+p.points,p.x,p.y-12-m*5,1,'#fffad2');
  }
  box(c,9,327,302,1,'#34466a');
  for(let i=9;i<=311;i+=10)box(c,i,328,1,2,'#34466a');
  if(g.state==='between'){
    box(c,0,87,320,238,'#07091ac9');
    label(c,'WELLE '+(g.wave+1)+' GESCHAFFT',160,140,2,'#75f4ca');
    label(c,'JETZT '+waves[g.wave+1].name.toUpperCase(),160,165,1,'#ffdb67');
    label(c,g.lives<3?'NEUE DECKUNG +1 LEBEN':'NEUE DECKUNG',160,181,1,'#f2f4ff');
  }
  if(g.state==='paused'||g.state==='lost'||g.state==='won'){
    const won=g.state==='won',paused=g.state==='paused';
    box(c,0,87,320,238,'#07091ac9');
    label(c,paused?'PAUSE':won?'NAPF GERETTET':'NAPF VERLOREN',160,147,3,paused?'#f4f0ff':won?'#75f4ca':'#ff7890');
    label(c,paused?'TED HÄLT DIE STELLUNG':won?'DIE DOSE GEHÖRT TED':'DIE MÄUSE FEIERN',160,181,1,'#f2f4ff');
  }
}
